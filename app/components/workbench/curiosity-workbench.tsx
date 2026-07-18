"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CONSTELLATION_SCHEMA, WORLD_PROPOSAL_SCHEMA, applyConstellationOperation, compileWorldProposal,
  createConstellation, measurePressureWorld, standardAtmospherePressure, suggestLocalWorlds,
  type ConstellationNodeInput, type ConstellationOperation, type ConstellationState,
  type PressureMeasurement, type PressureWorldConfig, type WorldProposal,
} from "@/lib/curiosity";
import { DESIGN_CSS_VARIABLES } from "@/lib/design/tokens";
import { CourseRail } from "@/components/course/course-rail";
import { CompletionFork } from "@/components/course/completion-fork";
import { ConstellationMap } from "./constellation-map";
import { BottleneckOpening } from "./bottleneck-opening";
import { LivingOrbit } from "./living-orbit";
import { LearningLaunch } from "./learning-launch";
import { MirrorLab } from "./mirror-lab";
import { PressureWorld } from "./pressure-world";
import styles from "./workbench.module.css";

type Surface = "map" | "world" | "mirror" | "evidence";
type Phase = "free" | "mapped" | "exploring" | "experiment" | "reported";
type Prediction = "increase" | "decrease" | "stay close";

const BOTTLE_QUESTION = "Why can a sealed bottle change shape after a mountain-to-coast drive?";
const MOON_QUESTION = "Can five metres per second change a journey around the Moon?";
const PINN_QUESTION = "Did this neural network learn gravity, or memorize one orbit?";
const SEAL_ALTITUDE_M = 2_500;
const ROOT_TUTORIAL_KEY = "noether.tutorial.root.v1";
const EXAMPLES = [
  { short: "A sealed bottle after a drive", full: BOTTLE_QUESTION },
  { short: "Five metres per second at the Moon", full: MOON_QUESTION },
  { short: "Did the network learn gravity?", full: PINN_QUESTION },
] as const;

interface RecordedPressureExperiment {
  readonly measurement: PressureMeasurement;
  readonly prediction: Prediction;
  readonly altitudeM: number;
  readonly initialOutsidePressurePa: number;
}

interface PressureRunLineage {
  readonly runId: string;
  readonly sourceNodeId: string;
}

type OperationInput = ConstellationOperation extends infer Operation
  ? Operation extends ConstellationOperation ? Omit<Operation, "schemaVersion" | "operationId" | "sequence"> : never : never;

function append(state: ConstellationState, input: OperationInput): ConstellationState {
  return applyConstellationOperation(state, {
    schemaVersion: CONSTELLATION_SCHEMA, operationId: `workbench-op-${state.operations.length + 1}`,
    sequence: state.operations.length + 1, ...input,
  } as unknown as ConstellationOperation);
}

function exactAnchor(text: string, quote: string, sourceId = "learner-question") {
  const start = text.indexOf(quote);
  if (start < 0) throw new Error(`Fixture quote missing: ${quote}`);
  return { sourceId, quote, start, end: start + quote.length };
}

function addNode(state: ConstellationState, node: ConstellationNodeInput): ConstellationState {
  return append(state, { type: "create", actor: node.actor, node });
}

