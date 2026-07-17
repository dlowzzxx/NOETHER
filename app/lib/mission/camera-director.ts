import type { MissionCameraTarget } from "./camera.ts";
import type { GuidedMissionPhase } from "./live-runtime.ts";

export type DirectedCameraTarget = Exclude<MissionCameraTarget, "free">;

/**
 * Editorial camera cues only. They never alter model state, numerical steps, or evidence.
 * Any learner camera input disables the director until they explicitly turn it back on.
 */
export const GUIDED_CAMERA_CUES: Readonly<Record<GuidedMissionPhase, DirectedCameraTarget>> = Object.freeze({
  PARKING_ORBIT: "orion",
  PRM_COUNTDOWN: "orion",
  PRM_BURN: "orion",
  HIGH_EARTH_COAST: "earth",
  TLI_COUNTDOWN: "orion",
  TLI_BURN: "orion",
  OUTBOUND: "fit",
  LUNAR_SPHERE_ENTRY: "moon",
  FLYBY: "moon",
  TRANS_EARTH: "fit",
  REENTRY_APPROACH: "earth",
});

export function guidedCameraTarget(phase: GuidedMissionPhase): DirectedCameraTarget {
  return GUIDED_CAMERA_CUES[phase];
}
