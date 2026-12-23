import type { Color } from "./scene.ts";
import { DESIGN_COLORS } from "../design/tokens.ts";

/** A web colour as light levels, which is what the scenes work with. */
export function light(hex: string, power = 1): Color {
  const part = (at: number) => ((parseInt(hex.slice(at, at + 2), 16) / 255) ** 2.2) * power;
  return [part(1), part(3), part(5)];
}

export const CYAN = light(DESIGN_COLORS.engine);
export const SUN = light(DESIGN_COLORS.learner);
export const CORAL = light(DESIGN_COLORS.vermilion);
export const BLUE = light(DESIGN_COLORS.gpt);
export const PALE = light(DESIGN_COLORS.paper);
