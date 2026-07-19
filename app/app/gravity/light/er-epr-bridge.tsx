"use client";

import { useEffect, useRef } from "react";
import { DESIGN_COLORS } from "@/lib/design/tokens";
import { recordCanvasMotionFrame } from "@/lib/qa/canvas-motion-gate";
import { startVisibilitySafeLoop } from "@/lib/qa/visibility-safe-loop";
import styles from "./black-hole.module.css";

export type BridgePhase = "pair" | "bridge" | "drop" | "read" | "attack" | "open";

type Props = Readonly<{
  phase: BridgePhase;
  measureCount: number;
  reducedMotion: boolean;
  paused: boolean;
}>;

/** Ephemeral animation state the render loop owns (not React state). */
type Live = {
  phase: BridgePhase;
  measureCount: number;
  reducedMotion: boolean;
  paused: boolean;
  measureAt: number;
  phaseAt: number;
};

export function ErEprBridge({ phase, measureCount, reducedMotion, paused }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const liveRef = useRef<Live>({ phase, measureCount, reducedMotion, paused, measureAt: -1e9, phaseAt: 0 });

  useEffect(() => {
    const live = liveRef.current;
    if (measureCount !== live.measureCount) live.measureAt = performance.now();
    if (phase !== live.phase) live.phaseAt = performance.now();
    live.phase = phase;
    live.measureCount = measureCount;
    live.reducedMotion = reducedMotion;
    live.paused = paused;
    canvasRef.current?.dispatchEvent(new Event("noether-bridge-render"));
  }, [measureCount, paused, phase, reducedMotion]);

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
      const live = liveRef.current;
      const t = live.reducedMotion ? 0.4 : now * 0.001;
      const sincePhase = live.reducedMotion ? 9 : (now - live.phaseAt) * 0.001;
      const sinceMeasure = live.reducedMotion ? 0.6 : (now - live.measureAt) * 0.001;

      context.fillStyle = "#03060a";
      context.fillRect(0, 0, width, height);
      for (let index = 0; index < 90; index += 1) {
        const x = ((Math.sin(index * 91.17) * 43758.5 % 1) + 1) % 1 * width;
        const y = ((Math.sin(index * 17.73 + 2) * 24634.7 % 1) + 1) % 1 * height;
        const pulse = live.reducedMotion ? 0.4 : 0.14 + 0.5 * Math.sin(t * 0.9 + index) ** 2;
        context.fillStyle = `rgba(194,219,255,${pulse})`;
        context.fillRect(x, y, index % 11 === 0 ? 1.6 : 1, 1);
      }

      const leftX = width * 0.30;
      const rightX = width * 0.70;
      const midY = height * 0.52;
      const mouthR = Math.min(width, height) * 0.085;
      const throatX = width * 0.5;
      const wormhole = live.phase !== "pair";
      const horizon = live.phase === "drop" || live.phase === "read" || live.phase === "attack" || live.phase === "open";
      // rAF timestamps can trail performance.now() captured in the props effect —
      // clamp so no time-derived factor ever goes negative (negative radii throw).
      const grow = wormhole ? Math.max(0, Math.min(1, sincePhase / 1.2)) : 0;

      // Coupling animation for the open phase (throat widens, one quantum crosses).
      const opening = live.phase === "open" ? Math.max(0, Math.min(1, sincePhase / 6)) : 0;
      const throatGap = mouthR * (0.24 + 0.5 * Math.sin(Math.min(1, Math.max(0, (opening - 0.25) / 0.55)) * Math.PI) * (opening > 0 ? 1 : 0));

      if (wormhole) {
        // Embedding-diagram hourglass: two mouths joined at a narrow throat.
        context.strokeStyle = `rgba(113,146,255,${0.5 * grow})`;
        context.lineWidth = 1.6;
        for (const sign of [-1, 1]) {
          context.beginPath();
          context.moveTo(leftX, midY + sign * mouthR * grow);
          context.bezierCurveTo(
            leftX + (throatX - leftX) * 0.62, midY + sign * mouthR * grow,
            throatX - mouthR * 0.6, midY + sign * throatGap,
            throatX, midY + sign * throatGap,
          );
          context.bezierCurveTo(
            throatX + mouthR * 0.6, midY + sign * throatGap,
            rightX - (rightX - throatX) * 0.62, midY + sign * mouthR * grow,
            rightX, midY + sign * mouthR * grow,
          );
          context.stroke();
        }
        // Contour rings suggesting the funnels.
        for (let ring = 1; ring <= 3; ring += 1) {
          const fraction = ring / 3.4;
          context.strokeStyle = `rgba(113,146,255,${(0.34 - fraction * 0.22) * grow})`;
          for (const mouthX of [leftX, rightX]) {
            const towardThroat = mouthX < throatX ? 1 : -1;
            context.beginPath();
            context.ellipse(mouthX + towardThroat * (throatX - leftX) * fraction * 0.72, midY,
              Math.max(2, mouthR * (1 - fraction * 0.8)) * grow, Math.max(2, (mouthR * (1 - fraction * 0.8)) * 0.36) * grow, 0, 0, Math.PI * 2);
            context.stroke();
          }
        }
      } else {
        // Plain entanglement thread between the bare pair.
        context.strokeStyle = "rgba(113,146,255,.62)";
        context.lineWidth = 1.6;
        context.beginPath();
        for (let sample = 0; sample <= 90; sample += 1) {
          const fraction = sample / 90;
          const x = leftX + (rightX - leftX) * fraction;
          const y = midY + Math.sin(fraction * 14 + t * 2.4) * 7 * Math.sin(fraction * Math.PI);
          if (sample === 0) context.moveTo(x, y); else context.lineTo(x, y);
        }
        context.stroke();
      }

      // Mouth rings.
      for (const mouthX of [leftX, rightX]) {
        context.strokeStyle = wormhole ? DESIGN_COLORS.gpt : "rgba(113,146,255,.4)";
        context.lineWidth = 2;
        context.beginPath();
        context.ellipse(mouthX, midY, mouthR, mouthR * (wormhole ? 1 : 0.32), 0, 0, Math.PI * 2);
        context.stroke();
      }

      // Left horizon after the drop: the mouth becomes a black hole.
      if (horizon) {
        const glow = context.createRadialGradient(leftX, midY, mouthR * 0.7, leftX, midY, mouthR * 1.9);
        glow.addColorStop(0, "rgba(0,0,0,1)");
        glow.addColorStop(0.62, "rgba(0,0,0,1)");
        glow.addColorStop(0.78, "rgba(255,187,95,.34)");
        glow.addColorStop(1, "rgba(255,187,95,0)");
        context.fillStyle = glow;
        context.fillRect(leftX - mouthR * 2, midY - mouthR * 2, mouthR * 4, mouthR * 4);
        context.fillStyle = "#000";
        context.beginPath();
        context.arc(leftX, midY, mouthR * 1.06, 0, Math.PI * 2);
        context.fill();
        context.strokeStyle = DESIGN_COLORS.paperMuted;
        context.setLineDash([4, 5]);
        context.beginPath();
        context.arc(leftX, midY, mouthR * 1.06, 0, Math.PI * 2);
        context.stroke();
        context.setLineDash([]);
      }

      // The pair. Left partner sits inside the horizon once dropped.
      const measured = sinceMeasure >= 0 && sinceMeasure < 1.4;
      const collapse = measured ? Math.sin(Math.max(0, Math.min(1, sinceMeasure / 1.4)) * Math.PI) : 0;
      const spinUpLeft = live.measureCount % 2 === 0;
      for (const side of ["left", "right"] as const) {
        const x = side === "left" ? leftX : rightX;
        const inside = horizon && side === "left";
        const color = side === "right" ? DESIGN_COLORS.learner : DESIGN_COLORS.paper;
        context.globalAlpha = inside ? 0.42 : 1;
        context.fillStyle = color;
        context.beginPath();
        context.arc(x, midY, 6.5, 0, Math.PI * 2);
        context.fill();
        if (live.measureCount > 0) {
          const up = side === "left" ? spinUpLeft : !spinUpLeft;
          context.strokeStyle = measured ? DESIGN_COLORS.engine : color;
          context.lineWidth = 2.2;
          context.beginPath();
          context.moveTo(x, midY + (up ? 16 : -16));
          context.lineTo(x, midY + (up ? -16 : 16));
          context.lineTo(x + (up ? -5 : 5), midY + (up ? -9 : 9));
          context.moveTo(x, midY + (up ? -16 : 16));
          context.lineTo(x + (up ? 5 : -5), midY + (up ? -9 : 9));
          context.stroke();
        }
        if (measured && !inside) {
          context.strokeStyle = `rgba(215,245,66,${0.85 * collapse})`;
          context.lineWidth = 2;
          context.beginPath();
          context.arc(x, midY, 12 + collapse * 22, 0, Math.PI * 2);
          context.stroke();
        }
        context.globalAlpha = 1;
      }

      // The read phase stamps the theorem at the throat on every measurement.
      if ((live.phase === "read" || live.phase === "attack") && measured) {
        context.strokeStyle = DESIGN_COLORS.vermilion;
        context.lineWidth = 3;
        context.beginPath();
        context.moveTo(throatX - 11, midY - 11); context.lineTo(throatX + 11, midY + 11);
        context.moveTo(throatX + 11, midY - 11); context.lineTo(throatX - 11, midY + 11);
        context.stroke();
        context.fillStyle = DESIGN_COLORS.vermilion;
        context.font = "11px IBM Plex Mono, monospace";
        context.fillText("NO SIGNAL CROSSES · THEOREM", throatX - 96, midY - 24);
      }

      if (live.phase === "attack") {
        // A local operation can agitate the outside system, but the no-signalling
        // boundary prevents it from becoming a chosen remote operation behind the horizon.
        const localPulse = live.reducedMotion ? 0.65 : 0.35 + 0.3 * Math.sin(t * 5) ** 2;
        context.strokeStyle = `rgba(255,91,72,${localPulse})`;
        context.lineWidth = 2.4;
        for (let ring = 1; ring <= 4; ring += 1) {
          context.beginPath();
          context.arc(rightX, midY, 16 + ring * 13 + localPulse * 6, 0, Math.PI * 2);
          context.stroke();
        }
        context.strokeStyle = DESIGN_COLORS.vermilion;
        context.setLineDash([5, 5]);
        context.beginPath();
        context.moveTo(throatX, midY - mouthR * 1.15);
        context.lineTo(throatX, midY + mouthR * 1.15);
        context.stroke();
        context.setLineDash([]);
        context.fillStyle = DESIGN_COLORS.vermilion;
        context.font = "11px IBM Plex Mono, monospace";
        context.fillText("LOCAL OPERATION · NO REMOTE DETONATION", throatX + 16, midY + mouthR * 1.45);
      }

      if (live.phase === "open") {
        // Negative-energy coupling pulses run inward along both arms.
        const pulse = Math.min(1, opening / 0.4);
        if (pulse < 1) {
          context.fillStyle = DESIGN_COLORS.gpt;
          for (const [fromX, toX] of [[width * 0.06, throatX], [width * 0.94, throatX]] as const) {
            const x = fromX + (toX - fromX) * pulse;
            context.beginPath();
            context.arc(x, midY, 4, 0, Math.PI * 2);
            context.fill();
          }
        }
        // One quantum actually crosses: interior partner → outside partner.
        const crossing = Math.min(1, Math.max(0, (opening - 0.45) / 0.5));
        if (crossing > 0 && crossing < 1) {
          const x = leftX + (rightX - leftX) * crossing;
          context.fillStyle = DESIGN_COLORS.engine;
          context.beginPath();
          context.arc(x, midY, 5, 0, Math.PI * 2);
          context.fill();
          context.strokeStyle = "rgba(215,245,66,.5)";
          context.beginPath();
          context.moveTo(leftX, midY);
          context.lineTo(x, midY);
          context.stroke();
        }
        if (opening >= 0.95) {
          context.strokeStyle = DESIGN_COLORS.engine;
          context.lineWidth = 2.4;
          context.beginPath();
          context.ellipse(rightX, midY, mouthR + 7 + 3 * Math.sin(t * 3), (mouthR + 7) * 0.94, 0, 0, Math.PI * 2);
          context.stroke();
          context.fillStyle = DESIGN_COLORS.engine;
          context.font = "11px IBM Plex Mono, monospace";
          context.fillText("MESSAGE RECEIVED · TELEPORTATION IN A WORMHOLE COSTUME", rightX - mouthR * 1.4, midY + mouthR * 1.9);
        }
      }

      context.fillStyle = DESIGN_COLORS.paperMuted;
      context.font = "11px IBM Plex Mono, monospace";
      context.fillText(live.phase === "pair" ? "TWO PARTICLES · ONE SHARED STATE" : "ENTANGLEMENT ↔ GEOMETRY? · ER = EPR, CONJECTURE",
        18, height - 18);
      recordCanvasMotionFrame(canvas);
    };

    const wake = () => draw(performance.now());
    const observer = new ResizeObserver(wake);
    observer.observe(canvas);
    canvas.addEventListener("noether-bridge-render", wake);
    draw(performance.now());
    const stop = startVisibilitySafeLoop((now) => {
      const live = liveRef.current;
      if (!live.paused && !live.reducedMotion) draw(now);
    });
    return () => {
      stop();
      observer.disconnect();
      canvas.removeEventListener("noether-bridge-render", wake);
    };
  }, []);

  return <canvas
    ref={canvasRef}
    className={styles.bridgeCanvas}
    data-motion-animates="true"
    aria-label="ER equals EPR teaching model: correlated measurements do not signal or remotely destroy a black hole; a specially coupled holographic toy model briefly opens a two-sided throat."
  />;
}
