"use client";

import { sitePath } from "@/lib/site-path";
import { useEffect, useMemo, useRef, useState } from "react";
import { assertFixedPinnExport, type FixedPinnExport } from "@/lib/conservation";
import {
  BROKEN_EARTH_CASE_SCENARIO,
  FITTED_HIGH_E_SCENARIO,
  ORBIT_SCENARIOS,
  buildReferenceBundle,
  comparisonMetrics,
  earthRadiusNormalized,
  evaluatePriorPinn,
  type InitialStateSource,
  type OrbitOverlays,
  type OrbitScenarioPack,
  type OrbitState,
  type Point2,
  type PriorPinnRun,
  type ReferenceBundle,
} from "@/lib/orbit";
import { Choice, Facts, LineKey, More, Slider, World } from "@/components/ui/kit";
import { DESIGN_COLORS } from "@/lib/design/tokens";
import { useStill } from "@/components/scene/stage";
import { TestScene } from "./test-scene";
import { LawDuelLab } from "./law-duel-lab";
import { OrbitCaseStory } from "./orbit-case-story";
import { CASE_TABS } from "./tabs";

const DEFAULT_OVERLAYS: OrbitOverlays = {
  errorVectors: true,
  trainingSupport: true,
  collocationPolicy: false,
  domain: false,
  learnerArc: true,
};

function cloneState(state: OrbitState): OrbitState {
  return { x: state.x, y: state.y, vx: state.vx, vy: state.vy };
}

function keepAwayFromPointMassSingularity(state: OrbitState): OrbitState {
  const radius = Math.hypot(state.x, state.y);
  if (radius >= 0.05) return state;
  const angle = radius > 1e-9 ? Math.atan2(state.y, state.x) : 0;
  return { ...state, x: Math.cos(angle) * 0.05, y: Math.sin(angle) * 0.05 };
}

function format(value: number | null, digits = 3): string {
  if (value === null || !Number.isFinite(value)) return "None";
  return value.toLocaleString(undefined, { maximumFractionDigits: digits });
}

function normalizedToKm(value: number | null, scenario: OrbitScenarioPack): number | null {
  return value === null ? null : value * scenario.semiMajorAxisM / 1000;
}

