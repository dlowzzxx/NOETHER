"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { CANVAS_EASING } from "@/lib/design/canvas-kit";
import { DESIGN_COLORS, DESIGN_CSS_VARIABLES, withAlpha } from "@/lib/design/tokens";
import { armCanvasMotionGate, recordCanvasMotionFrame } from "@/lib/qa/canvas-motion-gate";
import { startVisibilitySafeLoop } from "@/lib/qa/visibility-safe-loop";
import {
  BOUNDARY_CODEBOOK_ID,
  BOUNDARY_RELATIONS,
  decodeSharedBoundary,
  measureRawBoundary,
} from "@/lib/boundary/encoder";
import {
  BOUNDARY_CLAIM_AUDIT,
  BOUNDARY_HYPOTHESIS,
  BOUNDARY_REFINED_CLAIM,
} from "@/lib/boundary/claim-audit";
import { CourseRail } from "@/components/course/course-rail";
import styles from "./boundary.module.css";

const SCENES = [
  {
    title: "A VOLUME",
    truth: "GEOMETRY",
    durationMs: 13_000,
    caption: "A region can hold structure throughout its interior: objects, fields, and relationships present together. The picture is three-dimensional. The information does not have to be.",
  },
  {
    title: "THE AREA LAW",
    truth: "BLACK-HOLE THERMODYNAMICS",
    durationMs: 13_000,
    caption: "A black hole's entropy is proportional to its horizon area—not its interior volume. The boundary seems to count how much information the region can hold. That clue is the beginning, not the conclusion.",
  },
  {
    title: "THE PERFECT CODE",
    truth: "ADS/CFT · BOUNDED CLAIM",
    durationMs: 18_000,
    caption: "In AdS/CFT, a gravitational theory in a higher-dimensional Anti-de Sitter spacetime is described by a lower-dimensional quantum theory on its boundary. This is an exact duality in its domain—not a lossy summary and not a proven model of our universe.",
  },
  {
    title: "ELEVEN IS NOT THOUSANDS",
    truth: "M-THEORY · PROPOSED",
    durationMs: 20_000,
    caption: "M-theory's eleven are spacetime dimensions in a proposed physical framework. This dimensional bloom is a projection metaphor—not a solved compactification. Those and a model's thousands of vector coordinates are different kinds of dimension; resemblance is visual language, not mechanism.",
  },
  {
    title: "NO DICTIONARY",
    truth: "AI ANALOGY · NOT MECHANISM",
    durationMs: 15_000,
    caption: "A token stream is sequential, but it is not an AdS boundary and no holographic theorem guarantees that a reader can recover every relationship. Serialization and under-specification can contribute to some failures; they do not explain every hallucination.",
  },
  {
    title: "THE BEAUTIFUL WRONG ANSWER",
    truth: "PREPARED CLAIM AUDIT",
    durationMs: Number.POSITIVE_INFINITY,
    caption: "A compelling analogy can contain several different claims. Audit them separately before turning any of them into a mechanism.",
  },
  {
    title: "YOU ARE THE ENCODER",
    truth: "INTERACTIVE TOY · NOT AN LLM",
    durationMs: Number.POSITIVE_INFINITY,
    caption: "Choose what crosses the boundary. Reconstruct from those symbols alone. Then add the structure that makes an exact code possible—and see where the missing information was hiding.",
  },
] as const;

const CLAIM_AUDIT_SCENE = 5;
const ENCODER_SCENE = 6;

const CONCEPTS = [
  { id: "bottle", label: "BOTTLE", x: -.78, y: -.18, z: .24 },
  { id: "altitude", label: "ALTITUDE", x: -.22, y: -.76, z: -.34 },
  { id: "outside", label: "OUTSIDE PRESSURE", x: .36, y: -.56, z: .52 },
  { id: "inside", label: "INSIDE PRESSURE", x: .78, y: -.04, z: -.22 },
  { id: "sealed", label: "SEALED", x: .48, y: .58, z: .34 },
  { id: "temperature", label: "TEMPERATURE", x: -.18, y: .74, z: -.48 },
  { id: "wall", label: "WALL FLEX", x: -.72, y: .42, z: .62 },
  { id: "descent", label: "DRIVE DOWN", x: .02, y: .04, z: .76 },
] as const;

const CONCEPT_INDEX = new Map(CONCEPTS.map((concept, index) => [concept.id, index]));
const RELATIONS: readonly (readonly [number, number])[] = BOUNDARY_RELATIONS.map(([from, to]) => [
  CONCEPT_INDEX.get(from)!,
  CONCEPT_INDEX.get(to)!,
]);

const STARS = Array.from({ length: 170 }, (_, index) => ({
  x: ((index * 73 + 11) % 173) / 173,
  y: ((index * 47 + 29) % 179) / 179,
  size: .35 + ((index * 19) % 10) / 8,
  phase: ((index * 37) % 100) / 100 * Math.PI * 2,
}));

const AXES_11 = Array.from({ length: 11 }, (_, index) => ({
  angle: index / 11 * Math.PI * 2,
  tilt: -.8 + index / 10 * 1.6,
}));

const clamp = (value: number, minimum = 0, maximum = 1) => Math.max(minimum, Math.min(maximum, value));
const ease = CANVAS_EASING.inOutCubic;
const easeOut = CANVAS_EASING.outCubic;

type ProjectedNode = Readonly<{ x: number; y: number; z: number; scale: number }>;

