"use client";

import { useEffect, useRef } from "react";
import type { LawDuelResult, LawSample, PinnH3Launch } from "@/lib/hamiltonian";
import styles from "./law-duel.module.css";

interface LawDuelCanvasProps {
  readonly launch: PinnH3Launch;
  readonly result: LawDuelResult | null;
  readonly progress: number;
  readonly onLaunchChange: (launch: PinnH3Launch) => void;
}

const VIEW_RADIUS = 2.45;

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.max(minimum, Math.min(maximum, value));
}

export function LawDuelCanvas({ launch, result, progress, onLaunchChange }: LawDuelCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerActive = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    const render = () => {
      const bounds = canvas.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(1, Math.floor(bounds.width * ratio));
      const height = Math.max(1, Math.floor(bounds.height * ratio));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      const cssWidth = width / ratio;
      const cssHeight = height / ratio;
      const scale = Math.min(cssWidth, cssHeight) / (VIEW_RADIUS * 2);
      const centerX = cssWidth * .5;
      const centerY = cssHeight * .52;
      const screen = (x: number, y: number): readonly [number, number] => [centerX + x * scale, centerY - y * scale];

      const gradient = context.createRadialGradient(centerX, centerY, 0, centerX, centerY, Math.max(cssWidth, cssHeight) * .7);
      gradient.addColorStop(0, "#10232a");
      gradient.addColorStop(.42, "#071116");
      gradient.addColorStop(1, "#03070a");
      context.fillStyle = gradient;
      context.fillRect(0, 0, cssWidth, cssHeight);

      context.save();
      context.translate(.5, .5);
      context.lineWidth = 1;
      for (let radius = .4; radius <= 2.4; radius += .2) {
        context.beginPath();
        context.arc(centerX, centerY, radius * scale, 0, Math.PI * 2);
        context.strokeStyle = radius === .6 || radius === 1.6 ? "rgba(240,201,106,.25)" : "rgba(113,146,255,.055)";
        context.setLineDash(radius === .6 || radius === 1.6 ? [5, 5] : []);
        context.stroke();
      }
      context.setLineDash([]);
      for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 12) {
        const inner = screen(.28 * Math.cos(angle), .28 * Math.sin(angle));
        const outer = screen(2.38 * Math.cos(angle), 2.38 * Math.sin(angle));
        context.beginPath();
        context.moveTo(inner[0], inner[1]);
        context.lineTo(outer[0], outer[1]);
        context.strokeStyle = "rgba(215,245,66,.035)";
        context.stroke();
      }
      context.restore();

      context.fillStyle = "rgba(240,201,106,.045)";
      context.beginPath();
      context.arc(centerX, centerY, 1.6 * scale, 0, Math.PI * 2);
      context.arc(centerX, centerY, .6 * scale, 0, Math.PI * 2, true);
      context.fill("evenodd");

      const bodyGlow = context.createRadialGradient(centerX, centerY, 0, centerX, centerY, .34 * scale);
      bodyGlow.addColorStop(0, "rgba(215,245,66,.28)");
      bodyGlow.addColorStop(.74, "rgba(113,146,255,.10)");
      bodyGlow.addColorStop(1, "rgba(0,0,0,0)");
      context.fillStyle = bodyGlow;
      context.beginPath();
      context.arc(centerX, centerY, .34 * scale, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = "#020507";
      context.strokeStyle = "rgba(215,245,66,.7)";
      context.lineWidth = 1.2;
      context.beginPath();
      context.arc(centerX, centerY, .25 * scale, 0, Math.PI * 2);
      context.fill();
      context.stroke();

      const drawPath = (samples: readonly LawSample[], color: string, dash: readonly number[], widthValue: number) => {
        if (samples.length < 2 || progress <= 0) return;
        const timeLimit = progress * 3 * Math.PI * 2;
        context.beginPath();
        let started = false;
        for (const point of samples) {
          if (point.time > timeLimit) break;
          const [x, y] = screen(point.x, point.y);
          if (Math.hypot(point.x, point.y) > VIEW_RADIUS * 1.12) continue;
          if (!started) {
            context.moveTo(x, y);
            started = true;
          } else context.lineTo(x, y);
        }
        context.setLineDash([...dash]);
        context.strokeStyle = color;
        context.lineWidth = widthValue;
        context.lineCap = "round";
        context.lineJoin = "round";
        context.shadowColor = color;
        context.shadowBlur = widthValue > 2 ? 10 : 4;
        context.stroke();
        context.shadowBlur = 0;
        context.setLineDash([]);
      };

      if (result) {
        drawPath(result.target.samples, "rgba(187,229,255,.86)", [7, 6], 1.4);
        drawPath(result.structured.samples, "#d7f542", [], 2.8);
        drawPath(result.baseline.samples, "#ff715b", [], 2.2);
      }

      const launchX = launch.radius * Math.cos(launch.angleRadians);
      const launchY = launch.radius * Math.sin(launch.angleRadians);
      const [launchScreenX, launchScreenY] = screen(launchX, launchY);
      const tangentX = -Math.sin(launch.angleRadians);
      const tangentY = Math.cos(launch.angleRadians);
      const arrowLength = scale * (.22 + .23 * launch.tangentialSpeedRatio);
      const endX = launchScreenX + tangentX * arrowLength;
      const endY = launchScreenY - tangentY * arrowLength;
      context.strokeStyle = "#f0c96a";
      context.fillStyle = "#f0c96a";
      context.lineWidth = 2.4;
      context.shadowColor = "#f0c96a";
      context.shadowBlur = 9;
      context.beginPath();
      context.moveTo(launchScreenX, launchScreenY);
      context.lineTo(endX, endY);
      context.stroke();
      const angle = Math.atan2(endY - launchScreenY, endX - launchScreenX);
      context.beginPath();
      context.moveTo(endX, endY);
      context.lineTo(endX - 11 * Math.cos(angle - .42), endY - 11 * Math.sin(angle - .42));
      context.lineTo(endX - 11 * Math.cos(angle + .42), endY - 11 * Math.sin(angle + .42));
      context.closePath();
      context.fill();
      context.beginPath();
      context.arc(launchScreenX, launchScreenY, 5.5, 0, Math.PI * 2);
      context.fill();
      context.shadowBlur = 0;

      context.font = "10px IBM Plex Mono, monospace";
      context.fillStyle = "rgba(240,201,106,.82)";
      context.fillText("TRAINING RADII", centerX + .62 * scale, centerY - 8);
      context.fillStyle = "rgba(185,197,202,.66)";
      context.fillText("DRAG THE LAUNCH POINT", 18, cssHeight - 20);
    };

    render();
    const observer = new ResizeObserver(render);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [launch, progress, result]);

  const setFromPointer = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const bounds = canvas.getBoundingClientRect();
    const scale = Math.min(bounds.width, bounds.height) / (VIEW_RADIUS * 2);
    const x = (event.clientX - bounds.left - bounds.width * .5) / scale;
    const y = -(event.clientY - bounds.top - bounds.height * .52) / scale;
    const radius = clamp(Math.hypot(x, y), .42, 2);
    const angleRadians = Math.atan2(y, x);
    onLaunchChange({ ...launch, radius, angleRadians });
  };

  return <canvas
    ref={canvasRef}
    className={styles.canvas}
    role="application"
    aria-label="Law duel orbit canvas. Drag the amber launch point to change its radius and angle. Use the controls below for keyboard-equivalent radius, angle, and speed changes."
    tabIndex={0}
    onPointerDown={(event) => {
      pointerActive.current = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      setFromPointer(event);
    }}
    onPointerMove={(event) => { if (pointerActive.current) setFromPointer(event); }}
    onPointerUp={(event) => {
      pointerActive.current = false;
      event.currentTarget.releasePointerCapture(event.pointerId);
    }}
    onPointerCancel={() => { pointerActive.current = false; }}
  />;
}
