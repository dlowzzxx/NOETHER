import type { Metadata } from "next";

import { CUSTOM_MISSION_LIMITS } from "@/lib/mission/custom-session.ts";
import type { CustomMissionPlan } from "@/lib/mission/custom-session.ts";
import { CustomMissionLab } from "./custom-mission-lab";

export const metadata: Metadata = {
  title: "Build a Moon Flight — NOETHER",
  description:
    "Commit a prediction, compare three nearby Earth–Moon trajectories, then fly the exact 2D educational model you designed.",
};

interface CustomMissionPageProps {
  readonly searchParams?: Promise<Record<string, string | string[] | undefined>>;
}

function boundedInteger(
  value: string | string[] | undefined,
  minimum: number,
  maximum: number,
  fallback: number,
): number {
  if (typeof value !== "string" || !/^\d{1,4}$/u.test(value)) return fallback;
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed >= minimum && parsed <= maximum
    ? parsed
    : fallback;
}

export default async function CustomMissionPage({ searchParams }: CustomMissionPageProps) {
  const params = searchParams ? await searchParams : {};
  const initialPlan: CustomMissionPlan = {
    ignitionDelayMinutes: boundedInteger(
      params.ignition,
      CUSTOM_MISSION_LIMITS.ignitionDelayMinutes.minimum,
      CUSTOM_MISSION_LIMITS.ignitionDelayMinutes.maximum,
      90,
    ),
    burnDeltaVMps: boundedInteger(
      params.dv,
      CUSTOM_MISSION_LIMITS.burnDeltaVMps.minimum,
      CUSTOM_MISSION_LIMITS.burnDeltaVMps.maximum,
      3_155,
    ),
  };
  const source = params.source === "mission-branch" ? "mission-branch" : "direct";
  return <CustomMissionLab initialPlan={initialPlan} entrySource={source} />;
}
