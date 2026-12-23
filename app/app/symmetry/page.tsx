import type { Metadata } from "next";
import { SymmetryLab } from "./symmetry-lab";

export const metadata: Metadata = {
  title: "Symmetry lab",
  description: "Shape a landscape, launch a ball, and see which symmetries keep something constant.",
};

export default function SymmetryPage() {
  return <SymmetryLab />;
}
