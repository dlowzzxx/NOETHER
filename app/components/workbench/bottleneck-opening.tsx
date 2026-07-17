"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { CANVAS_EASING, drawStateGlow } from "@/lib/design/canvas-kit";
import { DESIGN_COLORS, DESIGN_CSS_VARIABLES, withAlpha } from "@/lib/design/tokens";
import { armCanvasMotionGate } from "@/lib/qa/canvas-motion-gate";
import styles from "./bottleneck-opening.module.css";

const PHASES = [
  {
    title: "A THOUGHT",
    durationMs: 13_000,
    caption: "A thought is structure: many relations can be present at once. A model's internal vectors use thousands of dimensions per token—not eleven, and not a little landscape inside its head.",
  },
  {
    title: "ATTENTION",
    durationMs: 10_500,
    caption: "Attention lets each token weight other tokens by relevance. No literal valleys. No gravity wells. A changing web of weighted relationships is already strange enough.",
  },
  {
    title: "THE BOTTLENECK",
    durationMs: 19_000,
    caption: "To reach a screen, the structure becomes a sequence: one token after another. Order is forced. Simultaneity disappears. Watch relations snap as the thought crosses the slit.",
  },
  {
    title: "RECONSTRUCTION",
    durationMs: 12_500,
    caption: "A reader—human or model—rebuilds a possible thought from the sentence alone. Fluently. Confidently. Partially.",
  },
  {
    title: "THE DIFF",
    durationMs: 14_000,
    caption: "In this staged example: 3 concepts survived, 4 merged into 2, 7 were lost, and 2 were invented. Compression loss plus confident reconstruction is one honest ingredient of hallucination.",
  },
  {
    title: "LEARN THE METHOD",
    durationMs: Number.POSITIVE_INFINITY,
    caption: "This opening is choreography, not a measurement. Learn predict → measure → diff in the playable course. Apply any question in the Question Lab — ChatGPT app.",
  },
] as const;

const TOKENS = ["THE", "BOTTLE", "CRUSHED", "BECAUSE", "OUTSIDE", "PRESSURE", "ROSE", "ON", "THE", "DRIVE DOWN"] as const;
const FILLER_SLOTS = new Set([0, 3, 6, 7, 8]);

type Fate = "kept" | "merged" | "lost";
interface ThoughtNode {
  readonly label: string;
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly fate: Fate;
  readonly tokenSlot?: number;
}

const THOUGHT_NODES: readonly ThoughtNode[] = [
  { label: "SEALED BOTTLE", x: -.78, y: -.28, z: .18, fate: "kept", tokenSlot: 1 },
  { label: "ALTITUDE", x: -.15, y: -.76, z: -.30, fate: "lost" },
  { label: "MOUNTAIN AIR", x: .48, y: -.64, z: .42, fate: "merged", tokenSlot: 4 },
  { label: "COAST AIR", x: .82, y: -.12, z: -.18, fate: "merged", tokenSlot: 4 },
  { label: "THIN AIR", x: .28, y: -.18, z: -.62, fate: "lost" },
  { label: "DENSE AIR", x: .74, y: .48, z: .22, fate: "lost" },
  { label: "OUTSIDE PRESSURE", x: .08, y: .66, z: .48, fate: "merged", tokenSlot: 5 },
  { label: "INSIDE PRESSURE", x: -.42, y: .60, z: -.20, fate: "merged", tokenSlot: 5 },
  { label: "TRAPPED MOLECULES", x: -.82, y: .30, z: .54, fate: "lost" },
  { label: "TEMPERATURE", x: -.48, y: -.05, z: -.70, fate: "lost" },
  { label: "WALLS FLEX", x: -.05, y: .16, z: .70, fate: "lost" },
  { label: "CRUSH", x: .35, y: .14, z: .12, fate: "kept", tokenSlot: 2 },
  { label: "VALVE?", x: -.22, y: -.38, z: .72, fate: "lost" },
  { label: "DRIVE DOWN", x: .40, y: .78, z: -.50, fate: "kept", tokenSlot: 9 },
] as const;

const EDGES: readonly (readonly [number, number, boolean?])[] = [
  [0, 7], [0, 10], [10, 11, true], [7, 11], [6, 11], [2, 4], [3, 5], [1, 4],
  [1, 13], [13, 3], [9, 4, true], [12, 7, true], [10, 9, true], [8, 7, true],
  [6, 5], [9, 8], [0, 12], [2, 1], [4, 6], [5, 11], [8, 10], [3, 6],
] as const;

