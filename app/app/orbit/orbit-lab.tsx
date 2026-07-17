"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { assertFixedPinnExport, type FixedPinnExport } from "@/lib/conservation";
import {
  BROKEN_EARTH_CASE_SCENARIO,
  FITTED_HIGH_E_SCENARIO,
  ORBIT_SCENARIOS,
  buildReferenceBundle,
  comparisonMetrics,
  earthRadiusNormalized,
  evaluatePriorPinn,
  type InitialStateSource,
  type OrbitOverlays,
  type OrbitScenarioPack,
  type OrbitState,
  type Point2,
  type PriorPinnRun,
  type ReferenceBundle,
} from "@/lib/orbit";
import { DESIGN_CSS_VARIABLES } from "@/lib/design/tokens";
import { CourseRail } from "@/components/course/course-rail";
import { OrbitWorld } from "./orbit-world";
import { LawDuelLab } from "./law-duel-lab";
import styles from "./orbit.module.css";

const DEFAULT_OVERLAYS: OrbitOverlays = {
  errorVectors: true,
  trainingSupport: true,
  collocationPolicy: false,
  domain: true,
  learnerArc: true,
};
const ORBIT_TUTORIAL_KEY = "noether.tutorial.orbit.v1";

function OrbitCaseIntro({ onInvestigate, onDuel }: {
  readonly onInvestigate: () => void;
  readonly onDuel: () => void;
}) {
  return <main className={styles.caseIntro} style={DESIGN_CSS_VARIABLES}>
    <section className={styles.caseStory}>
      <span>ACT III · CASE FILE №1 · THIS ACTUALLY HAPPENED</span>
      <h1>The AI looked wrong.<br /><b>The answer sheet was worse.</b></h1>
      <p>In June, an orbit AI went viral. This week we audited the saved artifacts. The “correct” reference path cut <strong>3,197 km inside Earth</strong> and missed the true path by <strong>1,463 km</strong>. The corrected model endpoint was off by about <strong>1 km</strong>.</p>
      <blockquote>The student was fine. The answer sheet was wrong.</blockquote>
      <p className={styles.casePurpose}>Every internal check could look respectable while the physical domain was impossible. Only comparing the test itself against reality caught the broken authority.</p>
      <div className={styles.caseIntroActions}>
        <button type="button" onClick={onInvestigate}>INVESTIGATE THE CASE</button>
        <button type="button" onClick={onDuel}>SKIP TO THE LAW DUEL</button>
      </div>
    </section>
    <figure className={styles.caseDiagram}>
      <svg viewBox="0 0 760 560" role="img" aria-labelledby="case-diagram-title case-diagram-desc">
        <title id="case-diagram-title">Broken Earth benchmark compared with the corrected orbit</title>
        <desc id="case-diagram-desc">A red reference path crosses deep inside Earth while the corrected lime path remains near the paper-trusted orbit outside the planet.</desc>
        <defs>
          <radialGradient id="earth-glow"><stop offset="0" stopColor="#163847" /><stop offset="1" stopColor="#07141a" /></radialGradient>
          <filter id="soft-glow"><feGaussianBlur stdDeviation="6" result="blur" /><feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        </defs>
        <circle cx="380" cy="300" r="156" fill="url(#earth-glow)" stroke="#7192ff" strokeWidth="3" />
        <path d="M224 300 A156 156 0 0 1 536 300" fill="none" stroke="#335e70" strokeWidth="2" />
        <path d="M150 122 C 640 62, 660 428, 180 472 C 70 410, 86 205, 150 122" fill="none" stroke="#d7f542" strokeWidth="4" filter="url(#soft-glow)" />
        <path d="M158 142 C 610 80, 530 312, 380 304 C 220 296, 118 352, 158 142" fill="none" stroke="#ff715b" strokeWidth="5" strokeDasharray="12 10" />
        <circle cx="380" cy="304" r="9" fill="#ff715b" />
        <line x1="380" y1="304" x2="580" y2="390" stroke="#ff715b" strokeWidth="2" />
        <text x="592" y="390" fill="#ff715b" fontSize="20">REFERENCE PATH</text>
        <text x="592" y="418" fill="#ffb0a4" fontSize="17">3,197 km underground</text>
        <line x1="565" y1="128" x2="650" y2="86" stroke="#d7f542" strokeWidth="2" />
        <text x="414" y="56" fill="#d7f542" fontSize="20">CORRECTED MODEL · ~1 km endpoint miss</text>
        <text x="380" y="294" fill="#f2eee4" fontSize="18" textAnchor="middle">EARTH</text>
        <text x="380" y="324" fill="#8fa0ab" fontSize="15" textAnchor="middle">A satellite cannot orbit here.</text>
      </svg>
      <figcaption><span className={styles.referenceKey}>BROKEN “ANSWER”</span><span className={styles.modelKey}>CORRECTED MODEL</span><span>DIAGRAM · SAVED-ARTIFACT AUDIT</span></figcaption>
    </figure>
  </main>;
}

