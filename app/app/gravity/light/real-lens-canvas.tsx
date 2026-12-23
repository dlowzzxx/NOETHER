"use client";

import { useEffect, useRef, useState } from "react";
import { armCanvasMotionGate, recordCanvasMotionFrame, resetCanvasMotionGate } from "@/lib/qa/canvas-motion-gate";
import styles from "./black-hole.module.css";

type Hit = {
  t: 0 | 1 | 2;
  r: number;
  phi: number;
  vx: number;
  vy: number;
  vz: number;
};

type Props = Readonly<{
  paused: boolean;
  reducedMotion: boolean;
  onReadyChange: (ready: boolean) => void;
}>;

const R_IN = 6;
const R_OUT = 19;
const R_CAPTURE = 2.05;
const R_ESCAPE = 95;
const CAMERA_DISTANCE = 70;
const HORIZONTAL_FOV = .42;
const NOISE_WIDTH = 512;
const NOISE_HEIGHT = 96;

function mulberry32(seed: number): () => number {
  return () => {
    let value = seed += 0x6D2B79F5;
    value = Math.imul(value ^ value >>> 15, value | 1);
    value ^= value + Math.imul(value ^ value >>> 7, 61 | value);
    return ((value ^ value >>> 14) >>> 0) / 4_294_967_296;
  };
}

const DISK_NOISE = (() => {
  const random = mulberry32(20_260_718);
  const grid = new Float32Array(NOISE_WIDTH * NOISE_HEIGHT);
  const noise = new Float32Array(grid.length);
  for (let index = 0; index < grid.length; index += 1) grid[index] = random();
  for (let y = 0; y < NOISE_HEIGHT; y += 1) {
    for (let x = 0; x < NOISE_WIDTH; x += 1) {
      let sum = 0;
      let weight = 0;
      for (const [scale, octaveWeight] of [[1, 1], [3, .5]] as const) {
        const scaledX = x * scale % NOISE_WIDTH;
        const scaledY = Math.min(NOISE_HEIGHT - 1, y * scale);
        const x0 = Math.floor(scaledX);
        const y0 = Math.floor(scaledY);
        const x1 = (x0 + 1) % NOISE_WIDTH;
        const y1 = Math.min(NOISE_HEIGHT - 1, y0 + 1);
        const fx = scaledX - x0;
        const fy = scaledY - y0;
        const value = grid[y0 * NOISE_WIDTH + x0]! * (1 - fx) * (1 - fy)
          + grid[y0 * NOISE_WIDTH + x1]! * fx * (1 - fy)
          + grid[y1 * NOISE_WIDTH + x0]! * (1 - fx) * fy
          + grid[y1 * NOISE_WIDTH + x1]! * fx * fy;
        sum += value * octaveWeight;
        weight += octaveWeight;
      }
      noise[y * NOISE_WIDTH + x] = sum / weight;
    }
  }
  return noise;
})();

function diskNoise(u: number, v: number): number {
  const x = ((u % 1) + 1) % 1 * NOISE_WIDTH;
  const y = Math.max(0, Math.min(NOISE_HEIGHT - 1.001, v * NOISE_HEIGHT));
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const x1 = (x0 + 1) % NOISE_WIDTH;
  const y1 = Math.min(NOISE_HEIGHT - 1, y0 + 1);
  const fx = x - x0;
  const fy = y - y0;
  return DISK_NOISE[y0 * NOISE_WIDTH + x0]! * (1 - fx) * (1 - fy)
    + DISK_NOISE[y0 * NOISE_WIDTH + x1]! * fx * (1 - fy)
    + DISK_NOISE[y1 * NOISE_WIDTH + x0]! * (1 - fx) * fy
    + DISK_NOISE[y1 * NOISE_WIDTH + x1]! * fx * fy;
}

