export const NASA_ARTEMIS_II_SOURCE = Object.freeze({
  landingPage: "https://www.nasa.gov/missions/artemis/artemis-2/track-nasas-artemis-ii-mission-in-real-time/",
  archiveUrl: "https://www.nasa.gov/wp-content/uploads/2026/03/all-artemis-ii-oem-files.zip",
  outerArchiveFilename: "all-artemis-ii-oem-files.zip",
  outerArchiveSha256: "93DA0CBEBEA35A40D233CFB48F24ABBF096C0E5C3DDA4FD07B36293E964497F1",
  nestedArchiveFilename: "Artemis_II_OEM_2026_04_10_Post-ICPS-Sep-to-EI.zip",
  selectedOemFilename: "Artemis_II_OEM_2026_04_10_Post-ICPS-Sep-to-EI.asc",
  selectedOemSha256: "9DEF718E2AEFE3205E0FF4E2546DB0E06763C07A8FCCCAD8DC01929B9D9C5859",
  ccsdsOemVersion: "2.0",
  originator: "NASA/JSC/FOD/FDO",
  objectName: "EM2",
  centerName: "EARTH",
  referenceFrame: "EME2000",
  timeSystem: "UTC",
  positionUnit: "km",
  velocityUnit: "km/s",
  startTime: "2026-04-02T01:57:37.084Z",
  stopTime: "2026-04-10T23:53:16.723Z",
  retrievedOn: "2026-07-15",
});

export const NASA_REFERENCE_STRIDE = 16;

export interface OemMetadata {
  readonly ccsdsOemVersion: string;
  readonly creationDate: string;
  readonly originator: string;
  readonly objectName: string;
  readonly objectId: string;
  readonly centerName: string;
  readonly referenceFrame: string;
  readonly timeSystem: string;
  readonly startTime: string;
  readonly stopTime: string;
}

export interface OemStateVector {
  readonly sourceIndex: number;
  readonly timestamp: string;
  readonly elapsedSeconds: number;
  readonly xKm: number;
  readonly yKm: number;
  readonly zKm: number;
  readonly vxKmS: number;
  readonly vyKmS: number;
  readonly vzKmS: number;
}

export interface ParsedOem {
  readonly metadata: OemMetadata;
  readonly states: readonly OemStateVector[];
}

export type CompactReferenceSample = readonly [
  sourceIndex: number,
  elapsedSeconds: number,
  xKm: number,
  yKm: number,
  zKm: number,
  vxKmS: number,
  vyKmS: number,
  vzKmS: number,
];

export interface CompactNasaReference {
  readonly schemaVersion: "noether.artemis-ii.reference.v1";
  readonly objectName: string;
  readonly centerName: string;
  readonly referenceFrame: string;
  readonly timeSystem: string;
  readonly positionUnit: "km";
  readonly velocityUnit: "km/s";
  readonly startTime: string;
  readonly stopTime: string;
  readonly sourceRecordCount: number;
  readonly sampleSelection: {
    readonly method: "source-stride-plus-extrema";
    readonly stride: number;
    readonly retainedExtrema: readonly ["maximum-earth-center-range", "maximum-speed"];
    readonly interpolation: "none";
  };
  readonly columns: readonly [
    "sourceIndex",
    "elapsedSeconds",
    "xKm",
    "yKm",
    "zKm",
    "vxKmS",
    "vyKmS",
    "vzKmS",
  ];
  readonly samples: readonly CompactReferenceSample[];
}

