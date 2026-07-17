export const PINN_H3_MODEL_SCHEMA = "pinn-h3.browser-model.v1" as const;
export const PINN_H3_BUNDLE_SCHEMA = "noether.pinn-h3-browser-bundle.v1" as const;
export const PINN_H3_SEEDS = [17, 29, 43] as const;
export type PinnH3Seed = typeof PINN_H3_SEEDS[number];
export type PinnH3Kind = "structured" | "baseline";

interface LinearLayer {
  readonly type: "linear";
  readonly weight: readonly (readonly number[])[];
  readonly bias: readonly number[];
}
interface TanhLayer {
  readonly type: "tanh";
}

export interface PinnH3BrowserModel {
  readonly schema_version: typeof PINN_H3_MODEL_SCHEMA;
  readonly preregistration_sha256: string;
  readonly checkpoint_sha256: string;
  readonly training_manifest_sha256: string;
  readonly dataset_manifest_sha256: string;
  readonly batch_schedule_sha256: string;
  readonly checkpoint_file: string;
  readonly training_step: number;
  readonly validation_force_mse: number;
  readonly model: {
    readonly model_kind: PinnH3Kind;
    readonly model_id: string;
    readonly model_seed: PinnH3Seed;
    readonly parameter_count: number;
    readonly semantics: string;
  };
  readonly source_dtype: "float64";
  readonly layers: readonly (LinearLayer | TanhLayer)[];
  readonly claims: {
    readonly sympnet: false;
    readonly exact_energy_conservation: false;
    readonly baseline_is_hamiltonian: false;
  };
}

export interface PinnH3Launch {
  readonly radius: number;
  readonly angleRadians: number;
  readonly tangentialSpeedRatio: number;
}

export interface LawState {
  readonly x: number;
  readonly y: number;
  readonly px: number;
  readonly py: number;
}

export interface LawSample extends LawState {
  readonly time: number;
  readonly radius: number;
  readonly targetEnergy: number;
  readonly angularMomentum: number;
}

export type LawEvent = "finite" | "collision" | "escape" | "nonfinite";

export interface LawTrace {
  readonly lane: "target" | PinnH3Kind;
  readonly modelSeed: PinnH3Seed | null;
  readonly event: LawEvent;
  readonly eventTime: number | null;
  readonly samples: readonly LawSample[];
  readonly positionRmseVsTarget: number;
  readonly targetEnergyEnvelope: number;
  readonly absoluteAngularMomentumDrift: number;
}

export interface LawDuelResult {
  readonly schemaVersion: "noether.pinn-h3-browser-preview.v1";
  readonly launch: PinnH3Launch;
  readonly seed: PinnH3Seed;
  readonly previewPeriods: 3;
  readonly integrationDt: number;
  readonly sampleEvery: number;
  readonly target: LawTrace;
  readonly structured: LawTrace;
  readonly baseline: LawTrace;
  readonly limitation: string;
}

const EXPECTED_PREREGISTRATION = "72d06f5b3ebd0cdd4f0da6717c134b5ef6a6cc01b58ced262cba64cde97f0d2d";
const DT = Math.PI * 2 / 4096;
const PREVIEW_PERIODS = 3 as const;
const STEPS = PREVIEW_PERIODS * 4096;
const SAMPLE_EVERY = 16;
const COLLISION_RADIUS = .25;
const ESCAPE_RADIUS = 8;

function record(value: unknown, label: string): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error(`${label}_OBJECT_REQUIRED`);
  return value as Record<string, unknown>;
}

function finite(value: unknown, label: string): number {
  if (typeof value !== "number" || !Number.isFinite(value)) throw new Error(`${label}_NON_FINITE`);
  return value;
}

function stringField(value: unknown, label: string): string {
  if (typeof value !== "string" || value.length === 0) throw new Error(`${label}_STRING_REQUIRED`);
  return value;
}

function assertMatrix(value: unknown, rows: number, columns: number, label: string): readonly (readonly number[])[] {
  if (!Array.isArray(value) || value.length !== rows) throw new Error(`${label}_ROWS_INVALID`);
  for (const row of value) {
    if (!Array.isArray(row) || row.length !== columns) throw new Error(`${label}_COLUMNS_INVALID`);
    for (const element of row) finite(element, label);
  }
  return value as readonly (readonly number[])[];
}

