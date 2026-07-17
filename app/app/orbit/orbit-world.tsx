"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type WheelEvent as ReactWheelEvent,
} from "react";
import {
  screenToWorld,
  stateFromVelocityHandle,
  velocityHandleTip,
  worldToScreen,
  type OrbitOverlays,
  type OrbitState,
  type OrbitTrace,
  type OrbitViewport,
  type Point2,
} from "@/lib/orbit";
import { drawStateGlow, drawTrailWithDepth, drawVectorArrow } from "@/lib/design/canvas-kit";
import { DESIGN_COLORS, withAlpha } from "@/lib/design/tokens";
import styles from "./orbit.module.css";

type FollowTarget = "fit" | "craft" | "free";
type DragMode = "position" | "velocity" | "pan" | "draw" | "pinch" | null;

interface CameraState {
  readonly center: Point2;
  readonly zoom: number;
  readonly follow: FollowTarget;
}

type OrbitWorldProps = Readonly<{
  reference: OrbitTrace;
  prior: OrbitTrace | null;
  supportTrace: OrbitTrace;
  initialState: OrbitState;
  earthRadius: number;
  index: number;
  overlays: OrbitOverlays;
  editable: boolean;
  drawing: boolean;
  learnerArc: readonly Point2[];
  instrumentsVisible: boolean;
  onInitialStateChange: (state: OrbitState) => void;
  onLearnerArcChange: (points: readonly Point2[]) => void;
}>;

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.min(maximum, Math.max(minimum, value));
}

function distance(left: Point2, right: Point2): number {
  return Math.hypot(left.x - right.x, left.y - right.y);
}

function traceExtent(traces: readonly (OrbitTrace | null)[], earthRadius: number): number {
  let extent = Math.max(earthRadius * 1.2, 0.6);
  for (const trace of traces) {
    if (!trace) continue;
    for (const point of trace.samples) extent = Math.max(extent, Math.hypot(point.state.x, point.state.y));
  }
  return extent;
}

function canvasPoint(canvas: HTMLCanvasElement, clientX: number, clientY: number): Point2 {
  const bounds = canvas.getBoundingClientRect();
  return { x: clientX - bounds.left, y: clientY - bounds.top };
}

