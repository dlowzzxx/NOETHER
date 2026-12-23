import type { CSSProperties } from "react";

export const DESIGN_COLORS = Object.freeze({
  night: "#11171b",
  nightDeep: "#0a0e11",
  nightLift: "#192126",
  nightRule: "#39464e",
  paper: "#f2eee4",
  paperMuted: "#b9b5ac",
  learner: "#f0c96a",
  gpt: "#7192ff",
  engine: "#d7f542",
  vermilion: "#ff715b",
  mint: "#6ed5b0",
} as const);

export const DESIGN_CSS_VARIABLES = Object.freeze({
  "--night": DESIGN_COLORS.night,
  "--night-deep": DESIGN_COLORS.nightDeep,
  "--night-lift": DESIGN_COLORS.nightLift,
  "--night-rule": DESIGN_COLORS.nightRule,
  "--paper": DESIGN_COLORS.paper,
  "--paper-muted": DESIGN_COLORS.paperMuted,
  "--learner": DESIGN_COLORS.learner,
  "--gpt": DESIGN_COLORS.gpt,
  "--engine": DESIGN_COLORS.engine,
  "--vermilion": DESIGN_COLORS.vermilion,
  "--mint": DESIGN_COLORS.mint,
} as CSSProperties & Record<`--${string}`, string>);

export function withAlpha(hex: string, alpha: number): string {
  const normalized = hex.replace("#", "");
  if (!/^[0-9a-f]{6}$/iu.test(normalized)) throw new Error(`Expected a six-digit hex color, received ${hex}`);
  const red = Number.parseInt(normalized.slice(0, 2), 16);
  const green = Number.parseInt(normalized.slice(2, 4), 16);
  const blue = Number.parseInt(normalized.slice(4, 6), 16);
  return `rgba(${red}, ${green}, ${blue}, ${Math.max(0, Math.min(1, alpha))})`;
}
