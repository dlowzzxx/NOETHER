// Hour-zero executable evidence for NOETHER's frozen golden examples.
// Pure Node.js: no product code or third-party dependency is trusted here.

const TWO_PI = 2 * Math.PI;
const IC = Object.freeze({ x: 0.6, y: 0, vx: 0, vy: Math.sqrt(7 / 3) });

const canonicalCompilation = Object.freeze({
  utterance: "I have this eccentric orbit dataset. What if gravity weakens slightly faster than inverse-square?",
  candidates: [
    {
      id: "exponent",
      semanticClass: "radial_exponent_change",
      paraphrase: "Keep the strength scale but make radial falloff slightly steeper.",
    },
    {
      id: "strength",
      semanticClass: "source_strength_change",
      paraphrase: "Keep inverse-square falloff but make the source weaker.",
    },
    {
      id: "environment",
      semanticClass: "environment_dependent_correction",
      paraphrase: "Add a correction that depends on the surrounding environment.",
    },
  ],
  selectedModel: {
    schemaVersion: "noether.central-force.v1",
    kind: "power_law",
    mu: 1,
    epsilon: 0.1,
    referenceLength: 1,
  },
  deterministicTestPlan: {
    referenceId: "kepler-eccentric-a1-e04-v1",
    observables: ["periapsis_advance", "position_rmse"],
    interval: [0, 8 * TWO_PI],
    positionRmseTolerance: 0.05,
  },
});

const semanticRevision = Object.freeze({
  fromClass: "radial_exponent_change",
  trigger: {
    code: "REFERENCE_DISAGREEMENT",
    observedPeriapsisAdvance: 0.3529808168651041,
    allowedAbsoluteAdvance: 0.02,
  },
  userClarification: "Maybe I meant weaker everywhere, not a faster falloff.",
  toClass: "source_strength_change",
  revisedModel: {
    schemaVersion: "noether.central-force.v1",
    kind: "inverse_square",
    mu: 0.8,
  },
});

function validateModel(model) {
  const errors = [];
  if (model?.schemaVersion !== "noether.central-force.v1") errors.push("UNSUPPORTED_SCHEMA");
  if (!Number.isFinite(model?.mu) || model.mu < 0.8 || model.mu > 1.2) errors.push("MU_OUT_OF_RANGE");
  if (model?.kind === "power_law") {
    if (!Number.isFinite(model.epsilon) || Math.abs(model.epsilon) > 0.5) {
      errors.push("EPSILON_OUT_OF_RANGE");
    }
    if (!Number.isFinite(model.referenceLength) || model.referenceLength <= 0) {
      errors.push("DIMENSIONLESS_RATIO_REQUIRED");
    } else if (model.referenceLength > 10) {
      errors.push("REFERENCE_LENGTH_OUT_OF_RANGE");
    }
  } else if (model?.kind !== "inverse_square") {
    errors.push("UNSUPPORTED_FORCE_LAW");
  }
  return errors;
}

function acceleration(model, x, y) {
  const radius = Math.hypot(x, y);
  const epsilon = model.kind === "power_law" ? model.epsilon : 0;
  const r0 = model.kind === "power_law" ? model.referenceLength : 1;
  const scale = -model.mu * (r0 / radius) ** epsilon / radius ** 3;
  return [scale * x, scale * y];
}

function verlet(model, totalTime, dt, sampleEvery = 20) {
  let { x, y, vx, vy } = IC;
  let [ax, ay] = acceleration(model, x, y);
  const samples = [{ x, y }];
  const steps = Math.round(totalTime / dt);
  for (let step = 1; step <= steps; step += 1) {
    vx += 0.5 * dt * ax;
    vy += 0.5 * dt * ay;
    x += dt * vx;
    y += dt * vy;
    [ax, ay] = acceleration(model, x, y);
    vx += 0.5 * dt * ax;
    vy += 0.5 * dt * ay;
    if (step % sampleEvery === 0 || step === steps) samples.push({ x, y });
  }
  return { x, y, samples };
}

function derivative(model, state) {
  const [ax, ay] = acceleration(model, state.x, state.y);
  return { x: state.vx, y: state.vy, vx: ax, vy: ay };
}

function add(state, derivativeValue, scale) {
  return {
    x: state.x + derivativeValue.x * scale,
    y: state.y + derivativeValue.y * scale,
    vx: state.vx + derivativeValue.vx * scale,
    vy: state.vy + derivativeValue.vy * scale,
  };
}