function assertVector(value: unknown, length: number, label: string): readonly number[] {
  if (!Array.isArray(value) || value.length !== length) throw new Error(`${label}_LENGTH_INVALID`);
  for (const element of value) finite(element, label);
  return value as readonly number[];
}

export function assertPinnH3BrowserModel(value: unknown): asserts value is PinnH3BrowserModel {
  const root = record(value, "PINN_H3_MODEL");
  if (root.schema_version !== PINN_H3_MODEL_SCHEMA) throw new Error("PINN_H3_MODEL_SCHEMA_UNSUPPORTED");
  if (root.preregistration_sha256 !== EXPECTED_PREREGISTRATION) throw new Error("PINN_H3_PREREGISTRATION_MISMATCH");
  const model = record(root.model, "PINN_H3_MODEL_METADATA");
  const kind = model.model_kind;
  if (kind !== "structured" && kind !== "baseline") throw new Error("PINN_H3_MODEL_KIND_INVALID");
  const seed = finite(model.model_seed, "PINN_H3_MODEL_SEED");
  if (!PINN_H3_SEEDS.includes(seed as PinnH3Seed)) throw new Error("PINN_H3_MODEL_SEED_INVALID");
  const parameterCount = finite(model.parameter_count, "PINN_H3_PARAMETER_COUNT");
  if (parameterCount !== (kind === "structured" ? 1153 : 1149)) throw new Error("PINN_H3_PARAMETER_COUNT_INVALID");
  stringField(root.checkpoint_sha256, "PINN_H3_CHECKPOINT_HASH");
  stringField(root.training_manifest_sha256, "PINN_H3_TRAINING_HASH");
  finite(root.training_step, "PINN_H3_TRAINING_STEP");
  finite(root.validation_force_mse, "PINN_H3_VALIDATION_MSE");
  if (root.source_dtype !== "float64") throw new Error("PINN_H3_SOURCE_DTYPE_INVALID");
  const claims = record(root.claims, "PINN_H3_CLAIMS");
  if (claims.sympnet !== false || claims.exact_energy_conservation !== false || claims.baseline_is_hamiltonian !== false) {
    throw new Error("PINN_H3_CLAIMS_INVALID");
  }
  if (!Array.isArray(root.layers) || root.layers.length !== 5) throw new Error("PINN_H3_LAYERS_INVALID");
  if (record(root.layers[1], "PINN_H3_TANH_1").type !== "tanh" || record(root.layers[3], "PINN_H3_TANH_2").type !== "tanh") {
    throw new Error("PINN_H3_ACTIVATION_INVALID");
  }
  const widths = kind === "structured" ? [1, 32, 32, 1] : [2, 31, 31, 2];
  for (const [layerIndex, exportIndex] of [0, 2, 4].entries()) {
    const layer = record(root.layers[exportIndex], `PINN_H3_LINEAR_${layerIndex}`);
    if (layer.type !== "linear") throw new Error("PINN_H3_LINEAR_TYPE_INVALID");
    assertMatrix(layer.weight, widths[layerIndex + 1], widths[layerIndex], `PINN_H3_WEIGHT_${layerIndex}`);
    assertVector(layer.bias, widths[layerIndex + 1], `PINN_H3_BIAS_${layerIndex}`);
  }
}

function linearLayers(model: PinnH3BrowserModel): readonly [LinearLayer, LinearLayer, LinearLayer] {
  return [model.layers[0], model.layers[2], model.layers[4]] as readonly [LinearLayer, LinearLayer, LinearLayer];
}

function dense(input: readonly number[], layer: LinearLayer): number[] {
  return layer.weight.map((row, output) => row.reduce((sum, weight, index) => sum + weight * input[index], layer.bias[output]));
}

function tanh(values: readonly number[]): number[] {
  return values.map((value) => Math.tanh(value));
}

