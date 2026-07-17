"use client";

import { useEffect, useRef } from "react";
import type { LightRayTrace } from "@/lib/gravity";

interface Props {
  readonly scene: number;
  readonly inclinationDeg: number;
  readonly showLabels: boolean;
  readonly traces: readonly LightRayTrace[];
  readonly reducedMotion: boolean;
}

const COLORS = {
  paper: "#f2eee4",
  amber: "#f0c96a",
  blue: "#7192ff",
  lime: "#d7f542",
  vermilion: "#ff715b",
  muted: "#8fa0ab",
};

const STARS = Array.from({ length: 360 }, (_, index) => ({
  angle: ((index * 137.508) % 360) * Math.PI / 180,
  radius: .08 + ((index * 73) % 100) / 100 * .67,
  size: .45 + ((index * 29) % 11) / 10,
  phase: ((index * 41) % 100) / 100 * Math.PI * 2,
}));

const DISK_PARTICLES = Array.from({ length: 720 }, (_, index) => ({
  // A thin circular disk around a Schwarzschild hole begins at the ISCO:
  // r = 6M = 3 r_s. Plunging-region emission is deliberately not modeled.
  radius: 3.05 + Math.pow(((index * 67) % 719) / 718, .72) * 4.8,
  angle: ((index * 137.508) % 360) * Math.PI / 180,
  width: .55 + ((index * 17) % 13) / 13 * 1.8,
}));

const PAIRS = Array.from({ length: 90 }, (_, index) => ({
  radius: 1.15 + ((index * 53) % 89) / 88 * 2.7,
  angle: ((index * 149) % 360) * Math.PI / 180,
  phase: ((index * 31) % 100) / 100 * Math.PI * 2,
}));

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.max(minimum, Math.min(maximum, value));
}

function text(
  context: CanvasRenderingContext2D,
  value: string,
  x: number,
  y: number,
  color = COLORS.paper,
  align: CanvasTextAlign = "left",
  size = 13,
) {
  context.fillStyle = color;
  context.font = `${size}px "IBM Plex Mono", Consolas, monospace`;
  context.textAlign = align;
  context.fillText(value, x, y);
  context.textAlign = "left";
}

function diskColor(radiusRs: number, alpha: number): string {
  const heat = clamp((7.85 - radiusRs) / 4.8, 0, 1);
  const red = Math.round(255);
  const green = Math.round(82 + heat * 168);
  const blue = Math.round(44 + heat * 185);
  return `rgba(${red},${green},${blue},${alpha})`;
}

function drawStars(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  centerX: number,
  centerY: number,
  horizonPx: number,
  time: number,
) {
  const maximum = Math.max(width, height) * .78;
  for (const star of STARS) {
    let radius = horizonPx * 2.4 + star.radius * maximum;
    const lens = horizonPx * 5.2 / radius;
    radius += horizonPx * 1.9 * lens * lens;
    const x = centerX + Math.cos(star.angle) * radius;
    const y = centerY + Math.sin(star.angle) * radius;
    const twinkle = .55 + .45 * Math.sin(time * .001 + star.phase);
    context.fillStyle = `rgba(242,238,228,${.08 + .24 * twinkle})`;
    context.fillRect(x, y, star.size, star.size);
  }
}

function drawDiskHalf(
  context: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  horizonPx: number,
  flatten: number,
  time: number,
  front: boolean,
) {
  const rotation = time * (front ? .00012 : .0001);
  for (const particle of DISK_PARTICLES) {
    const angularSpeed = .5 / Math.pow(particle.radius, 1.5);
    const angle = particle.angle + rotation * angularSpeed * 24;
    const isFront = Math.sin(angle) >= 0;
    if (isFront !== front) continue;
    const radiusPx = particle.radius * horizonPx;
    const x = centerX + Math.cos(angle) * radiusPx;
    let y = centerY + Math.sin(angle) * radiusPx * flatten;
    if (!front) {
      const nearShadow = clamp(1 - Math.abs(x - centerX) / (horizonPx * 3.2), 0, 1);
      y -= nearShadow * horizonPx * .7 * (1 - flatten);
    }
    const approaching = clamp(.5 + .5 * Math.cos(angle), 0, 1);
    const alpha = front ? .22 + approaching * .62 : .12 + approaching * .34;
    context.fillStyle = diskColor(particle.radius, alpha);
    context.beginPath();
    context.ellipse(x, y, particle.width * (1 + approaching), particle.width * .72, 0, 0, Math.PI * 2);
    context.fill();
  }
}