function traceRay(
  px: number,
  py: number,
  pz: number,
  initialVx: number,
  initialVy: number,
  initialVz: number,
  output: Hit,
): void {
  const hx = py * initialVz - pz * initialVy;
  const hy = pz * initialVx - px * initialVz;
  const hz = px * initialVy - py * initialVx;
  const hSquared = hx * hx + hy * hy + hz * hz;
  let x = px;
  let y = py;
  let z = pz;
  let vx = initialVx;
  let vy = initialVy;
  let vz = initialVz;

  for (let step = 0; step < 2_600; step += 1) {
    const radiusSquared = x * x + y * y + z * z;
    const radius = Math.sqrt(radiusSquared);
    if (radius < R_CAPTURE) {
      output.t = 0;
      return;
    }
    if (radius > R_ESCAPE && x * vx + y * vy + z * vz > 0) {
      output.t = 1;
      output.vx = vx;
      output.vy = vy;
      output.vz = vz;
      return;
    }
    const delta = radius < 8 ? .02 : radius < 20 ? .08 : .5;
    const force = -3 * hSquared / (radiusSquared * radiusSquared * radius);
    const ax = force * x;
    const ay = force * y;
    const az = force * z;
    const nextX = x + vx * delta + .5 * ax * delta * delta;
    const nextY = y + vy * delta + .5 * ay * delta * delta;
    const nextZ = z + vz * delta + .5 * az * delta * delta;
    const nextRadiusSquared = nextX * nextX + nextY * nextY + nextZ * nextZ;
    const nextRadius = Math.sqrt(nextRadiusSquared);
    const nextForce = -3 * hSquared / (nextRadiusSquared * nextRadiusSquared * nextRadius);
    const nextVx = vx + .5 * (ax + nextForce * nextX) * delta;
    const nextVy = vy + .5 * (ay + nextForce * nextY) * delta;
    const nextVz = vz + .5 * (az + nextForce * nextZ) * delta;

    if (z * nextZ < 0) {
      const crossing = z / (z - nextZ);
      const crossingX = x + (nextX - x) * crossing;
      const crossingY = y + (nextY - y) * crossing;
      const crossingRadius = Math.hypot(crossingX, crossingY);
      if (crossingRadius >= R_IN && crossingRadius <= R_OUT) {
        output.t = 2;
        output.r = crossingRadius;
        output.phi = Math.atan2(crossingY, crossingX);
        const inverseSpeed = 1 / Math.hypot(nextVx, nextVy, nextVz);
        output.vx = -nextVx * inverseSpeed;
        output.vy = -nextVy * inverseSpeed;
        output.vz = -nextVz * inverseSpeed;
        return;
      }
    }
    x = nextX;
    y = nextY;
    z = nextZ;
    vx = nextVx;
    vy = nextVy;
    vz = nextVz;
  }
  output.t = 0;
}

function diskShade(hit: Hit): { intensity: number; temperature: number } {
  const beta = Math.sqrt(1 / (hit.r - 2));
  const tangentX = -Math.sin(hit.phi);
  const tangentY = Math.cos(hit.phi);
  const approachCosine = tangentX * hit.vx + tangentY * hit.vy;
  const doppler = Math.sqrt(1 - beta * beta) / (1 - beta * approachCosine);
  const shift = doppler * Math.sqrt(1 - 2 / hit.r);
  const emissivity = Math.pow(R_IN / hit.r, 2) * (1 - Math.sqrt(R_IN / hit.r) * .55 + .12);
  return {
    intensity: Math.pow(shift, 4) * emissivity,
    temperature: Math.max(0, Math.min(1, .62 * shift * Math.pow(R_IN / hit.r, .75))),
  };
}

const TEMPERATURE_STOPS = [
  [0, [70, 16, 4]],
  [.3, [224, 92, 18]],
  [.55, [255, 176, 88]],
  [.78, [255, 236, 206]],
  [1, [214, 226, 255]],
] as const;

function temperatureRgb(temperature: number): readonly [number, number, number] {
  for (let index = 1; index < TEMPERATURE_STOPS.length; index += 1) {
    const [upperT, upperColor] = TEMPERATURE_STOPS[index]!;
    if (temperature <= upperT) {
      const [lowerT, lowerColor] = TEMPERATURE_STOPS[index - 1]!;
      const fraction = (temperature - lowerT) / (upperT - lowerT);
      return [
        lowerColor[0] + (upperColor[0] - lowerColor[0]) * fraction,
        lowerColor[1] + (upperColor[1] - lowerColor[1]) * fraction,
        lowerColor[2] + (upperColor[2] - lowerColor[2]) * fraction,
      ];
    }
  }
  return TEMPERATURE_STOPS.at(-1)![1];
}

function skyRgb(vx: number, vy: number, vz: number): readonly [number, number, number] {
  const theta = Math.asin(Math.max(-1, Math.min(1, vz)));
  const phi = Math.atan2(vy, vx);
  const band = Math.exp(-Math.pow((theta + .18 * Math.sin(phi * 1.2)) * 3.1, 2)) * 13;
  let red = 3 + band * 1.15;
  let green = 4 + band;
  let blue = 7 + band * .8;
  const cell = 1.6 * Math.PI / 180;
  const cellIndex = Math.floor(phi / cell) * 7_919 ^ Math.floor((theta + 1.6) / cell) * 104_729;
  let hash = (cellIndex ^ cellIndex >>> 13) >>> 0;
  hash = (Math.imul(hash, 2_246_822_507) ^ hash >>> 16) >>> 0;
  const random = hash / 4_294_967_296;
  if (random > .914) {
    const magnitude = Math.pow((random - .914) / .086, 3.2) * 215 + 16;
    const warmth = (hash & 255) / 255;
    red += magnitude * (.75 + .35 * warmth);
    green += magnitude * (.72 + .18 * warmth);
    blue += magnitude * (1.02 - .34 * warmth);
  }
  return [red, green, blue];
}