function text(
  context: CanvasRenderingContext2D,
  value: string,
  x: number,
  y: number,
  color: string,
  align: CanvasTextAlign = "left",
  size = 12,
) {
  context.fillStyle = color;
  context.font = `600 ${size}px IBM Plex Mono, monospace`;
  context.textAlign = align;
  context.fillText(value, x, y);
}

function drawBackground(context: CanvasRenderingContext2D, width: number, height: number, now: number) {
  const gradient = context.createRadialGradient(width * .58, height * .43, 0, width * .58, height * .43, Math.max(width, height) * .72);
  gradient.addColorStop(0, "#101927");
  gradient.addColorStop(.42, "#080d17");
  gradient.addColorStop(1, DESIGN_COLORS.nightDeep);
  context.fillStyle = gradient;
  context.fillRect(0, 0, width, height);
  for (const star of STARS) {
    const alpha = .12 + .26 * (.5 + .5 * Math.sin(now * .0008 + star.phase));
    context.fillStyle = withAlpha(DESIGN_COLORS.paperMuted, alpha);
    context.fillRect(star.x * width, star.y * height, star.size, star.size);
  }
}

function projectConcepts(centerX: number, centerY: number, radius: number, now: number): ProjectedNode[] {
  const rotation = now * .00011;
  const cosine = Math.cos(rotation);
  const sine = Math.sin(rotation);
  return CONCEPTS.map((node) => {
    const x = node.x * cosine - node.z * sine;
    const z = node.x * sine + node.z * cosine;
    const perspective = 1 / (1.85 - z * .48);
    return {
      x: centerX + x * radius * 1.8 * perspective,
      y: centerY + node.y * radius * 1.55 * perspective,
      z,
      scale: perspective,
    };
  });
}

function drawGraph(
  context: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  radius: number,
  now: number,
  selectedIds?: ReadonlySet<string>,
  rawOnly = false,
) {
  const points = projectConcepts(centerX, centerY, radius, now);
  RELATIONS.forEach(([from, to], index) => {
    const start = points[from]!;
    const end = points[to]!;
    const active = !rawOnly || (selectedIds?.has(CONCEPTS[from]!.id) && selectedIds.has(CONCEPTS[to]!.id));
    context.strokeStyle = active
      ? withAlpha(DESIGN_COLORS.gpt, .2 + .18 * (.5 + .5 * Math.sin(now * .001 + index)))
      : withAlpha(DESIGN_COLORS.vermilion, .09);
    context.lineWidth = active ? 1.2 : .7;
    if (!active) context.setLineDash([3, 5]);
    context.beginPath();
    context.moveTo(start.x, start.y);
    context.lineTo(end.x, end.y);
    context.stroke();
    context.setLineDash([]);
    if (active && !rawOnly) {
      const travel = (now * .00032 + index * .11) % 1;
      context.fillStyle = withAlpha(DESIGN_COLORS.gpt, .72);
      context.beginPath();
      context.arc(start.x + (end.x - start.x) * travel, start.y + (end.y - start.y) * travel, 1.6, 0, Math.PI * 2);
      context.fill();
    }
  });

  points.forEach((point, index) => {
    const concept = CONCEPTS[index]!;
    const selected = !selectedIds || selectedIds.has(concept.id);
    context.fillStyle = selected ? DESIGN_COLORS.learner : withAlpha(DESIGN_COLORS.paperMuted, .14);
    context.beginPath();
    context.arc(point.x, point.y, Math.max(3, point.scale * 8), 0, Math.PI * 2);
    context.fill();
    if (radius > 150 && point.z > -.35) {
      text(
        context,
        concept.label,
        point.x + 10,
        point.y - 7,
        selected ? withAlpha(DESIGN_COLORS.paper, .8) : withAlpha(DESIGN_COLORS.paperMuted, .22),
        "left",
        9,
      );
    }
  });
  return points;
}

function drawBoundaryRing(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  now: number,
  cells = 48,
  lit = 1,
) {
  context.save();
  context.lineWidth = Math.max(2, radius * .028);
  for (let index = 0; index < cells; index += 1) {
    const start = index / cells * Math.PI * 2 - Math.PI / 2;
    const end = start + Math.PI * 2 / cells * .72;
    const pulse = .28 + .72 * (.5 + .5 * Math.sin(now * .0012 + index * .47));
    context.strokeStyle = withAlpha(index / cells <= lit ? DESIGN_COLORS.engine : DESIGN_COLORS.paperMuted, index / cells <= lit ? .3 + pulse * .6 : .12);
    context.beginPath();
    context.arc(x, y, radius, start, end);
    context.stroke();
  }
  context.restore();
}

function drawVolumeScene(context: CanvasRenderingContext2D, width: number, height: number, now: number, progress: number) {
  const compact = width < 720;
  const centerX = width * (compact ? .5 : .58);
  const centerY = height * (compact ? .48 : .50);
  const radius = Math.min(width, height) * (compact ? .26 : .32);
  const reveal = easeOut(clamp(progress * 1.4));
  context.strokeStyle = withAlpha(DESIGN_COLORS.gpt, .28 * reveal);
  context.lineWidth = 1;
  for (let ring = 1; ring <= 4; ring += 1) {
    context.beginPath();
    context.ellipse(centerX, centerY, radius * ring / 4, radius * .34 * ring / 4, now * .00008, 0, Math.PI * 2);
    context.stroke();
  }
  drawGraph(context, centerX, centerY, radius, now);
  if (!compact) text(context, "STRUCTURE THROUGHOUT THE INTERIOR", centerX, centerY + radius + 48, DESIGN_COLORS.gpt, "center", 11);
}

