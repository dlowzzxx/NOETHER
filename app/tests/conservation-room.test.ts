import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const labUrl = new URL("../app/conservation/conservation-lab.tsx", import.meta.url);
const figureUrl = new URL("../app/conservation/conservation-figure.tsx", import.meta.url);
const cssUrl = new URL("../app/conservation/conservation.module.css", import.meta.url);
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

test("Conservation autopsy commits a diagnosis before revealing separated evidence", async () => {
  const room = await readFile(labUrl, "utf8");

  assert.match(room, /useState<Phase>\(0\)/);
  assert.match(room, /MuseumHeader/);
  assert.match(room, /<Director/);
  assert.match(room, /<RoomExit/);
  assert.match(room, /MODEL[\s\S]*REFERENCE[\s\S]*DOMAIN[\s\S]*MORE THAN ONE/);
  assert.match(room, /Commit a reason before reveal/);
  assert.match(room, /!culprit \|\| !predictionReason\.trim\(\)/);
  assert.match(room, /LOCK SUSPICION \/ REVEAL TRACE/);

  const sealedStart = room.indexOf("{phase === 0 && (");
  const firstReveal = room.indexOf("{phase === 1 && (");
  assert.ok(sealedStart >= 0 && firstReveal > sealedStart, "the sealed initial phase must precede reveal");
  const sealedMarkup = room.slice(sealedStart, firstReveal);
  assert.match(sealedMarkup, /SEALED/);
  assert.doesNotMatch(sealedMarkup, /\.metrics|legacyAudit|\.toFixed\(|POSITION ERROR|ENERGY DRIFT|QUARANTINED/);
  assert.ok(
    sealedMarkup.indexOf("data-mobile-prediction") < sealedMarkup.indexOf("actorRail")
      && sealedMarkup.indexOf("data-mobile-prediction") < sealedMarkup.indexOf("sealedPipeline"),
    "mobile prediction must precede author and sealed-evidence previews in reading order",
  );

  assert.match(room, /FINAL EXPORTED PINN TRACE/);
  assert.match(room, /EXACT \/ REGENERATED REFERENCE/);
  assert.match(room, /DIAGNOSTIC RECONSTRUCTION/);
  assert.match(room, /Not measured/);
  assert.match(room, /MAX ENERGY DRIFT/);
  assert.match(room, /MAX ANGULAR-MOMENTUM DRIFT/);
  assert.match(room, /PHYSICAL DOMAIN/);
  assert.match(room, /MODEL FAILURE \/ QUARANTINED/);
  assert.match(room, /Low physics loss can tell me/);
  assert.match(room, /Structure preservation can tell me/);
  assert.match(room, /A tested domain can tell me/);
  assert.match(room, /A trustworthy benchmark requires/);
  assert.match(room, /SCOPED RESULT \/ NO MASTERY CLAIM/);
  assert.match(room, /Now make a decision in a fixed model whose consequences you can inspect\./);
  assert.match(room, /nextHref="\/mission\?tour=1"/);

  assert.doesNotMatch(room, /fetch\(|XMLHttpRequest|WebSocket|https?:\/\//);
  assert.doesNotMatch(room, /train(?:ing)?\s*\(|WebGL|GPUDevice|mastery achieved/i);
});

test("Conservation figures expose magnification, source semantics, and domain scale", async () => {
  const figure = await readFile(figureUrl, "utf8");

  assert.match(figure, /<svg[^>]+role="img"/);
  assert.match(figure, /<title id="export-title">/);
  assert.match(figure, /<desc id="export-description">/);
  assert.match(figure, /ERROR_VECTOR_GAIN = 350/);
  assert.match(figure, /DISPLAY MAGNIFICATION ONLY/);
  assert.match(figure, /MEASURED EXPORT/);
  assert.match(figure, /ANALYTIC REFERENCE/);
  assert.match(figure, /LEGACY ENDPOINT OVERVIEW \/ TRUE SCALE/);
  assert.match(figure, /PHYSICAL-DOMAIN CHECK/);
  assert.match(figure, /EARTH INTERIOR/);
  assert.match(figure, /MODEL FAILURE \/ QUARANTINED/);
  assert.doesNotMatch(figure, /radialGradient|linearGradient|feGaussianBlur|<filter/);
});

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

test("Conservation room has responsive reflow and reduced-motion handling", async () => {
  const css = await readFile(cssUrl, "utf8");

  assert.match(css, /prefers-reduced-motion:\s*reduce/);
  assert.match(css, /max-width:\s*720px/);
  assert.match(css, /max-width:\s*460px/);
  assert.match(css, /overflow-y:\s*auto/);
  assert.match(css, /\.mobilePrediction \{ display: none; \}/);
  assert.match(css, /\.shell\[data-phase="0"\] \.actionDock \{ display: none; \}/);
  assert.match(css, /\.mobilePrediction \.culpritChoices \{ grid-template-columns: repeat\(2,/);
  assert.doesNotMatch(css, /(?:linear|radial|conic|repeating-linear|repeating-radial)-gradient\s*\(/i);
  assert.doesNotMatch(css, /box-shadow|text-shadow|backdrop-filter|filter\s*:/i);
});
