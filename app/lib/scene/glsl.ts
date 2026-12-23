// Shader code shared by every 3D scene.

/** The camera, in every shader. Positions are always measured from the eye, so nothing shakes up close. */
export const CAMERA_GLSL = `
uniform vec3 uRight, uUp, uAhead;
uniform vec4 uLens; // focal length, aspect, shift x, shift y
uniform vec2 uSize;
vec4 project(vec3 p) {
  float z = dot(p, uAhead);
  return vec4(dot(p, uRight) * uLens.x / uLens.y + uLens.z * z, dot(p, uUp) * uLens.x + uLens.w * z, 0., z);
}
vec3 pixelRay(vec2 at) {
  vec2 s = at / uSize * 2. - 1.;
  return normalize(uAhead * uLens.x + uRight * (s.x - uLens.z) * uLens.y + uUp * (s.y - uLens.w));
}
float depthOf(float z) { return log2(1. + max(z, 0.) * 1e4) / 31.; }
`;

/** Smooth random values read from a small 3D texture, and sums of them at many sizes. */
export const NOISE_GLSL = `
uniform highp sampler3D uNoise;
vec4 noise4(vec3 p) {
  vec3 i = floor(p), f = p - i;
  return textureLod(uNoise, (i + f * f * (3. - 2. * f) + .5) / 64., 0.);
}
float fbm(vec3 p, int octaves) {
  float sum = 0., weight = .5;
  for (int i = 0; i < octaves; i++) { sum += noise4(p).x * weight; p = p.yzx * 2.03 + vec3(11.7, 3.1, 7.9); weight *= .5; }
  return sum;
}
// Adds detail only as fine as a pixel can show. foot is the size of a pixel on the surface.
float detail(vec3 p, float foot) {
  float sum = 0., weight = .42, size = 1.;
  for (int i = 0; i < 9; i++) {
    float seen = smoothstep(.9, .25, foot * size * length(vec3(1.)));
    if (seen <= 0.) return sum + weight * 1.19;
    sum += mix(.5, noise4(p).x, seen) * weight; p = p.yzx * 2.13 + vec3(11.7, 3.1, 7.9); weight *= .58; size *= 2.13;
  }
  return sum;
}
vec3 hash33(vec3 p) {
  p = fract(p * vec3(.1031, .1030, .0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.xxy + p.yxx) * p.zyx);
}
`;

/** Stars and the glow of the galaxy in any direction. The glow is painted once into a cube around the viewer. */
export const SKY_GLSL = `
uniform samplerCube uGalaxy;
vec3 starLayer(vec3 d, float scale, float keep, float size, float power) {
  vec3 a = abs(d); vec2 uv; float face;
  if (a.z >= a.x && a.z >= a.y) { uv = d.xy / a.z; face = d.z > 0. ? 1. : 2.; }
  else if (a.x >= a.y) { uv = d.yz / a.x; face = d.x > 0. ? 3. : 4.; }
  else { uv = d.zx / a.y; face = d.y > 0. ? 5. : 6.; }
  vec2 g = uv * scale, cell = floor(g);
  vec3 pick = hash33(vec3(cell, face * 37. + scale));
  if (pick.x > keep) return vec3(0.);
  vec2 at = (cell + .32 + .36 * hash33(vec3(cell, face * 37. + scale + 9.)).xy) / scale;
  float way = mod(face, 2.) > .5 ? 1. : -1.;
  vec3 spot = normalize(face < 2.5 ? vec3(at, way) : face < 4.5 ? vec3(way, at) : vec3(at.y, way, at.x));
  float away = length(d - spot);
  vec2 inside = min(fract(g), 1. - fract(g));
  float bright = power * (pow(pick.y, 9.) + .02);
  vec3 tint = mix(vec3(1., .66, .42), vec3(.55, .72, 1.), smoothstep(.1, .8, pick.z));
  return tint * bright * smoothstep(0., .2, min(inside.x, inside.y)) * exp(-away * away / (size * size));
}
vec3 stars(vec3 d, float pixel) {
  float size = max(.0005, pixel * .8);
  return starLayer(d, 10., .36, size * 1.45, 22.) + starLayer(d.zxy, 27., .36, size * 1.05, 3.4) + starLayer(d.yzx, 64., .4, size, .75);
}
vec3 sky(vec3 d, float pixel) {
  vec3 galaxy = textureLod(uGalaxy, d, 0.).rgb;
  float dense = clamp(dot(galaxy, vec3(3.2)), 0., 1.);
  return galaxy * .62 + stars(d, pixel) * (.6 + .6 * dense) + starLayer(d, 150., .7, max(.0005, pixel * .75), .55) * dense * dense;
}
`;

/** Paints the galaxy: a bright bulge, dust lanes and faint coloured gas. */
export const GALAXY_GLSL = `
vec3 galaxy(vec3 d) {
  vec3 axis = normalize(vec3(.42, .82, -.39)), centre = normalize(cross(axis, vec3(.3, .1, .95)));
  vec3 warp = noise4(d * 2.1).xyz - .5;
  float across = dot(d, axis) + warp.x * .10;
  float toward = dot(d, centre);
  float gas = fbm(d * 3.4 + warp * 1.3 + 4., 7), fine = fbm(d * 9. + warp * 3. + 21., 6);
  float thick = mix(.10, .25, smoothstep(.2, 1., toward));
  float band = exp(-across * across / (thick * thick));
  float bulge = exp(-(across * across * 26. + (1. - toward) * 5.));
  float dust = smoothstep(.40, .68, fbm(d * 5.2 + warp * 2.4 + 9., 7)) * exp(-across * across / .009);
  vec3 c = mix(vec3(.045, .06, .115), vec3(.17, .115, .075), smoothstep(-.2, .95, toward)) * band * (.12 + 1.35 * pow(gas, 1.7) + .4 * fine);
  c += vec3(.62, .40, .22) * bulge * (.35 + .8 * gas);
  c *= mix(vec3(1.), vec3(.13, .09, .075), dust * .93);
  float rose = pow(max(0., fbm(d * 2.4 + 31., 6) - .50), 1.5), teal = pow(max(0., fbm(d * 1.9 + 57., 6) - .52), 1.5);
  c += vec3(.55, .09, .17) * rose * (.35 + band * 1.6) + vec3(.04, .24, .34) * teal * 1.1;
  return c + vec3(.0009, .0010, .0019);
}
`;

const HEAD = `#version 300 es
precision highp float;
precision highp sampler3D;
`;