function drawAreaScene(context: CanvasRenderingContext2D, width: number, height: number, now: number, progress: number) {
  const compact = width < 720;
  const x = width * (compact ? .5 : .64);
  const y = height * .50;
  const radius = Math.min(width, height) * (compact ? .21 : .27);
  const black = context.createRadialGradient(x - radius * .2, y - radius * .24, 1, x, y, radius * 1.18);
  black.addColorStop(0, "#182334");
  black.addColorStop(.65, "#030407");
  black.addColorStop(1, "#000");
  context.fillStyle = black;
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.fill();
  drawBoundaryRing(context, x, y, radius * 1.05, now, 72, easeOut(progress));
  for (let index = 0; index < 22; index += 1) {
    const angle = index * 2.399 + now * .00006;
    const distance = radius * (.12 + ((index * 17) % 80) / 100);
    context.fillStyle = withAlpha(DESIGN_COLORS.paperMuted, .07);
    context.fillRect(x + Math.cos(angle) * distance, y + Math.sin(angle) * distance, 1.5, 1.5);
  }
  text(context, "S = kBc³A / 4Gℏ", x, y - 5, DESIGN_COLORS.learner, "center", compact ? 15 : 20);
  text(context, "ENTROPY ∝ HORIZON AREA", x, y + 24, DESIGN_COLORS.engine, "center", compact ? 9 : 12);
}

function drawAdsScene(context: CanvasRenderingContext2D, width: number, height: number, now: number, progress: number) {
  const compact = width < 720;
  const x = width * (compact ? .5 : .63);
  const yTop = height * .18;
  const yBottom = height * .78;
  const radius = Math.min(width * .29, height * .28);
  const reveal = easeOut(progress);

  context.strokeStyle = withAlpha(DESIGN_COLORS.gpt, .35);
  context.lineWidth = 1;
  for (let ring = 0; ring <= 10; ring += 1) {
    const t = ring / 10;
    const y = yTop + (yBottom - yTop) * t;
    const pinch = .34 + .66 * Math.sin(t * Math.PI) ** .35;
    context.beginPath();
    context.ellipse(x, y, radius * pinch, radius * .19 * pinch, 0, 0, Math.PI * 2);
    context.stroke();
  }
  for (let longitude = 0; longitude < 16; longitude += 1) {
    const angle = longitude / 16 * Math.PI * 2 + now * .00008;
    context.beginPath();
    for (let step = 0; step <= 30; step += 1) {
      const t = step / 30;
      const y = yTop + (yBottom - yTop) * t;
      const pinch = .34 + .66 * Math.sin(t * Math.PI) ** .35;
      const px = x + Math.cos(angle) * radius * pinch;
      const py = y + Math.sin(angle) * radius * .19 * pinch;
      if (step) context.lineTo(px, py);
      else context.moveTo(px, py);
    }
    context.strokeStyle = withAlpha(DESIGN_COLORS.gpt, .14);
    context.stroke();
  }
  drawBoundaryRing(context, x, yTop, radius * .36, now, 42, reveal);
  drawBoundaryRing(context, x, yBottom, radius * .36, now + 1200, 42, reveal);
  for (let index = 0; index < 14; index += 1) {
    const t = (now * .00008 + index / 14) % 1;
    const py = yTop + (yBottom - yTop) * t;
    const envelope = .34 + .66 * Math.sin(t * Math.PI) ** .35;
    const angle = index * 1.7 + now * .0002;
    context.fillStyle = withAlpha(DESIGN_COLORS.learner, .45 + .5 * reveal);
    context.beginPath();
    context.arc(x + Math.cos(angle) * radius * envelope * .58, py + Math.sin(angle) * radius * envelope * .11, 2.5, 0, Math.PI * 2);
    context.fill();
  }
  if (!compact) {
    text(context, "d-DIMENSIONAL BOUNDARY THEORY", x + radius + 32, yTop, DESIGN_COLORS.engine, "left", 10);
    text(context, "(d+1)-DIMENSIONAL GRAVITY", x + radius + 32, (yTop + yBottom) / 2, DESIGN_COLORS.learner, "left", 10);
  }
}

