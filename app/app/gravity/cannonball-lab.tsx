"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { DESIGN_COLORS } from "@/lib/design/tokens";
import { Facts, LineKey, More, Slider, Truth, World } from "@/components/ui/kit";
import { startVisibilitySafeLoop } from "@/lib/qa/visibility-safe-loop";
import {
  CANNONBALL_LIMITS,
  CANNONBALL_SCHEMA,
  simulateCannonball,
  type CannonballConfig,
  type CannonballTrace,
} from "@/lib/gravity";
import { CannonballScene } from "./cannonball-scene";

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

const OUTCOME: Readonly<Record<CannonballTrace["outcome"], readonly [string, string]>> = Object.freeze({
  crash: ["It hit the ground", "It was falling the whole time, and the ground didn’t curve away fast enough. Try more speed."],
  orbit: ["It’s in orbit", "It never stopped falling. The ground curves away just as fast as it drops."],
  escape: ["It escaped", "Gravity keeps slowing it down, but it never quite stops it."],
  bound_arc: ["It comes back around", "It’s still falling, on a stretched path that returns to where it started."],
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
  const [showPull, setShowPull] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const progressRef = useRef(0);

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
    let previous = performance.now();
    const tick = (now: number) => {
      const elapsed = Math.min(50, now - previous);
      previous = now;
      const next = Math.min(1, progressRef.current + elapsed / ANIMATION_MS[trace.outcome]);
      progressRef.current = next;
      setProgress(next);
      if (next >= 1) {
        setPlaying(false);
        return;
      }
    };
    return startVisibilitySafeLoop(tick);
  }, [playing, trace]);

  const fire = useCallback(() => {
    const nextTrace = simulateCannonball(config);
    setGhosts((current) => trace ? [trace, ...current].slice(0, 3) : current);
    setTrace(nextTrace);
    progressRef.current = 0;
    setProgress(0);
    setPlaying(!reducedMotion);
  }, [config, reducedMotion, trace]);

  const sampleIndex = trace ? Math.min(trace.samples.length - 1, Math.floor(progress * (trace.samples.length - 1))) : 0;
  const currentSample = trace?.samples[sampleIndex] ?? null;
  const complete = Boolean(trace && progress >= 1);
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
    setShowPull(false);
  }, []);

  useEffect(() => {
    const handleShortcut = (event: globalThis.KeyboardEvent) => {
      const target = event.target;
      if (event.defaultPrevented) return;
      if (target instanceof HTMLElement && (target.isContentEditable
        || target.matches("a, button, input, textarea, select"))) return;
      if (event.key === " ") {
        event.preventDefault();
        fire();
      } else if (event.key.toLocaleLowerCase("en-US") === "p") {
        setShowPull((current) => !current);
      } else if (event.key.toLocaleLowerCase("en-US") === "r") {
        reset();
      }
    };
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, [fire, reset]);

  const [title, text] = !trace
    ? ["Fire sideways", "Drag the yellow light on the picture to set the speed and direction, then fire. How fast do you need to go to never land?"]
    : complete ? OUTCOME[trace.outcome] : ["It’s falling now", "The blue line is where it has been. The yellow light is already set for your next shot."];

  return <World id="cannonball"
    stage={<CannonballScene config={config} trace={trace} sampleIndex={sampleIndex} ghosts={ghosts} showPull={showPull} complete={complete} still={reducedMotion} onConfigChange={setConfig} />}
    tools={<>
      <button type="button" aria-pressed={showPull} onClick={() => setShowPull((current) => !current)}>Show gravity</button>
      {trace && !complete && <>
        <button type="button" onClick={() => setPlaying((current) => !current)}>{playing ? "Pause" : "Play"}</button>
        <button type="button" onClick={() => advance(.025)}>Step</button>
        <button type="button" onClick={() => advance(1)}>Skip to the end</button>
      </>}
    </>}>
    <div aria-live="polite" className={complete ? "result" : "intro"}><h1>{title}</h1><p>{text}</p></div>
    <Slider label="Speed" shown={`${config.speedRatio.toFixed(2)} × orbit speed`} min={CANNONBALL_LIMITS.speedRatio.min} max={CANNONBALL_LIMITS.speedRatio.max} step={.01} value={config.speedRatio} onChange={(value) => setConfig({ ...config, speedRatio: value })} />
    <Slider label="Aim" shown={config.aimDegrees === 0 ? "Level" : `${Math.abs(config.aimDegrees).toFixed(0)}° ${config.aimDegrees > 0 ? "up" : "down"}`} min={CANNONBALL_LIMITS.aimDegrees.min} max={CANNONBALL_LIMITS.aimDegrees.max} step={1} value={config.aimDegrees} onChange={(value) => setConfig({ ...config, aimDegrees: value })} />
    <button type="button" className="main" onClick={fire}>{trace ? "Fire again" : "Fire"}</button>
    <LineKey items={[[DESIGN_COLORS.learner, "Your next shot"], [DESIGN_COLORS.engine, "Its path"]]} />
    <More title="Change the planet">
      <Slider label="Mass" shown={`${config.centralMass.toFixed(2)} ×`} min={CANNONBALL_LIMITS.centralMass.min} max={CANNONBALL_LIMITS.centralMass.max} step={.05} value={config.centralMass} onChange={(value) => setConfig({ ...config, centralMass: value })} />
      <Slider label="Size" shown={`${config.centralRadius.toFixed(2)} ×`} min={CANNONBALL_LIMITS.centralRadius.min} max={CANNONBALL_LIMITS.centralRadius.max} step={.01} value={config.centralRadius} onChange={(value) => setConfig({ ...config, centralRadius: value })} />
      <button type="button" onClick={reset}>Reset everything</button>
    </More>
    {trace && <More title="The numbers">
      <Facts items={[
        ["Speed needed for a circle", trace.circularSpeed.toFixed(3)],
        ["Speed needed to escape", `${trace.escapeSpeed.toFixed(3)} (√2 × circle)`],
        ["Gravity on it now", liveAcceleration?.toFixed(3) ?? "None"],
        ["Energy error", percent(trace.maxRelativeEnergyDrift)],
        ["Angular momentum error", percent(trace.maxRelativeAngularMomentumDrift)],
      ]} />
      <p>Firing faster doesn’t change gravity’s pull at that spot. It changes how far the ball travels while it falls. Units here are relative, and there is no air.</p>
    </More>}
    <Truth items={[["The path", "is computed step by step from Newton’s law of gravity."], ["The mountain", "is about 380 km tall, forty times higher than Everest. Newton imagined it to get above the air."], ["The falling dust", "shows which way gravity pulls, and that it pulls harder closer in."]]} />
  </World>;
}
