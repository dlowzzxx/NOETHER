"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from "react";
import {
  armCanvasMotionGate,
  recordCanvasMotionFrame,
  resetCanvasMotionGate,
} from "@/lib/qa/canvas-motion-gate";
import styles from "./black-hole.module.css";

export type RelativisticView = "approach" | "decision" | "retreat" | "crossing";
export type KerrDisplayMode = "cinema" | "physics";

type Props = Readonly<{
  view: RelativisticView;
  progress: number;
  paused: boolean;
  reducedMotion: boolean;
  exposure: number;
  mode: KerrDisplayMode;
  onRenderer: (renderer: "webgl2" | "canvas2d") => void;
}>;

const VERTEX_SHADER = `#version 300 es
in vec2 aPosition;
void main() { gl_Position = vec4(aPosition, 0.0, 1.0); }
`;

/*
 * The exterior is a stable real-time Kerr-inspired lens display. It uses a
 * procedural thin disk, an emergent asymmetric capture silhouette, a warped
 * celestial sphere, a critical-curve layer, and two display mappings matching
 * the choices documented by the Interstellar renderer paper. It is not DNGR,
 * a GRMHD plasma simulation, or a substitute for the deterministic
 * Schwarzschild geodesic instrument in chapter 06.
 */
const FRAGMENT_SHADER = `#version 300 es
precision highp float;

out vec4 outColor;
uniform vec2 uResolution;
uniform float uTime;
uniform float uProgress;
uniform float uView;
uniform float uExposure;
uniform float uMode;
uniform vec2 uOrbit;
uniform sampler2D uCinemaPlate;
uniform float uHasCinemaPlate;
uniform float uCinemaAspect;

const float PI = 3.141592653589793;

float saturate(float value) { return clamp(value, 0.0, 1.0); }

mat2 rotate2(float angle) {
  float sine = sin(angle);
  float cosine = cos(angle);
  return mat2(cosine, -sine, sine, cosine);
}

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float noise2(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash12(i), hash12(i + vec2(1.0, 0.0)), f.x),
             mix(hash12(i + vec2(0.0, 1.0)), hash12(i + 1.0), f.x), f.y);
}

float fbm(vec2 p) {
  float value = 0.0;
  float amplitude = 0.55;
  for (int octave = 0; octave < 5; octave++) {
    value += amplitude * noise2(p);
    p = mat2(1.61, 1.16, -1.16, 1.61) * p + 3.7;
    amplitude *= 0.47;
  }
  return value;
}

vec3 thermal(float temperature) {
  vec3 ember = vec3(0.16, 0.006, 0.001);
  vec3 orange = vec3(1.00, 0.075, 0.004);
  vec3 gold = vec3(1.00, 0.50, 0.075);
  vec3 whiteHot = vec3(0.88, 0.94, 1.00);
  if (temperature < 0.28) return mix(ember, orange, temperature / 0.28);
  if (temperature < 0.68) return mix(orange, gold, (temperature - 0.28) / 0.40);
  return mix(gold, whiteHot, (temperature - 0.68) / 0.32);
}

vec3 sky(vec2 source) {
  vec3 direction = normalize(vec3(source * 1.34, 1.0));
  float longitude = atan(direction.y, direction.x);
  float latitude = asin(direction.z);
  float planeDistance = latitude + 0.10 * sin(longitude * 1.7) - 0.025 * cos(longitude * 4.2);
  float plane = exp(-pow(planeDistance * 7.2, 2.0));
  float cloud = fbm(vec2(longitude * 4.2, planeDistance * 18.0));
  vec3 color = vec3(0.0014, 0.0025, 0.0070);
  color += plane * mix(vec3(0.012, 0.022, 0.055), vec3(0.075, 0.034, 0.040), cloud);

  vec2 starUv = vec2((longitude / (2.0 * PI) + 0.5) * 940.0, (latitude / PI + 0.5) * 470.0);
  vec2 cell = floor(starUv);
  vec2 local = fract(starUv) - 0.5;
  float seed = hash12(cell);
  vec2 offset = vec2(hash12(cell + 17.4), hash12(cell + 73.1)) - 0.5;
  float distanceToStar = length(local - offset * 0.78);
  float core = 1.0 - smoothstep(0.004, 0.036, distanceToStar);
  if (seed > 0.92) {
    float magnitude = pow((seed - 0.92) / 0.08, 2.8);
    float warmth = hash12(cell + 8.3);
    vec3 starColor = mix(vec3(0.40, 0.62, 1.00), vec3(1.00, 0.62, 0.32), warmth);
    color += core * magnitude * starColor * 7.4;
    float flareX = exp(-abs(local.x - offset.x * 0.78) * 175.0) * exp(-abs(local.y - offset.y * 0.78) * 19.0);
    float flareY = exp(-abs(local.y - offset.y * 0.78) * 175.0) * exp(-abs(local.x - offset.x * 0.78) * 19.0);
    color += (flareX + flareY) * magnitude * starColor * 0.13;
  }
  return color;
}

void main() {
  vec2 pixel = (gl_FragCoord.xy - 0.5 * uResolution) / uResolution.y;
  float eased = uProgress * uProgress * (3.0 - 2.0 * uProgress);

  // The default cinematic view is an explicitly labeled art-directed plate.
  // It is animated here, but it is never used as numerical evidence. The
  // learner can switch to the live procedural display at any time.
  if (uMode < 0.5 && uHasCinemaPlate > 0.5) {
    vec2 uv = gl_FragCoord.xy / uResolution;
    vec2 plate = uv - 0.5;
    float viewAspect = uResolution.x / uResolution.y;
    if (viewAspect > uCinemaAspect) plate.y *= uCinemaAspect / viewAspect;
    else plate.x *= viewAspect / uCinemaAspect;
    float breathing = 0.965 + 0.012 * sin(uTime * 0.075);
    plate *= breathing;
    plate += vec2(sin(uOrbit.x) * 0.018, sin(uOrbit.y) * 0.012);
    vec2 plateUv = clamp(plate + 0.5, 0.001, 0.999);
    vec3 plateColor = texture(uCinemaPlate, plateUv).rgb;
    float luminance = dot(plateColor, vec3(0.2126, 0.7152, 0.0722));
    float flow = 0.94 + 0.075 * sin(uTime * 0.48 + plateUv.x * 31.0 - plateUv.y * 9.0);
    plateColor *= mix(1.0, flow, smoothstep(0.18, 0.88, luminance));
    float scan = noise2(plateUv * vec2(920.0, 510.0) + vec2(uTime * 0.035, 0.0));
    plateColor += vec3(0.018, 0.032, 0.042) * smoothstep(0.985, 1.0, scan);
    if (uView > 2.5) {
      float redshiftFade = smoothstep(0.10, 1.0, eased);
      plateColor *= mix(vec3(1.0), vec3(1.0, 0.18, 0.02), redshiftFade * .68);
      plateColor *= 1.0 - 0.96 * smoothstep(0.66, 1.0, eased);
    }
    outColor = vec4(plateColor, 1.0);
    return;
  }

  float distance = 42.0;
  if (uView < 0.5) distance = mix(42.0, 16.0, eased);
  else if (uView < 1.5) distance = 16.0;
  else if (uView < 2.5) distance = mix(16.0, 40.0, eased);
  else distance = mix(16.0, 6.2, min(1.0, eased * 1.06));

  float nearFactor = saturate((42.0 - distance) / 36.0);
  float spin = mix(0.60, 0.985, uMode);
  vec2 center = vec2(0.125, 0.005);
  vec2 q = pixel - center;
  q = rotate2(uOrbit.x * 0.10) * q;
  q.y *= 1.0 + uOrbit.y * 0.22;
  float shadowRadius = mix(0.112, 0.255, nearFactor);
  vec2 normalized = q / shadowRadius;
  float polarAngle = atan(normalized.y, normalized.x);

  float shadowShift = spin * 0.075 * uMode;
  vec2 shadowPoint = vec2((normalized.x + shadowShift) * (1.0 + 0.025 * uMode), normalized.y);
  float shadowBoundary = 1.0 - uMode * (0.060 * cos(polarAngle) + 0.025 * cos(2.0 * polarAngle));
  float shadowSdf = length(shadowPoint) - shadowBoundary;
  float edgeSoftness = max(0.005, 1.7 / uResolution.y / shadowRadius);
  float shadowMask = 1.0 - smoothstep(-edgeSoftness, edgeSoftness, shadowSdf);

  float radius = max(0.016, length(q));
  float lensStrength = shadowRadius * shadowRadius * mix(1.15, 1.48, uMode);
  float sourceRadius = radius + lensStrength / (radius + shadowRadius * 0.18);
  float frameDrag = spin * uMode * 0.13 * exp(-radius / (shadowRadius * 1.85)) / (radius / shadowRadius + 0.30);
  vec2 source = rotate2(frameDrag + uOrbit.x) * normalize(q) * sourceRadius;
  vec3 color = sky(source) * mix(1.20, 1.05, nearFactor);

  float diskTilt = mix(0.145, 0.185, saturate((uOrbit.y + .72) / .98));
  vec2 diskPoint = vec2(normalized.x, normalized.y / diskTilt);
  float directRadius = length(diskPoint);
  float directInner = smoothstep(1.22, 1.31, directRadius);
  float directOuter = 1.0 - smoothstep(3.55, 4.15, directRadius);
  float directDisk = directInner * directOuter;

  float absY = abs(normalized.y);
  float arcCenter = 1.04 + 0.095 * normalized.x * normalized.x + uMode * 0.035 * normalized.x;
  float arcThickness = 0.18 + 0.035 * abs(normalized.x);
  float farArc = exp(-pow((absY - arcCenter) / arcThickness, 2.0));
  farArc *= smoothstep(4.25, 3.25, abs(normalized.x));
  farArc *= smoothstep(0.72, 1.02, absY);
  float lowerSuppression = mix(0.76, 0.46, smoothstep(-.1, .5, -normalized.y));
  farArc *= normalized.y > 0.0 ? 1.0 : lowerSuppression;

  float secondArcCenter = 1.30 + 0.055 * normalized.x * normalized.x;
  float secondArc = exp(-pow((absY - secondArcCenter) / 0.075, 2.0));
  secondArc *= smoothstep(3.3, 2.4, abs(normalized.x)) * 0.24;

  float diskMask = saturate(max(directDisk, farArc + secondArc));
  diskMask *= 1.0 - shadowMask;
  float diskRadius = directDisk > farArc ? directRadius : 1.24 + abs(normalized.x) * 0.52 + absY * 0.35;
  float diskPhi = atan(normalized.y / diskTilt, normalized.x);
  float orbit = uTime * (0.11 + 0.18 / max(1.0, diskRadius));
  float spiral = diskPhi * 3.2 - orbit * 7.0 + log(max(1.05, diskRadius)) * 8.0;
  float turbulence = 0.56 * fbm(vec2(spiral, diskRadius * 8.4 - uTime * 0.07));
  turbulence += 0.44 * fbm(vec2(diskPhi * 9.0 - orbit * 13.0, diskRadius * 18.0));
  float radialHeat = pow(1.28 / max(1.28, diskRadius), 0.62);
  float approachSide = .5 + .5 * (-normalized.x / max(1.0, abs(normalized.x)));
  float beaming = mix(1.0, mix(0.28, 2.45, approachSide), uMode);
  float intensity = diskMask * (0.22 + 1.72 * turbulence * turbulence) * beaming * pow(radialHeat, 2.2);
  intensity += farArc * 0.24;
  float tone = 1.0 - exp(-intensity * uExposure * 5.8);
  float temperature = saturate(0.36 + radialHeat * .53 + uMode * (approachSide - .5) * .22);
  vec3 diskColor = thermal(temperature) * tone * mix(1.28, 1.08, uMode);
  if (uMode < .5) diskColor = mix(diskColor, vec3(1.0, .78, .42) * tone, .38);
  color = mix(color, diskColor, saturate(diskMask * 1.18));

  float criticalGlow = exp(-pow(shadowSdf / max(edgeSoftness * 4.0, 0.032), 2.0));
  criticalGlow *= 1.0 - shadowMask;
  color += thermal(mix(.78, .58, uMode)) * criticalGlow * mix(.72, .38, uMode);
  float bloom = smoothstep(.02, .72, diskMask) * (1.0 - smoothstep(.0, .24, abs(shadowSdf)));
  color += thermal(.56) * bloom * .11;
  color = mix(color, vec3(0.0), shadowMask);

  float vignette = smoothstep(1.08, 0.18, length(pixel * vec2(0.70, 1.0)));
  color *= 0.73 + 0.34 * vignette;
  if (uView > 2.5) {
    float redshiftFade = smoothstep(0.10, 1.0, eased);
    color *= mix(vec3(1.0), vec3(1.0, 0.17, 0.018), redshiftFade * .70);
    color *= 1.0 - 0.96 * smoothstep(0.66, 1.0, eased);
  }
  color = color / (1.0 + color * .46);
  color = pow(max(color, 0.0), vec3(.82));
  float grain = hash12(gl_FragCoord.xy + floor(uTime * 24.0)) - .5;
  color += grain * .007;
  outColor = vec4(color, 1.0);
}
`;

