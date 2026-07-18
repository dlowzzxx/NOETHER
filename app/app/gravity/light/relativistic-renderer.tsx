"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from "react";
import {
  armCanvasMotionGate,
  recordCanvasMotionFrame,
  resetCanvasMotionGate,
} from "@/lib/qa/canvas-motion-gate";
import {
  GEODESIC_BLOOM_SHADER,
  GEODESIC_RAY_SHADER,
  GEODESIC_VERTEX_SHADER,
} from "./geodesic-shaders";
import styles from "./black-hole.module.css";

export type RelativisticView = "approach" | "decision" | "retreat" | "crossing";
type RenderQuality = "performance" | "high" | "ultra";

type Props = Readonly<{
  view: RelativisticView;
  progress: number;
  paused: boolean;
  reducedMotion: boolean;
  onRenderer: (renderer: "webgl2" | "canvas2d") => void;
}>;

const QUALITY: Readonly<Record<RenderQuality, Readonly<{ label: string; scale: number; steps: number }>>> = {
  performance: { label: "PERFORMANCE", scale: 0.65, steps: 260 },
  high: { label: "HIGH", scale: 1, steps: 420 },
  ultra: { label: "ULTRA", scale: 1.5, steps: 640 },
};

function compileShader(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("Unable to allocate shader.");
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(shader) ?? "Unknown shader compilation error.";
    gl.deleteShader(shader);
    throw new Error(message);
  }
  return shader;
}

function createProgram(gl: WebGL2RenderingContext, fragmentSource: string): WebGLProgram {
  const vertex = compileShader(gl, gl.VERTEX_SHADER, GEODESIC_VERTEX_SHADER);
  const fragment = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
  const program = gl.createProgram();
  if (!program) throw new Error("Unable to allocate WebGL program.");
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const message = gl.getProgramInfoLog(program) ?? "WebGL link failed.";
    gl.deleteProgram(program);
    throw new Error(message);
  }
  return program;
}

function configureTriangle(gl: WebGL2RenderingContext, program: WebGLProgram, buffer: WebGLBuffer): void {
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  const location = gl.getAttribLocation(program, "aPosition");
  gl.enableVertexAttribArray(location);
  gl.vertexAttribPointer(location, 2, gl.FLOAT, false, 0, 0);
}

function drawCanvasFallback(canvas: HTMLCanvasElement, view: RelativisticView, progress: number, time: number): void {
  const context = canvas.getContext("2d");
  if (!context) return;
  const width = canvas.width;
  const height = canvas.height;
  const eased = progress * progress * (3 - 2 * progress);
  const zoom = view === "approach" ? 0.58 + eased * 0.48 : view === "retreat" ? 1.06 - eased * 0.42 : 1.06;
  const centerX = width * 0.58;
  const centerY = height * 0.50;
  const radius = Math.min(width, height) * 0.13 * zoom;
  context.fillStyle = "#010307";
  context.fillRect(0, 0, width, height);
  for (let index = 0; index < 420; index += 1) {
    const x = ((Math.sin(index * 91.17) * 43758.5 % 1) + 1) % 1 * width;
    const y = ((Math.sin(index * 17.73 + 2) * 24634.7 % 1) + 1) % 1 * height;
    const pulse = 0.22 + 0.78 * Math.sin(time * 0.001 + index) ** 2;
    context.fillStyle = `rgba(216,230,255,${pulse})`;
    context.fillRect(x, y, index % 23 === 0 ? 2 : 1, index % 23 === 0 ? 2 : 1);
  }
  const glow = context.createRadialGradient(centerX, centerY, radius * 0.72, centerX, centerY, radius * 3.1);
  glow.addColorStop(0, "#000");
  glow.addColorStop(0.34, "#000");
  glow.addColorStop(0.42, "rgba(255,238,202,.96)");
  glow.addColorStop(0.49, "rgba(255,126,24,.62)");
  glow.addColorStop(0.66, "rgba(80,28,12,.12)");
  glow.addColorStop(1, "rgba(0,0,0,0)");
  context.fillStyle = glow;
  context.fillRect(0, 0, width, height);
  context.save();
  context.translate(centerX, centerY);
  context.scale(1, 0.17);
  context.rotate(-0.03);
  context.strokeStyle = "rgba(255,198,112,.94)";
  context.lineWidth = Math.max(3, radius * 0.19);
  context.beginPath();
  context.ellipse(0, 0, radius * 2.65, radius * 2.65, 0, 0, Math.PI * 2);
  context.stroke();
  context.restore();
  context.fillStyle = "#000";
  context.beginPath();
  context.arc(centerX, centerY, radius, 0, Math.PI * 2);
  context.fill();
  recordCanvasMotionFrame(canvas);
}

