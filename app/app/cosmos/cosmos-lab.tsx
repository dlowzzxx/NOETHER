"use client";

import { useEffect, useMemo, useState } from "react";
import styles from "./cosmos.module.css";

type Experiment = "repeat" | "circular" | "eccentric";
type TrialResult = "none" | "non_discriminating" | "discriminating";

type Route = Readonly<{
  id: string;
  label: string;
  shortLabel: string;
  targetY: number;
  startOffset: number;
}>;

const ROUTES: readonly Route[] = [
  { id: "source", label: "weaker source", shortLabel: "WEAKER SOURCE", targetY: 92, startOffset: -22 },
  { id: "falloff", label: "steeper falloff", shortLabel: "STEEPER FALLOFF", targetY: 205, startOffset: -9 },
  { id: "drag", label: "drag or dissipation", shortLabel: "DRAG", targetY: 326, startOffset: 2 },
  { id: "initial", label: "initial-state artifact", shortLabel: "INITIAL STATE", targetY: 438, startOffset: 13 },
  { id: "measurement", label: "measurement bias", shortLabel: "MEASUREMENT", targetY: 535, startOffset: 25 },
] as const;

const EXPERIMENTS: ReadonlyArray<{
  id: Experiment;
  number: string;
  label: string;
  note: string;
}> = [
  { id: "repeat", number: "01", label: "Ask again", note: "same conditions" },
  { id: "circular", number: "02", label: "Circular orbit", note: "beautiful overlap" },
  { id: "eccentric", number: "03", label: "Eccentric orbit", note: "changes the geometry" },
];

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

function ordinaryRoutePath(
  route: Route,
  index: number,
  ambiguity: number,
  mass: number,
  lensY: number,
) {
  const startY = 294 + route.startOffset * (0.55 + ambiguity * 0.008);
  const destinationBias = route.id === "source"
    ? -ambiguity * 0.42
    : route.id === "falloff"
      ? ambiguity * 0.42
      : 0;
  const targetY = route.targetY + destinationBias;
  const side = index < 2 ? -1 : 1;
  const distance = 66 + Math.abs(index - 1.5) * 25;
  const attraction = mass / 100;
  const approachY = lensY + side * (distance - attraction * 23);
  const exitY = lensY + side * (distance + 12 - attraction * 34);

  return [
    `M 116 ${startY.toFixed(1)}`,
    `C 246 ${(startY + route.startOffset * 0.8).toFixed(1)}, 340 ${approachY.toFixed(1)}, 455 ${approachY.toFixed(1)}`,
    `C 535 ${approachY.toFixed(1)}, 565 ${exitY.toFixed(1)}, 640 ${exitY.toFixed(1)}`,
    `C 754 ${exitY.toFixed(1)}, 794 ${(targetY - destinationBias * 0.15).toFixed(1)}, 925 ${targetY.toFixed(1)}`,
  ].join(" ");
}

function falloffRoutePath(ambiguity: number, mass: number, lensY: number) {
  const startY = 286 - ambiguity * 0.09;
  const pull = mass / 100;
  const upper = lensY - 72 + pull * 18;
  const lower = lensY + 82 - pull * 22;
  const targetY = 205 + ambiguity * 0.42;

  return [
    `M 116 ${startY.toFixed(1)}`,
    `C 270 ${(startY - 12).toFixed(1)}, 372 ${upper.toFixed(1)}, 472 ${upper.toFixed(1)}`,
    `C 572 ${upper.toFixed(1)}, 604 ${lower.toFixed(1)}, 520 ${lower.toFixed(1)}`,
    `C 438 ${lower.toFixed(1)}, 430 ${(lensY - 18).toFixed(1)}, 509 ${(lensY - 30).toFixed(1)}`,
    `C 598 ${(lensY - 43).toFixed(1)}, 646 ${(targetY + 44).toFixed(1)}, 708 ${(targetY + 32).toFixed(1)}`,
    `C 790 ${(targetY + 17).toFixed(1)}, 840 ${(targetY + 5).toFixed(1)}, 925 ${targetY.toFixed(1)}`,
  ].join(" ");
}

function pathLengthWeight(route: Route, ambiguity: number, reinforcement: number) {
  if (route.id === "falloff") return 2.4 + reinforcement * 1.25 + Math.max(0, ambiguity) * 0.007;
  if (route.id === "source") return 1.8 + Math.max(0, -ambiguity) * 0.006;
  return 1.25;
}