export function correctionAcceleration(
  model: PinnH3BrowserModel,
  x: number,
  y: number,
): readonly [number, number] {
  const radius = Math.hypot(x, y);
  if (!Number.isFinite(radius) || radius <= 0) throw new Error("PINN_H3_RADIUS_INVALID");
  const [first, second, third] = linearLayers(model);
  if (model.model.model_kind === "baseline") {
    const h1 = tanh(dense([x, y], first));
    const h2 = tanh(dense(h1, second));
    const output = dense(h2, third);
    return [output[0], output[1]];
  }

  const h1 = tanh(dense([radius], first));
  const h2 = tanh(dense(h1, second));
  let derivativeRadius = 0;
  for (let j = 0; j < h2.length; j += 1) {
    let derivativeSecondInput = 0;
    for (let i = 0; i < h1.length; i += 1) {
      derivativeSecondInput += second.weight[j][i] * (1 - h1[i] ** 2) * first.weight[i][0];
    }
    derivativeRadius += third.weight[0][j] * (1 - h2[j] ** 2) * derivativeSecondInput;
  }
  const scale = -derivativeRadius / radius;
  return [scale * x, scale * y];
}

export function targetAcceleration(x: number, y: number): readonly [number, number] {
  const radius = Math.hypot(x, y);
  if (!Number.isFinite(radius) || radius <= 0) throw new Error("PINN_H3_TARGET_RADIUS_INVALID");
  const scale = -1 / radius ** 3.1;
  return [scale * x, scale * y];
}

export function learnedAcceleration(model: PinnH3BrowserModel, x: number, y: number): readonly [number, number] {
  const radius = Math.hypot(x, y);
  if (!Number.isFinite(radius) || radius <= 0) throw new Error("PINN_H3_LEARNED_RADIUS_INVALID");
  const baseScale = -1 / radius ** 3;
  const [cx, cy] = correctionAcceleration(model, x, y);
  return [baseScale * x + cx, baseScale * y + cy];
}

export function validatePinnH3Launch(value: PinnH3Launch): PinnH3Launch {
  const radius = finite(value.radius, "PINN_H3_LAUNCH_RADIUS");
  const angleRadians = finite(value.angleRadians, "PINN_H3_LAUNCH_ANGLE");
  const tangentialSpeedRatio = finite(value.tangentialSpeedRatio, "PINN_H3_LAUNCH_SPEED");
  if (radius < .42 || radius > 2) throw new Error("PINN_H3_LAUNCH_RADIUS_OUT_OF_RANGE");
  if (angleRadians < -Math.PI || angleRadians > Math.PI) throw new Error("PINN_H3_LAUNCH_ANGLE_OUT_OF_RANGE");
  if (tangentialSpeedRatio < .75 || tangentialSpeedRatio > 1.25) throw new Error("PINN_H3_LAUNCH_SPEED_OUT_OF_RANGE");
  return Object.freeze({ radius, angleRadians, tangentialSpeedRatio });
}

export function initialStateForLaunch(rawLaunch: PinnH3Launch): LawState {
  const launch = validatePinnH3Launch(rawLaunch);
  const circularSpeed = launch.radius ** -.55;
  const speed = launch.tangentialSpeedRatio * circularSpeed;
  const cosine = Math.cos(launch.angleRadians);
  const sine = Math.sin(launch.angleRadians);
  return Object.freeze({
    x: launch.radius * cosine,
    y: launch.radius * sine,
    px: -speed * sine,
    py: speed * cosine,
  });
}

function targetEnergy(state: LawState): number {
  const radius = Math.hypot(state.x, state.y);
  return .5 * (state.px ** 2 + state.py ** 2) - 1 / (1.1 * radius ** 1.1);
}

function angularMomentum(state: LawState): number {
  return state.x * state.py - state.y * state.px;
}

function sample(time: number, state: LawState): LawSample {
  return Object.freeze({
    time,
    ...state,
    radius: Math.hypot(state.x, state.y),
    targetEnergy: targetEnergy(state),
    angularMomentum: angularMomentum(state),
  });
}

function eventFor(state: LawState): LawEvent {
  if (![state.x, state.y, state.px, state.py].every(Number.isFinite)) return "nonfinite";
  const radius = Math.hypot(state.x, state.y);
  if (radius <= COLLISION_RADIUS) return "collision";
  if (radius >= ESCAPE_RADIUS) return "escape";
  return "finite";
}