export const SKY_FRAGMENT = `${HEAD}
out vec4 outColor;
${CAMERA_GLSL}${NOISE_GLSL}${SKY_GLSL}
uniform float uBright;
void main() { outColor = vec4(sky(pixelRay(gl_FragCoord.xy), 2. / (uSize.y * uLens.x)) * uBright, 1.); gl_FragDepth = 1.; }`;

export const GALAXY_FRAGMENT = `${HEAD}
out vec4 outColor;
uniform vec3 uFaceX, uFaceY, uFaceZ;
uniform float uFaceSize;
${NOISE_GLSL}${GALAXY_GLSL}
void main() {
  vec2 s = gl_FragCoord.xy / uFaceSize * 2. - 1.;
  outColor = vec4(galaxy(normalize(uFaceZ + uFaceX * s.x + uFaceY * s.y)), 1.);
}`;

/** A ball seen in perspective: Earth, the Moon, a star, a striped planet, a black hole or glass. */
export const BALL_VERTEX = `${HEAD}
in vec2 aCorner;
uniform vec3 uAcross, uAlong, uCentre;
uniform float uWhole;
${CAMERA_GLSL}
void main() { gl_Position = uWhole > .5 ? vec4(aCorner, 0., 1.) : project(uCentre + uAcross * aCorner.x + uAlong * aCorner.y); }`;

const BALL_HEAD = `${HEAD}
out vec4 outColor;
${CAMERA_GLSL}${NOISE_GLSL}
uniform vec3 uCentre, uSun, uTint;
uniform vec4 uPose; // spin, tilt, clouds, seconds
uniform float uRadius, uPower;
const float PI = 3.141592654;
struct Hit { vec3 n, v, p; float t, cover, foot, miss; };
vec3 toBall(vec3 n) {
  float c = cos(uPose.y), s = sin(uPose.y);
  vec3 p = vec3(n.x * c - n.y * s, n.x * s + n.y * c, n.z);
  float a = cos(uPose.x), b = sin(uPose.x);
  return vec3(p.x * a + p.z * b, p.y, p.z * a - p.x * b);
}
Hit aim() {
  Hit h; vec3 d = pixelRay(gl_FragCoord.xy);
  float along = dot(uCentre, d); vec3 off = uCentre - d * along;
  float away = length(off), wide = 2. * max(along, 1e-6) / (uSize.y * uLens.x);
  h.v = -d; h.miss = away / uRadius;
  h.cover = along > 0. ? clamp((uRadius - away) / wide + .5, 0., 1.) : 0.;
  float deep = sqrt(max(0., uRadius * uRadius - away * away));
  h.t = along - deep;
  h.n = normalize(-off - d * deep);
  h.p = toBall(h.n);
  h.foot = 2. * max(h.t, 0.) / (uSize.y * uLens.x) / uRadius / max(.12, dot(h.n, h.v));
  return h;
}
void finish(Hit h, vec3 color) {
  if (h.cover <= 0.) discard;
  outColor = vec4(color, 1.) * h.cover;
  gl_FragDepth = depthOf(h.t * dot(-h.v, uAhead));
}
`;

export const EARTH_FRAGMENT = `${BALL_HEAD}
uniform sampler2D uMap;
float cloudAt(vec3 p, float foot) {
  float a = uPose.z, c = cos(a), s = sin(a);
  vec3 q = vec3(p.x * c + p.z * s, p.y, p.z * c - p.x * s);
  vec3 w = noise4(q * 2.3).xyz - .5, w2 = noise4(q * 6.1 + w * 2.).yzw - .5;
  q += w * .34 + w2 * .11;
  float belts = .055 * cos(p.y * 15.) + .03 * cos(p.y * 31. + 1.);
  float mass = detail(q * vec3(3.1, 5.0, 3.1) + 5., foot * 5.) + belts;
  float puff = detail(q * 21. + w2 * 2.5, foot * 21.) - .5;
  return smoothstep(.50, .72, mass + puff * .52);
}
void main() {
  Hit h = aim();
  if (h.cover <= 0.) discard;
  vec3 p = h.p; float foot = h.foot;
  vec3 bend = noise4(p * 11.).xyz - .5, bend2 = noise4(p * 37. + 3.).yzw - .5;
  vec3 q = normalize(p + bend * .052 + bend2 * .019);
  float shore = textureLod(uMap, vec2(atan(q.x, q.z) / (2. * PI) + .5, .5 - asin(clamp(q.y, -1., 1.)) / PI), 2.).r;
  float rough = detail(p * 26., foot * 26.) - .5;
  shore += rough * .42;
  float land = smoothstep(.46, .54, shore), lat = abs(p.y);
  float wet = fbm(p * 3.7 + 19., 5), high = detail(p * 14. + bend * 2., foot * 14.);
  float dry = smoothstep(.14, .32, lat) * (1. - smoothstep(.50, .68, lat)) * smoothstep(.40, .58, wet + .07);
  vec3 soil = mix(vec3(.018, .052, .012), vec3(.075, .088, .026), smoothstep(.40, .62, wet + rough * .5));
  soil = mix(soil, vec3(.33, .215, .105), dry);
  soil = mix(soil, vec3(.095, .085, .058), smoothstep(.70, .84, lat));
  soil *= clamp(.95 + (high - .5) * 3.4 + rough * 1.6, .22, 2.2);
  soil = mix(soil, vec3(.62), smoothstep(.62, .74, high + lat * .22) * .55);
  float ice = smoothstep(.86, .93, lat + rough * .14 + (p.y < 0. ? .03 : -.012) + land * .035);
  vec3 sea = mix(vec3(.0025, .012, .038), vec3(.010, .072, .095), smoothstep(.36, .48, shore) * .8);
  vec3 ground = mix(mix(sea, soil, land), vec3(.70, .76, .82), ice);
  float day = dot(h.n, uSun), cloud = cloudAt(p, foot);
  vec3 sunHere = toBall(uSun);
  float shade = cloudAt(normalize(p + sunHere * .012), foot * 2.);
  // Sunlight reddens on its long way through the air near sunrise and sunset.
  vec3 light = exp(-vec3(.045, .13, .33) / (max(day, 0.) + .055)) * max(day, 0.) * smoothstep(-.02, .10, day);
  vec3 half1 = normalize(uSun + h.v);
  float waves = 90. + 260. * noise4(p * 60.).x;
  float glint = pow(max(0., dot(h.n, half1)), waves) * (1. - land) * (1. - ice) * (1. - cloud);
  float edge = pow(1. - clamp(dot(h.n, h.v), 0., 1.), 5.);
  vec3 c = ground * light * (1. - shade * .62) * 3.1 + vec3(1., .86, .66) * light * glint * (1.6 + edge * 14.);
  c = mix(c, vec3(.83, .86, .90) * light * (2.6 + .7 * (1. - shade)), cloud * .94);
  float towns = land * (1. - ice) * (1. - dry) * smoothstep(.58, .78, noise4(p * 75.).x) * smoothstep(.45, .66, noise4(p * 15. + 5.).y);
  float streets = .35 + .9 * smoothstep(.45, .8, noise4(p * 340.).z);
  c += vec3(1., .52, .19) * towns * streets * (1. - cloud * .86) * smoothstep(.02, -.16, day) * .85;
  finish(h, c * uPower);
}`;

