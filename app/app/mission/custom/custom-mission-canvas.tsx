"use client";

import { useEffect, useRef, useState } from "react";
import type {
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent,
  WheelEvent as ReactWheelEvent,
} from "react";

import {
  createMissionCamera,
  followMissionCamera,
  offscreenPointer,
  panMissionCamera,
  worldToScreen,
  zoomMissionCameraAt,
} from "@/lib/mission/camera.ts";
import type {
  MissionCameraState,
  MissionCameraTarget,
  MissionViewport,
  ScreenPoint,
} from "@/lib/mission/camera.ts";
import type {
  CustomMissionPreview,
  CustomMissionRuntime,
  CustomMissionTrailPoint,
} from "@/lib/mission/custom-runtime.ts";
import { MISSION_CONSTANTS, createMissionState } from "@/lib/mission/physics.ts";
import type { MissionState } from "@/lib/mission/physics.ts";
import { CANVAS_EASING, drawStateGlow, drawTrailWithDepth } from "@/lib/design/canvas-kit";
import { DESIGN_COLORS } from "@/lib/design/tokens";
import styles from "../mission.module.css";

interface PointerPosition extends ScreenPoint {
  readonly pointerId: number;
}

interface GestureState {
  readonly midpoint: ScreenPoint;
  readonly distance: number;
}

interface TrailStyle {
  readonly color: string;
  readonly alpha: number;
  readonly width: number;
  readonly dash: readonly number[];
}

const CUSTOM_CAMERA_TARGETS: readonly Readonly<{
  id: Exclude<MissionCameraTarget, "free">;
  label: string;
}>[] = Object.freeze([
  Object.freeze({ id: "fit", label: "Fit" }),
  Object.freeze({ id: "orion", label: "Orion" }),
  Object.freeze({ id: "earth", label: "Earth" }),
  Object.freeze({ id: "moon", label: "Moon" }),
]);

function viewportFor(canvas: HTMLCanvasElement): MissionViewport {
  const bounds = canvas.getBoundingClientRect();
  return {
    width: Math.max(1, Math.round(bounds.width)),
    height: Math.max(1, Math.round(bounds.height)),
  };
}

function deterministicUnit(index: number, salt: number): number {
  const value = Math.sin((index + 1) * (12.9898 + salt)) * 43_758.5453;
  return value - Math.floor(value);
}

function gestureFrom(points: readonly PointerPosition[]): GestureState | null {
  if (points.length < 2) return null;
  const first = points[0];
  const second = points[1];
  return {
    midpoint: {
      x: (first.x + second.x) / 2,
      y: (first.y + second.y) / 2,
    },
    distance: Math.max(1, Math.hypot(second.x - first.x, second.y - first.y)),
  };
}

