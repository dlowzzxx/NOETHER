import type { Metadata } from "next";
import { CannonballLab } from "./cannonball-lab";

export const metadata: Metadata = {
  title: "Newton's Cannonball — NOETHER",
  description: "Fire, fall, orbit, and escape in a direct-manipulation Newtonian gravity world.",
};

export default function GravityPage() {
  return <CannonballLab />;
}