/** Air around a planet. Walks along the line of sight and adds up the sunlight scattered at each step. */
export const AIR_FRAGMENT = `${BALL_HEAD}
const float TOP = 1.032, SCALE = .0068;
const vec3 AIR = vec3(.058, .135, .331) * 1.05;
float towardSun(float height, float mu) {
  float path = 1. / (max(mu, 0.) + .15 * pow(max(.02, 93.9 - degrees(acos(clamp(mu, -1., 1.)))), -1.25));
  return exp(-height / SCALE) * min(path, 42.);
}
void main() {
  vec3 d = pixelRay(gl_FragCoord.xy), c = uCentre / uRadius;
  float along = dot(c, d); vec3 off = c - d * along;
  float w = dot(off, off);
  if (w > TOP * TOP) discard;
  float span = sqrt(TOP * TOP - w), from = max(0., along - span), to = along + span;
  bool ground = w < 1. && along > 0.;
  if (ground) to = along - sqrt(1. - w);
  if (to <= from) discard;
  const int STEPS = 14;
  float ds = (to - from) / float(STEPS), depth = 0.;
  vec3 sum = vec3(0.);
  for (int i = 0; i < STEPS; i++) {
    vec3 p = d * (from + (float(i) + .5) * ds) - c;
    float r = length(p), height = max(0., r - 1.), dense = exp(-height / SCALE), mu = dot(p / r, uSun);
    depth += dense * ds / SCALE;
    float dip = -sqrt(max(0., 1. - 1. / (r * r)));
    float open = smoothstep(dip - .035, dip + .05, mu);
    sum += dense * ds / SCALE * exp(-AIR * (depth - .5 * dense * ds / SCALE + towardSun(height, mu))) * open;
  }
  float cosine = dot(d, uSun), haze = .012 * pow(max(0., 1.55 - 1.5 * cosine), -1.5);
  vec3 glow = sum * (AIR * .0597 * (1. + cosine * cosine) * 7.6 + vec3(.021) * haze * 9.);
  float hide = ground ? 1. - dot(exp(-AIR * depth), vec3(.333)) : min(.96, dot(glow, vec3(.5)));
  outColor = vec4(glow * uPower * 1.25, hide * .85);
  gl_FragDepth = ground ? depthOf(to * uRadius * dot(d, uAhead)) - 2e-6 : depthOf(max(.0001, along * uRadius) * dot(d, uAhead));
}`;

export const MOON_FRAGMENT = `${BALL_HEAD}
float craters(vec3 p, float scale, float keep, out float ray) {
  vec3 cell = floor(p * scale); float h = 0.; ray = 0.;
  for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) {
    vec3 at = cell + vec3(x, y, z), k = hash33(at + scale);
    if (k.x > keep) continue;
    vec3 middle = normalize(at + .2 + .6 * hash33(at + 5.));
    float size = (.13 + .5 * k.y * k.y) / scale, d = length(p - middle) / size;
    h += (smoothstep(1.35, .98, d) * .45 - smoothstep(1., .45, d) * .95 + smoothstep(.22, .0, d) * .35 * step(.45, k.y)) * step(d, 1.4) * size;
    ray += k.z > .84 ? exp(-d * .8) : 0.;
  }
  return h;
}
float seaAt(vec3 p, float lon, float lat, float size, float rough) {
  vec3 at = vec3(sin(lon) * cos(lat), sin(lat), cos(lon) * cos(lat));
  return smoothstep(size * 1.15, size * .72, length(p - at) + rough);
}
void main() {
  Hit h = aim();
  if (h.cover <= 0.) discard;
  vec3 p = h.p; float foot = h.foot;
  float rough = (fbm(p * 5., 5) - .48) * .36, fine = detail(p * 24., foot * 24.);
  float dark = max(max(seaAt(p, -.28, .57, .36, rough), seaAt(p, .31, .49, .24, rough)), max(seaAt(p, .54, .15, .29, rough), seaAt(p, 1.03, .30, .15, rough * .5)));
  dark = max(dark, max(max(seaAt(p, -.95, .3, .42, rough), seaAt(p, -.29, -.37, .27, rough)), max(seaAt(p, -.67, -.42, .15, rough), seaAt(p, .9, -.12, .24, rough))));
  dark = max(dark, seaAt(p, .6, -.27, .14, rough));
  float r1, r2, r3 = 0., r4 = 0.;
  float high = craters(p, 4., .5, r1) + craters(p, 11., .6, r2) * smoothstep(.024, .006, foot);
  if (foot < .012) high += craters(p, 31., .65, r3);
  if (foot < .004) high += craters(p, 90., .7, r4);
  high = high * (1. - dark * .55) + (fine - .5) * .011;
  // Slope of the ground, from how the height changes between neighbouring pixels.
  vec3 px = dFdx(h.p), py = dFdy(h.p), n = h.p;
  vec3 r = cross(py, n), q = cross(n, px); float det = dot(px, r);
  vec3 grad = sign(det) * (dFdx(high) * r + dFdy(high) * q) / max(abs(det), 1e-12);
  grad *= min(1., 1.1 / max(1e-5, length(grad)));
  vec3 bump = normalize(n - grad * .45), sun = toBall(uSun);
  float day = max(0., dot(bump, sun)) * smoothstep(-.03, .10, dot(n, sun));
  vec3 color = mix(vec3(.37, .355, .335), vec3(.115, .118, .125), dark * .92) * (.55 + .9 * fine) + vec3(.10) * min(1., r1 + r2 * .6 + r3 * .3);
  finish(h, color * (day * 2.7 + .0035) * uPower);
}`;

