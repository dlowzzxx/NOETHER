"use client";

import { sitePath } from "@/lib/site-path";
import { useCallback, useEffect, useRef, useState } from "react";
import { Choice, Facts, LineKey, More, Slider, Truth, World } from "@/components/ui/kit";
import { DESIGN_COLORS } from "@/lib/design/tokens";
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
import { DuelScene } from "./duel-scene";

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
  Object.freeze({ id: "step-0000", label: "Before training" }),
  Object.freeze({ id: "step-0250", label: "Step 250" }),
  Object.freeze({ id: "step-1000", label: "Step 1,000" }),
  Object.freeze({ id: "step-2000", label: "Step 2,000" }),
  Object.freeze({ id: "step-4000", label: "Step 4,000" }),
  Object.freeze({ id: "best", label: "Best version" }),
]);

const DEFAULT_LAUNCH: PinnH3Launch = Object.freeze({
  radius: 1.95,
  angleRadians: 2.243994752564138,
  tangentialSpeedRatio: 1,
});

const PRESETS: readonly Readonly<{ id: string; label: string; hint: string; launch: PinnH3Launch }>[] = Object.freeze([
  Object.freeze({
    id: "edge",
    label: "Far out",
    hint: "This starts farther out than anything they practised on.",
    launch: DEFAULT_LAUNCH,
  }),
  Object.freeze({
    id: "inside",
    label: "Where they trained",
    hint: "This starts at a distance they practised on, a little fast.",
    launch: Object.freeze({ radius: 1.1, angleRadians: 0, tangentialSpeedRatio: 1.08 }),
  }),
  Object.freeze({
    id: "inner",
    label: "Close in",
    hint: "This starts closer in than anything they practised on.",
    launch: Object.freeze({ radius: .48, angleRadians: .4487989505128276, tangentialSpeedRatio: 1 }),
  }),
]);