function buildQuestionMap(question: string): ConstellationState {
  let state = createConstellation([{ id: "learner-question", text: question, actor: "learner" }]);
  state = addNode(state, { id: "question-root", kind: "question", actor: "learner", label: question,
    detail: "Your exact question. Editing the map never overwrites this source sentence.",
    sourceAnchors: [exactAnchor(question, question)], sourceNodeIds: [] });
  if (question === MOON_QUESTION || question === PINN_QUESTION) {
    const isMission = question === MOON_QUESTION;
    const quote = isMission ? "five metres per second" : "neural network learn gravity";
    const nodeId = isMission ? "mission-branch" : "orbit-branch";
    state = addNode(state, {
      id: nodeId,
      kind: "testable_consequence",
      actor: "source",
      label: isMission
        ? "Change the planned lunar branch burn by five metres per second."
        : "Launch a new orbit and race the prior PINN against reference solvers.",
      detail: isMission
        ? "A checked-in Artemis scenario exposes how a small branch-burn change alters the journey."
        : "A checked-in Orbit Lab exposes where the prior time-only network predicts, refuses, or loses to deterministic references.",
      sourceAnchors: [exactAnchor(question, quote)],
      sourceNodeIds: ["question-root"],
    });
    state = append(state, {
      type: "connect",
      actor: "source",
      edge: { id: `edge-question-${nodeId}`, fromNodeId: "question-root", toNodeId: nodeId, relation: "tests" },
    });
    return state;
  }
  if (question !== BOTTLE_QUESTION) {
    const suggestions = suggestLocalWorlds(question);
    for (const suggestion of suggestions) {
      state = addNode(state, {
        id: suggestion.nodeId,
        kind: "testable_consequence",
        actor: "engine",
        label: suggestion.label,
        detail: suggestion.detail,
        sourceAnchors: [{
          sourceId: "learner-question",
          quote: suggestion.matchedQuote,
          start: suggestion.matchStart,
          end: suggestion.matchEnd,
        }],
        sourceNodeIds: ["question-root"],
      });
      state = append(state, {
        type: "connect",
        actor: "engine",
        edge: {
          id: `edge-question-${suggestion.nodeId}`,
          fromNodeId: "question-root",
          toNodeId: suggestion.nodeId,
          relation: "tests",
        },
      });
    }
    return state;
  }
  const branches: readonly ConstellationNodeInput[] = [
    { id: "pressure-branch", kind: "testable_consequence", actor: "gpt", label: "Outside air pressure increased on the way down.",
      detail: "If the bottle stayed sealed, descending changes the pressure pushing on its walls.",
      sourceAnchors: [exactAnchor(question, "mountain-to-coast")], sourceNodeIds: ["question-root"] },
    { id: "temperature-branch", kind: "possible_mechanism", actor: "gpt", label: "The gas inside may have changed temperature.",
      detail: "Temperature can change gas pressure even without changing altitude.",
      sourceAnchors: [exactAnchor(question, "change shape")], sourceNodeIds: ["question-root"] },
    { id: "sealed-assumption", kind: "assumption", actor: "gpt", label: "The bottle stayed sealed.",
      detail: "If air leaked, inside pressure could equalize without squeezing the walls.",
      sourceAnchors: [exactAnchor(question, "sealed")], sourceNodeIds: ["question-root"] },
  ];
  for (const node of branches) state = addNode(state, node);
  const links = [
    ["question-root", "pressure-branch", "suggests"], ["question-root", "temperature-branch", "suggests"],
    ["question-root", "sealed-assumption", "suggests"],
  ] as const;
  for (const [fromNodeId, toNodeId, relation] of links) state = append(state, { type: "connect", actor: "gpt",
    edge: { id: `edge-${fromNodeId}-${toNodeId}`, fromNodeId, toNodeId, relation } });
  return state;
}

function pressureProposal(altitudeM: number, sourceNodeId = "pressure-branch"): WorldProposal {
  return { schemaVersion: WORLD_PROPOSAL_SCHEMA, adapterId: "pressure.v1", basePackId: "bottle-mountain-drive.v1",
    patch: { altitudeM }, sourceNodeIds: [sourceNodeId],
    rationale: "The learner selected the altitude/pressure branch; deterministic code owns the gas-law pack." };
}

function pressureProposalForNode(nodeId: string): WorldProposal | null {
  if (nodeId === "pressure-branch" || nodeId === "keyword-pressure-branch") {
    return pressureProposal(1_800, nodeId);
  }
  if (nodeId === "temperature-branch") return {
    schemaVersion: WORLD_PROPOSAL_SCHEMA,
    adapterId: "pressure.v1",
    basePackId: "bottle-mountain-drive.v1",
    patch: { gasTemperatureK: 315 },
    sourceNodeIds: [nodeId],
    rationale: "The learner selected temperature as the variable to change; deterministic code owns the gas-law pack.",
  };
  if (nodeId === "sealed-assumption") return {
    schemaVersion: WORLD_PROPOSAL_SCHEMA,
    adapterId: "pressure.v1",
    basePackId: "bottle-mountain-drive.v1",
    patch: { sealed: false },
    sourceNodeIds: [nodeId],
    rationale: "The learner selected the sealed-state assumption; deterministic code owns the gas-law pack.",
  };
  return null;
}

