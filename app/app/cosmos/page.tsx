import type { Metadata } from "next";
import { CosmosLab } from "./cosmos-lab";

export const metadata: Metadata = {
  title: "COSMOS — watch an intuition bend",
  description:
    "An interactive NOETHER field study of ambiguity, hidden correlations, self-reinforcing explanations, and discriminating evidence.",
};

export default function CosmosPage() {
  return <CosmosLab />;
}
