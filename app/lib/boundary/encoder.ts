export const BOUNDARY_CODEBOOK_ID = "BTL-ΔP-2500";

export const BOUNDARY_CONCEPT_IDS = [
  "bottle",
  "altitude",
  "outside",
  "inside",
  "sealed",
  "temperature",
  "wall",
  "descent",
] as const;

export const BOUNDARY_RELATIONS = [
  ["bottle", "wall"],
  ["bottle", "sealed"],
  ["altitude", "descent"],
  ["altitude", "outside"],
  ["outside", "inside"],
  ["outside", "wall"],
  ["inside", "temperature"],
  ["inside", "wall"],
  ["sealed", "inside"],
  ["temperature", "inside"],
  ["descent", "outside"],
  ["descent", "bottle"],
] as const;

type BoundaryConceptId = typeof BOUNDARY_CONCEPT_IDS[number];

function validateSelection(selectedIds: readonly string[]): asserts selectedIds is readonly BoundaryConceptId[] {
  if (selectedIds.length !== 5) throw new Error("The raw classroom encoder requires exactly five labels.");
  if (new Set(selectedIds).size !== selectedIds.length) throw new Error("Boundary labels must be unique.");
  const known = new Set<string>(BOUNDARY_CONCEPT_IDS);
  if (selectedIds.some((id) => !known.has(id))) throw new Error("Unknown boundary label.");
}

export function measureRawBoundary(selectedIds: readonly string[]) {
  validateSelection(selectedIds);
  const selected = new Set<BoundaryConceptId>(selectedIds);
  const recoverableRelations = BOUNDARY_RELATIONS.filter(([from, to]) => selected.has(from) && selected.has(to));
  return {
    labelsAvailable: selected.size,
    labelsUnavailable: BOUNDARY_CONCEPT_IDS.length - selected.size,
    relationsRecoverable: recoverableRelations.length,
    relationsTotal: BOUNDARY_RELATIONS.length,
  } as const;
}

export function decodeSharedBoundary(codebookId: string) {
  if (codebookId !== BOUNDARY_CODEBOOK_ID) throw new Error("Unknown shared boundary dictionary.");
  return {
    labelsAvailable: BOUNDARY_CONCEPT_IDS.length,
    labelsUnavailable: 0,
    relationsRecoverable: BOUNDARY_RELATIONS.length,
    relationsTotal: BOUNDARY_RELATIONS.length,
    disclosure: "The checked codebook contains the full graph definition; the short index is not free information.",
  } as const;
}
