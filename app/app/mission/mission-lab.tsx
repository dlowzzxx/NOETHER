"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";

import {
  GUIDED_BRANCHES,
  GUIDED_PHASE_COPY,
  GUIDED_PHASE_ORDER,
  NASA_ARTEMIS_II_SOURCE,
  advanceGuidedMission,
  createGuidedMissionRuntime,
  guidedPhaseOrdinal,
  createMissionCamera,
  deriveMissionTelemetry,
  formatMissionClock,
  formatMissionDistance,
  interpolateGuidedMissionState,
  missionSemanticSnapshot,
  stepGuidedMission,
} from "@/lib/mission/index.ts";
import type {
  CompactNasaReference,
  GuidedBranchId,
  GuidedMissionRuntime,
  MissionCameraState,
  MissionCameraTarget,
} from "@/lib/mission/index.ts";
import { guidedCameraTarget } from "@/lib/mission/camera-director.ts";
import { DESIGN_CSS_VARIABLES } from "@/lib/design/tokens";
import { CourseRail } from "@/components/course/course-rail";
import { MissionCanvas } from "./mission-canvas";
import styles from "./mission.module.css";

const WARP_OPTIONS = Object.freeze([1, 100, 1_000, 10_000] as const);
const MISSION_TUTORIAL_KEY = "noether.tutorial.mission.v1";
const CAMERA_TARGETS: readonly Readonly<{
  id: Exclude<MissionCameraTarget, "free">;
  label: string;
}>[] = Object.freeze([
  Object.freeze({ id: "orion", label: "Orion" }),
  Object.freeze({ id: "earth", label: "Earth" }),
  Object.freeze({ id: "moon", label: "Moon" }),
  Object.freeze({ id: "fit", label: "Fit" }),
]);

interface FlightState {
  readonly runtime: GuidedMissionRuntime;
  readonly caughtUp: boolean;
}

type ReferenceStatus = "idle" | "loading" | "ready" | "error";
type DrawerId = "why" | "reference";

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
].join(",");

function outcomeCopy(runtime: GuidedMissionRuntime): Readonly<{
  title: string;
  detail: string;
}> {
  switch (runtime.status) {
    case "REENTRY_APPROACH_REACHED":
      return {
        title: "Reentry approach reached",
        detail:
          "The model stops at 300 km altitude. Atmosphere, heating, parachutes, splashdown, and recovery are not simulated.",
      };
    case "IMPACT_EARTH":
      return {
        title: "Earth radius crossed",
        detail: "This branch crossed the model's Earth boundary before scoped completion.",
      };
    case "IMPACT_MOON":
      return {
        title: "Moon radius crossed",
        detail: "This branch crossed the model's lunar surface boundary.",
      };
    case "ESCAPE":
      return {
        title: "Outbound escape",
        detail: "This branch crossed the scoped escape boundary with positive Earth-relative energy.",
      };
    case "TIMEOUT":
      return {
        title: "Twelve-day horizon reached",
        detail: "The branch completed a lunar encounter but did not return to the scoped Earth boundary in time.",
      };
    case "RUNNING":
      return { title: "Mission running", detail: "The live state is still advancing." };
  }
}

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

function useModalDrawer(open: boolean, onClose: () => void) {
  const dialogRef = useRef<HTMLElement>(null);
  const initialFocusRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef(onClose);

  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    const previousFocus = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;

    initialFocusRef.current?.focus();

    const focusableElements = () => (
      [...dialog.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)]
        .filter((element) => element.getClientRects().length > 0)
    );
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeRef.current();
        return;
      }
      if (event.key !== "Tab") return;
      const focusable = focusableElements();
      if (focusable.length === 0) {
        event.preventDefault();
        dialog.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable.at(-1) ?? first;
      const active = document.activeElement;
      if (event.shiftKey && (active === first || !dialog.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !dialog.contains(active))) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      queueMicrotask(() => {
        if (previousFocus?.isConnected) previousFocus.focus();
      });
    };
  }, [open]);

  return { dialogRef, initialFocusRef };
}