export interface NasaReferenceManifest {
  readonly schemaVersion: "noether.artemis-ii.manifest.v1";
  readonly runtimePath: "/data/artemis-ii/artemis-ii-eme2000.v1.json";
  readonly classification: "flight-derived-reference";
  readonly source: {
    readonly landingPage: string;
    readonly archiveUrl: string;
    readonly retrievedOn: string;
    readonly outerArchive: {
      readonly filename: string;
      readonly sha256: string;
    };
    readonly nestedArchiveFilename: string;
    readonly selectedOem: {
      readonly filename: string;
      readonly sha256: string;
    };
  };
  readonly format: {
    readonly standard: "CCSDS OEM 2.0";
    readonly originator: "NASA/JSC/FOD/FDO";
    readonly objectName: "EM2";
    readonly centerName: "EARTH";
    readonly referenceFrame: "EME2000";
    readonly timeSystem: "UTC";
    readonly positionUnit: "km";
    readonly velocityUnit: "km/s";
    readonly span: {
      readonly start: string;
      readonly stop: string;
    };
  };
  readonly transformation: {
    readonly tool: string;
    readonly method: string;
    readonly sourceRecordCount: number;
    readonly derivedRecordCount: number;
    readonly derivedSha256: string;
  };
  readonly attribution: string;
  readonly noEndorsement: string;
  readonly limitations: readonly string[];
}

const REQUIRED_META_KEYS = [
  "CREATION_DATE",
  "ORIGINATOR",
  "OBJECT_NAME",
  "OBJECT_ID",
  "CENTER_NAME",
  "REF_FRAME",
  "TIME_SYSTEM",
  "START_TIME",
  "STOP_TIME",
] as const;

function asUtcIso(value: string): string {
  const explicitUtc = value.endsWith("Z") ? value : `${value}Z`;
  const milliseconds = Date.parse(explicitUtc);
  if (!Number.isFinite(milliseconds)) {
    throw new Error(`INVALID_OEM_TIMESTAMP:${value}`);
  }
  return new Date(milliseconds).toISOString();
}

function assertExactMetadata(metadata: OemMetadata): void {
  const expected = NASA_ARTEMIS_II_SOURCE;
  const checks: ReadonlyArray<readonly [string, string, string]> = [
    ["CCSDS_OEM_VERS", metadata.ccsdsOemVersion, expected.ccsdsOemVersion],
    ["ORIGINATOR", metadata.originator, expected.originator],
    ["OBJECT_NAME", metadata.objectName, expected.objectName],
    ["CENTER_NAME", metadata.centerName, expected.centerName],
    ["REF_FRAME", metadata.referenceFrame, expected.referenceFrame],
    ["TIME_SYSTEM", metadata.timeSystem, expected.timeSystem],
    ["START_TIME", metadata.startTime, expected.startTime],
    ["STOP_TIME", metadata.stopTime, expected.stopTime],
  ];
  for (const [key, actual, required] of checks) {
    if (actual !== required) {
      throw new Error(`UNEXPECTED_OEM_METADATA:${key}:${actual}`);
    }
  }
}

