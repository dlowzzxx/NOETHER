"use client";

import { useEffect, useRef } from "react";
import { alcubierreShape, normalizedWarpEnergyDensity } from "@/lib/gravity";
import { DESIGN_COLORS } from "@/lib/design/tokens";
import { recordCanvasMotionFrame } from "@/lib/qa/canvas-motion-gate";
import { startVisibilitySafeLoop } from "@/lib/qa/visibility-safe-loop";
import styles from "./black-hole.module.css";

type Props = Readonly<{
  speedC: number;
  showReturnLeg: boolean;
  reducedMotion: boolean;
  paused: boolean;
}>;

export function AlcubierreCounterfactual({ speedC, showReturnLeg, reducedMotion, paused }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef({ speedC, showReturnLeg, reducedMotion, paused });

  useEffect(() => {
    stateRef.current = { speedC, showReturnLeg, reducedMotion, paused };
    canvasRef.current?.dispatchEvent(new Event("noether-warp-render"));
  }, [paused, reducedMotion, showReturnLeg, speedC]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const draw = (now: number) => {
      const bounds = canvas.getBoundingClientRect();
      const scale = Math.min(window.devicePixelRatio || 1, 2);
      const pixelWidth = Math.max(2, Math.min(3000, Math.round(bounds.width * scale)));
      const pixelHeight = Math.max(2, Math.min(1800, Math.round(bounds.height * scale)));
      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
      }
      const context = canvas.getContext("2d");
      if (!context) return;
      context.setTransform(scale, 0, 0, scale, 0, 0);
      const width = bounds.width;
      const height = bounds.height;
      const state = stateRef.current;
      const compact = width < 760;
      context.clearRect(0, 0, width, height);
      context.fillStyle = "#020407";
      context.fillRect(0, 0, width, height);

      const worldLeft = compact ? 0 : 0;
      const worldRight = compact ? width : width * .66;
      const worldWidth = worldRight - worldLeft;
      const bubbleX = worldLeft + worldWidth * .54;
      const bubbleY = compact ? height * .34 : height * .50;
      const bubbleRadius = Math.min(worldWidth, height) * (compact ? .18 : .17);
      const phase = state.reducedMotion ? .58 : (now * .00008) % 1;
      const shellPulse = state.reducedMotion ? .72 : .62 + .18 * Math.sin(now * .0022);

      const warpPoint = (x: number, y: number): readonly [number, number] => {
        const dx = (x - bubbleX) / bubbleRadius;
        const dy = (y - bubbleY) / bubbleRadius;
        const radius = Math.hypot(dx, dy);
        const shape = alcubierreShape(radius, 1, 5.5);
        const wall = Math.exp(-((radius - 1) ** 2) * 16);
        const direction = Math.sign(dx || 1);
        const longitudinal = state.speedC * bubbleRadius * .13 * (shape - wall * .35) * direction;
        const transverse = dy * wall * bubbleRadius * .10 * Math.min(2.5, state.speedC);
        return [x - longitudinal, y + transverse];
      };

      context.lineWidth = 1;
      for (let row = -1; row <= 13; row += 1) {
        const baseY = height * .12 + row * height * .07;
        context.strokeStyle = row === 6 ? "rgba(232,239,241,.34)" : "rgba(92,117,128,.22)";
        context.beginPath();
        for (let sample = 0; sample <= 120; sample += 1) {
          const x = worldLeft + sample / 120 * worldWidth;
          const point = warpPoint(x, baseY);
          if (sample === 0) context.moveTo(point[0], point[1]); else context.lineTo(point[0], point[1]);
        }
        context.stroke();
      }
      for (let column = 0; column <= 18; column += 1) {
        const baseX = worldLeft + column / 18 * worldWidth;
        context.strokeStyle = "rgba(92,117,128,.25)";
        context.beginPath();
        for (let sample = 0; sample <= 90; sample += 1) {
          const y = sample / 90 * height;
          const point = warpPoint(baseX, y);
          if (sample === 0) context.moveTo(point[0], point[1]); else context.lineTo(point[0], point[1]);
        }
        context.stroke();
      }

      for (let index = 0; index < 120; index += 1) {
        const seedX = ((Math.sin(index * 127.1) * 43758.5453 % 1) + 1) % 1;
        const seedY = ((Math.sin(index * 311.7 + 1) * 26951.3 % 1) + 1) % 1;
        const lane = seedY * height;
        const flowSpeed = worldWidth * (.05 + .11 * Math.min(2.5, state.speedC)) * (.55 + seedX * .9);
        const travel = state.reducedMotion ? seedX * worldWidth : (seedX * worldWidth + now * .001 * flowSpeed) % worldWidth;
        const x = worldRight - travel;
        const streakLength = 5 + 9 * Math.min(2.5, state.speedC);
        const head = warpPoint(x, lane);
        const tail = warpPoint(Math.min(worldRight, x + streakLength), lane);
        const nearBubble = Math.exp(-(((lane - bubbleY) / (bubbleRadius * 2.2)) ** 2));
        const alpha = .08 + .30 * nearBubble + .10 * seedX;
        context.strokeStyle = `rgba(147,183,255,${alpha})`;
        context.lineWidth = index % 11 === 0 ? 1.6 : 1;
        context.beginPath();
        context.moveTo(head[0], head[1]);
        context.lineTo(tail[0], tail[1]);
        context.stroke();
      }

      const blackHoleX = worldLeft + worldWidth * .10;
      const blackHoleRadius = bubbleRadius * .47;
      const holeGlow = context.createRadialGradient(blackHoleX, bubbleY, blackHoleRadius * .6, blackHoleX, bubbleY, blackHoleRadius * 2.2);
      holeGlow.addColorStop(0, "rgba(0,0,0,1)");
      holeGlow.addColorStop(.42, "rgba(0,0,0,1)");
      holeGlow.addColorStop(.57, "rgba(255,119,42,.52)");
      holeGlow.addColorStop(1, "rgba(255,119,42,0)");
      context.fillStyle = holeGlow;
      context.fillRect(blackHoleX - blackHoleRadius * 2.4, bubbleY - blackHoleRadius * 2.4, blackHoleRadius * 4.8, blackHoleRadius * 4.8);
      context.fillStyle = "#000";
      context.beginPath();
      context.arc(blackHoleX, bubbleY, blackHoleRadius, 0, Math.PI * 2);
      context.fill();

      const shellGradient = context.createRadialGradient(bubbleX, bubbleY, bubbleRadius * .72, bubbleX, bubbleY, bubbleRadius * 1.17);
      shellGradient.addColorStop(0, "rgba(0,0,0,0)");
      shellGradient.addColorStop(.69, "rgba(113,146,255,0)");
      shellGradient.addColorStop(.86, `rgba(181,128,255,${.18 + shellPulse * .28})`);
      shellGradient.addColorStop(1, "rgba(181,128,255,0)");
      context.fillStyle = shellGradient;
      context.beginPath();
      context.arc(bubbleX, bubbleY, bubbleRadius * 1.2, 0, Math.PI * 2);
      context.fill();
      context.strokeStyle = DESIGN_COLORS.gpt;
      context.lineWidth = 2;
      context.setLineDash([7, 7]);
      context.beginPath();
      context.ellipse(bubbleX, bubbleY, bubbleRadius, bubbleRadius * .70, 0, 0, Math.PI * 2);
      context.stroke();
      context.setLineDash([]);

      const contractionX = bubbleX + bubbleRadius * 1.30;
      const expansionX = bubbleX - bubbleRadius * 1.30;
      const markerLength = bubbleRadius * (.40 + .16 * Math.sin(phase * Math.PI * 2));
      context.strokeStyle = DESIGN_COLORS.vermilion;
      context.lineWidth = 2;
      for (let index = -2; index <= 2; index += 1) {
        const y = bubbleY + index * bubbleRadius * .18;
        context.beginPath();
        context.moveTo(contractionX + markerLength, y);
        context.lineTo(contractionX, y);
        context.lineTo(contractionX + 9, y - 5);
        context.moveTo(contractionX, y);
        context.lineTo(contractionX + 9, y + 5);
        context.stroke();
      }
      context.strokeStyle = DESIGN_COLORS.engine;
      for (let index = -2; index <= 2; index += 1) {
        const y = bubbleY + index * bubbleRadius * .18;
        context.beginPath();
        context.moveTo(expansionX, y);
        context.lineTo(expansionX - markerLength, y);
        context.lineTo(expansionX - markerLength + 9, y - 5);
        context.moveTo(expansionX - markerLength, y);
        context.lineTo(expansionX - markerLength + 9, y + 5);
        context.stroke();
      }

      context.save();
      context.translate(bubbleX, bubbleY);
      context.strokeStyle = DESIGN_COLORS.paper;
      context.lineWidth = 2;
      context.beginPath();
      context.moveTo(-bubbleRadius * .22, 0);
      context.lineTo(bubbleRadius * .19, 0);
      context.lineTo(bubbleRadius * .31, bubbleRadius * .08);
      context.lineTo(-bubbleRadius * .11, bubbleRadius * .09);
      context.closePath();
      context.stroke();
      context.fillStyle = DESIGN_COLORS.engine;
      context.beginPath();
      context.arc(bubbleRadius * .03, -bubbleRadius * .01, 3.5, 0, Math.PI * 2);
      context.fill();
      context.restore();

      context.font = "11px IBM Plex Mono, monospace";
      context.fillStyle = DESIGN_COLORS.engine;
      context.fillText("EXPANSION", Math.max(10, expansionX - 82), bubbleY - bubbleRadius * .92);
      context.fillStyle = DESIGN_COLORS.vermilion;
      context.fillText("CONTRACTION", contractionX - 18, bubbleY - bubbleRadius * .92);
      context.fillStyle = DESIGN_COLORS.gpt;
      context.fillText("NEGATIVE-ENERGY REGION · ORIGINAL METRIC", bubbleX - bubbleRadius * 1.18, bubbleY + bubbleRadius * 1.12);

      const diagramLeft = compact ? width * .53 : width * .72;
      const diagramRight = width - 34;
      const diagramTop = compact ? height * .56 : height * .18;
      const diagramBottom = height * .87;
      if (!compact || height > 680) {
        context.fillStyle = "rgba(3,7,10,.76)";
        context.fillRect(diagramLeft - 22, diagramTop - 36, diagramRight - diagramLeft + 44, diagramBottom - diagramTop + 68);
        context.strokeStyle = "#3a4b54";
        context.lineWidth = 1;
        context.beginPath();
        context.moveTo(diagramLeft, diagramBottom);
        context.lineTo(diagramLeft, diagramTop);
        context.moveTo(diagramLeft, diagramBottom);
        context.lineTo(diagramRight, diagramBottom);
        context.stroke();
        const originX = diagramLeft + (diagramRight - diagramLeft) * .24;
        const originY = diagramBottom;
        const coneHeight = diagramBottom - diagramTop;
        context.strokeStyle = "rgba(232,239,241,.58)";
        context.setLineDash([5, 5]);
        context.beginPath();
        context.moveTo(originX, originY);
        context.lineTo(originX - coneHeight * .47, diagramTop);
        context.moveTo(originX, originY);
        context.lineTo(originX + coneHeight * .47, diagramTop);
        context.stroke();
        context.setLineDash([]);
        const superluminal = state.speedC > 1;
        const warpEndX = Math.min(diagramRight, originX + coneHeight * (.26 + state.speedC * .20));
        context.strokeStyle = superluminal ? DESIGN_COLORS.gpt : DESIGN_COLORS.engine;
        context.lineWidth = 4;
        context.beginPath();
        context.moveTo(originX, originY);
        context.lineTo(warpEndX, diagramTop + coneHeight * .15);
        context.stroke();
        if (state.showReturnLeg && superluminal) {
          context.strokeStyle = DESIGN_COLORS.vermilion;
          context.lineWidth = 3;
          context.beginPath();
          context.moveTo(warpEndX, diagramTop + coneHeight * .15);
          context.lineTo(originX - 24, diagramBottom - coneHeight * .10);
          context.stroke();
          context.fillStyle = DESIGN_COLORS.vermilion;
          context.fillText("RETURN CAN ENTER DEPARTURE'S CAUSAL PAST*", diagramLeft, diagramTop - 12);
        } else {
          context.fillStyle = superluminal ? DESIGN_COLORS.gpt : DESIGN_COLORS.engine;
          context.fillText(superluminal ? "OUTSIDE THE ORIGINAL LIGHT CONE" : "INSIDE THE LIGHT CONE", diagramLeft, diagramTop - 12);
        }
        context.fillStyle = DESIGN_COLORS.paperMuted;
        context.fillText("TIME ↑", diagramLeft, diagramTop + 8);
        context.fillText("DISTANCE →", diagramRight - 80, diagramBottom + 22);
      }

      const energy = normalizedWarpEnergyDensity(1, 1, state.speedC);
      context.fillStyle = DESIGN_COLORS.paperMuted;
      context.font = "10px IBM Plex Mono, monospace";
      context.fillText(`vBUBBLE = ${state.speedC.toFixed(2)}c`, 18, height - 42);
      context.fillStyle = DESIGN_COLORS.vermilion;
      context.fillText(`NORMALIZED WALL ENERGY SIGN = ${energy.toExponential(2)} · NEGATIVE`, 18, height - 24);
      recordCanvasMotionFrame(canvas);
    };

    const wake = () => draw(performance.now());
    const observer = new ResizeObserver(wake);
    observer.observe(canvas);
    canvas.addEventListener("noether-warp-render", wake);
    draw(performance.now());
    const stop = startVisibilitySafeLoop((now) => {
      const state = stateRef.current;
      if (!state.paused && !state.reducedMotion) draw(now);
    });
    return () => {
      stop();
      observer.disconnect();
      canvas.removeEventListener("noether-warp-render", wake);
    };
  }, []);

  return <canvas
    ref={canvasRef}
    className={styles.warpCanvas}
    data-motion-animates="true"
    aria-label={`Alcubierre counterfactual at ${speedC.toFixed(2)} times light speed. The display shows contraction ahead, expansion behind, a negative-energy wall in the original metric, and the corresponding path relative to the ordinary light cone.`}
  />;
}