export function MissionLab() {
  const [flight, setFlight] = useState<FlightState>(() => {
    const runtime = createGuidedMissionRuntime();
    return { runtime, caughtUp: true };
  });
  const [playing, setPlaying] = useState(false);
  const [missionStarted, setMissionStarted] = useState(false);
  const [tutorialStep, setTutorialStep] = useState<0 | 1 | 2 | null>(null);
  const [warp, setWarp] = useState<(typeof WARP_OPTIONS)[number]>(1);
  const [camera, setCamera] = useState<MissionCameraState>(() => (
    createMissionCamera(createGuidedMissionRuntime().state)
  ));
  const [autoCamera, setAutoCamera] = useState(true);
  const [activeDrawer, setActiveDrawer] = useState<DrawerId | null>(null);
  const [referenceStatus, setReferenceStatus] = useState<ReferenceStatus>("idle");
  const [nasaReference, setNasaReference] = useState<CompactNasaReference | null>(null);
  const [nasaProgress, setNasaProgress] = useState(0);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const playingRef = useRef(playing);
  const warpRef = useRef(warp);
  const reducedMotion = useReducedMotion();
  const runtime = flight.runtime;
  const directedCamera = autoCamera
    ? { ...camera, target: guidedCameraTarget(runtime.phase) }
    : camera;
  const isPlaying = playing && runtime.status === "RUNNING";
  const drawerOpen = activeDrawer !== null;
  const closeDrawer = () => setActiveDrawer(null);
  const { dialogRef, initialFocusRef } = useModalDrawer(drawerOpen, closeDrawer);

  useEffect(() => {
    let cancelled = false;
    let nextStep: 0 | null = null;
    try {
      if (window.localStorage.getItem(MISSION_TUTORIAL_KEY) !== "dismissed") nextStep = 0;
    } catch {
      nextStep = 0;
    }
    queueMicrotask(() => { if (!cancelled) setTutorialStep(nextStep); });
    return () => { cancelled = true; };
  }, []);

  const rememberTutorialDismissal = () => {
    try {
      window.localStorage.setItem(MISSION_TUTORIAL_KEY, "dismissed");
    } catch {
      // Storage is optional. The mission remains fully usable when it is unavailable.
    }
    setTutorialStep(null);
  };

  const skipTutorial = () => {
    rememberTutorialDismissal();
    setMissionStarted(true);
    setPlaying(false);
  };

  useEffect(() => {
    const surface = surfaceRef.current;
    if (!surface) return;
    surface.inert = drawerOpen;
    return () => {
      surface.inert = false;
    };
  }, [drawerOpen]);

  useEffect(() => {
    playingRef.current = isPlaying;
    warpRef.current = warp;
  }, [isPlaying, warp]);

  useEffect(() => {
    let frame = 0;
    let lastTime = performance.now();
    const resetWallClock = () => {
      lastTime = performance.now();
    };
    const tick = (now: number) => {
      const wallSeconds = Math.min(0.1, Math.max(0, (now - lastTime) / 1_000));
      lastTime = now;
      if (playingRef.current && !document.hidden && wallSeconds > 0) {
        setFlight((current) => {
          const advanced = advanceGuidedMission(
            current.runtime,
            wallSeconds * warpRef.current,
            420,
          );
          return {
            runtime: advanced.runtime,
            caughtUp: advanced.caughtUp,
          };
        });
      }
      frame = requestAnimationFrame(tick);
    };
    document.addEventListener("visibilitychange", resetWallClock);
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", resetWallClock);
    };
  }, []);

  const resetBranch = (branchId: GuidedBranchId = runtime.branchId) => {
    const nextRuntime = createGuidedMissionRuntime(branchId);
    setFlight({ runtime: nextRuntime, caughtUp: true });
    setCamera(createMissionCamera(nextRuntime.state));
    setAutoCamera(true);
    setPlaying(false);
  };

  const stepOnce = () => {
    setMissionStarted(true);
    setPlaying(false);
    setFlight((current) => ({
      runtime: stepGuidedMission(current.runtime),
      caughtUp: true,
    }));
  };

  const beginMission = () => {
    setMissionStarted(true);
    setWarp(1);
    setPlaying(true);
    setTutorialStep((current) => current === 0 ? 1 : current);
  };

  const togglePlayback = () => {
    if (tutorialStep === 2) rememberTutorialDismissal();
    setPlaying((current) => !current);
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const element = event.target as HTMLElement | null;
      if (element && ["INPUT", "TEXTAREA", "SELECT", "BUTTON", "A"].includes(element.tagName)) {
        return;
      }
      if (event.key === " ") {
        event.preventDefault();
        if (runtime.status === "RUNNING") {
          setMissionStarted(true);
          togglePlayback();
        }
      } else if (event.key === ".") {
        event.preventDefault();
        stepOnce();
      } else if (event.key.toLowerCase() === "r") {
        event.preventDefault();
        resetBranch();
      } else if (/^[1-4]$/u.test(event.key)) {
        event.preventDefault();
        setWarp(WARP_OPTIONS[Number(event.key) - 1]);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  useEffect(() => {
    if (activeDrawer !== "reference" || referenceStatus !== "loading") return;
    const controller = new AbortController();
    fetch("/data/artemis-ii/artemis-ii-eme2000.v1.json", {
      signal: controller.signal,
      credentials: "same-origin",
    })
      .then((response) => {
        if (!response.ok) throw new Error(`NASA_REFERENCE_${response.status}`);
        return response.json() as Promise<CompactNasaReference>;
      })
      .then((reference) => {
        setNasaReference(reference);
        setReferenceStatus("ready");
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setReferenceStatus("error");
      });
    return () => controller.abort();
  }, [activeDrawer, referenceStatus]);

  const displayState = interpolateGuidedMissionState(runtime);
  const telemetry = deriveMissionTelemetry(runtime, displayState);
  const phaseCopy = GUIDED_PHASE_COPY[runtime.phase];
  const semantic = missionSemanticSnapshot(runtime, phaseCopy.title, displayState);
  const latestEvent = runtime.events.at(-1);
  const outcome = outcomeCopy(runtime);
  const selectedReferenceSample = useMemo(() => {
    if (!nasaReference || nasaReference.samples.length === 0) return null;
    const index = Math.min(
      nasaReference.samples.length - 1,
      Math.floor(nasaProgress * (nasaReference.samples.length - 1)),
    );
    return nasaReference.samples[index];
  }, [nasaProgress, nasaReference]);
  const nasaMetrics = selectedReferenceSample ? {
    elapsedDays: selectedReferenceSample[1] / 86_400,
    rangeKm: Math.hypot(
      selectedReferenceSample[2],
      selectedReferenceSample[3],
      selectedReferenceSample[4],
    ),
    speedKmS: Math.hypot(
      selectedReferenceSample[5],
      selectedReferenceSample[6],
      selectedReferenceSample[7],
    ),
  } : null;

  const chooseCamera = (target: Exclude<MissionCameraTarget, "free">) => {
    setAutoCamera(false);
    setCamera((current) => ({ ...current, target }));
    setTutorialStep((current) => current === 1 ? 2 : current);
  };

  const changeCameraManually = (nextCamera: MissionCameraState) => {
    setAutoCamera(false);
    setCamera(nextCamera);
    setTutorialStep((current) => current === 1 ? 2 : current);
  };

  const openReference = () => {
    setActiveDrawer("reference");
    if (referenceStatus === "idle") setReferenceStatus("loading");
  };

  return (
    <main className={styles.shell} style={DESIGN_CSS_VARIABLES} data-run-status={runtime.status} data-started={missionStarted}>
      <CourseRail active="detector" />
      <div
        ref={surfaceRef}
        className={styles.appSurface}
        aria-hidden={drawerOpen ? true : undefined}
      >
      <header className={styles.topBar} data-started={missionStarted}>
        <Link className={styles.wordmark} href="/" aria-label="Return to the NOETHER workbench">
          <b>NOETHER</b>
          <span>ARTEMIS LIVE</span>
        </Link>
        {missionStarted ? <><div className={styles.phaseReadout}>
          <span>PHASE {guidedPhaseOrdinal(runtime.phase)} / {GUIDED_PHASE_ORDER.length}</span>
          <b>{phaseCopy.title}</b>
        </div>
        <output className={styles.clock} aria-label="Mission model time">
          {formatMissionClock(telemetry.elapsedSeconds)}
        </output>
        <button
          type="button"
          className={styles.headerButton}
          aria-haspopup="dialog"
          onClick={() => setActiveDrawer("why")}
        >
          WHY?
        </button>
        <button
          type="button"
          className={styles.headerButton}
          aria-haspopup="dialog"
          onClick={openReference}
        >
          NASA DATA
        </button>
        <Link className={styles.guidedCustomLink} href="/mission/custom">
          <span className={styles.desktopModeLabel}>BUILD A FLIGHT</span>
          <span className={styles.mobileModeLabel}>BUILD</span>
        </Link></> : <div className={styles.beforeLaunchLabel}><span>GUIDED FLIGHT</span><b>One live model · starts at 1×</b></div>}
      </header>

      <section className={styles.worldStage} aria-label="Live Artemis educational mission">
        <MissionCanvas
          runtime={runtime}
          camera={directedCamera}
          reducedMotion={reducedMotion}
          onCameraChange={changeCameraManually}
        />

        {missionStarted ? <section className={styles.phaseCard}>
          <span>{runtime.status === "RUNNING" && isPlaying ? "LIVE MODEL" : "MODEL PAUSED"}</span>
          <h1>{phaseCopy.title}</h1>
          <p>{runtime.status === "RUNNING" ? phaseCopy.prompt : outcome.detail}</p>
          {latestEvent && <small>LAST EVENT · {latestEvent.title}</small>}
        </section> : <section className={styles.missionStartCard}>
          <span>{tutorialStep === 0 ? "GUIDED START · 1 / 3" : "ONE OBJECT · ONE LIVE MODEL"}</span>
          <h1>Fly Artemis from the first second.</h1>
          <p>Start at real-time speed. Watch Orion move, then earn the camera, telemetry, branch burns, and time warp.</p>
          <button type="button" onClick={beginMission}>BEGIN THE MISSION · 1×</button>
          {tutorialStep === 0 && <button type="button" className={styles.skipTutorial} onClick={skipTutorial}>SKIP TOUR · OPEN FREE PLAY</button>}
        </section>}

        {missionStarted && tutorialStep === null && <aside className={styles.telemetryPanel} aria-label="Live mission telemetry">
          <div className={styles.telemetryHeading}>
            <span>MODEL TELEMETRY</span>
            <i data-active={playing && runtime.status === "RUNNING"} aria-hidden="true" />
          </div>
          <dl>
            <div><dt>Velocity</dt><dd>{(telemetry.speedMps / 1_000).toFixed(2)} km/s</dd></div>
            <div><dt>Earth altitude</dt><dd>{formatMissionDistance(telemetry.earthAltitudeM)}</dd></div>
            <div><dt>Earth range</dt><dd>{formatMissionDistance(telemetry.earthRangeM)}</dd></div>
            <div><dt>Lunar altitude</dt><dd>{formatMissionDistance(telemetry.moonAltitudeM)}</dd></div>
            <div><dt>Closest Moon</dt><dd>{formatMissionDistance(telemetry.closestMoonAltitudeM)}</dd></div>
            <div><dt>Earth acceleration</dt><dd>{telemetry.acceleration.earthMagnitudeMps2.toExponential(2)} m/s²</dd></div>
            <div><dt>Moon acceleration</dt><dd>{telemetry.acceleration.moonMagnitudeMps2.toExponential(2)} m/s²</dd></div>
            <div><dt>Earth-relative energy</dt><dd>{(telemetry.earthSpecificEnergyJkg / 1e6).toFixed(2)} MJ/kg</dd></div>
          </dl>
        </aside>}

        {missionStarted && (tutorialStep === null || tutorialStep === 1) && <nav className={styles.cameraControls} aria-label="Mission camera">
          <span>CAMERA</span>
          {tutorialStep === 1 ? <button type="button" onClick={() => chooseCamera("moon")}>FOLLOW THE MOON</button> : <><button
            type="button"
            aria-pressed={autoCamera}
            onClick={() => setAutoCamera(true)}
          >
            Auto
          </button>
          {CAMERA_TARGETS.map((target) => (
            <button
              key={target.id}
              type="button"
              aria-pressed={!autoCamera && camera.target === target.id}
              onClick={() => chooseCamera(target.id)}
            >
              {target.label}
            </button>
          ))}</>}
        </nav>}

        {missionStarted && tutorialStep === null && <fieldset className={styles.branchControls}>
          <legend>RESTART WITH A MOON-TRANSFER BURN</legend>
          {Object.values(GUIDED_BRANCHES).map((branch) => (
            <button
              key={branch.id}
              type="button"
              aria-pressed={runtime.branchId === branch.id}
              onClick={() => resetBranch(branch.id)}
            >
              <b>{branch.label}</b>
              <span>{branch.tliDeltaVMps} m/s</span>
            </button>
          ))}
        </fieldset>}

        {missionStarted && (tutorialStep === null || tutorialStep === 2) && <section className={styles.flightControls} data-tutorial={tutorialStep ?? undefined} aria-label="Mission time controls">
          <button
            type="button"
            className={styles.playButton}
            disabled={runtime.status !== "RUNNING"}
            aria-pressed={isPlaying}
            onClick={togglePlayback}
          >
            {isPlaying ? "PAUSE" : runtime.status === "RUNNING" ? "PLAY" : "STOPPED"}
            <kbd>SPACE</kbd>
          </button>
          {tutorialStep !== 2 && <><button type="button" onClick={stepOnce} disabled={runtime.status !== "RUNNING"}>
            STEP <kbd>.</kbd>
          </button>
          <div className={styles.warpControls} role="group" aria-label="Model time warp">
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
          <button type="button" onClick={() => resetBranch()}>
            RESTART <kbd>R</kbd>
          </button></>}
          {!flight.caughtUp && <span className={styles.catchup} role="status">CATCHING UP</span>}
        </section>}

        {missionStarted && tutorialStep !== null && tutorialStep > 0 && <aside className={styles.missionTutorial} role="status" aria-live="polite">
          <button type="button" onClick={skipTutorial}>SKIP TOUR</button>
          <span>GUIDED START · {tutorialStep + 1} / 3</span>
          <h2>{tutorialStep === 1 ? "The camera moved itself. Now you take it." : "Pause time. The physics state will wait."}</h2>
          <p>{tutorialStep === 1 ? "Drag the world, pinch or scroll, or use the single camera action below." : "Use the highlighted Pause action. Then every instrument unlocks for free play."}</p>
        </aside>}

        {runtime.status !== "RUNNING" && (
          <section className={styles.resultCard} role="status">
            <span>{runtime.branchId.toUpperCase()} · {runtime.selectedTliDeltaVMps} m/s</span>
            <h2>{outcome.title}</h2>
            <p>{outcome.detail}</p>
            <button type="button" onClick={() => resetBranch()}>RETRY THIS BRANCH</button>
          </section>
        )}
      </section>
      </div>

      <p id="mission-semantic-state" className={styles.srOnly}>
        Phase: {semantic.phase}. Playback: {isPlaying ? "playing" : "paused"}.
        Model state: {semantic.runStatus}. Model time: {semantic.modelTime}.
        Orion speed: {semantic.spacecraftSpeed}. Earth altitude: {semantic.earthAltitude}.
        Lunar altitude: {semantic.lunarAltitude}. Closest lunar altitude: {semantic.closestLunarAltitude}.
        Burn: {semantic.burn}. Scope: {semantic.scope}
      </p>

      <p className={styles.srOnly} aria-live="polite" aria-atomic="true">
        Mission phase: {phaseCopy.title}.
        {latestEvent ? ` Latest event: ${latestEvent.title}. ${latestEvent.summary}` : ""}
      </p>

      {activeDrawer === "why" && (
        <aside
          ref={dialogRef}
          className={styles.drawer}
          role="dialog"
          aria-modal="true"
          aria-labelledby="mission-why-title"
          tabIndex={-1}
        >
          <button
            ref={initialFocusRef}
            type="button"
            className={styles.drawerClose}
            onClick={closeDrawer}
          >
            CLOSE
          </button>
          <span>WHAT THE MODEL IS DOING</span>
          <h2 id="mission-why-title">{phaseCopy.title}</h2>
          <p className={styles.drawerLead}>{phaseCopy.why}</p>
          <dl className={styles.scopeList}>
            <div><dt>Law</dt><dd>Planar Newtonian Earth–Moon point masses with a massless spacecraft.</dd></div>
            <div><dt>Integrator</dt><dd>Deterministic velocity Verlet on an audited 10 / 60 / 300 second schedule.</dd></div>
            <div><dt>Warp</dt><dd>Batches that same schedule. It never enlarges a physics step.</dd></div>
            <div><dt>Missing</dt><dd>Sun, J2, atmosphere, attitude, operational navigation, heating, and landing.</dd></div>
          </dl>
          <h3>EVENT TAPE</h3>
          <ol className={styles.eventTape}>
            {[...runtime.events].reverse().map((event) => (
              <li key={event.id}>
                <time>{formatMissionClock(event.elapsedSeconds)}</time>
                <div><b>{event.title}</b><p>{event.summary}</p></div>
              </li>
            ))}
          </ol>
        </aside>
      )}

      {activeDrawer === "reference" && (
        <aside
          ref={dialogRef}
          className={`${styles.drawer} ${styles.referenceDrawer}`}
          role="dialog"
          aria-modal="true"
          aria-labelledby="nasa-title"
          tabIndex={-1}
        >
          <button
            ref={initialFocusRef}
            type="button"
            className={styles.drawerClose}
            onClick={closeDrawer}
          >
            CLOSE
          </button>
          <span>SEPARATE EVIDENCE LANE</span>
          <h2 id="nasa-title">NASA/JSC flight-derived reference</h2>
          <p className={styles.drawerLead}>
            Earth-centered EME2000 planning/reference ephemeris. It is not this 2D model, live telemetry,
            certification, or endorsement.
          </p>
          {referenceStatus === "loading" && <p role="status">Reading the pinned local reference…</p>}
          {referenceStatus === "error" && (
            <p role="alert">The checked-in reference could not be read. No values were substituted.</p>
          )}
          {referenceStatus === "ready" && nasaMetrics && (
            <>
              <div className={styles.referenceMetrics} aria-live="polite">
                <div><span>Elapsed</span><b>{nasaMetrics.elapsedDays.toFixed(2)} days</b></div>
                <div><span>3D Earth range</span><b>{nasaMetrics.rangeKm.toLocaleString("en-US", { maximumFractionDigits: 0 })} km</b></div>
                <div><span>3D speed</span><b>{nasaMetrics.speedKmS.toFixed(3)} km/s</b></div>
              </div>
              <label className={styles.referenceScrub}>
                <span>REFERENCE TIMELINE <output>{Math.round(nasaProgress * 100)}%</output></span>
                <input
                  type="range"
                  min="0"
                  max="1000"
                  value={Math.round(nasaProgress * 1_000)}
                  onChange={(event) => setNasaProgress(Number(event.target.value) / 1_000)}
                />
              </label>
            </>
          )}
          <div className={styles.referenceBoundary}>
            <b>NO POSITION SCORE</b>
            <p>
              Different dimensions, frames, initial states, and burn programs make a naive point-by-point
              error score invalid. The reference lane reports only its own range and speed.
            </p>
          </div>
          <a href={NASA_ARTEMIS_II_SOURCE.landingPage} target="_blank" rel="noreferrer">
            OPEN THE NAMED NASA SOURCE ↗
          </a>
        </aside>
      )}
    </main>
  );
}