function supportedProposal(nodeId: string): WorldProposal | null {
  if (nodeId === "mission-branch" || nodeId === "keyword-mission-branch") return {
    schemaVersion: WORLD_PROPOSAL_SCHEMA,
    adapterId: "mission.v1",
    basePackId: "artemis-free-return.v1",
    patch: { deltaVBranchMps: 5 },
    sourceNodeIds: [nodeId],
    rationale: "The learner selected the checked-in five-metres-per-second Artemis branch.",
  };
  if (["orbit-branch", "keyword-cannonball-branch", "keyword-orbit-branch", "keyword-orbit-model-branch"].includes(nodeId)) return {
    schemaVersion: WORLD_PROPOSAL_SCHEMA,
    adapterId: "orbit.v1",
    basePackId: "kepler-launch.v1",
    patch: { initialVelocity: [0, 1.05], validDomain: "exterior_orbit" },
    sourceNodeIds: [nodeId],
    rationale: "The learner selected the checked-in prior-PINN generalization test.",
  };
  return null;
}

function firstRunnableNodeId(graph: ConstellationState): string {
  return Object.keys(graph.nodes).find((nodeId) =>
    pressureProposalForNode(nodeId) || supportedProposal(nodeId),
  ) ?? "question-root";
}

function pressureChangeWords(deltaPa: number): { direction: string; amount: string } {
  if (Math.abs(deltaPa) < 50) return { direction: "stayed nearly unchanged", amount: "less than 0.1 kPa" };
  return {
    direction: deltaPa > 0 ? "increased" : "decreased",
    amount: `${(Math.abs(deltaPa) / 1_000).toFixed(1)} kPa`,
  };
}

function predictionWords(prediction: Prediction): string {
  return prediction === "stay close" ? "Outside pressure will stay close" : `Outside pressure will ${prediction}`;
}

