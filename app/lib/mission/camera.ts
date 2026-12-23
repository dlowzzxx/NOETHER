import { MISSION_CONSTANTS } from "./physics.ts";
import type { MissionState, Vector2 } from "./physics.ts";

export type MissionCameraTarget = "free" | "orion" | "earth" | "moon" | "fit";

export interface MissionViewport {
  readonly width: number;
  readonly height: number;
}

export interface ScreenPoint {
  readonly x: number;
  readonly y: number;
}

export interface MissionCameraState {
  readonly centerX: number;
  readonly centerY: number;
  readonly metersPerPixel: number;
  readonly target: MissionCameraTarget;
}

export interface OffscreenPointer {
  readonly visible: boolean;
  readonly x: number;
  readonly y: number;
  readonly angleRad: number;
}

export const CAMERA_LIMITS = Object.freeze({
  minimumMetersPerPixel: 2_500,
  maximumMetersPerPixel: 2_000_000,
  defaultMetersPerPixel: 60_000,
});

function assertViewport(viewport: MissionViewport): void {
  if (
    !Number.isFinite(viewport.width)
    || !Number.isFinite(viewport.height)
    || viewport.width <= 0
    || viewport.height <= 0
  ) {
    throw new RangeError("VIEWPORT_MUST_HAVE_POSITIVE_FINITE_DIMENSIONS");
  }
}

function clampMetersPerPixel(value: number): number {
  return Math.max(
    CAMERA_LIMITS.minimumMetersPerPixel,
    Math.min(CAMERA_LIMITS.maximumMetersPerPixel, value),
  );
}

export function createMissionCamera(
  state: MissionState,
  target: MissionCameraTarget = "orion",
): MissionCameraState {
  const camera: MissionCameraState = {
    centerX: state.spacecraft.x,
    centerY: state.spacecraft.y,
    metersPerPixel: CAMERA_LIMITS.defaultMetersPerPixel,
    target,
  };
  if (target === "earth") return { ...camera, centerX: 0, centerY: 0 };
  if (target === "moon") {
    return { ...camera, centerX: state.moon.x, centerY: state.moon.y };
  }
  return camera;
}

export function worldToScreen(
  point: Vector2,
  camera: MissionCameraState,
  viewport: MissionViewport,
): ScreenPoint {
  assertViewport(viewport);
  return {
    x: ((point.x - camera.centerX) / camera.metersPerPixel) + (viewport.width / 2),
    y: ((camera.centerY - point.y) / camera.metersPerPixel) + (viewport.height / 2),
  };
}

export function screenToWorld(
  point: ScreenPoint,
  camera: MissionCameraState,
  viewport: MissionViewport,
): Vector2 {
  assertViewport(viewport);
  return {
    x: camera.centerX + ((point.x - (viewport.width / 2)) * camera.metersPerPixel),
    y: camera.centerY - ((point.y - (viewport.height / 2)) * camera.metersPerPixel),
  };
}

export function panMissionCamera(
  camera: MissionCameraState,
  deltaXPixels: number,
  deltaYPixels: number,
): MissionCameraState {
  if (!Number.isFinite(deltaXPixels) || !Number.isFinite(deltaYPixels)) {
    throw new RangeError("CAMERA_PAN_MUST_BE_FINITE");
  }
  return {
    ...camera,
    centerX: camera.centerX - (deltaXPixels * camera.metersPerPixel),
    centerY: camera.centerY + (deltaYPixels * camera.metersPerPixel),
    target: "free",
  };
}

