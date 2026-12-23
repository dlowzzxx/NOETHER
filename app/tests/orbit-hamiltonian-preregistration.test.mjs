import assert from "node:assert/strict";
import test from "node:test";

import { verifyPinnH3Preregistration } from "../scripts/verify-pinn-h3-preregistration.mjs";
import { verifyPinnH3SealedRun } from "../scripts/verify-pinn-h3-sealed-run.mjs";

test("the original pre-outcome guard still refuses a tree containing results", () => {
  assert.throws(() => verifyPinnH3Preregistration(), { name: "AssertionError" });
});

test("PINN-H-3 sealed outcomes, manifests, every seed, and public bundle remain bound", () => {
  const report = verifyPinnH3SealedRun();
  assert.ok(report.checkCount >= 6);
  assert.equal(report.classification, "STRUCTURED_ADVANTAGE");
  assert.equal(report.browserManifestSha256, "909525a26c0e86291244a6c8efb459711942979f5e780822b640e4068cd222b3");
});
