/*
 * Full-screen Schwarzschild teaching renderer.
 *
 * The strong-field image is computed from bounded null-geodesic path integration
 * in the fragment shader. The volume emission is a deliberately simplified disk
 * model, not GRMHD or radiative transfer. A separate compositing pass supplies
 * display bloom without changing ray outcomes.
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
const float OUTER_DISK = 19.0;
const float CAPTURE_RADIUS = 2.04;
const float ESCAPE_RADIUS = 52.0;
const int MAX_STEPS = 640;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float valueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash12(i), hash12(i + vec2(1.0, 0.0)), f.x),
             mix(hash12(i + vec2(0.0, 1.0)), hash12(i + 1.0), f.x), f.y);
}

float fbm(vec2 p) {
  float sum = 0.0;
  float weight = 0.56;
  for (int octave = 0; octave < 4; octave++) {
    sum += valueNoise(p) * weight;
    p = mat2(1.72, 1.08, -1.08, 1.72) * p + 4.1;
    weight *= 0.48;
  }
  return sum;
}

vec3 heatRamp(float t) {
  t = clamp(t, 0.0, 1.0);
  vec3 ember = vec3(0.22, 0.012, 0.001);
  vec3 orange = vec3(1.00, 0.16, 0.008);
  vec3 gold = vec3(1.00, 0.62, 0.13);
  vec3 whiteHot = vec3(1.00, 0.94, 0.80);
  vec3 blueWhite = vec3(0.78, 0.87, 1.00);
  if (t < 0.30) return mix(ember, orange, t / 0.30);
  if (t < 0.58) return mix(orange, gold, (t - 0.30) / 0.28);
  if (t < 0.84) return mix(gold, whiteHot, (t - 0.58) / 0.26);
  return mix(whiteHot, blueWhite, (t - 0.84) / 0.16);
}

vec3 proceduralUniverse(vec3 direction) {
  direction = normalize(direction);
  float latitude = asin(clamp(direction.y, -1.0, 1.0));
  float longitude = atan(direction.z, direction.x);
  float bandAxis = latitude + 0.12 * sin(longitude * 1.35) - 0.035 * cos(longitude * 3.7);
  float band = exp(-pow(bandAxis * 4.2, 2.0));
  float dust = fbm(vec2(longitude * 3.0, bandAxis * 14.0));
  vec3 color = vec3(0.0015, 0.0028, 0.0075);
  color += band * mix(vec3(0.020, 0.028, 0.070), vec3(0.145, 0.060, 0.045), dust) * 0.72;
  color += vec3(0.020, 0.008, 0.040) * pow(fbm(vec2(longitude * 2.2 + 17.0, latitude * 5.0)), 3.0);
  color += vec3(0.006, 0.025, 0.060) * pow(fbm(vec2(longitude * 3.7 - 11.0, latitude * 7.0)), 3.4);

  vec2 starUv = vec2((longitude / TWO_PI + 0.5) * 760.0, (latitude / PI + 0.5) * 380.0);
  vec2 cell = floor(starUv);
  vec2 local = fract(starUv) - 0.5;
  float seed = hash12(cell);
  vec2 offset = vec2(hash12(cell + 19.7), hash12(cell + 61.2)) - 0.5;
  float starDistance = length(local - offset * 0.78);
  if (seed > 0.885) {
    float magnitude = pow((seed - 0.885) / 0.115, 3.1);
    float core = exp(-starDistance * starDistance * 480.0);
    float warmth = hash12(cell + 8.3);
    vec3 starColor = mix(vec3(0.50, 0.68, 1.00), vec3(1.00, 0.72, 0.42), warmth);
    color += starColor * core * magnitude * 8.0;
    color += starColor * exp(-starDistance * 42.0) * magnitude * 0.07;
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
  bool escaped = false;
  bool captured = false;

  for (int step = 0; step < MAX_STEPS; step++) {
    if (float(step) >= uStepBudget) break;
    float radiusSquared = dot(position, position);
    float radius = sqrt(radiusSquared);
    if (radius < CAPTURE_RADIUS) {
      captured = true;
      break;
    }
    if (radius > ESCAPE_RADIUS && dot(position, velocity) > 0.0) {
      skyColor = proceduralUniverse(velocity);
      escaped = true;
      break;
    }

    float radial = length(position.xz);
    if (radial > 5.65 && radial < OUTER_DISK && abs(position.y) < 0.48 && transmission > 0.012) {
      float normalizedRadius = clamp((radial - INNER_DISK) / (OUTER_DISK - INNER_DISK), 0.0, 1.0);
      float scaleHeight = 0.045 + 0.15 * pow(normalizedRadius, 1.25);
      float azimuth = atan(position.z, position.x);
      float orbitalRate = 4.2 * pow(radial, -1.5);
      float shearedAzimuth = azimuth / TWO_PI - orbitalRate * uTime * 0.23;
      float longFilament = valueNoise(vec2(shearedAzimuth * 34.0, normalizedRadius * 4.2));
      float fineFilament = valueNoise(vec2(shearedAzimuth * 91.0 + 5.7, normalizedRadius * 10.0));
      float turbulence = 0.62 * longFilament + 0.38 * fineFilament;
      float thread = pow(max(0.0, longFilament), 3.5);
      float wisp = 0.72 + 0.42 * valueNoise(vec2(shearedAzimuth * 47.0 + position.y * 2.4, normalizedRadius * 13.0));
      float vertical = exp(-pow(position.y / (scaleHeight * wisp), 2.0));
      float innerGate = smoothstep(5.70, 6.35, radial);
      float outerGate = 1.0 - smoothstep(17.4, OUTER_DISK, radial);
      float density = vertical * innerGate * outerGate * (0.07 + 0.92 * turbulence * turbulence + 0.55 * thread);
      if (density > 0.002) {
        float beta = sqrt(1.0 / max(4.01, radial - 2.0));
        vec3 tangent = vec3(-sin(azimuth), 0.0, cos(azimuth));
        float directionCosine = dot(tangent, -normalize(velocity));
        float doppler = sqrt(max(1.0 - beta * beta, 0.0)) / max(0.18, 1.0 - beta * directionCosine);
        float gravitationalShift = sqrt(max(1.0 - 2.0 / radial, 0.0));
        float shift = clamp(doppler * gravitationalShift, 0.15, 2.6);
        // Display clamp keeps the enormous physical dynamic range bounded while
        // preserving the strong approaching/receding beaming asymmetry.
        float displayShift = clamp(shift, 0.45, 1.9);
        float shift4 = displayShift * displayShift * displayShift * displayShift;
        float emissivity = pow(INNER_DISK / radial, 2.25);
        float temperature = clamp(0.62 * displayShift * pow(INNER_DISK / radial, 0.72), 0.0, 1.0);
        float localStep = radius < 4.0 ? 0.025 : radius < 9.0 ? 0.07 : radius < 17.0 ? 0.17 : 0.42;
        float contribution = shift4 * emissivity * density * localStep * transmission * 1.15;
        emission += heatRamp(temperature) * contribution;
        emission += vec3(1.0, 0.92, 0.72) * contribution * contribution * 2.2;
        transmission *= exp(-density * localStep * 0.40);
      }
    }

    float timeStep = radius < 3.8 ? 0.025 : radius < 8.5 ? 0.065 : radius < 17.0 ? 0.17 : 0.42;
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
      if ((planeRadius > 2.28 && planeRadius < 5.45) || (planeRadius > OUTER_DISK + 0.5 && planeRadius < 33.0)) {
        float planeAngle = atan(planePoint.z, planePoint.x);
        float radialLine = 1.0 - smoothstep(0.025, 0.070, min(fract(planeRadius * 0.5), 1.0 - fract(planeRadius * 0.5)));
        float angularLine = 1.0 - smoothstep(0.018, 0.052, min(fract(planeAngle * 3.8197), 1.0 - fract(planeAngle * 3.8197)));
        emission += vec3(0.018, 0.055, 0.085) * max(radialLine, angularLine) * transmission * exp(-planeRadius * 0.018);
      }
    }

    position = nextPosition;
    velocity = nextVelocity;
    previousY = position.y;
  }

  if (!escaped && !captured) emission *= 1.45;
  if (captured) emission *= 0.22;
  vec3 color = skyColor * transmission + (1.0 - exp(-emission * uExposure * 2.2));
  color = pow(max(color, vec3(0.0)), vec3(0.92));
  if (uCrossing > 0.0) {
    color *= mix(vec3(1.0), vec3(1.0, 0.22, 0.04), smoothstep(0.35, 0.95, uCrossing) * 0.55);
    color *= 1.0 - 0.985 * smoothstep(0.90, 1.0, uCrossing);
  }
  float vignette = clamp(1.0 - 0.24 * dot(screen * vec2(0.72, 1.0), screen * vec2(0.72, 1.0)), 0.48, 1.0);
  color *= vignette;
  outColor = vec4(max(color, vec3(0.0)), 1.0);
}
`;

export const GEODESIC_BLOOM_SHADER = `#version 300 es
precision highp float;

out vec4 outColor;
uniform sampler2D uScene;
uniform vec2 uResolution;

vec3 bright(vec3 color) {
  float luminance = dot(color, vec3(0.2126, 0.7152, 0.0722));
  return color * smoothstep(0.42, 0.94, luminance);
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
  vec3 color = base + glow * 0.68;
  color = color / (1.0 + color * 0.52);
  color = pow(max(color, vec3(0.0)), vec3(0.80));
  outColor = vec4(color, 1.0);
}
`;
