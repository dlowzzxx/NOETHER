"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { DESIGN_CSS_VARIABLES } from "@/lib/design/tokens";
import { armCanvasMotionGate, recordCanvasMotionFrame } from "@/lib/qa/canvas-motion-gate";
import { startVisibilitySafeLoop } from "@/lib/qa/visibility-safe-loop";
import styles from "./orbit-case-story.module.css";

const DURATION_MS = 11_000;

function clamp(value: number, minimum = 0, maximum = 1): number {
  return Math.max(minimum, Math.min(maximum, value));
}

function wrappedDistance(angle: number, target: number): number {
  const raw = Math.abs(angle - target) % (Math.PI * 2);
  return Math.min(raw, Math.PI * 2 - raw);
}

function drawOrbit(
  context: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  earthRadius: number,
  completion: number,
  kind: "truth" | "broken" | "corrected",
) {
  const samples = Math.max(2, Math.floor(260 * clamp(completion)));
  context.beginPath();
  for (let index = 0; index <= samples; index += 1) {
    const angle = -Math.PI * .84 + index / 260 * Math.PI * 2;
    const dip = Math.exp(-Math.pow(wrappedDistance(angle, Math.PI * .44) / .54, 2));
    const radius = kind === "broken"
      ? earthRadius * (1.73 - dip * 1.05)
      : earthRadius * (1.69 + (kind === "corrected" ? .012 * Math.sin(angle * 3) : 0));
    const x = centerX + Math.cos(angle) * radius * 1.13;
    const y = centerY + Math.sin(angle) * radius * .78;
    if (index === 0) context.moveTo(x, y);
    else context.lineTo(x, y);
  }
  context.stroke();
}