function drawDimensionsScene(context: CanvasRenderingContext2D, width: number, height: number, now: number, progress: number) {
  const compact = width < 720;
  const x = width * (compact ? .5 : .64);
  const y = height * .49;
  const radius = Math.min(width, height) * (compact ? .22 : .30);
  const reveal = easeOut(progress);
  const core = context.createRadialGradient(x, y, 0, x, y, radius * 1.3);
  core.addColorStop(0, withAlpha(DESIGN_COLORS.learner, .16 * reveal));
  core.addColorStop(.42, withAlpha(DESIGN_COLORS.gpt, .08 * reveal));
  core.addColorStop(1, "transparent");
  context.fillStyle = core;
  context.fillRect(x - radius * 1.45, y - radius * 1.45, radius * 2.9, radius * 2.9);

  context.save();
  context.translate(x, y);
  const steps = compact ? 72 : 118;
  AXES_11.forEach((axis, layer) => {
    const rotation = axis.angle * .32 + now * (.000035 + layer * .000003);
    const layerRadius = radius * (.34 + layer * .057);
    context.beginPath();
    for (let step = 0; step <= steps; step += 1) {
      const t = step / steps * Math.PI * 2;
      const folds = 2 + layer % 4;
      const warp = 1 + .15 * Math.sin(t * folds + layer * .83 + now * .00016);
      const localX = Math.cos(t + rotation) * layerRadius * warp;
      const localY = (
        Math.sin(t * 2 - rotation * .7 + axis.tilt) * .30
        + Math.sin(t * 3 + layer * .41) * .10
      ) * layerRadius;
      const tiltX = localX * Math.cos(rotation * .24) - localY * Math.sin(rotation * .24);
      const tiltY = localX * Math.sin(rotation * .24) * .38 + localY;
      if (step === 0) context.moveTo(tiltX, tiltY); else context.lineTo(tiltX, tiltY);
    }
    const highlight = layer === 10;
    context.strokeStyle = withAlpha(highlight ? DESIGN_COLORS.learner : layer % 2 ? DESIGN_COLORS.gpt : DESIGN_COLORS.engine, (.12 + layer * .025) * reveal);
    context.lineWidth = highlight ? 2.1 : .75 + layer * .045;
    context.shadowColor = highlight ? DESIGN_COLORS.learner : DESIGN_COLORS.gpt;
    context.shadowBlur = highlight ? 11 : 2;
    context.stroke();

    const particleT = (now * (.00010 + layer * .000004) + layer / 11) % 1 * Math.PI * 2;
    const particleWarp = 1 + .15 * Math.sin(particleT * (2 + layer % 4) + layer * .83 + now * .00016);
    const px = Math.cos(particleT + rotation) * layerRadius * particleWarp;
    const py = (Math.sin(particleT * 2 - rotation * .7 + axis.tilt) * .30 + Math.sin(particleT * 3 + layer * .41) * .10) * layerRadius;
    context.shadowBlur = 12;
    context.fillStyle = highlight ? DESIGN_COLORS.learner : DESIGN_COLORS.paper;
    context.beginPath();
    context.arc(px * Math.cos(rotation * .24) - py * Math.sin(rotation * .24), px * Math.sin(rotation * .24) * .38 + py, highlight ? 3.6 : 1.8, 0, Math.PI * 2);
    context.fill();
  });

  context.shadowBlur = 0;
  for (let strip = -7; strip <= 7; strip += 1) {
    context.beginPath();
    for (let step = 0; step <= 80; step += 1) {
      const t = step / 80;
      const px = (t - .5) * radius * 1.5;
      const envelope = Math.sin(t * Math.PI);
      const py = strip * radius * .025 + Math.sin(t * Math.PI * 4 + now * .00035 + strip) * radius * .045 * envelope;
      if (step === 0) context.moveTo(px, py); else context.lineTo(px, py);
    }
    context.strokeStyle = withAlpha(DESIGN_COLORS.paperMuted, .055 * reveal);
    context.lineWidth = .7;
    context.stroke();
  }
  context.restore();

  for (let index = 0; index < 280; index += 1) {
    const angle = index * 2.399 + now * .000025;
    const distance = radius * (1.13 + (index % 23) / 32);
    const pulse = .4 + .6 * Math.sin(now * .0007 + index) ** 2;
    context.fillStyle = withAlpha(DESIGN_COLORS.paperMuted, (.025 + (index % 7) * .008) * pulse);
    context.fillRect(x + Math.cos(angle) * distance, y + Math.sin(angle) * distance * .46, index % 19 === 0 ? 1.8 : 1, index % 19 === 0 ? 1.8 : 1);
  }
  text(context, "11 SPACETIME DIMENSIONS", x, y - 8, DESIGN_COLORS.learner, "center", compact ? 13 : 17);
  text(context, "M-THEORY · PROPOSED", x, y + 17, DESIGN_COLORS.paperMuted, "center", compact ? 9 : 11);
  if (!compact) {
    text(context, "PROJECTED VISUAL METAPHOR · NOT A SOLVED COMPACTIFICATION", x, y + radius + 28, DESIGN_COLORS.paperMuted, "center", 9);
    text(context, "≠ THOUSANDS OF VECTOR COORDINATES", x, y + radius + 48, DESIGN_COLORS.vermilion, "center", 11);
  }
}

