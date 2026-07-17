"use client";

import { useEffect, useRef } from "react";
import type {
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent,
  WheelEvent as ReactWheelEvent,
} from "react";

import {
  MISSION_CONSTANTS,
  followMissionCamera,
  interpolateGuidedMissionState,
  missionAccelerationTelemetry,
  offscreenPointer,
  panMissionCamera,
  worldToScreen,
  zoomMissionCameraAt,
} from "@/lib/mission/index.ts";
import type {
  GuidedMissionRuntime,
  MissionCameraState,
  MissionViewport,
  ScreenPoint,
  Vector2,
} from "@/lib/mission/index.ts";
import styles from "./mission.module.css";

interface PointerPosition extends ScreenPoint {
  readonly pointerId: number;
}

interface GestureState {
  readonly midpoint: ScreenPoint;
  readonly distance: number;
}

function viewportFor(canvas: HTMLCanvasElement): MissionViewport {
  const bounds = canvas.getBoundingClientRect();
  return {
    width: Math.max(1, Math.round(bounds.width)),
    height: Math.max(1, Math.round(bounds.height)),
  };
}

function colorToken(name: string, fallback: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
}

function drawArrow(
  context: CanvasRenderingContext2D,
  start: ScreenPoint,
  vector: Vector2,
  lengthPixels: number,
  color: string,
  label?: string,
): void {
  const magnitude = Math.hypot(vector.x, vector.y);
  if (!Number.isFinite(magnitude) || magnitude <= 0) return;
  const dx = (vector.x / magnitude) * lengthPixels;
  const dy = -(vector.y / magnitude) * lengthPixels;
  const end = { x: start.x + dx, y: start.y + dy };
  const angle = Math.atan2(dy, dx);
  context.save();
  context.strokeStyle = color;
  context.fillStyle = color;
  context.lineWidth = 1.5;
  context.beginPath();
  context.moveTo(start.x, start.y);
  context.lineTo(end.x, end.y);
  context.stroke();
  context.beginPath();
  context.moveTo(end.x, end.y);
  context.lineTo(
    end.x - (Math.cos(angle - 0.42) * 8),
    end.y - (Math.sin(angle - 0.42) * 8),
  );
  context.lineTo(
    end.x - (Math.cos(angle + 0.42) * 8),
    end.y - (Math.sin(angle + 0.42) * 8),
  );
  context.closePath();
  context.fill();
  if (label) {
    context.font = "600 9px IBM Plex Mono, monospace";
    context.fillText(label, end.x + 6, end.y - 5);
  }
  context.restore();
}