function drawStory(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  progress: number,
) {
  context.clearRect(0, 0, width, height);
  context.fillStyle = "#030608";
  context.fillRect(0, 0, width, height);
  const centerX = width * .5;
  const centerY = height * .5;
  const earthRadius = Math.min(width, height) * .19;

  const glow = context.createRadialGradient(centerX, centerY, earthRadius * .2, centerX, centerY, earthRadius * 1.25);
  glow.addColorStop(0, "rgba(28,82,103,.92)");
  glow.addColorStop(.76, "rgba(10,35,46,.96)");
  glow.addColorStop(1, "rgba(3,6,8,0)");
  context.fillStyle = glow;
  context.beginPath();
  context.arc(centerX, centerY, earthRadius * 1.25, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#0b2732";
  context.beginPath();
  context.arc(centerX, centerY, earthRadius, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = "rgba(113,146,255,.88)";
  context.lineWidth = 2;
  context.stroke();

  context.strokeStyle = "rgba(242,238,228,.34)";
  context.lineWidth = 2;
  context.setLineDash([5, 8]);
  drawOrbit(context, centerX, centerY, earthRadius, 1, "truth");
  context.setLineDash([]);

  const broken = clamp((progress - .10) / .43);
  if (broken > 0) {
    context.strokeStyle = "#ff715b";
    context.lineWidth = 4;
    context.setLineDash([12, 8]);
    drawOrbit(context, centerX, centerY, earthRadius, broken, "broken");
    context.setLineDash([]);
  }

  const corrected = clamp((progress - .55) / .34);
  if (corrected > 0) {
    context.strokeStyle = "#d7f542";
    context.lineWidth = 4;
    context.shadowColor = "rgba(215,245,66,.42)";
    context.shadowBlur = 10;
    drawOrbit(context, centerX, centerY, earthRadius, corrected, "corrected");
    context.shadowBlur = 0;
  }

  context.textAlign = "center";
  context.font = `${Math.max(15, Math.min(22, width * .021))}px IBM Plex Mono, Consolas, monospace`;
  context.fillStyle = "rgba(242,238,228,.82)";
  context.fillText("EARTH", centerX, centerY + 7);
  context.font = `${Math.max(12, Math.min(16, width * .015))}px IBM Plex Mono, Consolas, monospace`;
  context.fillStyle = "rgba(143,160,171,.9)";
  context.fillText("A SATELLITE CANNOT ORBIT UNDERGROUND", centerX, centerY + 32);

  if (progress > .43) {
    const stamp = clamp((progress - .43) / .08);
    context.save();
    context.globalAlpha = stamp;
    context.translate(centerX, centerY - earthRadius * .12);
    context.rotate(-.07);
    context.strokeStyle = "#ff715b";
    context.lineWidth = 3;
    context.strokeRect(-Math.min(250, width * .26), -31, Math.min(500, width * .52), 62);
    context.fillStyle = "#ff715b";
    context.font = `700 ${Math.max(17, Math.min(28, width * .026))}px IBM Plex Mono, Consolas, monospace`;
    context.fillText("3,197 KM INSIDE EARTH", 0, 9);
    context.restore();
  }

  if (progress > .84) {
    const reveal = clamp((progress - .84) / .08);
    context.globalAlpha = reveal;
    context.fillStyle = "#d7f542";
    context.font = `700 ${Math.max(15, Math.min(22, width * .021))}px IBM Plex Mono, Consolas, monospace`;
    context.fillText("CORRECTED MODEL · ≈1 KM ENDPOINT MISS", centerX, centerY - earthRadius * 1.64);
    context.globalAlpha = 1;
  }

  context.textAlign = "left";
}

export function OrbitCaseStory({
  onContinue,
  onOpenInstrument,
}: Readonly<{
  onContinue: () => void;
  onOpenInstrument: () => void;
}>) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    return canvas ? armCanvasMotionGate(canvas) : undefined;
  }, []);
  const elapsedRef = useRef(0);
  const [run, setRun] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [beat, setBeat] = useState(0);
  const [complete, setComplete] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const replay = useCallback(() => {
    elapsedRef.current = 0;
    setBeat(0);
    setComplete(false);
    setPlaying(true);
    setRun((current) => current + 1);
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReducedMotion(media.matches);
      if (media.matches) {
        elapsedRef.current = DURATION_MS;
        setBeat(3);
        setComplete(true);
        setPlaying(false);
      }
    };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    let previous = performance.now();
    const paint = (now: number) => {
      const delta = !playing || reducedMotion ? 0 : Math.min(80, Math.max(0, now - previous));
      previous = now;
      elapsedRef.current = Math.min(DURATION_MS, elapsedRef.current + delta);
      const progress = reducedMotion ? 1 : elapsedRef.current / DURATION_MS;
      const rectangle = canvas.getBoundingClientRect();
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      const width = Math.max(1, rectangle.width);
      const height = Math.max(1, rectangle.height);
      const pixelWidth = Math.round(width * ratio);
      const pixelHeight = Math.round(height * ratio);
      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
      }
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      drawStory(context, width, height, progress);
      recordCanvasMotionFrame(canvas);
      const nextBeat = progress < .33 ? 0 : progress < .62 ? 1 : progress < .9 ? 2 : 3;
      if (nextBeat !== beat) setBeat(nextBeat);
      if (progress >= 1 && !complete) {
        setComplete(true);
        setPlaying(false);
      }
    };
    return startVisibilitySafeLoop(paint);
  }, [beat, complete, playing, reducedMotion, run]);

  const beatCopy = [
    "To score the orbit AI, we compared it with a path labeled ‘correct.’",
    "That answer path missed reality by 1,463 km—and cut 3,197 km under Earth’s surface.",
    "After the reference was repaired, the model endpoint was off by about 1 km.",
    "The model looked wrong because the answer sheet was broken. NOETHER tests the test, too.",
  ][beat]!;

  return <main className={styles.story} style={DESIGN_CSS_VARIABLES}>
    <header>
      <span>ACT III · CASE FILE №1 · THIS ACTUALLY HAPPENED</span>
      <h1>The AI looked wrong.<br /><b>The answer sheet was worse.</b></h1>
      <p>{beatCopy}</p>
    </header>

    <section className={styles.visual} aria-label="Animated audit of the broken orbit benchmark">
      <canvas ref={canvasRef} aria-hidden="true" />
      <p className={styles.fallback}>A broken red reference path passes inside Earth. A corrected lime path remains outside and nearly matches the trusted orbit.</p>
    </section>

    <aside className={styles.explanation}>
      <span>THE WHOLE CASE IN ONE SENTENCE</span>
      <p>A score is only as trustworthy as its answer sheet.</p>
      <small>Diagram of a saved-artifact audit · not a live satellite trajectory</small>
    </aside>

    <nav className={styles.playback} aria-label="Case story playback">
      {!reducedMotion && !complete && <button type="button" onClick={() => setPlaying((current) => !current)}>{playing ? "PAUSE" : "RESUME"}</button>}
      {!complete && <button type="button" data-primary-action onClick={() => { elapsedRef.current = DURATION_MS; setBeat(3); setComplete(true); setPlaying(false); }}>SKIP ANIMATION</button>}
      {complete && <button type="button" onClick={replay}>REPLAY THE AUDIT</button>}
    </nav>

    {complete && <section className={styles.receipt}>
      <span>ACT III RECEIPT · YOU NOW KNOW</span>
      <h2>Before trusting a score, test the answer sheet.</h2>
      <p>Internal consistency did not catch an impossible orbit. Comparing the reference against physical reality did.</p>
      <div>
        <button type="button" onClick={onOpenInstrument}>ADVANCED · OPEN THE FORENSIC INSTRUMENT</button>
        <button type="button" data-primary-action onClick={onContinue}>CONTINUE · RUN THE LAW DUEL →</button>
      </div>
    </section>}
  </main>;
}
