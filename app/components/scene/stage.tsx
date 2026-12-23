"use client";

// The window onto a world. It owns the camera: each world says what to look at, and the visitor can
// turn, tilt and zoom from there with a mouse, fingers or the keyboard.

import { useEffect, useRef, useState } from "react";
import { startVisibilitySafeLoop } from "@/lib/qa/visibility-safe-loop";
import { Scene, lookFrom, type Camera } from "@/lib/scene/scene";
import { add, clamp, normalize, scale, smooth, sub, type Vec3 } from "@/lib/scene/vector";

export interface Shot {
  readonly target: Vec3;
  readonly distance: number;
  /** Angle round the target, and height above it, in radians. */
  readonly yaw?: number;
  readonly pitch?: number;
  readonly roll?: number;
  readonly focal?: number;
}
export interface Ray { readonly from: Vec3; readonly way: Vec3 }
export interface Frame {
  readonly scene: Scene;
  /** Seconds this world has been running. It stops while paused. */
  readonly time: number;
  readonly delta: number;
  readonly compact: boolean;
  /** Writes a small name just below and right of a point, or above it. */
  label(text: string, at: Vec3, color?: string, above?: boolean): void;
}
/** Return a function to take over the drag, for example to move a launch point. */
export type Grab = (scene: Scene, x: number, y: number) => ((ray: Ray) => void) | null;

interface Props {
  readonly label: string;
  /** Where to look at a given time. */
  readonly shot: (time: number) => Shot;
  /** When this changes, the camera glides to the new view. */
  readonly shotKey: string;
  readonly draw: (frame: Frame) => void;
  readonly paused?: boolean;
  readonly still?: boolean;
  readonly zoom?: readonly [closest: number, farthest: number];
  readonly grab?: Grab;
  /** Called when a dragged thing is let go. */
  readonly onDrop?: () => void;
  readonly quality?: number;
  readonly onSlow?: () => void;
  readonly onFail?: () => void;
}

const TURN = .0055;

