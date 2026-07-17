"use client";

import { useEffect, useRef, type KeyboardEvent, type PointerEvent } from "react";
import { drawStateGlow, drawTrailWithDepth, drawVectorArrow } from "@/lib/design/canvas-kit";
import { DESIGN_COLORS, withAlpha } from "@/lib/design/tokens";
import { armCanvasMotionGate, recordCanvasMotionFrame } from "@/lib/qa/canvas-motion-gate";
import {
  CANNONBALL_LIMITS,
  type CannonballConfig,
  type CannonballTrace,
} from "@/lib/gravity";
import styles from "./gravity.module.css";

interface CanvasProps {
  readonly config: CannonballConfig;
  readonly trace: CannonballTrace | null;
  readonly sampleIndex: number;
  readonly ghosts: readonly CannonballTrace[];
  readonly showPull: boolean;
  readonly onConfigChange: (next: CannonballConfig) => void;
  readonly onFire: () => void;
}

interface RenderMeta {
  readonly centerX: number;
  readonly centerY: number;
  readonly scale: number;
}

const STARS = Array.from({ length: 110 }, (_, index) => {
  const x = ((index * 73 + 19) % 997) / 997;
  const y = ((index * 151 + 47) % 991) / 991;
  return Object.freeze({ x, y, radius: .35 + ((index * 17) % 9) / 10 });
});

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.max(minimum, Math.min(maximum, value));
}

