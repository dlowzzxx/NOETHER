"use client";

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
import { MISSION_CONSTANTS, createMissionState } from "@/lib/mission/physics.ts";
import { useStill } from "@/components/scene/stage";
import { BLUE, CORAL, CYAN } from "@/lib/scene/color";
import { FlightScene, type FlightView } from "../flight-scene";
import { Choice, Facts, LineKey, Slider, Truth, World } from "@/components/ui/kit";
import { DESIGN_COLORS } from "@/lib/design/tokens";

const DEFAULT_PLAN = Object.freeze({
  ignitionDelayMinutes: 96,
  burnDeltaVMps: 3_090,
});

const TABS = [{ id: "artemis", label: "Fly Artemis", href: "/mission" }, { id: "moon-flight", label: "Build your own" }] as const;

const WARP_OPTIONS = Object.freeze([1, 100, 1_000, 10_000] as const);

const STATUS_COPY: Readonly<Record<CustomMissionStatus, Readonly<{
  title: string;
  detail: string;
}>>> = {
  RUNNING: {
    title: "You’re flying",
    detail: "Orion is following the plan you made.",
  },
  EARTH_RADIUS_CROSSING: {
    title: "You hit Earth",
    detail: "The path came down to Earth’s surface. Try a slightly different burn.",
  },
  MOON_RADIUS_CROSSING: {
    title: "You hit the Moon",
    detail: "The path met the lunar surface. Try a slightly different burn.",
  },
  RETURN_300_KM_AFTER_FLYBY: {
    title: "You flew around the Moon and came home",
    detail: "Orion is back within 300 km of Earth, where this model stops.",
  },
  OUTBOUND_BOUNDARY_REACHED: {
    title: "You left for good",
    detail: "Orion is moving too fast to fall back to Earth.",
  },
  HORIZON_REACHED: {
    title: "Out of time",
    detail: "The model stops after twelve days, and Orion was still flying.",
  },
};

interface FlightState {
  readonly runtime: CustomMissionRuntime;
  readonly caughtUp: boolean;
}

type PlanField = keyof CustomMissionPlan;

