"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { DESIGN_CSS_VARIABLES } from "@/lib/design/tokens";
import { CourseRail } from "@/components/course/course-rail";
import { CompletionFork } from "@/components/course/completion-fork";
import {
  CANNONBALL_LIMITS,
  CANNONBALL_SCHEMA,
  cannonballOutcomeCopy,
  simulateCannonball,
  type CannonballConfig,
  type CannonballTrace,
} from "@/lib/gravity";
import { CannonballCanvas } from "./cannonball-canvas";
import styles from "./gravity.module.css";

const INITIAL_CONFIG: CannonballConfig = Object.freeze({
  schemaVersion: CANNONBALL_SCHEMA,
  centralMass: 1,
  centralRadius: 1,
  speedRatio: .72,
  aimDegrees: 0,
});

const ANIMATION_MS: Readonly<Record<CannonballTrace["outcome"], number>> = Object.freeze({
  crash: 2_500,
  orbit: 6_300,
  escape: 4_800,
  bound_arc: 6_300,
});

function percent(value: number): string {
  return `${(value * 100).toExponential(1)}%`;
}

export function CannonballLab() {
  const [config, setConfig] = useState<CannonballConfig>(INITIAL_CONFIG);
  const [trace, setTrace] = useState<CannonballTrace | null>(null);
  const [ghosts, setGhosts] = useState<readonly CannonballTrace[]>([]);
  const [progress, setProgress] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [shots, setShots] = useState(0);
  const [showPull, setShowPull] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const progressRef = useRef(0);
  const massControlRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReducedMotion(media.matches);
      if (media.matches) setPlaying(false);
    };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!playing || !trace) return;
    let frame = 0;
    let previous = performance.now();
    const tick = (now: number) => {
      const elapsed = document.hidden ? 0 : Math.min(50, now - previous);
      previous = now;
      const next = Math.min(1, progressRef.current + elapsed / ANIMATION_MS[trace.outcome]);
      progressRef.current = next;
      setProgress(next);
      if (next >= 1) {
        setPlaying(false);
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    const resetClock = () => { previous = performance.now(); };
    document.addEventListener("visibilitychange", resetClock);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", resetClock);
    };
  }, [playing, trace]);

  const fire = useCallback(() => {
    const nextTrace = simulateCannonball(config);
    setGhosts((current) => trace ? [trace, ...current].slice(0, 3) : current);
    setTrace(nextTrace);
    progressRef.current = 0;
    setProgress(0);
    setPlaying(!reducedMotion);
    setShots((current) => current + 1);
  }, [config, reducedMotion, trace]);

  const sampleIndex = trace ? Math.min(trace.samples.length - 1, Math.floor(progress * (trace.samples.length - 1))) : 0;
  const currentSample = trace?.samples[sampleIndex] ?? null;
  const complete = Boolean(trace && progress >= 1);
  const copy = trace
    ? complete
      ? cannonballOutcomeCopy(trace.outcome)
      : { title: "It is falling now.", explanation: "The lime path is computed motion. The amber arrow remains your next launch." }
    : { title: "Fire sideways.", explanation: "Drag the amber arrow, then fire. One pull acts the entire time." };
  const launchChanged = Boolean(trace && (
    config.centralMass !== trace.config.centralMass
    || config.centralRadius !== trace.config.centralRadius
    || config.speedRatio !== trace.config.speedRatio
    || config.aimDegrees !== trace.config.aimDegrees
  ));

  const liveAcceleration = useMemo(() => currentSample && trace
    ? trace.config.centralMass / currentSample.radius ** 2
    : null, [currentSample, trace]);

  const advance = (amount: number) => {
    const next = Math.min(1, progressRef.current + amount);
    progressRef.current = next;
    setProgress(next);
    setPlaying(false);
  };

  const reset = useCallback(() => {
    setConfig(INITIAL_CONFIG);
    setTrace(null);
    setGhosts([]);
    progressRef.current = 0;
    setProgress(0);
    setPlaying(false);
    setShots(0);
    setShowPull(false);
  }, []);

  const varyCompletedShot = () => {
    setConfig((current) => ({
      ...current,
      centralMass: Math.min(CANNONBALL_LIMITS.centralMass.max, Math.max(current.centralMass + .25, 1.25)),
    }));
    setShowPull(true);
    requestAnimationFrame(() => massControlRef.current?.focus());
  };

  useEffect(() => {
    const handleShortcut = (event: globalThis.KeyboardEvent) => {
      const target = event.target;
      if (event.defaultPrevented) return;
      if (target instanceof HTMLElement && (target.isContentEditable
        || target.matches("a, button, input, textarea, select"))) return;
      if (event.key === " ") {
        event.preventDefault();
        fire();
      } else if (event.key.toLocaleLowerCase("en-US") === "p" && shots > 0) {
        setShowPull((current) => !current);
      } else if (event.key.toLocaleLowerCase("en-US") === "r") {
        reset();
      }
    };
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, [fire, reset, shots]);

  return <main className={styles.lab} style={DESIGN_CSS_VARIABLES} data-fired={shots > 0}>
    <CourseRail active="detector" />
    <header className={styles.topbar}>
      <Link href="/" className={styles.wordmark}><b>NOETHER</b><span>THE CURIOSITY ENGINE</span></Link>
      <div className={styles.routeTitle}><span>PLAYABLE WORLD</span><b>NEWTON&apos;S CANNONBALL</b></div>
      <nav aria-label="Other NOETHER worlds"><Link href="/mission">Artemis</Link><Link href="/orbit">Orbit Lab</Link></nav>
    </header>

    <section className={styles.world}>
      <CannonballCanvas config={config} trace={trace} sampleIndex={sampleIndex} ghosts={ghosts}
        showPull={showPull} onConfigChange={setConfig} onFire={fire} />

      <section className={styles.story} data-outcome={complete ? trace?.outcome : "flying"} aria-live="polite">
        <span>{trace ? `SHOT ${shots} · ${complete ? trace.outcome.replace("_", " ") : "IN FLIGHT"}` : "ONE OBJECT · ONE ACTION"}</span>
        <h1>{copy.title}</h1>
        <p>{copy.explanation}</p>
      </section>

      <div className={styles.aimHint}><span>DRAG THE AMBER LAUNCH ARROW</span><b>{config.aimDegrees > 0 ? `${config.aimDegrees.toFixed(0)}° outward` : config.aimDegrees < 0 ? `${Math.abs(config.aimDegrees).toFixed(0)}° downward` : "tangent to the surface"}</b></div>

      {shots > 0 && trace && <aside className={styles.discovery}>
        <span>YOU EARNED THE THRESHOLDS</span>
        <dl><div><dt>TANGENTIAL CIRCULAR</dt><dd>{trace.circularSpeed.toFixed(3)} normalized speed</dd></div>
          <div><dt>ESCAPE HERE</dt><dd>{trace.escapeSpeed.toFixed(3)} = √2 × circular</dd></div>
          <div><dt>PULL NOW</dt><dd>{liveAcceleration?.toFixed(3) ?? "—"} force per unit mass</dd></div></dl>
        <p>At the same position, changing launch speed does not change gravitational acceleration. It changes how far the object travels while falling.</p>
        {complete && <div className={styles.actReceipt}>
          <span>ACT II RECEIPT · YOU NOW KNOW</span>
          <b>Orbit is falling while the world curves away.</b>
          <p>Speed changed the path—not the gravitational pull at that same position.</p>
          <CompletionFork
            receipt="Keep the pull visible: change the central mass, carry the method to light, or stay with the launcher."
            varyLabel="Change the central mass"
            carryLabel="Bend light near a black hole"
            carryHref="/gravity/light"
            onVary={varyCompletedShot}
            onFreePlay={() => setShowPull(true)}
          />
        </div>}
      </aside>}

      <div className={styles.legend} aria-label="Visual authorship legend"><span><i data-lane="learner" />YOUR LAUNCH</span><span><i data-lane="engine" />COMPUTED PATH / PULL</span></div>

      <section className={styles.controls}>
        <label className={styles.speedControl}><span>SIDEWAYS SPEED</span><output>{shots > 0 ? `${config.speedRatio.toFixed(2)} × circular` : `${Math.round(config.speedRatio * 100)} on the range`}</output>
          <input type="range" min={CANNONBALL_LIMITS.speedRatio.min} max={CANNONBALL_LIMITS.speedRatio.max} step="0.01" value={config.speedRatio}
            aria-label="Launch speed" onChange={(event) => setConfig({ ...config, speedRatio: Number(event.target.value) })} /></label>
        <label className={styles.aimControl}><span>AIM</span><output>{config.aimDegrees.toFixed(0)}°</output>
          <input type="range" min={CANNONBALL_LIMITS.aimDegrees.min} max={CANNONBALL_LIMITS.aimDegrees.max} step="1" value={config.aimDegrees}
            aria-label="Launch aim" onChange={(event) => setConfig({ ...config, aimDegrees: Number(event.target.value) })} /></label>
        <button type="button" className={styles.fireButton} data-primary-action onClick={fire}>{launchChanged ? "FIRE NEW LAUNCH" : trace ? "FIRE AGAIN" : "FIRE · SPACE"}</button>

        {shots > 0 && <div className={styles.earnedControls}>
          <label><span>CENTRAL MASS <small>NEXT LAUNCH</small></span><output>{config.centralMass.toFixed(2)} × M₀</output>
            <input type="range" min={CANNONBALL_LIMITS.centralMass.min} max={CANNONBALL_LIMITS.centralMass.max} step="0.05" value={config.centralMass}
              ref={massControlRef}
              onChange={(event) => setConfig({ ...config, centralMass: Number(event.target.value) })} /></label>
          <label><span>BODY RADIUS <small>NEXT LAUNCH</small></span><output>{config.centralRadius.toFixed(2)} × R₀</output>
            <input type="range" min={CANNONBALL_LIMITS.centralRadius.min} max={CANNONBALL_LIMITS.centralRadius.max} step="0.01" value={config.centralRadius}
              onChange={(event) => setConfig({ ...config, centralRadius: Number(event.target.value) })} /></label>
          <button type="button" aria-pressed={showPull} onClick={() => setShowPull((current) => !current)}>{showPull ? "HIDE THE PULL" : "SHOW THE PULL · P"}</button>
        </div>}

        {trace && <div className={styles.transport}>
          <button type="button" onClick={() => setPlaying((current) => !current)} disabled={progress >= 1}>{playing ? "PAUSE" : "PLAY"}</button>
          <button type="button" onClick={() => advance(.025)} disabled={progress >= 1}>STEP</button>
          <button type="button" onClick={() => advance(1)} disabled={progress >= 1}>SHOW RESULT</button>
          <button type="button" onClick={reset}>RESET ALL</button>
        </div>}
      </section>

      {complete && trace && <details className={styles.audit}>
        <summary>HOW TRUSTWORTHY WAS THIS NUMERICAL RUN?</summary>
        <dl><div><dt>Integrator</dt><dd>Velocity Verlet · fixed step</dd></div>
          <div><dt>Energy drift</dt><dd>{percent(trace.maxRelativeEnergyDrift)}</dd></div>
          <div><dt>Angular momentum drift</dt><dd>{percent(trace.maxRelativeAngularMomentumDrift)}</dd></div>
          <div><dt>Boundary</dt><dd>Newtonian · planar · weak-field · no atmosphere</dd></div></dl>
        <p>This world does not model horizons, photon paths, Hawking radiation, relativity, atmosphere, terrain, or a real planet&apos;s units. A black hole requires a different physical model—not a darker skin on this one.</p>
      </details>}

      <p className={styles.semanticStatus} aria-live="polite">{trace
        ? `Computed shot ${shots}. ${Math.round(progress * 100)} percent shown. ${complete ? `Outcome: ${trace.outcome}.` : "The trajectory is playing."}`
        : "No shot fired. Drag the amber arrow or use the speed and aim controls, then fire."}</p>
    </section>
  </main>;
}
