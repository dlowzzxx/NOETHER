import type { CSSProperties } from "react";

export const DESIGN_COLORS = Object.freeze({
  night: "#0c0714",
  nightDeep: "#07040d",
  nightLift: "#1b1228",
  nightRule: "#4a3b5c",
  paper: "#fbf1e6",
  paperMuted: "#b9acc4",
  learner: "#ffc02e",
  gpt: "#9db0ff",
  engine: "#5fe0f0",
  vermilion: "#ff7466",
  mint: "#7fe3b8",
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