function viewDistance(view: RelativisticView, progress: number): number {
  const eased = progress * progress * (3 - 2 * progress);
  if (view === "approach") return 40 - 14 * eased;
  if (view === "retreat") return 26 + 16 * eased;
  if (view === "crossing") return 26 - 17.5 * eased;
  return 26;
}

export function RelativisticRenderer({ view, progress, paused, reducedMotion, onRenderer }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  const ritualRef = useRef<HTMLDivElement>(null);
  const ritualFillRef = useRef<HTMLSpanElement>(null);
  const ritualCountRef = useRef<HTMLSpanElement>(null);
  const orbitRef = useRef({ yaw: 0, pitch: 0 });
  const dragRef = useRef<{ id: number; x: number; y: number } | null>(null);
  const resolvingStartedRef = useRef(0);
  const autoProtectedRef = useRef(false);
  const [renderer, setRenderer] = useState<"webgl2" | "canvas2d">("webgl2");
  const [cameraMoved, setCameraMoved] = useState(false);
  const [quality, setQuality] = useState<RenderQuality>("high");
  const [gridVisible, setGridVisible] = useState(false);
  const propsRef = useRef({ view, progress, paused, reducedMotion, quality, gridVisible });

  useEffect(() => {
    propsRef.current = { view, progress, paused, reducedMotion, quality, gridVisible };
  }, [gridVisible, paused, progress, quality, reducedMotion, view]);
  useEffect(() => { onRenderer(renderer); }, [onRenderer, renderer]);

  const requestFrame = useCallback(() => {
    canvasRef.current?.dispatchEvent(new Event("noether-render-request"));
  }, []);
  const chooseQuality = (next: RenderQuality) => {
    resolvingStartedRef.current = performance.now();
    autoProtectedRef.current = next === "performance";
    setQuality(next);
    requestFrame();
  };
  const cycleQuality = () => chooseQuality(quality === "performance" ? "high" : quality === "high" ? "ultra" : "performance");
  const beginDrag = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (reducedMotion) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
  };
  const moveCamera = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.id !== event.pointerId) return;
    orbitRef.current.yaw += (event.clientX - drag.x) * 0.0024;
    orbitRef.current.pitch = Math.max(-0.21, Math.min(0.28, orbitRef.current.pitch - (event.clientY - drag.y) * 0.0018));
    dragRef.current = { id: drag.id, x: event.clientX, y: event.clientY };
    setCameraMoved(true);
    requestFrame();
  };
  const endDrag = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (dragRef.current?.id === event.pointerId) dragRef.current = null;
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    resetCanvasMotionGate(canvas);
    const disarm = armCanvasMotionGate(canvas);
    let active = true;
    let frame = 0;
    let gl: WebGL2RenderingContext | null = null;
    let rayProgram: WebGLProgram | null = null;
    let bloomProgram: WebGLProgram | null = null;
    let buffer: WebGLBuffer | null = null;
    let sceneTexture: WebGLTexture | null = null;
    let framebuffer: WebGLFramebuffer | null = null;
    let targetWidth = 0;
    let targetHeight = 0;
    let measuredFrames = 0;
    let measuredAt = performance.now();
    let measuredFps = 0;
    const start = performance.now();
    resolvingStartedRef.current = start;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const currentQuality = QUALITY[propsRef.current.quality];
      const dpr = propsRef.current.quality === "ultra" ? Math.min(window.devicePixelRatio || 1, currentQuality.scale) : currentQuality.scale;
      const width = Math.max(2, Math.min(2560, Math.round(rect.width * dpr)));
      const height = Math.max(2, Math.min(1440, Math.round(rect.height * dpr)));
      if (canvas.width === width && canvas.height === height) return;
      canvas.width = width;
      canvas.height = height;
      if (!gl || !sceneTexture || !framebuffer) return;
      gl.bindTexture(gl.TEXTURE_2D, sceneTexture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, sceneTexture, 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      targetWidth = width;
      targetHeight = height;
    };

    try {
      gl = canvas.getContext("webgl2", {
        antialias: false,
        alpha: false,
        depth: false,
        powerPreference: "high-performance",
        preserveDrawingBuffer: false,
      });
      if (!gl) throw new Error("WebGL2 unavailable");
      rayProgram = createProgram(gl, GEODESIC_RAY_SHADER);
      bloomProgram = createProgram(gl, GEODESIC_BLOOM_SHADER);
      buffer = gl.createBuffer();
      if (!buffer) throw new Error("Unable to allocate geometry buffer.");
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      sceneTexture = gl.createTexture();
      framebuffer = gl.createFramebuffer();
      if (!sceneTexture || !framebuffer) throw new Error("Unable to allocate render target.");
      gl.bindTexture(gl.TEXTURE_2D, sceneTexture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      const debugRenderer = gl.getExtension("WEBGL_debug_renderer_info");
      const rendererName = debugRenderer ? String(gl.getParameter(debugRenderer.UNMASKED_RENDERER_WEBGL)) : "";
      if (/swiftshader|software|llvmpipe/i.test(rendererName)) {
        autoProtectedRef.current = true;
        propsRef.current = { ...propsRef.current, quality: "performance" };
        queueMicrotask(() => setQuality("performance"));
      }
      queueMicrotask(() => setRenderer("webgl2"));
    } catch {
      gl = null;
      rayProgram = null;
      bloomProgram = null;
      queueMicrotask(() => setRenderer("canvas2d"));
    }

    const draw = (now: number) => {
      if (!active) return;
      resize();
      const current = propsRef.current;
      const time = current.reducedMotion ? 0 : (now - start) * 0.001;
      const qualityConfig = QUALITY[current.quality];
      const resolveElapsed = Math.max(0, now - resolvingStartedRef.current);
      const resolveProgress = current.reducedMotion ? 1 : Math.min(1, resolveElapsed / 3200);
      const stepBudget = Math.round(120 + (qualityConfig.steps - 120) * resolveProgress);

      if (ritualRef.current) ritualRef.current.dataset.resolved = resolveProgress >= 1 ? "true" : "false";
      if (ritualFillRef.current) ritualFillRef.current.style.transform = `scaleX(${resolveProgress})`;
      if (ritualCountRef.current) ritualCountRef.current.textContent = `${stepBudget} GEODESIC STEPS / PIXEL`;

      if (gl && rayProgram && bloomProgram && buffer && sceneTexture && framebuffer) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.useProgram(rayProgram);
        configureTriangle(gl, rayProgram, buffer);
        gl.uniform2f(gl.getUniformLocation(rayProgram, "uResolution"), canvas.width, canvas.height);
        gl.uniform1f(gl.getUniformLocation(rayProgram, "uTime"), time);
        gl.uniform1f(gl.getUniformLocation(rayProgram, "uDistance"), viewDistance(current.view, current.progress));
        gl.uniform1f(gl.getUniformLocation(rayProgram, "uTilt"), 0.155 + orbitRef.current.pitch);
        gl.uniform1f(gl.getUniformLocation(rayProgram, "uYaw"), orbitRef.current.yaw);
        gl.uniform1f(gl.getUniformLocation(rayProgram, "uExposure"), 1.55);
        gl.uniform1f(gl.getUniformLocation(rayProgram, "uStepBudget"), stepBudget);
        gl.uniform1f(gl.getUniformLocation(rayProgram, "uGrid"), current.gridVisible ? 1 : 0);
        gl.uniform1f(gl.getUniformLocation(rayProgram, "uCrossing"), current.view === "crossing" ? current.progress : 0);
        gl.drawArrays(gl.TRIANGLES, 0, 3);

        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.useProgram(bloomProgram);
        configureTriangle(gl, bloomProgram, buffer);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, sceneTexture);
        gl.uniform1i(gl.getUniformLocation(bloomProgram, "uScene"), 0);
        gl.uniform2f(gl.getUniformLocation(bloomProgram, "uResolution"), canvas.width, canvas.height);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        recordCanvasMotionFrame(canvas);
      } else {
        drawCanvasFallback(canvas, current.view, current.progress, now - start);
      }

      measuredFrames += 1;
      const measurementWindow = now - measuredAt;
      if (measurementWindow >= 800) {
        measuredFps = measuredFrames * 1000 / measurementWindow;
        measuredFrames = 0;
        measuredAt = now;
        if (statusRef.current) statusRef.current.textContent = `${canvas.width}×${canvas.height} · ${Math.round(measuredFps)} FPS · ${stepBudget} STEPS`;
      }
      if (!autoProtectedRef.current && resolveElapsed > 4800 && measuredFps > 0 && measuredFps < 17 && current.quality !== "performance") {
        autoProtectedRef.current = true;
        resolvingStartedRef.current = now;
        queueMicrotask(() => setQuality("performance"));
      }
    };

    const render = (now: number) => {
      draw(now);
      const current = propsRef.current;
      if (!current.paused && !current.reducedMotion && !document.hidden) frame = window.requestAnimationFrame(render);
    };
    const wake = () => {
      if (!active) return;
      if (frame) window.cancelAnimationFrame(frame);
      frame = 0;
      render(performance.now());
    };
    const observer = new ResizeObserver(wake);
    observer.observe(canvas);
    document.addEventListener("visibilitychange", wake);
    canvas.addEventListener("noether-render-request", wake);
    render(start);

    return () => {
      active = false;
      if (frame) window.cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener("visibilitychange", wake);
      canvas.removeEventListener("noether-render-request", wake);
      disarm();
      if (gl && framebuffer) gl.deleteFramebuffer(framebuffer);
      if (gl && sceneTexture) gl.deleteTexture(sceneTexture);
      if (gl && buffer) gl.deleteBuffer(buffer);
      if (gl && rayProgram) gl.deleteProgram(rayProgram);
      if (gl && bloomProgram) gl.deleteProgram(bloomProgram);
      void targetWidth;
      void targetHeight;
    };
  }, []);

  useEffect(() => { requestFrame(); }, [gridVisible, paused, progress, quality, reducedMotion, requestFrame, view]);

  const probeProgress = view === "approach" ? progress : view === "retreat" ? 1 - progress : 1;
  const radiusM = viewDistance(view, progress);
  return <section className={styles.relativisticRender} data-renderer={renderer} data-view={view} data-quality={quality}>
    <canvas
      ref={canvasRef}
      data-motion-animates="true"
      aria-label="Live black-hole display: bounded Schwarzschild light paths lens a procedural universe through a simplified moving volumetric accretion disk"
      onPointerDown={beginDrag}
      onPointerMove={moveCamera}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
    />
    <div className={styles.resolveRitual} ref={ritualRef} data-resolved="false" aria-live="polite">
      <b>RESOLVING SPACETIME</b>
      <span ref={ritualCountRef}>120 GEODESIC STEPS / PIXEL</span>
      <i><span ref={ritualFillRef} /></i>
    </div>
    <div className={styles.renderControls}>
      <button type="button" onClick={cycleQuality} aria-label={`Render quality ${QUALITY[quality].label}; activate to change`}>QUALITY · {QUALITY[quality].label}</button>
      <button type="button" aria-pressed={gridVisible} onClick={() => setGridVisible((visible) => !visible)}>{gridVisible ? "HIDE CURVATURE" : "REVEAL CURVATURE"}</button>
    </div>
    <div className={styles.rendererStatus} ref={statusRef}>INITIALIZING GPU PATHS…</div>
    <div className={styles.probe} style={{ "--probe-progress": probeProgress } as CSSProperties} aria-hidden="true"><i /><b /><span /><em /></div>
    <div className={styles.flightRange}><span>PROBE RANGE</span><b>{radiusM.toFixed(radiusM < 10 ? 2 : 1)}M</b><i style={{ "--range": Math.max(0, Math.min(1, (42 - radiusM) / 41)) } as CSSProperties} /></div>
    <div className={styles.cameraHint}>{cameraMoved ? "VIEW MOVED · DRAG AGAIN" : "DRAG · ORBIT THE COMPUTED SKY"}</div>
    <div className={styles.renderBoundary}>COMPUTED LIGHT PATHS · SCHWARZSCHILD · SIMPLIFIED VOLUMETRIC DISK · {renderer === "webgl2" ? "WEBGL2" : "CANVAS FALLBACK"}</div>
  </section>;
}
