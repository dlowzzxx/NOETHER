import type { Metadata } from "next";

import { CUSTOM_MISSION_LIMITS } from "@/lib/mission/custom-session.ts";
import type { CustomMissionPlan } from "@/lib/mission/custom-session.ts";
import { CustomMissionLab } from "./custom-mission-lab";

export const metadata: Metadata = {
  title: "Build a Moon Flight — NOETHER",
  description:
    "Choose one engine burn and see whether it takes you around the Moon and home again.",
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
      96,
    ),
    burnDeltaVMps: boundedInteger(
      params.dv,
      CUSTOM_MISSION_LIMITS.burnDeltaVMps.minimum,
      CUSTOM_MISSION_LIMITS.burnDeltaVMps.maximum,
      3_090,
    ),
  };
  return <CustomMissionLab initialPlan={initialPlan} />;
}
