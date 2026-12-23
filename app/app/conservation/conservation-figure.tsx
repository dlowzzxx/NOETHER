import type {
  ConservationEvidenceArtifact,
  ConservationTraceSample,
} from "@/lib/conservation";
import styles from "./conservation.module.css";

const ERROR_VECTOR_GAIN = 350;
const EARTH_RADIUS_KM = 6_371;

function traceExtent(trace: readonly ConservationTraceSample[]) {
  return trace.reduce((extent, sample) => Math.max(
    extent,
    Math.hypot(...sample.modelPositionKm),
    Math.hypot(...sample.referencePositionKm),
  ), 1);
}

function tracePoint(position: readonly [number, number], scale: number) {
  return [330 + position[0] * scale, 260 - position[1] * scale] as const;
}

function tracePath(
  trace: readonly ConservationTraceSample[],
  select: (sample: ConservationTraceSample) => readonly [number, number],
  scale: number,
) {
  return trace.map((sample, index) => {
    const [x, y] = tracePoint(select(sample), scale);
    return `${index === 0 ? "M" : "L"} ${x.toFixed(2)} ${y.toFixed(2)}`;
  }).join(" ");
}

export function ExportTraceFigure({ artifact }: Readonly<{ artifact: ConservationEvidenceArtifact }>) {
  if (!artifact.scenario || !artifact.metrics) return null;
  const extent = traceExtent(artifact.trace);
  const scale = 205 / extent;
  const modelPath = tracePath(artifact.trace, (sample) => sample.modelPositionKm, scale);
  const referencePath = tracePath(artifact.trace, (sample) => sample.referencePositionKm, scale);
  const earthRadius = EARTH_RADIUS_KM * scale;
  const vectorSamples = artifact.trace.filter((_, index) => index % 15 === 0);

  return (
    <figure className={styles.figure}>
      <svg viewBox="0 0 720 520" role="img" aria-labelledby="export-title export-description">
        <title id="export-title">Final exported PINN trace compared with regenerated analytic Kepler</title>
        <desc id="export-description">
          A measured exported model trajectory and an independently regenerated analytic Kepler reference almost overlap at full scale. Amplified error vectors expose their separation. Earth is a domain scale, not observational evidence.
        </desc>
        <g className={styles.figureRules} aria-hidden="true">
          <path d="M 40 52 H 680 M 40 468 H 680" />
          <path d="M 58 44 V 480 M 330 44 V 480 M 650 44 V 480" />
        </g>
        <circle className={styles.earth} cx="330" cy="260" r={earthRadius} />
        <path className={styles.referenceTrace} d={referencePath} />
        <path className={styles.modelTrace} d={modelPath} />
        <g className={styles.errorVectors} aria-hidden="true">
          {vectorSamples.map((sample) => {
            const [startX, startY] = tracePoint(sample.modelPositionKm, scale);
            const amplifiedEndpoint: readonly [number, number] = [
              sample.modelPositionKm[0]
                + (sample.referencePositionKm[0] - sample.modelPositionKm[0]) * ERROR_VECTOR_GAIN,
              sample.modelPositionKm[1]
                + (sample.referencePositionKm[1] - sample.modelPositionKm[1]) * ERROR_VECTOR_GAIN,
            ];
            const [endX, endY] = tracePoint(amplifiedEndpoint, scale);
            return <path key={sample.orbitFraction} d={`M ${startX} ${startY} L ${endX} ${endY}`} />;
          })}
        </g>
        <g className={styles.figureLabel} transform="translate(55 72)">
          <text>ERROR VECTORS ×{ERROR_VECTOR_GAIN} / DISPLAY MAGNIFICATION ONLY</text>
        </g>
        <g className={styles.figureLegend} transform="translate(465 438)">
          <path className={styles.modelTrace} d="M 0 0 H 28" /><text x="36" y="4">MEASURED EXPORT</text>
          <path className={styles.referenceTrace} d="M 0 20 H 28" /><text x="36" y="24">ANALYTIC REFERENCE</text>
          <path className={styles.errorVectorKey} d="M 0 40 H 28" /><text x="36" y="44">AMPLIFIED ERROR</text>
        </g>
      </svg>
      <figcaption>
        Full-scale overlap can hide real error. The vectors are explicitly magnified; metrics retain their original units.
      </figcaption>
    </figure>
  );
}

