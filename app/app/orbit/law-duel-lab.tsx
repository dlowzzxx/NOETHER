"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { DESIGN_CSS_VARIABLES } from "@/lib/design/tokens";
import {
  PINN_H3_BUNDLE_SCHEMA,
  PINN_H3_SEEDS,
  assertPinnH3BrowserModel,
  simulateLawDuel,
  type LawDuelResult,
  type PinnH3BrowserModel,
  type PinnH3Launch,
  type PinnH3Seed,
} from "@/lib/hamiltonian";
import { LawDuelCanvas } from "./law-duel-canvas";
import styles from "./law-duel.module.css";

type Prediction = "both" | "structured" | "baseline" | "neither";
type CheckpointLabel = "step-0000" | "step-0250" | "step-1000" | "step-2000" | "step-4000" | "best";

interface ModelPair {
  readonly structured: PinnH3BrowserModel;
  readonly baseline: PinnH3BrowserModel;
}

interface EvidenceMetricSet {
  readonly absolute_angular_momentum_drift_at_20_periods: number | null;
  readonly rollout_position_rmse_at_20_periods: number | null;
  readonly true_target_energy_envelope_at_20_periods: number | null;
}

interface StaticMetricSet {
  readonly aligned_potential_rmse: number | null;
  readonly aligned_potential_status: string;
  readonly correction_force_rmse: number;
}

interface EvidenceRun {
  readonly primary_aggregates: EvidenceMetricSet;
  readonly static_metrics: Readonly<Record<"id_test" | "inner_ood_test" | "outer_ood_test", StaticMetricSet>>;
  readonly rollouts: readonly {
    readonly suite: "id" | "ood" | string;
    readonly metrics: { readonly event: { readonly kind: string } | null };
  }[];
}

interface RawEvidence {
  readonly classification: { readonly classification: string };
  readonly preregistration_sha256: string;
  readonly runs: {
    readonly structured: Readonly<Record<string, EvidenceRun>>;
    readonly baseline: Readonly<Record<string, EvidenceRun>>;
  };
}

type ModelStore = Readonly<Record<PinnH3Seed, ModelPair>>;

const CHECKPOINTS: readonly Readonly<{ id: CheckpointLabel; label: string }>[] = Object.freeze([
  Object.freeze({ id: "step-0000", label: "Initialization · step 0" }),
  Object.freeze({ id: "step-0250", label: "Step 250" }),
  Object.freeze({ id: "step-1000", label: "Step 1,000" }),
  Object.freeze({ id: "step-2000", label: "Step 2,000" }),
  Object.freeze({ id: "step-4000", label: "Step 4,000" }),
  Object.freeze({ id: "best", label: "Best by frozen validation rule" }),
]);

const DEFAULT_LAUNCH: PinnH3Launch = Object.freeze({
  radius: 1.95,
  angleRadians: 2.243994752564138,
  tangentialSpeedRatio: 1,
});

const PRESETS: readonly Readonly<{ id: string; label: string; hint: string; launch: PinnH3Launch }>[] = Object.freeze([
  Object.freeze({
    id: "edge",
    label: "EDGE OF THE MAP",
    hint: "Starts outside the radii used for training.",
    launch: DEFAULT_LAUNCH,
  }),
  Object.freeze({
    id: "inside",
    label: "INSIDE THE LESSONS",
    hint: "Starts inside the training annulus, but with a brisk launch.",
    launch: Object.freeze({ radius: 1.1, angleRadians: 0, tangentialSpeedRatio: 1.08 }),
  }),
  Object.freeze({
    id: "inner",
    label: "TOO CLOSE IN",
    hint: "Starts inside the inner edge of the training annulus.",
    launch: Object.freeze({ radius: .48, angleRadians: .4487989505128276, tangentialSpeedRatio: 1 }),
  }),
]);

