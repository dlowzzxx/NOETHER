import type { NormalizedState } from "./contracts.ts";
import { denseForward, type DenseLayerExport } from "./fixed-pinn.ts";

export interface ParametricPinnExport {
  readonly model_type: "parametric_kepler_residual_surrogate";
  readonly architecture: {
    readonly time_input_dim: number;
    readonly param_dim: 2;
    readonly condition_dim: number;
    readonly hidden_dim: number;
    readonly hidden_layers: number;
    readonly output_dim: 4;
    readonly activation: "tanh";
    readonly num_fourier_frequencies: number;
    readonly feature_type: "kepler_anomaly";
    readonly output_mode: "kepler_residual";
    readonly residual_scale: number;
    readonly kepler_iterations: number;
  };
  readonly parameter_bounds: {
    readonly eccentricity: readonly [number, number];
    readonly eccentricity_eval: readonly [number, number];
    readonly semi_major_axis_m: readonly [number, number];
  };
  readonly weights: {
    readonly condition_encoder: readonly DenseLayerExport[];
    readonly trunk: readonly DenseLayerExport[];
  };
  readonly metrics: Readonly<Record<string, unknown>>;
}

export type ParametricInferenceSemantics = "training_architecture" | "legacy_browser_port";

interface KeplerFeaturePacket {
  readonly baseline: NormalizedState;
  readonly features: readonly number[];
}

function assertDenseStack(layers: readonly DenseLayerExport[], sizes: readonly number[], label: string): void {
  if (layers.length !== sizes.length - 1) throw new Error(`${label}_LAYER_COUNT_INVALID`);
  for (let index = 0; index < layers.length; index += 1) {
    const layer = layers[index];
    if (layer.weight.length !== sizes[index + 1] || layer.bias.length !== sizes[index + 1]) {
      throw new Error(`${label}_${index}_OUTPUT_SHAPE_INVALID`);
    }
    if (layer.weight.some((row) => row.length !== sizes[index] || !row.every(Number.isFinite))) {
      throw new Error(`${label}_${index}_WEIGHT_SHAPE_INVALID`);
    }
    if (!layer.bias.every(Number.isFinite)) throw new Error(`${label}_${index}_BIAS_INVALID`);
  }
}

export function assertParametricPinnExport(model: ParametricPinnExport): void {
  const architecture = model.architecture;
  if (model.model_type !== "parametric_kepler_residual_surrogate") throw new Error("PARAMETRIC_MODEL_TYPE_INVALID");
  if (architecture.feature_type !== "kepler_anomaly" || architecture.output_mode !== "kepler_residual") {
    throw new Error("PARAMETRIC_ARCHITECTURE_UNSUPPORTED");
  }
  if (architecture.output_dim !== 4 || architecture.param_dim !== 2 || architecture.activation !== "tanh") {
    throw new Error("PARAMETRIC_ARCHITECTURE_SHAPE_INVALID");
  }
  const expectedTimeFeatures = 4 * architecture.num_fourier_frequencies + 8;
  if (architecture.time_input_dim !== expectedTimeFeatures) throw new Error("PARAMETRIC_FEATURE_COUNT_INVALID");
  assertDenseStack(
    model.weights.condition_encoder,
    [architecture.param_dim, architecture.condition_dim, architecture.condition_dim],
    "CONDITION_ENCODER",
  );
  assertDenseStack(
    model.weights.trunk,
    [
      architecture.time_input_dim + architecture.condition_dim,
      ...Array.from({ length: architecture.hidden_layers }, () => architecture.hidden_dim),
      architecture.output_dim,
    ],
    "PARAMETRIC_TRUNK",
  );
}