function drawBody(
  context: CanvasRenderingContext2D,
  point: ScreenPoint,
  radiusPixels: number,
  inner: string,
  outer: string,
  rim: string,
): void {
  const radius = Math.max(4, radiusPixels);
  context.save();
  const halo = context.createRadialGradient(
    point.x,
    point.y,
    radius * 0.4,
    point.x,
    point.y,
    Math.max(18, radius * 2.3),
  );
  halo.addColorStop(0, `${rim}55`);
  halo.addColorStop(1, `${rim}00`);
  context.fillStyle = halo;
  context.beginPath();
  context.arc(point.x, point.y, Math.max(18, radius * 2.3), 0, Math.PI * 2);
  context.fill();

  const body = context.createRadialGradient(
    point.x - (radius * 0.35),
    point.y - (radius * 0.35),
    radius * 0.08,
    point.x,
    point.y,
    radius,
  );
  body.addColorStop(0, inner);
  body.addColorStop(1, outer);
  context.fillStyle = body;
  context.beginPath();
  context.arc(point.x, point.y, radius, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = rim;
  context.globalAlpha = 0.72;
  context.lineWidth = 1;
  context.stroke();
  context.restore();
}

function drawOffscreenPointer(
  context: CanvasRenderingContext2D,
  point: ScreenPoint,
  viewport: MissionViewport,
  label: string,
  color: string,
): void {
  const pointer = offscreenPointer(point, viewport, 42);
  if (!pointer.visible) return;
  context.save();
  context.translate(pointer.x, pointer.y);
  context.rotate(pointer.angleRad);
  context.fillStyle = color;
  context.beginPath();
  context.moveTo(11, 0);
  context.lineTo(-7, -7);
  context.lineTo(-7, 7);
  context.closePath();
  context.fill();
  context.rotate(-pointer.angleRad);
  context.font = "700 9px IBM Plex Mono, monospace";
  context.textAlign = pointer.x < viewport.width / 2 ? "left" : "right";
  context.fillText(
    label,
    pointer.x < viewport.width / 2 ? 13 : -13,
    -10,
  );
  context.restore();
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

export function MissionCanvas({
  runtime,
  camera,
  reducedMotion,
  onCameraChange,
}: Readonly<{
  runtime: GuidedMissionRuntime;
  camera: MissionCameraState;
  reducedMotion: boolean;
  onCameraChange: (camera: MissionCameraState) => void;
}>) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cameraRef = useRef(camera);
  const pointersRef = useRef(new Map<number, PointerPosition>());
  const lastSinglePointerRef = useRef<PointerPosition | null>(null);
  const gestureRef = useRef<GestureState | null>(null);

  useEffect(() => {
    cameraRef.current = camera;
  }, [camera]);

  const updateCamera = (nextCamera: MissionCameraState) => {
    cameraRef.current = nextCamera;
    onCameraChange(nextCamera);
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

      const displayState = interpolateGuidedMissionState(runtime);
      const activeCamera = followMissionCamera(camera, displayState, viewport);
      const night = colorToken("--night-deep", "#05080e");
      const paper = colorToken("--paper", "#f2eee4");
      const blue = colorToken("--gpt", "#7192ff");
      const mint = colorToken("--mint", "#6ed5b0");
      const vermilion = colorToken("--vermilion", "#ff715b");

      const background = context.createLinearGradient(0, 0, viewport.width, viewport.height);
      background.addColorStop(0, "#03060b");
      background.addColorStop(0.55, night);
      background.addColorStop(1, "#07131a");
      context.fillStyle = background;
      context.fillRect(0, 0, viewport.width, viewport.height);

      context.save();
      for (let index = 0; index < 150; index += 1) {
        const parallaxX = activeCamera.centerX / 16_000_000;
        const parallaxY = activeCamera.centerY / 16_000_000;
        const rawX = (deterministicUnit(index, 0.17) * viewport.width) - parallaxX;
        const rawY = (deterministicUnit(index, 0.73) * viewport.height) + parallaxY;
        const x = ((rawX % viewport.width) + viewport.width) % viewport.width;
        const y = ((rawY % viewport.height) + viewport.height) % viewport.height;
        const radius = deterministicUnit(index, 1.91) > 0.92 ? 1.15 : 0.55;
        context.globalAlpha = 0.18 + (deterministicUnit(index, 2.63) * 0.56);
        context.fillStyle = paper;
        context.fillRect(x, y, radius, radius);
      }
      context.restore();

      const earthScreen = worldToScreen({ x: 0, y: 0 }, activeCamera, viewport);
      const moonScreen = worldToScreen(displayState.moon, activeCamera, viewport);
      const orionScreen = worldToScreen(displayState.spacecraft, activeCamera, viewport);
      const earthRadiusPixels = MISSION_CONSTANTS.earthRadiusM / activeCamera.metersPerPixel;
      const moonRadiusPixels = MISSION_CONSTANTS.moonRadiusM / activeCamera.metersPerPixel;

      const orbitRadiusPixels = MISSION_CONSTANTS.earthMoonDistanceM / activeCamera.metersPerPixel;
      if (orbitRadiusPixels < viewport.width * 4) {
        context.save();
        context.strokeStyle = `${paper}18`;
        context.setLineDash([3, 9]);
        context.beginPath();
        context.arc(earthScreen.x, earthScreen.y, orbitRadiusPixels, 0, Math.PI * 2);
        context.stroke();
        context.restore();
      }

      // The trail is scientific state, not decorative motion. Reduced-motion mode
      // keeps this static evidence while the parent controls whether model time advances.
      if (runtime.trail.length > 1) {
        context.save();
        context.strokeStyle = `${mint}99`;
        context.lineWidth = 1.4;
        context.beginPath();
        runtime.trail.forEach((point, index) => {
          const screen = worldToScreen({ x: point.xM, y: point.yM }, activeCamera, viewport);
          if (index === 0) context.moveTo(screen.x, screen.y);
          else context.lineTo(screen.x, screen.y);
        });
        context.stroke();
        context.restore();
      }

      for (const event of runtime.events) {
        if (![
          "PRM_IGNITION",
          "TLI_IGNITION",
          "LUNAR_FLYBY",
        ].includes(event.id)) continue;
        const eventScreen = worldToScreen({ x: event.xM, y: event.yM }, activeCamera, viewport);
        if (
          eventScreen.x < -20
          || eventScreen.x > viewport.width + 20
          || eventScreen.y < -20
          || eventScreen.y > viewport.height + 20
        ) continue;
        context.save();
        context.strokeStyle = event.id === "LUNAR_FLYBY" ? paper : vermilion;
        context.globalAlpha = 0.65;
        context.beginPath();
        context.arc(eventScreen.x, eventScreen.y, 7, 0, Math.PI * 2);
        context.stroke();
        context.restore();
      }

      drawBody(context, earthScreen, earthRadiusPixels, "#3d84d8", "#071b34", blue);
      drawBody(context, moonScreen, moonRadiusPixels, "#e7e4dd", "#4d535b", paper);

      const accelerations = missionAccelerationTelemetry(displayState);
      const maximumAcceleration = Math.max(
        accelerations.earthMagnitudeMps2,
        accelerations.moonMagnitudeMps2,
        Number.EPSILON,
      );
      drawArrow(
        context,
        orionScreen,
        accelerations.earth,
        24 + (50 * accelerations.earthMagnitudeMps2 / maximumAcceleration),
        blue,
        "EARTH a",
      );
      drawArrow(
        context,
        orionScreen,
        accelerations.moon,
        24 + (50 * accelerations.moonMagnitudeMps2 / maximumAcceleration),
        paper,
        "MOON a",
      );

      const velocity = {
        x: displayState.spacecraft.vx,
        y: displayState.spacecraft.vy,
      };
      drawArrow(context, orionScreen, velocity, 66, mint, "VELOCITY");

      if (runtime.phase === "TLI_BURN" || runtime.phase === "PRM_BURN") {
        const speed = Math.hypot(velocity.x, velocity.y);
        if (speed > 0) {
          const backwards = { x: -velocity.x / speed, y: -velocity.y / speed };
          drawArrow(context, orionScreen, backwards, 34, vermilion, "THRUST");
        }
      }

      context.save();
      context.fillStyle = mint;
      context.strokeStyle = paper;
      context.lineWidth = 1.3;
      context.beginPath();
      context.arc(orionScreen.x, orionScreen.y, 5.5, 0, Math.PI * 2);
      context.fill();
      context.beginPath();
      context.arc(orionScreen.x, orionScreen.y, 13, 0, Math.PI * 2);
      context.stroke();
      context.restore();

      drawOffscreenPointer(context, earthScreen, viewport, "EARTH", blue);
      drawOffscreenPointer(context, moonScreen, viewport, "MOON", paper);
      drawOffscreenPointer(context, orionScreen, viewport, "ORION", mint);
    };

    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [camera, reducedMotion, runtime]);

  const activeCamera = (): Readonly<{
    camera: MissionCameraState;
    viewport: MissionViewport;
  }> | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const viewport = viewportFor(canvas);
    return {
      camera: followMissionCamera(
        cameraRef.current,
        interpolateGuidedMissionState(runtime),
        viewport,
      ),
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
      const canvas = canvasRef.current;
      if (!canvas) return;
      const bounds = canvas.getBoundingClientRect();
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

  const onKeyDown = (event: ReactKeyboardEvent<HTMLCanvasElement>) => {
    const active = activeCamera();
    if (!active) return;
    const pan = 42;
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      updateCamera(panMissionCamera(active.camera, pan, 0));
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      updateCamera(panMissionCamera(active.camera, -pan, 0));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      updateCamera(panMissionCamera(active.camera, 0, pan));
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      updateCamera(panMissionCamera(active.camera, 0, -pan));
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
    } else if (event.key === "0") {
      event.preventDefault();
      updateCamera({ ...active.camera, target: "fit" });
    }
  };

  return (
    <canvas
      ref={canvasRef}
      className={styles.canvas}
      role="img"
      tabIndex={0}
      aria-label="Live interactive Earth–Moon mission world. Drag to pan, wheel or pinch to zoom, and use arrow or plus and minus keys for camera control."
      aria-describedby="mission-semantic-state"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={releasePointer}
      onPointerCancel={releasePointer}
      onWheel={onWheel}
      onKeyDown={onKeyDown}
    />
  );
}