const PREDICTIONS: readonly Readonly<{ id: Prediction; label: string }>[] = Object.freeze([
  Object.freeze({ id: "structured", label: "ONLY THE LAW LEARNER" }),
  Object.freeze({ id: "both", label: "BOTH STAY BOUNDED" }),
  Object.freeze({ id: "baseline", label: "ONLY THE ARROW LEARNER" }),
  Object.freeze({ id: "neither", label: "NEITHER" }),
]);

function record(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : null;
}

function assertEvidence(value: unknown): asserts value is RawEvidence {
  const root = record(value);
  const classification = record(root?.classification);
  const runs = record(root?.runs);
  const structuredRuns = record(runs?.structured);
  const baselineRuns = record(runs?.baseline);
  if (classification?.classification !== "STRUCTURED_ADVANTAGE" || !structuredRuns || !baselineRuns) {
    throw new Error("PINN_H3_EVIDENCE_INVALID");
  }
  for (const seed of PINN_H3_SEEDS) {
    if (!record(structuredRuns[String(seed)]) || !record(baselineRuns[String(seed)])) {
      throw new Error(`PINN_H3_EVIDENCE_SEED_${seed}_MISSING`);
    }
  }
}

function format(value: number | null, digits = 3): string {
  if (value === null || !Number.isFinite(value)) return "NULL — TRAJECTORY STOPPED";
  if (value === 0) return "0";
  if (Math.abs(value) < .001 || Math.abs(value) >= 1000) return value.toExponential(2);
  return value.toFixed(digits);
}

function eventLabel(event: LawDuelResult["structured"]["event"]): string {
  if (event === "finite") return "STAYED BOUNDED FOR THE PREVIEW";
  if (event === "escape") return "ESCAPED THE TEST DOMAIN";
  if (event === "collision") return "CROSSED THE INNER STOP";
  return "BECAME NON-FINITE";
}

function observedPrediction(result: LawDuelResult): Prediction {
  const structured = result.structured.event === "finite";
  const baseline = result.baseline.event === "finite";
  if (structured && baseline) return "both";
  if (structured) return "structured";
  if (baseline) return "baseline";
  return "neither";
}

function predictionLabel(prediction: Prediction): string {
  return PREDICTIONS.find((candidate) => candidate.id === prediction)?.label ?? prediction;
}

function escapedCount(run: EvidenceRun): number {
  return run.rollouts.filter((rollout) => rollout.metrics.event?.kind === "escape").length;
}

function resultCopy(result: LawDuelResult | null, complete: boolean): Readonly<{ eyebrow: string; title: string; body: string }> {
  if (!result) return {
    eyebrow: "ONE LAUNCH · TWO LEARNERS",
    title: "Did the network learn a law—or learn the examples?",
    body: "Both learners saw the same exact force examples. One was forced to build a scalar energy landscape. One could predict two push arrows directly. Choose a launch, commit your expectation, then make both face it.",
  };
  if (!complete) return {
    eyebrow: `BROWSER INFERENCE · SEED ${result.seed}`,
    title: "The same launch is running through both learned forces.",
    body: "Lime is the scalar-law learner. Vermilion is the direct-arrow learner. The pale dashed path is the hidden synthetic target used only for measurement.",
  };
  if (result.structured.event === "finite" && result.baseline.event === "escape") return {
    eyebrow: `OBSERVED · SEED ${result.seed}`,
    title: "One learner left the map. The constrained one stayed.",
    body: "The extra freedom looked useful during fitting. Here it let the direct-arrow learner invent a persistent outward error. The scalar-law learner could only create a radial force from one learned potential, so its mistakes had less freedom to compound.",
  };
  if (result.structured.event === "finite" && result.baseline.event === "finite") return {
    eyebrow: `OBSERVED · SEED ${result.seed}`,
    title: "Both survived this three-orbit preview.",
    body: "This launch does not separate the learners here. Try an edge launch or inspect the sealed 20-orbit trial; NOETHER does not turn an inconclusive preview into support for either model.",
  };
  return {
    eyebrow: `OBSERVED · SEED ${result.seed}`,
    title: "This launch found a different failure boundary.",
    body: "The event labels below say exactly where each preview stopped. Change one input and run the same test again; the sealed evidence remains unchanged.",
  };
}

