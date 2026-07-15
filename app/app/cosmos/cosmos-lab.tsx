"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import styles from "./cosmos.module.css";

type Route = Readonly<{
  id: "source" | "falloff" | "environment";
  label: string;
  targetY: number;
}>;

const ROUTES: readonly Route[] = [
  { id: "source", label: "SOURCE IS WEAKER", targetY: 150 },
  { id: "falloff", label: "DISTANCE LAW CHANGES", targetY: 300 },
  { id: "environment", label: "ENVIRONMENT INTERFERES", targetY: 450 },
] as const;

const STEP_COPY = [
  {
    kicker: "01 / UNFINISHED LANGUAGE",
    title: "One word can contain several worlds.",
    detail: "Before an equation exists, “different” has not said what changed or what stayed fixed.",
  },
  {
    kicker: "02 / MEANINGS KEPT APART",
    title: "A fluent answer must choose a route.",
    detail: "Move the word. Notice how a small linguistic choice changes which physical world feels nearest.",
  },
  {
    kicker: "03 / LEARNED LANDSCAPE",
    title: "Prior patterns can bend the continuation.",
    detail: "The lens is a structural metaphor for hidden correlations—not a claim that an AI literally obeys gravity.",
  },
  {
    kicker: "04 / NO TEST ADDED",
    title: "Repetition makes a route louder, not truer.",
    detail: "Continue once without testing. The answer gains confidence while the evidence count remains zero.",
  },
  {
    kicker: "05 / HANDOFF",
    title: "Stop elaborating. Build an experiment.",
    detail: "The lab will restart this saved phrase. No prediction, model, or result crosses the boundary.",
  },
] as const;