export const STAR_FRAGMENT = `${BALL_HEAD}
void main() {
  Hit h = aim(); float t = uPose.w;
  float haloReach = 5.;
  if (h.miss > haloReach) discard;
  vec3 color = vec3(0.);
  if (h.cover > 0.) {
    vec3 q = h.p * 3.2 + vec3(0., t * .045, t * .03);
    float flow = fbm(q + 2.3 * (noise4(q * 1.2 + t * .04).xyz - .5), 6), cells = fbm(h.p * 19. + t * .12, 5);
    float heat = pow(clamp(flow * 1.35 + (cells - .5) * .8, 0., 1.4), 2.) * (.4 + .8 * dot(h.n, h.v));
    vec3 c = mix(uTint * vec3(.75, .16, .05), uTint, smoothstep(.0, .5, heat));
    c = mix(c, vec3(1., .93, .8), smoothstep(.45, 1.1, heat));
    color = c * (.7 + 4.2 * heat) + uTint * pow(1. - clamp(dot(h.n, h.v), 0., 1.), 3.) * 2.2;
  }
  float high = max(0., h.miss - 1.);
  vec3 d = -h.v, off = normalize(uCentre * -1. + d * dot(uCentre, d) + 1e-6);
  float wisps = .45 + 1.1 * noise4(vec3(off * 2.6 + high * .35 - t * .05)).x;
  vec3 halo = uTint * (exp(-high * 8.) * 1.1 + exp(-high * 2.2) * .20 * wisps) * smoothstep(haloReach - 1., 1.4, h.miss);
  outColor = vec4(color * h.cover + halo * (1. - h.cover), h.cover) * vec4(vec3(uPower), 1.);
  gl_FragDepth = h.cover > .5 ? depthOf(h.t * dot(d, uAhead)) : depthOf(dot(uCentre, uAhead));
}`;

export const PLANET_FRAGMENT = `${BALL_HEAD}
void main() {
  Hit h = aim();
  if (h.cover <= 0.) discard;
  vec3 p = h.p, w = noise4(p * vec3(3., 7., 3.) + 3.).xyz - .5;
  float band = fbm(vec3(p.x * .7, p.y * 9. + w.x * 1.6, p.z * .7) + uPose.w * vec3(.01, 0., 0.), 5);
  float curl = detail(p * vec3(9., 21., 9.) + w * 5., h.foot * 21.);
  vec3 color = mix(uTint * .26, mix(uTint, vec3(1.), .38), smoothstep(.30, .72, band + (curl - .5) * .35));
  float day = dot(h.n, uSun), lit = smoothstep(-.10, .25, day) * (.10 + .95 * max(day, 0.));
  float rim = pow(1. - clamp(dot(h.n, h.v), 0., 1.), 2.6);
  finish(h, (color * lit * 2.2 + uTint * rim * (smoothstep(-.3, .5, day) * 1.5 + .05)) * uPower);
}`;

/** A perfectly dark ball with a thin ring of light at its edge. */
export const DARK_FRAGMENT = `${BALL_HEAD}
void main() {
  Hit h = aim();
  if (h.miss > 1.9) discard;
  float high = h.miss - 1., wide = 2. * dot(uCentre, -h.v) / (uSize.y * uLens.x) / uRadius;
  float ring = exp(-abs(high - wide) / max(wide * 1.3, .010)) * 1.5 + exp(-max(high, 0.) * 7.) * .22 * step(0., high);
  outColor = vec4(uTint * ring * uPower * (1. - h.cover * smoothstep(0., -.05, high)), max(h.cover, 0.));
  gl_FragDepth = h.cover > .5 ? depthOf(h.t * dot(-h.v, uAhead)) : depthOf(dot(uCentre, uAhead));
}`;

export const GLASS_FRAGMENT = `${BALL_HEAD}
void main() {
  Hit h = aim();
  if (h.cover <= 0.) discard;
  float rim = pow(1. - clamp(dot(h.n, h.v), 0., 1.), 3.2);
  float shine = pow(max(0., dot(reflect(-uSun, h.n), h.v)), 900.) * .22;
  float swirl = noise4(h.p * 3. + uPose.w * .12).x;
  outColor = vec4((uTint * (rim * (.7 + .7 * swirl) + .012) + vec3(1.) * shine * .5) * uPower * h.cover, rim * .25);
  gl_FragDepth = depthOf(h.t * dot(-h.v, uAhead));
}`;

/** A path through space. Each piece is a thin strip that always faces the camera. */
export const LINE_VERTEX = `${HEAD}
in vec2 aCorner;
in vec3 aFrom, aTo;
in vec4 aFromColor, aToColor;
in vec2 aLength;
uniform float uWidth;
out vec4 vColor; out float vSide, vAlong, vDepth;
${CAMERA_GLSL}
void main() {
  vec3 a = aFrom, b = aTo; float za = dot(a, uAhead), zb = dot(b, uAhead), ta = 0., tb = 1.;
  const float NEAR = 1e-4;
  if (za < NEAR && zb < NEAR) { gl_Position = vec4(2., 2., 2., 1.); return; }
  if (za < NEAR) ta = (NEAR - za) / (zb - za);
  if (zb < NEAR) tb = (NEAR - za) / (zb - za);
  vec4 pa = project(mix(a, b, ta)), pb = project(mix(a, b, tb));
  vec2 sa = pa.xy / pa.w * uSize, sb = pb.xy / pb.w * uSize, way = sb - sa;
  way = length(way) > 1e-4 ? normalize(way) : vec2(1., 0.);
  vec4 p = aCorner.x < .5 ? pa : pb; float t = aCorner.x < .5 ? ta : tb;
  vec2 push = vec2(-way.y, way.x) * aCorner.y * uWidth * 2. + way * (aCorner.x - .5) * .8;
  gl_Position = p + vec4(push / uSize * p.w, 0., 0.);
  vColor = mix(aFromColor, aToColor, t); vSide = aCorner.y; vAlong = mix(aLength.x, aLength.y, t); vDepth = p.w;
}`;

export const LINE_FRAGMENT = `${HEAD}
in vec4 vColor; in float vSide, vAlong, vDepth;
out vec4 outColor;
uniform float uDash, uHidden;
${CAMERA_GLSL}
void main() {
  float a = exp(-vSide * vSide * 5.5) * vColor.a;
  if (uDash > 0.) a *= smoothstep(.62, .52, abs(fract(vAlong / uDash) - .5) * 2.);
  if (a < .003) discard;
  outColor = vec4(vColor.rgb * a, a * .55) * uHidden;
  gl_FragDepth = depthOf(vDepth);
}`;

