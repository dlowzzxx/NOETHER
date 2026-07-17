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
      context.fillStyle = "#050a0d";
      context.fillRect(0, 0, width, height);

      context.fillStyle = "rgba(199, 231, 238, 0.16)";
      for (let star = 0; star < 70; star += 1) {
        const x = (star * 97 + 31) % Math.max(1, Math.floor(width));
        const y = (star * 53 + 17) % Math.max(1, Math.floor(height));
        context.fillRect(x, y, star % 5 === 0 ? 1.5 : 1, star % 5 === 0 ? 1.5 : 1);
      }

      const origin = worldToScreen({ x: 0, y: 0 }, viewport);
      if (overlays.domain) {
        context.strokeStyle = "rgba(116, 205, 225, 0.14)";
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
        context.save();
        context.globalAlpha = alpha;
        context.strokeStyle = color;
        context.lineWidth = lineWidth;
        context.setLineDash([...dash]);
        context.beginPath();
        for (let sampleIndex = 0; sampleIndex <= last; sampleIndex += 1) {
          const point = worldToScreen(trace.samples[sampleIndex].state, viewport);
          if (sampleIndex === 0) context.moveTo(point.x, point.y);
          else context.lineTo(point.x, point.y);
        }
        context.stroke();
        context.restore();
      };

      if (instrumentsVisible && overlays.trainingSupport) {
        drawTrace(supportTrace, "#f1b85b", supportTrace.samples.length - 1, [5, 7], 0.42, 1.2);
      }
      if (instrumentsVisible) drawTrace(reference, "#a9eaf1", reference.samples.length - 1, [], 0.16, 1);
      drawTrace(reference, "#a9eaf1", index, [], 0.95, 2.4);
      if (instrumentsVisible && prior) {
        drawTrace(prior, "#f1b85b", prior.samples.length - 1, [6, 6], 0.12, 1);
        drawTrace(prior, "#f1b85b", index, [7, 5], 0.95, 2.2);
      }

      if (overlays.errorVectors && prior) {
        context.strokeStyle = "rgba(255, 110, 112, 0.78)";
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
        context.fillStyle = "rgba(181, 126, 255, 0.72)";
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
        context.strokeStyle = "rgba(255, 114, 202, 0.88)";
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
        context.fillStyle = "#d9fbff";
        context.beginPath();
        context.arc(point.x, point.y, 5, 0, Math.PI * 2);
        context.fill();
      }
      const currentPriorPoint = prior?.samples[Math.min(index, prior.samples.length - 1)];
      if (currentPriorPoint) {
        const point = worldToScreen(currentPriorPoint.state, viewport);
        context.fillStyle = "#f1b85b";
        context.fillRect(point.x - 4, point.y - 4, 8, 8);
      }

      const launch = worldToScreen(initialState, viewport);
      const velocityTip = worldToScreen(velocityHandleTip(initialState), viewport);
      context.strokeStyle = editable ? "#ff79cc" : "rgba(255, 121, 204, 0.55)";
      context.fillStyle = editable ? "#ff79cc" : "rgba(255, 121, 204, 0.7)";
      context.lineWidth = 2.4;
      context.beginPath();
      context.moveTo(launch.x, launch.y);
      context.lineTo(velocityTip.x, velocityTip.y);
      context.stroke();
      const arrowAngle = Math.atan2(velocityTip.y - launch.y, velocityTip.x - launch.x);
      context.beginPath();
      context.moveTo(velocityTip.x, velocityTip.y);
      context.lineTo(velocityTip.x - Math.cos(arrowAngle - 0.55) * 10, velocityTip.y - Math.sin(arrowAngle - 0.55) * 10);
      context.lineTo(velocityTip.x - Math.cos(arrowAngle + 0.55) * 10, velocityTip.y - Math.sin(arrowAngle + 0.55) * 10);
      context.closePath();
      context.fill();
      context.beginPath();
      context.arc(launch.x, launch.y, editable ? 7 : 5, 0, Math.PI * 2);
      context.fill();
      context.strokeStyle = "#050a0d";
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
