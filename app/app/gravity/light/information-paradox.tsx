"use client";

import { useEffect, useMemo, useRef } from "react";
import { DESIGN_COLORS } from "@/lib/design/tokens";
import { estimatePageTransition, sampleRadiationEntropy } from "@/lib/gravity";
import { recordCanvasMotionFrame } from "@/lib/qa/canvas-motion-gate";
import { startVisibilitySafeLoop } from "@/lib/qa/visibility-safe-loop";
import styles from "./black-hole.module.css";

export type InformationChannel = "thermal" | "unitary";
export type InformationMessage = "triangle" | "wave";

type Props = Readonly<{
  progress: number;
  channel: InformationChannel;
  message: InformationMessage;
  showIsland: boolean;
  reducedMotion: boolean;
  paused: boolean;
}>;

const PAGE_SAMPLES = sampleRadiationEntropy(181);
const PAGE_TRANSITION = estimatePageTransition();

function seeded(index: number, salt: number): number {
  const value = Math.sin(index * 91.173 + salt * 37.719) * 43_758.5453;
  return value - Math.floor(value);
}

function messagePoint(message: InformationMessage, index: number, count: number): readonly [number, number] {
  const t = index / Math.max(1, count - 1);
  if (message === "wave") return [t, .5 + Math.sin(t * Math.PI * 4) * .24];
  if (t < 1 / 3) return [t * 3 * .5, 1 - t * 3];
  if (t < 2 / 3) return [.5 + (t - 1 / 3) * 3 * .5, (t - 1 / 3) * 3];
  return [1 - (t - 2 / 3) * 3, 1];
}

