import type { NormalizedState } from "./contracts.ts";

export interface DenseLayerExport {
  readonly weight: readonly (readonly number[])[];
  readonly bias: readonly number[];
}

export interface FixedPinnExport {
  readonly architecture: {
    readonly input_dim: number;
    readonly hidden_dim: number;
    readonly hidden_layers: number;
    readonly output_dim: 4;
    readonly activation: "tanh";
    readonly num_fourier_frequencies: number;
  };
  readonly weights: Readonly<Record<string, DenseLayerExport>>;
  readonly normalization: {
    readonly t_scale: number;
    readonly x_scale: number;
    readonly v_scale: number;
  };
  readonly scenario: {
    readonly name: string;
    readonly semi_major_axis_m: number;
    readonly eccentricity: number;
    readonly periapsis_alt_km: number;
    readonly apoapsis_alt_km: number;
    readonly initial_state_normalized: readonly [number, number, number, number];
  };
  readonly metrics: Readonly<Record<string, number>>;
}

function assertLayer(layer: DenseLayerExport, inputSize: number, outputSize: number, label: string): void {
  if (layer.bias.length !== outputSize || layer.weight.length !== outputSize) {
    throw new Error(`${label}_OUTPUT_SHAPE_INVALID`);
  }
  for (const row of layer.weight) {
    if (row.length !== inputSize || !row.every(Number.isFinite)) throw new Error(`${label}_WEIGHT_SHAPE_INVALID`);
  }
  if (!layer.bias.every(Number.isFinite)) throw new Error(`${label}_BIAS_INVALID`);
}

export function assertFixedPinnExport(model: FixedPinnExport): void {
  const architecture = model.architecture;
  if (architecture.output_dim !== 4 || architecture.activation !== "tanh") throw new Error("FIXED_ARCHITECTURE_UNSUPPORTED");
  if (architecture.input_dim !== 2 * architecture.num_fourier_frequencies) {
    throw new Error("FIXED_FOURIER_INPUT_MISMATCH");
  }
  const layerCount = architecture.hidden_layers + 1;
  for (let index = 0; index < layerCount; index += 1) {
    const layer = model.weights[`layer_${index}`];
    if (!layer) throw new Error(`FIXED_LAYER_${index}_MISSING`);
    const inputSize = index === 0 ? architecture.input_dim : architecture.hidden_dim;
    const outputSize = index === layerCount - 1 ? architecture.output_dim : architecture.hidden_dim;
    assertLayer(layer, inputSize, outputSize, `FIXED_LAYER_${index}`);
  }
  if (model.weights[`layer_${layerCount}`]) throw new Error("FIXED_UNEXPECTED_EXTRA_LAYER");
}

function fourierFeatures(meanAnomaly: number, frequencyCount: number): number[] {
  const features = new Array<number>(2 * frequencyCount);
  for (let index = 0; index < frequencyCount; index += 1) {
    const argument = (index + 1) * meanAnomaly;
    features[index] = Math.sin(argument);
    features[index + frequencyCount] = Math.cos(argument);
  }
  return features;
}

export function denseForward(input: readonly number[], layer: DenseLayerExport, applyTanh: boolean): number[] {
  return layer.bias.map((bias, rowIndex) => {
    const row = layer.weight[rowIndex];
    let value = bias;
    for (let column = 0; column < row.length; column += 1) value += row[column] * input[column];
    return applyTanh ? Math.tanh(value) : value;
  });
}

export function predictFixedPinn(model: FixedPinnExport, meanAnomaly: number): NormalizedState {
  let values = fourierFeatures(meanAnomaly, model.architecture.num_fourier_frequencies);
  const layerCount = model.architecture.hidden_layers + 1;
  for (let index = 0; index < layerCount; index += 1) {
    values = denseForward(values, model.weights[`layer_${index}`], index < layerCount - 1);
  }
  return { x: values[0], y: values[1], vx: values[2], vy: values[3] };
}

export function fixedPinnParameterCount(model: FixedPinnExport): number {
  return Object.values(model.weights).reduce((total, layer) => (
    total + layer.bias.length + layer.weight.reduce((sum, row) => sum + row.length, 0)
  ), 0);
}