function OrbitInstrument() {
  const [priorModel, setPriorModel] = useState<FixedPinnExport | null>(null);
  const [priorLoadError, setPriorLoadError] = useState<string | null>(null);
  const [scenarioId, setScenarioId] = useState(BROKEN_EARTH_CASE_SCENARIO.id);
  const scenario = useMemo(
    () => ORBIT_SCENARIOS.find((candidate) => candidate.id === scenarioId) ?? BROKEN_EARTH_CASE_SCENARIO,
    [scenarioId],
  );
  const [initialState, setInitialState] = useState<OrbitState>(() => cloneState(BROKEN_EARTH_CASE_SCENARIO.initialState));
  const [initialStateSource, setInitialStateSource] = useState<InitialStateSource>(BROKEN_EARTH_CASE_SCENARIO.initialStateSource);
  const [referenceMode, setReferenceMode] = useState<ReferenceBundle["mode"]>("trusted");
  const [overlays, setOverlays] = useState<OrbitOverlays>(DEFAULT_OVERLAYS);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<1 | 4>(1);
  const [drawing, setDrawing] = useState(false);
  const [learnerArc, setLearnerArc] = useState<readonly Point2[]>([]);
  const [predictionPoint, setPredictionPoint] = useState<Point2>(() => ({
    x: BROKEN_EARTH_CASE_SCENARIO.initialState.x,
    y: BROKEN_EARTH_CASE_SCENARIO.initialState.y,
  }));
  const lastFrame = useRef<number | null>(null);
  const [follow, setFollow] = useState(false);
  const still = useStill();

  const reference = useMemo(
    () => buildReferenceBundle(initialState, scenario, referenceMode),
    [initialState, referenceMode, scenario],
  );
  const prior = useMemo<PriorPinnRun>(() => {
    if (priorLoadError) return {
      status: "unavailable",
      code: "MODEL_LOAD_FAILED",
      modelLabel: "Prior direct t-to-state PINN",
      explanation: priorLoadError,
    };
    if (!priorModel) return {
      status: "loading",
      code: "MODEL_LOADING",
      modelLabel: "Prior direct t-to-state PINN",
      explanation: "Loading the checked-in frozen weights from this site.",
    };
    return evaluatePriorPinn(priorModel, { scenarioId, initialState, initialStateSource });
  }, [initialState, initialStateSource, priorLoadError, priorModel, scenarioId]);
  const supportRun = useMemo(() => priorModel ? evaluatePriorPinn(priorModel, {
      scenarioId: FITTED_HIGH_E_SCENARIO.id,
      initialState: FITTED_HIGH_E_SCENARIO.initialState,
      initialStateSource: "frozen_export",
    }) : null,
    [priorModel],
  );
  if (supportRun && supportRun.status !== "ready") throw new Error("FROZEN_SUPPORT_TRACE_UNAVAILABLE");

  const lastIndex = reference.primary.samples.length - 1;
  const metrics = useMemo(
    () => comparisonMetrics(reference.primary, prior, initialState, index),
    [index, initialState, prior, reference.primary],
  );
  const referenceSample = reference.primary.samples[Math.min(index, lastIndex)];
  const priorSample = prior.status === "ready" ? prior.trace.samples[Math.min(index, prior.trace.samples.length - 1)] : null;
  const physicalDomain = reference.primary.physicalDomain;
  const referenceAuditKm = normalizedToKm(reference.maxNumericalVsAnalytic, scenario);

  useEffect(() => {
    let cancelled = false;
    fetch(sitePath("/data/pinn/models/highly_elliptical.v1.json"))
      .then((response) => {
        if (!response.ok) throw new Error(`Frozen weights returned HTTP ${response.status}.`);
        return response.json() as Promise<unknown>;
      })
      .then((payload) => {
        const model = payload as FixedPinnExport;
        assertFixedPinnExport(model);
        if (!cancelled) setPriorModel(model);
      })
      .catch((error: unknown) => {
        if (!cancelled) setPriorLoadError(error instanceof Error ? error.message : "Frozen weights could not be loaded.");
      });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    const visibility = () => {
      if (document.visibilityState === "hidden") setPlaying(false);
    };
    document.addEventListener("visibilitychange", visibility);
    return () => document.removeEventListener("visibilitychange", visibility);
  }, []);

  useEffect(() => {
    if (!playing) {
      lastFrame.current = null;
      return;
    }
    let animationFrame = 0;
    const tick = (now: number) => {
      lastFrame.current ??= now;
      const previous = lastFrame.current;
      const elapsed = Math.min(80, now - previous);
      const advance = Math.max(1, Math.floor(elapsed / 18) * speed);
      if (elapsed >= 15) {
        setIndex((current) => {
          const next = Math.min(lastIndex, current + advance);
          if (next >= lastIndex) setPlaying(false);
          return next;
        });
        lastFrame.current = now;
      }
      animationFrame = requestAnimationFrame(tick);
    };
    animationFrame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animationFrame);
  }, [lastIndex, playing, speed]);

  const selectScenario = (id: string) => {
    const next = ORBIT_SCENARIOS.find((candidate) => candidate.id === id);
    if (!next) return;
    setScenarioId(next.id);
    setInitialState(cloneState(next.initialState));
    setInitialStateSource(next.initialStateSource);
    setReferenceMode("trusted");
    setIndex(0);
    setPlaying(false);
    setDrawing(false);
    setLearnerArc([]);
    setPredictionPoint({ x: next.initialState.x, y: next.initialState.y });
  };

  const modifyInitialState = (state: OrbitState) => {
    setInitialState(keepAwayFromPointMassSingularity(state));
    setInitialStateSource("learner_modified");
    setIndex(0);
    setPlaying(false);
  };

  const reset = () => {
    setInitialState(cloneState(scenario.initialState));
    setInitialStateSource(scenario.initialStateSource);
    setReferenceMode("trusted");
    setIndex(0);
    setPlaying(false);
    setDrawing(false);
    setLearnerArc([]);
    setPredictionPoint({ x: scenario.initialState.x, y: scenario.initialState.y });
  };

  const toggleOverlay = (key: keyof OrbitOverlays) => {
    setOverlays((current) => ({ ...current, [key]: !current[key] }));
  };

  const launch = () => {
    setDrawing(false);
    if (index >= lastIndex) setIndex(0);
    setPlaying((current) => !current);
  };

  const isBroken = scenarioId === BROKEN_EARTH_CASE_SCENARIO.id;
  const throughEarth = physicalDomain === "intersects_earth";
  const [title, text] = throughEarth
    ? ["This orbit goes through Earth", "No satellite could fly this, so it can’t be used to judge an AI. Yet this is the path the old test called “correct”."]
    : prior.status === "ready"
      ? ["A fair test", "This is the one orbit the old AI learned. Play it and see how closely it follows the physics."]
      : prior.status === "loading"
        ? ["Loading the old AI", "This takes a moment."]
        : ["The old AI has no answer here", "It learned to replay one orbit from the clock alone. It never learned gravity, so a new launch means nothing to it."];

  return <World id="broken-test" tabs={CASE_TABS} tab="instrument"
    stage={supportRun?.status === "ready" ? <TestScene
      reference={reference.primary}
      prior={prior.status === "ready" ? prior.trace : null}
      supportTrace={supportRun.trace}
      initialState={initialState}
      earthRadius={earthRadiusNormalized(scenario)}
      index={index}
      overlays={overlays}
      drawing={drawing}
      learnerArc={learnerArc}
      follow={follow}
      still={still}
      onInitialStateChange={modifyInitialState}
      onLearnerArcChange={setLearnerArc}
    /> : <p className="stage-note" role="status">{priorLoadError ? "The old AI didn’t load. Reload the page to try again." : "Loading…"}</p>}
    tools={<>
      <button type="button" aria-pressed={follow} onClick={() => setFollow((current) => !current)}>Follow the satellite</button>
      <button type="button" aria-pressed={overlays.domain} onClick={() => toggleOverlay("domain")}>See inside Earth</button>
      <button type="button" onClick={() => { setPlaying(false); setIndex((current) => Math.min(lastIndex, current + 1)); }}>Step</button>
      <button type="button" aria-pressed={speed === 4} onClick={() => setSpeed(speed === 4 ? 1 : 4)}>4× speed</button>
      <button type="button" onClick={reset}>Reset</button>
    </>}>
    <div className={throughEarth ? "result" : "intro"} aria-live="polite"><h1>{title}</h1><p>{text}</p></div>
    <button type="button" className="main" onClick={launch}>{playing ? "Pause" : index === 0 || index === lastIndex ? "Play the orbit" : "Continue"}</button>
    <button type="button" onClick={() => selectScenario(isBroken ? FITTED_HIGH_E_SCENARIO.id : BROKEN_EARTH_CASE_SCENARIO.id)}>{isBroken ? "Show a fair test instead" : "Back to the broken test"}</button>
    <Slider label="Time" shown={`${format(index / lastIndex * 100, 0)}% of the orbit`} min={0} max={lastIndex} step={1} value={index} onChange={(value) => { setPlaying(false); setIndex(value); }} />
    <LineKey items={[[DESIGN_COLORS.engine, "Physics"], [DESIGN_COLORS.gpt, "Old AI"], [DESIGN_COLORS.learner, "Yours"], [DESIGN_COLORS.vermilion, "The AI’s error"]]} />
    <Facts items={[
      ["Distance between AI and physics", prior.status === "ready" ? `${format(normalizedToKm(metrics.currentPositionError, scenario), 2)} km` : "No AI path"],
      ["Can this test judge the AI?", throughEarth ? "No, the orbit is impossible" : prior.status === "ready" ? "Yes" : "No, it has no path"],
    ]} />
    <More title="Change the launch">
      <p>Drag the yellow point or the end of its line on the picture, or use these.</p>
      <label className="field"><span>Start from</span><select value={scenarioId} onChange={(event) => selectScenario(event.target.value)}>
        {ORBIT_SCENARIOS.map((candidate) => <option key={candidate.id} value={candidate.id}>{candidate.label}</option>)}
      </select></label>
      <p>{scenario.teachingNote}</p>
      {([["x", "Position, left to right"], ["y", "Position, down to up"], ["vx", "Speed, left to right"], ["vy", "Speed, down to up"]] as const).map(([key, label]) => {
        const limit = key === "x" || key === "y" ? 2.5 : 4.5;
        return <Slider key={key} label={label} shown={format(initialState[key], 2)} min={-limit} max={limit} step={.01} value={initialState[key]} onChange={(value) => modifyInitialState({ ...initialState, [key]: value })} />;
      })}
    </More>
    <More title="Break the physics on purpose">
      <p>The old test took steps that were too big, and the error piled up. You can do the same here.</p>
      <Choice label="The physics calculation" value={referenceMode} onChange={(mode) => { setReferenceMode(mode); setIndex(0); setPlaying(false); }} options={[{ id: "trusted", label: "Careful" }, { id: "coarse_sabotage", label: "Too coarse" }]} />
      <Facts items={[["Steps", reference.numericalSteps.toLocaleString()], ["Largest error", `${format(referenceAuditKm, 3)} km`]]} />
      <p>{reference.limitation}</p>
    </More>
    <More title="Draw your own prediction">
      <button type="button" aria-pressed={drawing} onClick={() => { setDrawing((current) => !current); setPlaying(false); setIndex(0); }}>{drawing ? "Finish drawing" : learnerArc.length ? "Draw it again" : "Draw on the picture"}</button>
      <p>Or build it point by point:</p>
      {(["x", "y"] as const).map((axis) => <Slider key={axis} label={axis === "x" ? "Next point, left to right" : "Next point, down to up"} shown={format(predictionPoint[axis], 2)} min={-2.5} max={2.5} step={.05} value={predictionPoint[axis]} onChange={(value) => setPredictionPoint((current) => ({ ...current, [axis]: value }))} />)}
      <div className="row">
        <button type="button" onClick={() => { setPlaying(false); setDrawing(false); setLearnerArc((current) => [...current, predictionPoint].slice(-240)); }}>Add point</button>
        <button type="button" disabled={learnerArc.length === 0} onClick={() => setLearnerArc([])}>Clear</button>
      </div>
    </More>
    <More title="Show or hide lines">
      <div className="row">{([["errorVectors", "The AI’s error"], ["trainingSupport", "The orbit it learned"], ["collocationPolicy", "Training points"]] as const).map(([key, label]) => <button key={key} type="button" aria-pressed={overlays[key]} onClick={() => toggleOverlay(key)}>{label}</button>)}</div>
      {overlays.collocationPolicy && <p>The exact training points weren’t saved. These are rebuilt from the same rule.</p>}
    </More>
    <More title="The numbers">
      <Facts items={[
        ["Physics: energy change", `${format(metrics.currentReferenceEnergyDriftPct, 4)}%`],
        ["Old AI: spin change", metrics.currentPriorMomentumDriftPct === null ? "None" : `${format(metrics.currentPriorMomentumDriftPct, 4)}%`],
        ["Old AI: how far it breaks gravity’s law", format(metrics.currentResidualNorm, 4)],
      ]} />
      <div className="scroll"><table>
        <thead><tr><th /><th>x</th><th>y</th><th>speed x</th><th>speed y</th></tr></thead>
        <tbody>{([["Physics", referenceSample.state], ["Old AI", priorSample?.state]] as const).map(([name, state]) => <tr key={name}><th>{name}</th>{(["x", "y", "vx", "vy"] as const).map((key) => <td key={key}>{format(state?.[key] ?? null)}</td>)}</tr>)}</tbody>
      </table></div>
    </More>
    <More title="What is real here?">
      <p>The physics line is an exact orbit, checked against a separate step-by-step calculation. The old AI is the real saved network, running in your browser. {prior.status === "ready" ? prior.limitation : prior.explanation}</p>
      <p>Only the final version was saved, so there are no earlier training stages to show. These are simulated orbits, not satellite data.</p>
    </More>
  </World>;
}

export function OrbitLab({ view }: Readonly<{ view: "duel" | "case" | "instrument" }>) {
  return view === "case" ? <OrbitCaseStory /> : view === "instrument" ? <OrbitInstrument /> : <LawDuelLab />;
}
