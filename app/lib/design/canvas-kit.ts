import { withAlpha } from "./tokens";

export interface CanvasPoint {
  readonly x: number;
  readonly y: number;
}

export const CANVAS_EASING = Object.freeze({
  inOutCubic: (value: number) => value < .5
    ? 4 * value * value * value
    : 1 - Math.pow(-2 * value + 2, 3) / 2,
  outCubic: (value: number) => 1 - Math.pow(1 - value, 3),
});

export function drawStateGlow(
  context: CanvasRenderingContext2D,
  point: CanvasPoint,
  radius: number,
  color: string,
  strength = 1,
): void {
  const boundedRadius = Math.max(1, radius);
  const gradient = context.createRadialGradient(
    point.x,
    point.y,
    0,
    point.x,
    point.y,
    boundedRadius * 3.4,
  );
  gradient.addColorStop(0, withAlpha(color, .36 * strength));
  gradient.addColorStop(.38, withAlpha(color, .14 * strength));
  gradient.addColorStop(1, withAlpha(color, 0));
  context.save();
  context.fillStyle = gradient;
  context.beginPath();
  context.arc(point.x, point.y, boundedRadius * 3.4, 0, Math.PI * 2);
  context.fill();
  context.restore();
}

export function drawTrailWithDepth(
  context: CanvasRenderingContext2D,
  points: readonly CanvasPoint[],
  color: string,
  options: Readonly<{
    startAlpha?: number;
    endAlpha?: number;
    startWidth?: number;
    endWidth?: number;
    dash?: readonly number[];
  }> = {},
): void {
  if (points.length < 2) return;
  const startAlpha = options.startAlpha ?? .06;
  const endAlpha = options.endAlpha ?? .92;
  const startWidth = options.startWidth ?? .65;
  const endWidth = options.endWidth ?? 2.4;
  context.save();
  context.lineCap = "round";
  context.lineJoin = "round";
  context.setLineDash([...(options.dash ?? [])]);
  for (let index = 1; index < points.length; index += 1) {
    const amount = index / (points.length - 1);
    const alpha = startAlpha + (endAlpha - startAlpha) * amount * amount;
    context.strokeStyle = withAlpha(color, alpha);
    context.lineWidth = startWidth + (endWidth - startWidth) * amount;
    context.beginPath();
    context.moveTo(points[index - 1]!.x, points[index - 1]!.y);
    context.lineTo(points[index]!.x, points[index]!.y);
    context.stroke();
  }
  context.restore();
}

export function drawVectorArrow(
  context: CanvasRenderingContext2D,
  start: CanvasPoint,
  end: CanvasPoint,
  color: string,
  options: Readonly<{ width?: number; head?: number; label?: string }> = {},
): void {
  const angle = Math.atan2(end.y - start.y, end.x - start.x);
  const head = options.head ?? 8;
  context.save();
  context.strokeStyle = color;
  context.fillStyle = color;
  context.lineWidth = options.width ?? 1.5;
  context.beginPath();
  context.moveTo(start.x, start.y);
  context.lineTo(end.x, end.y);
  context.stroke();
  context.beginPath();
  context.moveTo(end.x, end.y);
  context.lineTo(end.x - Math.cos(angle - .42) * head, end.y - Math.sin(angle - .42) * head);
  context.lineTo(end.x - Math.cos(angle + .42) * head, end.y - Math.sin(angle + .42) * head);
  context.closePath();
  context.fill();
  if (options.label) {
    context.font = "600 9px IBM Plex Mono, monospace";
    context.fillText(options.label, end.x + 6, end.y - 5);
  }
  context.restore();
}

export function wrapCanvasText(
  context: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
): number {
  const words = text.split(/\s+/u);
  let line = "";
  let cursorY = y;
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (line && context.measureText(candidate).width > maxWidth) {
      context.fillText(line, x, cursorY);
      line = word;
      cursorY += lineHeight;
    } else {
      line = candidate;
    }
  }
  if (line) context.fillText(line, x, cursorY);
  return cursorY;
}
