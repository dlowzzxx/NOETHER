import { DESIGN_COLORS } from "@/lib/design/tokens";
import { LineKey } from "@/components/ui/kit";
import { sampleRadiationEntropy } from "@/lib/gravity";

const SAMPLES = sampleRadiationEntropy(91);
const path = (key: "hawkingSemiclassical" | "unitaryPage") => SAMPLES.map((sample, index) => `${index ? "L" : "M"}${(8 + sample.lifetimeFraction * 304).toFixed(1)} ${(132 - sample[key] * 118).toFixed(1)}`).join(" ");

/** How much is missing from the light that came out, over the hole's life (the Page curve). */
export function PageCurve({ progress }: Readonly<{ progress: number }>) {
  const x = 8 + Math.max(0, Math.min(1, (progress - .2) / .8)) * 304;
  return <>
    <p>Add up how random the light looks as the hole evaporates. If the shape is gone, that only ever grows. If it survives, it has to come back down to zero.</p>
    <svg viewBox="0 0 320 150" width="100%" role="img" aria-label="Two curves. If the shape is lost, the missing information keeps growing. If it survives, it rises and then falls back to zero.">
      <path d="M8 132H312" stroke="currentColor" strokeOpacity=".35" strokeWidth="1.5" />
      <path d={`M${x} 12V132`} stroke="currentColor" strokeOpacity=".5" strokeWidth="1.5" />
      <path d={path("hawkingSemiclassical")} fill="none" stroke={DESIGN_COLORS.vermilion} strokeWidth="4" />
      <path d={path("unitaryPage")} fill="none" stroke={DESIGN_COLORS.engine} strokeWidth="4" />
      <text x="8" y="148" fontSize="13" fill="currentColor">New hole</text><text x="312" y="148" fontSize="13" fill="currentColor" textAnchor="end">Gone</text>
    </svg>
    <LineKey items={[[DESIGN_COLORS.vermilion, "The shape is lost"], [DESIGN_COLORS.engine, "It survives"]]} />
  </>;
}
