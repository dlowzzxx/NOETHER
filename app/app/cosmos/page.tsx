import type { Metadata } from "next";
import { BoundaryLab } from "./boundary-lab";

export const metadata: Metadata = {
  title: "Holography and M-theory",
  description: "Can a surface hold everything inside it? Explore black hole area, holography and hidden dimensions in 3D.",
};

export default function CosmosPage() {
  return <BoundaryLab />;
}
