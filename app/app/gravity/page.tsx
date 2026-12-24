import type { Metadata } from "next";
import { CannonballLab } from "./cannonball-lab";

export const metadata: Metadata = {
  title: "Newton's cannonball",
  description: "Fire a cannonball sideways, faster and faster, until falling turns into an orbit.",
};

export default function GravityPage() {
  return <CannonballLab />;
}
