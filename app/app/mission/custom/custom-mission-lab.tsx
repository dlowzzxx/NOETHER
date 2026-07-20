"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

import {
  CUSTOM_MISSION_LIMITS,
  createCustomMissionSession,
  getCustomMissionSessionCapabilities,
  reduceCustomMissionSession,
} from "@/lib/mission/custom-session.ts";
import type {
  CustomMissionPlan,
  CustomMissionSession,
} from "@/lib/mission/custom-session.ts";
import {
  advanceCustomMission,
  createCustomMissionRuntime,
  simulateCustomMissionPreview,
  stepCustomMission,
} from "@/lib/mission/custom-runtime.ts";
import type {
  CustomMissionPreview,
  CustomMissionRuntime,
  CustomMissionStatus,
} from "@/lib/mission/custom-runtime.ts";
import { MISSION_CONSTANTS } from "@/lib/mission/physics.ts";
import { CustomMissionCanvas } from "./custom-mission-canvas";
import styles from "../mission.module.css";

const DEFAULT_PLAN = Object.freeze({
  ignitionDelayMinutes: 90,
  burnDeltaVMps: 3_155,
});

const WARP_OPTIONS = Object.freeze([1, 100, 1_000, 10_000] as const);

const STATUS_COPY: Readonly<Record<CustomMissionStatus, Readonly<{
  title: string;
  detail: string;
}>>> = {
  RUNNING: {
    title: "Flight in progress",
    detail: "The sealed plan is advancing through the same deterministic 2D model used by the preview.",
  },
  EARTH_RADIUS_CROSSING: {
    title: "Earth boundary crossed",
    detail: "The point spacecraft crossed the model's Earth radius. Atmospheric flight and landing are outside this model.",
  },
  MOON_RADIUS_CROSSING: {
    title: "Moon boundary crossed",
    detail: "The point spacecraft crossed the model's Moon radius. Surface interaction is outside this model.",
  },
  RETURN_300_KM_AFTER_FLYBY: {
    title: "Returned to the 300 km marker",
    detail: "After a lunar flyby marker, the path came back to 300 km above the model Earth.",
  },
  OUTBOUND_BOUNDARY_REACHED: {
    title: "Outbound boundary reached",
    detail: "The path crossed the experiment's outer boundary while moving away with positive Earth-relative energy.",
  },
  HORIZON_REACHED: {
    title: "Twelve-day horizon reached",
    detail: "The experiment stopped at its declared time limit. It does not infer what happens afterward.",
  },
};

interface FlightState {
  readonly runtime: CustomMissionRuntime;
  readonly caughtUp: boolean;
}

type RetryField = keyof CustomMissionPlan;

function useReducedMotion(): boolean {
  const [reducedMotion, setReducedMotion] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return reducedMotion;
}

