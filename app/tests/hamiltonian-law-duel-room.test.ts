import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const manifestUrl = new URL("../public/data/pinn-h3/manifest.v1.json", import.meta.url);

test("the browser bundle ships every real checkpoint export and one complete raw result record", async () => {
  const manifest = JSON.parse(await readFile(manifestUrl, "utf8")) as {
    schema_version: string;
    classification: string;
    records: readonly { runtime_path: string; sha256: string }[];
  };
  assert.equal(manifest.schema_version, "noether.pinn-h3-browser-bundle.v1");
  assert.equal(manifest.classification, "STRUCTURED_ADVANTAGE");
  assert.equal(manifest.records.length, 37);
  assert.equal(manifest.records.filter((record) => record.runtime_path.includes("/models/")).length, 36);
  assert.equal(manifest.records.filter((record) => record.runtime_path.endsWith(".best.json")).length, 6);
  assert.equal(manifest.records.filter((record) => record.runtime_path.includes("raw-results")).length, 1);
  assert.ok(manifest.records.every((record) => /^[a-f0-9]{64}$/u.test(record.sha256)));
});

