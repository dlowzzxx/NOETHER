import type { Metadata } from "next";
import { CosmosLab } from "./cosmos-lab";

export const metadata: Metadata = {
  title: "Hallucination Horizon — NOETHER",
  description:
    "Predict which fluent route will dominate, then see why repetition is not evidence and a named test changes the field.",
};

export default function CosmosPage() {
  return <CosmosLab />;
}
