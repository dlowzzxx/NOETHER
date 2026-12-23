"use client";

import { useEffect, useMemo, useRef } from "react";
import { DESIGN_COLORS } from "@/lib/design/tokens";
import { recordCanvasMotionFrame } from "@/lib/qa/canvas-motion-gate";
import { startVisibilitySafeLoop } from "@/lib/qa/visibility-safe-loop";
import styles from "./black-hole.module.css";

const SOLAR_MASS_KG = 1.98847e30;
const HAWKING_SOLAR_K = 6.17e-8;
const EVAPORATION_SOLAR_YEARS = 2.10e67;
const HAWKING_SOLAR_POWER_W = 9.00e-29;

export function hawkingValues(massSolar: number): { temperatureK: number; lifetimeYears: number; powerW: number; massKg: number } {
  return {
    temperatureK: HAWKING_SOLAR_K / massSolar,
    lifetimeYears: EVAPORATION_SOLAR_YEARS * massSolar ** 3,
    powerW: HAWKING_SOLAR_POWER_W / massSolar ** 2,
    massKg: massSolar * SOLAR_MASS_KG,
  };
}

function scientific(value: number, digits = 2): string {
  if (!Number.isFinite(value) || value === 0) return String(value);
  const exponent = Math.floor(Math.log10(Math.abs(value)));
  return `${(value / 10 ** exponent).toFixed(digits)}×10^${exponent}`;
}

type Props = Readonly<{
  massSolar: number;
  progress: number;
  showCartoon: boolean;
  reducedMotion: boolean;
  paused: boolean;
}>;