export function LawDuelLab({ onOpenCaseFile }: { readonly onOpenCaseFile: () => void }) {
  const firstPredictionRef = useRef<HTMLButtonElement>(null);
  const [models, setModels] = useState<ModelStore | null>(null);
  const [evidence, setEvidence] = useState<RawEvidence | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [launch, setLaunch] = useState<PinnH3Launch>(DEFAULT_LAUNCH);
  const [seed, setSeed] = useState<PinnH3Seed>(17);
  const [checkpoint, setCheckpoint] = useState<CheckpointLabel>("best");
  const [replayPair, setReplayPair] = useState<Readonly<{ key: string; pair: ModelPair }> | null>(null);
  const [replayLoading, setReplayLoading] = useState(false);
  const [replayError, setReplayError] = useState<string | null>(null);
  const [prediction, setPrediction] = useState<Prediction | null>(null);
  const [result, setResult] = useState<LawDuelResult | null>(null);
  const [runMetadata, setRunMetadata] = useState<Readonly<{ checkpoint: CheckpointLabel; structuredStep: number; baselineStep: number }> | null>(null);
  const [progress, setProgress] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [computing, setComputing] = useState(false);
  const [shots, setShots] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const progressRef = useRef(0);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetch("/data/pinn-h3/manifest.v1.json").then((response) => response.ok ? response.json() as Promise<unknown> : Promise.reject(new Error(`Browser manifest HTTP ${response.status}`))),
      fetch("/data/pinn-h3/evidence/raw-results.v1.json").then((response) => response.ok ? response.json() as Promise<unknown> : Promise.reject(new Error(`Evidence HTTP ${response.status}`))),
      ...PINN_H3_SEEDS.flatMap((modelSeed) => (["structured", "baseline"] as const).map((kind) =>
        fetch(`/data/pinn-h3/models/${kind}-seed-${modelSeed}.best.json`).then((response) => response.ok ? response.json() as Promise<unknown> : Promise.reject(new Error(`${kind}/${modelSeed} HTTP ${response.status}`))),
      )),
    ]).then(([manifestValue, evidenceValue, ...modelValues]) => {
      const manifest = record(manifestValue);
      if (manifest?.schema_version !== PINN_H3_BUNDLE_SCHEMA || manifest.classification !== "STRUCTURED_ADVANTAGE") {
        throw new Error("PINN_H3_BROWSER_MANIFEST_INVALID");
      }
      assertEvidence(evidenceValue);
      const next = {} as Record<PinnH3Seed, { structured: PinnH3BrowserModel; baseline: PinnH3BrowserModel }>;
      let index = 0;
      for (const modelSeed of PINN_H3_SEEDS) {
        const structured = modelValues[index++];
        const baseline = modelValues[index++];
        assertPinnH3BrowserModel(structured);
        assertPinnH3BrowserModel(baseline);
        if (structured.model.model_kind !== "structured" || baseline.model.model_kind !== "baseline"
          || structured.model.model_seed !== modelSeed || baseline.model.model_seed !== modelSeed) {
          throw new Error(`PINN_H3_BROWSER_MODEL_PAIR_${modelSeed}_INVALID`);
        }
        next[modelSeed] = { structured, baseline };
      }
      if (!cancelled) {
        setModels(next);
        setEvidence(evidenceValue);
      }
    }).catch((error: unknown) => {
      if (!cancelled) setLoadError(error instanceof Error ? error.message : "The trained learners could not be loaded.");
    });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (checkpoint === "best") return;
    let cancelled = false;
    const key = `${seed}/${checkpoint}`;
    Promise.all((["structured", "baseline"] as const).map((kind) =>
      fetch(`/data/pinn-h3/models/${kind}-seed-${seed}.${checkpoint}.json`).then((response) => response.ok
        ? response.json() as Promise<unknown>
        : Promise.reject(new Error(`${kind}/${seed}/${checkpoint} HTTP ${response.status}`))),
    )).then(([structuredValue, baselineValue]) => {
      assertPinnH3BrowserModel(structuredValue);
      assertPinnH3BrowserModel(baselineValue);
      if (structuredValue.model.model_kind !== "structured" || baselineValue.model.model_kind !== "baseline"
        || structuredValue.model.model_seed !== seed || baselineValue.model.model_seed !== seed) {
        throw new Error("PINN_H3_CHECKPOINT_PAIR_INVALID");
      }
      if (!cancelled) setReplayPair({ key, pair: { structured: structuredValue, baseline: baselineValue } });
    }).catch((error: unknown) => {
      if (!cancelled) setReplayError(error instanceof Error ? error.message : "The selected real checkpoint could not be loaded.");
    }).finally(() => {
      if (!cancelled) setReplayLoading(false);
    });
    return () => { cancelled = true; };
  }, [checkpoint, seed]);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReducedMotion(media.matches);
      if (media.matches) setPlaying(false);
    };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!playing || !result) return;
    let frame = 0;
    let previous = performance.now();
    const tick = (now: number) => {
      const elapsed = document.hidden ? 0 : Math.min(50, now - previous);
      previous = now;
      const next = Math.min(1, progressRef.current + elapsed / 5_600);
      progressRef.current = next;
      setProgress(next);
      if (next >= 1) {
        setPlaying(false);
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    const resetClock = () => { previous = performance.now(); };
    document.addEventListener("visibilitychange", resetClock);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", resetClock);
    };
  }, [playing, result]);

  const prepareLaunch = useCallback((next: PinnH3Launch) => {
    setLaunch(next);
    setPrediction(null);
    setResult(null);
    progressRef.current = 0;
    setProgress(0);
    setPlaying(false);
  }, []);

  const replayKey = `${seed}/${checkpoint}`;
  const activePair = checkpoint === "best" ? models?.[seed] ?? null : replayPair?.key === replayKey ? replayPair.pair : null;

  const fire = useCallback(() => {
    if (!activePair || !prediction || computing) return;
    setComputing(true);
    setPlaying(false);
    requestAnimationFrame(() => {
      try {
        const next = simulateLawDuel(activePair.structured, activePair.baseline, launch);
        setResult(next);
        setRunMetadata({
          checkpoint,
          structuredStep: activePair.structured.training_step,
          baselineStep: activePair.baseline.training_step,
        });
        progressRef.current = reducedMotion ? 1 : 0;
        setProgress(reducedMotion ? 1 : 0);
        setPlaying(!reducedMotion);
        setShots((current) => current + 1);
      } catch (error: unknown) {
        setLoadError(error instanceof Error ? error.message : "The browser preview failed closed.");
      } finally {
        setComputing(false);
      }
    });
  }, [activePair, checkpoint, computing, launch, prediction, reducedMotion]);

  const complete = Boolean(result && progress >= 1);
  const copy = resultCopy(result, complete);
  const selectedEvidence = evidence ? {
    structured: evidence.runs.structured[String(seed)],
    baseline: evidence.runs.baseline[String(seed)],
  } : null;
  const observation = result ? observedPrediction(result) : null;
  const predictionChanged = Boolean(result && (
    result.seed !== seed
    || runMetadata?.checkpoint !== checkpoint
    || result.launch.radius !== launch.radius
    || result.launch.angleRadians !== launch.angleRadians
    || result.launch.tangentialSpeedRatio !== launch.tangentialSpeedRatio
  ));
  const activePreset = PRESETS.find((preset) => preset.launch.radius === launch.radius
    && preset.launch.angleRadians === launch.angleRadians
    && preset.launch.tangentialSpeedRatio === launch.tangentialSpeedRatio)?.id ?? "custom";

  const updateLaunch = (next: PinnH3Launch) => {
    prepareLaunch(next);
  };

  const selectSeed = (next: PinnH3Seed) => {
    setSeed(next);
    setReplayPair(null);
    setReplayError(null);
    setReplayLoading(checkpoint !== "best");
    setPrediction(null);
    setResult(null);
    setProgress(0);
    setPlaying(false);
    progressRef.current = 0;
  };

  const selectCheckpoint = (next: CheckpointLabel) => {
    setCheckpoint(next);
    setReplayPair(null);
    setReplayError(null);
    setReplayLoading(next !== "best");
    setPrediction(null);
    setResult(null);
    setProgress(0);
    setPlaying(false);
    progressRef.current = 0;
  };

  const skipAnimation = () => {
    progressRef.current = 1;
    setProgress(1);
    setPlaying(false);
  };

  return <main className={styles.lab} style={DESIGN_CSS_VARIABLES} data-complete={complete}>
    <header className={styles.topbar}>
      <Link href="/" className={styles.wordmark}><b>NOETHER</b><span>THE CURIOSITY ENGINE</span></Link>
      <div className={styles.routeTitle}><span>NEURAL ORBIT LAB</span><b>LAW DUEL</b></div>
      <nav aria-label="Other NOETHER worlds">
        <Link href="/gravity">Cannonball</Link>
        <Link href="/mission">Artemis</Link>
        <button type="button" onClick={onOpenCaseFile}>June case file</button>
      </nav>
    </header>

    <section className={styles.world}>
      <LawDuelCanvas launch={launch} result={result} progress={progress} onLaunchChange={updateLaunch} />

      <section className={styles.story} aria-live="polite">
        <span>{copy.eyebrow}</span>
        <h1>{copy.title}</h1>
        <p>{copy.body}</p>
      </section>

      <div className={styles.legend} aria-label="Computed path legend">
        <span><i data-lane="learner" />YOUR LAUNCH</span>
        {result && <><span><i data-lane="structured" />LAW LEARNER</span><span><i data-lane="baseline" />ARROW LEARNER</span><span><i data-lane="target" />MEASURING TARGET</span></>}
      </div>

      {complete && result && <aside className={styles.resultCard}>
        <span>YOUR EXPECTATION VS THIS PREVIEW</span>
        <div><b>{prediction ? predictionLabel(prediction) : "NO PREDICTION"}</b><i aria-hidden="true">→</i><b>{observation ? predictionLabel(observation) : "—"}</b></div>
        <p>{prediction === observation ? "The preview matched your committed expectation." : "The preview changed the expected outcome."} This sentence records a comparison; it is not a praise badge.</p>
        <Link href="/cosmos">CONTINUE · M-THEORY + HOLOGRAPHY →</Link>
      </aside>}

      {!result && <button className={styles.launchPrompt} type="button" disabled={!activePair || computing} onClick={() => prediction ? fire() : firstPredictionRef.current?.focus()}>
        <span>{prediction ? "PREDICTION LOCKED" : "YOUR MOVE"}</span>
        <b>{prediction ? "RUN BOTH FROM THIS LAUNCH" : "1 · DRAG THE AMBER LAUNCH  2 · PICK AN EXPECTATION BELOW"}</b>
      </button>}

      {result && <section className={styles.laneReadout} data-complete={complete}>
        <article data-lane="structured"><span>LAW LEARNER · 1,153 PARAMETERS · REAL STEP {runMetadata?.structuredStep ?? "—"}</span><b>{complete ? eventLabel(result.structured.event) : "RUNNING THE LEARNED POTENTIAL"}</b><small>Position RMSE {complete ? format(result.structured.positionRmseVsTarget) : "…"} · Δ target energy {complete ? format(result.structured.targetEnergyEnvelope) : "…"}</small></article>
        <article data-lane="baseline"><span>ARROW LEARNER · 1,149 PARAMETERS · REAL STEP {runMetadata?.baselineStep ?? "—"}</span><b>{complete ? eventLabel(result.baseline.event) : "RUNNING THE LEARNED X/Y PUSH"}</b><small>Position RMSE {complete ? format(result.baseline.positionRmseVsTarget) : "…"} · Δ target energy {complete ? format(result.baseline.targetEnergyEnvelope) : "…"}</small></article>
      </section>}

      <section className={styles.controls} data-earned={shots > 0} data-first-touch={shots === 0}>
        <div className={styles.presetRow}>
          <span>CHOOSE A TEST</span>
          {PRESETS.map((preset) => <button key={preset.id} type="button" aria-pressed={activePreset === preset.id} title={preset.hint} onClick={() => prepareLaunch(preset.launch)}>{preset.label}</button>)}
        </div>

        {shots > 0 && <div className={styles.launchControls}>
          <label><span>STARTING DISTANCE</span><output>{launch.radius.toFixed(2)} · {launch.radius >= .6 && launch.radius <= 1.6 ? "inside lessons" : "outside lessons"}</output>
            <input type="range" min="0.42" max="2" step="0.01" value={launch.radius} onChange={(event) => updateLaunch({ ...launch, radius: Number(event.target.value) })} /></label>
          <label><span>SIDEWAYS SPEED</span><output>{launch.tangentialSpeedRatio.toFixed(2)} × local circular</output>
            <input type="range" min="0.75" max="1.25" step="0.01" value={launch.tangentialSpeedRatio} onChange={(event) => updateLaunch({ ...launch, tangentialSpeedRatio: Number(event.target.value) })} /></label>
          <label><span>STARTING ANGLE</span><output>{(launch.angleRadians * 180 / Math.PI).toFixed(0)}°</output>
            <input type="range" min={-Math.PI} max={Math.PI} step="0.01" value={launch.angleRadians} onChange={(event) => updateLaunch({ ...launch, angleRadians: Number(event.target.value) })} /></label>
        </div>}

        <fieldset className={styles.prediction}>
          <legend>COMMIT: WHO STAYS BOUNDED FOR THREE ORBITS?</legend>
          {PREDICTIONS.map((candidate, index) => <button ref={index === 0 ? firstPredictionRef : undefined} key={candidate.id} type="button" disabled={Boolean(result)} aria-pressed={prediction === candidate.id} onClick={() => setPrediction(candidate.id)}>{candidate.label}</button>)}
        </fieldset>

        <button className={styles.fireButton} type="button" disabled={!activePair || !prediction || computing || Boolean(loadError) || Boolean(replayError)} onClick={fire}>
          {loadError ? "MODELS REFUSED TO LOAD" : replayError ? "CHECKPOINT REFUSED TO LOAD" : replayLoading ? "LOADING THE REAL CHECKPOINT…" : !activePair ? "LOADING TRAINED WEIGHTS…" : !prediction ? "COMMIT AN EXPECTATION FIRST" : computing ? "RUNNING WEIGHTS IN THIS BROWSER…" : result ? "RUN THIS LAUNCH AGAIN" : "RUN THE SAME LAUNCH THROUGH BOTH"}
        </button>

        {result && <div className={styles.transport}>
          <button type="button" onClick={() => setPlaying((current) => !current)} disabled={progress >= 1}>{playing ? "PAUSE" : "PLAY"}</button>
          <button type="button" onClick={() => { progressRef.current = Math.min(1, progressRef.current + .025); setProgress(progressRef.current); setPlaying(false); }} disabled={progress >= 1}>STEP</button>
          <button type="button" onClick={skipAnimation} disabled={progress >= 1}>SHOW RESULT</button>
          {predictionChanged && <span>INPUTS CHANGED · THE VISIBLE RESULT BELONGS TO THE PRIOR LAUNCH</span>}
        </div>}

        {shots > 0 && <div className={styles.earnedControls}>
          <label><span>REPEAT WITH ANOTHER TRAINING SEED</span><select value={seed} onChange={(event) => selectSeed(Number(event.target.value) as PinnH3Seed)}>
            {PINN_H3_SEEDS.map((candidate) => <option key={candidate} value={candidate}>Seed {candidate}</option>)}
          </select></label>
          <label><span>REPLAY A REAL SAVED CHECKPOINT</span><select value={checkpoint} onChange={(event) => selectCheckpoint(event.target.value as CheckpointLabel)}>
            {CHECKPOINTS.map((candidate) => <option key={candidate.id} value={candidate.id}>{candidate.label}</option>)}
          </select></label>
          <details className={styles.explanation}><summary>WHY DOES “ONE NUMBER” CHANGE THE FAILURE?</summary><p>The law learner outputs a scalar correction potential ΔV(r). Its force is the downhill direction −∇ΔV, so a single learned landscape controls both x and y. The arrow learner outputs x-force and y-force separately. Both saw the same 4,096 exact training examples, batches, optimizer, and 4,000-step budget; their parameter counts differ by four. Structure is a constraint, not magic—and this trial was allowed to find no advantage or a baseline advantage.</p></details>
        </div>}
      </section>

      {complete && evidence && selectedEvidence && <details className={styles.sealedEvidence}>
        <summary><span>SEALED 20-ORBIT TRIAL</span><b>STRUCTURED_ADVANTAGE · 144 CLASSIFIED TRIALS + 12 CONTROLS REPORTED</b></summary>
        <div className={styles.evidenceBody}>
          <p>The animation above is a live three-orbit browser preview. This drawer is the preregistered CPU-float64 result: 24 classified launches × 3 seeds × 2 learners, plus two numerical controls per learner and seed. No failed classified launch was dropped. All 72 law-learner trials remained finite; the arrow learner escaped on 18 of 72.</p>
          <table><caption>20-period primary outcomes by seed</caption><thead><tr><th>Seed</th><th>Law position RMSE</th><th>Law target-energy envelope</th><th>Law |ΔL|</th><th>Arrow learner</th></tr></thead><tbody>
            {PINN_H3_SEEDS.map((modelSeed) => {
              const structured = evidence.runs.structured[String(modelSeed)];
              const baseline = evidence.runs.baseline[String(modelSeed)];
              return <tr key={modelSeed}><th>{modelSeed}</th><td>{format(structured.primary_aggregates.rollout_position_rmse_at_20_periods)}</td><td>{format(structured.primary_aggregates.true_target_energy_envelope_at_20_periods)}</td><td>{format(structured.primary_aggregates.absolute_angular_momentum_drift_at_20_periods)}</td><td>{escapedCount(baseline)}/24 escaped · primaries NULL</td></tr>;
            })}
          </tbody></table>

          <table><caption>Seed {seed} held-out force and potential tests</caption><thead><tr><th>Split</th><th>Law force RMSE</th><th>Arrow force RMSE</th><th>Law aligned-potential RMSE</th><th>Arrow potential</th></tr></thead><tbody>
            {(["id_test", "inner_ood_test", "outer_ood_test"] as const).map((split) => <tr key={split}><th>{split.replaceAll("_", " ")}</th><td>{format(selectedEvidence.structured.static_metrics[split].correction_force_rmse)}</td><td>{format(selectedEvidence.baseline.static_metrics[split].correction_force_rmse)}</td><td>{format(selectedEvidence.structured.static_metrics[split].aligned_potential_rmse)}</td><td>not applicable · direct vector field</td></tr>)}
          </tbody></table>
          <div className={styles.evidenceLinks}><a href="/data/pinn-h3/evidence/raw-results.v1.json" target="_blank" rel="noreferrer">OPEN EVERY SEED, LAUNCH, HORIZON, EVENT, AND METRIC</a><span>Preregistration {evidence.preregistration_sha256.slice(0, 12)}… · synthetic altered central force · nondimensional · planar · no real-gravity discovery</span></div>
        </div>
      </details>}

      {(loadError || replayError) && <div className={styles.error} role="alert"><b>THE TRAINED-WEIGHT PATH FAILED CLOSED</b><p>{loadError ?? replayError}</p><button type="button" onClick={onOpenCaseFile}>OPEN THE JUNE CASE FILE WITHOUT THESE MODELS</button></div>}
      <p className={styles.semanticStatus} aria-live="polite">{result ? `Seed ${result.seed} browser preview. ${Math.round(progress * 100)} percent shown. Law learner ${result.structured.event}. Arrow learner ${result.baseline.event}.` : "Choose a launch and commit which learner you expect to remain bounded."}</p>
    </section>
  </main>;
}