function drawKeyholeScene(context: CanvasRenderingContext2D, width: number, height: number, now: number, progress: number) {
  const compact = width < 720;
  const graphX = width * (compact ? .34 : .45);
  const graphY = height * .48;
  const graphRadius = Math.min(width, height) * (compact ? .15 : .22);
  const slitX = width * (compact ? .68 : .68);
  const tokenStart = slitX + 46;
  const relationProgress = ease(clamp((progress - .12) / .7));
  const points = projectConcepts(graphX, graphY, graphRadius, now);

  RELATIONS.forEach(([from, to], index) => {
    const start = points[from]!;
    const end = points[to]!;
    const snaps = relationProgress > index / RELATIONS.length;
    context.strokeStyle = snaps ? withAlpha(DESIGN_COLORS.vermilion, .20) : withAlpha(DESIGN_COLORS.gpt, .35);
    context.setLineDash(snaps ? [4, 6] : []);
    context.beginPath();
    context.moveTo(start.x, start.y);
    context.lineTo(end.x, end.y);
    context.stroke();
  });
  context.setLineDash([]);
  points.forEach((point, index) => {
    const local = clamp((relationProgress - index * .07) / .18);
    const targetY = graphY - 104 + index * 30;
    const x = point.x + (tokenStart - point.x) * easeOut(local);
    const y = point.y + (targetY - point.y) * easeOut(local);
    context.fillStyle = local > .55 ? DESIGN_COLORS.engine : DESIGN_COLORS.learner;
    context.beginPath();
    context.arc(x, y, 4, 0, Math.PI * 2);
    context.fill();
    if (!compact && local > .62) text(context, CONCEPTS[index]!.label, x + 12, y + 4, DESIGN_COLORS.paperMuted, "left", 9);
  });
  const slitGradient = context.createLinearGradient(0, graphY - 160, 0, graphY + 160);
  slitGradient.addColorStop(0, "transparent");
  slitGradient.addColorStop(.2, withAlpha(DESIGN_COLORS.learner, .8));
  slitGradient.addColorStop(.8, withAlpha(DESIGN_COLORS.learner, .8));
  slitGradient.addColorStop(1, "transparent");
  context.fillStyle = slitGradient;
  context.fillRect(slitX, graphY - 160, 2, 320);
  text(context, "1-D TOKEN ORDER", slitX + 20, graphY + 165, DESIGN_COLORS.engine, "left", compact ? 8 : 10);
}

function drawClaimAuditScene(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  now: number,
  revealed: boolean,
) {
  const compact = width < 820;
  const centerX = width * (compact ? .5 : .68);
  const centerY = height * .47;
  const radius = Math.min(width, height) * (compact ? .22 : .30);
  const phase = now * .00024;

  context.save();
  context.translate(centerX, centerY);
  context.rotate(-.12);

  for (let row = -6; row <= 6; row += 1) {
    context.beginPath();
    for (let stepIndex = 0; stepIndex <= 72; stepIndex += 1) {
      const t = stepIndex / 72;
      const localX = (t - .5) * radius * 2.1;
      const crease = Math.abs(localX) * .16 * Math.sign(row || 1);
      const wave = Math.sin(t * Math.PI * 3 + phase + row * .38) * radius * .035;
      const localY = row * radius * .085 + crease + wave;
      if (stepIndex === 0) context.moveTo(localX, localY);
      else context.lineTo(localX, localY);
    }
    context.strokeStyle = withAlpha(row === 0 ? DESIGN_COLORS.learner : DESIGN_COLORS.gpt, row === 0 ? .62 : .13);
    context.lineWidth = row === 0 ? 1.8 : .75;
    context.stroke();
  }

  for (let column = -8; column <= 8; column += 1) {
    const localX = column / 8 * radius;
    context.beginPath();
    for (let row = -6; row <= 6; row += 1) {
      const localY = row * radius * .085 + Math.abs(localX) * .16 * Math.sign(row || 1);
      if (row === -6) context.moveTo(localX, localY);
      else context.lineTo(localX, localY);
    }
    context.strokeStyle = withAlpha(DESIGN_COLORS.paperMuted, .08);
    context.lineWidth = .65;
    context.stroke();
  }

  const traveler = ((now * .00012) % 1) * Math.PI * 2;
  const travelerX = Math.cos(traveler) * radius * .74;
  const travelerY = Math.sin(traveler * 1.5) * radius * .16 + Math.abs(travelerX) * .12;
  context.shadowColor = DESIGN_COLORS.learner;
  context.shadowBlur = 18;
  context.fillStyle = DESIGN_COLORS.learner;
  context.beginPath();
  context.arc(travelerX, travelerY, 4, 0, Math.PI * 2);
  context.fill();
  context.shadowBlur = 0;
  context.restore();

  const slitX = centerX + radius * 1.32;
  const slitHeight = radius * 1.1;
  const slit = context.createLinearGradient(0, centerY - slitHeight, 0, centerY + slitHeight);
  slit.addColorStop(0, "transparent");
  slit.addColorStop(.2, withAlpha(DESIGN_COLORS.learner, .9));
  slit.addColorStop(.8, withAlpha(DESIGN_COLORS.learner, .9));
  slit.addColorStop(1, "transparent");
  context.fillStyle = slit;
  context.fillRect(slitX, centerY - slitHeight, 2, slitHeight * 2);

  const labels = revealed
    ? [
      ["REPRESENTATION GEOMETRY", DESIGN_COLORS.engine],
      ["RELU FOLDS · BOUNDED", DESIGN_COLORS.engine],
      ["THOUGHT GEODESIC · ANALOGY", DESIGN_COLORS.gpt],
      ["PHYSICS FORCES IT · NOT ESTABLISHED", DESIGN_COLORS.vermilion],
    ] as const
    : [["ONE BEAUTIFUL SENTENCE", DESIGN_COLORS.paperMuted]] as const;

  labels.forEach(([label, color], index) => {
    const y = centerY + (index - (labels.length - 1) / 2) * (compact ? 30 : 42);
    const pulse = .55 + .35 * Math.sin(now * .0013 + index * .9);
    context.strokeStyle = withAlpha(color, pulse);
    context.lineWidth = 1.2;
    context.beginPath();
    context.moveTo(slitX + 8, centerY);
    context.bezierCurveTo(slitX + 34, centerY, slitX + 52, y, slitX + 82, y);
    context.stroke();
    context.fillStyle = color;
    context.beginPath();
    context.arc(slitX + 82, y, revealed ? 3.5 : 4.5, 0, Math.PI * 2);
    context.fill();
    if (!compact) text(context, label, slitX + 96, y + 4, color, "left", 9);
  });

  if (!compact) {
    text(context, "ANALYSIS CAN MEASURE GEOMETRY", centerX, centerY + radius + 54, DESIGN_COLORS.gpt, "center", 10);
    text(context, "≠ THE MODEL SOLVES A GEODESIC THROUGH HUMAN THOUGHT", centerX, centerY + radius + 75, DESIGN_COLORS.vermilion, "center", 10);
  }
}