/** Points of light: probes, engine flames, dust. Size is in pixels, or in space when negative. */
export const DUST_VERTEX = `${HEAD}
in vec4 aPlace; // position and size
in vec4 aColor;
uniform vec3 uOrigin;
uniform float uDot;
out vec4 vColor; out float vDepth;
${CAMERA_GLSL}
void main() {
  vec4 p = project(aPlace.xyz + uOrigin);
  gl_Position = p; vDepth = p.w; vColor = aColor;
  float size = aPlace.w >= 0. ? aPlace.w * uDot : -aPlace.w * uLens.x * uSize.y * .5 / max(p.w, 1e-5);
  gl_PointSize = clamp(size, 1.4, 900.);
  vColor.a *= min(1., size * size / 2.);
}`;

export const DUST_FRAGMENT = `${HEAD}
in vec4 vColor; in float vDepth;
out vec4 outColor;
${CAMERA_GLSL}
void main() {
  float r = length(gl_PointCoord - .5) * 2.;
  if (r > 1.) discard;
  float a = (exp(-r * r * 11.) + .10 * exp(-r * 3.) ) * (1. - r) ;
  outColor = vec4(vColor.rgb * a * vColor.a, 0.);
  gl_FragDepth = depthOf(vDepth);
}`;

/** Solid objects such as spacecraft. */
export const SOLID_VERTEX = `${HEAD}
in vec3 aPosition, aNormal;
in vec4 aPaint;
uniform vec3 uOrigin, uAxisX, uAxisY, uAxisZ;
out vec3 vNormal, vPlace; out vec4 vPaint; out float vDepth;
${CAMERA_GLSL}
void main() {
  mat3 m = mat3(uAxisX, uAxisY, uAxisZ);
  vPlace = uOrigin + m * aPosition; vNormal = m * aNormal; vPaint = aPaint;
  gl_Position = project(vPlace); vDepth = gl_Position.w;
}`;

export const SOLID_FRAGMENT = `${HEAD}
in vec3 vNormal, vPlace; in vec4 vPaint; in float vDepth;
out vec4 outColor;
uniform vec3 uSun, uFill, uFillWay;
uniform float uPower;
${CAMERA_GLSL}
void main() {
  vec3 n = normalize(vNormal), v = normalize(-vPlace);
  if (dot(n, v) < 0.) n = -n;
  vec3 h = normalize(v + uSun);
  float gloss = clamp(vPaint.a, 0., 1.), sun = max(0., dot(n, uSun));
  float shine = pow(max(0., dot(n, h)), mix(12., 180., gloss)) * mix(.10, .9, gloss) * step(0., dot(n, uSun));
  float rim = pow(1. - clamp(dot(n, v), 0., 1.), 4.);
  vec3 around = uFill * (.35 + .65 * max(0., dot(n, uFillWay)));
  vec3 c = max(vPaint.rgb, 0.) * (sun * 3. + around + .02) + vec3(1., .95, .88) * shine + around * rim * (.3 + gloss);
  outColor = vec4(c * uPower, 1.);
  gl_FragDepth = depthOf(vDepth);
}`;

/** Curved sheets: a glowing net, or a solid shape with the colours of a soap film. */
export const SHEET_VERTEX = `${HEAD}
in vec3 aPosition, aNormal, aTone;
uniform vec3 uOrigin, uAxisX, uAxisY, uAxisZ;
out vec3 vNormal, vTone, vPlace; out float vDepth;
${CAMERA_GLSL}
void main() {
  mat3 m = mat3(uAxisX, uAxisY, uAxisZ);
  vPlace = uOrigin + m * aPosition; vNormal = m * aNormal; vTone = aTone;
  gl_Position = project(vPlace); vDepth = gl_Position.w;
}`;

export const SHEET_FRAGMENT = `${HEAD}
in vec3 vNormal, vTone, vPlace; in float vDepth;
out vec4 outColor;
uniform vec3 uLow, uHigh, uSun;
uniform vec4 uBand; // from, to, strength, how far the open edges fade
uniform vec2 uLines;
uniform float uGlass, uFade, uFlow;
${CAMERA_GLSL}
void main() {
  vec3 n = normalize(vNormal), v = normalize(-vPlace);
  if (dot(n, v) < 0.) n = -n;
  float face = clamp(dot(n, v), 0., 1.), rim = pow(1. - face, 2.4);
  vec2 g = vTone.xy * uLines, w = max(fwidth(g), 1e-5), near = abs(fract(g + .5) - .5) / w;
  vec2 one = (1. - smoothstep(.2, 1.4, near)) * smoothstep(.55, .12, w);
  float line = max(one.x, one.y);
  gl_FragDepth = depthOf(vDepth);
  vec3 tone = mix(uLow, uHigh, clamp(vTone.z, 0., 1.));
  if (uGlass > .5) {
    float inBand = uBand.z * smoothstep(uBand.x - .006, uBand.x + .006, vTone.x) * smoothstep(uBand.y + .006, uBand.y - .006, vTone.x);
    float flow = .62 + .38 * sin(vTone.x * 37.7 - uFlow * 2.);
    vec3 c = tone * (line * .75 * flow + rim * .26 + .030) + vec3(1., .55, .10) * inBand * (.055 + line * .35);
    vec2 rim2 = abs(vTone.xy - .5) * 2.;
    float open = uBand.w > 0. ? smoothstep(1., 1. - uBand.w, length(rim2)) : 1.;
    outColor = vec4(c, .10 + line * .2) * uFade * open;
    return;
  }
  vec3 fillWay = normalize(vec3(-uSun.x, -.4, uSun.z));
  float light = .07 + 1.05 * max(0., dot(n, uSun)) + .22 * max(0., dot(n, fillWay));
  float shine = pow(max(0., dot(reflect(-uSun, n), v)), 48.);
  vec3 film = .5 + .5 * cos(6.2832 * (vec3(.02, .36, .62) + face * .72 + vTone.z * .5 + uFlow * .02));
  vec3 c = mix(tone, film * vec3(.95, .72, 1.1), .24 + .34 * rim);
  c = max(vec3(0.), mix(vec3(dot(c, vec3(.3, .55, .15))), c, 1.25)) * light * 1.7 + vec3(1., .95, .88) * shine * 1.9 + film * rim * .8;
  outColor = vec4(c * (1. - line * .35), 1.) * uFade;
}`;

/**
 * A black hole that does not spin, drawn by following light backwards from the eye (M = 1, horizon at r = 2).
 * The eye may hover, fall freely, or already be inside: uFall holds its inward speed and the energy factor
 * that goes with it. The gas disk is simplified, but its Doppler and gravity shifts are exact.
 */