function integrate(
  lane: LawTrace["lane"],
  seed: PinnH3Seed | null,
  initial: LawState,
  acceleration: (x: number, y: number) => readonly [number, number],
): LawTrace {
  const state = { ...initial };
  const samples: LawSample[] = [sample(0, state)];
  const initialEnergy = samples[0].targetEnergy;
  const initialMomentum = samples[0].angularMomentum;
  let energyEnvelope = 0;
  let momentumDrift = 0;
  let event: LawEvent = eventFor(state);
  let eventTime: number | null = event === "finite" ? null : 0;

  for (let step = 1; step <= STEPS && event === "finite"; step += 1) {
    const [ax, ay] = acceleration(state.x, state.y);
    const halfPx = state.px + .5 * DT * ax;
    const halfPy = state.py + .5 * DT * ay;
    state.x += DT * halfPx;
    state.y += DT * halfPy;
    const [nextAx, nextAy] = acceleration(state.x, state.y);
    state.px = halfPx + .5 * DT * nextAx;
    state.py = halfPy + .5 * DT * nextAy;
    event = eventFor(state);
    if (event !== "finite") eventTime = step * DT;
    if (step % SAMPLE_EVERY === 0 || event !== "finite" || step === STEPS) {
      const point = sample(step * DT, state);
      samples.push(point);
      energyEnvelope = Math.max(energyEnvelope, Math.abs(point.targetEnergy - initialEnergy));
      momentumDrift = Math.max(momentumDrift, Math.abs(point.angularMomentum - initialMomentum));
    }
  }

  return Object.freeze({
    lane,
    modelSeed: seed,
    event,
    eventTime,
    samples: Object.freeze(samples),
    positionRmseVsTarget: 0,
    targetEnergyEnvelope: energyEnvelope,
    absoluteAngularMomentumDrift: momentumDrift,
  });
}

function withTargetError(trace: LawTrace, target: LawTrace): LawTrace {
  const count = Math.min(trace.samples.length, target.samples.length);
  let squared = 0;
  for (let index = 0; index < count; index += 1) {
    const dx = trace.samples[index].x - target.samples[index].x;
    const dy = trace.samples[index].y - target.samples[index].y;
    squared += dx * dx + dy * dy;
  }
  return Object.freeze({ ...trace, positionRmseVsTarget: Math.sqrt(squared / Math.max(count, 1)) });
}

export function simulateLawDuel(
  structuredModel: PinnH3BrowserModel,
  baselineModel: PinnH3BrowserModel,
  rawLaunch: PinnH3Launch,
): LawDuelResult {
  assertPinnH3BrowserModel(structuredModel);
  assertPinnH3BrowserModel(baselineModel);
  if (structuredModel.model.model_kind !== "structured" || baselineModel.model.model_kind !== "baseline") {
    throw new Error("PINN_H3_DUEL_LANES_REVERSED");
  }
  if (structuredModel.model.model_seed !== baselineModel.model.model_seed) throw new Error("PINN_H3_DUEL_SEED_MISMATCH");
  const launch = validatePinnH3Launch(rawLaunch);
  const initial = initialStateForLaunch(launch);
  const target = integrate("target", null, initial, targetAcceleration);
  const structured = withTargetError(integrate(
    "structured",
    structuredModel.model.model_seed,
    initial,
    (x, y) => learnedAcceleration(structuredModel, x, y),
  ), target);
  const baseline = withTargetError(integrate(
    "baseline",
    baselineModel.model.model_seed,
    initial,
    (x, y) => learnedAcceleration(baselineModel, x, y),
  ), target);
  return Object.freeze({
    schemaVersion: "noether.pinn-h3-browser-preview.v1",
    launch,
    seed: structuredModel.model.model_seed,
    previewPeriods: PREVIEW_PERIODS,
    integrationDt: DT,
    sampleEvery: SAMPLE_EVERY,
    target,
    structured,
    baseline,
    limitation: "Live browser preview at JavaScript Number precision over 3 base periods. The sealed scientific classification used CPU float64, every seed, 24 launches, and 20 periods.",
  });
}
