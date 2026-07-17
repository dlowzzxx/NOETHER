"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import styles from "./workbench.module.css";

interface OrbitState { x: number; y: number; vx: number; vy: number }
const INITIAL: OrbitState = { x: 1, y: 0, vx: 0, vy: 0.92 };
const DT = 0.0125;

function stepOrbit(state: OrbitState, dt = DT): OrbitState {
  const r0 = Math.max(0.08, Math.hypot(state.x, state.y));
  const ax0 = -state.x / (r0 ** 3);
  const ay0 = -state.y / (r0 ** 3);
  const x = state.x + state.vx * dt + 0.5 * ax0 * dt * dt;
  const y = state.y + state.vy * dt + 0.5 * ay0 * dt * dt;
  const r1 = Math.max(0.08, Math.hypot(x, y));
  const ax1 = -x / (r1 ** 3);
  const ay1 = -y / (r1 ** 3);
  return { x, y, vx: state.vx + 0.5 * (ax0 + ax1) * dt, vy: state.vy + 0.5 * (ay0 + ay1) * dt };
}

function previewOrbit(initial: OrbitState): OrbitState[] {
  const samples: OrbitState[] = [];
  let state = initial;
  for (let index = 0; index < 900; index += 1) {
    if (index % 5 === 0) samples.push(state);
    state = stepOrbit(state, 0.01);
    const radius = Math.hypot(state.x, state.y);
    if (radius < 0.12 || radius > 4.5) break;
  }
  return samples;
}

