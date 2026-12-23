import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const fixedEvidenceUrl = new URL(
  "../public/data/pinn/evidence/fixed-high-e-analytic.v1.json",
  import.meta.url,
);
const legacyEvidenceUrl = new URL(
  "../public/data/pinn/evidence/quarantined-legacy-ood-e087-a24m.v1.json",
  import.meta.url,
);
const reconstructionUrl = new URL(
  "../public/data/pinn/evidence/legacy-diagnostic-reconstructions.v1.json",
  import.meta.url,
);

interface EvidenceFixture {
  status: string;
  scenario?: { physicalDomain: string };
  metrics?: {
    meanPositionErrorKm: number;
    maxPositionErrorKm: number;
    maxEnergyDriftPct: number;
    maxAngularMomentumDriftPct: number;
  } | null;
  sources: readonly unknown[];
  quarantine?: {
    endpointAudit: {
      correctedModelVsAnalyticKm: number;
      coarseReferenceVsAnalyticKm: number;
      legacyBrowserModelVsCoarseReferenceKm: number;
    };
  };
}

test("Conservation room reads the frozen audit values without laundering provenance", async () => {
  const [fixed, legacy, reconstruction] = await Promise.all(
    [fixedEvidenceUrl, legacyEvidenceUrl, reconstructionUrl].map(async (url) =>
      JSON.parse(await readFile(url, "utf8")) as EvidenceFixture,
    ),
  );

  assert.equal(fixed.status, "canonical");
  assert.equal(fixed.scenario?.physicalDomain, "exterior_orbit");
  assert.equal(fixed.metrics?.meanPositionErrorKm, 7.07627);
  assert.equal(fixed.metrics?.maxPositionErrorKm, 18.159267);
  assert.equal(fixed.metrics?.maxEnergyDriftPct, 0.683449);
  assert.equal(fixed.metrics?.maxAngularMomentumDriftPct, 0.121207);

  assert.equal(legacy.status, "quarantined");
  assert.equal(legacy.scenario?.physicalDomain, "crosses_earth");
  assert.equal(legacy.quarantine?.endpointAudit.correctedModelVsAnalyticKm, 1.012489);
  assert.equal(legacy.quarantine?.endpointAudit.coarseReferenceVsAnalyticKm, 1463.753015);
  assert.equal(legacy.quarantine?.endpointAudit.legacyBrowserModelVsCoarseReferenceKm, 1462.737443);

  assert.equal(reconstruction.status, "provenance_only");
  assert.equal(reconstruction.sources.length, 4);
  assert.equal(reconstruction.metrics, null);
});

