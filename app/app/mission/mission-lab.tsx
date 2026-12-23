"use client";

import { sitePath } from "@/lib/site-path";
import { useEffect, useMemo, useRef, useState } from "react";

import {
  GUIDED_BRANCHES,
  GUIDED_PHASE_COPY,
  NASA_ARTEMIS_II_SOURCE,
  advanceGuidedMission,
  createGuidedMissionRuntime,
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
} from "@/lib/mission/index.ts";
import { guidedCameraTarget } from "@/lib/mission/camera-director.ts";
import { Choice, Facts, More, Slider, World } from "@/components/ui/kit";
import { useStill } from "@/components/scene/stage";
import { CYAN } from "@/lib/scene/color";
import { FlightScene, type FlightView } from "./flight-scene";

const MARKS: Readonly<Record<string, string>> = { PRM_IGNITION: "First burn", TLI_IGNITION: "Burn to the Moon", LUNAR_FLYBY: "Closest to the Moon" };
const WARP_OPTIONS = Object.freeze([1, 100, 1_000, 10_000] as const);
const TABS = [{ id: "artemis", label: "Fly Artemis" }, { id: "moon-flight", label: "Build your own", href: "/mission/custom" }] as const;
const CAMERA_TARGETS: readonly Readonly<{
  id: FlightView;
  label: string;
}>[] = Object.freeze([
  Object.freeze({ id: "orion", label: "Orion" }),
  Object.freeze({ id: "earth", label: "Earth" }),
  Object.freeze({ id: "moon", label: "Moon" }),
  Object.freeze({ id: "fit", label: "Whole trip" }),
]);

interface FlightState {
  readonly runtime: GuidedMissionRuntime;
  readonly caughtUp: boolean;
}

type ReferenceStatus = "idle" | "loading" | "ready" | "error";

function outcomeCopy(runtime: GuidedMissionRuntime): Readonly<{
  title: string;
  detail: string;
}> {
  switch (runtime.status) {
    case "REENTRY_APPROACH_REACHED":
      return {
        title: "You made it back",
        detail:
          "Orion is back, 300 km above Earth. This model stops here, so it doesn’t include re-entry or splashdown.",
      };
    case "IMPACT_EARTH":
      return {
        title: "You hit Earth",
        detail: "This burn brought Orion down into Earth.",
      };
    case "IMPACT_MOON":
      return {
        title: "You hit the Moon",
        detail: "This burn sent Orion into the lunar surface.",
      };
    case "ESCAPE":
      return {
        title: "You left for good",
        detail: "Orion has enough speed never to fall back to Earth.",
      };
    case "TIMEOUT":
      return {
        title: "Out of time",
        detail: "Orion passed the Moon but wasn’t home within twelve days, where this model stops.",
      };
    case "RUNNING":
      return { title: "Mission running", detail: "The live state is still advancing." };
  }
}