export const HOLE_FRAGMENT = `${HEAD}
out vec4 outColor;
${CAMERA_GLSL}${NOISE_GLSL}${SKY_GLSL}
uniform sampler2D uGas, uHistory;
uniform vec3 uEye, uTurnX, uTurnY, uTurnZ;
uniform vec2 uFall, uJitter;
uniform float uTime, uSteps, uDisk, uKeep, uFrame, uBright;
const float TAU = 6.283185307, OUT = 17.5;
vec3 blackbody(float k) {
  vec3 c = vec3(56100000. * pow(k, -1.5) + 148., k > 6500. ? 35200000. * pow(k, -1.5) + 184. : 100.04 * log(k) - 623.6, 194.18 * log(k) - 1448.6);
  c = clamp(c / 255., 0., 1.);
  return c * c * min(1., k / 1100.);
}
float pattern(float rho, float angle, float age, float seed) {
  float turn = (angle - pow(rho, -1.5) * age) / TAU;
  float broad = textureLod(uGas, vec2(turn * 2. + seed, rho * .07 + seed * 3.), 0.).r;
  float thread = textureLod(uGas, vec2(turn * 2. + seed * 2., rho * .34 + broad * .06), 0.).g;
  float fine = textureLod(uGas, vec2(turn * 3. - seed, rho * 1.05), 0.).b;
  return clamp((broad * .5 + thread * .8 + fine * .5 - .78) * 2.1, 0., 1.3);
}
float gas(float rho, float angle) {
  const float LIFE = 90.;
  float clock = uTime * 5.5 / LIFE, a = fract(clock), b = fract(clock + .5);
  float one = pattern(rho, angle, a * LIFE, floor(clock) * .37), two = pattern(rho, angle, b * LIFE, floor(clock + .5) * .37 + .19);
  return mix(two, one, 1. - abs(a * 2. - 1.));
}
void main() {
  vec3 look = pixelRay(gl_FragCoord.xy + uJitter);
  vec3 n = vec3(dot(look, uTurnX), dot(look, uTurnY), dot(look, uTurnZ)), p = uEye;
  float start = length(p); vec3 outward = p / start;
  float radial = dot(n, outward), energy = uFall.y * (1. + uFall.x * radial);
  vec3 v = n - outward * radial + outward * uFall.y * (radial + uFall.x);
  vec3 light = vec3(0.); float clear = 1.; bool lost = energy <= 0.;
  vec3 spin = cross(p, v); float h2 = dot(spin, spin);
  // Far away light travels almost straight, so skip ahead to where the bending starts.
  if (start > 60.) {
    float along = -dot(p, v) / dot(v, v), miss = length(p + v * along);
    if (along <= 0. || miss > 55.) { outColor = vec4(sky(look, 2. / (uSize.y * uLens.x)) * uBright, 1.); return; }
    p += v * (along - sqrt(max(0., 55. * 55. - miss * miss)) / length(v));
  }
  float shake = fract(sin(dot(gl_FragCoord.xy + uFrame * 5.7, vec2(12.9898, 78.233))) * 43758.5453);
  float far = max(64., start * 1.2);
  for (int i = 0; i < 460; i++) {
    if (lost || float(i) >= uSteps) break;
    float r2 = dot(p, p), r = sqrt(r2);
    if (r < 2.02 && dot(p, v) < 0.) { lost = true; break; }
    if (r > far && dot(p, v) > 0.) break;
    float dt = clamp(.05 * r * (260. / uSteps), min(.02, r * .04), 3.);
    float rho = length(p.xz), thick = .02 * rho + .035;
    bool near = uDisk > 0. && rho > 4.6 && rho < OUT;
    if (uDisk > 0. && rho > 3. && rho < OUT + 3.) dt = min(dt, max(thick * .5, (abs(p.y) - 2. * thick) * .6));
    if (i == 0) dt *= shake;
    if (near && abs(p.y) < 2.2 * thick && clear > .01) {
      float layer = exp(-pow(p.y / thick, 2.) * 1.3), n1 = max(0., gas(rho, atan(p.z, p.x)));
      float edge = smoothstep(4.9, 6.5, rho) * (1. - smoothstep(9.5, OUT, rho));
      float density = layer * edge * (.05 + 2.9 * n1 * n1 + .35 * n1);
      float shift = sqrt(max(.06, 1. - 3. / rho)) / max(.2, energy - pow(rho, -1.5) * spin.y);
      float heat = pow(6. / rho, .78) * shift, power = pow(6. / rho, 2.1) * pow(shift, 3.) * (.22 + 2.6 * n1 * n1);
      float stop = 1. - exp(-density * dt / thick * .62);
      light += clear * stop * blackbody(clamp(4550. * heat, 900., 14000.)) * power * 3.1 * uDisk;
      clear *= 1. - stop * .93;
    }
    vec3 pull = -3. * h2 / (r2 * r2 * r) * p, q = p + v * dt + .5 * pull * dt * dt;
    float q2 = dot(q, q);
    v += .5 * dt * (pull - 3. * h2 / (q2 * q2 * sqrt(q2)) * q);
    p = q;
  }
  if (!lost && dot(p, p) < 9.) lost = true;
  if (!lost) {
    v = normalize(v);
    float shift = 1. / max(.12, energy);
    vec3 tint = pow(vec3(shift), vec3(2.2, 3., 3.8));
    light += clear * sky(uTurnX * v.x + uTurnY * v.y + uTurnZ * v.z, 2. / (uSize.y * uLens.x)) * min(tint, vec3(24.)) * uBright;
  }
  light = min(light, vec3(60.));
  vec4 past = texture(uHistory, gl_FragCoord.xy / uSize);
  outColor = mix(vec4(light, 1.), past, uKeep);
}`;

/** Lays the traced picture down, and marks where the horizon is so objects behind it are hidden. */
export const BACKDROP_FRAGMENT = `${HEAD}
out vec4 outColor;
${CAMERA_GLSL}
uniform sampler2D uImage;
uniform vec3 uCentre;
uniform float uRadius;
void main() {
  outColor = vec4(texture(uImage, gl_FragCoord.xy / uSize).rgb, 1.);
  vec3 d = pixelRay(gl_FragCoord.xy); float along = dot(uCentre, d), off = length(uCentre - d * along);
  gl_FragDepth = along > 0. && off < uRadius && length(uCentre) > uRadius ? depthOf((along - sqrt(uRadius * uRadius - off * off)) * dot(d, uAhead)) : 1.;
}`;

