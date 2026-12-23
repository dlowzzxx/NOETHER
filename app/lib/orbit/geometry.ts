import type { OrbitState } from "./contracts.ts";

export interface Point2 {
  readonly x: number;
  readonly y: number;
}

export interface OrbitViewport {
  readonly width: number;
  readonly height: number;
  readonly center: Point2;
  readonly scale: number;
}

export function worldToScreen(point: Point2, viewport: OrbitViewport): Point2 {
  return {
    x: viewport.width / 2 + (point.x - viewport.center.x) * viewport.scale,
    y: viewport.height / 2 - (point.y - viewport.center.y) * viewport.scale,
  };
}

export function screenToWorld(point: Point2, viewport: OrbitViewport): Point2 {
  if (!(viewport.scale > 0)) throw new Error("ORBIT_VIEWPORT_SCALE_INVALID");
  return {
    x: viewport.center.x + (point.x - viewport.width / 2) / viewport.scale,
    y: viewport.center.y - (point.y - viewport.height / 2) / viewport.scale,
  };
}

export const VELOCITY_HANDLE_SCALE = 0.13;

export function velocityHandleTip(state: OrbitState): Point2 {
  return {
    x: state.x + state.vx * VELOCITY_HANDLE_SCALE,
    y: state.y + state.vy * VELOCITY_HANDLE_SCALE,
  };
}

export function stateFromVelocityHandle(state: OrbitState, tip: Point2): OrbitState {
  return {
    ...state,
    vx: (tip.x - state.x) / VELOCITY_HANDLE_SCALE,
    vy: (tip.y - state.y) / VELOCITY_HANDLE_SCALE,
  };
}
