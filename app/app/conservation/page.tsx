import type { Metadata } from "next";
import { ConservationLab } from "./conservation-lab";

export const metadata: Metadata = {
  title: "The broken test: the evidence",
  description: "An AI was blamed for a 1,463 km error. Find out which part of the test was really wrong.",
};

export default function ConservationPage() {
  return <ConservationLab />;
}