export function CuriosityWorkbench() {
  const router = useRouter();
  const experimentSheetRef = useRef<HTMLElement>(null);
  const firstPredictionRef = useRef<HTMLInputElement>(null);
  const questionInputRef = useRef<HTMLTextAreaElement>(null);
  const experimentTriggerRef = useRef<HTMLElement | null>(null);
  const [surface, setSurface] = useState<Surface>("world");
  const [phase, setPhase] = useState<Phase>("free");
  const [questionDraft, setQuestionDraft] = useState("");
  const [question, setQuestion] = useState<string | null>(null);
  const [graph, setGraph] = useState<ConstellationState | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [pressureConfig, setPressureConfig] = useState<PressureWorldConfig | null>(null);
  const [pressureRun, setPressureRun] = useState<PressureRunLineage | null>(null);
  const [prediction, setPrediction] = useState<Prediction | null>(null);
  const [reported, setReported] = useState<RecordedPressureExperiment | null>(null);
  const [openingState, setOpeningState] = useState<"checking" | "visible" | "hidden">("checking");
  const [rootGuideStep, setRootGuideStep] = useState<0 | 1 | 2 | null>(null);
  const [mirrorIntent, setMirrorIntent] = useState(false);
  const liveMeasurement = useMemo(() => pressureConfig ? measurePressureWorld(pressureConfig) : null, [pressureConfig]);

  useEffect(() => {
    let cancelled = false;
    let nextOpening: "visible" | "hidden" = "visible";
    let nextGuide: 0 | null = 0;
    let mirrorMode = false;
    let preparedMirrorCourse = false;
    try {
      if (window.localStorage.getItem(ROOT_TUTORIAL_KEY) === "dismissed") nextGuide = null;
      const parameters = new URLSearchParams(window.location.search);
      mirrorMode = parameters.get("mode") === "mirror";
      preparedMirrorCourse = mirrorMode && parameters.get("course") === "1";
      if (mirrorMode || parameters.get("free") === "1") {
        nextOpening = "hidden";
        nextGuide = null;
      }
    } catch {
      // Storage is optional. First-run experiences remain skippable in this session.
    }
    queueMicrotask(() => {
      if (cancelled) return;
      setOpeningState(nextOpening);
      setRootGuideStep(nextGuide);
      if (preparedMirrorCourse) {
        const preparedGraph = buildQuestionMap(BOTTLE_QUESTION);
        setQuestionDraft(BOTTLE_QUESTION);
        setQuestion(BOTTLE_QUESTION);
        setGraph(preparedGraph);
        setSelectedNodeId(firstRunnableNodeId(preparedGraph));
        setSurface("mirror");
        setPhase("mapped");
      } else if (mirrorMode) {
        setMirrorIntent(true);
      }
    });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!mirrorIntent || openingState !== "hidden") return;
    const frame = requestAnimationFrame(() => questionInputRef.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, [mirrorIntent, openingState]);

  useEffect(() => {
    if (phase !== "experiment") return;
    const frame = requestAnimationFrame(() => firstPredictionRef.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, [phase]);

  const mapQuestion = () => {
    const nextQuestion = questionDraft.trim();
    if (!nextQuestion) return;
    const nextGraph = buildQuestionMap(nextQuestion);
    const openMirrorAfterMap = mirrorIntent;
    setQuestion(nextQuestion); setGraph(nextGraph); setSelectedNodeId(firstRunnableNodeId(nextGraph));
    setSurface(openMirrorAfterMap ? "mirror" : "map"); setPhase("mapped");
    if (openMirrorAfterMap) dismissRootGuide();
    setMirrorIntent(false);
    setRootGuideStep((current) => current === null ? null : 2);
  };
  const mutateGraph = (input: OperationInput) => setGraph((current) => current ? append(current, input) : current);
  const addLearnerBranch = (branchText: string) => {
    if (!graph) return;
    const text = branchText.trim();
    if (!text) return;
    const suffix = graph.operations.length + 1;
    const sourceId = `learner-branch-source-${suffix}`;
    const nodeId = `learner-branch-${suffix}`;
    let next = append(graph, {
      type: "capture_source",
      actor: "learner",
      source: { id: sourceId, text, actor: "learner" },
    });
    next = addNode(next, {
      id: nodeId,
      kind: "possible_mechanism",
      actor: "learner",
      label: text,
      detail: "A branch you added in your own words. NOETHER has not treated it as an AI claim or a measured result.",
      sourceAnchors: [exactAnchor(text, text, sourceId)],
      sourceNodeIds: ["question-root"],
    });
    next = append(next, {
      type: "connect",
      actor: "learner",
      edge: { id: `edge-question-${nodeId}`, fromNodeId: "question-root", toNodeId: nodeId, relation: "suggests" },
    });
    setGraph(next);
    setSelectedNodeId(nodeId);
  };
  const openSelectedWorld = (nodeId: string) => {
    if (!graph) return;
    const proposal = pressureProposalForNode(nodeId) ?? supportedProposal(nodeId);
    if (!proposal) return;
    const launch = compileWorldProposal(proposal, graph);
    const runId = `${nodeId}-run-${graph.operations.length + 1}`;
    const next = append(graph, { type: "open_world", actor: "learner", runId, sourceNodeId: nodeId, proposal });
    setGraph(next);
    dismissRootGuide();
    if (launch.config.adapterId === "pressure.v1") {
      setPressureConfig(launch.config); setPressureRun({ runId, sourceNodeId: nodeId }); setSurface("world"); setPhase("exploring");
      return;
    }
    if (launch.config.adapterId === "mission.v1") {
      const parameters = new URLSearchParams({
        ignition: String(launch.config.ignitionOffsetMinutes),
        dv: String(launch.config.nominalDeltaVMps + launch.config.deltaVBranchMps),
        source: nodeId,
      });
      router.push(`/mission/custom?${parameters.toString()}`);
      return;
    }
    router.push(nodeId === "keyword-cannonball-branch" ? "/gravity" : "/orbit");
  };

  const enterWorkbench = () => {
    setOpeningState("hidden");
    setMirrorIntent(false);
  };

  const continueCourse = () => router.push("/gravity");

  function dismissRootGuide() {
    try {
      window.localStorage.setItem(ROOT_TUTORIAL_KEY, "dismissed");
    } catch {
      // Guidance never depends on storage availability.
    }
    setRootGuideStep(null);
  }

  const touchRootObject = () => setRootGuideStep((current) => current === 0 ? 1 : current);
  const changeQuestionDraft = (value: string) => {
    setQuestionDraft(value);
    if (value.trim()) setRootGuideStep((current) => current === 0 ? 1 : current);
  };
  const chooseExample = (value: string) => {
    setQuestionDraft(value);
    setRootGuideStep((current) => current === 0 ? 1 : current);
  };
  const openExperiment = () => {
    experimentTriggerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setPrediction(null);
    setPhase("experiment");
  };
  const closeExperiment = () => {
    setPhase("exploring");
    requestAnimationFrame(() => experimentTriggerRef.current?.focus());
  };
  const trapExperimentFocus = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      closeExperiment();
      return;
    }
    if (event.key !== "Tab" || !experimentSheetRef.current) return;
    const focusable = Array.from(experimentSheetRef.current.querySelectorAll<HTMLElement>(
      'button:not([disabled]), input:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
    ));
    if (focusable.length === 0) return;
    const first = focusable[0]!;
    const last = focusable[focusable.length - 1]!;
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault(); last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault(); first.focus();
    }
  };
  const runComparison = () => {
    if (!liveMeasurement || !prediction || !pressureConfig) return;
    setReported({
      measurement: liveMeasurement,
      prediction,
      altitudeM: pressureConfig.altitudeM,
      initialOutsidePressurePa: standardAtmospherePressure(SEAL_ALTITUDE_M),
    });
    setSurface("evidence"); setPhase("reported");
  };
  const addResultToMap = () => {
    if (!graph || !reported || !pressureRun) return;
    const outsideDeltaPa = reported.measurement.ambientPressurePa - reported.initialOutsidePressurePa;
    const observed = pressureChangeWords(outsideDeltaPa);
    const loading = Math.abs(reported.measurement.drivingPressurePa) / 1_000;
    const loadingDirection = reported.measurement.drivingPressurePa >= 0 ? "above" : "below";
    const resultNodeId = `pressure-result-${graph.operations.length + 1}`;
    const wallQuestionNodeId = `wall-open-question-${graph.operations.length + 2}`;
    let next = append(graph, { type: "record_result", actor: "engine", runId: pressureRun.runId,
      sourceNodeIds: [pressureRun.sourceNodeId], node: { id: resultNodeId, kind: "measurement", actor: "engine",
        label: `Outside pressure ${observed.direction}: ${(reported.initialOutsidePressurePa / 1_000).toFixed(1)} → ${(reported.measurement.ambientPressurePa / 1_000).toFixed(1)} kPa.`,
        detail: `${predictionWords(reported.prediction)}. Separately, final outside pressure was ${loading.toFixed(1)} kPa ${loadingDirection} the fixed-volume sealed gas. Bottle-wall stiffness and exact deformation remain unmodeled.`,
        sourceAnchors: [], sourceNodeIds: [pressureRun.sourceNodeId] } });
    const wallQuestionSources = graph.nodes["wall-branch"] ? [resultNodeId, "wall-branch"] : [resultNodeId];
    next = addNode(next, { id: wallQuestionNodeId, kind: "open_question", actor: "gpt", label: "How stiff were the bottle walls?",
      detail: "The pressure model measured loading. A wall-material model would be needed to predict exact shape.",
      sourceAnchors: [], sourceNodeIds: wallQuestionSources });
    next = append(next, { type: "connect", actor: "engine", edge: { id: `edge-${resultNodeId}`, fromNodeId: pressureRun.sourceNodeId, toNodeId: resultNodeId, relation: "measures" } });
    next = append(next, { type: "connect", actor: "gpt", edge: { id: `edge-${wallQuestionNodeId}`, fromNodeId: resultNodeId, toNodeId: wallQuestionNodeId, relation: "suggests" } });
    setGraph(next); setSelectedNodeId(resultNodeId); setSurface("map"); setPhase("mapped");
  };

  const varyPressureRun = () => {
    if (pressureConfig) {
      const nextAltitude = pressureConfig.altitudeM < SEAL_ALTITUDE_M / 2 ? SEAL_ALTITUDE_M : 0;
      setPressureConfig({ ...pressureConfig, altitudeM: nextAltitude, ambientPressurePa: standardAtmospherePressure(nextAltitude) });
    }
    setPrediction(null);
    setSurface("world");
    setPhase("exploring");
  };

  const freePlayPressureRun = () => {
    setSurface("world");
    setPhase("exploring");
  };

  if (openingState === "checking") return <main className={styles.openingCheck} aria-label="Opening NOETHER" />;
  if (openingState === "visible") return <BottleneckOpening onEnter={enterWorkbench} onContinueCourse={continueCourse} />;

  return <main className={styles.workbench} style={DESIGN_CSS_VARIABLES} data-surface={surface} data-phase={phase}>
    <CourseRail active="keyhole" />
    <header className={styles.workbenchHeader}>
      <button type="button" className={styles.wordmark} onClick={() => { setSurface("world"); setPhase("free"); }}><b>NOETHER</b><span>THE CURIOSITY ENGINE</span></button>
      {question && <p className={styles.currentQuestion}>{question}</p>}
      <nav aria-label="Opening controls"><Link href="/cosmos">M-THEORY + HOLOGRAPHY</Link><button type="button" className={styles.replayOpening} onClick={() => setOpeningState("visible")}>REPLAY KEYHOLE</button></nav>
    </header>

    {phase === "free" && !mirrorIntent && <LearningLaunch onReplay={() => setOpeningState("visible")} />}

    {phase === "free" && mirrorIntent && <section className={styles.freeStage}><LivingOrbit onInteract={touchRootObject} /><div className={styles.questionDock} data-mirror={mirrorIntent}>
      <span>{mirrorIntent ? "ACT IV · THE MIRROR" : rootGuideStep === null ? "ONE SKILL · FOUR ACTS" : `GUIDED START · ${rootGuideStep + 1} / 3`}</span>
      <h1>{mirrorIntent ? "What must not be flattened?" : "LEARN THE METHOD"}</h1>
      {!mirrorIntent && !questionDraft.trim() && <div className={styles.coursePromise}>
        <p>Predict before the reveal. Measure one change. Inspect the difference. Learn that method here; apply any question in the Question Lab — ChatGPT app.</p>
        <div><Link data-primary-action href="/gravity">START WITH ONE SHOT</Link><button data-free-play type="button" onClick={() => questionInputRef.current?.focus()}>FREE PLAY</button></div>
      </div>}
      {mirrorIntent && <p className={styles.mirrorPrimer}>Write the thought in your own words. First NOETHER preserves its branches; then the Mirror can test what a one-sentence reconstruction loses.</p>}
      <label className={styles.questionLabel} htmlFor="learner-question">{mirrorIntent ? "The thought I refuse to flatten" : "KEYWORD DOORS — NOT AI"}</label>
      {!mirrorIntent && <p className={styles.keywordDisclosure}>This local box recognizes a few checked-in topics and opens their playable worlds. It does not understand arbitrary questions. Use the ChatGPT Question Lab for that.</p>}
      <div className={styles.questionInput}><textarea ref={questionInputRef} value={questionDraft} onChange={(event) => changeQuestionDraft(event.target.value)}
        id="learner-question" placeholder={mirrorIntent ? "The relationships I refuse to lose are…" : "Try: bottle, Moon, falling, orbit, or neural network"} rows={2} aria-label={mirrorIntent ? "Your thought" : "Keywords for local doors"} />
        <button type="button" onClick={mapQuestion} disabled={!questionDraft.trim()}>{mirrorIntent ? "Build my thought map" : "Find local doors"}</button></div>
      <details className={styles.exampleDrawer}><summary>Need a prepared question instead?</summary>
        <div className={styles.exampleSparks} aria-label="Worked examples with prepared maps">{EXAMPLES.map((example) =>
          <button key={example.short} type="button" title={example.full} onClick={() => chooseExample(example.full)}><i /><span><small>PREPARED MAP</small>{example.short}</span></button>)}</div>
      </details>
      <details className={styles.connectorHelp}>
        <summary>Using the NOETHER connector inside ChatGPT</summary>
        <p>Enable NOETHER from ChatGPT’s Apps/Tools menu. Ask it to <b>map</b> your question and stop. Choose a branch in your next message; only then should it configure a world.</p>
        <code>Use NOETHER to map this question. Show me the different meanings and stop before choosing a world: …</code>
      </details>
      {rootGuideStep !== null ? <aside className={styles.rootGuide} aria-live="polite">
        <p>{rootGuideStep === 0 ? "Move your amber velocity arrow—or start typing. Either path is valid." : "Turn the question into a map. Nothing has answered it yet."}</p>
        <button type="button" onClick={dismissRootGuide}>SKIP GUIDE · FREE PLAY</button>
      </aside> : <p>Drag your amber arrow—or ask a question. No lesson gate.</p>}
    </div></section>}

    {phase !== "free" && <div className={styles.surfaceStage}>
      {surface === "map" && rootGuideStep === 2 && <aside className={styles.mapGuide} aria-live="polite">
        <span>GUIDED START · 3 / 3</span><b>Choose a branch with PLAY THIS.</b>
        <p>That opens the world which can actually test it. Or skip and edit the map freely.</p>
        <button type="button" onClick={dismissRootGuide}>SKIP GUIDE · EXPLORE MAP</button>
      </aside>}
      {surface === "map" && graph && <ConstellationMap state={graph} selectedNodeId={selectedNodeId} onSelect={setSelectedNodeId}
        onPlay={openSelectedWorld} onAddBranch={addLearnerBranch}
        onPin={(nodeId) => mutateGraph({ type: "pin", actor: "learner", nodeId })}
        onReject={(nodeId) => mutateGraph({ type: "reject", actor: "learner", nodeId })}
        onEdit={(nodeId, label, detail) => mutateGraph({ type: "edit", actor: "learner", nodeId, label, detail })} />}
      {surface === "mirror" && graph && question && <MirrorLab key={`${question}:${graph.operations.length}`} graph={graph}
        question={question} onBackToMap={() => setSurface("map")} />}
      {surface === "world" && pressureConfig && liveMeasurement && <PressureWorld config={pressureConfig} measurement={liveMeasurement}
        onAltitudeChange={(altitudeM) => setPressureConfig((current) => current ? { ...current, altitudeM, ambientPressurePa: standardAtmospherePressure(altitudeM) } : current)}
        onBackToMap={() => setSurface("map")} onRecord={openExperiment} />}
      {surface === "world" && !pressureConfig && <LivingOrbit />}
      {surface === "evidence" && reported && (() => {
        const outsideDeltaPa = reported.measurement.ambientPressurePa - reported.initialOutsidePressurePa;
        const observed = pressureChangeWords(outsideDeltaPa);
        const loadingKpa = Math.abs(reported.measurement.drivingPressurePa) / 1_000;
        const loadingDirection = reported.measurement.drivingPressurePa >= 0 ? "above" : "below";
        return <section className={styles.evidenceStage} tabIndex={-1}>
        <span>YOUR PREDICTION, THEN THE MEASUREMENT</span>
        <h2>Outside pressure <b>{observed.direction}</b> by {observed.amount}.</h2>
        <p className={styles.loadingResult}>Separate final-state loading check: outside air was <b>{loadingKpa.toFixed(1)} kPa {loadingDirection}</b> the modeled sealed gas at fixed volume. That is not the same comparison as initial versus final outside pressure.</p>
        <dl><div><dt>YOUR PREDICTION</dt><dd>{predictionWords(reported.prediction)}.</dd></div>
          <div><dt>INITIAL OUTSIDE</dt><dd>{(reported.initialOutsidePressurePa / 1_000).toFixed(1)} kPa at {SEAL_ALTITUDE_M.toLocaleString()} m</dd></div>
          <div><dt>FINAL OUTSIDE</dt><dd>{(reported.measurement.ambientPressurePa / 1_000).toFixed(1)} kPa at {Math.round(reported.altitudeM).toLocaleString()} m</dd></div>
          <div><dt>OBSERVED DIRECTION</dt><dd>Outside pressure {observed.direction}.</dd></div>
          <div><dt>HELD FIXED</dt><dd>Gas amount, temperature, starting volume, sealed state</dd></div>
          <div><dt>MODEL</dt><dd>Ideal gas + standard-atmosphere approximation</dd></div>
          <div><dt>NOT MODELED</dt><dd>Wall stiffness, leaks, heat transfer, exact deformation</dd></div></dl>
        <CompletionFork
          receipt="You measured how one altitude change altered outside pressure while the bottle assumptions stayed visible."
          varyLabel="Reverse the altitude change"
          carryLabel="Use prediction-first on gravity"
          carryHref="/gravity"
          freeLabel="Keep exploring this bottle"
          onVary={varyPressureRun}
          onFreePlay={freePlayPressureRun}
        />
        <details className={styles.saveEvidence}><summary>Advanced · save this measurement to the thought map</summary>
          <button type="button" className={styles.primaryAction} onClick={addResultToMap}>Add result to my map</button></details>
      </section>; })()}
      {phase === "experiment" && pressureConfig && <div className={styles.experimentBackdrop} role="presentation" onKeyDown={trapExperimentFocus}>
        <section ref={experimentSheetRef} className={styles.experimentSheet} role="dialog" aria-modal="true" aria-labelledby="experiment-title" tabIndex={-1}>
          <span>RECORD AN EXPERIMENT</span><h2 id="experiment-title">What do you expect before we compare?</h2>
          <dl><div><dt>I changed</dt><dd>Altitude: 2,500 m → {Math.round(pressureConfig.altitudeM)} m</dd></div>
            <div><dt>I held fixed</dt><dd>Sealed bottle, gas temperature, starting volume</dd></div></dl>
          <fieldset><legend>I think outside pressure will…</legend>{(["increase", "decrease", "stay close"] as const).map((choice) =>
            <label key={choice} data-selected={prediction === choice}><input type="radio" name="prediction" value={choice}
              ref={choice === "increase" ? firstPredictionRef : undefined}
              checked={prediction === choice} onChange={() => setPrediction(choice)} />{choice}</label>)}</fieldset>
          <div><button type="button" onClick={closeExperiment}>Keep exploring</button>
            <button type="button" className={styles.primaryAction} disabled={!prediction} onClick={runComparison}>Run this comparison</button></div>
        </section></div>}
    </div>}

    {phase !== "free" && <nav className={styles.surfaceSwitcher} aria-label="Workbench surfaces">
      <button type="button" data-current={surface === "map"} onClick={() => setSurface("map")} disabled={!graph}>Map</button>
      <button type="button" data-current={surface === "world"} onClick={() => setSurface("world")}>World</button>
      <button type="button" data-current={surface === "mirror"} onClick={() => setSurface("mirror")} disabled={!graph}>Mirror</button>
      <button type="button" data-current={surface === "evidence"} onClick={() => reported && setSurface("evidence")} disabled={!reported}>Evidence</button>
    </nav>}
  </main>;
}