function drawAccretionSystem(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  centerX: number,
  centerY: number,
  horizonPx: number,
  inclinationDeg: number,
  time: number,
  showLabels: boolean,
) {
  const flatten = Math.max(.12, Math.cos(inclinationDeg * Math.PI / 180));
  const criticalShadowRs = 3 * Math.sqrt(3) / 2;
  drawDiskHalf(context, centerX, centerY, horizonPx, flatten, time, false);

  const lensed = context.createRadialGradient(
    centerX,
    centerY,
    horizonPx * 2.18,
    centerX,
    centerY,
    horizonPx * 3.02,
  );
  lensed.addColorStop(0, "rgba(255,232,194,0)");
  lensed.addColorStop(.48, "rgba(255,214,142,.34)");
  lensed.addColorStop(.62, "rgba(255,130,72,.11)");
  lensed.addColorStop(1, "rgba(255,113,91,0)");
  context.fillStyle = lensed;
  context.beginPath();
  context.arc(centerX, centerY, horizonPx * 3.05, 0, Math.PI * 2);
  context.fill();

  const shadow = context.createRadialGradient(
    centerX,
    centerY,
    horizonPx * 2.3,
    centerX,
    centerY,
    horizonPx * 2.78,
  );
  shadow.addColorStop(0, "rgba(0,0,0,1)");
  shadow.addColorStop(.72, "rgba(0,0,0,1)");
  shadow.addColorStop(1, "rgba(0,0,0,0)");
  context.fillStyle = shadow;
  context.beginPath();
  context.arc(centerX, centerY, horizonPx * 2.8, 0, Math.PI * 2);
  context.fill();

  context.strokeStyle = "rgba(255,238,205,.88)";
  context.lineWidth = 1.15;
  context.beginPath();
  context.arc(centerX, centerY, horizonPx * criticalShadowRs, 0, Math.PI * 2);
  context.stroke();

  context.fillStyle = "#000";
  context.beginPath();
  context.arc(centerX, centerY, horizonPx * criticalShadowRs, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = "rgba(255,238,205,.88)";
  context.stroke();

  drawDiskHalf(context, centerX, centerY, horizonPx, flatten, time, true);

  if (showLabels && width > 760) {
    context.strokeStyle = "rgba(240,201,106,.55)";
    context.setLineDash([5, 6]);
    context.beginPath();
    context.arc(centerX, centerY, horizonPx * criticalShadowRs, 0, Math.PI * 2);
    context.stroke();
    context.setLineDash([]);
    text(context, "CAPTURE SHADOW · bcrit ≈ 2.60 rₛ", centerX + horizonPx * 2.75, centerY - horizonPx * 1.8, COLORS.amber, "left", 12);
    text(context, "HORIZON SCALE · rₛ (NOT DIRECTLY VISIBLE)", centerX + horizonPx * 2.75, centerY - horizonPx * 1.35, COLORS.muted, "left", 12);
    text(context, "DISK INNER EDGE · ISCO = 3 rₛ", centerX - horizonPx * 5.2, centerY + horizonPx * 2.25 * flatten + 34, COLORS.paper, "left", 12);
    text(context, "APPROACHING SIDE · BRIGHTER (QUALITATIVE)", centerX - horizonPx * 5.2, centerY + horizonPx * 2.25 * flatten + 54, COLORS.paper, "left", 12);
  }
}

function drawCausalCones(
  context: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  horizonPx: number,
) {
  for (let index = 0; index < 5; index += 1) {
    const radius = horizonPx * (4.3 - index * .68);
    const x = centerX + radius;
    const inward = clamp(horizonPx / radius, .12, 1);
    const tilt = Math.PI - inward * 1.2;
    const opening = .62 - inward * .32;
    context.strokeStyle = radius < horizonPx * 1.3 ? COLORS.vermilion : index > 2 ? COLORS.amber : COLORS.paper;
    context.lineWidth = 2;
    for (const sign of [-1, 1]) {
      const angle = tilt + sign * opening;
      context.beginPath();
      context.moveTo(x, centerY);
      context.lineTo(x + Math.cos(angle) * horizonPx * 1.3, centerY + Math.sin(angle) * horizonPx * 1.3);
      context.stroke();
    }
    context.fillStyle = COLORS.paper;
    context.beginPath();
    context.arc(x, centerY, 3, 0, Math.PI * 2);
    context.fill();
  }
}

function drawPairs(
  context: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  horizonPx: number,
  time: number,
) {
  for (const pair of PAIRS) {
    const life = .5 + .5 * Math.sin(time * .0018 + pair.phase);
    if (life < .46) continue;
    const radius = pair.radius * horizonPx;
    const x = centerX + Math.cos(pair.angle) * radius;
    const y = centerY + Math.sin(pair.angle) * radius;
    context.fillStyle = `rgba(240,201,106,${life * .7})`;
    context.fillRect(x - 4, y, 3, 3);
    context.fillStyle = `rgba(113,146,255,${life * .7})`;
    context.fillRect(x + 4, y, 3, 3);
  }
}

function drawEvaporationCurve(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
) {
  const left = width * .16;
  const top = height * .2;
  const curveWidth = width * .58;
  const curveHeight = height * .48;
  context.strokeStyle = "rgba(143,160,171,.42)";
  context.lineWidth = 1;
  context.beginPath();
  context.moveTo(left, top);
  context.lineTo(left, top + curveHeight);
  context.lineTo(left + curveWidth, top + curveHeight);
  context.stroke();
  context.strokeStyle = COLORS.vermilion;
  context.lineWidth = 3;
  context.beginPath();
  for (let index = 0; index <= 220; index += 1) {
    const t = index / 220;
    const mass = Math.pow(Math.max(0, 1 - Math.pow(t, 6)), 1 / 3);
    const x = left + t * curveWidth;
    const y = top + (1 - mass) * curveHeight;
    if (index === 0) context.moveTo(x, y);
    else context.lineTo(x, y);
  }
  context.stroke();
  text(context, "MASS", left - 8, top - 16, COLORS.muted, "left", 12);
  text(context, "TIME (LOG) → ~10⁶⁷ YEARS", left + curveWidth / 2, top + curveHeight + 30, COLORS.muted, "center", 12);
  text(context, "SMALLER → HOTTER → FASTER", left + curveWidth * .72, top + curveHeight * .32, COLORS.amber, "center", 14);
}

function drawTraces(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  centerX: number,
  centerY: number,
  traces: readonly LightRayTrace[],
  time: number,
) {
  const scale = Math.min(width / 104, height / 66);
  for (let traceIndex = 0; traceIndex < traces.length; traceIndex += 1) {
    const trace = traces[traceIndex]!;
    const reveal = clamp((time * .00022 - traceIndex * .12), .08, 1);
    const end = Math.max(2, Math.floor(trace.points.length * reveal));
    context.strokeStyle = trace.outcome === "captured" ? COLORS.vermilion : COLORS.lime;
    context.globalAlpha = traceIndex === traces.length - 1 ? .98 : .48;
    context.lineWidth = traceIndex === traces.length - 1 ? 2.5 : 1.4;
    context.beginPath();
    for (let index = 0; index < end; index += 1) {
      const point = trace.points[index]!;
      const x = centerX + point.xM * scale;
      const y = centerY + point.yM * scale;
      if (index === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    }
    context.stroke();
    context.globalAlpha = 1;
  }
}

export function BlackHoleCanvas({ scene, inclinationDeg, showLabels, traces, reducedMotion }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneStartedRef = useRef(0);

  useEffect(() => { sceneStartedRef.current = performance.now(); }, [scene]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;
    let frame = 0;

    const paint = (now: number) => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const pixelWidth = Math.max(1, Math.round(rect.width * dpr));
      const pixelHeight = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
      }
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      const width = rect.width;
      const height = rect.height;
      const elapsed = reducedMotion ? 4_000 : now - sceneStartedRef.current;
      const centerX = width * (scene === 4 ? .76 : .57);
      const centerY = height * .49;
      const rayScale = Math.min(width / 104, height / 66);
      const horizonPx = scene === 6 ? rayScale * 2 : clamp(Math.min(width, height) * .075, 42, 86);

      context.fillStyle = "#030609";
      context.fillRect(0, 0, width, height);
      drawStars(context, width, height, centerX, centerY, horizonPx, now);
      drawAccretionSystem(context, width, height, centerX, centerY, horizonPx, inclinationDeg, now, showLabels && scene === 1);

      if (scene === 0) drawCausalCones(context, centerX, centerY, horizonPx);
      if (scene === 2) drawPairs(context, centerX, centerY, horizonPx, now);
      if (scene === 4) drawEvaporationCurve(context, width, height);
      if (scene === 6) drawTraces(context, width, height, centerX, centerY, traces, elapsed);

      if (showLabels && scene === 0 && width > 700) {
        text(context, "FUTURES STILL OPEN", centerX + horizonPx * 4.2, centerY + 34, COLORS.muted, "center", 12);
        text(context, "ALL FUTURES POINT IN", centerX + horizonPx * 1.2, centerY + 58, COLORS.vermilion, "center", 12);
      }
      if (scene === 2) text(context, "PAIR-SPLITTING CARTOON · HEURISTIC", centerX, centerY + horizonPx * 4.4, COLORS.amber, "center", 13);
      if (scene === 6 && traces.length > 0) {
        text(context, "ESCAPED", 24, height - 42, COLORS.lime, "left", 13);
        text(context, "CAPTURED", 122, height - 42, COLORS.vermilion, "left", 13);
      }

      frame = window.requestAnimationFrame(paint);
    };
    frame = window.requestAnimationFrame(paint);
    return () => window.cancelAnimationFrame(frame);
  }, [inclinationDeg, reducedMotion, scene, showLabels, traces]);

  return <canvas ref={canvasRef} aria-hidden="true" />;
}