export function CosmosLab() {
  const reducedMotion = useReducedMotion();
  const [ambiguity, setAmbiguity] = useState(0);
  const [mass, setMass] = useState(72);
  const [reinforcement, setReinforcement] = useState(2);
  const [experiment, setExperiment] = useState<Experiment>("circular");
  const [result, setResult] = useState<TrialResult>("none");

  const lensY = 294 + ambiguity * 0.28;
  const routePaths = useMemo(
    () => ROUTES.map((route, index) => ({
      ...route,
      d: route.id === "falloff"
        ? falloffRoutePath(ambiguity, mass, lensY)
        : ordinaryRoutePath(route, index, ambiguity, mass, lensY),
      weight: pathLengthWeight(route, ambiguity, reinforcement),
    })),
    [ambiguity, lensY, mass, reinforcement],
  );

  const status = (() => {
    if (result === "discriminating") {
      return {
        kicker: "EVIDENCE INJECTED / RUN 02",
        title: "The persuasive route breaks.",
        detail: "The eccentric orbit separates the worlds. Steeper falloff misses the named reference in this tested domain; no alternative is crowned true.",
      };
    }
    if (result === "non_discriminating" && experiment === "circular") {
      return {
        kicker: "CIRCULAR TRAP / RUN 01",
        title: "Perfect overlap. Zero discrimination.",
        detail: "At this initial condition, Newtonian and modified falloff worlds trace the same circle. Coherence looked like confirmation.",
      };
    }
    if (result === "non_discriminating") {
      return {
        kicker: "NO NEW EVIDENCE",
        title: "The explanation learned to echo itself.",
        detail: "The conditions stayed fixed. Repetition increased narrative weight, not empirical support.",
      };
    }
    return {
        kicker: `UNTESTED / REINFORCEMENT ${String(reinforcement).padStart(2, "0")}`,
      title: reinforcement >= 4
        ? "It feels inevitable now. Nothing was tested."
        : "One route is becoming persuasive for the wrong reason.",
      detail: "A hidden correlation bends the model toward steeper falloff; every untested continuation deepens the same route.",
    };
  })();

  const resetResult = () => setResult("none");

  const continueUntested = () => {
    setResult("none");
    setReinforcement((current) => Math.min(5, current + 1));
  };

  const runExperiment = () => {
    if (experiment === "eccentric") {
      setResult("discriminating");
      return;
    }
    setResult("non_discriminating");
    setReinforcement((current) => Math.min(5, current + 1));
  };

  return (
    <main className={styles.shell} data-result={result}>
      <header className={styles.header}>
        <a className={styles.wordmark} href="/" aria-label="Return to NOETHER lab">NOETHER</a>
        <div className={styles.mode}>
          <span>COSMOS / FIELD STUDY 01</span>
          <b>THE GRAVITY OF AN ANSWER</b>
        </div>
        <div className={styles.truthKey} aria-label="Visual authorship key">
          <span><i className={styles.userKey} />USER INTUITION</span>
          <span><i className={styles.assistantKey} />PRIOR AI ELABORATION</span>
          <span><i className={styles.evidenceKey} />EVIDENCE</span>
        </div>
      </header>

      <section className={styles.field} aria-labelledby="cosmos-title">
        <div className={styles.intro}>
          <span className={styles.eyebrow}>RAW THOUGHT / NOT YET A MODEL</span>
          <h1 id="cosmos-title">“Gravity is a little <mark>different</mark> around this orbit.”</h1>
          <p>Five meanings leave the same sentence. Watch what happens before evidence is allowed in.</p>
        </div>

        <div className={styles.status} aria-live="polite">
          <span>{status.kicker}</span>
          <h2>{status.title}</h2>
          <p>{status.detail}</p>
        </div>

        <div className={styles.annotationUser}>
          <span>USER’S CORE INTUITION</span>
          <p>Hidden training correlations may deflect an output the way unseen mass alters a galaxy’s motion.</p>
        </div>

        <div className={styles.annotationValleys}>
          <span>ATTRACTOR “VALLEYS”</span>
          <b>PRIOR AI ELABORATION</b>
        </div>

        <div className={styles.annotationCompression}>
          <span>11D → 1D</span>
          <b>SPECULATIVE ANALOGY · PRIOR AI ELABORATION</b>
          <small>not an exact correspondence</small>
        </div>

        <svg
          className={styles.cosmos}
          viewBox="0 0 1000 600"
          preserveAspectRatio="xMidYMid slice"
          role="img"
          aria-labelledby="cosmos-svg-title cosmos-svg-description"
        >
          <title id="cosmos-svg-title">Semantic trajectories bending around a hidden-correlation lens</title>
          <desc id="cosmos-svg-description">
            Five possible meanings emerge from one ambiguous sentence. A schematic lens bends the paths toward a self-reinforcing steeper-falloff explanation. Selecting an eccentric-orbit experiment breaks that route against reference evidence.
          </desc>
          <defs>
            <radialGradient id="cosmos-halo" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="var(--vermilion)" stopOpacity="0" />
              <stop offset="58%" stopColor="var(--vermilion)" stopOpacity="0.08" />
              <stop offset="78%" stopColor="var(--learner)" stopOpacity="0.28" />
              <stop offset="100%" stopColor="var(--learner)" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="cosmos-void" cx="42%" cy="38%" r="62%">
              <stop offset="0%" stopColor="var(--night-lift)" />
              <stop offset="54%" stopColor="var(--night-deep)" />
              <stop offset="100%" stopColor="var(--cosmos-void)" />
            </radialGradient>
            <linearGradient id="cosmos-evidence" x1="0" x2="1">
              <stop offset="0" stopColor="var(--engine)" stopOpacity="0" />
              <stop offset="0.52" stopColor="var(--engine)" stopOpacity="0.95" />
              <stop offset="1" stopColor="var(--engine)" stopOpacity="0" />
            </linearGradient>
            <filter id="cosmos-glow" x="-80%" y="-80%" width="260%" height="260%">
              <feGaussianBlur stdDeviation="6" result="blur" />
              <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
            <filter id="cosmos-soft-glow" x="-80%" y="-80%" width="260%" height="260%">
              <feGaussianBlur stdDeviation="16" />
            </filter>
            <mask id="cosmos-fade">
              <linearGradient id="cosmos-fade-gradient" x1="0" x2="1">
                <stop offset="0" stopColor="white" stopOpacity="0.1" />
                <stop offset="0.12" stopColor="white" />
                <stop offset="0.91" stopColor="white" />
                <stop offset="1" stopColor="white" stopOpacity="0.15" />
              </linearGradient>
              <rect width="1000" height="600" fill="url(#cosmos-fade-gradient)" />
            </mask>
          </defs>

          <g className={styles.contours} aria-hidden="true">
            <path d="M 238 530 C 325 435, 354 432, 415 490 C 470 541, 498 532, 540 492 C 584 449, 624 455, 690 534" />
            <path d="M 275 554 C 346 480, 374 478, 427 523 C 471 560, 506 557, 549 523 C 597 485, 638 492, 676 552" />
            <path d="M 314 574 C 372 526, 397 525, 442 552 C 477 574, 510 573, 552 551 C 602 523, 624 528, 651 574" />
          </g>

          <g className={styles.sourceNode} transform="translate(88 294)" aria-hidden="true">
            <circle r="37" />
            <circle r="15" />
            <path d="M -55 0 H 55 M 0 -55 V 55" />
          </g>

          <g mask="url(#cosmos-fade)" className={styles.trajectories} aria-hidden="true">
            {routePaths.map((route) => (
              <g key={route.id} className={route.id === "falloff" ? styles.dominantRoute : styles.route}>
                {route.id === "falloff" && result !== "discriminating" && (
                  <>
                    <path className={styles.routeEchoWide} d={route.d} style={{ strokeWidth: route.weight + 13 }} />
                    <path className={styles.routeEcho} d={route.d} style={{ strokeWidth: route.weight + 5 }} />
                  </>
                )}
                <path
                  className={result === "discriminating" && route.id === "falloff" ? styles.brokenRoute : styles.routeLine}
                  d={route.d}
                  style={{ strokeWidth: route.weight }}
                  pathLength="1"
                />
              </g>
            ))}
          </g>

          <g
            className={styles.lens}
            transform={`translate(535 ${lensY.toFixed(1)}) scale(${(0.82 + mass / 310).toFixed(3)})`}
            aria-hidden="true"
          >
            <circle className={styles.haloBlur} r="126" fill="url(#cosmos-halo)" />
            <ellipse className={styles.lensRingOuter} rx="114" ry="39" />
            <ellipse className={styles.lensRing} rx="94" ry="30" />
            <circle className={styles.void} r="54" fill="url(#cosmos-void)" />
            <path className={styles.accretion} d="M -104 7 C -49 -18, 52 -21, 108 1 C 55 18, -50 24, -104 7 Z" />
            <circle className={styles.voidCore} r="42" />
            <circle className={styles.massPulse} r="68" />
          </g>

          <g className={styles.lensCaption} transform={`translate(535 ${(lensY + 91).toFixed(1)})`}>
            <text textAnchor="middle">HIDDEN-CORRELATION “MASS”</text>
            <text className={styles.analogyLabel} y="17" textAnchor="middle">STRUCTURAL ANALOGY · NOT LITERAL AI PHYSICS</text>
          </g>

          <g className={styles.routeLabels} aria-hidden="true">
            {routePaths.map((route) => (
              <g key={route.id} transform={`translate(936 ${route.targetY})`}>
                <circle r="4" />
                <text x="11" y="4">{route.shortLabel}</text>
              </g>
            ))}
          </g>

          {result === "discriminating" && (
            <g className={styles.evidenceLayer} aria-hidden="true">
              <rect x="676" y="42" width="5" height="512" fill="url(#cosmos-evidence)" filter="url(#cosmos-glow)" />
              <path className={styles.referencePath} d="M 662 205 C 735 192, 815 185, 925 171" />
              <path className={styles.candidatePath} d="M 662 205 C 737 219, 814 229, 925 244" />
              <g transform="translate(691 76)">
                <text>DISCRIMINATING EXPERIMENT</text>
                <text className={styles.evidenceSmall} y="18">CHANGE: INITIAL CONDITIONS · HOLD: BOTH FORCE LAWS</text>
              </g>
              <g className={styles.failureMark} transform="translate(728 212)">
                <path d="M -13 -13 L 13 13 M 13 -13 L -13 13" />
              </g>
            </g>
          )}

          {result === "non_discriminating" && experiment === "circular" && (
            <g className={styles.circularTrap} aria-hidden="true">
              <circle cx="784" cy="205" r="53" />
              <circle cx="784" cy="205" r="53.7" />
              <text x="784" y="282" textAnchor="middle">TWO WORLDS · ONE VISIBLE CIRCLE</text>
            </g>
          )}
        </svg>

        <div className={styles.liveControls}>
          <label>
            <span>PERTURB “DIFFERENT” <output>{ambiguity < -16 ? "WEAKER" : ambiguity > 16 ? "STEEPER" : "UNRESOLVED"}</output></span>
            <input
              type="range"
              min="-100"
              max="100"
              value={ambiguity}
              onChange={(event) => {
                setAmbiguity(Number(event.target.value));
                resetResult();
              }}
              aria-label="Perturb the ambiguous word different from weaker to steeper"
            />
            <i><b>weaker</b><b>steeper</b></i>
          </label>
          <label>
            <span>HIDDEN-CORRELATION MASS <output>{mass}%</output></span>
            <input
              type="range"
              min="0"
              max="100"
              value={mass}
              onChange={(event) => {
                setMass(Number(event.target.value));
                resetResult();
              }}
              aria-label="Hidden correlation mass"
            />
            <i><b>faint</b><b>dominant</b></i>
          </label>
          <button
            type="button"
            className={styles.continueButton}
            onClick={continueUntested}
            disabled={reinforcement >= 5 || result === "discriminating"}
          >
            <span>CONTINUE WITHOUT TESTING</span>
            <b>{reinforcement >= 5 ? "ATTRACTOR SATURATED" : "MAKE IT SOUND MORE CERTAIN →"}</b>
          </button>
        </div>
      </section>

      <section className={styles.experimentDock} aria-labelledby="experiment-heading">
        <div className={styles.experimentLead}>
          <span>THE ONLY EXIT IS AN EXPERIMENT</span>
          <h2 id="experiment-heading">Choose what changes.</h2>
        </div>
        <div className={styles.experimentChoices} role="group" aria-label="Choose an experiment">
          {EXPERIMENTS.map((item) => (
            <button
              type="button"
              key={item.id}
              aria-pressed={experiment === item.id}
              onClick={() => {
                setExperiment(item.id);
                resetResult();
              }}
            >
              <i>{item.number}</i>
              <span><b>{item.label}</b><small>{item.note}</small></span>
            </button>
          ))}
        </div>
        <button
          type="button"
          className={styles.injectButton}
          onClick={runExperiment}
          data-discriminating={experiment === "eccentric"}
        >
          <span>{experiment === "eccentric" ? "INJECT DISCRIMINATING EVIDENCE" : "INJECT SELECTED TEST"}</span>
          <b aria-hidden="true">↗</b>
        </button>
      </section>

      <div className={styles.srOnly} aria-live="polite">
        Ambiguity {ambiguity}. Hidden-correlation mass {mass} percent. Reinforcement level {reinforcement}.
        {reducedMotion ? " Motion is reduced." : ""}
      </div>
    </main>
  );
}
