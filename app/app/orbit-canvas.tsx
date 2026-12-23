"use client";

import { useEffect, useRef } from "react";

export type OrbitPoint = Readonly<{ x: number; y: number }>;

type OrbitCanvasProps = Readonly<{
  reference: readonly OrbitPoint[];
  candidate: readonly OrbitPoint[];
  progress: number;
  experiment: "circular" | "eccentric";
}>;

function cssColor(name: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

export function OrbitCanvas({
  reference,
  candidate,
  progress,
  experiment,
}: OrbitCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const draw = () => {
      const bounds = canvas.getBoundingClientRect();
      if (bounds.width === 0 || bounds.height === 0) return;

      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(bounds.width * ratio);
      canvas.height = Math.round(bounds.height * ratio);

      const context = canvas.getContext("2d");
      if (!context) return;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);

      const ink = cssColor("--night");
      const rule = cssColor("--night-rule");
      const paper = cssColor("--paper");
      const learner = cssColor("--learner");
      const engine = cssColor("--engine");
      if (!ink || !rule || !paper || !learner || !engine) return;

      const width = bounds.width;
      const height = bounds.height;
      const centerX = width * 0.5;
      const centerY = height * 0.53;
      const stageScale = Math.min(width, height) * (experiment === "circular" ? 0.31 : 0.29);

      context.clearRect(0, 0, width, height);
      context.fillStyle = ink;
      context.fillRect(0, 0, width, height);

      context.strokeStyle = rule;
      context.lineWidth = 1;
      for (let ring = 1; ring <= 4; ring += 1) {
        context.beginPath();
        context.arc(centerX, centerY, (stageScale * ring) / 4, 0, Math.PI * 2);
        context.stroke();
      }
      context.beginPath();
      context.moveTo(centerX - stageScale * 1.12, centerY);
      context.lineTo(centerX + stageScale * 1.12, centerY);
      context.moveTo(centerX, centerY - stageScale * 1.12);
      context.lineTo(centerX, centerY + stageScale * 1.12);
      context.stroke();

      const allPoints = [...reference, ...candidate];
      const largestRadius = Math.max(
        1,
        ...allPoints.map((point) => Math.hypot(point.x, point.y)),
      );
      const scale = stageScale / largestRadius;
      const visibleReference = reference.slice(
        0,
        Math.max(1, Math.round(reference.length * progress)),
      );
      const visibleCandidate = candidate.slice(
        0,
        Math.max(1, Math.round(candidate.length * progress)),
      );

      const trace = (
        points: readonly OrbitPoint[],
        color: string,
        dash: readonly number[],
        widthValue: number,
      ) => {
        if (points.length < 2 || progress <= 0) return;
        context.beginPath();
        points.forEach((point, index) => {
          const x = centerX + point.x * scale;
          const y = centerY - point.y * scale;
          if (index === 0) context.moveTo(x, y);
          else context.lineTo(x, y);
        });
        context.strokeStyle = color;
        context.lineWidth = widthValue;
        context.setLineDash([...dash]);
        context.stroke();
        context.setLineDash([]);
      };

      trace(visibleReference, paper, [], 2.1);
      trace(visibleCandidate, engine, [8, 6], 2.4);

      const start = candidate[0] ?? reference[0];
      if (start) {
        const x = centerX + start.x * scale;
        const y = centerY - start.y * scale;
        context.fillStyle = learner;
        context.beginPath();
        context.arc(x, y, 5.5, 0, Math.PI * 2);
        context.fill();
        context.strokeStyle = learner;
        context.lineWidth = 2;
        context.beginPath();
        context.moveTo(x, y);
        context.lineTo(x, y - 30);
        context.stroke();
      }

      context.fillStyle = paper;
      context.beginPath();
      context.arc(centerX, centerY, 4.5, 0, Math.PI * 2);
      context.fill();

      if (experiment === "eccentric" && progress >= 1) {
        context.strokeStyle = learner;
        context.lineWidth = 1.5;
        context.beginPath();
        context.moveTo(centerX, centerY);
        context.lineTo(centerX + stageScale * 0.94, centerY);
        context.moveTo(centerX, centerY);
        const angle = 0.3529808168651041;
        context.lineTo(
          centerX + Math.cos(angle) * stageScale * 0.94,
          centerY - Math.sin(angle) * stageScale * 0.94,
        );
        context.stroke();
      }
    };

    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [candidate, experiment, progress, reference]);

  return <canvas ref={canvasRef} className="orbit-canvas" aria-hidden="true" />;
}
