export const BOUNDARY_HYPOTHESIS =
  "Hallucination can emerge when a rich, multidimensional representation is forced through a narrow 1-D keyhole and missing structure is confidently reconstructed.";

export const BOUNDARY_CLAIM_AUDIT = [
  {
    id: "representation-geometry",
    label: "SURVIVES",
    title: "High-dimensional representations",
    detail: "Transformer hidden states are high-dimensional vectors, and researchers can analyze their geometry.",
  },
  {
    id: "relu-folds",
    label: "SURVIVES · BOUNDED",
    title: "Piecewise-linear folds",
    detail: "ReLU networks form piecewise-linear regions. That does not make an entire modern transformer CPWL.",
  },
  {
    id: "thought-geodesic",
    label: "ANALOGY · NOT MECHANISM",
    title: "A geodesic through thought",
    detail: "Geometry can describe measured representation trajectories; the model is not known to solve an Einstein-style shortest path through human thought.",
  },
  {
    id: "physics-inevitability",
    label: "NOT ESTABLISHED",
    title: "Physics forces hallucination",
    detail: "Uncertainty is unavoidable. Confident invention is not: abstention, evidence, and verification can change the outcome.",
  },
] as const;

export const BOUNDARY_REFINED_CLAIM =
  "The danger is not compression alone. It is under-specified compression followed by confident reconstruction without a check.";