function drawEncoderScene(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  now: number,
  selectedIds: ReadonlySet<string>,
  sealed: boolean,
  dictionary: boolean,
) {
  const compact = width < 820;
  const leftX = width * (compact ? .35 : .35);
  const rightX = width * (compact ? .70 : .70);
  const centerY = height * (compact ? .40 : .48);
  const radius = Math.min(width, height) * (compact ? .13 : .20);
  const points = drawGraph(context, leftX, centerY, radius, now, selectedIds, sealed && !dictionary);
  drawBoundaryRing(context, rightX, centerY, radius * .95, now, 32, selectedIds.size / 5);

  CONCEPTS.forEach((concept, index) => {
    if (!selectedIds.has(concept.id) && !dictionary) return;
    const source = points[index]!;
    const slotIndex = dictionary ? index : [...selectedIds].indexOf(concept.id);
    const angle = -Math.PI / 2 + slotIndex / (dictionary ? CONCEPTS.length : 5) * Math.PI * 2;
    const destination = { x: rightX + Math.cos(angle) * radius * .95, y: centerY + Math.sin(angle) * radius * .95 };
    const pulse = .42 + .45 * (.5 + .5 * Math.sin(now * .0015 + index));
    context.strokeStyle = withAlpha(dictionary ? DESIGN_COLORS.engine : DESIGN_COLORS.learner, pulse);
    context.lineWidth = dictionary ? 1.5 : 1;
    context.beginPath();
    context.moveTo(source.x, source.y);
    context.bezierCurveTo(width * .49, source.y, width * .55, destination.y, destination.x, destination.y);
    context.stroke();
  });

  if (sealed) {
    const decodedIds = dictionary ? new Set(CONCEPTS.map((item) => item.id)) : selectedIds;
    const decodedRadius = radius * .74;
    const decoded = projectConcepts(rightX, centerY, decodedRadius, dictionary ? now : 0);
    RELATIONS.forEach(([from, to]) => {
      const active = decodedIds.has(CONCEPTS[from]!.id) && decodedIds.has(CONCEPTS[to]!.id);
      if (!active) return;
      context.strokeStyle = withAlpha(dictionary ? DESIGN_COLORS.engine : DESIGN_COLORS.gpt, .3);
      context.beginPath();
      context.moveTo(decoded[from]!.x, decoded[from]!.y);
      context.lineTo(decoded[to]!.x, decoded[to]!.y);
      context.stroke();
    });
    decoded.forEach((point, index) => {
      const active = decodedIds.has(CONCEPTS[index]!.id);
      if (!active) return;
      context.fillStyle = dictionary ? DESIGN_COLORS.engine : DESIGN_COLORS.learner;
      context.beginPath();
      context.arc(point.x, point.y, 3.5, 0, Math.PI * 2);
      context.fill();
    });
  }

  if (!compact) {
    text(context, "INTERIOR GRAPH", leftX, centerY + radius + 40, DESIGN_COLORS.learner, "center", 10);
    text(context, dictionary ? "BOUNDARY + SHARED CODEBOOK" : "BOUNDARY SYMBOLS ALONE", rightX, centerY + radius + 40, dictionary ? DESIGN_COLORS.engine : DESIGN_COLORS.paperMuted, "center", 10);
  }
}

function drawScene(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  now: number,
  scene: number,
  progress: number,
  selectedIds: ReadonlySet<string>,
  sealed: boolean,
  dictionary: boolean,
  auditRevealed: boolean,
) {
  drawBackground(context, width, height, now);
  if (scene === 0) drawVolumeScene(context, width, height, now, progress);
  if (scene === 1) drawAreaScene(context, width, height, now, progress);
  if (scene === 2) drawAdsScene(context, width, height, now, progress);
  if (scene === 3) drawDimensionsScene(context, width, height, now, progress);
  if (scene === 4) drawKeyholeScene(context, width, height, now, progress);
  if (scene === CLAIM_AUDIT_SCENE) drawClaimAuditScene(context, width, height, now, auditRevealed);
  if (scene === ENCODER_SCENE) drawEncoderScene(context, width, height, now, selectedIds, sealed, dictionary);
}