export const SHRINK_FRAGMENT = `${HEAD}
out vec4 outColor;
uniform vec2 uSize, uTexel;
uniform float uCut;
uniform sampler2D uImage;
void main() {
  vec2 uv = gl_FragCoord.xy / uSize;
  vec3 c = texture(uImage, uv).rgb * 4.;
  c += texture(uImage, uv + uTexel).rgb + texture(uImage, uv - uTexel).rgb;
  c += texture(uImage, uv + uTexel * vec2(1., -1.)).rgb + texture(uImage, uv - uTexel * vec2(1., -1.)).rgb;
  c = min(c / 8., vec3(80.));
  float top = max(c.r, max(c.g, c.b));
  outColor = vec4(uCut > 0. ? c * smoothstep(uCut * .5, uCut * 2., top) / (1. + top * .05) : c, 1.);
}`;

export const GROW_FRAGMENT = `${HEAD}
out vec4 outColor;
uniform vec2 uSize, uTexel;
uniform sampler2D uImage, uDetail;
void main() {
  vec2 uv = gl_FragCoord.xy / uSize; vec3 c = vec3(0.);
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) c += texture(uImage, uv + vec2(x, y) * uTexel).rgb * float((2 - abs(x)) * (2 - abs(y)));
  outColor = vec4(texture(uDetail, uv).rgb + c / 16., 1.);
}`;

export const FINISH_FRAGMENT = `${HEAD}
out vec4 outColor;
uniform vec2 uSize;
uniform float uFrame, uGlow, uExposure;
uniform sampler2D uImage, uBloom;
vec3 filmic(vec3 x) { return clamp(x * (2.51 * x + .03) / (x * (2.43 * x + .59) + .14), 0., 1.); }
void main() {
  vec2 uv = gl_FragCoord.xy / uSize, off = uv - .5;
  vec3 c = texture(uImage, uv).rgb + texture(uBloom, uv).rgb * uGlow;
  c = pow(filmic(c * .78 * uExposure * (1. - .45 * dot(off, off))), vec3(1. / 2.2));
  outColor = vec4(c + (fract(sin(dot(gl_FragCoord.xy + uFrame, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 140., 1.);
}`;

/** A horizon covered in equal patches, one for each piece of information. */
export const CELLS_FRAGMENT = `${BALL_HEAD}
void main() {
  Hit h = aim();
  if (h.miss > 1.5) discard;
  float t = uPose.w;
  if (h.cover <= 0.) { float g = exp(-(h.miss - 1.) * 13.) * .5 * smoothstep(1.5, 1.2, h.miss); outColor = vec4(vec3(.05, .34, 1.) * g * uPower, 0.); gl_FragDepth = depthOf(dot(uCentre, uAhead)); return; }
  vec3 p = h.p;
  // Height on a ball is spread evenly, so equal steps in height hold equal area.
  float rows = 34., row = floor((p.y * .5 + .5) * rows), mid = (row + .5) / rows * 2. - 1.;
  float across = max(4., floor(sqrt(1. - mid * mid) * rows * 2. + .5)), a = (atan(p.x, p.z) / (2. * PI) + .5) * across;
  vec2 cell = vec2(floor(a), row), at = vec2(fract(a), fract((p.y * .5 + .5) * rows));
  vec3 pick = hash33(vec3(cell, 3.));
  float beat = smoothstep(.3, 1., .5 + .5 * sin(t * (.5 + pick.y) + pick.x * 40.));
  vec2 gap = min(at, 1. - at);
  float inside = smoothstep(.02, .10, min(gap.x, gap.y)), shown = smoothstep(0., .06, uPose.z * 1.08 - (.5 - p.y * .5));
  float rim = pow(1. - clamp(dot(h.n, h.v), 0., 1.), 2.);
  vec3 lit = mix(vec3(.006, .05, .20), pick.z > .8 ? vec3(1.5, .62, .05) : vec3(.05, .75, 1.3), beat);
  vec3 c = lit * inside * (.12 + 1.1 * beat) * (.35 + .75 * rim + .3 * dot(h.n, h.v)) * shown + vec3(.02, .22, .8) * rim * .7;
  finish(h, c * uPower);
}`;

/**
 * Space that curves away from itself, as a round slice (the Poincaré disc). Every tile is really the
 * same size: they only look smaller near the edge, which is infinitely far away.
 */
export const DISC_FRAGMENT = `${HEAD}
in vec3 vNormal, vTone, vPlace; in float vDepth;
out vec4 outColor;
uniform float uFade, uFlow, uAge;
${CAMERA_GLSL}
const float PI = 3.141592654;
const vec2 MIRROR = vec2(2.01219, 0.); const float SIZE = 1.74612;
void main() {
  vec2 z = (vTone.xy - .5) * 2.12; float r = length(z), px = max(fwidth(z.x) + fwidth(z.y), 1e-5) * .7;
  gl_FragDepth = depthOf(vDepth);
  float edge = exp(-abs(r - 1.) / max(px * 1.6, .006)) * 1.5 + exp(-abs(r - 1.) * 28.) * .28;
  vec3 rim = vec3(.05, .68, 1.) * edge * (.6 + .5 * sin(atan(z.y, z.x) * 9. + uFlow * 1.6 + uAge * 5.));
  if (r >= 1.) { outColor = vec4(rim, 0.) * uFade; return; }
  float turn = uFlow * .05 + uAge * .35; z = mat2(cos(turn), -sin(turn), sin(turn), cos(turn)) * z;
  float zoom = 1.; int flips = 0;
  for (int i = 0; i < 22; i++) {
    float a = atan(z.y, z.x), wedge = 2. * PI / 7.;
    a -= wedge * floor(a / wedge + .5);
    z = length(z) * vec2(cos(a), sin(a));
    vec2 d = z - MIRROR; float q = dot(d, d);
    if (q > SIZE * SIZE) break;
    float k = SIZE * SIZE / q; z = MIRROR + d * k; zoom *= k; flips++;
  }
  float wall = abs(length(z - MIRROR) - SIZE) / zoom / px, seen = smoothstep(1., .90, r);
  float line = exp(-wall * .8) * seen, glow = exp(-dot(z, z) * 14.) * smoothstep(1., .6, r);
  float beat = .5 + .5 * sin(uFlow * .9 - float(flips) * 1.1 + uAge * 2.);
  vec3 tile = mix(vec3(.16, .03, .46), vec3(.02, .14, .52), fract(float(flips) * .5) * 2.);
  vec3 c = tile * (.45 + .6 * beat) + vec3(1.9, .80, .10) * glow * (.2 + beat * 1.3) + vec3(.62, .60, 1.7) * line * .95;
  outColor = vec4(c * .68 + rim * 1.15, .6) * uFade;
}`;

