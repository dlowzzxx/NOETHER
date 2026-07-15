import type { Metadata } from "next";
import { MissionLab } from "./mission-lab";

export const metadata: Metadata = {
  title: "Artemis Mission Room — NOETHER",
  description:
    "Predict how a five metre-per-second burn change branches under one deterministic Earth–Moon model, then compare scoped range and speed with a named NASA/JSC Artemis II reference.",
};

export default function MissionPage() {
  return <MissionLab />;
}
