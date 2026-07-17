"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { CourseRail } from "@/components/course/course-rail";
import { CompletionFork } from "@/components/course/completion-fork";
import {
  SCHWARZSCHILD_LIGHT_FACTS,
  simulateSchwarzschildLightRay,
  type LightRayTrace,
} from "@/lib/gravity";
import { DESIGN_CSS_VARIABLES } from "@/lib/design/tokens";
import { BlackHoleCanvas } from "./black-hole-canvas";
import { RealLensCanvas } from "./real-lens-canvas";
import styles from "./black-hole.module.css";

const SCENES = [
  {
    title: "THE ONE-WAY DOOR",
    durationMs: 17_000,
    copy: "An event horizon is not a hard surface and not a place where light slows down. It is a causal boundary: after crossing it, every future-directed path points farther inward.",
    truth: "CAUSAL DIAGRAM · SCHWARZSCHILD, NON-ROTATING",
  },
  {
    title: "THE WARPED DISK",
    durationMs: 19_000,
    copy: "The glowing object is matter outside the hole. Gravity bends light from the disk’s far side above and below the shadow; relativistic motion makes the approaching side brighter. The hole itself emits no disk light.",
    truth: "REAL-TIME VISUAL APPROXIMATION · NOT RADIATIVE TRANSFER",
  },
  {
    title: "THE GLOW FROM NOTHING",
    durationMs: 18_000,
    copy: "The popular pair-splitting picture is a heuristic—not Hawking’s derivation. The defensible claim is that quantum fields near a horizon lead a distant observer to predict thermal radiation.",
    truth: "HEURISTIC PICTURE · NOT THE DERIVATION",
  },
  {
    title: "COLDER THAN THE SKY",
    durationMs: 18_000,
    copy: "Hawking temperature falls as mass rises. A one-solar-mass Schwarzschild hole is about 6×10⁻⁸ K, while the cosmic microwave background is 2.7 K. Today, such a hole absorbs more background energy than it emits.",
    truth: "TEMPERATURES SHOWN ON A LOG SCALE",
  },
  {
    title: "THE LONG GOODBYE",
    durationMs: 17_000,
    copy: "As a black hole loses mass, it gets hotter and the loss accelerates. A solar-mass hole’s evaporation time is roughly 10⁶⁷ years—against a universe only about 1.4×10¹⁰ years old.",
    truth: "CURVE SHAPE: M(t) ∝ (1 − t/T)⅓",
  },
  {
    title: "KEEP THE LABELS STRAIGHT",
    durationMs: 19_000,
    copy: "Light bending was measured, black-hole mergers were heard, and horizon-scale structure was imaged. Hawking radiation from an astrophysical black hole remains a theoretical prediction—not an observation.",
    truth: "EVIDENCE STATUS IS PART OF THE LESSON",
  },
  {
    title: "THE LIGHT BENDER",
    durationMs: Number.POSITIVE_INFINITY,
    copy: "Now aim light. The path uses the Schwarzschild null-geodesic shape equation. Find the boundary between escape and capture; the analytic edge is hidden until your shots bracket it.",
    truth: "COMPUTED PATH · d²u/dφ² + u = 3Mu² · G=c=M=1",
  },
  {
    title: "THE REAL THING",
    durationMs: Number.POSITIVE_INFINITY,
    copy: "The diagram becomes an image. Each pixel now follows a Schwarzschild light path backward through curved spacetime: it escapes to the procedural sky, strikes the orbiting disk, or is captured. Change the viewing tilt and watch geometry rebuild what reaches you.",
    truth: "EVERY PIXEL IS AN INTEGRATED SCHWARZSCHILD NULL GEODESIC — NO PAINTED RING, NO SHADER FAKE.",
  },
] as const;

function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  return reduced;
}