const PREDICTIONS: readonly Readonly<{ id: Prediction; label: string }>[] = Object.freeze([
  Object.freeze({ id: "structured", label: "Only the energy AI" }),
  Object.freeze({ id: "both", label: "Both" }),
  Object.freeze({ id: "baseline", label: "Only the push AI" }),
  Object.freeze({ id: "neither", label: "Neither" }),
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
  if (value === null || !Number.isFinite(value)) return "None, it stopped";
  if (value === 0) return "0";
  if (Math.abs(value) < .001 || Math.abs(value) >= 1000) return value.toExponential(2);
  return value.toFixed(digits);
}

function eventLabel(event: LawDuelResult["structured"]["event"]): string {
  if (event === "finite") return "Stayed in orbit";
  if (event === "escape") return "Flew away";
  if (event === "collision") return "Fell in";
  return "Broke down";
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

function resultCopy(result: LawDuelResult | null, complete: boolean): Readonly<{ title: string; body: string }> {
  if (!result) return {
    title: "Two AIs learn gravity",
    body: "Both saw the same examples. One had to learn a single energy landscape and roll down it. The other could guess any push it liked. Give both the same launch and see who stays in orbit.",
  };
  if (!complete) return { title: "Both are flying your launch", body: "The pale line is the right answer. Neither AI can see it." };
  if (result.structured.event === "finite" && result.baseline.event === "escape") return {
    title: "The push AI flew away",
    body: "Its freedom let small mistakes add up in one direction. The energy AI makes mistakes too, but every push has to come from one landscape, so they can’t pile up the same way.",
  };
  if (result.structured.event === "finite" && result.baseline.event === "finite") return {
    title: "Both stayed in orbit",
    body: "Three orbits aren’t enough to separate them from here. Try starting far out, where neither has practised.",
  };
  return { title: "This launch broke something", body: "The results show where each one stopped. Change one thing and try again." };
}

export function LawDuelLab() {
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
  const [reducedMotion, setReducedMotion] = useState(false);
  const progressRef = useRef(0);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetch(sitePath("/data/pinn-h3/manifest.v1.json")).then((response) => response.ok ? response.json() as Promise<unknown> : Promise.reject(new Error(`Browser manifest HTTP ${response.status}`))),
      fetch(sitePath("/data/pinn-h3/evidence/raw-results.v1.json")).then((response) => response.ok ? response.json() as Promise<unknown> : Promise.reject(new Error(`Evidence HTTP ${response.status}`))),
      ...PINN_H3_SEEDS.flatMap((modelSeed) => (["structured", "baseline"] as const).map((kind) =>
        fetch(sitePath(`/data/pinn-h3/models/${kind}-seed-${modelSeed}.best.json`)).then((response) => response.ok ? response.json() as Promise<unknown> : Promise.reject(new Error(`${kind}/${modelSeed} HTTP ${response.status}`))),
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
      if (!cancelled) setLoadError(error instanceof Error ? error.message : "The trained AIs could not be loaded.");
    });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (checkpoint === "best") return;
    let cancelled = false;
    const key = `${seed}/${checkpoint}`;
    Promise.all((["structured", "baseline"] as const).map((kind) =>
      fetch(sitePath(`/data/pinn-h3/models/${kind}-seed-${seed}.${checkpoint}.json`)).then((response) => response.ok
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
    if (!activePair || computing) return;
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
      } catch (error: unknown) {
        setLoadError(error instanceof Error ? error.message : "The AIs could not run in this browser.");
      } finally {
        setComputing(false);
      }
    });
  }, [activePair, checkpoint, computing, launch, reducedMotion]);

  const complete = Boolean(result && progress >= 1);
  const copy = resultCopy(result, complete);
  const selectedEvidence = evidence ? {
    structured: evidence.runs.structured[String(seed)],
    baseline: evidence.runs.baseline[String(seed)],
  } : null;
  const observation = result ? observedPrediction(result) : null;
  const activePreset = PRESETS.find((preset) => preset.launch.radius === launch.radius
    && preset.launch.angleRadians === launch.angleRadians
    && preset.launch.tangentialSpeedRatio === launch.tangentialSpeedRatio)?.id ?? null;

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

  const trained = launch.radius >= .6 && launch.radius <= 1.6;
  const failed = loadError ?? replayError;
  return <World id="ai-duel"
    stage={<DuelScene launch={launch} result={result} progress={progress} still={reducedMotion} onLaunchChange={prepareLaunch} />}
    tools={result && !complete && <>
      <button type="button" onClick={() => setPlaying((current) => !current)}>{playing ? "Pause" : "Play"}</button>
      <button type="button" onClick={() => { progressRef.current = Math.min(1, progressRef.current + .025); setProgress(progressRef.current); setPlaying(false); }}>Step</button>
      <button type="button" onClick={skipAnimation}>Skip to the end</button>
    </>}>
    <div className={complete ? "result" : "intro"} aria-live="polite"><h1>{copy.title}</h1><p>{copy.body}</p></div>
    {failed && <p role="alert" className="warn">{failed} Reload the page to try again.</p>}
    <Choice label="Start" value={activePreset} onChange={(id) => prepareLaunch(PRESETS.find((preset) => preset.id === id)!.launch)} options={PRESETS} />
    <Slider label="Distance" shown={launch.radius.toFixed(2)} min={.42} max={2} step={.01} value={launch.radius} onChange={(radius) => prepareLaunch({ ...launch, radius })}
      hint={trained ? "They practised at this distance." : "They never practised at this distance."} />
    <Slider label="Speed" shown={`${launch.tangentialSpeedRatio.toFixed(2)} × orbit speed`} min={.75} max={1.25} step={.01} value={launch.tangentialSpeedRatio} onChange={(tangentialSpeedRatio) => prepareLaunch({ ...launch, tangentialSpeedRatio })} />
    {!result && <Choice label="Who stays in orbit? Guess if you like" value={prediction} onChange={setPrediction} options={PREDICTIONS} />}
    <button type="button" className="main" disabled={!activePair || computing || Boolean(failed)} onClick={fire}>
      {failed ? "Not available" : replayLoading || !activePair ? "Loading the AIs…" : result ? "Launch again" : "Launch both"}
    </button>
    <LineKey items={[[DESIGN_COLORS.engine, "Energy AI"], [DESIGN_COLORS.vermilion, "Push AI"], [DESIGN_COLORS.paper, "Right answer"], [DESIGN_COLORS.learner, "Your launch"]]} />
    {complete && result && <Facts items={[
      ["Energy AI", eventLabel(result.structured.event)],
      ["Push AI", eventLabel(result.baseline.event)],
      ...(prediction && observation ? [["Your guess", prediction === observation ? "Right" : `${predictionLabel(prediction)}. Not this time`] as const] : []),
    ]} />}
    <More title="Change the AIs">
      <Slider label="Starting angle" shown={`${(launch.angleRadians * 180 / Math.PI).toFixed(0)}°`} min={-Math.PI} max={Math.PI} step={.01} value={launch.angleRadians} onChange={(angleRadians) => prepareLaunch({ ...launch, angleRadians })} />
      <Choice label="Training run" value={seed} onChange={selectSeed} options={PINN_H3_SEEDS.map((candidate) => ({ id: candidate, label: `Run ${candidate}` }))} />
      <label className="field"><span>How far through training</span><select value={checkpoint} onChange={(event) => selectCheckpoint(event.target.value as CheckpointLabel)}>
        {CHECKPOINTS.map((candidate) => <option key={candidate.id} value={candidate.id}>{candidate.label}</option>)}
      </select></label>
      <p>These are real saved versions of both networks, running in your browser.</p>
    </More>
    {complete && result && <More title="The numbers for this flight">
      <div className="scroll"><table>
        <thead><tr><th /><th>Energy AI</th><th>Push AI</th></tr></thead>
        <tbody>
          <tr><th>Average position error</th><td>{format(result.structured.positionRmseVsTarget)}</td><td>{format(result.baseline.positionRmseVsTarget)}</td></tr>
          <tr><th>Energy error</th><td>{format(result.structured.targetEnergyEnvelope)}</td><td>{format(result.baseline.targetEnergyEnvelope)}</td></tr>
          <tr><th>Training step</th><td>{runMetadata?.structuredStep ?? "–"}</td><td>{runMetadata?.baselineStep ?? "–"}</td></tr>
          <tr><th>Size of the network</th><td>1,153 numbers</td><td>1,149 numbers</td></tr>
        </tbody>
      </table></div>
    </More>}
    <More title="Why does the energy AI do better?">
      <p>The energy AI outputs one number for each distance, and its push is simply “downhill” on that landscape. The push AI outputs a sideways push and an up-down push separately, so nothing makes them agree. Both trained on the same 4,096 examples for the same 4,000 steps.</p>
      <p>The rule helps here. It isn’t magic, and the test was free to come out the other way.</p>
    </More>
    {evidence && selectedEvidence && <More title="The full test: 144 flights, 20 orbits each">
      <p>The test was fixed in writing before it was run, and no failed flight was dropped. The energy AI stayed in orbit in all 72 of its flights. The push AI escaped in 18 of 72.</p>
      <div className="scroll"><table>
        <caption>After 20 orbits</caption>
        <thead><tr><th>Run</th><th>Energy AI position error</th><th>Energy error</th><th>Spin error</th><th>Push AI escaped</th></tr></thead>
        <tbody>{PINN_H3_SEEDS.map((modelSeed) => {
          const { primary_aggregates: totals } = evidence.runs.structured[String(modelSeed)];
          return <tr key={modelSeed}><th>{modelSeed}</th><td>{format(totals.rollout_position_rmse_at_20_periods)}</td><td>{format(totals.true_target_energy_envelope_at_20_periods)}</td><td>{format(totals.absolute_angular_momentum_drift_at_20_periods)}</td><td>{escapedCount(evidence.runs.baseline[String(modelSeed)])} of 24</td></tr>;
        })}</tbody>
      </table></div>
      <div className="scroll"><table>
        <caption>Error in the push itself, run {seed}</caption>
        <thead><tr><th>Distance</th><th>Energy AI</th><th>Push AI</th><th>Energy AI landscape</th></tr></thead>
        <tbody>{([["id_test", "Practised"], ["inner_ood_test", "Closer in"], ["outer_ood_test", "Farther out"]] as const).map(([split, label]) => <tr key={split}><th>{label}</th><td>{format(selectedEvidence.structured.static_metrics[split].correction_force_rmse)}</td><td>{format(selectedEvidence.baseline.static_metrics[split].correction_force_rmse)}</td><td>{format(selectedEvidence.structured.static_metrics[split].aligned_potential_rmse)}</td></tr>)}</tbody>
      </table></div>
      <a href={sitePath("/data/pinn-h3/evidence/raw-results.v1.json")} target="_blank" rel="noreferrer">Open every raw result</a>
      <p>Fingerprint of the written plan: {evidence.preregistration_sha256.slice(0, 12)}…</p>
    </More>}
    <Truth items={[["Both networks", "are really trained, and run live on this page."], ["The gravity here", "is a made-up, slightly changed version, so neither could know the answer already."], ["The funnel’s shape", "is the energy of that gravity. Lower means deeper in its pull."], ["This isn’t", "a discovery about real gravity."]]} />
  </World>;
}
