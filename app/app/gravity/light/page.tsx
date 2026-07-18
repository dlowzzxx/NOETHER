import type { Metadata } from "next";
import { BlackHoleLab } from "./black-hole-lab";

export const metadata: Metadata = {
  title: "Black-Hole Flight · NOETHER",
  description: "Fly a live Schwarzschild lens, cross a horizon, test an Alcubierre counterfactual, animate Hawking evaporation, and confront the information paradox.",
};

export default function BlackHolePage() {
  return <BlackHoleLab />;
}
