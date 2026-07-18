"use client";

import { useEffect, useRef } from "react";
import { DESIGN_COLORS } from "@/lib/design/tokens";
import { recordCanvasMotionFrame } from "@/lib/qa/canvas-motion-gate";
import styles from "./black-hole.module.css";

export type SignalMode = "none" | "outside" | "inside" | "ftl";

type Props = Readonly<{
  descentProgress: number;
  signal: SignalMode;
  signalProgress: number;
  showSpeculation: boolean;
}>;

type Point = readonly [number, number];

function interpolatePath(points: readonly Point[], progress: number): Point {
  const clamped = Math.max(0, Math.min(1, progress));
  const lengths: number[] = [];
  let total = 0;
  for (let index = 1; index < points.length; index += 1) {
    const prior = points[index - 1]!;
    const current = points[index]!;
    const length = Math.hypot(current[0] - prior[0], current[1] - prior[1]);
    lengths.push(length);
    total += length;
  }
  let target = total * clamped;
  for (let index = 0; index < lengths.length; index += 1) {
    const length = lengths[index]!;
    if (target <= length) {
      const start = points[index]!;
      const end = points[index + 1]!;
      const fraction = length === 0 ? 0 : target / length;
      return [start[0] + (end[0] - start[0]) * fraction, start[1] + (end[1] - start[1]) * fraction];
    }
    target -= length;
  }
  return points.at(-1)!;
}

function strokePartial(context: CanvasRenderingContext2D, points: readonly Point[], progress: number): void {
  context.beginPath();
  context.moveTo(points[0]![0], points[0]![1]);
  const end = interpolatePath(points, progress);
  const clamped = Math.max(0, Math.min(1, progress));
  const segmentFloat = clamped * (points.length - 1);
  const fullSegments = Math.floor(segmentFloat);
  for (let index = 1; index <= fullSegments && index < points.length; index += 1) context.lineTo(points[index]![0], points[index]![1]);
  context.lineTo(end[0], end[1]);
  context.stroke();
}