const START = createMissionState({ perigeeAltitudeM: 400_000, apogeeAltitudeM: 400_000, moonAngleRad: 0 });
const VIEWS: readonly Readonly<{ id: FlightView; label: string }>[] = [{ id: "fit", label: "Whole trip" }, { id: "orion", label: "Orion" }, { id: "earth", label: "Earth" }, { id: "moon", label: "Moon" }];
const MARKS: Readonly<Record<string, string>> = { PROGRADE_BURN: "Your burn", LUNAR_FLYBY: "Closest to the Moon" };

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
}: Readonly<{
  initialPlan?: CustomMissionPlan;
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
  const playingRef = useRef(playing);
  const warpRef = useRef(warp);
  const still = useStill();
  const [view, setView] = useState<FlightView>("fit");
  const [gravity, setGravity] = useState(false);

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

  const startPlan = (plan: CustomMissionPlan) => {
    setFlight(null);
    setPlaying(false);
    advanceToPreview(createCustomMissionSession(plan));
  };

  const editPlan = (field: PlanField, value: number) => {
    const plan = { ...session.draftPlan, [field]: value };
    if (!capabilities.canEdit) {
      // Changing a control after a flight starts a fresh plan with the new value.
      startPlan(plan);
      return;
    }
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
  };

  const stepOnce = () => {
    setPlaying(false);
    setFlight((current) => current
      ? { runtime: stepCustomMission(current.runtime), caughtUp: true }
      : current);
  };

  const plan = session.draftPlan;
  const state = runtime?.state ?? (previewVisible ? preview?.branches.nominal.runtime.state : undefined) ?? START;
  // Only a preview that matches this exact plan is ever drawn.
  const planned = previewVisible && preview && (!runtime || preview.plan.ignitionDelayMinutes === runtime.plan.ignitionDelayMinutes && preview.plan.burnDeltaVMps === runtime.plan.burnDeltaVMps) ? preview : null;
  const trails = useMemo(() => {
    if (!planned) return runtime ? [{ points: runtime.trail, color: CYAN }] : [];
    const { minus, nominal, plus } = planned.branches;
    return [
      { points: minus.runtime.trail, color: BLUE, strength: runtime ? .3 : .8 }, { points: plus.runtime.trail, color: CORAL, strength: runtime ? .3 : .8 },
      { points: nominal.runtime.trail, color: CYAN, strength: runtime ? .35 : 1.1 }, ...(runtime ? [{ points: runtime.trail, color: CYAN, strength: 1.3 }] : []),
    ];
  }, [planned, runtime]);
  const marks = useMemo(() => (runtime?.events ?? []).filter((event) => MARKS[event.id]).map((event) => ({ xM: event.xM, yM: event.yM, name: MARKS[event.id]! })), [runtime?.events]);
  return <World id="moon-flight" tabs={TABS} tab="moon-flight"
    stage={<>
      <FlightScene state={state} trails={trails} marks={marks} view={view} gravity={gravity} still={still} label="Your planned flight round the Moon." />
      {runtime && <p className="stage-note"><b>{formatClock(runtime.state.elapsedSeconds)}</b>{flight?.caughtUp ? "" : " · catching up"}</p>}
    </>}
    tools={<><div className="group" role="group" aria-label="Follow">
      {VIEWS.map((item) => <button key={item.id} type="button" aria-pressed={view === item.id} onClick={() => setView(item.id)}>{item.label}</button>)}
    </div><button type="button" aria-pressed={gravity} onClick={() => setGravity((shown) => !shown)}>Show gravity</button></>}>
    <div className={completed ? "result" : "intro"} aria-live="polite">
      <h1>{completed && outcome ? outcome.title : runtime ? "You’re flying" : "Build a Moon flight"}</h1>
      <p>{completed && outcome ? outcome.detail : runtime ? "Orion is following your plan. Change a slider to start over with a new one." : "You’re circling Earth, 400 km up. Choose when to fire the engine and how hard. The lines show where you’ll go."}</p>
    </div>
    <Slider label="Wait before firing" shown={`${plan.ignitionDelayMinutes} min`} min={CUSTOM_MISSION_LIMITS.ignitionDelayMinutes.minimum} max={CUSTOM_MISSION_LIMITS.ignitionDelayMinutes.maximum} step={1} value={plan.ignitionDelayMinutes} onChange={(value) => editPlan("ignitionDelayMinutes", value)} />
    <Slider label="Speed added by the burn" shown={`${plan.burnDeltaVMps.toLocaleString("en-US")} m/s`} min={CUSTOM_MISSION_LIMITS.burnDeltaVMps.minimum} max={CUSTOM_MISSION_LIMITS.burnDeltaVMps.maximum} step={1} value={plan.burnDeltaVMps} onChange={(value) => editPlan("burnDeltaVMps", value)} />
    <div className="row">
      <button type="button" onClick={() => editPlan("burnDeltaVMps", Math.max(CUSTOM_MISSION_LIMITS.burnDeltaVMps.minimum, plan.burnDeltaVMps - 1))}>1 m/s less</button>
      <button type="button" onClick={() => editPlan("burnDeltaVMps", Math.min(CUSTOM_MISSION_LIMITS.burnDeltaVMps.maximum, plan.burnDeltaVMps + 1))}>1 m/s more</button>
    </div>
    {!runtime
      ? <button type="button" className="main" onClick={flySealedPlan} disabled={!capabilities.canFly || previewComputing}>Fly this plan</button>
      : completed
        ? <button type="button" className="main" onClick={() => startPlan(plan)}>Back to planning</button>
        : <button type="button" className="main" onClick={() => setPlaying((current) => !current)}>{isPlaying ? "Pause" : "Continue"}</button>}
    {runtime && !completed && <>
      <Choice label="Time speed" value={warp} onChange={setWarp} options={WARP_OPTIONS.map((option) => ({ id: option, label: `${option.toLocaleString("en-US")}×` }))} />
      <button type="button" onClick={stepOnce}>Move one time step</button>
    </>}
    {runtime && telemetry && <Facts items={[
      ["Speed", `${(telemetry.speedMps / 1_000).toFixed(2)} km/s`],
      ["Height above Earth", formatDistance(telemetry.earthAltitudeM)],
      ["Height above the Moon", formatDistance(telemetry.moonAltitudeM)],
      ["Closest to the Moon so far", formatDistance(telemetry.closestMoonAltitudeM)],
    ]} />}
    {!runtime && previewVisible && preview && <section>
      <h2>Tiny changes matter</h2>
      <p className="soft">The same burn, and 5 m/s either side of it:</p>
      <Facts items={(["minus", "nominal", "plus"] as const).map((id) => {
        const branch = preview.branches[id];
        return [branch.offsetMps > 0 ? "5 m/s more" : branch.offsetMps < 0 ? "5 m/s less" : "Your burn", STATUS_COPY[branch.runtime.status].title] as const;
      })} />
      <LineKey items={[[DESIGN_COLORS.gpt, "5 m/s less"], [DESIGN_COLORS.engine, "Your burn"], [DESIGN_COLORS.vermilion, "5 m/s more"]]} />
    </section>}
    <Truth items={[["The paths", "are computed from Newton’s gravity for Earth and the Moon, in one flat plane."], ["Distances", "are to scale. Orion is drawn thousands of times too big, and from far away Earth and the Moon are drawn about three times too big, or you couldn’t see them."], ["Left out:", "the Sun, air, steering and landing."], ["This isn’t", "NASA’s navigation."]]} />
    <p id="custom-mission-semantic-state" className="sr-only">{runtime ? `${STATUS_COPY[runtime.status].title}. Time ${formatClock(runtime.state.elapsedSeconds)}.` : `Planning. Wait ${plan.ignitionDelayMinutes} minutes, then add ${plan.burnDeltaVMps} metres per second.`}</p>
  </World>;
}
