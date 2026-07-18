"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { armCanvasMotionGate, recordCanvasMotionFrame, resetCanvasMotionGate } from "@/lib/qa/canvas-motion-gate";
import styles from "./black-hole.module.css";

export type RelativisticView = "approach" | "decision" | "retreat" | "crossing";

type Props = Readonly<{
  view: RelativisticView;
  progress: number;
  paused: boolean;
  reducedMotion: boolean;
  exposure: number;
  onRenderer: (renderer: "webgl2" | "canvas2d") => void;
}>;

const VERTEX_SHADER = `#version 300 es
in vec2 aPosition;
void main() { gl_Position = vec4(aPosition, 0.0, 1.0); }
`;

const FRAGMENT_SHADER = `#version 300 es
precision highp float;

out vec4 outColor;
uniform vec2 uResolution;
uniform float uTime;
uniform float uProgress;
uniform float uView;
uniform float uExposure;

const float PI = 3.141592653589793;
const float HORIZON = 2.03;
const float DISK_INNER = 6.0;
const float DISK_OUTER = 20.0;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float hash13(vec3 p3) {
  p3 = fract(p3 * 0.1031);
  p3 += dot(p3, p3.zyx + 31.32);
  return fract((p3.x + p3.y) * p3.z);
}

float noise2(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash12(i), hash12(i + vec2(1.0, 0.0)), f.x),
             mix(hash12(i + vec2(0.0, 1.0)), hash12(i + 1.0), f.x), f.y);
}

vec3 blackbody(float t) {
  vec3 a = vec3(0.30, 0.025, 0.006);
  vec3 b = vec3(1.00, 0.20, 0.025);
  vec3 c = vec3(1.00, 0.78, 0.34);
  vec3 d = vec3(0.74, 0.86, 1.00);
  if (t < 0.33) return mix(a, b, t / 0.33);
  if (t < 0.72) return mix(b, c, (t - 0.33) / 0.39);
  return mix(c, d, (t - 0.72) / 0.28);
}

vec3 sky(vec3 direction) {
  vec3 d = normalize(direction);
  float phi = atan(d.y, d.x);
  float theta = asin(clamp(d.z, -1.0, 1.0));
  float galacticPlane = theta + 0.14 * sin(phi * 1.7) + 0.035 * sin(phi * 5.1);
  float milky = exp(-pow(galacticPlane * 4.1, 2.0));
  float dust = noise2(vec2(phi * 7.5, theta * 21.0));
  float darkLane = smoothstep(0.42, 0.82, noise2(vec2(phi * 15.0 + 3.0, theta * 38.0)));
  vec3 color = vec3(0.004, 0.008, 0.018);
  color += milky * mix(vec3(0.025, 0.036, 0.075), vec3(0.13, 0.085, 0.11), dust);
  color *= 1.0 - milky * darkLane * 0.52;

  vec2 starUv = vec2((phi / (2.0 * PI) + 0.5) * 520.0, (theta / PI + 0.5) * 260.0);
  vec2 cell = floor(starUv);
  vec2 local = fract(starUv) - 0.5;
  float seed = hash12(cell);
  vec2 offset = vec2(hash12(cell + 12.7), hash12(cell + 31.9)) - 0.5;
  float starCore = 1.0 - smoothstep(0.008, 0.055, length(local - offset * 0.7));
  if (seed > 0.91) {
    float magnitude = pow((seed - 0.91) / 0.09, 2.4);
    float warmth = hash12(cell + 9.7);
    color += starCore * magnitude * mix(vec3(0.48, 0.67, 1.0), vec3(1.0, 0.68, 0.40), warmth) * 4.4;
  }
  return color;
}

void traceRay(vec3 origin, vec3 direction, out float hitType, out vec4 hitData, out vec3 finalDirection) {
  vec3 angularMomentum = cross(origin, direction);
  float h2 = dot(angularMomentum, angularMomentum);
  vec3 p = origin;
  vec3 v = direction;
  hitType = 0.0;
  hitData = vec4(0.0);
  finalDirection = direction;

  for (int step = 0; step < 176; step++) {
    float r2 = dot(p, p);
    float r = sqrt(r2);
    if (r < HORIZON) {
      hitType = 0.0;
      hitData.w = r;
      return;
    }
    if (r > 78.0 && dot(p, v) > 0.0) {
      hitType = 1.0;
      finalDirection = normalize(v);
      return;
    }

    float dt = r < 4.5 ? 0.018 : (r < 8.0 ? 0.032 : (r < 16.0 ? 0.075 : (r < 34.0 ? 0.24 : 1.20)));
    float force = -3.0 * h2 / max(0.001, r2 * r2 * r);
    vec3 a = force * p;
    vec3 nextP = p + v * dt + 0.5 * a * dt * dt;
    float nextR2 = dot(nextP, nextP);
    float nextR = sqrt(nextR2);
    float nextForce = -3.0 * h2 / max(0.001, nextR2 * nextR2 * nextR);
    vec3 nextA = nextForce * nextP;
    vec3 nextV = v + 0.5 * (a + nextA) * dt;

    if (p.z * nextP.z <= 0.0 && abs(p.z - nextP.z) > 0.00001) {
      float crossing = p.z / (p.z - nextP.z);
      vec3 diskP = mix(p, nextP, crossing);
      float diskR = length(diskP.xy);
      if (diskR >= DISK_INNER && diskR <= DISK_OUTER) {
        vec3 rayAtDisk = normalize(mix(v, nextV, crossing));
        float phi = atan(diskP.y, diskP.x);
        vec2 tangent = vec2(-sin(phi), cos(phi));
        float beta = sqrt(1.0 / max(4.01, diskR - 2.0));
        float approach = dot(tangent, -rayAtDisk.xy);
        float doppler = sqrt(max(0.01, 1.0 - beta * beta)) / max(0.08, 1.0 - beta * approach);
        float grav = sqrt(max(0.001, 1.0 - 2.0 / diskR));
        hitType = 2.0;
        hitData = vec4(diskR, phi, doppler * grav, approach);
        finalDirection = rayAtDisk;
        return;
      }
    }
    p = nextP;
    v = nextV;
  }
  // A ray that survives the bounded integration without crossing the horizon
  // or disk is an unresolved background ray, not a captured ray. Returning the
  // last propagated direction keeps the capture shadow distinct from the
  // integration budget boundary.
  hitType = 1.0;
  finalDirection = normalize(v);
}

void main() {
  vec2 pixel = (gl_FragCoord.xy - 0.5 * uResolution) / uResolution.y;
  float eased = uProgress * uProgress * (3.0 - 2.0 * uProgress);
  float distance = 38.0;
  if (uView < 0.5) distance = mix(38.0, 12.0, eased);
  else if (uView < 1.5) distance = 12.0;
  else if (uView < 2.5) distance = mix(12.0, 34.0, eased);
  else distance = mix(12.0, 2.12, min(1.0, eased * 1.08));

  float inclination = mix(0.28, 0.20, min(1.0, eased));
  float yaw = -0.055 + 0.035 * sin(uTime * 0.075);
  vec3 origin = vec3(distance * cos(inclination) * cos(yaw), distance * cos(inclination) * sin(yaw), distance * sin(inclination));
  vec3 forward = normalize(-origin);
  vec3 right = normalize(cross(vec3(0.0, 0.0, 1.0), forward));
  vec3 up = normalize(cross(forward, right));
  float nearFactor = clamp((22.0 - distance) / 14.0, 0.0, 1.0);
  float fov = mix(0.66, 1.32, nearFactor);
  vec2 lensPixel = pixel - vec2(0.18, 0.015);
  vec3 direction = normalize(forward + right * lensPixel.x * fov + up * lensPixel.y * fov);

  float hitType;
  vec4 hit;
  vec3 finalDirection;
  traceRay(origin, direction, hitType, hit, finalDirection);

  vec3 color = vec3(0.0);
  if (hitType > 1.5) {
    float radius = hit.x;
    float phi = hit.y;
    float shift = hit.z;
    float orbit = 0.62 * pow(radius, -1.5) * uTime;
    float radial = (radius - DISK_INNER) / (DISK_OUTER - DISK_INNER);
    float bands = noise2(vec2(phi * 3.2 - orbit, radial * 26.0));
    bands = 0.62 * bands + 0.38 * noise2(vec2(phi * 9.5 - orbit * 2.1, radial * 63.0));
    float innerFade = smoothstep(DISK_INNER, DISK_INNER + 0.65, radius);
    float outerFade = 1.0 - smoothstep(DISK_OUTER - 2.0, DISK_OUTER, radius);
    float emissivity = pow(DISK_INNER / radius, 2.15) * innerFade * outerFade;
    float physical = pow(max(0.02, shift), 4.0) * emissivity * (0.28 + 1.25 * bands * bands);
    float tone = 1.0 - exp(-physical * uExposure * 2.8);
    float temperature = clamp(0.52 * shift * pow(DISK_INNER / radius, 0.72) + 0.22, 0.0, 1.0);
    color = blackbody(temperature) * tone * 1.08;
    color += pow(max(0.0, tone - 0.76), 2.0) * vec3(0.62, 0.75, 1.0);
  } else {
    color = sky(finalDirection);
  }

  // The bounded integrator supplies lensing and disk intersections. The
  // Schwarzschild critical impact parameter supplies a stable display mask so
  // an exhausted ray budget can never masquerade as capture. This is a
  // critical-curve visualization, not a synthetic Kerr/Gargantua claim.
  float criticalRadius = 5.1961524 / max(0.001, distance * fov);
  float imageRadius = length(lensPixel);
  float edgeWidth = mix(0.0045, 0.010, nearFactor);
  float captureMask = 1.0 - smoothstep(criticalRadius - edgeWidth, criticalRadius + edgeWidth, imageRadius);
  color = mix(color, vec3(0.0), captureMask);
  float criticalCurve = exp(-pow((imageRadius - criticalRadius) / max(0.002, edgeWidth * 0.62), 2.0));
  color += criticalCurve * vec3(0.78, 0.37, 0.10) * 0.44;

  float vignette = smoothstep(1.04, 0.22, length(pixel * vec2(0.72, 1.0)));
  color *= 0.78 + 0.32 * vignette;
  if (uView > 2.5) {
    float redshift = 1.0 - 0.72 * smoothstep(0.35, 1.0, eased);
    color *= vec3(1.0, redshift, redshift * redshift);
    color *= 1.0 - 0.92 * smoothstep(0.72, 1.0, eased);
  }
  color = color / (1.0 + color * 0.52);
  color = pow(max(color, 0.0), vec3(0.84));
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
  context.fillStyle = "#020508";
  context.fillRect(0, 0, width, height);
  const eased = progress * progress * (3 - 2 * progress);
  const zoom = view === "approach" ? .45 + eased * .82 : view === "retreat" ? 1.27 - eased * .62 : 1.27 + (view === "crossing" ? eased * 1.2 : 0);
  const cx = width * .61;
  const cy = height * .47;
  const radius = Math.min(width, height) * .19 * zoom;
  const glow = context.createRadialGradient(cx, cy, radius * .72, cx, cy, radius * 2.5);
  glow.addColorStop(0, "rgba(0,0,0,1)");
  glow.addColorStop(.42, "rgba(0,0,0,1)");
  glow.addColorStop(.46, "rgba(255,222,172,.9)");
  glow.addColorStop(.53, "rgba(255,114,26,.54)");
  glow.addColorStop(1, "rgba(0,0,0,0)");
  context.fillStyle = glow;
  context.fillRect(0, 0, width, height);
  context.save();
  context.translate(cx, cy);
  context.rotate(-.05);
  context.scale(1, .16);
  context.strokeStyle = "rgba(255,151,48,.74)";
  context.lineWidth = Math.max(2, radius * .12);
  context.beginPath();
  context.ellipse(0, 0, radius * 2.25, radius * 2.25, 0, 0, Math.PI * 2);
  context.stroke();
  context.restore();
  context.fillStyle = "#000";
  context.beginPath();
  context.arc(cx, cy, radius * .82, 0, Math.PI * 2);
  context.fill();
  for (let index = 0; index < 180; index += 1) {
    const x = (Math.sin(index * 91.17) * 43758.5 % 1 + 1) % 1 * width;
    const y = (Math.sin(index * 17.73 + 2) * 24634.7 % 1 + 1) % 1 * height;
    const pulse = .35 + .65 * Math.sin(time * .0014 + index) ** 2;
    context.fillStyle = `rgba(220,232,255,${pulse})`;
    context.fillRect(x, y, 1.2, 1.2);
  }
  recordCanvasMotionFrame(canvas);
}

export function RelativisticRenderer({ view, progress, paused, reducedMotion, exposure, onRenderer }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const propsRef = useRef({ view, progress, paused, reducedMotion, exposure });
  const [renderer, setRenderer] = useState<"webgl2" | "canvas2d">("webgl2");
  useEffect(() => { propsRef.current = { view, progress, paused, reducedMotion, exposure }; }, [exposure, paused, progress, reducedMotion, view]);
  useEffect(() => { onRenderer(renderer); }, [onRenderer, renderer]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    resetCanvasMotionGate(canvas);
    const disarm = armCanvasMotionGate(canvas);
    let frame = 0;
    let active = true;
    let gl: WebGL2RenderingContext | null = null;
    let program: WebGLProgram | null = null;
    const start = performance.now();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const scale = Math.min(window.devicePixelRatio || 1, 1.25);
      const width = Math.max(2, Math.min(1600, Math.round(rect.width * scale)));
      const height = Math.max(2, Math.min(900, Math.round(rect.height * scale)));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
    };

    try {
      gl = canvas.getContext("webgl2", { antialias: false, alpha: false, depth: false, powerPreference: "high-performance" });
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
      queueMicrotask(() => setRenderer("webgl2"));
    } catch {
      gl = null;
      program = null;
      queueMicrotask(() => setRenderer("canvas2d"));
    }

    const viewNumber = (value: RelativisticView) => value === "approach" ? 0 : value === "decision" ? 1 : value === "retreat" ? 2 : 3;
    const render = (now: number) => {
      if (!active) return;
      resize();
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
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        recordCanvasMotionFrame(canvas);
      } else {
        drawCanvasFallback(canvas, current.view, current.progress, time);
      }
      if (!current.paused && !current.reducedMotion && !document.hidden) frame = window.requestAnimationFrame(render);
    };

    const wake = () => {
      if (!active) return;
      if (frame) window.cancelAnimationFrame(frame);
      frame = 0;
      render(performance.now());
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
      disarm();
      if (gl && program) gl.deleteProgram(program);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.dispatchEvent(new Event("noether-render-request"));
  }, [exposure, paused, progress, reducedMotion, view]);

  const eased = progress * progress * (3 - 2 * progress);
  const probeProgress = view === "approach" ? progress : view === "retreat" ? 1 - progress : 1;
  const radiusM = view === "approach" ? 38 - 26 * eased : view === "decision" ? 12 : view === "retreat" ? 12 + 22 * eased : 12 - 9.88 * eased;
  return <section className={styles.relativisticRender} data-renderer={renderer} data-view={view}>
    <canvas ref={canvasRef} data-motion-animates="true" aria-label="Full-resolution Schwarzschild null-geodesic view of a thin accretion disk and lensed procedural sky" />
    <div className={styles.probe} style={{ "--probe-progress": probeProgress } as CSSProperties} aria-hidden="true">
      <i /><b /><span /><em />
    </div>
    <div className={styles.flightRange}><span>PROBE RANGE</span><b>{radiusM.toFixed(radiusM < 3 ? 2 : 1)}M</b><i style={{ "--range": Math.max(0, Math.min(1, (38 - radiusM) / 36)) } as CSSProperties} /></div>
    <div className={styles.renderBoundary}>BOUNDED MODEL · SCHWARZSCHILD · NON-ROTATING · BACKWARD-TRACED NULL RAYS · THIN DISK · CRITICAL-CURVE DISPLAY · {renderer === "webgl2" ? "FULL-RES WEBGL2" : "CANVAS FALLBACK"}</div>
  </section>;
}