export function LivingOrbit({
  compact = false,
  onInteract,
}: {
  readonly compact?: boolean;
  readonly onInteract?: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef<OrbitState>({ ...INITIAL });
  const trailRef = useRef<OrbitState[]>([{ ...INITIAL }]);
  const runningRef = useRef(true);
  const dragRef = useRef(false);
  const wallRef = useRef(0);
  const [running, setRunning] = useState(true);
  const [speed, setSpeed] = useState(Math.hypot(INITIAL.vx, INITIAL.vy));
  const [semanticVelocity, setSemanticVelocity] = useState({ vx: INITIAL.vx, vy: INITIAL.vy });
  const [touched, setTouched] = useState(false);

  const updateRunning = useCallback((value: boolean) => {
    runningRef.current = value;
    setRunning(value);
    wallRef.current = performance.now();
  }, []);

  const reset = useCallback(() => {
    stateRef.current = { ...INITIAL };
    trailRef.current = [{ ...INITIAL }];
    setSpeed(Math.hypot(INITIAL.vx, INITIAL.vy));
    setSemanticVelocity({ vx: INITIAL.vx, vy: INITIAL.vy });
    updateRunning(true);
  }, [updateRunning]);

  const stepOnce = useCallback(() => {
    stateRef.current = stepOrbit(stateRef.current);
    trailRef.current = [...trailRef.current.slice(-500), stateRef.current];
    setSpeed(Math.hypot(stateRef.current.vx, stateRef.current.vy));
    setSemanticVelocity({ vx: stateRef.current.vx, vy: stateRef.current.vy });
  }, []);

  const commitVelocity = useCallback((vx: number, vy: number) => {
    const boundedVx = Math.max(-2.2, Math.min(2.2, vx));
    const boundedVy = Math.max(-2.2, Math.min(2.2, vy));
    stateRef.current = { ...stateRef.current, vx: boundedVx, vy: boundedVy };
    trailRef.current = [stateRef.current];
    setSpeed(Math.hypot(boundedVx, boundedVy));
    setSemanticVelocity({ vx: boundedVx, vy: boundedVy });
    setTouched(true);
    onInteract?.();
    updateRunning(false);
  }, [onInteract, updateRunning]);

  const nudgeVelocity = useCallback((dx: number, dy: number) => {
    const current = stateRef.current;
    commitVelocity(current.vx + dx, current.vy + dy);
  }, [commitVelocity]);

  const handleDirectionKey = (event: KeyboardEvent<HTMLElement>) => {
    if (event.target !== event.currentTarget) return;
    const delta = event.shiftKey ? 0.2 : 0.06;
    const direction = {
      ArrowUp: [0, -delta], ArrowRight: [delta, 0], ArrowDown: [0, delta], ArrowLeft: [-delta, 0],
    }[event.key] as readonly [number, number] | undefined;
    if (!direction) return;
    event.preventDefault();
    nudgeVelocity(direction[0], direction[1]);
  };

  useEffect(() => {
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const frame = requestAnimationFrame(() => updateRunning(false));
    return () => cancelAnimationFrame(frame);
  }, [updateRunning]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    let width = 1;
    let height = 1;
    let accumulator = 0;
    let frame = 0;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();

    const drawPath = (states: readonly OrbitState[], scale: number, color: string, alpha: number) => {
      if (states.length < 2) return;
      context.beginPath();
      states.forEach((state, index) => {
        const px = width / 2 + state.x * scale;
        const py = height / 2 + state.y * scale;
        if (index === 0) context.moveTo(px, py); else context.lineTo(px, py);
      });
      context.globalAlpha = alpha;
      context.strokeStyle = color;
      context.lineWidth = 1.5;
      context.stroke();
      context.globalAlpha = 1;
    };

    const render = (now: number) => {
      const elapsed = Math.min(50, wallRef.current ? now - wallRef.current : 0);
      wallRef.current = now;
      if (runningRef.current && !document.hidden && !dragRef.current) {
        accumulator += elapsed * 0.00045;
        let steps = 0;
        while (accumulator >= DT && steps < 12) {
          stateRef.current = stepOrbit(stateRef.current);
          accumulator -= DT;
          steps += 1;
          trailRef.current = [...trailRef.current.slice(-600), stateRef.current];
        }
      }
      const scale = Math.min(width, height) * (compact ? 0.29 : 0.255);
      const state = stateRef.current;
      const px = width / 2 + state.x * scale;
      const py = height / 2 + state.y * scale;
      context.clearRect(0, 0, width, height);
      context.strokeStyle = "rgba(121, 145, 158, .22)";
      context.lineWidth = 1;
      context.beginPath(); context.arc(width / 2, height / 2, scale, 0, Math.PI * 2); context.stroke();
      drawPath(previewOrbit(state), scale, "#62d5ff", 0.22);
      drawPath(trailRef.current, scale, "#d7f542", 0.72);
      context.fillStyle = "#f0c96a";
      context.beginPath(); context.arc(width / 2, height / 2, compact ? 10 : 15, 0, Math.PI * 2); context.fill();
      context.strokeStyle = "rgba(240, 201, 106, .25)";
      context.beginPath(); context.arc(width / 2, height / 2, compact ? 18 : 29, 0, Math.PI * 2); context.stroke();
      context.fillStyle = "#f2eee4";
      context.beginPath(); context.arc(px, py, compact ? 5 : 7, 0, Math.PI * 2); context.fill();
      const arrowScale = compact ? 42 : 68;
      const endX = px + state.vx * arrowScale;
      const endY = py + state.vy * arrowScale;
      context.strokeStyle = "#62d5ff"; context.fillStyle = "#62d5ff"; context.lineWidth = compact ? 2 : 3;
      context.beginPath(); context.moveTo(px, py); context.lineTo(endX, endY); context.stroke();
      context.beginPath(); context.arc(endX, endY, compact ? 5 : 8, 0, Math.PI * 2); context.fill();
      frame = requestAnimationFrame(render);
    };
    frame = requestAnimationFrame(render);
    const onVisibility = () => { wallRef.current = performance.now(); };
    document.addEventListener("visibilitychange", onVisibility);
    return () => { cancelAnimationFrame(frame); document.removeEventListener("visibilitychange", onVisibility); observer.disconnect(); };
  }, [compact]);

  const setVelocityFromPointer = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width, rect.height) * (compact ? 0.29 : 0.255);
    const state = stateRef.current;
    const px = rect.left + rect.width / 2 + state.x * scale;
    const py = rect.top + rect.height / 2 + state.y * scale;
    const arrowScale = compact ? 42 : 68;
    const vx = Math.max(-2.2, Math.min(2.2, (clientX - px) / arrowScale));
    const vy = Math.max(-2.2, Math.min(2.2, (clientY - py) / arrowScale));
    commitVelocity(vx, vy);
  };

  return (
    <section className={styles.orbitStage} data-compact={compact} tabIndex={0} onKeyDown={handleDirectionKey}
      aria-label="Living orbit scratch world. Use the arrow keys to nudge velocity." aria-describedby="living-orbit-state">
      <canvas ref={canvasRef} className={styles.orbitCanvas} aria-hidden="true"
        onPointerDown={(event) => { dragRef.current = true; event.currentTarget.setPointerCapture(event.pointerId); updateRunning(false); setVelocityFromPointer(event.clientX, event.clientY); }}
        onPointerMove={(event) => { if (dragRef.current) setVelocityFromPointer(event.clientX, event.clientY); }}
        onPointerUp={(event) => { dragRef.current = false; event.currentTarget.releasePointerCapture(event.pointerId); }} />
      {!compact && <div className={styles.orbitHint}><span>DRAG THE CYAN ARROW</span><b>{speed.toFixed(2)} × circular scale</b></div>}
      <div className={styles.orbitControls}>
        <button type="button" onClick={() => updateRunning(!running)}>{running ? "Pause" : "Play"}</button>
        <button type="button" onClick={() => { updateRunning(false); stepOnce(); }}>Step</button>
        <button type="button" onClick={reset}>Reset</button>
        <div className={styles.orbitDirectionControls} role="group" aria-label="Velocity direction controls">
          <button type="button" aria-label="Nudge velocity left" onClick={() => nudgeVelocity(-0.06, 0)}>←</button>
          <button type="button" aria-label="Nudge velocity up" onClick={() => nudgeVelocity(0, -0.06)}>↑</button>
          <button type="button" aria-label="Nudge velocity down" onClick={() => nudgeVelocity(0, 0.06)}>↓</button>
          <button type="button" aria-label="Nudge velocity right" onClick={() => nudgeVelocity(0.06, 0)}>→</button>
        </div>
        <label>Speed<input type="range" min="0.35" max="1.55" step="0.01" value={Math.min(1.55, speed)}
          aria-valuetext={`${speed.toFixed(2)} times circular scale`} onChange={(event) => {
          const nextSpeed = Number(event.target.value);
          const current = stateRef.current;
          const magnitude = Math.max(0.001, Math.hypot(current.vx, current.vy));
          commitVelocity((current.vx / magnitude) * nextSpeed, (current.vy / magnitude) * nextSpeed);
        }} /></label>
      </div>
      <p id="living-orbit-state" className="sr-only" aria-live="polite">Orbit speed is {speed.toFixed(2)} times circular scale. Velocity x is {semanticVelocity.vx.toFixed(2)} and velocity y is {semanticVelocity.vy.toFixed(2)}. The simulation is {running ? "playing" : "paused"}.</p>
      {touched && !compact && <p className={styles.orbitQuestion}>You changed the speed. The path changed. What do you want to ask?</p>}
    </section>
  );
}