export function OrbitWorld({
  reference,
  prior,
  supportTrace,
  initialState,
  earthRadius,
  index,
  overlays,
  editable,
  drawing,
  learnerArc,
  instrumentsVisible,
  onInitialStateChange,
  onLearnerArcChange,
}: OrbitWorldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [camera, setCamera] = useState<CameraState>({ center: { x: 0, y: 0 }, zoom: 1, follow: "fit" });
  const viewportRef = useRef<OrbitViewport | null>(null);
  const activePointers = useRef(new Map<number, Point2>());
  const dragMode = useRef<DragMode>(null);
  const lastPointer = useRef<Point2 | null>(null);
  const pinchStart = useRef<{ distance: number; zoom: number } | null>(null);
  const extent = useMemo(
    () => traceExtent([reference, prior, supportTrace], earthRadius),
    [earthRadius, prior, reference, supportTrace],
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const draw = () => {
      const bounds = canvas.getBoundingClientRect();
      if (bounds.width <= 0 || bounds.height <= 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const pixelWidth = Math.max(1, Math.round(bounds.width * dpr));
      const pixelHeight = Math.max(1, Math.round(bounds.height * dpr));
      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
      }
      const context = canvas.getContext("2d");
      if (!context) return;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      const width = bounds.width;
      const height = bounds.height;
      const currentReference = reference.samples[Math.min(index, reference.samples.length - 1)];
      const followCenter = camera.follow === "craft" && currentReference
        ? { x: currentReference.state.x, y: currentReference.state.y }
        : camera.center;
      const viewport: OrbitViewport = {
        width,
        height,
        center: followCenter,
        scale: Math.min(width, height) * 0.41 / extent * camera.zoom,
      };
      viewportRef.current = viewport;

      context.clearRect(0, 0, width, height);
      context.fillStyle = DESIGN_COLORS.nightDeep;
      context.fillRect(0, 0, width, height);

      context.fillStyle = withAlpha(DESIGN_COLORS.paper, .16);
      for (let star = 0; star < 70; star += 1) {
        const x = (star * 97 + 31) % Math.max(1, Math.floor(width));
        const y = (star * 53 + 17) % Math.max(1, Math.floor(height));
        context.fillRect(x, y, star % 5 === 0 ? 1.5 : 1, star % 5 === 0 ? 1.5 : 1);
      }

      const origin = worldToScreen({ x: 0, y: 0 }, viewport);
      if (overlays.domain) {
        context.strokeStyle = withAlpha(DESIGN_COLORS.engine, .14);
        context.lineWidth = 1;
        for (const multiplier of [1.5, 2, 3]) {
          context.beginPath();
          context.arc(origin.x, origin.y, earthRadius * viewport.scale * multiplier, 0, Math.PI * 2);
          context.stroke();
        }
      }
      const earthGradient = context.createRadialGradient(
        origin.x - earthRadius * viewport.scale * 0.28,
        origin.y - earthRadius * viewport.scale * 0.3,
        earthRadius * viewport.scale * 0.06,
        origin.x,
        origin.y,
        earthRadius * viewport.scale,
      );
      earthGradient.addColorStop(0, "#9de4ee");
      earthGradient.addColorStop(0.46, "#246c83");
      earthGradient.addColorStop(1, "#071a27");
      context.fillStyle = earthGradient;
      context.beginPath();
      context.arc(origin.x, origin.y, Math.max(3, earthRadius * viewport.scale), 0, Math.PI * 2);
      context.fill();
      context.strokeStyle = "rgba(183, 238, 247, 0.58)";
      context.lineWidth = 1;
      context.stroke();

      const drawTrace = (
        trace: OrbitTrace,
        color: string,
        visibleIndex: number,
        dash: readonly number[] = [],
        alpha = 1,
        lineWidth = 2,
      ) => {
        const last = Math.min(visibleIndex, trace.samples.length - 1);
        if (last < 1) return;
        const points = trace.samples.slice(0, last + 1).map((sample) => worldToScreen(sample.state, viewport));
        drawTrailWithDepth(context, points, color, {
          startAlpha: Math.min(alpha, alpha * .12),
          endAlpha: alpha,
          startWidth: Math.max(.4, lineWidth * .35),
          endWidth: lineWidth,
          dash,
        });
      };

      if (instrumentsVisible && overlays.trainingSupport) {
        drawTrace(supportTrace, DESIGN_COLORS.gpt, supportTrace.samples.length - 1, [5, 7], .42, 1.2);
      }
      if (instrumentsVisible) drawTrace(reference, DESIGN_COLORS.engine, reference.samples.length - 1, [], .16, 1);
      drawTrace(reference, DESIGN_COLORS.engine, index, [], .95, 2.6);
      if (instrumentsVisible && prior) {
        drawTrace(prior, DESIGN_COLORS.gpt, prior.samples.length - 1, [6, 6], .12, 1);
        drawTrace(prior, DESIGN_COLORS.gpt, index, [7, 5], .95, 2.2);
      }

      if (overlays.errorVectors && prior) {
        context.strokeStyle = withAlpha(DESIGN_COLORS.vermilion, .78);
        context.lineWidth = 1;
        const finalIndex = Math.min(index, reference.samples.length - 1, prior.samples.length - 1);
        for (let sampleIndex = 0; sampleIndex <= finalIndex; sampleIndex += 30) {
          const from = worldToScreen(reference.samples[sampleIndex].state, viewport);
          const to = worldToScreen(prior.samples[sampleIndex].state, viewport);
          context.beginPath();
          context.moveTo(from.x, from.y);
          context.lineTo(to.x, to.y);
          context.stroke();
        }
      }

      if (overlays.collocationPolicy) {
        context.fillStyle = withAlpha(DESIGN_COLORS.gpt, .72);
        const policyIndices = [0, 3, 7, 12, 20, 33, 90, 180, 270, 360, 450, 540, 630, 688, 700, 708, 714, 718, 720];
        for (const policyIndex of policyIndices) {
          const point = supportTrace.samples[Math.min(policyIndex, supportTrace.samples.length - 1)];
          if (!point) continue;
          const screen = worldToScreen(point.state, viewport);
          context.beginPath();
          context.arc(screen.x, screen.y, 2.4, 0, Math.PI * 2);
          context.fill();
        }
      }

      if (overlays.learnerArc && learnerArc.length > 1) {
        context.strokeStyle = withAlpha(DESIGN_COLORS.learner, .88);
        context.lineWidth = 2;
        context.setLineDash([3, 5]);
        context.beginPath();
        learnerArc.forEach((point, arcIndex) => {
          const screen = worldToScreen(point, viewport);
          if (arcIndex === 0) context.moveTo(screen.x, screen.y);
          else context.lineTo(screen.x, screen.y);
        });
        context.stroke();
        context.setLineDash([]);
      }

      const currentReferencePoint = reference.samples[Math.min(index, reference.samples.length - 1)];
      if (currentReferencePoint) {
        const point = worldToScreen(currentReferencePoint.state, viewport);
        drawStateGlow(context, point, 7, DESIGN_COLORS.engine, .9);
        context.fillStyle = DESIGN_COLORS.engine;
        context.beginPath();
        context.arc(point.x, point.y, 5, 0, Math.PI * 2);
        context.fill();
      }
      const currentPriorPoint = prior?.samples[Math.min(index, prior.samples.length - 1)];
      if (currentPriorPoint) {
        const point = worldToScreen(currentPriorPoint.state, viewport);
        drawStateGlow(context, point, 6, DESIGN_COLORS.gpt, .6);
        context.fillStyle = DESIGN_COLORS.gpt;
        context.fillRect(point.x - 4, point.y - 4, 8, 8);
      }

      const launch = worldToScreen(initialState, viewport);
      const velocityTip = worldToScreen(velocityHandleTip(initialState), viewport);
      const learnerColor = editable ? DESIGN_COLORS.learner : withAlpha(DESIGN_COLORS.learner, .58);
      drawVectorArrow(context, launch, velocityTip, learnerColor, { width: 2.4, head: 10 });
      context.fillStyle = learnerColor;
      context.beginPath();
      context.arc(launch.x, launch.y, editable ? 7 : 5, 0, Math.PI * 2);
      context.fill();
      context.strokeStyle = DESIGN_COLORS.nightDeep;
      context.lineWidth = 2;
      context.stroke();

    };

    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [camera, earthRadius, editable, extent, index, initialState, instrumentsVisible, learnerArc, overlays, prior, reference, supportTrace]);

  const beginPointer = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const canvas = event.currentTarget;
    const point = canvasPoint(canvas, event.clientX, event.clientY);
    activePointers.current.set(event.pointerId, point);
    canvas.setPointerCapture(event.pointerId);
    if (activePointers.current.size === 2) {
      const points = [...activePointers.current.values()];
      dragMode.current = "pinch";
      pinchStart.current = { distance: distance(points[0], points[1]), zoom: camera.zoom };
      return;
    }
    const viewport = viewportRef.current;
    if (!viewport) return;
    if (drawing) {
      dragMode.current = "draw";
      onLearnerArcChange([screenToWorld(point, viewport)]);
    } else if (editable) {
      const launch = worldToScreen(initialState, viewport);
      const velocity = worldToScreen(velocityHandleTip(initialState), viewport);
      if (distance(point, velocity) <= 24) dragMode.current = "velocity";
      else if (distance(point, launch) <= 24) dragMode.current = "position";
      else dragMode.current = "pan";
    } else {
      dragMode.current = "pan";
    }
    lastPointer.current = point;
  };

  const movePointer = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!activePointers.current.has(event.pointerId)) return;
    const point = canvasPoint(event.currentTarget, event.clientX, event.clientY);
    activePointers.current.set(event.pointerId, point);
    if (activePointers.current.size >= 2 && pinchStart.current) {
      const points = [...activePointers.current.values()];
      const ratio = distance(points[0], points[1]) / Math.max(1, pinchStart.current.distance);
      setCamera((current) => ({ ...current, zoom: clamp(pinchStart.current!.zoom * ratio, 0.45, 8), follow: "free" }));
      return;
    }
    const viewport = viewportRef.current;
    const previous = lastPointer.current;
    if (!viewport || !previous) return;
    if (dragMode.current === "position") {
      const world = screenToWorld(point, viewport);
      onInitialStateChange({ ...initialState, x: clamp(world.x, -2.5, 2.5), y: clamp(world.y, -2.5, 2.5) });
    } else if (dragMode.current === "velocity") {
      const world = screenToWorld(point, viewport);
      const next = stateFromVelocityHandle(initialState, world);
      onInitialStateChange({ ...next, vx: clamp(next.vx, -4.5, 4.5), vy: clamp(next.vy, -4.5, 4.5) });
    } else if (dragMode.current === "draw") {
      const world = screenToWorld(point, viewport);
      onLearnerArcChange([...learnerArc, world].slice(-240));
    } else if (dragMode.current === "pan") {
      setCamera((current) => ({
        center: {
          x: current.center.x - (point.x - previous.x) / viewport.scale,
          y: current.center.y + (point.y - previous.y) / viewport.scale,
        },
        zoom: current.zoom,
        follow: "free",
      }));
    }
    lastPointer.current = point;
  };

  const endPointer = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    activePointers.current.delete(event.pointerId);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    if (activePointers.current.size < 2) pinchStart.current = null;
    if (activePointers.current.size === 0) {
      dragMode.current = null;
      lastPointer.current = null;
    }
  };

  const wheel = (event: ReactWheelEvent<HTMLCanvasElement>) => {
    event.preventDefault();
    const factor = Math.exp(-event.deltaY * 0.0012);
    setCamera((current) => ({ ...current, zoom: clamp(current.zoom * factor, 0.45, 8), follow: "free" }));
  };

  return (
    <div className={styles.worldFrame}>
      <canvas
        ref={canvasRef}
        className={styles.orbitCanvas}
        aria-label="Interactive orbit. Drag the pink launch point or velocity arrow. Drag empty space to pan; use the camera controls to zoom or follow."
        role="application"
        tabIndex={0}
        onPointerDown={beginPointer}
        onPointerMove={movePointer}
        onPointerUp={endPointer}
        onPointerCancel={endPointer}
        onWheel={wheel}
        onKeyDown={(event) => {
          if (event.key === "+" || event.key === "=") setCamera((current) => ({ ...current, zoom: clamp(current.zoom * 1.2, 0.45, 8) }));
          else if (event.key === "-") setCamera((current) => ({ ...current, zoom: clamp(current.zoom / 1.2, 0.45, 8) }));
          else if (event.key.toLowerCase() === "f") setCamera({ center: { x: 0, y: 0 }, zoom: 1, follow: "fit" });
          else if (event.key.toLowerCase() === "o") setCamera((current) => ({ ...current, follow: "craft" }));
          else if (event.key.startsWith("Arrow")) {
            event.preventDefault();
            const amount = 0.08 / camera.zoom;
            setCamera((current) => ({
              ...current,
              follow: "free",
              center: {
                x: current.center.x + (event.key === "ArrowRight" ? amount : event.key === "ArrowLeft" ? -amount : 0),
                y: current.center.y + (event.key === "ArrowUp" ? amount : event.key === "ArrowDown" ? -amount : 0),
              },
            }));
          }
        }}
      />
      {instrumentsVisible && <>
        <div className={styles.orbitLegend} aria-label="Orbit line key">
          <span><i data-lane="reference" aria-hidden="true" />Physics calculation</span>
          <span><i data-lane="prior" aria-hidden="true" />Old AI movie{prior ? "" : " · unavailable for this launch"}</span>
          <span><i data-lane="learner" aria-hidden="true" />Your prediction{drawing ? " · drawing now" : ""}</span>
        </div>
        <div className={styles.cameraDock} aria-label="Camera controls">
          <button type="button" onClick={() => setCamera({ center: { x: 0, y: 0 }, zoom: 1, follow: "fit" })}>Fit</button>
          <button type="button" aria-pressed={camera.follow === "craft"} onClick={() => setCamera((current) => ({ ...current, follow: "craft" }))}>Follow</button>
          <button type="button" aria-label="Zoom out" onClick={() => setCamera((current) => ({ ...current, zoom: clamp(current.zoom / 1.25, 0.45, 8), follow: "free" }))}>−</button>
          <button type="button" aria-label="Zoom in" onClick={() => setCamera((current) => ({ ...current, zoom: clamp(current.zoom * 1.25, 0.45, 8), follow: "free" }))}>+</button>
        </div>
      </>}
    </div>
  );
}
