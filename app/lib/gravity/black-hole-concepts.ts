export type RadiationEntropySample = Readonly<{
  lifetimeFraction: number;
  remainingAreaFraction: number;
  hawkingSemiclassical: number;
  unitaryPage: number;
}>;

/**
 * A normalized teaching curve, not an astrophysical evaporation forecast.
 *
 * The remaining Bekenstein-Hawking entropy scales with area, hence M^2. For
 * the idealized M(t) = M0 (1 - t/T)^(1/3) law this gives (1-t/T)^(2/3).
 * The rising curve is a bounded schematic for coarse-grained thermal
 * radiation entropy. The Page curve is the lesser of that curve and the
 * remaining black-hole entropy after normalization.
 */
export function radiationEntropyAt(lifetimeFraction: number): RadiationEntropySample {
  const time = Math.max(0, Math.min(1, lifetimeFraction));
  const remainingAreaFraction = Math.max(0, (1 - time) ** (2 / 3));
  const thermal = Math.min(1, 1.28 * (1 - remainingAreaFraction));
  const unitary = Math.min(thermal, remainingAreaFraction);
  return {
    lifetimeFraction: time,
    remainingAreaFraction,
    hawkingSemiclassical: thermal,
    unitaryPage: unitary,
  };
}

export function sampleRadiationEntropy(count = 181): readonly RadiationEntropySample[] {
  const safeCount = Math.max(2, Math.floor(count));
  return Array.from({ length: safeCount }, (_, index) => radiationEntropyAt(index / (safeCount - 1)));
}

export function estimatePageTransition(): RadiationEntropySample {
  const samples = sampleRadiationEntropy(4_001);
  return samples.reduce((closest, current) => {
    const closestGap = Math.abs(closest.hawkingSemiclassical - closest.remainingAreaFraction);
    const currentGap = Math.abs(current.hawkingSemiclassical - current.remainingAreaFraction);
    return currentGap < closestGap ? current : closest;
  });
}

export function alcubierreShape(radius: number, bubbleRadius = 1, wallSharpness = 6): number {
  const safeRadius = Math.max(0, radius);
  const safeBubbleRadius = Math.max(0.05, bubbleRadius);
  const sigma = Math.max(0.1, wallSharpness);
  const numerator = Math.tanh(sigma * (safeRadius + safeBubbleRadius))
    - Math.tanh(sigma * (safeRadius - safeBubbleRadius));
  return numerator / (2 * Math.tanh(sigma * safeBubbleRadius));
}

export function alcubierreShapeDerivative(radius: number, bubbleRadius = 1, wallSharpness = 6): number {
  const safeRadius = Math.max(0, radius);
  const safeBubbleRadius = Math.max(0.05, bubbleRadius);
  const sigma = Math.max(0.1, wallSharpness);
  const coshOuter = Math.cosh(sigma * (safeRadius + safeBubbleRadius));
  const coshInner = Math.cosh(sigma * (safeRadius - safeBubbleRadius));
  const sechOuterSquared = 1 / (coshOuter * coshOuter);
  const sechInnerSquared = 1 / (coshInner * coshInner);
  return sigma * (sechOuterSquared - sechInnerSquared) / (2 * Math.tanh(sigma * safeBubbleRadius));
}

/**
 * Normalized Eulerian energy-density sign for an equatorial cut through the
 * original Alcubierre wall. The omitted positive constant and geometric
 * factors are made explicit in the UI: this is a sign/shape visual, not an
 * engineering energy estimate.
 */
export function normalizedWarpEnergyDensity(
  radius: number,
  transverseFraction: number,
  bubbleSpeedC: number,
): number {
  const derivative = alcubierreShapeDerivative(radius);
  const transverse = Math.max(0, Math.min(1, transverseFraction));
  return -(bubbleSpeedC ** 2) * transverse * derivative ** 2;
}

