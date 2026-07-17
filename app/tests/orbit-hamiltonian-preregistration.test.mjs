import assert from "node:assert/strict";
import test from "node:test";

import { verifyPinnH3Preregistration } from "../scripts/verify-pinn-h3-preregistration.mjs";

test("PINN-H-3 protocol is frozen, internally consistent, and contains no outcomes", () => {
  const report = verifyPinnH3Preregistration();
  assert.ok(report.checkCount >= 16);
  assert.match(report.preregistrationSha256, /^[a-f0-9]{64}$/);
  assert.equal(report.resultArtifactsPresent, false);
});
