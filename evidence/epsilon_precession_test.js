// Machine evidence for the frozen-demo force-law claim.
//
// The modified central acceleration is
//   a = -mu * (r0 / r)^epsilon * r_vec / r^3
// so its magnitude scales as 1/r^(2+epsilon). r0 is explicit: without a
// reference length, changing the exponent would make the law depend on the
// choice of physical units. All values below are nondimensional with r0 = 1.

const TWO_PI = 2 * Math.PI;

function acceleration(x, y, epsilon, mu = 1, r0 = 1) {
  const radius = Math.hypot(x, y);
  const scale = -mu * (r0 / radius) ** epsilon / radius ** 3;
  return [scale * x, scale * y];
}

function potential(radius, epsilon, mu = 1, r0 = 1) {
  return -mu * r0 ** epsilon / ((1 + epsilon) * radius ** (1 + epsilon));
}

function wrappedAngleDelta(next, previous) {
  let delta = next - previous;
  while (delta <= -Math.PI) delta += TWO_PI;
  while (delta > Math.PI) delta -= TWO_PI;
  return delta;
}

function simulate({ epsilon, eccentricity, periods = 8, dt = 0.0005 }) {
  const mu = 1;
  const semiMajorAxis = 1;
  const periapsisRadius = semiMajorAxis * (1 - eccentricity);

  let x = periapsisRadius;
  let y = 0;
  let vx = 0;
  let vy = Math.sqrt(mu * (1 + eccentricity) / (semiMajorAxis * (1 - eccentricity)));
  let [ax, ay] = acceleration(x, y, epsilon, mu);

  const initialEnergy = 0.5 * (vx * vx + vy * vy) + potential(Math.hypot(x, y), epsilon, mu);
  const initialAngularMomentum = x * vy - y * vx;
  let maxRelativeEnergyDrift = 0;
  let maxRelativeMomentumDrift = 0;
  let minRadius = Math.hypot(x, y);
  let maxRadius = minRadius;

  // The initial condition is itself a periapsis for the Kepler reference.
  const periapsisAngles = [0];
  let radiusBeforePrevious = minRadius;
  let previousRadius = minRadius;
  let previousAngle = 0;
  let lastDetectedStep = -Infinity;
  const minimumDetectionGap = Math.floor(0.4 * TWO_PI / dt);
  const steps = Math.round(periods * TWO_PI / dt);

  for (let step = 1; step <= steps; step += 1) {
    vx += 0.5 * dt * ax;
    vy += 0.5 * dt * ay;
    x += dt * vx;
    y += dt * vy;
    [ax, ay] = acceleration(x, y, epsilon, mu);
    vx += 0.5 * dt * ax;
    vy += 0.5 * dt * ay;

    const radius = Math.hypot(x, y);
    const angle = Math.atan2(y, x);
    minRadius = Math.min(minRadius, radius);
    maxRadius = Math.max(maxRadius, radius);

    const energy = 0.5 * (vx * vx + vy * vy) + potential(radius, epsilon, mu);
    const angularMomentum = x * vy - y * vx;
    maxRelativeEnergyDrift = Math.max(
      maxRelativeEnergyDrift,
      Math.abs((energy - initialEnergy) / initialEnergy),
    );
    maxRelativeMomentumDrift = Math.max(
      maxRelativeMomentumDrift,
      Math.abs((angularMomentum - initialAngularMomentum) / initialAngularMomentum),
    );

    if (
      previousRadius < radiusBeforePrevious
      && previousRadius <= radius
      && step - lastDetectedStep > minimumDetectionGap
    ) {
      periapsisAngles.push(previousAngle);
      lastDetectedStep = step;
    }

    radiusBeforePrevious = previousRadius;
    previousRadius = radius;
    previousAngle = angle;
  }

  const advances = [];
  for (let index = 1; index < periapsisAngles.length; index += 1) {
    advances.push(wrappedAngleDelta(periapsisAngles[index], periapsisAngles[index - 1]));
  }

  return {
    epsilon,
    eccentricity,
    periapsisCount: periapsisAngles.length,
    meanPeriapsisAdvanceRad: advances.reduce((sum, value) => sum + value, 0) / advances.length,
    radialSpan: maxRadius - minRadius,
    maxRelativeEnergyDrift,
    maxRelativeMomentumDrift,
  };
}

const circularModified = simulate({ epsilon: 0.1, eccentricity: 0, periods: 3 });
const eccentricKepler = simulate({ epsilon: 0, eccentricity: 0.4 });
const eccentricModified = simulate({ epsilon: 0.1, eccentricity: 0.4 });

console.log(JSON.stringify({ circularModified, eccentricKepler, eccentricModified }, null, 2));

if (circularModified.radialSpan > 1e-5) {
  throw new Error("Expected circular initial conditions to remain visually circular.");
}
if (Math.abs(eccentricKepler.meanPeriapsisAdvanceRad) > 0.01) {
  throw new Error("Kepler reference should have negligible numerical periapsis advance.");
}
if (Math.abs(eccentricModified.meanPeriapsisAdvanceRad) < 0.1) {
  throw new Error("Modified eccentric orbit should show visible periapsis precession.");
}
if (eccentricModified.maxRelativeEnergyDrift > 1e-5) {
  throw new Error("Modified universe should conserve its own energy at the selected step size.");
}
