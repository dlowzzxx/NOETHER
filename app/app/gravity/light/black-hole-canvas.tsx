"use client";

import { useEffect, useRef } from "react";
import type { LightRayTrace } from "@/lib/gravity";
import { armCanvasMotionGate, recordCanvasMotionFrame, resetCanvasMotionGate } from "@/lib/qa/canvas-motion-gate";
import { startVisibilitySafeLoop } from "@/lib/qa/visibility-safe-loop";

interface Props {
  readonly scene: number;
  readonly inclinationDeg: number;
  readonly showLabels: boolean;
  readonly traces: readonly LightRayTrace[];
  readonly reducedMotion: boolean;
  readonly paused: boolean;
  readonly aimImpactParameterRs: number;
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
  radius: 1.03 + ((index * 53) % 89) / 88 * .34,
  angle: ((index * 149) % 360) * Math.PI / 180,
  phase: ((index * 31) % 100) / 100 * Math.PI * 2,
  speed: .72 + ((index * 19) % 17) / 17 * .7,
}));

const FLASH_RAYS = Array.from({ length: 54 }, (_, index) => ({
  angle: index / 54 * Math.PI * 2 + ((index * 17) % 13) * .015,
  reach: .55 + ((index * 29) % 23) / 23 * .7,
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

function drawHorizonDiagram(
  context: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  horizonPx: number,
  time: number,
) {
  const breathing = 1 + Math.sin(time * .0012) * .015;
  const veil = context.createRadialGradient(
    centerX,
    centerY,
    horizonPx * .35,
    centerX,
    centerY,
    horizonPx * 3.4,
  );
  veil.addColorStop(0, "rgba(0,0,0,1)");
  veil.addColorStop(.42, "rgba(0,0,0,.96)");
  veil.addColorStop(1, "rgba(0,0,0,0)");
  context.fillStyle = veil;
  context.beginPath();
  context.arc(centerX, centerY, horizonPx * 3.4, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#000";
  context.beginPath();
  context.arc(centerX, centerY, horizonPx * breathing, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = "rgba(143,160,171,.82)";
  context.lineWidth = 1.2;
  context.stroke();

  context.strokeStyle = `rgba(240,201,106,${.38 + .18 * Math.sin(time * .0016)})`;
  context.setLineDash([3, 6]);
  context.beginPath();
  context.arc(centerX, centerY, horizonPx * 1.5, 0, Math.PI * 2);
  context.stroke();
  context.setLineDash([]);
}

function drawCausalCones(
  context: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  horizonPx: number,
  time: number,
) {
  const teachingReveal = clamp(time / 5_500, 0, 1);
  for (let index = 0; index < 5; index += 1) {
    const radius = horizonPx * (4.3 - index * .68);
    const x = centerX + radius;
    const inward = clamp(horizonPx / radius, .12, 1);
    const tiltAmount = inward * 1.2 * (.28 + .72 * teachingReveal);
    const tilt = Math.PI - tiltAmount;
    const opening = .62 - inward * .32;
    context.strokeStyle = radius < horizonPx * 1.3 ? COLORS.vermilion : index > 2 ? COLORS.amber : COLORS.paper;
    context.lineWidth = 2;
    for (const sign of [-1, 1]) {
      const angle = tilt + sign * opening + Math.sin(time * .0014 + index) * .025;
      const rayLength = horizonPx * 1.3;
      const endX = x + Math.cos(angle) * rayLength;
      const endY = centerY + Math.sin(angle) * rayLength;
      context.beginPath();
      context.moveTo(x, centerY);
      context.lineTo(endX, endY);
      context.stroke();

      const travel = (time * .00034 + index * .17 + (sign > 0 ? .11 : .61)) % 1;
      context.fillStyle = radius < horizonPx * 1.3 ? COLORS.vermilion : COLORS.paper;
      context.beginPath();
      context.arc(x + (endX - x) * travel, centerY + (endY - centerY) * travel, 2.2, 0, Math.PI * 2);
      context.fill();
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
    const cycle = (time * .00028 * pair.speed + pair.phase / (Math.PI * 2)) % 1;
    const fade = Math.sin(cycle * Math.PI);
    if (fade < .16) continue;
    const inwardRadius = Math.max(.4, pair.radius - cycle * .72) * horizonPx;
    const outwardRadius = (pair.radius + cycle * 2.5) * horizonPx;
    const inwardX = centerX + Math.cos(pair.angle) * inwardRadius;
    const inwardY = centerY + Math.sin(pair.angle) * inwardRadius;
    const outwardX = centerX + Math.cos(pair.angle) * outwardRadius;
    const outwardY = centerY + Math.sin(pair.angle) * outwardRadius;

    context.strokeStyle = `rgba(143,160,171,${fade * .22})`;
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(inwardX, inwardY);
    context.lineTo(outwardX, outwardY);
    context.stroke();
    context.fillStyle = `rgba(255,113,91,${fade * .82})`;
    context.beginPath();
    context.arc(inwardX, inwardY, 2.2, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = `rgba(215,245,66,${fade * .82})`;
    context.beginPath();
    context.arc(outwardX, outwardY, 2.2, 0, Math.PI * 2);
    context.fill();
  }
}

function drawCmbFlow(
  context: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  horizonPx: number,
  time: number,
) {
  for (let index = 0; index < 18; index += 1) {
    const angle = index / 18 * Math.PI * 2 + time * .000035;
    const travel = (time * .00013 + index / 18) % 1;
    const radius = horizonPx * (5.7 - 4.5 * travel);
    const alpha = clamp(1 - Math.max(0, travel - .78) / .22, 0, 1);
    context.fillStyle = `rgba(113,146,255,${.22 + alpha * .58})`;
    context.beginPath();
    context.arc(centerX + Math.cos(angle) * radius, centerY + Math.sin(angle) * radius, 1.7 + travel * 1.2, 0, Math.PI * 2);
    context.fill();
  }
  const outgoingTravel = (time * .000045) % 1;
  const outgoingRadius = horizonPx * (1.08 + outgoingTravel * 3.5);
  context.fillStyle = `rgba(240,201,106,${.75 * Math.sin(outgoingTravel * Math.PI)})`;
  context.beginPath();
  context.arc(centerX - outgoingRadius, centerY - outgoingRadius * .24, 2, 0, Math.PI * 2);
  context.fill();
}

function drawEvaporationCurve(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number,
) {
  const left = width * .16;
  const top = height * .2;
  const curveWidth = width * .58;
  const curveHeight = height * .48;
  const progress = clamp(time / 11_500, 0, 1);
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
  const endIndex = Math.max(2, Math.floor(220 * progress));
  let finalX = left;
  let finalY = top;
  for (let index = 0; index <= endIndex; index += 1) {
    const t = index / 220;
    const mass = Math.pow(Math.max(0, 1 - Math.pow(t, 6)), 1 / 3);
    const x = left + t * curveWidth;
    const y = top + (1 - mass) * curveHeight;
    if (index === 0) context.moveTo(x, y);
    else context.lineTo(x, y);
    finalX = x;
    finalY = y;
  }
  context.stroke();
  context.fillStyle = COLORS.vermilion;
  context.beginPath();
  context.arc(finalX, finalY, 4, 0, Math.PI * 2);
  context.fill();
  text(context, "MASS", left - 8, top - 16, COLORS.muted, "left", 12);
  text(context, "TIME (LOG) → ~10⁶⁷ YEARS", left + curveWidth / 2, top + curveHeight + 30, COLORS.muted, "center", 12);
  text(context, "SMALLER → HOTTER → FASTER", left + curveWidth * .72, top + curveHeight * .32, COLORS.amber, "center", 14);

  const mass = Math.pow(Math.max(0, 1 - Math.pow(progress, 6)), 1 / 3);
  const holeX = width * .80;
  const holeY = height * .39;
  const holeRadius = Math.max(2, Math.min(width, height) * .085 * mass);
  const heat = clamp((1 / Math.max(.035, mass) - 1) / 18, 0, 1);
  const glow = context.createRadialGradient(holeX, holeY, holeRadius, holeX, holeY, holeRadius + 34 + heat * 120);
  glow.addColorStop(0, `rgba(255,239,190,${.22 + heat * .72})`);
  glow.addColorStop(.3, `rgba(255,113,91,${heat * .34})`);
  glow.addColorStop(1, "rgba(255,113,91,0)");
  context.fillStyle = glow;
  context.beginPath();
  context.arc(holeX, holeY, holeRadius + 34 + heat * 120, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#000";
  context.beginPath();
  context.arc(holeX, holeY, holeRadius, 0, Math.PI * 2);
  context.fill();

  if (progress > .92) {
    const flash = clamp((progress - .92) / .08, 0, 1);
    context.save();
    context.translate(holeX, holeY);
    context.strokeStyle = `rgba(255,239,190,${.9 * (1 - flash * .45)})`;
    for (const ray of FLASH_RAYS) {
      const inner = 8 + flash * 12;
      const outer = 26 + flash * Math.min(width, height) * .34 * ray.reach;
      context.beginPath();
      context.moveTo(Math.cos(ray.angle) * inner, Math.sin(ray.angle) * inner);
      context.lineTo(Math.cos(ray.angle) * outer, Math.sin(ray.angle) * outer);
      context.stroke();
    }
    context.restore();
    context.fillStyle = `rgba(255,255,238,${.15 * Math.sin(flash * Math.PI)})`;
    context.fillRect(0, 0, width, height);
    text(context, "FINAL FLASH · PREDICTED, NOT OBSERVED", holeX, holeY + Math.min(width, height) * .25, COLORS.amber, "center", 13);
  }
}

function drawTraces(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  centerX: number,
  centerY: number,
  traces: readonly LightRayTrace[],
  time: number,
  aimImpactParameterRs: number,
) {
  const scale = Math.min(width / 104, height / 66);
  const aimY = centerY - aimImpactParameterRs * 2 * scale;
  context.strokeStyle = "rgba(240,201,106,.56)";
  context.setLineDash([5, 6]);
  context.beginPath();
  context.moveTo(0, aimY);
  context.lineTo(Math.min(centerX * .44, 170), aimY);
  context.stroke();
  context.setLineDash([]);
  text(context, "YOUR AIM", 20, aimY - 9, COLORS.amber, "left", 11);

  for (let traceIndex = 0; traceIndex < traces.length; traceIndex += 1) {
    const trace = traces[traceIndex]!;
    const isDemoSequence = traces.length <= 3;
    const isLatest = traceIndex === traces.length - 1;
    const reveal = isDemoSequence
      ? clamp((time - traceIndex * 1_050) / 2_700, .02, 1)
      : isLatest
        ? clamp(time / 2_900, .02, 1)
        : 1;
    const end = Math.max(2, Math.floor(trace.points.length * reveal));
    context.strokeStyle = trace.outcome === "captured" ? COLORS.vermilion : COLORS.lime;
    context.globalAlpha = isLatest ? .98 : .48;
    context.lineWidth = isLatest ? 2.5 : 1.4;
    context.beginPath();
    for (let index = 0; index < end; index += 1) {
      const point = trace.points[index]!;
      const x = centerX + point.xM * scale;
      const y = centerY + point.yM * scale;
      if (index === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    }
    context.stroke();
    const head = trace.points[Math.min(end - 1, trace.points.length - 1)];
    if (head && reveal < 1) {
      context.fillStyle = COLORS.paper;
      context.beginPath();
      context.arc(centerX + head.xM * scale, centerY + head.yM * scale, 3.2, 0, Math.PI * 2);
      context.fill();
    }
    context.globalAlpha = 1;
  }
}

export function BlackHoleCanvas({
  scene,
  inclinationDeg,
  showLabels,
  traces,
  reducedMotion,
  paused,
  aimImpactParameterRs,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneElapsedRef = useRef(0);
  const traceElapsedRef = useRef(0);
  const lastFrameRef = useRef<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    return canvas ? armCanvasMotionGate(canvas) : undefined;
  }, []);

  useEffect(() => {
    sceneElapsedRef.current = 0;
    lastFrameRef.current = null;
    if (scene === 6) traceElapsedRef.current = 0;
    resetCanvasMotionGate(canvasRef.current);
  }, [scene]);

  useEffect(() => {
    traceElapsedRef.current = 0;
  }, [traces]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    const paint = (now: number) => {
      const previous = lastFrameRef.current ?? now;
      const delta = Math.min(80, Math.max(0, now - previous));
      lastFrameRef.current = now;
      if (!paused && !reducedMotion) {
        sceneElapsedRef.current += delta;
        if (scene === 6) traceElapsedRef.current += delta;
      }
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
      const elapsed = reducedMotion ? 12_000 : sceneElapsedRef.current;
      const traceElapsed = reducedMotion ? 12_000 : traceElapsedRef.current;
      const centerX = width * (scene === 4 ? .76 : .57);
      const centerY = height * .49;
      const rayScale = Math.min(width / 104, height / 66);
      const horizonPx = scene === 6 ? rayScale * 2 : clamp(Math.min(width, height) * .075, 42, 86);

      context.fillStyle = "#030609";
      context.fillRect(0, 0, width, height);
      drawStars(context, width, height, centerX, centerY, horizonPx, elapsed);
      if (scene === 1 || scene === 5) {
        drawAccretionSystem(context, width, height, centerX, centerY, horizonPx, inclinationDeg, elapsed, showLabels && scene === 1);
      } else if (scene !== 4) {
        drawHorizonDiagram(context, centerX, centerY, horizonPx, elapsed);
      }

      if (scene === 0) drawCausalCones(context, centerX, centerY, horizonPx, elapsed);
      if (scene === 2) drawPairs(context, centerX, centerY, horizonPx, elapsed);
      if (scene === 3) drawCmbFlow(context, centerX, centerY, horizonPx, elapsed);
      if (scene === 4) drawEvaporationCurve(context, width, height, elapsed);
      if (scene === 6) drawTraces(context, width, height, centerX, centerY, traces, traceElapsed, aimImpactParameterRs);

      if (showLabels && scene === 0 && width > 700) {
        text(context, "FUTURES STILL OPEN", centerX + horizonPx * 4.2, centerY + 34, COLORS.muted, "center", 12);
        text(context, "ALL FUTURES POINT IN", centerX + horizonPx * 1.2, centerY + 58, COLORS.vermilion, "center", 12);
      }
      if (scene === 2) text(context, "PAIR-SPLITTING CARTOON · HEURISTIC", centerX, centerY + horizonPx * 4.4, COLORS.amber, "center", 13);
      if (scene === 6 && traces.length > 0) {
        text(context, "ESCAPED", 24, height - 42, COLORS.lime, "left", 13);
        text(context, "CAPTURED", 122, height - 42, COLORS.vermilion, "left", 13);
      }

      recordCanvasMotionFrame(canvas);

    };
    return startVisibilitySafeLoop(paint);
  }, [aimImpactParameterRs, inclinationDeg, paused, reducedMotion, scene, showLabels, traces]);

  return <canvas ref={canvasRef} aria-hidden="true" />;
}