export function LegacyAutopsyFigure({ artifact }: Readonly<{ artifact: ConservationEvidenceArtifact }>) {
  if (!artifact.quarantine || !artifact.scenario) return null;
  const audit = artifact.quarantine.endpointAudit;
  const analytic = audit.analyticPositionKm;
  const model = audit.correctedModelPositionKm;
  const coarse = audit.coarseReferencePositionKm;
  const overviewScale = .12;
  const insetScale = 38;
  const overviewPoint = (position: readonly [number, number]) => [
    244 + (position[0] - analytic[0]) * overviewScale,
    114 - (position[1] - analytic[1]) * overviewScale,
  ] as const;
  const insetPoint = (position: readonly [number, number]) => [
    575 + (position[0] - analytic[0]) * insetScale,
    144 - (position[1] - analytic[1]) * insetScale,
  ] as const;
  const [overviewAnalyticX, overviewAnalyticY] = overviewPoint(analytic);
  const [overviewCoarseX, overviewCoarseY] = overviewPoint(coarse);
  const [insetAnalyticX, insetAnalyticY] = insetPoint(analytic);
  const [insetModelX, insetModelY] = insetPoint(model);
  const earthWidth = 560;
  const modelPeriapsisX = 70 + (artifact.scenario.periapsisRadiusM / 1000 / EARTH_RADIUS_KM) * earthWidth;

  return (
    <figure className={`${styles.figure} ${styles.autopsyFigure}`}>
      <svg viewBox="0 0 720 520" role="img" aria-labelledby="autopsy-title autopsy-description">
        <title id="autopsy-title">Quarantined legacy endpoint and physical-domain audit</title>
        <desc id="autopsy-description">
          The corrected exported hybrid ends about one kilometre from analytic Kepler. The legacy coarse reference ends about one thousand four hundred sixty-four kilometres away. The scenario periapsis lies inside Earth, so a model-failure verdict is forbidden.
        </desc>
        <g className={styles.autopsyPanel}>
          <rect x="42" y="48" width="386" height="238" />
          <text x="58" y="70">LEGACY ENDPOINT OVERVIEW / TRUE SCALE</text>
          <path d={`M ${overviewAnalyticX} ${overviewAnalyticY} L ${overviewCoarseX} ${overviewCoarseY}`} />
          <circle className={styles.analyticPoint} cx={overviewAnalyticX} cy={overviewAnalyticY} r="7" />
          <circle className={styles.coarsePoint} cx={overviewCoarseX} cy={overviewCoarseY} r="8" />
          <text x={overviewAnalyticX + 12} y={overviewAnalyticY - 9}>ANALYTIC + MODEL</text>
          <text x={overviewCoarseX + 12} y={overviewCoarseY + 4}>COARSE REFERENCE</text>
          <text x="58" y="266">REFERENCE PHASE ERROR / {audit.coarseReferenceVsAnalyticKm.toFixed(2)} KM</text>
        </g>

        <g className={styles.autopsyPanel}>
          <rect x="452" y="48" width="226" height="238" />
          <text x="468" y="70">MODEL INSET / ×38</text>
          <path d={`M ${insetAnalyticX} ${insetAnalyticY} L ${insetModelX} ${insetModelY}`} />
          <circle className={styles.analyticPoint} cx={insetAnalyticX} cy={insetAnalyticY} r="7" />
          <circle className={styles.modelPoint} cx={insetModelX} cy={insetModelY} r="7" />
          <text x="468" y="244">MODEL ↔ ANALYTIC</text>
          <text x="468" y="262">{audit.correctedModelVsAnalyticKm.toFixed(3)} KM</text>
        </g>

        <g className={styles.domainRuler}>
          <text x="52" y="336">PHYSICAL-DOMAIN CHECK / EARTH-LABELLED SCENARIO</text>
          <rect x="70" y="370" width={earthWidth} height="38" />
          <path d={`M ${modelPeriapsisX} 354 V 426`} />
          <text x="76" y="393">EARTH INTERIOR</text>
          <text x={modelPeriapsisX + 8} y="362">NOMINAL PERIAPSIS</text>
          <text x={modelPeriapsisX + 8} y="423">{artifact.scenario.periapsisAltitudeKm.toFixed(0)} KM ALTITUDE</text>
          <text x="70" y="452">0 KM</text>
          <text x="583" y="452">EARTH SURFACE / 6,371 KM RADIUS</text>
        </g>

        <g className={styles.quarantineStamp} transform="translate(464 304)">
          <rect width="202" height="42" />
          <text x="101" y="26" textAnchor="middle">MODEL FAILURE / QUARANTINED</text>
        </g>
      </svg>
      <figcaption>
        The benchmark and physical domain fail this headline. The model remains OOD, approximate, and separately auditable.
      </figcaption>
    </figure>
  );
}