export function zoomMissionCameraAt(
  camera: MissionCameraState,
  factor: number,
  anchor: ScreenPoint,
  viewport: MissionViewport,
): MissionCameraState {
  assertViewport(viewport);
  if (!Number.isFinite(factor) || factor <= 0) {
    throw new RangeError("CAMERA_ZOOM_FACTOR_MUST_BE_POSITIVE");
  }
  const anchorWorld = screenToWorld(anchor, camera, viewport);
  const metersPerPixel = clampMetersPerPixel(camera.metersPerPixel * factor);
  return {
    centerX:
      anchorWorld.x
      - ((anchor.x - (viewport.width / 2)) * metersPerPixel),
    centerY:
      anchorWorld.y
      + ((anchor.y - (viewport.height / 2)) * metersPerPixel),
    metersPerPixel,
    target: "free",
  };
}

/** `path` is anything else that has to stay in view, such as a planned trajectory. */
export function fitMissionCamera(
  state: MissionState,
  viewport: MissionViewport,
  path: readonly Readonly<{ x: number; y: number }>[] = [],
): MissionCameraState {
  assertViewport(viewport);
  const earth = { x: 0, y: 0 };
  const points = [earth, state.moon, state.spacecraft, ...path];
  let [minX, maxX, minY, maxY] = [0, 0, 0, 0];
  for (const { x, y } of points) {
    minX = Math.min(minX, x); maxX = Math.max(maxX, x);
    minY = Math.min(minY, y); maxY = Math.max(maxY, y);
  }
  const minimumSpan = MISSION_CONSTANTS.earthRadiusM * 4;
  const spanX = Math.max(minimumSpan, maxX - minX);
  const spanY = Math.max(minimumSpan, maxY - minY);
  const usableWidth = Math.max(1, viewport.width * 0.78);
  const usableHeight = Math.max(1, viewport.height * 0.72);
  return {
    centerX: (minX + maxX) / 2,
    centerY: (minY + maxY) / 2,
    metersPerPixel: clampMetersPerPixel(Math.max(
      spanX / usableWidth,
      spanY / usableHeight,
    )),
    target: "fit",
  };
}

export function followMissionCamera(
  camera: MissionCameraState,
  state: MissionState,
  viewport: MissionViewport,
): MissionCameraState {
  switch (camera.target) {
    case "earth":
      return { ...camera, centerX: 0, centerY: 0 };
    case "moon":
      return { ...camera, centerX: state.moon.x, centerY: state.moon.y };
    case "orion":
      return {
        ...camera,
        centerX: state.spacecraft.x,
        centerY: state.spacecraft.y,
      };
    case "fit":
      return fitMissionCamera(state, viewport);
    case "free":
      return camera;
  }
}

export function selectMissionCameraTarget(
  camera: MissionCameraState,
  target: Exclude<MissionCameraTarget, "free">,
  state: MissionState,
  viewport: MissionViewport,
): MissionCameraState {
  return followMissionCamera({ ...camera, target }, state, viewport);
}

export function offscreenPointer(
  point: ScreenPoint,
  viewport: MissionViewport,
  marginPixels = 34,
): OffscreenPointer {
  assertViewport(viewport);
  if (!Number.isFinite(marginPixels) || marginPixels < 0) {
    throw new RangeError("POINTER_MARGIN_MUST_BE_FINITE_AND_NONNEGATIVE");
  }
  const inside = (
    point.x >= marginPixels
    && point.x <= viewport.width - marginPixels
    && point.y >= marginPixels
    && point.y <= viewport.height - marginPixels
  );
  const centerX = viewport.width / 2;
  const centerY = viewport.height / 2;
  const dx = point.x - centerX;
  const dy = point.y - centerY;
  const angleRad = Math.atan2(dy, dx);
  if (inside) {
    return { visible: false, x: point.x, y: point.y, angleRad };
  }

  const halfWidth = Math.max(1, centerX - marginPixels);
  const halfHeight = Math.max(1, centerY - marginPixels);
  const scale = 1 / Math.max(
    Math.abs(dx) / halfWidth,
    Math.abs(dy) / halfHeight,
    Number.EPSILON,
  );
  return {
    visible: true,
    x: centerX + (dx * scale),
    y: centerY + (dy * scale),
    angleRad,
  };
}
