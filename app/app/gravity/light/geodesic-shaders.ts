/*
 * Full-screen Schwarzschild teaching renderer — probe-047 transplant.
 *
 * The strong-field image is computed from bounded null-geodesic path integration
 * in the fragment shader (exact orbit-shape force, M=1, r_s=2). The volume
 * emission is a deliberately simplified disk model, not GRMHD or radiative transfer.
 * A separate compositing pass supplies display bloom without changing ray outcomes. Beaming is the raw δ⁴ factor with gravitational shift; the
 * tonemap is the probe's filmic knee, applied once (the bloom pass adds glow
 * only and does not re-curve the image).
 */

export const GEODESIC_VERTEX_SHADER = `#version 300 es
in vec2 aPosition;
void main() { gl_Position = vec4(aPosition, 0.0, 1.0); }
`;

export const GEODESIC_RAY_SHADER = `#version 300 es
precision highp float;

out vec4 outColor;
uniform vec2 uResolution;
uniform float uTime;
uniform float uDistance;
uniform float uTilt;
uniform float uYaw;
uniform float uExposure;
uniform float uStepBudget;
uniform float uGrid;
uniform float uCrossing;

const float PI = 3.141592653589793;
const float TWO_PI = 6.283185307179586;
const float INNER_DISK = 6.0;
const float OUTER_DISK = 15.5;
const float CAPTURE_RADIUS = 2.06;
const float ESCAPE_RADIUS = 42.0;
const int MAX_STEPS = 900;

float hash12(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float valueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash12(i);
  float b = hash12(i + vec2(1.0, 0.0));
  float c = hash12(i + vec2(0.0, 1.0));
  float d = hash12(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

vec3 heatRamp(float t) {
  t = clamp(t, 0.0, 1.0);
  vec3 c1 = vec3(0.28, 0.06, 0.02);
  vec3 c2 = vec3(0.88, 0.36, 0.07);
  vec3 c3 = vec3(1.00, 0.69, 0.35);
  vec3 c4 = vec3(1.00, 0.93, 0.81);
  vec3 c5 = vec3(0.84, 0.89, 1.00);
  if (t < 0.30) return mix(c1, c2, t / 0.30);
  if (t < 0.55) return mix(c2, c3, (t - 0.30) / 0.25);
  if (t < 0.78) return mix(c3, c4, (t - 0.55) / 0.23);
  return mix(c4, c5, (t - 0.78) / 0.22);
}

vec3 proceduralUniverse(vec3 direction) {
  direction = normalize(direction);
  float latitude = asin(clamp(direction.y, -1.0, 1.0));
  float longitude = atan(direction.z, direction.x);
  vec3 color = vec3(0.012, 0.016, 0.028);
  float band = exp(-pow((latitude + 0.16 * sin(longitude * 1.3)) * 2.6, 2.0));
  color += vec3(0.10, 0.088, 0.078) * band;
  float warmNebula = valueNoise(vec2(longitude * 2.1, latitude * 3.2))
    * valueNoise(vec2(longitude * 4.7 + 8.0, latitude * 6.1));
  color += vec3(0.11, 0.05, 0.13) * pow(warmNebula, 2.2) * 1.7;
  color += vec3(0.03, 0.065, 0.11) * pow(valueNoise(vec2(longitude * 3.3 + 19.0, latitude * 4.4)), 3.0) * 1.4;
  vec2 cell = vec2(longitude * 57.29578 / 1.1, (latitude + 1.6) * 57.29578 / 1.1);
  float seed = hash12(floor(cell));
  if (seed > 0.86) {
    float magnitude = pow((seed - 0.86) / 0.14, 3.0) * (0.6 + 0.4 * sin(uTime * 0.6 + seed * 40.0));
    float warmth = hash12(floor(cell) + 7.7);
    vec2 local = fract(cell) - 0.5;
    float core = exp(-dot(local, local) * 30.0);
    color += 1.6 * magnitude * core * mix(vec3(0.75, 0.85, 1.20), vec3(1.20, 1.00, 0.72), warmth);
  }
  return color;
}

void main() {
  vec2 screen = (gl_FragCoord.xy - 0.5 * uResolution) / uResolution.y;
  float cosineTilt = cos(uTilt);
  float sineTilt = sin(uTilt);
  float cosineYaw = cos(uYaw);
  float sineYaw = sin(uYaw);

  vec3 observer = vec3(sineYaw * cosineTilt, sineTilt, -cosineYaw * cosineTilt) * uDistance;
  vec3 forward = normalize(-observer);
  vec3 right = normalize(cross(vec3(0.0, 1.0, 0.0), forward));
  vec3 up = normalize(cross(forward, right));
  vec3 velocity = normalize(forward * 1.35 + screen.x * right + screen.y * up);
  vec3 position = observer;
  vec3 angularMomentum = cross(position, velocity);
  float angularMomentumSquared = dot(angularMomentum, angularMomentum);

  vec3 emission = vec3(0.0);
  vec3 skyColor = vec3(0.0);
  float transmission = 1.0;
  float previousY = position.y;
  bool captured = false;

  for (int iteration = 0; iteration < MAX_STEPS; iteration++) {
    if (float(iteration) >= uStepBudget) break;
    float radiusSquared = dot(position, position);
    float radius = sqrt(radiusSquared);
    if (radius < CAPTURE_RADIUS) {
      captured = true;
      break;
    }
    if (radius > ESCAPE_RADIUS && dot(position, velocity) > 0.0) {
      skyColor = proceduralUniverse(velocity);
      break;
    }
    float timeStep = radius < 4.0 ? 0.028 : radius < 9.0 ? 0.07 : 0.22;

    float radial = length(position.xz);
    if (radial > 5.5 && radial < OUTER_DISK && abs(position.y) < 1.7 && transmission > 0.02) {
      float scaleHeight = 0.14 + 0.8 * pow((radial - 5.5) / (OUTER_DISK - 5.5), 1.35);
      float azimuth = atan(position.z, position.x);
      float orbitalRate = 3.6 * pow(radial, -1.5);
      float shearedAzimuth = azimuth / TWO_PI - orbitalRate * uTime * 0.21;
      float normalizedRadius = (radial - INNER_DISK) / (OUTER_DISK - INNER_DISK);
      float turbulence = valueNoise(vec2(shearedAzimuth * 38.0, normalizedRadius * 5.0)) * 0.6
        + valueNoise(vec2(shearedAzimuth * 90.0 + 9.7, normalizedRadius * 11.0)) * 0.4;
      float wisp = valueNoise(vec2(shearedAzimuth * 45.0 + position.y * 1.9, normalizedRadius * 11.0 + 3.3));
      float density = exp(-pow(position.y / (scaleHeight * (0.5 + 0.85 * wisp)), 2.0))
        * (0.3 + 1.2 * turbulence * turbulence) * smoothstep(5.5, 6.4, radial);
      if (density > 0.004) {
        float beta = sqrt(1.0 / (radial - 2.0));
        vec3 tangent = vec3(-sin(azimuth), 0.0, cos(azimuth));
        float directionCosine = dot(tangent, -normalize(velocity));
        float doppler = sqrt(max(1.0 - beta * beta, 0.0)) / (1.0 - beta * directionCosine);
        float shift = doppler * sqrt(max(1.0 - 2.0 / radial, 0.0));
        float shift4 = shift * shift * shift * shift;
        float emissivity = pow(INNER_DISK / radial, 2.2);
        float temperature = clamp(0.62 * shift * pow(INNER_DISK / radial, 0.75), 0.0, 1.0);
        float contribution = shift4 * emissivity * density * timeStep * 1.35 * transmission;
        emission += heatRamp(temperature) * contribution;
        emission += vec3(1.0, 0.98, 0.92) * contribution * contribution * 3.5;
        transmission *= exp(-density * timeStep * 0.5);
      }
    }

    float force = -3.0 * angularMomentumSquared / (radiusSquared * radiusSquared * radius);
    vec3 acceleration = force * position;
    vec3 nextPosition = position + velocity * timeStep + acceleration * (0.5 * timeStep * timeStep);
    float nextRadiusSquared = dot(nextPosition, nextPosition);
    float nextRadius = sqrt(nextRadiusSquared);
    float nextForce = -3.0 * angularMomentumSquared / (nextRadiusSquared * nextRadiusSquared * nextRadius);
    vec3 nextVelocity = velocity + (acceleration + nextForce * nextPosition) * (0.5 * timeStep);

    if (uGrid > 0.5 && previousY * nextPosition.y < 0.0) {
      float crossing = previousY / (previousY - nextPosition.y);
      vec3 planePoint = mix(position, nextPosition, crossing);
      float planeRadius = length(planePoint.xz);
      if ((planeRadius > 2.15 && planeRadius < 5.3) || (planeRadius > OUTER_DISK + 0.4 && planeRadius < 34.0)) {
        float planeAngle = atan(planePoint.z, planePoint.x);
        float gridLine = step(fract(planeRadius * 0.5), 0.05) + step(fract(planeAngle * 3.8197), 0.05);
        emission += vec3(0.045, 0.09, 0.14) * gridLine * transmission * exp(-planeRadius * 0.028);
      }
    }

    position = nextPosition;
    velocity = nextVelocity;
    previousY = position.y;
  }

  // Captured rays keep foreground disk light; the unlit shadow stays black (captured => skyColor = 0).
  if (captured) skyColor = vec3(0.0);
  vec3 color = skyColor * transmission + (1.0 - exp(-emission * uExposure * 2.2));
  color = pow(max(color, vec3(0.0)), vec3(0.92));
  if (uCrossing > 0.0) {
    color *= mix(vec3(1.0), vec3(1.0, 0.22, 0.04), smoothstep(0.35, 0.95, uCrossing) * 0.55);
    color *= 1.0 - 0.985 * smoothstep(0.90, 1.0, uCrossing);
  }
  color *= clamp(1.0 - 0.36 * dot(screen, screen), 0.0, 1.0);
  outColor = vec4(color, 1.0);
}
`;

