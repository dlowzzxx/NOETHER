import type { Metadata } from "next";
import { MissionLab } from "./mission-lab";

export const metadata: Metadata = {
  title: "Artemis Live — NOETHER",
  description:
    "Fly a continuously integrated educational Earth–Moon mission, change a five metre-per-second burn branch, and inspect a separate named NASA/JSC reference lane.",
};

export default function MissionPage() {
  return <MissionLab />;
}