function compileShader(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("Unable to allocate shader.");
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(shader) ?? "Unknown shader compilation error.";
    gl.deleteShader(shader);
    throw new Error(message);
  }
  return shader;
}

function drawCanvasFallback(canvas: HTMLCanvasElement, view: RelativisticView, progress: number, time: number): void {
  const context = canvas.getContext("2d");
  if (!context) return;
  const width = canvas.width;
  const height = canvas.height;
  context.clearRect(0, 0, width, height);
  context.fillStyle = "#010205";
  context.fillRect(0, 0, width, height);
  const eased = progress * progress * (3 - 2 * progress);
  const zoom = view === "approach" ? .48 + eased * .72 : view === "retreat" ? 1.20 - eased * .58 : 1.20 + (view === "crossing" ? eased * .78 : 0);
  const cx = width * .62;
  const cy = height * .48;
  const radius = Math.min(width, height) * .17 * zoom;
  const halo = context.createRadialGradient(cx, cy, radius * .72, cx, cy, radius * 2.9);
  halo.addColorStop(0, "rgba(0,0,0,1)");
  halo.addColorStop(.34, "rgba(0,0,0,1)");
  halo.addColorStop(.43, "rgba(255,240,214,.95)");
  halo.addColorStop(.49, "rgba(255,126,20,.62)");
  halo.addColorStop(.64, "rgba(88,34,15,.17)");
  halo.addColorStop(1, "rgba(0,0,0,0)");
  context.fillStyle = halo;
  context.fillRect(0, 0, width, height);
  context.save();
  context.translate(cx, cy);
  context.scale(1, .115);
  context.strokeStyle = "rgba(255,198,112,.90)";
  context.lineWidth = Math.max(3, radius * .13);
  context.beginPath();
  context.ellipse(0, 0, radius * 2.75, radius * 2.75, 0, 0, Math.PI * 2);
  context.stroke();
  context.restore();
  context.fillStyle = "#000";
  context.beginPath();
  context.ellipse(cx - radius * .05, cy, radius * .88, radius, 0, 0, Math.PI * 2);
  context.fill();
  for (let index = 0; index < 280; index += 1) {
    const x = ((Math.sin(index * 91.17) * 43758.5 % 1) + 1) % 1 * width;
    const y = ((Math.sin(index * 17.73 + 2) * 24634.7 % 1) + 1) % 1 * height;
    const pulse = .28 + .72 * Math.sin(time * .0012 + index) ** 2;
    context.fillStyle = `rgba(216,230,255,${pulse})`;
    context.fillRect(x, y, index % 17 === 0 ? 2 : 1, index % 17 === 0 ? 2 : 1);
  }
  recordCanvasMotionFrame(canvas);
}

