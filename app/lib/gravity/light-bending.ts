export type LightRayOutcome = "captured" | "escaped";

export interface LightRayPoint {
  readonly xM: number;
  readonly yM: number;
}

export interface LightRayTrace {
  readonly impactParameterRs: number;
  readonly outcome: LightRayOutcome;
  readonly closestRadiusRs: number;
  readonly points: readonly LightRayPoint[];
}

const SCHWARZSCHILD_RADIUS_M = 2;
const CAPTURE_RADIUS_M = 2.03;
const START_X_M = -44;
const ESCAPE_RADIUS_M = 48;

/**
 * Integrates the spatial shape of a Schwarzschild null geodesic in G=c=M=1
 * units. The equivalent polar equation is u'' + u = 3Mu². This is a path
 * visualizer, not a clock or radiative-transfer model.
 */
export function simulateSchwarzschildLightRay(impactParameterRs: number): LightRayTrace {
  if (!Number.isFinite(impactParameterRs) || impactParameterRs < 0.6 || impactParameterRs > 6) {
    throw new Error("LIGHT_IMPACT_PARAMETER_OUT_OF_RANGE");
  }

  const impactParameterM = impactParameterRs * SCHWARZSCHILD_RADIUS_M;
  const angularMomentumSquared = impactParameterM ** 2;
  let x = START_X_M;
  let y = -impactParameterM;
  let vx = 1;
  let vy = 0;
  let closestRadiusM = Math.hypot(x, y);
  const points: LightRayPoint[] = [{ xM: x, yM: y }];

  for (let step = 0; step < 220_000; step += 1) {
    const radiusSquared = x * x + y * y;
    const radius = Math.sqrt(radiusSquared);
    const dt = radius < 10 ? 0.0035 : 0.012;
    const accelerationFactor = -3 * angularMomentumSquared / (radiusSquared * radiusSquared * radius);
    const ax = accelerationFactor * x;
    const ay = accelerationFactor * y;

    x += vx * dt + 0.5 * ax * dt * dt;
    y += vy * dt + 0.5 * ay * dt * dt;

    const nextRadiusSquared = x * x + y * y;
    const nextRadius = Math.sqrt(nextRadiusSquared);
    const nextAccelerationFactor = -3 * angularMomentumSquared
      / (nextRadiusSquared * nextRadiusSquared * nextRadius);
    vx += 0.5 * (ax + nextAccelerationFactor * x) * dt;
    vy += 0.5 * (ay + nextAccelerationFactor * y) * dt;
    closestRadiusM = Math.min(closestRadiusM, nextRadius);

    if (step % 10 === 0) points.push({ xM: x, yM: y });
    if (nextRadius < CAPTURE_RADIUS_M) {
      points.push({ xM: x, yM: y });
      return Object.freeze({
        impactParameterRs,
        outcome: "captured",
        closestRadiusRs: closestRadiusM / SCHWARZSCHILD_RADIUS_M,
        points: Object.freeze(points),
      });
    }
    if (nextRadius > ESCAPE_RADIUS_M && x * vx + y * vy > 0) {
      points.push({ xM: x, yM: y });
      return Object.freeze({
        impactParameterRs,
        outcome: "escaped",
        closestRadiusRs: closestRadiusM / SCHWARZSCHILD_RADIUS_M,
        points: Object.freeze(points),
      });
    }
  }

  throw new Error("LIGHT_TRACE_DID_NOT_TERMINATE");
}

export const SCHWARZSCHILD_LIGHT_FACTS = Object.freeze({
  criticalImpactParameterRs: 3 * Math.sqrt(3) / 2,
  photonSphereRadiusRs: 1.5,
  eventHorizonRadiusRs: 1,
});
