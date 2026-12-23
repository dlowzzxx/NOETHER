import type { Metadata } from "next";
import { BoundaryLab } from "./boundary-lab";

export const metadata: Metadata = {
  title: "The Boundary — NOETHER",
  description:
    "An interactive, honestly bounded lesson on black-hole area entropy, AdS/CFT, M-theory, and what a token stream cannot promise.",
};

export default function CosmosPage() {
  return <BoundaryLab />;
}