export function HawkingFuture({ massSolar, progress, showCartoon, reducedMotion, paused }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const renderRef = useRef({ massSolar, progress, showCartoon, reducedMotion, paused });
  const values = useMemo(() => hawkingValues(massSolar), [massSolar]);

  useEffect(() => {
    renderRef.current = { massSolar, progress, showCartoon, reducedMotion, paused };
    canvasRef.current?.dispatchEvent(new Event("noether-hawking-render"));
  }, [massSolar, paused, progress, reducedMotion, showCartoon]);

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
      const state = renderRef.current;
      const run = Math.max(0, Math.min(1, state.progress));
      context.fillStyle = "#03070a";
      context.fillRect(0, 0, width, height);

      const sky = context.createRadialGradient(width * .24, height * .45, 0, width * .24, height * .45, Math.max(width, height) * .8);
      sky.addColorStop(0, "rgba(20,32,49,.82)");
      sky.addColorStop(.35, "rgba(6,13,22,.42)");
      sky.addColorStop(1, "rgba(2,5,8,0)");
      context.fillStyle = sky;
      context.fillRect(0, 0, width, height);
      for (let index = 0; index < 110; index += 1) {
        const x = ((Math.sin(index * 91.17) * 43758.5 % 1) + 1) % 1 * width;
        const y = ((Math.sin(index * 17.73 + 2) * 24634.7 % 1) + 1) % 1 * height;
        const pulse = state.reducedMotion ? .45 : .18 + .55 * Math.sin(now * .0007 + index) ** 2;
        context.fillStyle = `rgba(194,219,255,${pulse})`;
        context.fillRect(x, y, index % 9 === 0 ? 1.7 : 1, index % 9 === 0 ? 1.7 : 1);
      }

      const chartLeft = width < 760 ? 28 : width * .44;
      const chartRight = width - 34;
      const chartTop = height * (width < 1_100 ? .50 : .24);
      const chartBottom = height * .78;
      context.strokeStyle = "#34464f";
      context.lineWidth = 1;
      context.beginPath();
      context.moveTo(chartLeft, chartTop);
      context.lineTo(chartLeft, chartBottom);
      context.lineTo(chartRight, chartBottom);
      context.stroke();

      context.strokeStyle = DESIGN_COLORS.vermilion;
      context.lineWidth = 3;
      context.shadowColor = DESIGN_COLORS.vermilion;
      context.shadowBlur = 8;
      context.beginPath();
      const samples = 220;
      const drawn = Math.max(1, Math.floor(samples * run));
      for (let index = 0; index <= drawn; index += 1) {
        const fraction = Math.min(.999999, index / samples);
        const remaining = Math.pow(1 - fraction, 1 / 3);
        const x = chartLeft + fraction * (chartRight - chartLeft);
        const y = chartBottom - remaining * (chartBottom - chartTop);
        if (index === 0) context.moveTo(x, y); else context.lineTo(x, y);
      }
      context.stroke();
      context.shadowBlur = 0;

      const massRatio = run >= 1 ? 0 : Math.pow(Math.max(0, 1 - run), 1 / 3);
      const holeX = width < 760 ? width * .5 : width * .22;
      const holeY = height * .46;
      const baseRadius = Math.min(width, height) * .15;
      const radius = Math.max(3, baseRadius * (.08 + .92 * massRatio));
      const glow = context.createRadialGradient(holeX, holeY, radius * .72, holeX, holeY, radius * 2.05);
      glow.addColorStop(0, "rgba(0,0,0,1)");
      glow.addColorStop(.54, "rgba(0,0,0,1)");
      glow.addColorStop(.68, `rgba(113,146,255,${.18 + (1 - massRatio) * .72})`);
      glow.addColorStop(.82, `rgba(177,205,255,${.08 + (1 - massRatio) * .30})`);
      glow.addColorStop(1, "rgba(113,146,255,0)");
      context.fillStyle = glow;
      context.fillRect(holeX - baseRadius * 2.4, holeY - baseRadius * 2.4, baseRadius * 4.8, baseRadius * 4.8);
      context.fillStyle = "#000";
      context.beginPath();
      context.arc(holeX, holeY, radius, 0, Math.PI * 2);
      context.fill();

      const radiationStrength = .08 + (1 - massRatio) ** 3 * .92;
      for (let index = 0; index < 84; index += 1) {
        const angle = index / 84 * Math.PI * 2 + index * .73;
        const speed = .42 + (index % 9) * .06;
        const phase = state.reducedMotion ? .64 : (now * .00011 * speed + index * .071 + run * .8) % 1;
        const distance = Math.max(radius * 1.15, baseRadius * (.30 + phase * (1.7 + radiationStrength * 2.1)));
        const particleX = holeX + Math.cos(angle) * distance;
        const particleY = holeY + Math.sin(angle) * distance;
        const alpha = (.12 + radiationStrength * .66) * Math.sin(phase * Math.PI);
        const streak = (2.5 + radiationStrength * 11) * (0.4 + phase);
        context.strokeStyle = index % 4 === 0 ? `rgba(255,187,95,${alpha})` : `rgba(177,205,255,${alpha})`;
        context.lineWidth = 1 + radiationStrength * 1.8;
        context.beginPath();
        context.moveTo(particleX, particleY);
        context.lineTo(particleX + Math.cos(angle) * streak, particleY + Math.sin(angle) * streak);
        context.stroke();
      }

      if (state.showCartoon) {
        for (let pair = 0; pair < 3; pair += 1) {
          const phase = state.reducedMotion ? .62 : (now * .00024 + pair * .34) % 1;
          const birthX = holeX + Math.max(radius * 1.18, baseRadius * (.42 + pair * .15));
          const birthY = holeY - baseRadius * (.48 - pair * .42);
          const inwardX = birthX - baseRadius * .68 * phase;
          const inwardY = birthY + baseRadius * .48 * phase;
          const outwardX = birthX + baseRadius * 1.38 * phase;
          const outwardY = birthY - baseRadius * .72 * phase;
          context.strokeStyle = `rgba(151,171,184,${.25 + .55 * (1 - phase)})`;
          context.setLineDash([5, 5]);
          context.beginPath();
          context.moveTo(birthX, birthY); context.lineTo(inwardX, inwardY);
          context.moveTo(birthX, birthY); context.lineTo(outwardX, outwardY);
          context.stroke();
          context.setLineDash([]);
          context.fillStyle = DESIGN_COLORS.gpt;
          context.beginPath(); context.arc(inwardX, inwardY, 3.5 + pair, 0, Math.PI * 2); context.fill();
          context.fillStyle = DESIGN_COLORS.paper;
          context.beginPath(); context.arc(outwardX, outwardY, 3.5 + pair, 0, Math.PI * 2); context.fill();
        }
      }

      const endpoint = Math.max(0, Math.min(1, (run - .86) / .14));
      if (endpoint > 0) {
        context.strokeStyle = `rgba(255,113,91,${.35 + endpoint * .65})`;
        context.lineWidth = 2 + endpoint * 5;
        for (let index = 0; index < 32; index += 1) {
          const angle = index / 32 * Math.PI * 2;
          const inner = baseRadius * .16;
          const outer = baseRadius * (.42 + endpoint * 3.5) * (.72 + (index % 7) * .045);
          context.beginPath();
          context.moveTo(holeX + Math.cos(angle) * inner, holeY + Math.sin(angle) * inner);
          context.lineTo(holeX + Math.cos(angle) * outer, holeY + Math.sin(angle) * outer);
          context.stroke();
        }
        context.fillStyle = DESIGN_COLORS.vermilion;
        context.font = "12px IBM Plex Mono, monospace";
        context.fillText("SEMICLASSICAL MODEL ENDS · QUANTUM-GRAVITY ENDPOINT UNKNOWN", Math.max(18, holeX - baseRadius * 1.65), holeY + baseRadius * 2.75);
      }

      context.font = "12px IBM Plex Mono, monospace";
      context.fillStyle = DESIGN_COLORS.paperMuted;
      context.fillText("MASS REMAINING", chartLeft, chartTop - 20);
      context.fillText("0", chartLeft - 4, chartBottom + 22);
      context.fillText("IDEALIZED LIFETIME →", chartRight - 152, chartBottom + 22);
      context.fillStyle = DESIGN_COLORS.vermilion;
      context.fillText(`${Math.round(run * 100)}% OF IDEALIZED LIFETIME`, chartLeft, chartTop + 18);
      recordCanvasMotionFrame(canvas);
    };

    const wake = () => draw(performance.now());
    const observer = new ResizeObserver(wake);
    observer.observe(canvas);
    canvas.addEventListener("noether-hawking-render", wake);
    draw(performance.now());
    const stop = startVisibilitySafeLoop((now) => {
      const state = renderRef.current;
      if (!state.paused && !state.reducedMotion) draw(now);
    });
    return () => {
      stop();
      observer.disconnect();
      canvas.removeEventListener("noether-hawking-render", wake);
    };
  }, []);

  return <section className={styles.hawkingStage}>
    <canvas ref={canvasRef} data-motion-animates="true" aria-label="Idealized Hawking evaporation curve. The mass decreases slowly, then rapidly near a predicted endpoint that has not been observed." />
    <dl className={styles.hawkingReadout}>
      <div><dt>MASS</dt><dd>{massSolar.toPrecision(3)} M☉</dd></div>
      <div><dt>HAWKING TEMPERATURE</dt><dd>{scientific(values.temperatureK)} K</dd></div>
      <div><dt>IDEALIZED POWER</dt><dd>{scientific(values.powerW)} W</dd></div>
      <div><dt>IDEALIZED LIFETIME</dt><dd>{scientific(values.lifetimeYears)} years</dd></div>
      <div><dt>MICROWAVE BACKGROUND</dt><dd>2.725 K · {values.temperatureK < 2.725 ? "hotter than this hole" : "colder than this hole"}</dd></div>
    </dl>
  </section>;
}