export function MissionLab() {
  const [flight, setFlight] = useState<FlightState>(() => {
    const runtime = createGuidedMissionRuntime();
    return { runtime, caughtUp: true };
  });
  const [playing, setPlaying] = useState(false);
  const [missionStarted, setMissionStarted] = useState(false);
  const [warp, setWarp] = useState<(typeof WARP_OPTIONS)[number]>(1_000);
  const [camera, setCamera] = useState<FlightView>("orion");
  const [gravity, setGravity] = useState(false);
  const [autoCamera, setAutoCamera] = useState(true);
  const [referenceStatus, setReferenceStatus] = useState<ReferenceStatus>("idle");
  const [nasaReference, setNasaReference] = useState<CompactNasaReference | null>(null);
  const [nasaProgress, setNasaProgress] = useState(0);
  const playingRef = useRef(playing);
  const warpRef = useRef(warp);
  const still = useStill();
  const runtime = flight.runtime;
  const view = autoCamera ? guidedCameraTarget(runtime.phase) : camera;
  const isPlaying = playing && runtime.status === "RUNNING";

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
    setPlaying(true);
  };

  const togglePlayback = () => {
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
    if (referenceStatus !== "loading") return;
    const controller = new AbortController();
    fetch(sitePath("/data/artemis-ii/artemis-ii-eme2000.v1.json"), {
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
  }, [referenceStatus]);

  const displayState = interpolateGuidedMissionState(runtime);
  const telemetry = deriveMissionTelemetry(runtime, displayState);
  const phaseCopy = GUIDED_PHASE_COPY[runtime.phase];
  const semantic = missionSemanticSnapshot(runtime, phaseCopy.title, displayState);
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

  const chooseCamera = (target: FlightView) => {
    setAutoCamera(false);
    setCamera(target);
  };
  const trails = useMemo(() => [{ points: runtime.trail, color: CYAN }], [runtime.trail]);
  const marks = useMemo(() => runtime.events.filter((event) => MARKS[event.id]).map((event) => ({ xM: event.xM, yM: event.yM, name: MARKS[event.id]! })), [runtime.events]);

  const running = runtime.status === "RUNNING";
  return <World id="artemis" tabs={TABS} tab="artemis"
    stage={<>
      <FlightScene state={displayState} trails={trails} marks={marks} view={view} gravity={gravity} still={still}
        burning={runtime.phase === "TLI_BURN" || runtime.phase === "PRM_BURN"} label="Orion flying round Earth and the Moon." />
      <p className="stage-note"><b>{formatMissionClock(telemetry.elapsedSeconds)}</b>{flight.caughtUp ? "" : " · catching up"}</p>
    </>}
    tools={<><div className="group" role="group" aria-label="Follow">
      <button type="button" aria-pressed={autoCamera} onClick={() => setAutoCamera(true)}>Auto camera</button>
      {CAMERA_TARGETS.map((target) => <button key={target.id} type="button" aria-pressed={!autoCamera && camera === target.id} onClick={() => chooseCamera(target.id)}>{target.label}</button>)}
    </div><button type="button" aria-pressed={gravity} onClick={() => setGravity((shown) => !shown)}>Show gravity</button></>}>
    <div className={running ? "intro" : "result"} aria-live="polite">
      <h1>{!running ? outcome.title : missionStarted ? phaseCopy.title : "Fly Artemis around the Moon"}</h1>
      <p>{!running ? outcome.detail : missionStarted ? phaseCopy.prompt : "Orion is circling Earth. Start the clock and watch the burn send it to the Moon and home again. Drag and zoom the picture at any time."}</p>
    </div>
    {running
      ? <button type="button" className="main" onClick={missionStarted ? togglePlayback : beginMission}>{isPlaying ? "Pause" : missionStarted ? "Continue" : "Start the mission"}</button>
      : <button type="button" className="main" onClick={() => resetBranch()}>Fly it again</button>}
    <Choice label="Time speed" value={warp} onChange={setWarp} options={WARP_OPTIONS.map((option) => ({ id: option, label: `${option.toLocaleString("en-US")}×` }))} />
    <Choice label="Engine burn towards the Moon (restarts the flight)" value={runtime.branchId} onChange={(id) => resetBranch(id)}
      options={Object.values(GUIDED_BRANCHES).map((branch) => ({ id: branch.id, label: `${branch.tliDeltaVMps.toLocaleString("en-US")} m/s` }))} />
    <Facts items={[
      ["Speed", `${(telemetry.speedMps / 1_000).toFixed(2)} km/s`],
      ["Height above Earth", formatMissionDistance(telemetry.earthAltitudeM)],
      ["Height above the Moon", formatMissionDistance(telemetry.moonAltitudeM)],
      ["Closest to the Moon so far", formatMissionDistance(telemetry.closestMoonAltitudeM)],
    ]} />
    <More title="Why is this happening?">
      <p>{phaseCopy.why}</p>
      <Facts items={[
        ["Pull from Earth", `${telemetry.acceleration.earthMagnitudeMps2.toExponential(2)} m/s²`],
        ["Pull from the Moon", `${telemetry.acceleration.moonMagnitudeMps2.toExponential(2)} m/s²`],
        ["Energy relative to Earth", `${(telemetry.earthSpecificEnergyJkg / 1e6).toFixed(2)} MJ/kg`],
      ]} />
      <button type="button" onClick={stepOnce} disabled={!running}>Move one time step</button>
    </More>
    <More title={`Flight log (${runtime.events.length})`}>
      <ol className="log">{[...runtime.events].reverse().map((event) => <li key={event.id}><time>{formatMissionClock(event.elapsedSeconds)}</time> <b>{event.title}</b><p>{event.summary}</p></li>)}</ol>
    </More>
    <More title="Compare with NASA’s flight data" onToggle={(open) => { if (open && referenceStatus === "idle") setReferenceStatus("loading"); }}>
      <p>This is NASA’s published path for Artemis II, in three dimensions. It is separate from the flat model above, so the two aren’t scored against each other.</p>
      {referenceStatus === "loading" && <p role="status">Loading…</p>}
      {referenceStatus === "error" && <p role="alert" className="warn">The NASA data didn’t load. Reload the page to try again.</p>}
      {referenceStatus === "ready" && nasaMetrics && <>
        <Slider label="Time into the flight" shown={`${nasaMetrics.elapsedDays.toFixed(1)} days`} min={0} max={1000} step={1} value={Math.round(nasaProgress * 1_000)} onChange={(value) => setNasaProgress(value / 1_000)} />
        <Facts items={[
          ["Distance from Earth’s centre", `${nasaMetrics.rangeKm.toLocaleString("en-US", { maximumFractionDigits: 0 })} km`],
          ["Speed", `${nasaMetrics.speedKmS.toFixed(2)} km/s`],
        ]} />
      </>}
      <a href={NASA_ARTEMIS_II_SOURCE.landingPage} target="_blank" rel="noreferrer">Open the NASA source</a>
    </More>
    <More title="What is real here?">
      <p>The path is computed from Newton’s gravity for Earth and the Moon in one flat plane. Speeding up time never makes the steps coarser. It leaves out the Sun, air, steering, heating and landing. Distances are to scale. Orion is drawn thousands of times too big, and from far away Earth and the Moon are drawn about three times too big, or you couldn’t see them. It’s a teaching model, not NASA’s navigation.</p>
    </More>
    <p id="mission-semantic-state" className="sr-only">
      {semantic.phase}. {isPlaying ? "Playing" : "Paused"}. Time {semantic.modelTime}. Speed {semantic.spacecraftSpeed}. Height above Earth {semantic.earthAltitude}. Height above the Moon {semantic.lunarAltitude}.
    </p>
  </World>;
}