export const GEODESIC_BLOOM_SHADER = `#version 300 es
precision highp float;

out vec4 outColor;
uniform sampler2D uScene;
uniform vec2 uResolution;

vec3 bright(vec3 color) {
  float luminance = dot(color, vec3(0.2126, 0.7152, 0.0722));
  return color * smoothstep(0.46, 0.95, luminance);
}

void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;
  vec2 pixel = 1.0 / uResolution;
  vec3 base = texture(uScene, uv).rgb;
  vec3 glow = bright(base) * 0.18;
  glow += bright(texture(uScene, uv + pixel * vec2(2.0, 0.0)).rgb) * 0.10;
  glow += bright(texture(uScene, uv - pixel * vec2(2.0, 0.0)).rgb) * 0.10;
  glow += bright(texture(uScene, uv + pixel * vec2(0.0, 2.0)).rgb) * 0.10;
  glow += bright(texture(uScene, uv - pixel * vec2(0.0, 2.0)).rgb) * 0.10;
  glow += bright(texture(uScene, uv + pixel * vec2(5.0, 2.0)).rgb) * 0.055;
  glow += bright(texture(uScene, uv + pixel * vec2(-5.0, 2.0)).rgb) * 0.055;
  glow += bright(texture(uScene, uv + pixel * vec2(5.0, -2.0)).rgb) * 0.055;
  glow += bright(texture(uScene, uv + pixel * vec2(-5.0, -2.0)).rgb) * 0.055;
  // Additive glow only — the ray pass already applied the probe's filmic curve.
  outColor = vec4(base + glow * 0.55, 1.0);
}
`;