export function InformationParadox({
  progress,
  channel,
  message,
  showIsland,
  reducedMotion,
  paused,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef({ progress, channel, message, showIsland, reducedMotion, paused });
  const accessibleSummary = useMemo(() => {
    const sample = PAGE_SAMPLES[Math.round(Math.max(0, Math.min(1, progress)) * (PAGE_SAMPLES.length - 1))]!;
    return `Information-paradox teaching model at ${Math.round(progress * 100)} percent of an idealized lifetime. The thermal-only entropy is ${sample.hawkingSemiclassical.toFixed(2)} and the unitary Page-curve entropy is ${sample.unitaryPage.toFixed(2)} on a normalized scale.`;
  }, [progress]);

  useEffect(() => {
    stateRef.current = { progress, channel, message, showIsland, reducedMotion, paused };
    canvasRef.current?.dispatchEvent(new Event("noether-information-render"));
  }, [channel, message, paused, progress, reducedMotion, showIsland]);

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
      const run = Math.max(0, Math.min(1, state.progress));
      const compact = width < 760;
      context.clearRect(0, 0, width, height);
      context.fillStyle = "#020407";
      context.fillRect(0, 0, width, height);

      for (let index = 0; index < 170; index += 1) {
        const x = seeded(index, 2) * width;
        const y = seeded(index, 5) * height;
        const pulse = state.reducedMotion ? .36 : .15 + .42 * Math.sin(now * .0005 + index) ** 2;
        context.fillStyle = `rgba(190,214,255,${pulse})`;
        context.fillRect(x, y, index % 23 === 0 ? 1.8 : 1, index % 23 === 0 ? 1.8 : 1);
      }

      const holeX = compact ? width * .50 : width * .31;
      const holeY = compact ? height * .35 : height * .46;
      const baseRadius = Math.min(width, height) * (compact ? .13 : .16);
      const remainingMass = Math.max(.035, (1 - run) ** (1 / 3));
      const radius = baseRadius * (.20 + .80 * remainingMass);
      const horizonGlow = context.createRadialGradient(holeX, holeY, radius * .75, holeX, holeY, radius * 1.75);
      horizonGlow.addColorStop(0, "rgba(0,0,0,1)");
      horizonGlow.addColorStop(.50, "rgba(0,0,0,1)");
      horizonGlow.addColorStop(.64, "rgba(113,146,255,.56)");
      horizonGlow.addColorStop(.78, "rgba(113,146,255,.13)");
      horizonGlow.addColorStop(1, "rgba(113,146,255,0)");
      context.fillStyle = horizonGlow;
      context.fillRect(holeX - baseRadius * 2, holeY - baseRadius * 2, baseRadius * 4, baseRadius * 4);
      context.fillStyle = "#000";
      context.beginPath();
      context.arc(holeX, holeY, radius, 0, Math.PI * 2);
      context.fill();

      const horizonCells = 42;
      context.strokeStyle = "rgba(113,146,255,.54)";
      context.lineWidth = 1;
      for (let index = 0; index < horizonCells; index += 1) {
        const angle = index / horizonCells * Math.PI * 2 + now * (state.reducedMotion ? 0 : .000015);
        const cellRadius = radius * 1.08;
        const x = holeX + Math.cos(angle) * cellRadius;
        const y = holeY + Math.sin(angle) * cellRadius;
        context.beginPath();
        context.arc(x, y, 1.4, 0, Math.PI * 2);
        context.stroke();
      }

      if (run < .24) {
        const fall = Math.min(1, run / .24);
        const symbolY = holeY - baseRadius * (2.6 - fall * 1.85);
        context.strokeStyle = DESIGN_COLORS.engine;
        context.lineWidth = 3;
        context.beginPath();
        for (let index = 0; index < 28; index += 1) {
          const point = messagePoint(state.message, index, 28);
          const x = holeX - baseRadius * .42 + point[0] * baseRadius * .84;
          const y = symbolY - baseRadius * .32 + point[1] * baseRadius * .64;
          if (index === 0) context.moveTo(x, y); else context.lineTo(x, y);
        }
        context.stroke();
      }

      const radiationCount = Math.floor(14 + run * 76);
      const correlationReveal = state.channel === "unitary" ? Math.max(0, (run - .48) / .52) : 0;
      const radiationPoints: Array<readonly [number, number]> = [];
      for (let index = 0; index < radiationCount; index += 1) {
        const birth = index / Math.max(1, radiationCount - 1);
        const angle = seeded(index, 11) * Math.PI * 2;
        const travel = .18 + Math.max(0, run - birth * .78) * (1.4 + seeded(index, 13) * .9);
        let x = holeX + Math.cos(angle) * baseRadius * (1.06 + travel * 3.4);
        let y = holeY + Math.sin(angle) * baseRadius * (1.06 + travel * 3.4);
        if (state.channel === "unitary" && correlationReveal > 0) {
          const target = messagePoint(state.message, index % 28, 28);
          const targetX = compact ? width * (.15 + target[0] * .70) : width * (.58 + target[0] * .32);
          const targetY = compact ? height * (.68 + target[1] * .18) : height * (.22 + target[1] * .24);
          const assemble = correlationReveal * correlationReveal * .78;
          x = x * (1 - assemble) + targetX * assemble;
          y = y * (1 - assemble) + targetY * assemble;
        }
        radiationPoints.push([x, y]);
        const temperatureJitter = seeded(index, 19);
        context.fillStyle = temperatureJitter > .58 ? "#dce8ff" : temperatureJitter > .26 ? "#7192ff" : "#ffbb5f";
        context.globalAlpha = .40 + .60 * Math.min(1, travel);
        context.beginPath();
        context.arc(x, y, 1.6 + seeded(index, 23) * 2.3, 0, Math.PI * 2);
        context.fill();
      }
      context.globalAlpha = 1;

      if (state.channel === "unitary" && correlationReveal > .18) {
        context.strokeStyle = `rgba(108,239,197,${.10 + correlationReveal * .40})`;
        context.lineWidth = 1;
        for (let index = 1; index < radiationPoints.length; index += 3) {
          const prior = radiationPoints[index - 1]!;
          const current = radiationPoints[index]!;
          context.beginPath();
          context.moveTo(prior[0], prior[1]);
          context.lineTo(current[0], current[1]);
          context.stroke();
        }
      }

      if (state.showIsland) {
        context.setLineDash([7, 6]);
        context.strokeStyle = DESIGN_COLORS.gpt;
        context.lineWidth = 2;
        context.beginPath();
        context.ellipse(holeX + radius * .12, holeY, radius * .55, radius * .36, -.18, 0, Math.PI * 2);
        context.stroke();
        context.setLineDash([]);
        context.fillStyle = DESIGN_COLORS.gpt;
        context.font = "11px IBM Plex Mono, monospace";
        context.fillText("ISLAND · ENTROPY BOOKKEEPING REGION", holeX - radius * .95, holeY + radius * 1.55);
      }

      const chartLeft = compact ? 34 : width * .57;
      const chartRight = width - 38;
      const chartTop = compact ? height * .63 : height * .57;
      const chartBottom = height * .88;
      context.strokeStyle = "#3a4b54";
      context.lineWidth = 1;
      context.beginPath();
      context.moveTo(chartLeft, chartTop);
      context.lineTo(chartLeft, chartBottom);
      context.lineTo(chartRight, chartBottom);
      context.stroke();

      const drawCurve = (key: "hawkingSemiclassical" | "unitaryPage", color: string, dashed: boolean) => {
        context.strokeStyle = color;
        context.lineWidth = key === "unitaryPage" ? 3 : 2;
        context.setLineDash(dashed ? [7, 6] : []);
        context.beginPath();
        PAGE_SAMPLES.forEach((sample, index) => {
          const x = chartLeft + sample.lifetimeFraction * (chartRight - chartLeft);
          const y = chartBottom - sample[key] * (chartBottom - chartTop);
          if (index === 0) context.moveTo(x, y); else context.lineTo(x, y);
        });
        context.stroke();
        context.setLineDash([]);
      };
      drawCurve("hawkingSemiclassical", DESIGN_COLORS.vermilion, true);
      drawCurve("unitaryPage", DESIGN_COLORS.engine, false);

      const cursorX = chartLeft + run * (chartRight - chartLeft);
      context.strokeStyle = "rgba(232,239,241,.72)";
      context.beginPath();
      context.moveTo(cursorX, chartTop);
      context.lineTo(cursorX, chartBottom);
      context.stroke();

      const pageX = chartLeft + PAGE_TRANSITION.lifetimeFraction * (chartRight - chartLeft);
      context.fillStyle = DESIGN_COLORS.paperMuted;
      context.font = "10px IBM Plex Mono, monospace";
      context.fillText("PAGE TRANSITION", pageX - 40, chartTop - 12);
      context.fillStyle = DESIGN_COLORS.vermilion;
      context.fillText("SEMICLASSICAL HAWKING", chartLeft, chartTop + 16);
      context.fillStyle = DESIGN_COLORS.engine;
      context.fillText("UNITARY TARGET", chartLeft, chartTop + 32);
      context.fillStyle = DESIGN_COLORS.paperMuted;
      context.fillText("RADIATION ENTROPY", chartLeft, chartTop - 30);
      context.fillText("EVAPORATION →", chartRight - 92, chartBottom + 21);
      recordCanvasMotionFrame(canvas);
    };

    const wake = () => draw(performance.now());
    const observer = new ResizeObserver(wake);
    observer.observe(canvas);
    canvas.addEventListener("noether-information-render", wake);
    draw(performance.now());
    const stop = startVisibilitySafeLoop((now) => {
      const state = stateRef.current;
      if (!state.paused && !state.reducedMotion) draw(now);
    });
    return () => {
      stop();
      observer.disconnect();
      canvas.removeEventListener("noether-information-render", wake);
    };
  }, []);

  return <section className={styles.informationStage}>
    <canvas ref={canvasRef} data-motion-animates="true" aria-label={accessibleSummary} />
    <div className={styles.informationLegend}>
      <span>ONE QUANTUM · THERMAL-LOOKING</span>
      <span>GLOBAL CORRELATIONS · POSSIBLE STRUCTURE</span>
      <span>CURVES · THEORY, NOT OBSERVATION</span>
    </div>
  </section>;
}