export function SceneStage(props: Props) {
  const host = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const names = useRef<HTMLDivElement>(null);
  const live = useRef(props);
  const wake = useRef(40);
  const [failed, setFailed] = useState(false);

  useEffect(() => { live.current = props; wake.current = 40; });

  useEffect(() => {
    const box = host.current, canvas = canvasRef.current, layer = names.current;
    if (!box || !canvas || !layer) return;
    let scene: Scene;
    try { scene = new Scene(canvas); } catch { queueMicrotask(() => { setFailed(true); live.current.onFail?.(); }); return; }

    const user = { yaw: 0, pitch: 0, zoom: 1, spinYaw: 0, spinPitch: 0 };
    let time = 0, last = performance.now(), slow = 0, opened = 0;
    let key = live.current.shotKey, change = 1, from: Required<Shot> | null = null, now: Required<Shot> | null = null;
    let size = { width: 1, height: 1, shift: [0, 0] as readonly [number, number], fit: 1 };
    const tags: HTMLSpanElement[] = [], widths = new WeakMap<HTMLSpanElement, number>();

    const measure = () => {
      const { width, height, left, right, bottom } = box.getBoundingClientRect();
      const panel = box.closest(".world-body")?.querySelector(".panel")?.getBoundingClientRect();
      let across = 0, below = 0;
      if (panel && width > 1) {
        if (window.matchMedia("(max-width: 860px)").matches) below = height * .44;
        else if (panel.left < right && panel.left > left && panel.top < bottom) across = right - panel.left;
      }
      const free = Math.min(width - across, (height - below) * 1.15) / Math.max(1, height);
      size = { width: Math.max(1, width), height: Math.max(1, height), shift: [-across / Math.max(1, width), below / Math.max(1, height)], fit: Math.max(1, .94 / Math.max(.2, free)) };
      wake.current = 40;
    };
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    measure();

    const full = (shot: Shot): Required<Shot> => ({ yaw: 0, pitch: .3, roll: 0, focal: 1.7, ...shot, distance: shot.distance * size.fit });
    const aim = (): Camera => {
      const wanted = full(live.current.shot(time));
      if (key !== live.current.shotKey && now) {
        key = live.current.shotKey; from = now; change = 0;
        user.yaw = user.pitch = 0; user.zoom = 1;
        from = { ...now };
      }
      let view = wanted;
      if (change < 1 && from) {
        const t = smooth(change), ratio = Math.log(from.distance / wanted.distance);
        const distance = wanted.distance * Math.exp(ratio * (1 - t));
        // While zooming, keep the point of interest steady on the screen.
        const left = Math.abs(ratio) > .15 ? clamp((distance - wanted.distance) / (from.distance - wanted.distance)) : 1 - t;
        const turn = Math.atan2(Math.sin(from.yaw - wanted.yaw), Math.cos(from.yaw - wanted.yaw));
        view = {
          distance, target: add(wanted.target, scale(sub(from.target, wanted.target), left)), yaw: wanted.yaw + turn * (1 - t),
          pitch: wanted.pitch + (from.pitch - wanted.pitch) * (1 - t), roll: wanted.roll + (from.roll - wanted.roll) * (1 - t), focal: wanted.focal + (from.focal - wanted.focal) * (1 - t),
        };
      }
      const pitch = clamp(view.pitch + user.pitch, -1.5, 1.5), yaw = view.yaw + user.yaw, distance = view.distance * user.zoom;
      now = { ...view, yaw, pitch, distance };
      const way: Vec3 = [Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)];
      return lookFrom(add(view.target, scale(way, distance)), view.target, view.focal, size.shift, view.roll);
    };

    const paint = (at: number) => {
      const elapsed = Math.max(0, at - last), { paused, still, quality = 1, draw } = live.current;
      last = at;
      const frozen = paused || still;
      const delta = frozen ? 0 : Math.min(.05, elapsed / 1000);
      if (Math.abs(user.spinYaw) + Math.abs(user.spinPitch) > 1e-5 && !held.size) {
        user.yaw += user.spinYaw; user.pitch += user.spinPitch;
        user.spinYaw *= .93; user.spinPitch *= .93; wake.current = Math.max(wake.current, 3);
      }
      if (change < 1) { change = still ? 1 : Math.min(1, change + Math.min(50, elapsed) / 1700); wake.current = 40; }
      if (frozen && (wake.current -= 1) < 0) return;
      time += delta;
      opened = Math.min(1, opened + Math.min(50, elapsed) / 700);
      const ratio = Math.min(quality > 1 ? 2 : 1.5, window.devicePixelRatio || 1) * Math.min(1, quality) * (scene.software ? .5 : 1);
      const limit = Math.min(1, 2560 / (size.width * ratio));
      let used = 0;
      scene.clock = time;
      scene.exposure = still ? 1 : opened * opened * (3 - 2 * opened);
      scene.begin(size.width, size.height, ratio * limit, aim());
      draw({
        scene, time, delta, compact: size.width < 720,
        label(text, point, color, above) {
          const place = scene.place(point);
          let tag = tags[used];
          if (!tag) { tag = document.createElement("span"); layer.append(tag); tags.push(tag); }
          used += 1;
          const seen = place && place[0] > -60 && place[0] < size.width + 60 && place[1] > 0 && place[1] < size.height;
          tag.hidden = !seen;
          if (!seen) return;
          if (tag.textContent !== text) { tag.textContent = text; widths.delete(tag); }
          let wide = widths.get(tag);
          if (wide === undefined) { wide = tag.offsetWidth; if (wide) widths.set(tag, wide); }
          tag.style.color = color ?? "";
          tag.style.transform = `translate(${Math.max(-6, Math.min(place[0], size.width - wide - 8)).toFixed(1)}px, ${(place[1] - (above ? 42 : 0)).toFixed(1)}px)`;
        },
      });
      scene.end();
      for (let index = used; index < tags.length; index += 1) tags[index]!.hidden = true;
      canvas.dataset.frames = String(Number(canvas.dataset.frames ?? 0) + 1);
      slow = elapsed > 45 && elapsed < 1000 && !document.hidden ? slow + 1 : Math.max(0, slow - 2);
      if (slow > 45) { slow = -600; live.current.onSlow?.(); }
    };

    const held = new Map<number, { x: number; y: number }>();
    let taken: ((ray: Ray) => void) | null = null, spread = 0;
    const local = (event: PointerEvent) => { const bounds = canvas.getBoundingClientRect(); return { x: event.clientX - bounds.left, y: event.clientY - bounds.top }; };
    const ray = (x: number, y: number): Ray => {
      const { eye, right, up, ahead, focal, shift } = scene.camera, sx = x / size.width * 2 - 1, sy = 1 - y / size.height * 2;
      return { from: eye, way: normalize(add(add(scale(ahead, focal), scale(right, (sx - shift[0]) * size.width / size.height)), scale(up, sy - shift[1]))) };
    };
    const zoomBy = (factor: number) => { const [closest, farthest] = live.current.zoom ?? [.3, 4]; user.zoom = clamp(user.zoom * factor, closest, farthest); wake.current = 40; };
    const down = (event: PointerEvent) => {
      const point = local(event);
      canvas.setPointerCapture(event.pointerId);
      held.set(event.pointerId, point);
      user.spinYaw = user.spinPitch = 0;
      if (held.size === 1) taken = live.current.grab?.(scene, point.x, point.y) ?? null;
      else { taken = null; const [a, b] = [...held.values()]; spread = Math.hypot(a!.x - b!.x, a!.y - b!.y); }
      canvas.dataset.held = taken ? "thing" : "view";
    };
    const move = (event: PointerEvent) => {
      const before = held.get(event.pointerId), point = local(event);
      if (!before) { canvas.dataset.over = live.current.grab?.(scene, point.x, point.y) ? "thing" : ""; return; }
      held.set(event.pointerId, point);
      wake.current = 40;
      if (taken) { taken(ray(point.x, point.y)); return; }
      const share = 1 / held.size, dx = (point.x - before.x) * TURN * share, dy = (point.y - before.y) * TURN * share;
      user.yaw -= dx; user.pitch += dy;
      user.spinYaw = -dx * .8; user.spinPitch = dy * .8;
      if (held.size === 2) {
        const [a, b] = [...held.values()], next = Math.hypot(a!.x - b!.x, a!.y - b!.y);
        if (spread > 10 && next > 10) zoomBy(spread / next);
        spread = next;
      }
    };
    const up = (event: PointerEvent) => { held.delete(event.pointerId); if (!held.size) { if (taken) live.current.onDrop?.(); taken = null; canvas.dataset.held = ""; } };
    const wheel = (event: WheelEvent) => { event.preventDefault(); zoomBy(Math.exp(clamp(event.deltaY, -120, 120) * .0016)); };
    const press = (event: KeyboardEvent) => {
      const step = .12, moves: Record<string, () => void> = {
        ArrowLeft: () => { user.yaw += step; }, ArrowRight: () => { user.yaw -= step; }, ArrowUp: () => { user.pitch += step; }, ArrowDown: () => { user.pitch -= step; },
        "+": () => zoomBy(.85), "=": () => zoomBy(.85), "-": () => zoomBy(1.18), Home: reset,
      };
      const action = moves[event.key];
      if (!action || event.ctrlKey || event.metaKey) return;
      event.preventDefault(); action(); wake.current = 40;
    };
    const reset = () => { if (now) { from = { ...now }; change = 0; } user.yaw = user.pitch = user.spinYaw = user.spinPitch = 0; user.zoom = 1; wake.current = 40; };
    const events = [["pointerdown", down], ["pointermove", move], ["pointerup", up], ["pointercancel", up], ["keydown", press], ["dblclick", reset]] as const;
    events.forEach(([name, handler]) => canvas.addEventListener(name, handler as EventListener));
    canvas.addEventListener("wheel", wheel, { passive: false });
    const stop = startVisibilitySafeLoop(paint);
    return () => {
      stop();
      observer.disconnect();
      events.forEach(([name, handler]) => canvas.removeEventListener(name, handler as EventListener));
      canvas.removeEventListener("wheel", wheel);
      tags.forEach((tag) => tag.remove());
      scene.dispose();
    };
  }, []);

  return <div className="stage-fill" ref={host}>
    <canvas ref={canvasRef} className="stage-canvas" tabIndex={0} role="img" aria-label={`${props.label} Drag to look around. Scroll or pinch to zoom.`} />
    <div className="stage-names" ref={names} aria-hidden="true" />
    {failed && <p className="stage-note" role="status">This picture needs WebGL 2, which this browser doesn’t have. Everything else on the page still works.</p>}
  </div>;
}

/** Follows the visitor's wish for less motion. */
export function useStill(): boolean {
  const [still, setStill] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setStill(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  return still;
}
