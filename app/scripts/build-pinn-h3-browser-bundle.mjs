import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const appRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const artifactRoot = join(appRoot, "training", "pinn-h3", "artifacts", "pinn-h3.v1");
const publicRoot = join(appRoot, "public", "data", "pinn-h3");
const seeds = [17, 29, 43];
const kinds = ["structured", "baseline"];
const checkpointLabels = ["step-0000", "step-0250", "step-1000", "step-2000", "step-4000", "best"];

function sha256(bytes) {
  return createHash("sha256").update(bytes).digest("hex");
}

async function copyBound(relativeSource, relativeOutput) {
  const bytes = await readFile(join(artifactRoot, relativeSource));
  const output = join(publicRoot, relativeOutput);
  await mkdir(dirname(output), { recursive: true });
  await writeFile(output, bytes);
  return {
    runtime_path: `data/pinn-h3/${relativeOutput.replaceAll("\\", "/")}`,
    source_path: relativeSource.replaceAll("\\", "/"),
    byte_length: bytes.byteLength,
    sha256: sha256(bytes),
  };
}

const evaluationManifest = JSON.parse(
  await readFile(join(artifactRoot, "evaluation", "evaluation-manifest.json"), "utf8"),
);
const exportManifest = JSON.parse(
  await readFile(join(artifactRoot, "exports", "export-manifest.json"), "utf8"),
);

if (evaluationManifest.classification !== "STRUCTURED_ADVANTAGE") {
  throw new Error(`Unexpected sealed classification: ${evaluationManifest.classification}`);
}
if (exportManifest.evaluation_manifest_sha256 !== evaluationManifest.manifest_sha256) {
  throw new Error("Export manifest is not bound to the sealed evaluation manifest.");
}

const records = [];
for (const kind of kinds) {
  for (const seed of seeds) {
    const paddedSeed = String(seed).padStart(4, "0");
    for (const checkpointLabel of checkpointLabels) {
      records.push(await copyBound(
        join("exports", kind, `seed-${paddedSeed}`, `${checkpointLabel}.json`),
        join("models", `${kind}-seed-${seed}.${checkpointLabel}.json`),
      ));
    }
  }
}
records.push(await copyBound(
  join("evaluation", "raw-results.json"),
  join("evidence", "raw-results.v1.json"),
));

const manifest = {
  schema_version: "noether.pinn-h3-browser-bundle.v1",
  classification: evaluationManifest.classification,
  preregistration_sha256: evaluationManifest.preregistration_sha256,
  source_manifest_sha256: evaluationManifest.source_manifest_sha256,
  dataset_manifest_sha256: evaluationManifest.dataset_manifest_sha256,
  evaluation_manifest_sha256: evaluationManifest.manifest_sha256,
  export_manifest_sha256: exportManifest.manifest_sha256,
  runtime_inference: "browser JavaScript Number dense/tanh evaluation; interactive previews do not replace the sealed CPU float64 classification",
  records,
  manifest_sha256: "",
};
manifest.manifest_sha256 = sha256(Buffer.from(JSON.stringify(manifest)));
await mkdir(publicRoot, { recursive: true });
await writeFile(join(publicRoot, "manifest.v1.json"), `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`PINN-H-3 browser bundle: ${records.length} files; manifest=${manifest.manifest_sha256}`);
