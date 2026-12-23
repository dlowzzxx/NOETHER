import { Facts } from "@/components/ui/kit";

const HAWKING_SOLAR_K = 6.17e-8;
const EVAPORATION_SOLAR_YEARS = 2.10e67;
const HAWKING_SOLAR_POWER_W = 9.00e-29;

export function scientific(value: number, digits = 2): string {
  if (!Number.isFinite(value) || value === 0) return String(value);
  const exponent = Math.floor(Math.log10(Math.abs(value)));
  if (exponent > -3 && exponent < 5) return value.toLocaleString("en-US", { maximumSignificantDigits: 3 });
  return `${(value / 10 ** exponent).toFixed(digits)} × 10${[...String(exponent)].map((digit) => "⁻⁰¹²³⁴⁵⁶⁷⁸⁹"["-0123456789".indexOf(digit)]).join("")}`;
}

export function HawkingFacts({ massSolar }: Readonly<{ massSolar: number }>) {
  const kelvin = HAWKING_SOLAR_K / massSolar;
  return <Facts items={[
    ["Temperature", `${scientific(kelvin)} K`],
    ["Compared with empty space", kelvin < 2.725 ? "Colder" : "Hotter"],
    ["Light it gives off", `${scientific(HAWKING_SOLAR_POWER_W / massSolar ** 2)} W`],
    ["Time to evaporate", `${scientific(EVAPORATION_SOLAR_YEARS * massSolar ** 3)} years`],
  ]} />;
}
