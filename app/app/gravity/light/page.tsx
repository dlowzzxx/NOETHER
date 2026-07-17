import type { Metadata } from "next";
import { BlackHoleLab } from "./black-hole-lab";

export const metadata: Metadata = {
  title: "The One-Way Sky · NOETHER",
  description: "Learn the difference between an accretion disk, photon ring, event horizon, and Hawking radiation—then bend Schwarzschild light paths yourself.",
};

export default function BlackHolePage() {
  return <BlackHoleLab />;
}
