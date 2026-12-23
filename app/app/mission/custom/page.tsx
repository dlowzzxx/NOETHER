import type { Metadata } from "next";
import { CustomMissionLab } from "./custom-mission-lab";

export const metadata: Metadata = {
  title: "Build a Moon Flight — NOETHER",
  description:
    "Choose one engine burn and see whether it takes you around the Moon and home again.",
};

export default function CustomMissionPage() {
  return <CustomMissionLab />;
}
