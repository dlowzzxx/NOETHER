import type { Metadata } from "next";
import { MissionLab } from "./mission-lab";

export const metadata: Metadata = {
  title: "Artemis to the Moon",
  description: "Fly Orion around the Moon and back to Earth, and see what a tiny change in the engine burn does.",
};

export default function MissionPage() {
  return <MissionLab />;
}