const REBUILT = [
  { label: "BOTTLE", invented: false },
  { label: "OUTSIDE", invented: false },
  { label: "PRESSURE", invented: false },
  { label: "CRUSHED", invented: false },
  { label: "DRIVE DOWN", invented: false },
  { label: "HEAT", invented: true },
  { label: "WARM AIR", invented: true },
] as const;

const REBUILT_EDGES: readonly (readonly [number, number, boolean?])[] = [
  [0, 2], [2, 1], [4, 1], [2, 3], [0, 3], [5, 0, true], [5, 3, true], [6, 2, true],
] as const;

const STARS = Array.from({ length: 130 }, (_, index) => ({
  x: ((index * 73) % 131) / 131,
  y: ((index * 47 + 19) % 137) / 137,
  size: .35 + ((index * 17) % 10) / 9,
  phase: ((index * 31) % 100) / 100 * Math.PI * 2,
}));

const clamp = (value: number, minimum = 0, maximum = 1) => Math.max(minimum, Math.min(maximum, value));
const ease = CANVAS_EASING.inOutCubic;
const easeOut = CANVAS_EASING.outCubic;

function roundedRect(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  context.beginPath();
  context.roundRect(x, y, width, height, radius);
}

function drawScene(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  now: number,
  phase: number,
  progress: number,
) {
  context.clearRect(0, 0, width, height);
  context.fillStyle = DESIGN_COLORS.nightDeep;
  context.fillRect(0, 0, width, height);

  for (const star of STARS) {
    const alpha = .16 + .22 * (.5 + .5 * Math.sin(now * .001 + star.phase));
    context.fillStyle = withAlpha(DESIGN_COLORS.paperMuted, alpha);
    context.fillRect(star.x * width, star.y * height, star.size, star.size);
  }

  const compact = width < 720;
  const centerX = width * (compact ? .48 : .40);
  const centerY = height * (compact ? .46 : .45);
  const radius = Math.min(width, height) * (compact ? .25 : .29);
  const rotation = now * .00008;
  const slit = { x: width * (compact ? .80 : .74), y: height * .44 };
  const tokenY = height * (compact ? .76 : .80);
  const tokenWidth = Math.min(compact ? width * .092 : width * .068, 88);
  const tokenStart = width / 2 - TOKENS.length * tokenWidth / 2;
  const lostNodes = THOUGHT_NODES.filter((node) => node.fate === "lost");

  const basePosition = (node: ThoughtNode) => {
    const cosine = Math.cos(rotation);
    const sine = Math.sin(rotation);
    const x = node.x * cosine - node.z * sine;
    const z = node.x * sine + node.z * cosine;
    const perspective = 1 / (1.9 - z * .55);
    return {
      x: centerX + x * radius * 2 * perspective,
      y: centerY + node.y * radius * 1.65 * perspective,
      z,
      scale: perspective,
    };
  };

  const serializePosition = (node: ThoughtNode, index: number) => {
    const original = basePosition(node);
    if (phase < 2) return { ...original, serialized: 0 };
    if (phase > 2) {
      if (node.tokenSlot !== undefined) {
        return { x: tokenStart + (node.tokenSlot + .5) * tokenWidth, y: tokenY, z: 0, scale: .42, serialized: 1 };
      }
      const lostIndex = lostNodes.indexOf(node);
      return { x: width / 2 - lostNodes.length * 12 + lostIndex * 24, y: tokenY + 45, z: 0, scale: .35, serialized: 1 };
    }
    const start = .05 + index * .055;
    const local = clamp((progress - start) / .12);
    if (local <= 0) return { ...original, serialized: 0 };
    const destination = node.tokenSlot !== undefined
      ? { x: tokenStart + (node.tokenSlot + .5) * tokenWidth, y: tokenY }
      : { x: width / 2 - lostNodes.length * 12 + lostNodes.indexOf(node) * 24, y: tokenY + 45 };
    if (local < .56) {
      const amount = ease(local / .56);
      return {
        x: original.x + (slit.x - original.x) * amount,
        y: original.y + (slit.y - original.y) * amount - Math.sin(amount * Math.PI) * 38,
        z: original.z,
        scale: original.scale * (1 - amount * .55),
        serialized: local,
      };
    }
    const amount = easeOut((local - .56) / .44);
    return {
      x: slit.x + (destination.x - slit.x) * amount,
      y: slit.y + (destination.y - slit.y) * amount,
      z: 0,
      scale: .42,
      serialized: local,
    };
  };

  const positions = THOUGHT_NODES.map(serializePosition);

  if (phase <= 2) {
    EDGES.forEach(([from, to, snaps], edgeIndex) => {
      const a = positions[from]!;
      const b = positions[to]!;
      const severed = phase === 2 && (a.serialized > .46 || b.serialized > .46);
      if (severed && !snaps) return;
      if (severed && snaps) {
        context.setLineDash([6, 5]);
        context.strokeStyle = withAlpha(DESIGN_COLORS.vermilion, clamp(1 - Math.max(a.serialized, b.serialized)));
        context.lineWidth = 2;
      } else {
        const depth = (a.z + b.z + 2) / 4;
        context.strokeStyle = withAlpha(DESIGN_COLORS.learner, .10 + depth * .22);
        context.lineWidth = 1;
      }
      context.beginPath();
      context.moveTo(a.x, a.y);
      context.lineTo(b.x, b.y);
      context.stroke();
      context.setLineDash([]);
      if (phase === 1) {
        const travel = (now * .00035 + edgeIndex * .19) % 1;
        context.fillStyle = withAlpha(DESIGN_COLORS.gpt, .88);
        context.beginPath();
        context.arc(a.x + (b.x - a.x) * travel, a.y + (b.y - a.y) * travel, 1.7, 0, Math.PI * 2);
        context.fill();
      }
    });

    THOUGHT_NODES.forEach((node, index) => {
      const position = positions[index]!;
      if (position.serialized > .96) return;
      const nodeRadius = 5 + 4 * position.scale;
      drawStateGlow(context, position, nodeRadius, DESIGN_COLORS.learner, .72);
      context.fillStyle = node.fate === "lost" && phase === 2 ? DESIGN_COLORS.vermilion : DESIGN_COLORS.learner;
      context.beginPath();
      context.arc(position.x, position.y, nodeRadius * .48, 0, Math.PI * 2);
      context.fill();
      if (!compact || index % 2 === 0) {
        context.fillStyle = withAlpha(DESIGN_COLORS.paper, .86);
        context.font = `${compact ? 8 : 9}px IBM Plex Mono, monospace`;
        context.textAlign = "center";
        context.fillText(node.label, position.x, position.y - nodeRadius - 7);
      }
    });
  }

  if (phase >= 2) {
    TOKENS.forEach((token, index) => {
      const x = tokenStart + index * tokenWidth + 4;
      const y = tokenY - 14;
      const widthOfToken = tokenWidth - 8;
      const active = phase > 2 || progress > .10 + index * .075;
      roundedRect(context, x, y, widthOfToken, 28, 5);
      context.fillStyle = active ? "rgba(17, 42, 57, .94)" : "rgba(17, 42, 57, .20)";
      context.fill();
      context.strokeStyle = active
        ? FILLER_SLOTS.has(index) ? withAlpha(DESIGN_COLORS.paperMuted, .52) : withAlpha(DESIGN_COLORS.gpt, .86)
        : withAlpha(DESIGN_COLORS.gpt, .18);
      context.lineWidth = index === 4 || index === 5 ? 2 : 1;
      context.stroke();
      context.fillStyle = active ? DESIGN_COLORS.paper : withAlpha(DESIGN_COLORS.paperMuted, .24);
      context.font = `${compact ? 7 : 9}px IBM Plex Mono, monospace`;
      context.textAlign = "center";
      context.fillText(token, x + widthOfToken / 2, y + 18);
    });
    context.textAlign = "left";
    context.fillStyle = withAlpha(DESIGN_COLORS.gpt, .72);
    context.font = "9px IBM Plex Mono, monospace";
    context.fillText("1-D TOKEN STREAM →", Math.max(16, tokenStart), tokenY - 25);
    if (phase > 2 || progress > .62) {
      lostNodes.forEach((_, index) => {
        context.fillStyle = withAlpha(DESIGN_COLORS.vermilion, .78);
        context.beginPath();
        context.arc(width / 2 - lostNodes.length * 12 + index * 24, tokenY + 45, 3, 0, Math.PI * 2);
        context.fill();
      });
      context.textAlign = "center";
      context.fillStyle = withAlpha(DESIGN_COLORS.vermilion, .76);
      context.fillText("7 RELATIONS / CONCEPTS LEFT OUT", width / 2, tokenY + 68);
    }
  }

  if (phase === 2) {
    const pulse = 1 + .1 * Math.sin(now * .006);
    context.strokeStyle = withAlpha(DESIGN_COLORS.paper, .94);
    context.lineWidth = 3 * pulse;
    context.beginPath();
    context.moveTo(slit.x, slit.y - 62);
    context.lineTo(slit.x, slit.y + 62);
    context.stroke();
    context.textAlign = "center";
    context.fillStyle = withAlpha(DESIGN_COLORS.paper, .82);
    context.font = "9px IBM Plex Mono, monospace";
    context.fillText("SERIALIZER · ONE TOKEN AT A TIME", slit.x, slit.y - 72);
  }

  if (phase >= 3) {
    const reveal = phase === 3 ? easeOut(progress) : 1;
    const rebuiltCenter = { x: width * (compact ? .36 : .35), y: height * .42 };
    const ghostCenter = { x: width * (compact ? .72 : .70), y: height * .41 };
    const rebuiltRadius = Math.min(width, height) * (compact ? .13 : .15);
    const rebuiltPositions = REBUILT.map((node, index) => {
      const angle = index / REBUILT.length * Math.PI * 2 + .4;
      const extension = node.invented ? 1.35 : 1;
      return {
        x: rebuiltCenter.x + Math.cos(angle) * rebuiltRadius * extension,
        y: rebuiltCenter.y + Math.sin(angle) * rebuiltRadius * .76 * extension,
      };
    });

    context.save();
    context.globalAlpha = .22 * reveal;
    context.strokeStyle = DESIGN_COLORS.learner;
    context.setLineDash([4, 5]);
    EDGES.slice(0, 14).forEach(([from, to]) => {
      const a = THOUGHT_NODES[from]!;
      const b = THOUGHT_NODES[to]!;
      context.beginPath();
      context.moveTo(ghostCenter.x + a.x * rebuiltRadius, ghostCenter.y + a.y * rebuiltRadius * .75);
      context.lineTo(ghostCenter.x + b.x * rebuiltRadius, ghostCenter.y + b.y * rebuiltRadius * .75);
      context.stroke();
    });
    context.restore();

    REBUILT_EDGES.forEach(([from, to, invented]) => {
      const a = rebuiltPositions[from]!;
      const b = rebuiltPositions[to]!;
      context.strokeStyle = invented ? withAlpha(DESIGN_COLORS.vermilion, .72 * reveal) : withAlpha(DESIGN_COLORS.gpt, .62 * reveal);
      context.lineWidth = invented ? 2 : 1.3;
      if (invented) context.setLineDash([5, 4]);
      context.beginPath();
      context.moveTo(a.x, a.y);
      context.lineTo(b.x, b.y);
      context.stroke();
      context.setLineDash([]);
    });

    REBUILT.forEach((node, index) => {
      const position = rebuiltPositions[index]!;
      const delayedReveal = clamp(reveal * 1.5 - index * .07);
      if (delayedReveal <= 0) return;
      context.globalAlpha = delayedReveal;
      if (node.invented) {
        context.strokeStyle = DESIGN_COLORS.vermilion;
        context.setLineDash([4, 3]);
        context.beginPath();
        context.arc(position.x, position.y, 8, 0, Math.PI * 2);
        context.stroke();
        context.setLineDash([]);
      } else {
        drawStateGlow(context, position, 7, DESIGN_COLORS.gpt, .72);
        context.fillStyle = DESIGN_COLORS.gpt;
        context.beginPath();
        context.arc(position.x, position.y, 3.5, 0, Math.PI * 2);
        context.fill();
      }
      context.fillStyle = node.invented ? DESIGN_COLORS.vermilion : withAlpha(DESIGN_COLORS.paper, .9);
      context.font = `${compact ? 7 : 9}px IBM Plex Mono, monospace`;
      context.textAlign = "center";
      context.fillText(`${node.label}${node.invented ? " · NEVER YOURS" : ""}`, position.x, position.y - 13);
      context.globalAlpha = 1;
    });

    context.fillStyle = withAlpha(DESIGN_COLORS.gpt, .68);
    context.font = "9px IBM Plex Mono, monospace";
    context.textAlign = "center";
    context.fillText("WHAT CAME BACK", rebuiltCenter.x, rebuiltCenter.y + rebuiltRadius + 30);
    context.fillStyle = withAlpha(DESIGN_COLORS.learner, .52);
    context.fillText("WHAT YOU MEANT · GHOST", ghostCenter.x, ghostCenter.y + rebuiltRadius + 30);
  }

  if (phase >= 4) {
    const reveal = phase === 4 ? easeOut(progress) : 1;
    const counters = [
      ["3", "SURVIVED", DESIGN_COLORS.learner],
      ["4→2", "MERGED", DESIGN_COLORS.gpt],
      ["7", "LOST", DESIGN_COLORS.vermilion],
      ["2", "INVENTED", DESIGN_COLORS.vermilion],
    ] as const;
    const counterWidth = Math.min(118, width / 4.5);
    const startX = width / 2 - counters.length * counterWidth / 2;
    counters.forEach(([number, label, color], index) => {
      const local = clamp(reveal * 1.55 - index * .12);
      context.globalAlpha = local;
      context.textAlign = "center";
      context.fillStyle = color;
      context.font = `700 ${compact ? 22 : 30}px IBM Plex Mono, monospace`;
      context.fillText(number, startX + index * counterWidth + counterWidth / 2, height * .17);
      context.fillStyle = "rgba(195, 216, 226, .82)";
      context.font = "8px IBM Plex Mono, monospace";
      context.fillText(label, startX + index * counterWidth + counterWidth / 2, height * .17 + 16);
      context.globalAlpha = 1;
    });
  }
}