function legacyKeplerInfo(meanAnomaly: number, eccentricity: number, iterations: number): {
  readonly eccentricAnomaly: number;
  readonly beta: number;
  readonly denominator: number;
  readonly state: NormalizedState;
} {
  const e = Math.min(0.95, Math.max(0, eccentricity));
  const starterDenominator = Math.max(0.1, 1 - Math.sin(meanAnomaly + e) + Math.sin(meanAnomaly));
  let eccentricAnomaly = meanAnomaly + e * Math.sin(meanAnomaly) / starterDenominator;
  for (let index = 0; index < Math.max(1, iterations); index += 1) {
    const residual = eccentricAnomaly - e * Math.sin(eccentricAnomaly) - meanAnomaly;
    const slope = Math.max(1e-5, 1 - e * Math.cos(eccentricAnomaly));
    eccentricAnomaly -= residual / slope;
  }
  const beta = Math.sqrt(Math.max(1e-8, 1 - e ** 2));
  const sinE = Math.sin(eccentricAnomaly);
  const cosE = Math.cos(eccentricAnomaly);
  const denominator = Math.max(1e-5, 1 - e * cosE);
  return {
    eccentricAnomaly,
    beta,
    denominator,
    state: {
      x: cosE - e,
      y: beta * sinE,
      vx: -sinE / denominator,
      vy: beta * cosE / denominator,
    },
  };
}

function timeFeatures(model: ParametricPinnExport, meanAnomaly: number, eccentricity: number): KeplerFeaturePacket {
  const info = legacyKeplerInfo(meanAnomaly, eccentricity, model.architecture.kepler_iterations);
  const frequencyCount = model.architecture.num_fourier_frequencies;
  const features: number[] = [];
  for (let frequency = 1; frequency <= frequencyCount; frequency += 1) features.push(Math.sin(frequency * meanAnomaly));
  for (let frequency = 1; frequency <= frequencyCount; frequency += 1) features.push(Math.cos(frequency * meanAnomaly));
  for (let frequency = 1; frequency <= frequencyCount; frequency += 1) features.push(Math.sin(frequency * info.eccentricAnomaly));
  for (let frequency = 1; frequency <= frequencyCount; frequency += 1) features.push(Math.cos(frequency * info.eccentricAnomaly));
  features.push(
    info.state.x,
    info.state.y,
    info.state.vx,
    info.state.vy,
    info.denominator,
    1 / info.denominator,
    info.beta,
    eccentricity,
  );
  return { baseline: info.state, features };
}

function runDenseStack(
  input: readonly number[],
  layers: readonly DenseLayerExport[],
  activateFinalLayer: boolean,
): number[] {
  let values = [...input];
  for (let index = 0; index < layers.length; index += 1) {
    values = denseForward(values, layers[index], activateFinalLayer || index < layers.length - 1);
  }
  return values;
}

function semiMajorAxisFeature(model: ParametricPinnExport, semiMajorAxisM: number): number {
  const [minimum, maximum] = model.parameter_bounds.semi_major_axis_m;
  return 2 * (Math.log(semiMajorAxisM) - Math.log(minimum)) / (Math.log(maximum) - Math.log(minimum)) - 1;
}

export function predictParametricPinn(
  model: ParametricPinnExport,
  meanAnomaly: number,
  eccentricity: number,
  semiMajorAxisM: number,
  semantics: ParametricInferenceSemantics = "training_architecture",
): NormalizedState {
  const packet = timeFeatures(model, meanAnomaly, eccentricity);
  const parameters = [eccentricity, semiMajorAxisFeature(model, semiMajorAxisM)];
  // PyTorch source: Linear -> tanh -> Linear -> tanh. The legacy browser port
  // accidentally omitted the final tanh; both paths are retained for audit only.
  const condition = runDenseStack(parameters, model.weights.condition_encoder, semantics === "training_architecture");
  const rawResidual = runDenseStack([...packet.features, ...condition], model.weights.trunk, false);
  const scale = model.architecture.residual_scale;
  return {
    x: packet.baseline.x + scale * rawResidual[0],
    y: packet.baseline.y + scale * rawResidual[1],
    vx: packet.baseline.vx + scale * rawResidual[2],
    vy: packet.baseline.vy + scale * rawResidual[3],
  };
}

export function parametricPinnParameterCount(model: ParametricPinnExport): number {
  return [...model.weights.condition_encoder, ...model.weights.trunk].reduce((total, layer) => (
    total + layer.bias.length + layer.weight.reduce((sum, row) => sum + row.length, 0)
  ), 0);
}