export function parseCcsdsOem(sourceText: string): ParsedOem {
  const lines = sourceText.replace(/^\uFEFF/, "").split(/\r?\n/u);
  const keyValues = new Map<string, string>();
  const stateRows: Array<{
    readonly timestamp: string;
    readonly values: readonly number[];
  }> = [];

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line === "COMMENT" || line === "META_START" || line === "META_STOP") {
      continue;
    }
    const keyValueMatch = line.match(/^([A-Z0-9_]+)\s*=\s*(.+)$/u);
    if (keyValueMatch) {
      keyValues.set(keyValueMatch[1], keyValueMatch[2].trim());
      continue;
    }
    const fields = line.split(/\s+/u);
    if (fields.length !== 7 || !/^\d{4}-\d{2}-\d{2}T/u.test(fields[0])) {
      throw new Error(`UNRECOGNIZED_OEM_LINE:${line}`);
    }
    const values = fields.slice(1).map(Number);
    if (values.some((value) => !Number.isFinite(value))) {
      throw new Error(`NON_FINITE_OEM_STATE:${fields[0]}`);
    }
    stateRows.push({ timestamp: asUtcIso(fields[0]), values });
  }

  for (const key of ["CCSDS_OEM_VERS", ...REQUIRED_META_KEYS]) {
    if (!keyValues.has(key)) {
      throw new Error(`MISSING_OEM_METADATA:${key}`);
    }
  }
  if (stateRows.length === 0) {
    throw new Error("OEM_HAS_NO_STATE_VECTORS");
  }

  const metadata: OemMetadata = {
    ccsdsOemVersion: keyValues.get("CCSDS_OEM_VERS") as string,
    creationDate: asUtcIso(keyValues.get("CREATION_DATE") as string),
    originator: keyValues.get("ORIGINATOR") as string,
    objectName: keyValues.get("OBJECT_NAME") as string,
    objectId: keyValues.get("OBJECT_ID") as string,
    centerName: keyValues.get("CENTER_NAME") as string,
    referenceFrame: keyValues.get("REF_FRAME") as string,
    timeSystem: keyValues.get("TIME_SYSTEM") as string,
    startTime: asUtcIso(keyValues.get("START_TIME") as string),
    stopTime: asUtcIso(keyValues.get("STOP_TIME") as string),
  };
  assertExactMetadata(metadata);

  const startMilliseconds = Date.parse(metadata.startTime);
  const states: OemStateVector[] = stateRows.map((row, sourceIndex) => {
    const [xKm, yKm, zKm, vxKmS, vyKmS, vzKmS] = row.values;
    return {
      sourceIndex,
      timestamp: row.timestamp,
      elapsedSeconds: (Date.parse(row.timestamp) - startMilliseconds) / 1_000,
      xKm,
      yKm,
      zKm,
      vxKmS,
      vyKmS,
      vzKmS,
    };
  });
  if (states[0].timestamp !== metadata.startTime) {
    throw new Error("OEM_FIRST_STATE_DOES_NOT_MATCH_START_TIME");
  }
  if (states.at(-1)?.timestamp !== metadata.stopTime) {
    throw new Error("OEM_LAST_STATE_DOES_NOT_MATCH_STOP_TIME");
  }
  for (let index = 1; index < states.length; index += 1) {
    if (states[index].elapsedSeconds <= states[index - 1].elapsedSeconds) {
      throw new Error(`OEM_TIME_NOT_STRICTLY_INCREASING:${index}`);
    }
  }

  return { metadata, states };
}

function earthRangeKm(state: OemStateVector): number {
  return Math.hypot(state.xKm, state.yKm, state.zKm);
}

function speedKmS(state: OemStateVector): number {
  return Math.hypot(state.vxKmS, state.vyKmS, state.vzKmS);
}

function maxIndexBy(
  states: readonly OemStateVector[],
  measure: (state: OemStateVector) => number,
): number {
  let bestIndex = 0;
  let bestValue = measure(states[0]);
  for (let index = 1; index < states.length; index += 1) {
    const value = measure(states[index]);
    if (value > bestValue) {
      bestIndex = index;
      bestValue = value;
    }
  }
  return bestIndex;
}

