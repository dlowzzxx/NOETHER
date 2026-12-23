import type {
  ComparisonMetrics,
  OrbitSample,
  OrbitState,
  OrbitTrace,
  PriorPinnRun,
} from "./contracts.ts";
import { angularMomentum, specificEnergy } from "./reference.ts";

function relativeDriftPct(value: number, baseline: number): number {
  const denominator = Math.max(Math.abs(baseline), 1e-12);
  return Math.abs(value - baseline) / denominator * 100;
}

function positionDistance(left: OrbitSample, right: OrbitSample): number {
  return Math.hypot(left.state.x - right.state.x, left.state.y - right.state.y);
}

export function comparisonMetrics(
  reference: OrbitTrace,
  prior: PriorPinnRun,
  expectedInitialState: OrbitState,
  index: number,
): ComparisonMetrics {
  const boundedIndex = Math.max(0, Math.min(reference.samples.length - 1, Math.round(index)));
  const referenceSample = reference.samples[boundedIndex];
  const baselineEnergy = specificEnergy(expectedInitialState);
  const baselineMomentum = angularMomentum(expectedInitialState);
  const base = {
    currentReferenceEnergyDriftPct: relativeDriftPct(referenceSample.specificEnergy, baselineEnergy),
    currentReferenceMomentumDriftPct: relativeDriftPct(referenceSample.angularMomentum, baselineMomentum),
  };
  if (prior.status !== "ready") {
    return {
      currentPositionError: null,
      meanPositionError: null,
      maxPositionError: null,
      ...base,
      currentPriorEnergyDriftPct: null,
      currentPriorMomentumDriftPct: null,
      currentResidualNorm: null,
    };
  }
  if (prior.trace.samples.length !== reference.samples.length) throw new Error("COMPARISON_TRACE_LENGTH_MISMATCH");
  let sum = 0;
  let maximum = 0;
  for (let sampleIndex = 0; sampleIndex < reference.samples.length; sampleIndex += 1) {
    const error = positionDistance(reference.samples[sampleIndex], prior.trace.samples[sampleIndex]);
    sum += error;
    maximum = Math.max(maximum, error);
  }
  const priorSample = prior.trace.samples[boundedIndex];
  return {
    currentPositionError: positionDistance(referenceSample, priorSample),
    meanPositionError: sum / reference.samples.length,
    maxPositionError: maximum,
    ...base,
    currentPriorEnergyDriftPct: relativeDriftPct(priorSample.specificEnergy, baselineEnergy),
    currentPriorMomentumDriftPct: relativeDriftPct(priorSample.angularMomentum, baselineMomentum),
    currentResidualNorm: priorSample.residualNorm,
  };
}