export function CannonballCanvas(props: CanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    return canvas ? armCanvasMotionGate(canvas) : undefined;
  }, []);
  const propsRef = useRef(props);
  const drawRef = useRef<() => void>(() => undefined);
  const renderMetaRef = useRef<RenderMeta>({ centerX: 0, centerY: 0, scale: 1 });
  const draggingRef = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    let width = 1;
    let height = 1;

    const draw = () => {
      const { config, trace, sampleIndex, ghosts, showPull } = propsRef.current;
      const visibleSamples = trace ? trace.samples.slice(0, Math.max(1, sampleIndex + 1)) : [];
      const current = visibleSamples.at(-1);
      const visibleRadius = Math.max(
        1.6,
        ...visibleSamples.map((sample) => sample.radius),
        ...ghosts.flatMap((ghost) => ghost.samples.filter((_, index) => index % 24 === 0).map((sample) => sample.radius)),
      );
      const scale = Math.min(width, height) * .39 / visibleRadius;
      const centerX = width * .52;
      const centerY = height * .54;
      renderMetaRef.current = { centerX, centerY, scale };
      const toScreen = (point: Readonly<{ x: number; y: number }>) => ({
        x: centerX + point.x * scale,
        y: centerY + point.y * scale,
      });

      context.clearRect(0, 0, width, height);
      context.fillStyle = "#05090d";
      context.fillRect(0, 0, width, height);
      for (const star of STARS) {
        context.fillStyle = withAlpha(DESIGN_COLORS.paperMuted, .14 + star.radius * .08);
        context.fillRect(star.x * width, star.y * height, star.radius, star.radius);
      }

      const bodyRadius = config.centralRadius * scale;
      context.fillStyle = "#0c2430";
      context.beginPath();
      context.arc(centerX, centerY, bodyRadius, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = "#102f3d";
      context.beginPath();
      context.arc(centerX - bodyRadius * .22, centerY - bodyRadius * .18, bodyRadius * .74, 0, Math.PI * 2);
      context.fill();
      context.strokeStyle = withAlpha(DESIGN_COLORS.engine, .48);
      context.lineWidth = 1.25;
      context.beginPath();
      context.arc(centerX, centerY, bodyRadius, 0, Math.PI * 2);
      context.stroke();
      context.strokeStyle = withAlpha(DESIGN_COLORS.paperMuted, .16);
      for (const latitude of [-.45, -.1, .25, .55]) {
        context.beginPath();
        context.ellipse(centerX, centerY + bodyRadius * latitude, bodyRadius * Math.sqrt(1 - latitude ** 2), bodyRadius * .16, 0, 0, Math.PI * 2);
        context.stroke();
      }

      const surfaceTop = toScreen({ x: 0, y: -config.centralRadius });
      const muzzleRadius = config.centralRadius * 1.06;
      const muzzle = toScreen({ x: 0, y: -muzzleRadius });
      context.fillStyle = "#173d4c";
      context.beginPath();
      context.moveTo(surfaceTop.x - bodyRadius * .09, surfaceTop.y + 2);
      context.lineTo(muzzle.x, muzzle.y);
      context.lineTo(surfaceTop.x + bodyRadius * .09, surfaceTop.y + 2);
      context.closePath();
      context.fill();

      ghosts.forEach((ghost, ghostIndex) => {
        drawTrailWithDepth(context, ghost.samples.filter((_, index) => index % 3 === 0).map(toScreen), DESIGN_COLORS.paperMuted, {
          startAlpha: .015,
          endAlpha: Math.max(.06, .19 - ghostIndex * .05),
          startWidth: .45,
          endWidth: 1.15,
          dash: [3, 6],
        });
      });
      if (visibleSamples.length > 1) {
        drawTrailWithDepth(context, visibleSamples.map(toScreen), DESIGN_COLORS.engine, {
          startAlpha: .04,
          endAlpha: .92,
          startWidth: .6,
          endWidth: 2.7,
        });
      }

      if (showPull && visibleSamples.length > 5) {
        const stride = Math.max(12, Math.floor(visibleSamples.length / 14));
        const launchAcceleration = config.centralMass / muzzleRadius ** 2;
        for (let index = stride; index < visibleSamples.length; index += stride) {
          const point = visibleSamples[index]!;
          const start = toScreen(point);
          const magnitude = config.centralMass / point.radius ** 2;
          const length = clamp(18 + 28 * magnitude / launchAcceleration, 18, 54);
          const end = {
            x: start.x - point.x / point.radius * length,
            y: start.y - point.y / point.radius * length,
          };
          drawVectorArrow(context, start, end, withAlpha(DESIGN_COLORS.engine, .76), { width: 1.2, head: 5 });
        }
      }

      if (current) {
        const ball = toScreen(current);
        drawStateGlow(context, ball, 5, DESIGN_COLORS.engine, 1);
        context.fillStyle = DESIGN_COLORS.paper;
        context.beginPath();
        context.arc(ball.x, ball.y, 3.6, 0, Math.PI * 2);
        context.fill();
        const speed = Math.hypot(current.vx, current.vy);
        if (speed > 1e-8) {
          drawVectorArrow(context, ball, {
            x: ball.x + current.vx / speed * 38,
            y: ball.y + current.vy / speed * 38,
          }, DESIGN_COLORS.learner, { width: 1.5, head: 7 });
        }
      }

      const arrowLength = 84 * config.speedRatio;
      const aimRadians = config.aimDegrees * Math.PI / 180;
      const aimEnd = {
        x: muzzle.x + Math.cos(aimRadians) * arrowLength,
        y: muzzle.y - Math.sin(aimRadians) * arrowLength,
      };
      drawVectorArrow(context, muzzle, aimEnd, DESIGN_COLORS.learner, { width: 3, head: 11 });
      drawStateGlow(context, aimEnd, 5, DESIGN_COLORS.learner, .8);
      context.fillStyle = DESIGN_COLORS.learner;
      context.beginPath();
      context.arc(aimEnd.x, aimEnd.y, 6, 0, Math.PI * 2);
      context.fill();
      recordCanvasMotionFrame(canvas);
    };

    drawRef.current = draw;
    const resize = () => {
      const rectangle = canvas.getBoundingClientRect();
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      width = Math.max(1, rectangle.width);
      height = Math.max(1, rectangle.height);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    propsRef.current = props;
    drawRef.current();
  }, [props]);

  const setAimFromPointer = (event: PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rectangle = canvas.getBoundingClientRect();
    const { centerX, centerY, scale } = renderMetaRef.current;
    const muzzleRadius = props.config.centralRadius * 1.06;
    const muzzleX = rectangle.left + centerX;
    const muzzleY = rectangle.top + centerY - muzzleRadius * scale;
    const dx = event.clientX - muzzleX;
    const dy = event.clientY - muzzleY;
    const speedRatio = clamp(Math.hypot(dx, dy) / 84, CANNONBALL_LIMITS.speedRatio.min, CANNONBALL_LIMITS.speedRatio.max);
    const aimDegrees = clamp(Math.atan2(-dy, dx) * 180 / Math.PI, CANNONBALL_LIMITS.aimDegrees.min, CANNONBALL_LIMITS.aimDegrees.max);
    props.onConfigChange({ ...props.config, speedRatio, aimDegrees });
  };

  const handleKey = (event: KeyboardEvent<HTMLCanvasElement>) => {
    const speedStep = event.shiftKey ? .1 : .02;
    const aimStep = event.shiftKey ? 5 : 1;
    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault();
      props.onConfigChange({
        ...props.config,
        speedRatio: clamp(props.config.speedRatio + (event.key === "ArrowUp" ? speedStep : -speedStep), CANNONBALL_LIMITS.speedRatio.min, CANNONBALL_LIMITS.speedRatio.max),
      });
    } else if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      props.onConfigChange({
        ...props.config,
        aimDegrees: clamp(props.config.aimDegrees + (event.key === "ArrowLeft" ? aimStep : -aimStep), CANNONBALL_LIMITS.aimDegrees.min, CANNONBALL_LIMITS.aimDegrees.max),
      });
    } else if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      props.onFire();
    }
  };

  return <canvas ref={canvasRef} className={styles.canvas} tabIndex={0}
    aria-label={`Cannonball world. Launch speed ${props.config.speedRatio.toFixed(2)} times circular, aimed ${props.config.aimDegrees.toFixed(0)} degrees. Drag the amber arrow to aim; press Enter or Space to fire.`}
    onKeyDown={handleKey}
    onPointerDown={(event) => {
      draggingRef.current = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      setAimFromPointer(event);
    }}
    onPointerMove={(event) => { if (draggingRef.current) setAimFromPointer(event); }}
    onPointerUp={(event) => {
      draggingRef.current = false;
      if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    }} />;
}