export function createCompactNasaReference(
  parsed: ParsedOem,
  stride = NASA_REFERENCE_STRIDE,
): CompactNasaReference {
  if (!Number.isSafeInteger(stride) || stride < 2) {
    throw new RangeError("REFERENCE_STRIDE_MUST_BE_AN_INTEGER_AT_LEAST_TWO");
  }
  const selectedIndices = new Set<number>();
  for (let index = 0; index < parsed.states.length; index += stride) {
    selectedIndices.add(index);
  }
  selectedIndices.add(parsed.states.length - 1);
  selectedIndices.add(maxIndexBy(parsed.states, earthRangeKm));
  selectedIndices.add(maxIndexBy(parsed.states, speedKmS));

  const samples = [...selectedIndices]
    .sort((a, b) => a - b)
    .map((index): CompactReferenceSample => {
      const state = parsed.states[index];
      return [
        state.sourceIndex,
        state.elapsedSeconds,
        state.xKm,
        state.yKm,
        state.zKm,
        state.vxKmS,
        state.vyKmS,
        state.vzKmS,
      ];
    });

  return {
    schemaVersion: "noether.artemis-ii.reference.v1",
    objectName: parsed.metadata.objectName,
    centerName: parsed.metadata.centerName,
    referenceFrame: parsed.metadata.referenceFrame,
    timeSystem: parsed.metadata.timeSystem,
    positionUnit: "km",
    velocityUnit: "km/s",
    startTime: parsed.metadata.startTime,
    stopTime: parsed.metadata.stopTime,
    sourceRecordCount: parsed.states.length,
    sampleSelection: {
      method: "source-stride-plus-extrema",
      stride,
      retainedExtrema: ["maximum-earth-center-range", "maximum-speed"],
      interpolation: "none",
    },
    columns: [
      "sourceIndex",
      "elapsedSeconds",
      "xKm",
      "yKm",
      "zKm",
      "vxKmS",
      "vyKmS",
      "vzKmS",
    ],
    samples,
  };
}

export function serializeReference(reference: CompactNasaReference): string {
  return `${JSON.stringify(reference)}\n`;
}

export function createNasaReferenceManifest(
  reference: CompactNasaReference,
  derivedSha256: string,
): NasaReferenceManifest {
  if (!/^[A-F0-9]{64}$/u.test(derivedSha256)) {
    throw new Error("DERIVED_SHA256_MUST_BE_UPPERCASE_HEX");
  }
  const source = NASA_ARTEMIS_II_SOURCE;
  return {
    schemaVersion: "noether.artemis-ii.manifest.v1",
    runtimePath: "/data/artemis-ii/artemis-ii-eme2000.v1.json",
    classification: "flight-derived-reference",
    source: {
      landingPage: source.landingPage,
      archiveUrl: source.archiveUrl,
      retrievedOn: source.retrievedOn,
      outerArchive: {
        filename: source.outerArchiveFilename,
        sha256: source.outerArchiveSha256,
      },
      nestedArchiveFilename: source.nestedArchiveFilename,
      selectedOem: {
        filename: source.selectedOemFilename,
        sha256: source.selectedOemSha256,
      },
    },
    format: {
      standard: "CCSDS OEM 2.0",
      originator: "NASA/JSC/FOD/FDO",
      objectName: "EM2",
      centerName: "EARTH",
      referenceFrame: "EME2000",
      timeSystem: "UTC",
      positionUnit: "km",
      velocityUnit: "km/s",
      span: { start: source.startTime, stop: source.stopTime },
    },
    transformation: {
      tool: "node --experimental-strip-types lib/mission/build-reference.ts <outer-archive.zip> <selected-oem.asc> <output-directory>",
      method: `Parsed the selected CCSDS OEM without interpolation; retained every ${NASA_REFERENCE_STRIDE}th source record plus the final, maximum Earth-center-range, and maximum-speed records; converted timestamps to elapsed UTC seconds; preserved km and km/s values.`,
      sourceRecordCount: reference.sourceRecordCount,
      derivedRecordCount: reference.samples.length,
      derivedSha256,
    },
    attribution: "Artemis II flight-derived reference ephemeris: NASA/JSC/FOD/FDO, published by NASA.",
    noEndorsement: "NASA does not endorse NOETHER. This educational comparison is not NASA flight software, telemetry, certification, or approval.",
    limitations: [
      "The selected file is a flight-derived planning/reference ephemeris; later samples include prediction informed by the flight solution and are not raw telemetry at every timestamp.",
      "The reference is Earth-centered EME2000 in three dimensions. It must not be scored as naive position error against NOETHER's planar educational model.",
      "The compact file contains unmodified selected source records only; no positions or velocities were interpolated or invented.",
    ],
  };
}

export function serializeManifest(manifest: NasaReferenceManifest): string {
  return `${JSON.stringify(manifest, null, 2)}\n`;
}
