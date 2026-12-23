import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

import {
  NASA_ARTEMIS_II_SOURCE,
  createCompactNasaReference,
  createNasaReferenceManifest,
  parseCcsdsOem,
  serializeManifest,
  serializeReference,
} from "./nasa-reference.ts";

function sha256(bytes: Uint8Array | string): string {
  return createHash("sha256").update(bytes).digest("hex").toUpperCase();
}

function requireExpectedHash(label: string, actual: string, expected: string): void {
  if (actual !== expected) {
    throw new Error(`${label}_SHA256_MISMATCH:expected=${expected}:actual=${actual}`);
  }
}

export async function buildNasaReference(
  outerArchivePath: string,
  selectedOemPath: string,
  outputDirectory: string,
): Promise<{ readonly referenceSha256: string; readonly sampleCount: number }> {
  const [outerArchiveBytes, selectedOemBytes] = await Promise.all([
    readFile(outerArchivePath),
    readFile(selectedOemPath),
  ]);
  requireExpectedHash(
    "OUTER_ARCHIVE",
    sha256(outerArchiveBytes),
    NASA_ARTEMIS_II_SOURCE.outerArchiveSha256,
  );
  requireExpectedHash(
    "SELECTED_OEM",
    sha256(selectedOemBytes),
    NASA_ARTEMIS_II_SOURCE.selectedOemSha256,
  );

  const parsed = parseCcsdsOem(selectedOemBytes.toString("utf8"));
  const reference = createCompactNasaReference(parsed);
  const referenceText = serializeReference(reference);
  const referenceSha256 = sha256(referenceText);
  const manifest = createNasaReferenceManifest(reference, referenceSha256);

  const absoluteOutputDirectory = resolve(outputDirectory);
  await mkdir(absoluteOutputDirectory, { recursive: true });
  await Promise.all([
    writeFile(
      resolve(absoluteOutputDirectory, "artemis-ii-eme2000.v1.json"),
      referenceText,
      "utf8",
    ),
    writeFile(
      resolve(absoluteOutputDirectory, "manifest.json"),
      serializeManifest(manifest),
      "utf8",
    ),
  ]);
  return { referenceSha256, sampleCount: reference.samples.length };
}

async function main(): Promise<void> {
  const [, , outerArchivePath, selectedOemPath, outputDirectory] = process.argv;
  if (!outerArchivePath || !selectedOemPath || !outputDirectory) {
    throw new Error(
      "USAGE: node --experimental-strip-types lib/mission/build-reference.ts <outer-archive.zip> <selected-oem.asc> <output-directory>",
    );
  }
  const result = await buildNasaReference(outerArchivePath, selectedOemPath, outputDirectory);
  process.stdout.write(
    `Generated ${result.sampleCount} pinned Artemis II reference samples (${result.referenceSha256}).\n`,
  );
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url))) {
  await main();
}
