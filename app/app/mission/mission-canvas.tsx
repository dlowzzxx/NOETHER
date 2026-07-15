"use client";

import { useEffect, useRef } from "react";

import { MISSION_CONSTANTS } from "@/lib/mission/physics.ts";
import type { CompactNasaReference } from "@/lib/mission/nasa-reference.ts";
import type { MissionBranch, MissionBranchId, MissionPathPoint } from "./mission-scenarios.ts";
import styles from "./mission.module.css";

interface Rect {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

interface PlotPoint {
  readonly x: number;
  readonly y: number;
}

type PlotTransform = (point: PlotPoint) => PlotPoint;

function clampUnit(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function createTransform(points: readonly PlotPoint[], rect: Rect, padding: number): PlotTransform {
  const minX = Math.min(0, ...points.map((point) => point.x));
  const maxX = Math.max(0, ...points.map((point) => point.x));
  const minY = Math.min(0, ...points.map((point) => point.y));
  const maxY = Math.max(0, ...points.map((point) => point.y));
  const spanX = Math.max(1, maxX - minX);
  const spanY = Math.max(1, maxY - minY);
  const scale = Math.min(
    Math.max(1, rect.width - (padding * 2)) / spanX,
    Math.max(1, rect.height - (padding * 2)) / spanY,
  );
  const contentWidth = spanX * scale;
  const contentHeight = spanY * scale;
  const left = rect.x + ((rect.width - contentWidth) / 2);
  const top = rect.y + ((rect.height - contentHeight) / 2);
  return (point) => ({
    x: left + ((point.x - minX) * scale),
    y: top + contentHeight - ((point.y - minY) * scale),
  });
}

function drawPath(
  context: CanvasRenderingContext2D,
  points: readonly PlotPoint[],
  transform: PlotTransform,
  color: string,
  lineWidth: number,
  alpha = 1,
): void {
  if (points.length === 0) return;
  context.save();
  context.globalAlpha = alpha;
  context.strokeStyle = color;
  context.lineWidth = lineWidth;
  context.beginPath();
  points.forEach((point, index) => {
    const screen = transform(point);
    if (index === 0) context.moveTo(screen.x, screen.y);
    else context.lineTo(screen.x, screen.y);
  });
  context.stroke();
  context.restore();
}

function modelPoints(path: readonly MissionPathPoint[]): readonly PlotPoint[] {
  return path.map((point) => ({ x: point.xM, y: point.yM }));
}

function drawBody(
  context: CanvasRenderingContext2D,
  transform: PlotTransform,
  center: PlotPoint,
  radiusPixels: number,
  fill: string,
  stroke: string,
): void {
  const screen = transform(center);
  context.beginPath();
  context.arc(screen.x, screen.y, radiusPixels, 0, Math.PI * 2);
  context.fillStyle = fill;
  context.fill();
  context.strokeStyle = stroke;
  context.lineWidth = 1;
  context.stroke();
}

function drawPanelFrame(
  context: CanvasRenderingContext2D,
  rect: Rect,
  label: string,
  rule: string,
  paper: string,
  mono: string,
): void {
  context.strokeStyle = rule;
  context.lineWidth = 1;
  context.strokeRect(rect.x + 0.5, rect.y + 0.5, rect.width - 1, rect.height - 1);
  context.fillStyle = paper;
  context.font = `600 10px ${mono}`;
  context.fillText(label, rect.x + 12, rect.y + 18);
}

export function MissionCanvas({
  branches,
  selectedBranchId,
  revealed,
  modelProgress,
  nasaReference,
  nasaProgress,
}: Readonly<{
  branches: readonly MissionBranch[];
  selectedBranchId: MissionBranchId;
  revealed: boolean;
  modelProgress: number;
  nasaReference: CompactNasaReference | null;
  nasaProgress: number;
}>) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    const draw = () => {
      const bounds = canvas.getBoundingClientRect();
      const width = Math.max(1, Math.round(bounds.width));
      const height = Math.max(1, Math.round(bounds.height));
      const dpr = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
      const pixelWidth = Math.round(width * dpr);
      const pixelHeight = Math.round(height * dpr);
      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
      }
      context.setTransform(dpr, 0, 0, dpr, 0, 0);

      const rootStyle = getComputedStyle(document.documentElement);
      const token = (name: string) => rootStyle.getPropertyValue(name).trim() || "currentColor";
      const night = token("--night-deep");
      const rule = token("--night-rule");
      const faint = token("--night-faint");
      const paper = token("--paper");
      const muted = token("--paper-muted");
      const branchColors: Record<MissionBranchId, string> = {
        minus: token("--vermilion"),
        nominal: token("--engine"),
        plus: token("--gpt"),
      };
      const mono = rootStyle.getPropertyValue("--mono").trim() || "monospace";

      context.clearRect(0, 0, width, height);
      context.fillStyle = night;
      context.fillRect(0, 0, width, height);

      const gap = nasaReference ? 10 : 0;
      const referenceHeight = nasaReference ? Math.max(150, height * 0.34) : 0;
      const modelRect: Rect = {
        x: 0,
        y: 0,
        width,
        height: height - referenceHeight - gap,
      };
      drawPanelFrame(
        context,
        modelRect,
        revealed ? "MODEL / PLANAR EARTH–MOON FUTURES" : "MODEL / FUTURES SEALED",
        rule,
        paper,
        mono,
      );

      if (!revealed) {
        context.strokeStyle = faint;
        context.beginPath();
        context.arc(modelRect.width / 2, modelRect.height / 2, Math.min(72, modelRect.height / 4), 0, Math.PI * 2);
        context.stroke();
        context.fillStyle = muted;
        context.font = `600 11px ${mono}`;
        context.textAlign = "center";
        context.fillText("COMMIT A PREDICTION TO OPEN THE PATHS", modelRect.width / 2, modelRect.height / 2 + 4);
        context.textAlign = "start";
      } else {
        const allPoints = branches.flatMap((branch) => [
          ...modelPoints(branch.path),
          { x: branch.closestMoonPosition.xM, y: branch.closestMoonPosition.yM },
        ]);
        const transform = createTransform(allPoints, modelRect, 34);
        const earthCenter = transform({ x: 0, y: 0 });
        const scaleProbe = transform({ x: MISSION_CONSTANTS.earthRadiusM, y: 0 });
        const earthRadiusPixels = Math.max(5, Math.abs(scaleProbe.x - earthCenter.x));
        drawBody(context, transform, { x: 0, y: 0 }, earthRadiusPixels, paper, muted);

        for (const branch of branches) {
          const points = modelPoints(branch.path);
          const visibleCount = Math.max(
            1,
            Math.min(points.length, Math.floor(clampUnit(modelProgress) * (points.length - 1)) + 1),
          );
          const selected = branch.id === selectedBranchId;
          drawPath(context, points, transform, branchColors[branch.id], selected ? 2.1 : 1.2, 0.23);
          drawPath(
            context,
            points.slice(0, visibleCount),
            transform,
            branchColors[branch.id],
            selected ? 3.2 : 1.8,
          );
          const current = transform(points[Math.max(0, visibleCount - 1)]);
          context.fillStyle = branchColors[branch.id];
          context.beginPath();
          context.arc(current.x, current.y, selected ? 4.5 : 3, 0, Math.PI * 2);
          context.fill();

          drawBody(
            context,
            transform,
            { x: branch.closestMoonPosition.xM, y: branch.closestMoonPosition.yM },
            selected ? 4 : 2.5,
            night,
            branchColors[branch.id],
          );
        }
      }

      if (nasaReference) {
        const referenceRect: Rect = {
          x: 0,
          y: modelRect.height + gap,
          width,
          height: referenceHeight,
        };
        drawPanelFrame(
          context,
          referenceRect,
          "EVIDENCE / NASA-JSC EME2000 X–Y PROJECTION",
          rule,
          paper,
          mono,
        );
        const referencePoints = nasaReference.samples.map((sample) => ({ x: sample[2], y: sample[3] }));
        const transform = createTransform(referencePoints, referenceRect, 28);
        const visibleCount = Math.max(
          1,
          Math.min(
            referencePoints.length,
            Math.floor(clampUnit(nasaProgress) * (referencePoints.length - 1)) + 1,
          ),
        );
        context.setLineDash([5, 4]);
        drawPath(context, referencePoints, transform, muted, 1, 0.28);
        context.setLineDash([]);
        drawPath(context, referencePoints.slice(0, visibleCount), transform, token("--mint"), 2);
        drawBody(context, transform, { x: 0, y: 0 }, 4, paper, muted);
        const current = transform(referencePoints[Math.max(0, visibleCount - 1)]);
        context.fillStyle = token("--mint");
        context.beginPath();
        context.arc(current.x, current.y, 4, 0, Math.PI * 2);
        context.fill();
      }
    };

    let frame = requestAnimationFrame(draw);
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(draw);
    });
    observer.observe(canvas);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [branches, modelProgress, nasaProgress, nasaReference, revealed, selectedBranchId]);

  return (
    <canvas
      ref={canvasRef}
      className={styles.canvas}
      data-reference-visible={Boolean(nasaReference)}
      role="img"
      aria-describedby="mission-canvas-description"
    />
  );
}