function rk4(model, totalTime, dt, sampleEvery = 20) {
  let state = { ...IC };
  const samples = [{ x: state.x, y: state.y }];
  const steps = Math.round(totalTime / dt);
  for (let step = 1; step <= steps; step += 1) {
    const k1 = derivative(model, state);
    const k2 = derivative(model, add(state, k1, dt / 2));
    const k3 = derivative(model, add(state, k2, dt / 2));
    const k4 = derivative(model, add(state, k3, dt));
    state = {
      x: state.x + (dt / 6) * (k1.x + 2 * k2.x + 2 * k3.x + k4.x),
      y: state.y + (dt / 6) * (k1.y + 2 * k2.y + 2 * k3.y + k4.y),
      vx: state.vx + (dt / 6) * (k1.vx + 2 * k2.vx + 2 * k3.vx + k4.vx),
      vy: state.vy + (dt / 6) * (k1.vy + 2 * k2.vy + 2 * k3.vy + k4.vy),
    };
    if (step % sampleEvery === 0 || step === steps) samples.push({ x: state.x, y: state.y });
  }
  return { ...state, samples };
}

function positionRmse(left, right) {
  if (left.length !== right.length) throw new Error("Sample lengths differ.");
  const meanSquared = left.reduce((sum, point, index) => {
    const dx = point.x - right[index].x;
    const dy = point.y - right[index].y;
    return sum + dx * dx + dy * dy;
  }, 0) / left.length;
  return Math.sqrt(meanSquared);
}

const validErrors = validateModel(canonicalCompilation.selectedModel);
const missingScaleErrors = validateModel({
  schemaVersion: "noether.central-force.v1",
  kind: "power_law",
  mu: 1,
  epsilon: 0.1,
});
const upperScaleErrors = validateModel({
  schemaVersion: "noether.central-force.v1",
  kind: "power_law",
  mu: 1,
  epsilon: 0.1,
  referenceLength: 1000,
});
const muRangeErrors = validateModel({
  schemaVersion: "noether.central-force.v1",
  kind: "inverse_square",
  mu: 0.5,
});
const semanticClasses = new Set(canonicalCompilation.candidates.map((candidate) => candidate.semanticClass));

const reference = { schemaVersion: "noether.central-force.v1", kind: "inverse_square", mu: 1 };
const exponentCandidate = canonicalCompilation.selectedModel;
const strengthCandidate = semanticRevision.revisedModel;
const totalTime = 4 * TWO_PI;
const dt = 0.0005;
const referenceVerlet = verlet(reference, totalTime, dt);
const exponentVerlet = verlet(exponentCandidate, totalTime, dt);
const exponentRk4 = rk4(exponentCandidate, totalTime, dt);
const strengthVerlet = verlet(strengthCandidate, totalTime, dt);

const results = {
  interpretation: {
    candidateCount: canonicalCompilation.candidates.length,
    distinctSemanticClasses: semanticClasses.size,
  },
  validation: { validErrors, missingScaleErrors, upperScaleErrors, muRangeErrors },
  exponentCandidate: {
    solverPositionRmse: positionRmse(exponentVerlet.samples, exponentRk4.samples),
    referencePositionRmse: positionRmse(exponentVerlet.samples, referenceVerlet.samples),
  },
  strengthCandidate: {
    referencePositionRmse: positionRmse(strengthVerlet.samples, referenceVerlet.samples),
  },
  semanticRevision: {
    fromClass: semanticRevision.fromClass,
    toClass: semanticRevision.toClass,
    modelKindChanged: exponentCandidate.kind !== strengthCandidate.kind,
  },
};

console.log(JSON.stringify(results, null, 2));

if (semanticClasses.size < 2) throw new Error("Compiler fixture must expose competing meanings.");
if (validErrors.length !== 0) throw new Error(`Valid model rejected: ${validErrors.join(", ")}`);
if (!missingScaleErrors.includes("DIMENSIONLESS_RATIO_REQUIRED")) {
  throw new Error("Exponent change without reference length must be rejected.");
}
if (!upperScaleErrors.includes("REFERENCE_LENGTH_OUT_OF_RANGE")) {
  throw new Error("Reference length above the frozen upper bound must be rejected.");
}
if (!muRangeErrors.includes("MU_OUT_OF_RANGE")) {
  throw new Error("Source strength outside the certified box must be rejected.");
}
if (results.exponentCandidate.solverPositionRmse > 1e-3) {
  throw new Error("Independent solvers disagree beyond the numerical-credibility threshold.");
}
if (results.exponentCandidate.referencePositionRmse <= 0.05) {
  throw new Error("Exponent candidate should fail the named reference benchmark.");
}
if (!results.semanticRevision.modelKindChanged) {
  throw new Error("Golden revision must change semantic class, not merely tune epsilon.");
}
if (results.strengthCandidate.referencePositionRmse <= 0.05) {
  throw new Error("Semantic revision is a new hypothesis, not an automatic evidence pass.");
}
