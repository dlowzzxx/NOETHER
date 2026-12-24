import type { Metadata } from "next";
import { BlackHoleLab } from "./black-hole-lab";

export const metadata: Metadata = {
  title: "Fall into a black hole",
  description: "Fly into a black hole, cross the horizon, look back out, and try to send light home. Runs live in your browser.",
};

export default function BlackHolePage() {
  return <BlackHoleLab />;
}
