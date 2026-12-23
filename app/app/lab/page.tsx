import type { Metadata } from "next";
import { NoetherLab } from "../noether-lab";

export const metadata: Metadata = {
  title: "Intuition Lab — NOETHER",
  description:
    "Separate an unfinished physics thought, commit a prediction, and let deterministic evidence attack the model.",
};

interface LabPageProps {
  readonly searchParams?: Promise<Record<string, string | string[] | undefined>>;
}

export default async function LabPage({ searchParams }: LabPageProps) {
  const params = searchParams ? await searchParams : {};
  return <NoetherLab entryContext={params.demo === "orbit-v1" ? "cosmos" : "direct"} />;
}