function cloneState(state: OrbitState): OrbitState {
  return { x: state.x, y: state.y, vx: state.vx, vy: state.vy };
}

function keepAwayFromPointMassSingularity(state: OrbitState): OrbitState {
  const radius = Math.hypot(state.x, state.y);
  if (radius >= 0.05) return state;
  const angle = radius > 1e-9 ? Math.atan2(state.y, state.x) : 0;
  return { ...state, x: Math.cos(angle) * 0.05, y: Math.sin(angle) * 0.05 };
}

function format(value: number | null, digits = 3): string {
  if (value === null || !Number.isFinite(value)) return "—";
  return value.toLocaleString(undefined, { maximumFractionDigits: digits });
}

function normalizedToKm(value: number | null, scenario: OrbitScenarioPack): number | null {
  return value === null ? null : value * scenario.semiMajorAxisM / 1000;
}

function OrbitCaseFile({ onBack }: { readonly onBack: () => void }) {
  const [priorModel, setPriorModel] = useState<FixedPinnExport | null>(null);
  const [priorLoadError, setPriorLoadError] = useState<string | null>(null);
  const [scenarioId, setScenarioId] = useState(BROKEN_EARTH_CASE_SCENARIO.id);
  const scenario = useMemo(
    () => ORBIT_SCENARIOS.find((candidate) => candidate.id === scenarioId) ?? BROKEN_EARTH_CASE_SCENARIO,
    [scenarioId],
  );
  const [initialState, setInitialState] = useState<OrbitState>(() => cloneState(BROKEN_EARTH_CASE_SCENARIO.initialState));
  const [initialStateSource, setInitialStateSource] = useState<InitialStateSource>(BROKEN_EARTH_CASE_SCENARIO.initialStateSource);
  const [referenceMode, setReferenceMode] = useState<ReferenceBundle["mode"]>("trusted");
  const [overlays, setOverlays] = useState<OrbitOverlays>(DEFAULT_OVERLAYS);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [experimentStarted, setExperimentStarted] = useState(false);
  const [tutorialStep, setTutorialStep] = useState<0 | 1 | 2 | null>(null);
  const [speed, setSpeed] = useState<1 | 4>(1);
  const [drawing, setDrawing] = useState(false);
  const [learnerArc, setLearnerArc] = useState<readonly Point2[]>([]);
  const [predictionPoint, setPredictionPoint] = useState<Point2>(() => ({
    x: BROKEN_EARTH_CASE_SCENARIO.initialState.x,
    y: BROKEN_EARTH_CASE_SCENARIO.initialState.y,
  }));
  const lastFrame = useRef<number | null>(null);

  const reference = useMemo(
    () => buildReferenceBundle(initialState, scenario, referenceMode),
    [initialState, referenceMode, scenario],
  );
  const prior = useMemo<PriorPinnRun>(() => {
    if (priorLoadError) return {
      status: "unavailable",
      code: "MODEL_LOAD_FAILED",
      modelLabel: "Prior direct t-to-state PINN",
      explanation: priorLoadError,
    };
    if (!priorModel) return {
      status: "loading",
      code: "MODEL_LOADING",
      modelLabel: "Prior direct t-to-state PINN",
      explanation: "Loading the checked-in frozen weights from this site.",
    };
    return evaluatePriorPinn(priorModel, { scenarioId, initialState, initialStateSource });
  }, [initialState, initialStateSource, priorLoadError, priorModel, scenarioId]);
  const supportRun = useMemo(() => priorModel ? evaluatePriorPinn(priorModel, {
      scenarioId: FITTED_HIGH_E_SCENARIO.id,
      initialState: FITTED_HIGH_E_SCENARIO.initialState,
      initialStateSource: "frozen_export",
    }) : null,
    [priorModel],
  );
  if (supportRun && supportRun.status !== "ready") throw new Error("FROZEN_SUPPORT_TRACE_UNAVAILABLE");

  const lastIndex = reference.primary.samples.length - 1;
  const metrics = useMemo(
    () => comparisonMetrics(reference.primary, prior, initialState, index),
    [index, initialState, prior, reference.primary],
  );
  const referenceSample = reference.primary.samples[Math.min(index, lastIndex)];
  const priorSample = prior.status === "ready" ? prior.trace.samples[Math.min(index, prior.trace.samples.length - 1)] : null;
  const physicalDomain = reference.primary.physicalDomain;
  const referenceAuditKm = normalizedToKm(reference.maxNumericalVsAnalytic, scenario);

  useEffect(() => {
    let cancelled = false;
    let nextStep: 0 | null = null;
    try {
      if (window.localStorage.getItem(ORBIT_TUTORIAL_KEY) !== "dismissed") nextStep = 0;
    } catch {
      nextStep = 0;
    }
    queueMicrotask(() => { if (!cancelled) setTutorialStep(nextStep); });
    return () => { cancelled = true; };
  }, []);

  const dismissTutorial = () => {
    try {
      window.localStorage.setItem(ORBIT_TUTORIAL_KEY, "dismissed");
    } catch {
      // Persistence is optional; the experiment remains available without storage.
    }
    setTutorialStep(null);
  };

  useEffect(() => {
    let cancelled = false;
    fetch("/data/pinn/models/highly_elliptical.v1.json")
      .then((response) => {
        if (!response.ok) throw new Error(`Frozen weights returned HTTP ${response.status}.`);
        return response.json() as Promise<unknown>;
      })
      .then((payload) => {
        const model = payload as FixedPinnExport;
        assertFixedPinnExport(model);
        if (!cancelled) setPriorModel(model);
      })
      .catch((error: unknown) => {
        if (!cancelled) setPriorLoadError(error instanceof Error ? error.message : "Frozen weights could not be loaded.");
      });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    const visibility = () => {
      if (document.visibilityState === "hidden") setPlaying(false);
    };
    document.addEventListener("visibilitychange", visibility);
    return () => document.removeEventListener("visibilitychange", visibility);
  }, []);

  useEffect(() => {
    if (!playing) {
      lastFrame.current = null;
      return;
    }
    let animationFrame = 0;
    const tick = (now: number) => {
      const previous = lastFrame.current ?? now;
      const elapsed = Math.min(80, now - previous);
      const advance = Math.max(1, Math.floor(elapsed / 18) * speed);
      if (elapsed >= 15) {
        setIndex((current) => {
          const next = Math.min(lastIndex, current + advance);
          if (next >= lastIndex) setPlaying(false);
          return next;
        });
        lastFrame.current = now;
      }
      animationFrame = requestAnimationFrame(tick);
    };
    animationFrame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animationFrame);
  }, [lastIndex, playing, speed]);

  const selectScenario = (id: string) => {
    const next = ORBIT_SCENARIOS.find((candidate) => candidate.id === id);
    if (!next) return;
    setScenarioId(next.id);
    setInitialState(cloneState(next.initialState));
    setInitialStateSource(next.initialStateSource);
    setReferenceMode("trusted");
    setIndex(0);
    setPlaying(false);
    setDrawing(false);
    setLearnerArc([]);
    setPredictionPoint({ x: next.initialState.x, y: next.initialState.y });
  };

  const modifyInitialState = (state: OrbitState) => {
    setInitialState(keepAwayFromPointMassSingularity(state));
    setInitialStateSource("learner_modified");
    setIndex(0);
    setPlaying(false);
  };

  const reset = () => {
    setInitialState(cloneState(scenario.initialState));
    setInitialStateSource(scenario.initialStateSource);
    setReferenceMode("trusted");
    setIndex(0);
    setPlaying(false);
    setDrawing(false);
    setLearnerArc([]);
    setPredictionPoint({ x: scenario.initialState.x, y: scenario.initialState.y });
  };

  const toggleOverlay = (key: keyof OrbitOverlays) => {
    setOverlays((current) => ({ ...current, [key]: !current[key] }));
  };

  const launch = () => {
    setDrawing(false);
    setExperimentStarted(true);
    setTutorialStep((current) => current === 0 ? 1 : current);
    if (index >= lastIndex) setIndex(0);
    setPlaying((current) => !current);
  };

  const preciseControl = (
    key: keyof OrbitState,
    value: number,
  ) => modifyInitialState({ ...initialState, [key]: value });

  return (
    <main className={styles.lab} style={DESIGN_CSS_VARIABLES} data-domain={physicalDomain} data-prior-status={prior.status} data-started={experimentStarted}>
      <header className={styles.topbar}>
        <Link href="/" className={styles.wordmark} aria-label="NOETHER Curiosity Engine home">
          <b>NOETHER</b><span>Curiosity Engine</span>
        </Link>
        <div className={styles.routeTitle}><span>CASE FILE №1</span><b>Catch the broken benchmark</b></div>
        <div className={styles.caseActions}>
          <button type="button" onClick={onBack}>Return to law duel</button>
          <div className={styles.statusPill} data-status={!experimentStarted ? "sealed" : physicalDomain === "exterior" ? "good" : "danger"}>
            {!experimentStarted ? "CASE SEALED" : physicalDomain === "exterior" ? "ABOVE EARTH" : "CROSSES EARTH"}
          </div>
        </div>
      </header>

      <section className={styles.instrument}
        aria-labelledby={experimentStarted ? undefined : "orbit-question"}
        aria-label={experimentStarted ? "Orbit model comparison" : undefined}>
        <div className={styles.worldPane}>
          {!experimentStarted && <div className={styles.questionPlate}>
            <span>CASE FILE №1 · THIS ACTUALLY HAPPENED</span>
            <h1 id="orbit-question">The AI looked wrong. The benchmark was worse.</h1>
            <p>June 2026: the reference missed by 1,463 km and put periapsis 3,197 km inside Earth. The corrected model endpoint missed by about 1 km. Launch the case. Catch the broken authority.</p>
            {tutorialStep === 0 && <button type="button" onClick={dismissTutorial}>SKIP 3-BEAT GUIDE</button>}
          </div>}

          {supportRun?.status === "ready" ? <OrbitWorld
            reference={reference.primary}
            prior={prior.status === "ready" ? prior.trace : null}
            supportTrace={supportRun.trace}
            initialState={initialState}
            earthRadius={earthRadiusNormalized(scenario)}
            index={index}
            overlays={overlays}
            editable
            drawing={drawing}
            learnerArc={learnerArc}
            instrumentsVisible={experimentStarted}
            onInitialStateChange={modifyInitialState}
            onLearnerArcChange={setLearnerArc}
          /> : <div className={styles.modelLoading} role="status">Loading the prior orbit movie…</div>}

          {experimentStarted && <div className={styles.metricHud} aria-label="Live measurements">
            <div><span>AI VS PHYSICS</span><b>{format(normalizedToKm(metrics.currentPositionError, scenario), 2)} km</b></div>
            <div><span>PHYSICS ENERGY DRIFT</span><b>{format(metrics.currentReferenceEnergyDriftPct, 4)}%</b></div>
            <div><span>OLD AI MOMENTUM DRIFT</span><b>{format(metrics.currentPriorMomentumDriftPct, 4)}%</b></div>
            <div><span>GRAVITY-LAW ERROR</span><b>{format(metrics.currentResidualNorm, 4)}</b></div>
          </div>}

          {experimentStarted && tutorialStep !== null && tutorialStep > 0 && <aside className={styles.orbitTutorial} role="status" aria-live="polite">
            <button type="button" onClick={dismissTutorial}>SKIP GUIDE</button>
            <span>CASE GUIDE · {tutorialStep + 1} / 3</span>
            <h2>{tutorialStep === 1 ? "The path crossed Earth. Open section 04." : "Now compare the only movie this AI could actually replay."}</h2>
            <p>{tutorialStep === 1 ? "Open “04 · Test the test itself.” The invalid benchmark is the lesson, not an AI failure score." : "Use the comparison button inside section 04. The old model accepts time, not a new launch."}</p>
          </aside>}

          <div className={styles.transport} data-started={experimentStarted} aria-label="Orbit playback">
            <button className={styles.launchButton} type="button" onClick={launch}>
              {playing ? "Pause" : !experimentStarted ? "Open case file" : index === 0 || index === lastIndex ? "Launch" : "Resume"}
            </button>
            {experimentStarted && <>
              <button type="button" onClick={() => { setPlaying(false); setIndex((current) => Math.min(lastIndex, current + 1)); }}>Step</button>
              <button type="button" onClick={reset}>Reset</button>
              <label className={styles.scrubber}>
              <span>Orbit {format(index / lastIndex * 100, 1)}%</span>
              <input
                aria-label="Scrub orbit time"
                type="range"
                min="0"
                max={lastIndex}
                value={index}
                onChange={(event) => { setPlaying(false); setIndex(Number(event.target.value)); }}
              />
              </label>
              <label className={styles.speedControl}>
              <span>Rate</span>
              <select value={speed} onChange={(event) => setSpeed(Number(event.target.value) as 1 | 4)}>
                <option value="1">1×</option>
                <option value="4">4×</option>
              </select>
              </label>
            </>}
          </div>
        </div>

        {experimentStarted && <aside className={styles.controlPanel} aria-label="Experiment controls and evidence">
          <details className={styles.controlSection}>
            <summary className={styles.sectionHeading}><span>01</span><b>Choose another launch</b></summary>
            <label className={styles.selectLabel}>
              <span>Scenario</span>
              <select value={scenarioId} onChange={(event) => selectScenario(event.target.value)}>
                {ORBIT_SCENARIOS.map((candidate) => (
                  <option key={candidate.id} value={candidate.id}>{candidate.label}</option>
                ))}
              </select>
            </label>
            <p className={styles.microcopy}>{scenario.teachingNote}</p>
          </details>

          <section className={styles.modelCard} data-status={prior.status} aria-live="polite">
            <span>Old AI orbit predictor</span>
            <p>A physics-informed neural network (PINN) was trained to replay one orbit from time alone.</p>
            {prior.status === "ready" ? (
              <><b>Its saved movie is available</b><p>{prior.limitation}</p></>
            ) : prior.status === "refused" ? (
              <><b>It cannot accept this launch</b><code>{prior.code}</code><p>{prior.explanation}</p></>
            ) : prior.status === "loading" ? (
              <><b>Loading its saved model</b><code>{prior.code}</code><p>{prior.explanation}</p></>
            ) : <><b>Its saved model is unavailable</b><code>{prior.code}</code><p>{prior.explanation}</p></>}
          </section>

          {scenarioId === BROKEN_EARTH_CASE_SCENARIO.id && <section className={styles.caseVerdict} role="status">
            <span>THE BROKEN LINK</span>
            <b>REFERENCE GEOMETRY INVALID</b>
            <p>The June artifact’s coarse reference ended 1,463.753 km from the analytic orbit and placed periapsis 3,197.18 km below Earth’s surface. The corrected saved-model endpoint miss was 1.012 km. Those are audit results from the saved artifacts—not a live model score on this unsupported launch.</p>
            <div><span>ACT III RECEIPT · YOU NOW KNOW</span><b>A test can be internally precise and physically impossible.</b><p>Audit the answer sheet before using it to judge the learner.</p></div>
          </section>}

          <details className={styles.metricDefinitions}>
            <summary>What do these measurements mean?</summary>
            <dl>
              <div><dt>AI vs physics</dt><dd>Position error: the distance between the old AI movie and the trusted orbit.</dd></div>
              <div><dt>Physics energy drift</dt><dd>Relative change in specific orbital energy (ΔE) inside the numerical reference.</dd></div>
              <div><dt>Old AI momentum drift</dt><dd>Relative change in specific angular momentum (Δh) along the PINN movie.</dd></div>
              <div><dt>Gravity-law error</dt><dd>The ordinary differential equation (ODE) residual norm: how far the movie misses the stated gravity law.</dd></div>
            </dl>
          </details>

          <details className={styles.controlSection}>
            <summary className={styles.sectionHeading}><span>02</span><b>What was actually saved</b></summary>
            <label className={styles.selectLabel}>
              <span>Saved version</span>
              <select value="final-export" onChange={() => undefined}>
                <option value="final-export">Final saved model · directly measured</option>
                <option disabled>No earlier training snapshots were saved</option>
              </select>
            </label>
            <p className={styles.microcopy}>We do not invent missing training stages or replay them as measurements.</p>
          </details>

          <details className={styles.preciseControls}>
            <summary>Precise launch controls</summary>
            {(["x", "y", "vx", "vy"] as const).map((key) => (
              <label key={key}>
                <span>{key === "x" ? "Position X" : key === "y" ? "Position Y" : key === "vx" ? "Velocity X" : "Velocity Y"}</span>
                <input
                  type="range"
                  min={key === "x" || key === "y" ? -2.5 : -4.5}
                  max={key === "x" || key === "y" ? 2.5 : 4.5}
                  step="0.01"
                  value={initialState[key]}
                  onChange={(event) => preciseControl(key, Number(event.target.value))}
                />
                <output>{format(initialState[key], 3)}</output>
              </label>
            ))}
          </details>

          <details className={styles.controlSection}>
            <summary className={styles.sectionHeading}><span>03</span><b>Look closer</b></summary>
            <div className={styles.toggleGrid}>
              {([
                ["errorVectors", "Show where the AI misses"],
                ["trainingSupport", "Show the AI's learned orbit"],
                ["collocationPolicy", "Estimate training sample points"],
                ["domain", "Show Earth safety rings"],
              ] as const).map(([key, label]) => (
                <button key={key} type="button" aria-pressed={overlays[key]} onClick={() => toggleOverlay(key)}>{label}</button>
              ))}
            </div>
            {overlays.collocationPolicy && (
              <p className={styles.policyWarning}>This is only a reconstruction of the training sampling policy; the exact random training batches were not preserved.</p>
            )}
            <button
              className={styles.drawButton}
              type="button"
              aria-pressed={drawing}
              onClick={() => { setDrawing((current) => !current); setPlaying(false); setIndex(0); }}
            >
              {drawing ? "Finish my arc" : learnerArc.length ? "Redraw my next arc" : "Draw where I think it goes"}
            </button>
            <details className={styles.predictionControls}>
              <summary>Build my prediction with a keyboard</summary>
              <p>Choose the next point yourself, then add it to your pink path.</p>
              {(["x", "y"] as const).map((axis) => (
                <label key={axis}>
                  <span>{axis === "x" ? "Next point: left / right" : "Next point: down / up"}</span>
                  <input
                    aria-label={axis === "x" ? "Prediction point horizontal position" : "Prediction point vertical position"}
                    type="range"
                    min="-2.5"
                    max="2.5"
                    step="0.05"
                    value={predictionPoint[axis]}
                    onChange={(event) => setPredictionPoint((current) => ({ ...current, [axis]: Number(event.target.value) }))}
                  />
                  <output>{format(predictionPoint[axis], 2)}</output>
                </label>
              ))}
              <div>
                <button
                  type="button"
                  onClick={() => {
                    setPlaying(false);
                    setDrawing(false);
                    setLearnerArc((current) => [...current, predictionPoint].slice(-240));
                  }}
                >Add this point</button>
                <button type="button" onClick={() => setLearnerArc([])} disabled={learnerArc.length === 0}>Clear my prediction</button>
              </div>
            </details>
          </details>

          <details className={styles.sabotageSection} onToggle={(event) => {
            if (event.currentTarget.open) setTutorialStep((current) => current === 1 ? 2 : current);
          }}>
            <summary className={styles.sectionHeading}><span>04</span><b>Test the test itself</b></summary>
            <button
              type="button"
              aria-pressed={referenceMode === "coarse_sabotage"}
              onClick={() => { setReferenceMode((current) => current === "trusted" ? "coarse_sabotage" : "trusted"); setIndex(0); setPlaying(false); }}
            >
              {referenceMode === "trusted" ? "Make the physics calculation too coarse" : "Restore the trusted physics calculation"}
            </button>
            <button type="button" onClick={() => {
              selectScenario(scenarioId === BROKEN_EARTH_CASE_SCENARIO.id ? FITTED_HIGH_E_SCENARIO.id : BROKEN_EARTH_CASE_SCENARIO.id);
              if (tutorialStep === 2) dismissTutorial();
            }}>{scenarioId === BROKEN_EARTH_CASE_SCENARIO.id ? "Compare the movie the AI actually learned" : "Reopen case file №1"}</button>
            <p>{reference.limitation}</p>
            <dl>
              <div><dt>Physics cross-check</dt><dd>{format(referenceAuditKm, 3)} km max</dd></div>
              <div><dt>Calculation steps</dt><dd>{reference.numericalSteps.toLocaleString()}</dd></div>
              <div><dt>Can we judge the AI?</dt><dd>{physicalDomain === "intersects_earth"
                ? "NO · TEST INVALID"
                : prior
                  ? "YES · COMPARE"
                  : "NO · AI HAS NO PREDICTION"}</dd></div>
            </dl>
          </details>

          <details className={styles.evidenceDrawer}>
            <summary>How this comparison was made</summary>
            <table>
              <caption>Exact normalized state · provenance</caption>
              <thead><tr><th>Lane</th><th>x</th><th>y</th><th>vx</th><th>vy</th></tr></thead>
              <tbody>
                <tr><th>Physics reference</th><td>{format(referenceSample.state.x)}</td><td>{format(referenceSample.state.y)}</td><td>{format(referenceSample.state.vx)}</td><td>{format(referenceSample.state.vy)}</td></tr>
                <tr><th>Prior PINN (old AI)</th><td>{format(priorSample?.state.x ?? null)}</td><td>{format(priorSample?.state.y ?? null)}</td><td>{format(priorSample?.state.vx ?? null)}</td><td>{format(priorSample?.state.vy ?? null)}</td></tr>
              </tbody>
            </table>
            <p>The cyan reference uses analytic Kepler mechanics and an independent high-resolution Velocity Verlet cross-check. The amber lane runs the OWNER-built frozen PINN weights in this browser. This is synthetic two-body mechanics, not observational telemetry.</p>
          </details>
        </aside>}
      </section>
    </main>
  );
}

export function OrbitLab() {
  const [surface, setSurface] = useState<"intro" | "duel" | "case-file">("intro");
  return <>
    <CourseRail active="case" />
    {surface === "intro"
      ? <OrbitCaseIntro onInvestigate={() => setSurface("case-file")} onDuel={() => setSurface("duel")} />
      : surface === "duel"
        ? <LawDuelLab onOpenCaseFile={() => setSurface("case-file")} />
        : <OrbitCaseFile onBack={() => setSurface("duel")} />}
  </>;
}