export function RelativisticRenderer({ view, progress, paused, reducedMotion, exposure, mode, onRenderer }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const propsRef = useRef({ view, progress, paused, reducedMotion, exposure, mode });
  const orbitRef = useRef({ yaw: 0, pitch: 0 });
  const dragRef = useRef<{ id: number; x: number; y: number } | null>(null);
  const captureRef = useRef<(() => void) | null>(null);
  const [renderer, setRenderer] = useState<"webgl2" | "canvas2d">("webgl2");
  const [cameraMoved, setCameraMoved] = useState(false);
  const [captureStatus, setCaptureStatus] = useState<"ready" | "rendering" | "saved">("ready");

  useEffect(() => { propsRef.current = { view, progress, paused, reducedMotion, exposure, mode }; }, [exposure, mode, paused, progress, reducedMotion, view]);
  useEffect(() => { onRenderer(renderer); }, [onRenderer, renderer]);

  const requestFrame = useCallback(() => { canvasRef.current?.dispatchEvent(new Event("noether-render-request")); }, []);
  const beginDrag = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (reducedMotion) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
  };
  const moveCamera = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.id !== event.pointerId) return;
    orbitRef.current.yaw += (event.clientX - drag.x) * .0032;
    orbitRef.current.pitch = Math.max(-.72, Math.min(.26, orbitRef.current.pitch + (event.clientY - drag.y) * .0025));
    dragRef.current = { id: drag.id, x: event.clientX, y: event.clientY };
    setCameraMoved(true);
    requestFrame();
  };
  const endDrag = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (dragRef.current?.id === event.pointerId) dragRef.current = null;
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    resetCanvasMotionGate(canvas);
    const disarm = armCanvasMotionGate(canvas);
    let frame = 0;
    let active = true;
    let gl: WebGL2RenderingContext | null = null;
    let program: WebGLProgram | null = null;
    let cinemaTexture: WebGLTexture | null = null;
    let hasCinemaPlate = 0;
    const start = performance.now();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const scale = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(2, Math.min(3840, Math.round(rect.width * scale)));
      const height = Math.max(2, Math.min(2160, Math.round(rect.height * scale)));
      if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
    };

    try {
      gl = canvas.getContext("webgl2", { antialias: false, alpha: false, depth: false, powerPreference: "high-performance", preserveDrawingBuffer: true });
      if (!gl) throw new Error("WebGL2 unavailable");
      const vertex = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
      const fragment = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
      program = gl.createProgram();
      if (!program) throw new Error("Unable to allocate WebGL program.");
      gl.attachShader(program, vertex);
      gl.attachShader(program, fragment);
      gl.linkProgram(program);
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? "WebGL link failed.");
      const buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const location = gl.getAttribLocation(program, "aPosition");
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location, 2, gl.FLOAT, false, 0, 0);
      cinemaTexture = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, cinemaTexture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
      const cinemaImage = new Image();
      cinemaImage.decoding = "async";
      cinemaImage.onload = () => {
        if (!active || !gl || !cinemaTexture) return;
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, cinemaTexture);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cinemaImage);
        hasCinemaPlate = 1;
        canvas.dispatchEvent(new Event("noether-render-request"));
      };
      cinemaImage.src = "/og-black-hole-v2.png";
      queueMicrotask(() => setRenderer("webgl2"));
    } catch {
      gl = null;
      program = null;
      queueMicrotask(() => setRenderer("canvas2d"));
    }

    const viewNumber = (value: RelativisticView) => value === "approach" ? 0 : value === "decision" ? 1 : value === "retreat" ? 2 : 3;
    const drawFrame = (now: number, forcedSize = false) => {
      if (!active) return;
      if (!forcedSize) resize();
      const current = propsRef.current;
      const time = current.reducedMotion ? 0 : now - start;
      if (gl && program) {
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.useProgram(program);
        gl.uniform2f(gl.getUniformLocation(program, "uResolution"), canvas.width, canvas.height);
        gl.uniform1f(gl.getUniformLocation(program, "uTime"), time * .001);
        gl.uniform1f(gl.getUniformLocation(program, "uProgress"), current.progress);
        gl.uniform1f(gl.getUniformLocation(program, "uView"), viewNumber(current.view));
        gl.uniform1f(gl.getUniformLocation(program, "uExposure"), current.exposure);
        gl.uniform1f(gl.getUniformLocation(program, "uMode"), current.mode === "physics" ? 1 : 0);
        gl.uniform2f(gl.getUniformLocation(program, "uOrbit"), orbitRef.current.yaw, orbitRef.current.pitch);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, cinemaTexture);
        gl.uniform1i(gl.getUniformLocation(program, "uCinemaPlate"), 0);
        gl.uniform1f(gl.getUniformLocation(program, "uHasCinemaPlate"), hasCinemaPlate);
        gl.uniform1f(gl.getUniformLocation(program, "uCinemaAspect"), 1672 / 941);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        recordCanvasMotionFrame(canvas);
      } else drawCanvasFallback(canvas, current.view, current.progress, time);
    };
    const render = (now: number) => {
      drawFrame(now);
      const current = propsRef.current;
      if (!current.paused && !current.reducedMotion && !document.hidden) frame = window.requestAnimationFrame(render);
    };
    const wake = () => { if (!active) return; if (frame) window.cancelAnimationFrame(frame); frame = 0; render(performance.now()); };
    captureRef.current = () => {
      if (!active) return;
      if (frame) window.cancelAnimationFrame(frame);
      frame = 0;
      const priorWidth = canvas.width;
      const priorHeight = canvas.height;
      setCaptureStatus("rendering");
      canvas.width = 3840;
      canvas.height = 2160;
      drawFrame(performance.now(), true);
      canvas.toBlob((blob) => {
        if (blob) {
          const url = URL.createObjectURL(blob);
          const anchor = document.createElement("a");
          anchor.href = url;
          anchor.download = `noether-kerr-${propsRef.current.mode}-3840x2160.png`;
          anchor.click();
          URL.revokeObjectURL(url);
          setCaptureStatus("saved");
          window.setTimeout(() => setCaptureStatus("ready"), 1800);
        } else setCaptureStatus("ready");
        canvas.width = priorWidth;
        canvas.height = priorHeight;
        wake();
      }, "image/png");
    };
    const observer = new ResizeObserver(wake);
    observer.observe(canvas);
    document.addEventListener("visibilitychange", wake);
    canvas.addEventListener("noether-render-request", wake);
    render(start);
    return () => {
      active = false;
      if (frame) window.cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener("visibilitychange", wake);
      canvas.removeEventListener("noether-render-request", wake);
      captureRef.current = null;
      disarm();
      if (gl && cinemaTexture) gl.deleteTexture(cinemaTexture);
      if (gl && program) gl.deleteProgram(program);
    };
  }, []);

  useEffect(() => { requestFrame(); }, [exposure, mode, paused, progress, reducedMotion, requestFrame, view]);

  const eased = progress * progress * (3 - 2 * progress);
  const probeProgress = view === "approach" ? progress : view === "retreat" ? 1 - progress : 1;
  const radiusM = view === "approach" ? 42 - 26 * eased : view === "decision" ? 16 : view === "retreat" ? 16 + 24 * eased : 16 - 9.8 * eased;
  return <section className={styles.relativisticRender} data-renderer={renderer} data-view={view} data-display-mode={mode}>
    <canvas
      ref={canvasRef}
      data-motion-animates="true"
      aria-label="Interactive Kerr-inspired black-hole lens display with a procedural thin accretion disk, lensed star field, capture silhouette, and critical curve"
      onPointerDown={beginDrag}
      onPointerMove={moveCamera}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
    />
    <div className={styles.probe} style={{ "--probe-progress": probeProgress } as CSSProperties} aria-hidden="true"><i /><b /><span /><em /></div>
    <div className={styles.flightRange}><span>PROBE RANGE</span><b>{radiusM.toFixed(radiusM < 8 ? 2 : 1)}M</b><i style={{ "--range": Math.max(0, Math.min(1, (42 - radiusM) / 41)) } as CSSProperties} /></div>
    <div className={styles.cameraHint}>{cameraMoved ? "VIEW MOVED · DRAG AGAIN" : mode === "cinema" ? "DRAG · PARALLAX THE CINEMA PLATE" : "DRAG · ORBIT THE LIVE LENS"}</div>
    <button type="button" className={styles.capture4k} onClick={() => captureRef.current?.()} disabled={captureStatus === "rendering"}>{captureStatus === "rendering" ? "RENDERING 3840×2160…" : captureStatus === "saved" ? "FRAME SAVED" : "EXPORT 3840×2160 FRAME"}</button>
    <div className={styles.renderBoundary}>{mode === "cinema" ? "CINEMA PLATE · ART-DIRECTED · NOT NUMERICAL EVIDENCE" : "LIVE PHYSICS DISPLAY · KERR-INSPIRED · BEAMING + REDSHIFT"} · {renderer === "webgl2" ? "WEBGL2" : "CANVAS FALLBACK"}</div>
  </section>;
}