function drawBody(
  context: CanvasRenderingContext2D,
  point: ScreenPoint,
  radiusPixels: number,
  highlight: string,
  shadow: string,
  rim: string,
): void {
  const radius = Math.max(4, radiusPixels);
  context.save();
  const body = context.createRadialGradient(
    point.x - (radius * 0.35),
    point.y - (radius * 0.35),
    Math.max(1, radius * 0.08),
    point.x,
    point.y,
    radius,
  );
  body.addColorStop(0, highlight);
  body.addColorStop(1, shadow);
  context.fillStyle = body;
  context.beginPath();
  context.arc(point.x, point.y, radius, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = rim;
  context.globalAlpha = 0.78;
  context.lineWidth = 1;
  context.stroke();
  context.restore();
}

function drawTrail(
  context: CanvasRenderingContext2D,
  trail: readonly CustomMissionTrailPoint[],
  camera: MissionCameraState,
  viewport: MissionViewport,
  style: TrailStyle,
): void {
  if (trail.length < 2) return;
  const points = trail.map((point) => worldToScreen({ x: point.xM, y: point.yM }, camera, viewport));
  drawTrailWithDepth(context, points, style.color, {
    startAlpha: style.alpha * .08,
    endAlpha: style.alpha,
    startWidth: Math.max(.4, style.width * .32),
    endWidth: style.width,
    dash: style.dash,
  });
}

function drawOffscreenPointer(
  context: CanvasRenderingContext2D,
  point: ScreenPoint,
  viewport: MissionViewport,
  label: string,
  color: string,
): void {
  const pointer = offscreenPointer(point, viewport, 40);
  if (!pointer.visible) return;
  context.save();
  context.translate(pointer.x, pointer.y);
  context.rotate(pointer.angleRad);
  context.fillStyle = color;
  context.beginPath();
  context.moveTo(10, 0);
  context.lineTo(-7, -6);
  context.lineTo(-7, 6);
  context.closePath();
  context.fill();
  context.rotate(-pointer.angleRad);
  context.font = "700 9px IBM Plex Mono, monospace";
  context.textAlign = pointer.x < viewport.width / 2 ? "left" : "right";
  context.fillText(label, pointer.x < viewport.width / 2 ? 13 : -13, -9);
  context.restore();
}

const INITIAL_DISPLAY_STATE = createMissionState({
  perigeeAltitudeM: 400_000,
  apogeeAltitudeM: 400_000,
  moonAngleRad: 0,
});

function revealedPreviewForRuntime(
  preview: CustomMissionPreview | null,
  runtime: CustomMissionRuntime | null,
  showPreview: boolean,
): CustomMissionPreview | null {
  if (!showPreview || !preview) return null;
  if (!runtime) return preview;
  return (
    preview.plan.ignitionDelayMinutes === runtime.plan.ignitionDelayMinutes
    && preview.plan.burnDeltaVMps === runtime.plan.burnDeltaVMps
  ) ? preview : null;
}

function cameraForTarget(
  camera: MissionCameraState,
  target: Exclude<MissionCameraTarget, "free">,
  state: MissionState,
  viewport: MissionViewport,
): MissionCameraState {
  return followMissionCamera({ ...camera, target }, state, viewport);
}

export function CustomMissionCanvas({
  runtime,
  preview,
  showPreview,
  reducedMotion,
}: Readonly<{
  runtime: CustomMissionRuntime | null;
  preview: CustomMissionPreview | null;
  showPreview: boolean;
  reducedMotion: boolean;
}>) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const renderedCameraRef = useRef<MissionCameraState | null>(null);
  const [camera, setCamera] = useState<MissionCameraState>(() => (
    createMissionCamera(INITIAL_DISPLAY_STATE, "fit")
  ));
  const cameraRef = useRef(camera);
  const pointersRef = useRef(new Map<number, PointerPosition>());
  const lastSinglePointerRef = useRef<PointerPosition | null>(null);
  const gestureRef = useRef<GestureState | null>(null);

  useEffect(() => {
    cameraRef.current = camera;
  }, [camera]);

  const updateCamera = (nextCamera: MissionCameraState) => {
    cameraRef.current = nextCamera;
    setCamera(nextCamera);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    const draw = () => {
      const viewport = viewportFor(canvas);
      const dpr = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
      const pixelWidth = Math.round(viewport.width * dpr);
      const pixelHeight = Math.round(viewport.height * dpr);
      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
      }
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      context.clearRect(0, 0, viewport.width, viewport.height);

      const revealedPreview = revealedPreviewForRuntime(preview, runtime, showPreview);
      const state = (
        runtime?.state
        ?? revealedPreview?.branches.nominal.runtime.state
        ?? INITIAL_DISPLAY_STATE
      );
      const targetCamera = followMissionCamera(camera, state, viewport);
      const previousCamera = renderedCameraRef.current;
      const cameraEase = reducedMotion || targetCamera.target === "free" ? 1 : CANVAS_EASING.outCubic(.22);
      const activeCamera = previousCamera ? {
        centerX: previousCamera.centerX + (targetCamera.centerX - previousCamera.centerX) * cameraEase,
        centerY: previousCamera.centerY + (targetCamera.centerY - previousCamera.centerY) * cameraEase,
        metersPerPixel: previousCamera.metersPerPixel + (targetCamera.metersPerPixel - previousCamera.metersPerPixel) * cameraEase,
        target: targetCamera.target,
      } : targetCamera;
      renderedCameraRef.current = activeCamera;
      const { paper, engine, learner, mint } = DESIGN_COLORS;

      const background = context.createLinearGradient(0, 0, viewport.width, viewport.height);
      background.addColorStop(0, "#02050a");
      background.addColorStop(0.62, "#05080e");
      background.addColorStop(1, "#07141b");
      context.fillStyle = background;
      context.fillRect(0, 0, viewport.width, viewport.height);

      // Star drift is decorative. Reduced motion freezes it while every scientific
      // trail, preview branch, event, and body remains visible below.
      const starDrift = reducedMotion ? 0 : state.elapsedSeconds / 18_000;
      const starCount = reducedMotion ? 72 : 140;
      context.save();
      for (let index = 0; index < starCount; index += 1) {
        const rawX = (
          deterministicUnit(index, 0.19) * viewport.width
          + (starDrift * (1 + deterministicUnit(index, 0.71)))
        );
        const rawY = deterministicUnit(index, 1.27) * viewport.height;
        const x = rawX % viewport.width;
        context.globalAlpha = 0.16 + (deterministicUnit(index, 2.11) * 0.5);
        context.fillStyle = paper;
        context.fillRect(x, rawY, 0.6, 0.6);
      }
      context.restore();

      const earthScreen = worldToScreen({ x: 0, y: 0 }, activeCamera, viewport);
      const moonScreen = worldToScreen(state.moon, activeCamera, viewport);
      const orionScreen = worldToScreen(state.spacecraft, activeCamera, viewport);
      const earthRadiusPixels = MISSION_CONSTANTS.earthRadiusM / activeCamera.metersPerPixel;
      const moonRadiusPixels = MISSION_CONSTANTS.moonRadiusM / activeCamera.metersPerPixel;

      const moonOrbitRadiusPixels = (
        MISSION_CONSTANTS.earthMoonDistanceM / activeCamera.metersPerPixel
      );
      if (moonOrbitRadiusPixels < viewport.width * 4) {
        context.save();
        context.strokeStyle = `${paper}18`;
        context.setLineDash([3, 9]);
        context.lineDashOffset = reducedMotion ? 0 : -(state.elapsedSeconds % 36);
        context.beginPath();
        context.arc(earthScreen.x, earthScreen.y, moonOrbitRadiusPixels, 0, Math.PI * 2);
        context.stroke();
        context.restore();
      }

      // Preview evidence is impossible to reveal from this component. It draws only
      // an exact, plan-matching preview supplied by the parent after the learner gate.
      if (revealedPreview) {
        drawTrail(context, revealedPreview.branches.minus.runtime.trail, activeCamera, viewport, {
          color: engine,
          alpha: 0.48,
          width: 1.15,
          dash: [4, 7],
        });
        drawTrail(context, revealedPreview.branches.nominal.runtime.trail, activeCamera, viewport, {
          color: engine,
          alpha: 0.76,
          width: 1.2,
          dash: [2, 5],
        });
        drawTrail(context, revealedPreview.branches.plus.runtime.trail, activeCamera, viewport, {
          color: engine,
          alpha: 0.48,
          width: 1.15,
          dash: [9, 6],
        });
      }

      // The nominal live trail is scientific state, never decorative motion.
      if (runtime) {
        drawTrail(context, runtime.trail, activeCamera, viewport, {
          color: engine,
          alpha: 0.98,
          width: 1.8,
          dash: [],
        });
      }

      for (const event of runtime?.events ?? []) {
        if (event.id === "INITIAL_STATE") continue;
        const eventScreen = worldToScreen({ x: event.xM, y: event.yM }, activeCamera, viewport);
        if (
          eventScreen.x < -18
          || eventScreen.x > viewport.width + 18
          || eventScreen.y < -18
          || eventScreen.y > viewport.height + 18
        ) continue;
        context.save();
        context.strokeStyle = event.id === "PROGRADE_BURN" ? learner : paper;
        context.globalAlpha = 0.78;
        context.lineWidth = 1.2;
        context.beginPath();
        context.arc(eventScreen.x, eventScreen.y, 6.5, 0, Math.PI * 2);
        context.stroke();
        context.fillStyle = event.id === "PROGRADE_BURN" ? learner : paper;
        context.font = "700 8px IBM Plex Mono, monospace";
        context.fillText(event.id.replaceAll("_", " "), eventScreen.x + 9, eventScreen.y - 7);
        context.restore();
      }

      drawBody(context, earthScreen, earthRadiusPixels, "#438fdc", "#071b34", mint);
      drawBody(context, moonScreen, moonRadiusPixels, "#e7e4dd", "#4d535b", paper);

      context.save();
      drawStateGlow(context, orionScreen, 8, engine, .76);
      context.fillStyle = engine;
      context.strokeStyle = paper;
      context.lineWidth = 1.2;
      context.beginPath();
      context.arc(orionScreen.x, orionScreen.y, 5.5, 0, Math.PI * 2);
      context.fill();
      context.beginPath();
      context.arc(orionScreen.x, orionScreen.y, 12, 0, Math.PI * 2);
      context.stroke();
      context.restore();

      drawOffscreenPointer(context, earthScreen, viewport, "EARTH", mint);
      drawOffscreenPointer(context, moonScreen, viewport, "MOON", paper);
      drawOffscreenPointer(context, orionScreen, viewport, "ORION", engine);
    };

    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [camera, preview, reducedMotion, runtime, showPreview]);

  const activeCamera = (): Readonly<{
    camera: MissionCameraState;
    viewport: MissionViewport;
  }> | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const viewport = viewportFor(canvas);
    const revealedPreview = revealedPreviewForRuntime(preview, runtime, showPreview);
    const state = (
      runtime?.state
      ?? revealedPreview?.branches.nominal.runtime.state
      ?? INITIAL_DISPLAY_STATE
    );
    return {
      camera: followMissionCamera(cameraRef.current, state, viewport),
      viewport,
    };
  };

  const onPointerDown = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    const point = { pointerId: event.pointerId, x: event.clientX, y: event.clientY };
    pointersRef.current.set(event.pointerId, point);
    lastSinglePointerRef.current = point;
    gestureRef.current = gestureFrom([...pointersRef.current.values()]);
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!pointersRef.current.has(event.pointerId)) return;
    const point = { pointerId: event.pointerId, x: event.clientX, y: event.clientY };
    pointersRef.current.set(event.pointerId, point);
    const active = activeCamera();
    if (!active) return;
    const points = [...pointersRef.current.values()];
    if (points.length === 1 && lastSinglePointerRef.current) {
      const previous = lastSinglePointerRef.current;
      updateCamera(panMissionCamera(
        active.camera,
        point.x - previous.x,
        point.y - previous.y,
      ));
      lastSinglePointerRef.current = point;
      gestureRef.current = null;
      return;
    }
    const gesture = gestureFrom(points);
    if (gesture && gestureRef.current) {
      const bounds = event.currentTarget.getBoundingClientRect();
      let nextCamera = panMissionCamera(
        active.camera,
        gesture.midpoint.x - gestureRef.current.midpoint.x,
        gesture.midpoint.y - gestureRef.current.midpoint.y,
      );
      nextCamera = zoomMissionCameraAt(
        nextCamera,
        gestureRef.current.distance / gesture.distance,
        {
          x: gesture.midpoint.x - bounds.left,
          y: gesture.midpoint.y - bounds.top,
        },
        active.viewport,
      );
      updateCamera(nextCamera);
    }
    gestureRef.current = gesture;
  };

  const releasePointer = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    pointersRef.current.delete(event.pointerId);
    const remaining = [...pointersRef.current.values()];
    lastSinglePointerRef.current = remaining.length === 1 ? remaining[0] : null;
    gestureRef.current = gestureFrom(remaining);
  };

  const onWheel = (event: ReactWheelEvent<HTMLCanvasElement>) => {
    event.preventDefault();
    const active = activeCamera();
    const canvas = canvasRef.current;
    if (!active || !canvas) return;
    const bounds = canvas.getBoundingClientRect();
    updateCamera(zoomMissionCameraAt(
      active.camera,
      Math.exp(event.deltaY * 0.0012),
      { x: event.clientX - bounds.left, y: event.clientY - bounds.top },
      active.viewport,
    ));
  };

  const selectCameraTarget = (target: Exclude<MissionCameraTarget, "free">) => {
    const active = activeCamera();
    if (!active) return;
    const revealedPreview = revealedPreviewForRuntime(preview, runtime, showPreview);
    const state = (
      runtime?.state
      ?? revealedPreview?.branches.nominal.runtime.state
      ?? INITIAL_DISPLAY_STATE
    );
    updateCamera(cameraForTarget(active.camera, target, state, active.viewport));
  };

  const onKeyDown = (event: ReactKeyboardEvent<HTMLCanvasElement>) => {
    const active = activeCamera();
    if (!active) return;
    const key = event.key.toLowerCase();
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      updateCamera(panMissionCamera(active.camera, 42, 0));
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      updateCamera(panMissionCamera(active.camera, -42, 0));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      updateCamera(panMissionCamera(active.camera, 0, 42));
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      updateCamera(panMissionCamera(active.camera, 0, -42));
    } else if (event.key === "+" || event.key === "=") {
      event.preventDefault();
      updateCamera(zoomMissionCameraAt(
        active.camera,
        0.82,
        { x: active.viewport.width / 2, y: active.viewport.height / 2 },
        active.viewport,
      ));
    } else if (event.key === "-" || event.key === "_") {
      event.preventDefault();
      updateCamera(zoomMissionCameraAt(
        active.camera,
        1.22,
        { x: active.viewport.width / 2, y: active.viewport.height / 2 },
        active.viewport,
      ));
    } else if (event.key === "0" || key === "f") {
      event.preventDefault();
      selectCameraTarget("fit");
    } else if (key === "o") {
      event.preventDefault();
      selectCameraTarget("orion");
    } else if (key === "e") {
      event.preventDefault();
      selectCameraTarget("earth");
    } else if (key === "m") {
      event.preventDefault();
      selectCameraTarget("moon");
    }
  };

  return (
    <>
      <canvas
        ref={canvasRef}
        className={styles.canvas}
        role="img"
        tabIndex={0}
        aria-label="Interactive 2D educational Earth-Moon model, not NASA flight telemetry. Drag to pan; wheel or pinch to zoom; use arrow, plus, minus, F, O, E, and M keys for camera control."
        aria-describedby="custom-mission-semantic-state"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={releasePointer}
        onPointerCancel={releasePointer}
        onWheel={onWheel}
        onKeyDown={onKeyDown}
      />
      <nav className={styles.customCameraTargets} aria-label="Custom flight camera targets">
        <span>FOLLOW</span>
        {CUSTOM_CAMERA_TARGETS.map((target) => (
          <button
            key={target.id}
            type="button"
            aria-pressed={camera.target === target.id}
            onClick={() => selectCameraTarget(target.id)}
          >
            {target.label}
          </button>
        ))}
      </nav>
    </>
  );
}