interface BottleneckOpeningProps {
  readonly onEnter: () => void;
  readonly onContinueCourse: () => void;
}

export function BottleneckOpening({ onEnter, onContinueCourse }: BottleneckOpeningProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    return canvas ? armCanvasMotionGate(canvas) : undefined;
  }, []);
  const skipRef = useRef<HTMLButtonElement>(null);
  const phaseRef = useRef(0);
  const elapsedRef = useRef(0);
  const pausedRef = useRef(false);
  const reducedMotionRef = useRef(false);
  const [phase, setPhase] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const goTo = useCallback((nextPhase: number) => {
    const bounded = Math.max(0, Math.min(PHASES.length - 1, nextPhase));
    phaseRef.current = bounded;
    const duration = PHASES[bounded].durationMs;
    elapsedRef.current = reducedMotionRef.current && Number.isFinite(duration) ? duration * .55 : 0;
    setPhase(bounded);
  }, []);

  const advance = useCallback(() => {
    if (phaseRef.current === PHASES.length - 1) {
      goTo(0);
      return;
    }
    goTo(phaseRef.current + 1);
  }, [goTo]);

  const togglePause = useCallback(() => {
    const next = !pausedRef.current;
    pausedRef.current = next;
    setPaused(next);
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      reducedMotionRef.current = media.matches;
      if (media.matches) {
        pausedRef.current = true;
        const duration = PHASES[phaseRef.current].durationMs;
        elapsedRef.current = Number.isFinite(duration) ? duration * .55 : 0;
        setPaused(true);
      }
      setReducedMotion(media.matches);
    };
    queueMicrotask(update);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const frame = requestAnimationFrame(() => skipRef.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    let width = 1;
    let height = 1;
    let frame = 0;
    let last = performance.now();
    let active = true;

    const resize = () => {
      const rectangle = canvas.getBoundingClientRect();
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      width = Math.max(1, rectangle.width);
      height = Math.max(1, rectangle.height);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      const current = PHASES[phaseRef.current];
      drawScene(context, width, height, performance.now(), phaseRef.current, clamp(elapsedRef.current / current.durationMs));
    };

    const tick = (now: number) => {
      frame = 0;
      if (!active || document.hidden) return;
      const delta = Math.min(80, Math.max(0, now - last));
      last = now;
      const currentPhase = phaseRef.current;
      const definition = PHASES[currentPhase];
      if (!pausedRef.current && !reducedMotionRef.current && Number.isFinite(definition.durationMs)) {
        elapsedRef.current += delta;
        if (elapsedRef.current >= definition.durationMs) {
          const next = Math.min(PHASES.length - 1, currentPhase + 1);
          phaseRef.current = next;
          elapsedRef.current = 0;
          setPhase(next);
        }
      }
      const activeDefinition = PHASES[phaseRef.current];
      drawScene(context, width, height, now, phaseRef.current, clamp(elapsedRef.current / activeDefinition.durationMs));
      frame = requestAnimationFrame(tick);
    };

    const start = () => {
      if (!active || document.hidden || frame) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };
    const stop = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
    };
    const onVisibility = () => document.hidden ? stop() : start();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    document.addEventListener("visibilitychange", onVisibility);
    start();
    return () => {
      active = false;
      stop();
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  const handleKeyDown = (event: KeyboardEvent<HTMLCanvasElement>) => {
    if (event.key === "ArrowRight" || event.key === "Enter") {
      event.preventDefault();
      advance();
    } else if (event.key === " " && !reducedMotion) {
      event.preventDefault();
      togglePause();
    } else if (event.key.toLowerCase() === "r") {
      event.preventDefault();
      goTo(0);
    } else if (event.key === "Escape") {
      event.preventDefault();
      onEnter();
    }
  };

  const definition = PHASES[phase];
  const isFinal = phase === PHASES.length - 1;

  return <main className={styles.opening} style={DESIGN_CSS_VARIABLES} role="dialog" aria-modal="true" aria-labelledby="bottleneck-title">
    <canvas
      ref={canvasRef}
      className={styles.canvas}
      tabIndex={0}
      aria-label={`THE BOTTLENECK scene ${phase + 1} of ${PHASES.length}. Press Enter or Right Arrow for the next scene.`}
      onClick={advance}
      onKeyDown={handleKeyDown}
    />

    <header className={styles.caption} aria-live="polite" aria-atomic="true">
      <span>{String(phase + 1).padStart(2, "0")} / {String(PHASES.length).padStart(2, "0")} · HONEST CINEMA</span>
      <h1 id="bottleneck-title">{definition.title}</h1>
      <p>{definition.caption}</p>
    </header>

    <nav className={styles.controls} aria-label="Bottleneck playback">
      {!reducedMotion && <button type="button" onClick={togglePause}>{paused ? "PLAY" : "PAUSE"}</button>}
      <button type="button" onClick={advance}>{isFinal ? "REPLAY" : reducedMotion ? "NEXT SCENE" : "SKIP TO NEXT"}</button>
      <button ref={skipRef} type="button" className={styles.skip} data-primary-action={!isFinal ? "true" : undefined} onClick={onContinueCourse}>SKIP CINEMA · LEARN THE METHOD</button>
      {!isFinal && <button type="button" data-free-play onClick={onEnter}>FREE PLAY</button>}
    </nav>

    <ol className={styles.phaseRail} aria-label="Six-scene progress">
      {PHASES.map((item, index) => <li key={item.title} data-current={index === phase} data-complete={index < phase}>
        <button type="button" onClick={() => goTo(index)} aria-label={`Open scene ${index + 1}: ${item.title}`}><i /><span>{item.title}</span></button>
      </li>)}
    </ol>

    {isFinal && <section className={styles.finalActions} aria-label="Continue into NOETHER">
      <span>ACT I RECEIPT · YOU NOW KNOW</span>
      <h2>Learn the method. Then bring any question.</h2>
      <p>Predict first, let a world or bounded probe answer, then inspect the difference. Apply any question in the Question Lab — ChatGPT app.</p>
      <div>
        <button type="button" data-free-play onClick={onEnter}>FREE PLAY · KEYWORD DOORS</button>
        <button type="button" data-primary-action className={styles.mirrorAction} onClick={onContinueCourse}>START · FIRE ONE SHOT →</button>
      </div>
    </section>}

    <footer className={styles.truthLine}>
      <span>VISUAL: STAGED EXAMPLE</span>
      <span>{reducedMotion ? "REDUCED MOTION · MANUAL STEP" : "CLICK CANVAS · NEXT / R · REPLAY / ESC · ENTER"}</span>
      <span>THE MIRROR COMPUTES THE REAL DIFF</span>
    </footer>
  </main>;
}