export function BoundaryLab() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef(0);
  const elapsedRef = useRef(0);
  const pausedRef = useRef(false);
  const reducedMotionRef = useRef(false);
  const selectedRef = useRef<ReadonlySet<string>>(new Set());
  const sealedRef = useRef(false);
  const dictionaryRef = useRef(false);
  const auditRevealedRef = useRef(false);
  const [scene, setScene] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [selected, setSelected] = useState<readonly string[]>([]);
  const [sealed, setSealed] = useState(false);
  const [dictionary, setDictionary] = useState(false);
  const [auditRevealed, setAuditRevealed] = useState(false);

  const selectedSet = useMemo(() => new Set(selected), [selected]);
  const rawDiff = useMemo(() => selected.length === 5 ? measureRawBoundary(selected) : null, [selected]);
  const dictionaryDiff = useMemo(() => decodeSharedBoundary(BOUNDARY_CODEBOOK_ID), []);

  useEffect(() => { selectedRef.current = selectedSet; }, [selectedSet]);
  useEffect(() => { sealedRef.current = sealed; }, [sealed]);
  useEffect(() => { dictionaryRef.current = dictionary; }, [dictionary]);
  useEffect(() => { auditRevealedRef.current = auditRevealed; }, [auditRevealed]);
  useEffect(() => {
    const canvas = canvasRef.current;
    return canvas ? armCanvasMotionGate(canvas) : undefined;
  }, []);

  const goTo = useCallback((nextScene: number) => {
    const bounded = Math.max(0, Math.min(SCENES.length - 1, nextScene));
    sceneRef.current = bounded;
    const duration = SCENES[bounded].durationMs;
    elapsedRef.current = reducedMotionRef.current && Number.isFinite(duration) ? duration * .58 : 0;
    setScene(bounded);
  }, []);

  const advance = useCallback(() => {
    if (sceneRef.current === SCENES.length - 1) return;
    goTo(sceneRef.current + 1);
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
        const duration = SCENES[sceneRef.current].durationMs;
        elapsedRef.current = Number.isFinite(duration) ? duration * .58 : 0;
        setPaused(true);
      }
      setReducedMotion(media.matches);
    };
    queueMicrotask(update);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    let width = 1;
    let height = 1;
    let last = performance.now();

    const resize = () => {
      const rectangle = canvas.getBoundingClientRect();
      const fallbackWidth = window.innerWidth > 60 ? window.innerWidth : 1280;
      const fallbackHeight = window.innerHeight > 60 ? window.innerHeight : 760;
      width = Math.max(1, rectangle.width || fallbackWidth);
      height = Math.max(1, rectangle.height || fallbackHeight);
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const tick = (now: number) => {
      const delta = Math.min(80, Math.max(0, now - last));
      last = now;
      const currentScene = sceneRef.current;
      const definition = SCENES[currentScene];
      if (!pausedRef.current && !reducedMotionRef.current && Number.isFinite(definition.durationMs)) {
        elapsedRef.current += delta;
        if (elapsedRef.current >= definition.durationMs) {
          const next = Math.min(SCENES.length - 1, currentScene + 1);
          sceneRef.current = next;
          elapsedRef.current = 0;
          setScene(next);
        }
      }
      const active = SCENES[sceneRef.current];
      const progress = Number.isFinite(active.durationMs) ? clamp(elapsedRef.current / active.durationMs) : 1;
      drawScene(
        context,
        width,
        height,
        reducedMotionRef.current ? 9_500 : now,
        sceneRef.current,
        progress,
        selectedRef.current,
        sealedRef.current,
        dictionaryRef.current,
        auditRevealedRef.current,
      );
      recordCanvasMotionFrame(canvas);
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    const stopLoop = startVisibilitySafeLoop(tick);
    return () => {
      stopLoop();
      observer.disconnect();
    };
  }, []);

  const handleCanvasKey = (event: KeyboardEvent<HTMLCanvasElement>) => {
    if ((event.key === "ArrowRight" || event.key === "Enter") && scene < SCENES.length - 1) {
      event.preventDefault();
      advance();
    } else if (event.key === " " && !reducedMotion) {
      event.preventDefault();
      togglePause();
    } else if (event.key.toLowerCase() === "r") {
      event.preventDefault();
      setAuditRevealed(false);
      goTo(0);
    }
  };

  const toggleConcept = (id: string) => {
    if (sealed) return;
    setSelected((current) => {
      if (current.includes(id)) return current.filter((item) => item !== id);
      if (current.length >= 5) return current;
      return [...current, id];
    });
  };

  const resetEncoder = () => {
    setSelected([]);
    setSealed(false);
    setDictionary(false);
  };

  const definition = SCENES[scene];
  const isAudit = scene === CLAIM_AUDIT_SCENE;
  const isEncoder = scene === ENCODER_SCENE;
  const isInteractive = isAudit || isEncoder;

  return <main className={styles.lab} style={DESIGN_CSS_VARIABLES} data-scene={scene}>
    <CourseRail active="boundary" />
    <canvas
      ref={canvasRef}
      className={styles.canvas}
      data-motion-animates="true"
      tabIndex={0}
      aria-label={`THE BOUNDARY scene ${scene + 1} of ${SCENES.length}. ${isEncoder ? "Use the encoder controls." : isAudit ? "Use the claim-audit controls." : "Press Enter or Right Arrow for the next scene."}`}
      onClick={isInteractive ? undefined : advance}
      onKeyDown={handleCanvasKey}
    />

    <header className={styles.wordmark}>
      <span>M-THEORY + HOLOGRAPHY · THE BOUNDARY</span>
    </header>

    <section className={styles.caption} aria-live="polite" aria-atomic="true">
      <span>{String(scene + 1).padStart(2, "0")} / {String(SCENES.length).padStart(2, "0")} · {definition.truth}</span>
      <h1>{definition.title}</h1>
      <p>{definition.caption}</p>
      {scene === 1 && <code>S<sub>BH</sub> = k<sub>B</sub>c³A / (4Gℏ)</code>}
    </section>

    <nav className={styles.playback} aria-label="Boundary playback" data-interactive={isInteractive}>
      {!isInteractive && !reducedMotion && <button type="button" onClick={togglePause}>{paused ? "PLAY" : "PAUSE"}</button>}
      {!isInteractive && <button type="button" data-primary-action onClick={advance}>{reducedMotion ? "NEXT SCENE" : "SKIP TO NEXT"}</button>}
      <Link href="/?free=1" data-free-play>FREE PLAY</Link>
    </nav>

    <ol className={styles.sceneRail} aria-label="Boundary lesson scenes">
      {SCENES.map((item, index) => <li key={item.title} data-current={scene === index} data-complete={scene > index}>
        <button type="button" onClick={() => goTo(index)} aria-label={`Open scene ${index + 1}: ${item.title}`}>
          <i /><span>{item.title}</span>
        </button>
      </li>)}
    </ol>

    {isAudit && <section className={styles.claimAudit} aria-label="Prepared claim audit">
      <span>YOUR HYPOTHESIS · PREPARED CASE</span>
      <h2>{auditRevealed ? "A good question. A mixed answer." : "Does this beautiful sentence survive?"}</h2>
      {!auditRevealed ? <>
        <blockquote>“{BOUNDARY_HYPOTHESIS}”</blockquote>
        <p>Do not accept or reject it as one block. Split the sentence into claims, then ask what each one actually establishes.</p>
        <button className={styles.primary} type="button" data-primary-action onClick={() => setAuditRevealed(true)}>AUDIT THE CLAIM</button>
      </> : <>
        <div className={styles.claimGrid}>
          {BOUNDARY_CLAIM_AUDIT.map((claim) => <article key={claim.id} data-verdict={claim.label}>
            <span>{claim.label}</span>
            <b>{claim.title}</b>
            <p>{claim.detail}</p>
          </article>)}
        </div>
        <aside className={styles.receipt}>
          <span>YOUR INTUITION SURVIVED. THE EXPLANATION DIDN’T.</span>
          <p>{BOUNDARY_REFINED_CLAIM}</p>
        </aside>
        <button className={styles.primary} type="button" data-primary-action onClick={advance}>TEST THE KEYHOLE YOURSELF →</button>
      </>}
    </section>}

    {isEncoder && <section className={styles.encoder} aria-label="You are the encoder">
      <span>BOUNDARY CAPACITY · FIVE VISIBLE LABELS</span>
      <h2>{dictionary ? "The dictionary carried the missing structure." : sealed ? "Reconstruct from the boundary alone." : "Choose five ideas to send."}</h2>
      {!sealed && <>
        <p>The raw encoder can preserve five labels. It does not automatically preserve the relationships between them.</p>
        <div className={styles.conceptGrid} role="group" aria-label="Concepts to encode">
          {CONCEPTS.map((concept) => <button
            key={concept.id}
            type="button"
            aria-pressed={selectedSet.has(concept.id)}
            disabled={!selectedSet.has(concept.id) && selected.length >= 5}
            onClick={() => toggleConcept(concept.id)}
          >{concept.label}</button>)}
        </div>
        <button className={styles.primary} type="button" data-primary-action disabled={selected.length !== 5} onClick={() => setSealed(true)}>
          {selected.length === 5 ? "SEAL THE BOUNDARY" : `CHOOSE ${5 - selected.length} MORE`}
        </button>
      </>}

      {sealed && !dictionary && <>
        <div className={styles.diff}>
          <article><strong>{rawDiff?.labelsAvailable}</strong><span>LABELS AVAILABLE</span></article>
          <article><strong>{rawDiff?.labelsUnavailable}</strong><span>LABELS UNAVAILABLE</span></article>
          <article><strong>{rawDiff?.relationsRecoverable} / {rawDiff?.relationsTotal}</strong><span>RELATIONS RECOVERABLE</span></article>
        </div>
        <p>The decoder was forbidden to peek inside. It cannot reconstruct what the boundary did not encode.</p>
        <button className={styles.primary} type="button" data-primary-action onClick={() => setDictionary(true)}>ADD A SHARED DICTIONARY</button>
      </>}

      {dictionary && <>
        <div className={styles.codebook}><b>CODEBOOK {BOUNDARY_CODEBOOK_ID}</b><span>{dictionaryDiff.disclosure} Both sides recover {dictionaryDiff.relationsRecoverable} / {dictionaryDiff.relationsTotal} relations.</span></div>
        <aside className={styles.receipt}>
          <span>YOU NOW KNOW</span>
          <p>Fewer dimensions do not force loss. Exact recovery needs enough capacity and a shared structure. Without that guarantee: predict, measure, diff.</p>
        </aside>
        <div className={styles.encoderActions}>
          <button type="button" onClick={resetEncoder}>RUN AGAIN</button>
          <Link href="/?free=1" data-primary-action>FREE PLAY →</Link>
        </div>
      </>}
    </section>}

    <footer className={styles.truthLine}>
      <span>VISUAL: PHYSICS-INSPIRED ANALOGY · NOT A CLAIM ABOUT MODEL INTERNALS</span>
      <span>{reducedMotion ? "REDUCED MOTION · MANUAL STEP" : "CLICK CANVAS · NEXT / SPACE · PAUSE / R · REPLAY"}</span>
      <span>BEKENSTEIN 1973 · WITTEN 1995 · MALDACENA 1997</span>
    </footer>
  </main>;
}