export function PenroseDescent({ descentProgress, signal, signalProgress, showSpeculation }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const draw = () => {
      const bounds = canvas.getBoundingClientRect();
      const scale = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(2, Math.round(bounds.width * scale));
      canvas.height = Math.max(2, Math.round(bounds.height * scale));
      const context = canvas.getContext("2d");
      if (!context) return;
      context.setTransform(scale, 0, 0, scale, 0, 0);
      const width = bounds.width;
      const height = bounds.height;
      context.clearRect(0, 0, width, height);
      context.fillStyle = "#03070a";
      context.fillRect(0, 0, width, height);

      const compact = width < 720;
      const left = compact ? 34 : width * .14;
      const right = compact ? width - 28 : width * .76;
      const top = compact ? 58 : height * .09;
      const bottom = compact ? height - 62 : height * .89;
      const horizonStart: Point = [left + (right - left) * .20, bottom - (bottom - top) * .12];
      const horizonEnd: Point = [left + (right - left) * .52, top + (bottom - top) * .18];
      const outerFuture: Point = [right, top + (bottom - top) * .18];
      const outerPast: Point = [right, bottom - (bottom - top) * .12];
      const singularityLeft: Point = [left + (right - left) * .20, top + (bottom - top) * .18];
      const singularityRight: Point = [left + (right - left) * .52, top + (bottom - top) * .18];

      context.lineWidth = 1.2;
      context.strokeStyle = "#3a4b54";
      context.setLineDash([]);
      context.beginPath();
      context.moveTo(horizonStart[0], horizonStart[1]);
      context.lineTo(outerPast[0], outerPast[1]);
      context.lineTo(outerFuture[0], outerFuture[1]);
      context.lineTo(horizonEnd[0], horizonEnd[1]);
      context.stroke();

      context.strokeStyle = DESIGN_COLORS.learner;
      context.lineWidth = 2;
      context.beginPath();
      context.moveTo(horizonStart[0], horizonStart[1]);
      context.lineTo(horizonEnd[0], horizonEnd[1]);
      context.stroke();

      context.strokeStyle = DESIGN_COLORS.vermilion;
      context.lineWidth = 3;
      context.beginPath();
      const waveCount = 18;
      for (let index = 0; index <= waveCount; index += 1) {
        const fraction = index / waveCount;
        const x = singularityLeft[0] + (singularityRight[0] - singularityLeft[0]) * fraction;
        const y = singularityLeft[1] + Math.sin(fraction * Math.PI * waveCount) * 3;
        if (index === 0) context.moveTo(x, y); else context.lineTo(x, y);
      }
      context.stroke();

      const collapseSurface: readonly Point[] = [
        [left + (right - left) * .06, bottom],
        [left + (right - left) * .12, bottom - (bottom - top) * .28],
        [left + (right - left) * .18, top + (bottom - top) * .28],
        singularityLeft,
      ];
      context.strokeStyle = "#71828b";
      context.lineWidth = 5;
      strokePartial(context, collapseSurface, 1);

      const worldline: readonly Point[] = [
        [right - (right - left) * .08, bottom - (bottom - top) * .18],
        [right - (right - left) * .20, bottom - (bottom - top) * .38],
        [horizonStart[0] + (horizonEnd[0] - horizonStart[0]) * .57, horizonStart[1] + (horizonEnd[1] - horizonStart[1]) * .57],
        [left + (right - left) * .43, top + (bottom - top) * .30],
        [left + (right - left) * .39, singularityLeft[1]],
      ];
      context.strokeStyle = DESIGN_COLORS.engine;
      context.lineWidth = 4;
      context.shadowColor = DESIGN_COLORS.engine;
      context.shadowBlur = 10;
      strokePartial(context, worldline, descentProgress);
      context.shadowBlur = 0;
      const probe = interpolatePath(worldline, descentProgress);
      context.fillStyle = DESIGN_COLORS.engine;
      context.beginPath();
      context.arc(probe[0], probe[1], 6, 0, Math.PI * 2);
      context.fill();

      const outsideOrigin = interpolatePath(worldline, .30);
      const insideOrigin = interpolatePath(worldline, .72);
      let signalPath: readonly Point[] | null = null;
      if (signal === "outside") signalPath = [outsideOrigin, [outsideOrigin[0] + 70, outsideOrigin[1] - 70], outerFuture];
      if (signal === "inside") signalPath = [insideOrigin, [insideOrigin[0] + 42, insideOrigin[1] - 42], [singularityRight[0] - 8, singularityRight[1]]];
      if (signal === "ftl") signalPath = [insideOrigin, [insideOrigin[0] + 120, insideOrigin[1] - 28], [outerFuture[0], outerFuture[1] + 24]];
      if (signalPath) {
        context.strokeStyle = signal === "ftl" ? DESIGN_COLORS.vermilion : DESIGN_COLORS.paper;
        context.lineWidth = signal === "ftl" ? 2 : 2.5;
        context.setLineDash(signal === "ftl" ? [8, 7] : []);
        strokePartial(context, signalPath, signalProgress);
        context.setLineDash([]);
        const signalHead = interpolatePath(signalPath, signalProgress);
        context.fillStyle = signal === "ftl" ? DESIGN_COLORS.vermilion : DESIGN_COLORS.paper;
        context.beginPath();
        context.arc(signalHead[0], signalHead[1], 4, 0, Math.PI * 2);
        context.fill();
      }

      context.font = `${compact ? 10 : 12}px IBM Plex Mono, monospace`;
      context.textBaseline = "middle";
      context.fillStyle = DESIGN_COLORS.learner;
      context.fillText("EVENT HORIZON", horizonEnd[0] + 10, horizonEnd[1] + 30);
      context.fillStyle = DESIGN_COLORS.vermilion;
      context.fillText("r = 0 · CLASSICAL SINGULARITY", singularityLeft[0], singularityLeft[1] - 22);
      context.fillStyle = DESIGN_COLORS.paperMuted;
      context.fillText("EXTERIOR", right - 80, (top + bottom) / 2);
      context.fillText("INTERIOR", left + 26, top + (bottom - top) * .40);
      context.fillText("FUTURE NULL INFINITY", outerFuture[0] - 155, outerFuture[1] - 18);
      context.fillText("COLLAPSING MATTER", collapseSurface[1]![0] + 10, collapseSurface[1]![1]);
      context.fillStyle = DESIGN_COLORS.engine;
      context.fillText("YOUR PROBE", probe[0] + 12, probe[1] + 1);

      if (showSpeculation) {
        const specX = compact ? width * .60 : width * .80;
        const specY = height * .60;
        context.strokeStyle = DESIGN_COLORS.gpt;
        context.setLineDash([7, 7]);
        context.lineWidth = 2;
        context.beginPath();
        context.moveTo(singularityRight[0] - 16, singularityRight[1]);
        context.bezierCurveTo(specX - 80, specY - 100, specX - 20, specY - 70, specX, specY);
        context.stroke();
        context.setLineDash([]);
        context.fillStyle = DESIGN_COLORS.gpt;
        context.fillText("SPECULATIVE BOUNCE / NEW REGION", specX - 80, specY + 22);
        context.fillStyle = DESIGN_COLORS.paperMuted;
        context.fillText("not supplied by classical GR", specX - 80, specY + 42);
      }
      recordCanvasMotionFrame(canvas);
    };
    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [descentProgress, showSpeculation, signal, signalProgress]);

  return <canvas
    ref={canvasRef}
    className={styles.penroseCanvas}
    data-motion-animates="true"
    aria-label="Penrose diagram for a collapsing Schwarzschild black hole. The same green probe worldline crosses the event horizon and ends at the classical singularity."
  />;
}
