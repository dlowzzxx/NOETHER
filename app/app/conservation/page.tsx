import type { Metadata } from "next";
import { ConservationLab } from "./conservation-lab";

export const metadata: Metadata = {
  title: "Conservation Landscape — NOETHER",
  description:
    "Predict which link failed, then separate a frozen PINN export from its regenerated reference, physical domain, and reconstructed diagnostics.",
};

export default function ConservationPage() {
  return <ConservationLab />;
}