export function BlackHoleLab() {
  const [scene, setScene] = useState(0);
  const [paused, setPaused] = useState(false);
  const [inclinationDeg, setInclinationDeg] = useState(72);
  const [showLabels, setShowLabels] = useState(true);
  const [impactParameterRs, setImpactParameterRs] = useState(3.4);
  const [traces, setTraces] = useState<readonly LightRayTrace[]>([]);
  const [realLensReady, setRealLensReady] = useState(false);
  const aimControlRef = useRef<HTMLInputElement>(null);
  const reducedMotion = useReducedMotion();
  const definition = SCENES[scene]!;
  const demoTraces = useMemo<readonly LightRayTrace[]>(() => [
    simulateSchwarzschildLightRay(2.2),
    simulateSchwarzschildLightRay(2.62),
    simulateSchwarzschildLightRay(4.2),
  ], []);
  const displayTraces = useMemo(
    () => scene === 6 ? [...demoTraces, ...traces] : traces,
    [demoTraces, scene, traces],
  );

  useEffect(() => {
    if (paused || reducedMotion || !Number.isFinite(definition.durationMs)) return;
    const timeout = window.setTimeout(() => setScene((current) => Math.min(SCENES.length - 1, current + 1)), definition.durationMs);
    return () => window.clearTimeout(timeout);
  }, [definition.durationMs, paused, reducedMotion, scene]);

  const outcomes = useMemo(() => new Set(traces.map((trace) => trace.outcome)), [traces]);
  const bracketed = outcomes.has("captured") && outcomes.has("escaped");
  const latest = traces.at(-1) ?? null;

  const goTo = (index: number) => {
    setScene(Math.max(0, Math.min(SCENES.length - 1, index)));
    setPaused(false);
  };

  const fire = () => {
    const next = simulateSchwarzschildLightRay(impactParameterRs);
    setTraces((current) => [...current, next].slice(-7));
  };

  const varyLightShot = () => {
    setImpactParameterRs(2.60);
    requestAnimationFrame(() => aimControlRef.current?.focus());
  };

  return <main className={styles.lab} style={DESIGN_CSS_VARIABLES} data-scene={scene}>
    <CourseRail active="detector" />
    <header className={styles.topbar}>
      <Link href="/gravity" className={styles.back}>← CANNONBALL</Link>
      <div><span>ACT II · DETECTOR</span><b>THE ONE-WAY SKY</b></div>
      {scene < 7
        ? <button type="button" onClick={() => setShowLabels((current) => !current)} aria-pressed={showLabels}>{showLabels ? "HIDE LABELS" : "SHOW LABELS"}</button>
        : <span className={styles.finaleTag}>RAY-TRACED FINALE</span>}
    </header>

    <section className={styles.stage}>
      {scene === 7
        ? <RealLensCanvas paused={paused} reducedMotion={reducedMotion} onReadyChange={setRealLensReady} />
        : <BlackHoleCanvas
          scene={scene}
          inclinationDeg={inclinationDeg}
          showLabels={showLabels}
          traces={displayTraces}
          reducedMotion={reducedMotion}
          paused={paused}
          aimImpactParameterRs={impactParameterRs}
        />}

      <article className={styles.lesson} aria-live="polite" aria-atomic="true">
        <span>{String(scene + 1).padStart(2, "0")} / {String(SCENES.length).padStart(2, "0")} · {definition.truth}</span>
        <h1>{definition.title}</h1>
        <p>{definition.copy}</p>
      </article>

      {scene === 1 && <section className={styles.diskLegend}>
        <span>WHAT YOU ARE LOOKING AT</span>
        <dl><div><dt>BLACK CENTER</dt><dd>Capture shadow, larger than the horizon</dd></div><div><dt>THIN RING</dt><dd>Near-critical paths, not a material ring</dd></div><div><dt>HOT BAND</dt><dd>Thin-disk approximation, beginning at the ISCO</dd></div></dl>
      </section>}

      {scene === 3 && <section className={styles.temperatureCard}>
        <div><span>COSMIC BACKGROUND</span><b>2.7 K</b><i style={{ "--level": .92 } as CSSProperties} /></div>
        <div><span>SOLAR-MASS HOLE</span><b>≈ 6×10⁻⁸ K</b><i style={{ "--level": .08 } as CSSProperties} /></div>
        <p>LOG SCALE · about 45 million times colder</p>
      </section>}

      {scene === 5 && <section className={styles.evidenceLedger}>
        <div><b>LIGHT BENDING</b><span data-status="measured">MEASURED · 1919</span></div>
        <div><b>MERGING HORIZONS</b><span data-status="measured">HEARD · 2015</span></div>
        <div><b>HORIZON-SCALE SHADOW</b><span data-status="measured">IMAGED · 2019</span></div>
        <div><b>ASTROPHYSICAL HAWKING GLOW</b><span data-status="derived">DERIVED · NOT YET MEASURED</span></div>
      </section>}

      {(scene === 1 || scene === 6) && <label className={styles.inclination}>
        <span>VIEW ABOVE DISK</span><output>{inclinationDeg}°</output>
        <input type="range" min="8" max="84" step="1" value={inclinationDeg} onChange={(event) => setInclinationDeg(Number(event.target.value))} />
      </label>}

      {scene === 6 && <section className={styles.benderControls}>
        <label><span>YOUR AIM · b / rₛ</span><output>{impactParameterRs.toFixed(2)}</output>
          <input ref={aimControlRef} type="range" min="0.6" max="6" step="0.01" value={impactParameterRs} onChange={(event) => setImpactParameterRs(Number(event.target.value))} /></label>
        <button type="button" data-primary-action onClick={fire}>FIRE LIGHT</button>
        <p data-outcome={latest?.outcome}>{latest ? `${latest.impactParameterRs.toFixed(2)} rₛ → ${latest.outcome.toUpperCase()}` : "Three demo beams fire first. Your shot is next."}</p>
      </section>}

      {scene === 6 && traces.length > 0 && !bracketed && <button type="button" className={styles.continueCase} onClick={() => goTo(7)}>CONTINUE · SEE THE REAL THING</button>}

      {scene === 6 && bracketed && <aside className={styles.blackHoleReceipt}>
        <span>ACT II · RELATIVITY RECEIPT</span>
        <b>You bracketed the edge of light.</b>
        <p>The analytic capture threshold is b<sub>crit</sub> = 3√3/2 rₛ ≈ {SCHWARZSCHILD_LIGHT_FACTS.criticalImpactParameterRs.toFixed(3)} rₛ. The accretion image is an approximation; these beam paths are computed.</p>
        <CompletionFork
          receipt="You found a transition by bracketing it from both sides instead of trusting one beautiful path."
          varyLabel="Aim closer to the edge"
          carryLabel="See the real ray-traced image"
          onCarry={() => goTo(7)}
          onVary={varyLightShot}
          onFreePlay={() => requestAnimationFrame(() => aimControlRef.current?.focus())}
        />
      </aside>}

      {scene === 7 && <aside className={styles.realLensReceipt} data-ready={realLensReady}>
        <span>{realLensReady ? "ACT II FINALE · YOU NOW KNOW" : "THE IMAGE IS BEING COMPUTED"}</span>
        <b>{realLensReady ? "A black-hole image is a map of which light paths reach you." : "Geometry is tracing the image into existence."}</b>
        <p>{realLensReady ? "The dark center, lensed far side, and bright approaching side came from different parts of one bounded model—not from a painted ring." : "You can stay for the completed image or carry the method forward now."}</p>
        <Link data-primary-action href="/orbit">{realLensReady ? "CONTINUE · CATCH THE BROKEN ANSWER SHEET →" : "SKIP TRACE · OPEN CASE FILE №1 →"}</Link>
      </aside>}

      <ol className={styles.sceneRail} aria-label="Black-hole lesson scenes">
        {SCENES.map((item, index) => <li key={item.title} data-current={scene === index} data-complete={scene > index}>
          <button type="button" onClick={() => goTo(index)}><span>{index + 1}</span>{item.title}</button>
        </li>)}
      </ol>

      <nav className={styles.playback} aria-label="Lesson playback">
        {!reducedMotion && <button type="button" onClick={() => setPaused((current) => !current)}>{paused ? "RESUME" : "PAUSE"}</button>}
        <button type="button" data-primary-action={scene < SCENES.length - 1 ? "true" : undefined} onClick={() => scene < SCENES.length - 1 ? goTo(scene + 1) : goTo(0)}>{scene < SCENES.length - 1 ? "NEXT SCENE" : "REPLAY"}</button>
      </nav>
    </section>
  </main>;
}