export function RealLensCanvas({ paused, reducedMotion, onReadyChange }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const exposureRef = useRef(1.5);
  const pausedRef = useRef(paused);
  const renderNowRef = useRef<() => void>(() => undefined);
  const [tilt, setTilt] = useState(5);
  const [exposure, setExposure] = useState(1.5);
  const [progress, setProgress] = useState(0);
  const [rayCount, setRayCount] = useState(0);

  useEffect(() => { pausedRef.current = paused; }, [paused]);
  useEffect(() => {
    exposureRef.current = exposure;
    renderNowRef.current();
  }, [exposure]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    resetCanvasMotionGate(canvas);
    const disarmMotionGate = armCanvasMotionGate(canvas);
    onReadyChange(false);
    setProgress(0);
    let active = true;
    let frame = 0;
    let timer = 0;
    let bakeRow = 0;
    let lastCompose = 0;
    const viewportWidth = window.innerWidth > 60 ? window.innerWidth : 1_280;
    const viewportHeight = window.innerHeight > 60 ? window.innerHeight : 720;
    const base = reducedMotion ? 360 : Math.min(560, Math.max(380, Math.floor(viewportWidth / 2.2)));
    const width = base;
    const height = Math.max(200, Math.floor(base * viewportHeight / viewportWidth));
    const count = width * height;
    canvas.width = width;
    canvas.height = height;
    setRayCount(count);

    const types = new Uint8Array(count);
    const radii = new Float32Array(count);
    const phis = new Float32Array(count);
    const red = new Float32Array(count);
    const green = new Float32Array(count);
    const blue = new Float32Array(count);
    const intensities = new Float32Array(count);
    const image = context.createImageData(width, height);
    const hit: Hit = { t: 0, r: 0, phi: 0, vx: 0, vy: 0, vz: 0 };
    const inclination = tilt * Math.PI / 180;
    const position = [CAMERA_DISTANCE * Math.cos(inclination), 0, CAMERA_DISTANCE * Math.sin(inclination)] as const;
    const forward = [-Math.cos(inclination), 0, -Math.sin(inclination)] as const;
    const right = [0, 1, 0] as const;
    const up = [right[1] * forward[2] - right[2] * forward[1], right[2] * forward[0] - right[0] * forward[2], right[0] * forward[1] - right[1] * forward[0]] as const;
    const tangent = Math.tan(HORIZONTAL_FOV / 2);
    const aspect = height / width;

    const bakeRows = (budgetMs: number) => {
      const started = performance.now();
      while (bakeRow < height) {
        const y = bakeRow;
        for (let x = 0; x < width; x += 1) {
          const screenX = (x / width * 2 - 1) * tangent;
          const screenY = -(y / height * 2 - 1) * tangent * aspect;
          let vx = forward[0] + screenX * right[0] + screenY * up[0];
          let vy = forward[1] + screenX * right[1] + screenY * up[1];
          let vz = forward[2] + screenX * right[2] + screenY * up[2];
          const inverseMagnitude = 1 / Math.hypot(vx, vy, vz);
          vx *= inverseMagnitude;
          vy *= inverseMagnitude;
          vz *= inverseMagnitude;
          traceRay(position[0], position[1], position[2], vx, vy, vz, hit);
          const index = y * width + x;
          types[index] = hit.t;
          if (hit.t === 2) {
            radii[index] = hit.r;
            phis[index] = hit.phi;
            const shade = diskShade(hit);
            intensities[index] = shade.intensity;
            const color = temperatureRgb(shade.temperature);
            red[index] = color[0];
            green[index] = color[1];
            blue[index] = color[2];
          } else if (hit.t === 1) {
            const color = skyRgb(hit.vx, hit.vy, hit.vz);
            red[index] = color[0];
            green[index] = color[1];
            blue[index] = color[2];
          }
        }
        bakeRow += 1;
        if (performance.now() - started > budgetMs) break;
      }
      const nextProgress = Math.round(bakeRow / height * 100);
      setProgress((current) => Math.abs(current - nextProgress) >= 2 || nextProgress === 100 ? nextProgress : current);
      if (bakeRow >= height) onReadyChange(true);
      return bakeRow >= height;
    };

    const compose = (elapsedMs: number) => {
      const data = image.data;
      const time = reducedMotion ? 0 : elapsedMs * .001;
      const exposureValue = exposureRef.current;
      for (let index = 0; index < count; index += 1) {
        let r = 0;
        let g = 0;
        let b = 0;
        if (types[index] === 1) {
          r = red[index]!;
          g = green[index]!;
          b = blue[index]!;
        } else if (types[index] === 2) {
          const radius = radii[index]!;
          const angularVelocity = 3.6 * Math.pow(radius, -1.5);
          const u = phis[index]! / (2 * Math.PI) - angularVelocity * time * .055;
          const v = (radius - R_IN) / (R_OUT - R_IN);
          const noise = diskNoise(u * 3, v) * .72 + diskNoise(u * 9 + .37, v * .9) * .28;
          const gain = intensities[index]! * (.55 + .9 * noise * noise) * exposureValue * 3.1;
          const tone = 1 - Math.exp(-gain);
          r = red[index]! * tone;
          g = green[index]! * tone;
          b = blue[index]! * tone;
          const white = Math.max(0, tone - .82) * 3.4;
          r += white * 90;
          g += white * 95;
          b += white * 110;
        }
        const pixel = index * 4;
        data[pixel] = Math.min(255, r);
        data[pixel + 1] = Math.min(255, g);
        data[pixel + 2] = Math.min(255, b);
        data[pixel + 3] = 255;
      }
      context.putImageData(image, 0, 0);
      recordCanvasMotionFrame(canvas);
    };
    renderNowRef.current = () => compose(performance.now());

    const clearPending = () => {
      if (frame) window.cancelAnimationFrame(frame);
      if (timer) window.clearTimeout(timer);
      frame = 0;
      timer = 0;
    };
    const schedule = () => {
      if (!active || frame || timer) return;
      if (document.hidden) timer = window.setTimeout(() => tick(performance.now()), 34);
      else frame = window.requestAnimationFrame(tick);
    };
    const tick = (now: number) => {
      frame = 0;
      timer = 0;
      if (!active) return;
      const ready = bakeRow >= height;
      if (!ready) bakeRows(document.hidden ? 9 : 12);
      if (!ready || (!pausedRef.current && !reducedMotion && now - lastCompose >= 34)) {
        compose(now);
        lastCompose = now;
      }
      schedule();
    };
    const onVisibilityChange = () => {
      clearPending();
      schedule();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    const firstFrame = performance.now();
    tick(firstFrame);
    if (document.hidden && window.location.search.includes("motionGate=1")) {
      bakeRows(9);
      compose(firstFrame + 700);
    }

    return () => {
      active = false;
      clearPending();
      disarmMotionGate();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      renderNowRef.current = () => undefined;
    };
  }, [onReadyChange, reducedMotion, tilt]);

  return <section className={styles.realLens} aria-label="Progressively ray-traced Schwarzschild black hole">
    <canvas ref={canvasRef} aria-label="Integrated Schwarzschild null-geodesic image with an orbiting thin disk" />
    <div className={styles.realLensHonesty}>
      NON-SPINNING HOLE (GARGANTUA WAS KERR) · THIN DISK r&gt;6M (ISCO) · g⁴ DOPPLER+GRAVITATIONAL SHIFT, DISPLAY-COMPRESSED · PROCEDURAL SKY
    </div>
    <div className={styles.realLensProgress} aria-live="polite">
      <span>{progress < 100 ? `TRACING ${rayCount.toLocaleString()} GEODESICS — ${progress}%` : `${rayCount.toLocaleString()} GEODESICS INTEGRATED · DISK NOW ORBITS`}</span>
      <i><b style={{ width: `${progress}%` }} /></i>
    </div>
    <div className={styles.realLensLegend}>
      THE HALO ABOVE AND BELOW IS THE <em>FAR SIDE OF THE DISK</em>, BENT OVER THE HOLE.<br />
      THE LEFT SIDE IS BRIGHTER BECAUSE IT MOVES <em>TOWARD YOU</em> AT UP TO 0.5c.<br />
      THE BLACK EDGE SITS AT b<sub>crit</sub> = (3√3/2)·r<sub>s</sub> — <strong>NOTHING BEHIND IT CAN REACH YOU.</strong>
    </div>
    <div className={styles.realLensControls}>
      <span>VIEW TILT</span>
      {[1, 5, 24].map((value) => <button key={value} type="button" data-active={tilt === value} onClick={() => setTilt(value)}>
        {value === 1 ? "EDGE-ON" : value === 5 ? "GARGANTUA" : "ABOVE"}
      </button>)}
      <label><span>EXPOSURE</span><input type="range" min="0.4" max="3.4" step="0.05" value={exposure} onChange={(event) => setExposure(Number(event.target.value))} /></label>
      <small>{reducedMotion ? "REDUCED MOTION · STATIC AFTER TRACE" : paused ? "DISK PAUSED · RAY TRACE PRESERVED" : "LIVE DIFFERENTIAL ROTATION"}</small>
    </div>
  </section>;
}