function formatClock(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds));
  const days = Math.floor(total / 86_400);
  const hours = Math.floor((total % 86_400) / 3_600);
  const minutes = Math.floor((total % 3_600) / 60);
  const secs = total % 60;
  return `T+${String(days).padStart(2, "0")}:${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function formatDistance(metres: number): string {
  const kilometres = metres / 1_000;
  if (Math.abs(kilometres) >= 100_000) {
    return `${(kilometres / 1_000).toFixed(1)}k km`;
  }
  return `${kilometres.toLocaleString("en-US", { maximumFractionDigits: 0 })} km`;
}

function retryPlan(
  receiptPlan: CustomMissionPlan,
  field: RetryField,
  value: number,
): CustomMissionPlan {
  return field === "ignitionDelayMinutes"
    ? { ...receiptPlan, ignitionDelayMinutes: value }
    : { ...receiptPlan, burnDeltaVMps: value };
}

/** Builder mode drives the unchanged session machine straight to an authorized preview,
 * so the learner always sees where the current plan goes. */
function advanceSessionToPreview(base: CustomMissionSession): CustomMissionSession {
  let next = reduceCustomMissionSession(base, {
    type: "EDIT_PREDICTION",
    prediction: { choice: "unsure", reason: "Instant builder preview." },
  });
  next = reduceCustomMissionSession(next, { type: "SEAL_COMMITMENT" });
  const sealed = next.activeReceipt;
  if (!sealed) return next;
  return reduceCustomMissionSession(next, { type: "AUTHORIZE_PREVIEW", receiptId: sealed.receiptId });
}

export function CustomMissionLab({
  initialPlan = DEFAULT_PLAN,
  entrySource = "direct",
}: Readonly<{
  initialPlan?: CustomMissionPlan;
  entrySource?: "mission-branch" | "direct";
}>) {
  const [session, setSession] = useState<CustomMissionSession>(() => (
    advanceSessionToPreview(createCustomMissionSession(initialPlan))
  ));
  const [preview, setPreview] = useState<CustomMissionPreview | null>(() => (
    simulateCustomMissionPreview(initialPlan)
  ));
  const latestPreviewPlanRef = useRef<string | null>(null);
  const [previewComputing, setPreviewComputing] = useState(false);
  const [flight, setFlight] = useState<FlightState | null>(null);
  const [playing, setPlaying] = useState(false);
  const [warp, setWarp] = useState<(typeof WARP_OPTIONS)[number]>(1_000);
  const [retryField, setRetryField] = useState<RetryField>("burnDeltaVMps");
  const [retryValue, setRetryValue] = useState(initialPlan.burnDeltaVMps - 5);
  const playingRef = useRef(playing);
  const warpRef = useRef(warp);
  const reducedMotion = useReducedMotion();

  const runtime = flight?.runtime ?? null;
  const receipt = session.activeReceipt;
  const previewVisible = session.activePreview !== null && preview !== null;
  const capabilities = getCustomMissionSessionCapabilities(session);
  const isRunning = runtime?.status === "RUNNING";
  const isPlaying = Boolean(playing && isRunning);
  const completed = runtime !== null && runtime.status !== "RUNNING";
  const outcome = runtime ? STATUS_COPY[runtime.status] : null;

  const telemetry = useMemo(() => {
    if (!runtime) return null;
    const spacecraft = runtime.state.spacecraft;
    const moon = runtime.state.moon;
    return {
      speedMps: Math.hypot(spacecraft.vx, spacecraft.vy),
      earthAltitudeM: Math.hypot(spacecraft.x, spacecraft.y) - MISSION_CONSTANTS.earthRadiusM,
      moonAltitudeM: Math.hypot(
        spacecraft.x - moon.x,
        spacecraft.y - moon.y,
      ) - MISSION_CONSTANTS.moonRadiusM,
      closestMoonAltitudeM: runtime.closestMoonCenterDistanceM - MISSION_CONSTANTS.moonRadiusM,
      deliveredDeltaVMps: runtime.deliveredDeltaVMps,
    };
  }, [runtime]);

  useEffect(() => {
    playingRef.current = isPlaying;
    warpRef.current = warp;
  }, [isPlaying, warp]);


  useEffect(() => {
    let frame = 0;
    let previous = performance.now();
    const resetClock = () => {
      previous = performance.now();
    };
    const tick = (now: number) => {
      const wallSeconds = Math.min(0.1, Math.max(0, (now - previous) / 1_000));
      previous = now;
      if (playingRef.current && !document.hidden && wallSeconds > 0) {
        setFlight((current) => {
          if (!current) return current;
          const next = advanceCustomMission(
            current.runtime,
            wallSeconds * warpRef.current,
            420,
          );
          return { runtime: next.runtime, caughtUp: next.caughtUp };
        });
      }
      frame = requestAnimationFrame(tick);
    };
    document.addEventListener("visibilitychange", resetClock);
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", resetClock);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "SELECT", "BUTTON", "A"].includes(target.tagName)) {
        return;
      }
      if (event.key === " " && isRunning) {
        event.preventDefault();
        setPlaying((current) => !current);
      } else if (event.key === "." && isRunning) {
        event.preventDefault();
        setPlaying(false);
        setFlight((current) => current
          ? { runtime: stepCustomMission(current.runtime), caughtUp: true }
          : current);
      } else if (/^[1-4]$/u.test(event.key)) {
        event.preventDefault();
        setWarp(WARP_OPTIONS[Number(event.key) - 1]);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isRunning]);

  const advanceToPreview = (base: CustomMissionSession) => {
    const next = advanceSessionToPreview(base);
    setSession(next);
    const sealed = next.activeReceipt;
    if (!sealed) return;
    setPreviewComputing(true);
    latestPreviewPlanRef.current = sealed.receiptId;
    requestAnimationFrame(() => {
      if (latestPreviewPlanRef.current !== sealed.receiptId) return;
      setPreview(simulateCustomMissionPreview(sealed.plan));
      setPreviewComputing(false);
    });
  };

  const editPlan = (field: RetryField, value: number) => {
    if (!capabilities.canEdit) return;
    const plan = { ...session.draftPlan, [field]: value };
    if (
      plan.ignitionDelayMinutes === session.draftPlan.ignitionDelayMinutes
      && plan.burnDeltaVMps === session.draftPlan.burnDeltaVMps
    ) return;
    setFlight(null);
    setPlaying(false);
    advanceToPreview(reduceCustomMissionSession(session, { type: "EDIT_PLAN", plan }));
  };

  const flySealedPlan = () => {
    if (!receipt || !capabilities.canFly) return;
    const authorized = reduceCustomMissionSession(session, {
      type: "AUTHORIZE_FLIGHT",
      receiptId: receipt.receiptId,
    });
    setSession(authorized);
    setFlight({ runtime: createCustomMissionRuntime(receipt.plan), caughtUp: true });
    setPlaying(true);
    setRetryField("burnDeltaVMps");
    setRetryValue(Math.max(0, receipt.plan.burnDeltaVMps - 5));
  };

  const stepOnce = () => {
    setPlaying(false);
    setFlight((current) => current
      ? { runtime: stepCustomMission(current.runtime), caughtUp: true }
      : current);
  };

  const startRetry = () => {
    if (!completed || !receipt) return;
    const plan = retryPlan(receipt.plan, retryField, retryValue);
    if (
      plan.ignitionDelayMinutes === receipt.plan.ignitionDelayMinutes
      && plan.burnDeltaVMps === receipt.plan.burnDeltaVMps
    ) return;
    const next = reduceCustomMissionSession(session, {
      type: "RETRY_CHANGE_ONE_THING",
      plan,
    });
    setPreview(null);
    setFlight(null);
    setPlaying(false);
    advanceToPreview(next);
  };

  const setRetryControl = (field: RetryField) => {
    if (!receipt) return;
    setRetryField(field);
    setRetryValue(field === "ignitionDelayMinutes"
      ? Math.min(180, receipt.plan.ignitionDelayMinutes + 1)
      : Math.max(0, receipt.plan.burnDeltaVMps - 5));
  };

  return (
    <main className={styles.customShell} data-flight-status={runtime?.status ?? "DRAFT"}>
      <header className={styles.customHeader}>
        <Link className={styles.customWordmark} href="/" aria-label="Return to the NOETHER workbench">
          <b>NOETHER</b>
          <span>FLIGHT FORGE</span>
        </Link>
        <div className={styles.customAttempt}>
          <span>ATTEMPT</span>
          <b>{String(session.attempt).padStart(2, "0")}</b>
        </div>
        <p>
          {entrySource === "mission-branch" && <b>FROM CURIOSITY MAP · </b>}
          2D EDUCATIONAL EARTH–MOON MODEL · NOT NASA TELEMETRY
        </p>
        <Link className={styles.customModeLink} href="/mission">
          GUIDED MISSION →
        </Link>
      </header>

      <section className={styles.customWorld} aria-label="Custom Earth–Moon flight experiment">
        <CustomMissionCanvas
          runtime={runtime}
          preview={preview}
          showPreview={previewVisible}
          reducedMotion={reducedMotion}
        />

        <div className={styles.customCameraHint} aria-label="Camera controls">
          <b>CAMERA</b>
          <span>DRAG / PINCH</span>
          <span>ARROWS</span>
          <span>+/− ZOOM</span>
          <span>F FIT · O ORION · E EARTH · M MOON</span>
        </div>

        <aside className={styles.customWorkbench} aria-label="Flight plan">
          <div className={styles.customDeskHeading}>
            <span>YOUR FLIGHT DESK</span>
            <b>LIVE PLAN</b>
          </div>

          <section className={styles.customStep} data-active={!receipt}>
            <span className={styles.customStepNumber}>01</span>
            <div>
              <h1>Shape the burn</h1>
              <p>Start in a circular 400 km orbit. Choose when to ignite and how much forward speed to add.</p>
            </div>
          </section>

          <div className={styles.customSliders}>
            <label>
              <span>WAIT BEFORE IGNITION <output>{session.draftPlan.ignitionDelayMinutes} min</output></span>
              <input
                type="range"
                min={CUSTOM_MISSION_LIMITS.ignitionDelayMinutes.minimum}
                max={CUSTOM_MISSION_LIMITS.ignitionDelayMinutes.maximum}
                step="1"
                value={session.draftPlan.ignitionDelayMinutes}
                disabled={!capabilities.canEdit}
                onChange={(event) => editPlan("ignitionDelayMinutes", Number(event.target.value))}
              />
              <small>Where around Earth the forward burn begins.</small>
            </label>
            <label>
              <span>ADD FORWARD SPEED · Δv <output>{session.draftPlan.burnDeltaVMps} m/s</output></span>
              <input
                type="range"
                min={CUSTOM_MISSION_LIMITS.burnDeltaVMps.minimum}
                max={CUSTOM_MISSION_LIMITS.burnDeltaVMps.maximum}
                step="1"
                value={session.draftPlan.burnDeltaVMps}
                disabled={!capabilities.canEdit}
                onChange={(event) => editPlan("burnDeltaVMps", Number(event.target.value))}
              />
              <small>Δv means the one-time change in speed delivered by the burn.</small>
            </label>
          </div>

        </aside>

        <section className={styles.customEvidenceRail} data-open={previewVisible}>
          <div>
            <span>02 · NEARBY FUTURES · −5 / EXACT / +5</span>
            <p>{previewComputing
              ? "The deterministic engine is tracing the three paths."
              : "Live preview of your plan. Only the delivered burn differs by five metres per second."}</p>
          </div>
          {previewVisible && preview && (
            <ol>
              {(["minus", "nominal", "plus"] as const).map((id) => {
                const branch = preview.branches[id];
                return (
                      <li key={id} data-branch={id}>
                        <b>{branch.offsetMps > 0 ? "+5" : branch.offsetMps < 0 ? "−5" : "EXACT"}</b>
                        <span>{formatDistance(
                          branch.runtime.closestMoonCenterDistanceM - MISSION_CONSTANTS.moonRadiusM,
                        )} closest Moon</span>
                        <small>{STATUS_COPY[branch.runtime.status].title}</small>
                      </li>
                );
              })}
            </ol>
          )}
          {previewVisible && !session.activeFlight && (
            <button type="button" className={styles.customFly} onClick={flySealedPlan}>
              FLY THIS PLAN
            </button>
          )}
        </section>

        {runtime && (
          <aside className={styles.customTelemetry} aria-label="Custom flight telemetry">
            <div>
              <span>{isPlaying ? "MODEL RUNNING" : runtime.status === "RUNNING" ? "MODEL PAUSED" : "MODEL STOPPED"}</span>
              <time>{formatClock(runtime.state.elapsedSeconds)}</time>
            </div>
            <dl>
              <div><dt>Speed</dt><dd>{((telemetry?.speedMps ?? 0) / 1_000).toFixed(2)} km/s</dd></div>
              <div><dt>Earth altitude</dt><dd>{formatDistance(telemetry?.earthAltitudeM ?? 0)}</dd></div>
              <div><dt>Moon altitude</dt><dd>{formatDistance(telemetry?.moonAltitudeM ?? 0)}</dd></div>
              <div><dt>Closest Moon</dt><dd>{formatDistance(telemetry?.closestMoonAltitudeM ?? 0)}</dd></div>
              <div><dt>Burn delivered</dt><dd>{telemetry?.deliveredDeltaVMps ?? 0} m/s</dd></div>
              <div><dt>Event count</dt><dd>{runtime.events.length}</dd></div>
            </dl>
          </aside>
        )}

        {runtime && (
          <section className={styles.customFlightControls} aria-label="Custom flight time controls">
            <button
              type="button"
              className={styles.customPlay}
              disabled={!isRunning}
              aria-pressed={isPlaying}
              onClick={() => setPlaying((current) => !current)}
            >
              {isPlaying ? "PAUSE" : isRunning ? "PLAY" : "STOPPED"} <kbd>SPACE</kbd>
            </button>
            <button type="button" disabled={!isRunning} onClick={stepOnce}>STEP <kbd>.</kbd></button>
            <div role="group" aria-label="Model time warp">
              {WARP_OPTIONS.map((option, index) => (
                <button
                  key={option}
                  type="button"
                  aria-pressed={warp === option}
                  onClick={() => setWarp(option)}
                >
                  {option.toLocaleString("en-US")}× <kbd>{index + 1}</kbd>
                </button>
              ))}
            </div>
            {!flight?.caughtUp && <span role="status">CATCHING UP</span>}
          </section>
        )}

        {completed && runtime && receipt && outcome && (
          <section className={styles.customResult} role="status">
            <span>ATTEMPT {session.attempt} · SEALED RUN COMPLETE</span>
            <h2>{outcome.title}</h2>
            <p>{outcome.detail}</p>
            <div className={styles.customResultFacts}>
              <b>{receipt.plan.ignitionDelayMinutes} min ignition</b>
              <b>{receipt.plan.burnDeltaVMps} m/s Δv</b>
              <b>{formatDistance(runtime.closestMoonCenterDistanceM - MISSION_CONSTANTS.moonRadiusM)} closest Moon altitude</b>
            </div>
            <fieldset className={styles.customRetry}>
              <legend>RETRY: CHANGE EXACTLY ONE CONTROL</legend>
              <div role="group" aria-label="Control to change">
                <button
                  type="button"
                  aria-pressed={retryField === "ignitionDelayMinutes"}
                  onClick={() => setRetryControl("ignitionDelayMinutes")}
                >IGNITION</button>
                <button
                  type="button"
                  aria-pressed={retryField === "burnDeltaVMps"}
                  onClick={() => setRetryControl("burnDeltaVMps")}
                >Δv</button>
              </div>
              <label>
                <span>{retryField === "ignitionDelayMinutes" ? "NEW IGNITION" : "NEW Δv"}</span>
                <input
                  type="range"
                  min={CUSTOM_MISSION_LIMITS[retryField].minimum}
                  max={CUSTOM_MISSION_LIMITS[retryField].maximum}
                  step="1"
                  value={retryValue}
                  onChange={(event) => setRetryValue(Number(event.target.value))}
                />
                <output>{retryValue} {retryField === "ignitionDelayMinutes" ? "min" : "m/s"}</output>
              </label>
              <button
                type="button"
                disabled={retryValue === receipt.plan[retryField]}
                onClick={startRetry}
              >
                START ATTEMPT {session.attempt + 1}
              </button>
            </fieldset>
          </section>
        )}
      </section>

      <p id="custom-mission-semantic-state" className={styles.srOnly}>
        Attempt {session.attempt}. Plan {receipt ? "sealed" : "open"}.
        Preview {previewVisible ? "revealed" : "sealed"}.
        Flight {runtime?.status ?? "not started"}.
        {runtime ? ` Model time ${formatClock(runtime.state.elapsedSeconds)}.` : ""}
      </p>
      <p className={styles.srOnly} aria-live="polite" aria-atomic="true">
        {runtime ? `${STATUS_COPY[runtime.status].title}. Last event ${runtime.events.at(-1)?.id ?? "none"}.` : (
          receipt ? `Attempt ${session.attempt} prediction receipt sealed.` : `Attempt ${session.attempt} draft open.`
        )}
      </p>
    </main>
  );
}