function useReducedMotion() {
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

function routePath(route: Route, index: number, ambiguity: number, mass: number) {
  const startY = 300 + (index - 1) * 18;
  const languageBias = route.id === "source"
    ? -ambiguity * .55
    : route.id === "falloff"
      ? ambiguity * .55
      : 0;
  const targetY = route.targetY + languageBias;
  const lensPull = (mass / 100) * (route.id === "falloff" ? 78 : 22);
  const approachY = 300 + (targetY - 300) * .28;
  const exitY = route.id === "falloff"
    ? approachY + lensPull
    : approachY + Math.sign(300 - targetY) * lensPull;

  return [
    `M 72 ${startY.toFixed(1)}`,
    `C 225 ${startY.toFixed(1)}, 300 ${approachY.toFixed(1)}, 430 ${approachY.toFixed(1)}`,
    `C 535 ${approachY.toFixed(1)}, 555 ${exitY.toFixed(1)}, 650 ${exitY.toFixed(1)}`,
    `C 770 ${exitY.toFixed(1)}, 822 ${targetY.toFixed(1)}, 930 ${targetY.toFixed(1)}`,
  ].join(" ");
}

export function CosmosLab() {
  const reducedMotion = useReducedMotion();
  const [step, setStep] = useState(0);
  const [ambiguity, setAmbiguity] = useState(0);
  const [mass, setMass] = useState(30);
  const [reinforcement, setReinforcement] = useState(0);

  const routes = useMemo(
    () => ROUTES.map((route, index) => ({
      ...route,
      d: routePath(route, index, ambiguity, mass),
      weight: route.id === "falloff" ? 2 + mass * .035 + reinforcement * 3 : 1.5,
    })),
    [ambiguity, mass, reinforcement],
  );

  const copy = STEP_COPY[step];
  const advance = () => setStep((current) => Math.min(4, current + 1));

  return (
    <main className={styles.shell} data-step={step}>
      <header className={styles.header}>
        <Link className={styles.wordmark} href="/" aria-label="Return to NOETHER">NOETHER</Link>
        <div className={styles.mode}><span>COSMOS / PRELUDE</span><b>WHY A FLUENT ANSWER CAN MISS YOUR THOUGHT</b></div>
        <span className={styles.provenance}>SAVED EXAMPLE · NO LIVE MODEL CALL</span>
      </header>

      <section className={styles.field} aria-labelledby="cosmos-title">
        <div className={styles.narrative}>
          <span className={styles.eyebrow}>RAW THOUGHT / NOT YET A MODEL</span>
          <h1 id="cosmos-title">“Gravity is a little <mark>different</mark> around this orbit.”</h1>
          <div className={styles.status} aria-live="polite">
            <span>{copy.kicker}</span>
            <h2>{copy.title}</h2>
            <p>{copy.detail}</p>
          </div>
          <aside className={styles.analogy}>
            <b>Landscape metaphor</b>
            <p>Language compresses a high-dimensional thought into a line of words. The “valleys” here picture plausible continuations becoming easier to fall into. They are an intuition aid, not a mechanistic theory of transformers.</p>
          </aside>
        </div>

        <div className={styles.visualStage}>
          <svg
            className={styles.cosmos}
            viewBox="0 0 1000 600"
            preserveAspectRatio="xMidYMid meet"
            role="img"
            aria-labelledby="cosmos-svg-title cosmos-svg-description"
          >
            <title id="cosmos-svg-title">Three meanings bending through a metaphorical learned landscape</title>
            <desc id="cosmos-svg-description">
              Three possible meanings emerge from one unfinished phrase. A schematic lens can make one continuation visually dominant. This is explicitly an analogy, and no evidence is shown on this page.
            </desc>
            <defs>
              <radialGradient id="cosmos-halo" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="var(--vermilion)" stopOpacity="0" />
                <stop offset="60%" stopColor="var(--vermilion)" stopOpacity="0.08" />
                <stop offset="82%" stopColor="var(--learner)" stopOpacity="0.3" />
                <stop offset="100%" stopColor="var(--learner)" stopOpacity="0" />
              </radialGradient>
              <filter id="cosmos-glow" x="-80%" y="-80%" width="260%" height="260%">
                <feGaussianBlur stdDeviation="7" result="blur" />
                <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
              </filter>
            </defs>

            <g className={styles.contours} aria-hidden="true">
              <path d="M 270 510 C 344 420, 387 424, 442 482 C 492 534, 536 526, 585 477 C 630 432, 687 441, 750 518" />
              <path d="M 310 548 C 370 480, 407 478, 458 522 C 502 560, 547 555, 594 519 C 642 482, 690 492, 720 548" />
              <path d="M 360 575 C 407 530, 446 529, 480 553 C 515 578, 552 574, 594 551 C 634 529, 671 535, 695 575" />
            </g>

            <g className={styles.sourceNode} transform="translate(72 300)" aria-hidden="true">
              <circle r="34" /><circle r="12" /><path d="M -48 0 H 48 M 0 -48 V 48" />
            </g>

            {step >= 1 && (
              <g className={styles.trajectories} aria-hidden="true">
                {routes.map((route) => (
                  <g key={route.id} className={route.id === "falloff" ? styles.dominantRoute : styles.route}>
                    {route.id === "falloff" && step >= 2 && <path className={styles.routeEcho} d={route.d} style={{ strokeWidth: route.weight + 8 }} />}
                    <path className={styles.routeLine} d={route.d} style={{ strokeWidth: route.weight }} pathLength="1" />
                  </g>
                ))}
              </g>
            )}

            {step >= 2 && (
              <g className={styles.lens} transform={`translate(525 300) scale(${(.72 + mass / 260).toFixed(3)})`} aria-hidden="true">
                <circle className={styles.halo} r="118" fill="url(#cosmos-halo)" />
                <ellipse className={styles.lensRing} rx="103" ry="33" />
                <circle className={styles.void} r="48" />
                <path className={styles.accretion} d="M -96 6 C -43 -17, 46 -19, 101 1 C 50 17, -46 21, -96 6 Z" />
              </g>
            )}

            {step >= 1 && (
              <g className={styles.routeLabels} aria-hidden="true">
                {routes.map((route) => (
                  <g key={route.id} transform={`translate(930 ${route.targetY})`}>
                    <circle r="4" /><text x="-12" y="-9" textAnchor="end">{route.label}</text>
                  </g>
                ))}
              </g>
            )}

            {step >= 3 && (
              <g className={styles.evidenceCounter} transform="translate(760 544)">
                <text>EVIDENCE ADDED ON THIS PAGE</text><text x="206">0</text>
              </g>
            )}
          </svg>
          <p className={styles.visualCaption}>PHYSICS-INSPIRED SEMANTIC LANDSCAPE · STRUCTURAL ANALOGY ONLY</p>
        </div>
      </section>

      <footer className={styles.actionDock}>
        <div className={styles.progress} aria-label={`Prelude step ${step + 1} of 5`}>
          {STEP_COPY.map((item, index) => <i key={item.kicker} data-active={index <= step} />)}
        </div>
        <div className={styles.activeControl}>
          {step === 1 && (
            <label>
              <span>PERTURB “DIFFERENT” <output>{ambiguity < -16 ? "WEAKER" : ambiguity > 16 ? "STEEPER" : "UNRESOLVED"}</output></span>
              <input type="range" min="-100" max="100" value={ambiguity} onChange={(event) => setAmbiguity(Number(event.target.value))} aria-label="Move different from weaker to steeper" />
            </label>
          )}
          {step === 2 && (
            <label>
              <span>HIDDEN-CORRELATION PULL <output>{mass}%</output></span>
              <input type="range" min="0" max="100" value={mass} onChange={(event) => setMass(Number(event.target.value))} aria-label="Change the metaphorical hidden correlation pull" />
            </label>
          )}
          {step === 3 && <p>Same conditions. Same story. <b>Still zero evidence.</b></p>}
          {step === 4 && <p>The next page begins again at the phrase. <b>You will commit before any result appears.</b></p>}
          {step === 0 && <p>First, refuse the automatic answer. <b>Keep the meanings separate.</b></p>}
        </div>
        {step < 3 && <button type="button" onClick={advance}>{step === 0 ? "Reveal the possible meanings" : step === 1 ? "Show the hidden pull" : "Continue without testing"}</button>}
        {step === 3 && (
          <button type="button" onClick={() => { setReinforcement(1); advance(); }}>Make it sound more certain</button>
        )}
        {step === 4 && <Link className={styles.enterLab} href="/?demo=orbit-v1">Continue this guided example in NOETHER <b>→</b></Link>}
      </footer>

      <span className={styles.srOnly} aria-live="polite">
        Prelude step {step + 1}. Ambiguity {ambiguity}. Hidden-correlation pull {mass} percent.
        Reinforcement level {reinforcement}. {reinforcement ? "The route was repeated without adding evidence." : ""}
        {reducedMotion ? " Motion is reduced." : ""}
      </span>
    </main>
  );
}
