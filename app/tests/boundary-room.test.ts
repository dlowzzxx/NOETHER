import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import {
  BOUNDARY_CODEBOOK_ID,
  BOUNDARY_CONCEPT_IDS,
  BOUNDARY_RELATIONS,
  decodeSharedBoundary,
  measureRawBoundary,
} from "../lib/boundary/encoder.ts";

test("raw boundary reconstruction counts only labels and relations that crossed", () => {
  const result = measureRawBoundary(["bottle", "outside", "inside", "sealed", "wall"]);
  assert.equal(result.labelsAvailable, 5);
  assert.equal(result.labelsUnavailable, 3);
  assert.ok(result.relationsRecoverable > 0);
  assert.ok(result.relationsRecoverable < result.relationsTotal);
  assert.equal(result.relationsTotal, BOUNDARY_RELATIONS.length);
});

test("raw encoder rejects capacity changes, duplicates, and invented labels", () => {
  assert.throws(() => measureRawBoundary(["bottle"]), /exactly five/);
  assert.throws(
    () => measureRawBoundary(["bottle", "bottle", "inside", "sealed", "wall"]),
    /unique/,
  );
  assert.throws(
    () => measureRawBoundary(["bottle", "outside", "inside", "sealed", "invented"]),
    /Unknown/,
  );
});

test("shared dictionary discloses where exact reconstruction stores its complexity", () => {
  const result = decodeSharedBoundary(BOUNDARY_CODEBOOK_ID);
  assert.equal(result.labelsAvailable, BOUNDARY_CONCEPT_IDS.length);
  assert.equal(result.labelsUnavailable, 0);
  assert.equal(result.relationsRecoverable, result.relationsTotal);
  assert.match(result.disclosure, /codebook contains the full graph/i);
  assert.throws(() => decodeSharedBoundary("mystery-code"), /Unknown/);
});

test("THE BOUNDARY keeps every honesty label and a learner-authored ending", () => {
  const source = readFileSync(new URL("../app/cosmos/boundary-lab.tsx", import.meta.url), "utf8");
  const page = readFileSync(new URL("../app/cosmos/page.tsx", import.meta.url), "utf8");
  assert.match(page, /<BoundaryLab/);
  assert.match(source, /YOU ARE THE ENCODER/);
  assert.match(source, /not a proven model of our universe/i);
  assert.match(source, /different kinds of dimension/i);
  assert.match(source, /AI ANALOGY · NOT MECHANISM/);
  assert.match(source, /VISUAL: PHYSICS-INSPIRED ANALOGY · NOT A CLAIM ABOUT MODEL INTERNALS/);
  assert.match(source, /dictionaryDiff\.disclosure/);
  assert.match(source, /CODEBOOK \{BOUNDARY_CODEBOOK_ID\}/);
  assert.match(source, /Fewer dimensions do not force loss/);
  assert.match(source, /data-motion-animates="true"/);
  assert.match(source, /data-primary-action/);
  assert.match(source, /data-free-play/);
  const finiteDurations = [...source.matchAll(/durationMs: ([\d_]+)/g)].map((match) => Number(match[1]!.replaceAll("_", "")));
  assert.equal(finiteDurations.length, 5);
  assert.ok(finiteDurations.every((duration) => duration >= 10_500));
});