/** A landscape given by a formula. The same formula moves the ball, so what you see is what it feels. */
const LAND_GLSL = `
uniform vec4 uA[8], uB[8], uShift;
uniform vec2 uPivot;
uniform float uCount, uPulse, uTime;
float height(vec2 p, float t) {
  float v = 0.;
  for (int i = 0; i < int(uCount); i++) {
    vec4 a = uA[i], b = uB[i];
    if (b.x < .5) { vec2 d = p - a.xy; v += a.z * exp(-dot(d, d) / (2. * a.w * a.w)); }
    else if (b.x < 1.5) v += a.z * dot(a.xy, p);
    else v += a.z * cos(b.y * (dot(a.xy, p) - b.z * t));
  }
  return v * (1. + uPulse * .6 * sin(2.0943951 * t));
}
vec2 spin(vec2 p, float a) { float c = cos(a), s = sin(a); return vec2(c * p.x - s * p.y, s * p.x + c * p.y); }
`;

export const LAND_VERTEX = `${HEAD}
in vec3 aPosition, aNormal, aTone;
uniform vec3 uOrigin, uAxisX, uAxisY, uAxisZ;
uniform float uRise, uBase, uGhost;
out vec2 vField, vAt; out float vHigh, vWall, vDepth; out vec3 vPlace;
${CAMERA_GLSL}${LAND_GLSL}
void main() {
  vField = vec2(aPosition.x, -aPosition.z);
  vAt = spin(vField - uPivot, uShift.z) + uPivot + uShift.xy;
  vHigh = aPosition.y < -.5 ? uBase / uRise : height(vField, uTime + uShift.w);
  vWall = aTone.z;
  vPlace = uOrigin + mat3(uAxisX, uAxisY, uAxisZ) * vec3(vAt.x, vHigh * uRise + uGhost * .035, -vAt.y);
  gl_Position = project(vPlace); vDepth = gl_Position.w;
}`;

export const LAND_FRAGMENT = `${HEAD}
in vec2 vField, vAt; in float vHigh, vWall, vDepth; in vec3 vPlace;
out vec4 outColor;
uniform vec3 uAxisX, uAxisY, uAxisZ, uSun, uLamp;
uniform float uRise, uBase, uGhost, uFade;
${CAMERA_GLSL}${LAND_GLSL}
vec3 tint(float h) {
  vec3 c = mix(vec3(1., .78, .34), vec3(1., .36, .05), smoothstep(-2.9, -2., h));
  c = mix(c, vec3(.78, .06, .07), smoothstep(-2., -1.25, h));
  c = mix(c, vec3(.24, .015, .20), smoothstep(-1.25, -.55, h));
  c = mix(c, vec3(.045, .018, .16), smoothstep(-.55, 0., h));
  c = mix(c, vec3(.012, .16, .36), smoothstep(0., .8, h));
  return mix(c, vec3(.45, .88, 1.), smoothstep(.8, 1.8, h));
}
void main() {
  gl_FragDepth = depthOf(vDepth);
  float t = uTime + uShift.w, f = vHigh * 4., w = max(fwidth(f), 1e-4), near = abs(fract(f + .5) - .5) / w;
  float major = step(abs(mod(floor(f + .5), 4.)), .5), line = (1. - smoothstep(.3, 1.6 + major * .7, near)) * smoothstep(1.1, .3, w);
  // Level ground is not one big height line.
  line *= smoothstep(.0005, .004, fwidth(f));
  vec3 v = normalize(-vPlace);
  const float E = .02;
  vec2 s = vec2(height(vField + vec2(E, 0.), t) - height(vField - vec2(E, 0.), t), height(vField + vec2(0., E), t) - height(vField - vec2(0., E), t)) / (2. * E) * uRise;
  s = spin(s, uShift.z);
  mat3 m = mat3(normalize(uAxisX), normalize(uAxisY), normalize(uAxisZ));
  vec3 n = m * normalize(vec3(-s.x, 1., s.y));
  if (uGhost > .5) {
    if (vWall > .5) discard;
    if (dot(n, v) < 0.) n = -n;
    // Compares the moved copy with the land that is under it now.
    float gap = abs(vHigh - height(vAt, uTime)), off = smoothstep(.04, .16, gap), rim = pow(1. - clamp(dot(n, v), 0., 1.), 2.4);
    vec2 g = abs(fract(vField * 2. + .5) - .5) / max(fwidth(vField * 2.), 1e-4);
    float net = 1. - smoothstep(.3, 1.4, min(g.x, g.y));
    vec3 c = mix(vec3(.05, .75, .95), vec3(1.5, .13, .07), off) * (net * .55 + line * .5 + rim * .35 + .10 + off * .10);
    outColor = vec4(c, .16 + .12 * off) * uFade;
    return;
  }
  if (vWall > .5) { n = normalize(cross(dFdx(vPlace), dFdy(vPlace))); if (dot(n, v) < 0.) n = -n; }
  // The cut sides are dark stone, so the light stays on the land itself.
  vec3 paint = vWall > .5 ? vec3(.05, .032, .13) : tint(vHigh), toLamp = uLamp - vPlace;
  float sun = max(0., dot(n, uSun)), far = dot(toLamp, toLamp), lamp = max(0., dot(n, normalize(toLamp))) / (1. + far * 5.);
  float shine = pow(max(0., dot(reflect(-uSun, n), v)), 40.), deep = vWall > .5 ? 0. : smoothstep(-.7, -2.4, vHigh);
  float under = vWall > .5 ? smoothstep(uBase / uRise, uBase / uRise + 1.6, vHigh) * .7 : 1.;
  vec3 c = paint * (.16 + 1.5 * sun) * under + paint * deep * 1.3 * under + vec3(.6, .7, 1.) * shine * .22 * under + vec3(.25, 1., 1.25) * lamp * (.5 + paint * 2.);
  vec3 ink = vWall > .5 ? vec3(.16, .15, .5) : mix(vec3(.42, .40, 1.), vec3(1., .72, .35), smoothstep(-.4, -1.4, vHigh));
  c += ink * line * (major > .5 ? .95 : .38) * under;
  vec2 rim = (vec2(6., 4.5) - abs(vField)) / max(fwidth(vField), 1e-4);
  if (vWall < .5) c += vec3(.35, .42, 1.2) * (1. - smoothstep(.6, 2.4, min(rim.x, rim.y)));
  outColor = vec4(c, 1.);
}`;
