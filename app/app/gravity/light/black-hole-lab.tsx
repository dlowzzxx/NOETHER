"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CourseRail } from "@/components/course/course-rail";
import { DESIGN_CSS_VARIABLES } from "@/lib/design/tokens";
import {
  SCHWARZSCHILD_LIGHT_FACTS,
  simulateSchwarzschildLightRay,
  type LightRayTrace,
} from "@/lib/gravity";
import { startVisibilitySafeLoop } from "@/lib/qa/visibility-safe-loop";
import { BlackHoleCanvas } from "./black-hole-canvas";
import { AlcubierreCounterfactual } from "./alcubierre-counterfactual";
import { HawkingFuture } from "./hawking-future";
import {
  InformationParadox,
  type InformationChannel,
  type InformationMessage,
} from "./information-paradox";
import { PenroseDescent, type SignalMode } from "./penrose-descent";
import {
  RelativisticRenderer,
  type KerrDisplayMode,
  type RelativisticView,
} from "./relativistic-renderer";
import styles from "./black-hole.module.css";

type Chapter = "approach" | "choice" | "penrose" | "hawking" | "paradox" | "bender";
type PenroseStep = "entering" | "inside" | "signal-done" | "endpoint" | "complete";

const CHAPTERS: readonly Readonly<{ id: Chapter; number: string; title: string }>[] = [
  { id: "approach", number: "01", title: "APPROACH" },
  { id: "choice", number: "02", title: "LAST EXIT" },
  { id: "penrose", number: "03", title: "INSIDE" },
  { id: "hawking", number: "04", title: "HAWKING" },
  { id: "paradox", number: "05", title: "PARADOX" },
  { id: "bender", number: "06", title: "BEND LIGHT" },
];

const FACTS = {
  disk: ["ACCRETION DISK", "Hot matter remains outside the horizon. The far side appears above and below because its light bends around the hole."],
  shadow: ["CAPTURE SHADOW", "The black center is an apparent capture region, not a photograph of a hard surface. Its edge is larger than the horizon."],
  sphere: ["PHOTON REGION", "A spinning Kerr hole has a family of unstable spherical light orbits rather than one Schwarzschild sphere. Near-trapped paths build repeated images at the critical curve."],
} as const;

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
  const reducedMotion = useReducedMotion();
  const [chapter, setChapter] = useState<Chapter>("approach");
  const [view, setView] = useState<RelativisticView>("approach");
  const [motionProgress, setMotionProgress] = useState(0);
  const motionProgressRef = useRef(0);
  const [paused, setPaused] = useState(false);
  const [exposure, setExposure] = useState(1.25);
  const [displayMode, setDisplayMode] = useState<KerrDisplayMode>("cinema");
  const [renderer, setRenderer] = useState<"webgl2" | "canvas2d">("webgl2");
  const [fact, setFact] = useState<keyof typeof FACTS | null>(null);
  const [choiceOutcome, setChoiceOutcome] = useState<"retreated" | null>(null);
  const [penroseStep, setPenroseStep] = useState<PenroseStep>("entering");
  const [descentProgress, setDescentProgress] = useState(.28);
  const [signal, setSignal] = useState<SignalMode>("none");
  const [signalProgress, setSignalProgress] = useState(0);
  const [showSpeculation, setShowSpeculation] = useState(false);
  const [showWarp, setShowWarp] = useState(false);
  const [warpSpeedC, setWarpSpeedC] = useState(1.6);
  const [showWarpReturn, setShowWarpReturn] = useState(false);
  const [massSolar, setMassSolar] = useState(1);
  const [evaporationRunning, setEvaporationRunning] = useState(false);
  const [evaporationProgress, setEvaporationProgress] = useState(0);
  const [showCartoon, setShowCartoon] = useState(false);
  const [informationMessage, setInformationMessage] = useState<InformationMessage>("triangle");
  const [informationChannel, setInformationChannel] = useState<InformationChannel>("thermal");
  const [informationProgress, setInformationProgress] = useState(.04);
  const [informationRunning, setInformationRunning] = useState(false);
  const [showIsland, setShowIsland] = useState(false);
  const [impactParameterRs, setImpactParameterRs] = useState(3.4);
  const [traces, setTraces] = useState<readonly LightRayTrace[]>([]);

  const beginView = useCallback((nextView: RelativisticView) => {
    motionProgressRef.current = 0;
    setMotionProgress(0);
    setView(nextView);
    setPaused(false);
  }, []);

  useEffect(() => { motionProgressRef.current = motionProgress; }, [motionProgress]);

  useEffect(() => {
    if (paused || view === "decision") return;
    const duration = view === "approach" ? 18_000 : view === "retreat" ? 7_000 : 9_000;
    if (reducedMotion) {
      motionProgressRef.current = 1;
      queueMicrotask(() => setMotionProgress(1));
      return;
    }
    const base = motionProgressRef.current;
    const startedAt = performance.now();
    let finished = false;
    return startVisibilitySafeLoop((now) => {
      const next = Math.min(1, base + (now - startedAt) / duration);
      motionProgressRef.current = next;
      setMotionProgress(next);
      if (next < 1 || finished) return;
      finished = true;
      queueMicrotask(() => {
        if (view === "approach") {
          setChapter("choice");
          setView("decision");
          setMotionProgress(1);
        } else if (view === "retreat") {
          setChoiceOutcome("retreated");
          setView("decision");
          setMotionProgress(1);
        } else {
          setChapter("penrose");
          setPenroseStep("entering");
          setDescentProgress(.28);
        }
      });
    });
  }, [paused, reducedMotion, view]);

  useEffect(() => {
    if (chapter !== "penrose" || paused) return;
    if (penroseStep !== "entering" && penroseStep !== "endpoint") return;
    const startValue = penroseStep === "entering" ? .28 : .72;
    const endValue = penroseStep === "entering" ? .72 : 1;
    if (reducedMotion) {
      queueMicrotask(() => {
        setDescentProgress(endValue);
        setPenroseStep(penroseStep === "entering" ? "inside" : "complete");
      });
      return;
    }
    const startedAt = performance.now();
    const duration = penroseStep === "entering" ? 7_500 : 4_500;
    let finished = false;
    return startVisibilitySafeLoop((now) => {
      const linear = Math.min(1, (now - startedAt) / duration);
      const eased = linear * linear * (3 - 2 * linear);
      setDescentProgress(startValue + (endValue - startValue) * eased);
      if (linear < 1 || finished) return;
      finished = true;
      queueMicrotask(() => setPenroseStep(penroseStep === "entering" ? "inside" : "complete"));
    });
  }, [chapter, paused, penroseStep, reducedMotion]);

  useEffect(() => {
    if (chapter !== "penrose" || signal === "none" || paused) return;
    if (reducedMotion) {
      queueMicrotask(() => {
        setSignalProgress(1);
        setPenroseStep("signal-done");
      });
      return;
    }
    const startedAt = performance.now();
    let finished = false;
    return startVisibilitySafeLoop((now) => {
      const next = Math.min(1, (now - startedAt) / 2_800);
      setSignalProgress(next);
      if (next < 1 || finished) return;
      finished = true;
      queueMicrotask(() => setPenroseStep("signal-done"));
    });
  }, [chapter, paused, reducedMotion, signal]);

  useEffect(() => {
    if (!evaporationRunning || paused || chapter !== "hawking") return;
    if (reducedMotion) {
      queueMicrotask(() => {
        setEvaporationProgress(1);
        setEvaporationRunning(false);
      });
      return;
    }
    const base = evaporationProgress;
    const startedAt = performance.now();
    let finished = false;
    return startVisibilitySafeLoop((now) => {
      const next = Math.min(1, base + (now - startedAt) / 9_000);
      setEvaporationProgress(next);
      if (next < 1 || finished) return;
      finished = true;
      queueMicrotask(() => setEvaporationRunning(false));
    });
  // The base value is intentionally captured only when the run starts or resumes.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chapter, evaporationRunning, paused, reducedMotion]);

  useEffect(() => {
    if (!informationRunning || paused || chapter !== "paradox") return;
    if (reducedMotion) {
      queueMicrotask(() => {
        setInformationProgress(1);
        setInformationRunning(false);
      });
      return;
    }
    const base = informationProgress;
    const startedAt = performance.now();
    let finished = false;
    return startVisibilitySafeLoop((now) => {
      const next = Math.min(1, base + (now - startedAt) / 10_500);
      setInformationProgress(next);
      if (next < 1 || finished) return;
      finished = true;
      queueMicrotask(() => setInformationRunning(false));
    });
  // The base value is intentionally captured only when the run starts or resumes.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chapter, informationRunning, paused, reducedMotion]);

  const demoTraces = useMemo<readonly LightRayTrace[]>(() => [
    simulateSchwarzschildLightRay(2.2),
    simulateSchwarzschildLightRay(2.62),
    simulateSchwarzschildLightRay(4.2),
  ], []);
  const displayTraces = useMemo(() => [...demoTraces, ...traces], [demoTraces, traces]);
  const outcomes = useMemo(() => new Set(traces.map((trace) => trace.outcome)), [traces]);
  const bracketed = outcomes.has("captured") && outcomes.has("escaped");
  const latest = traces.at(-1) ?? null;

  const goChapter = (next: Chapter) => {
    setChapter(next);
    setPaused(false);
    setShowWarp(false);
    if (next === "approach") {
      setChoiceOutcome(null);
      beginView("approach");
    } else if (next === "choice") {
      setView("decision");
      setMotionProgress(1);
    } else if (next === "penrose") {
      setPenroseStep("inside");
      setDescentProgress(.72);
    } else if (next === "hawking" && evaporationProgress === 0) {
      setEvaporationRunning(true);
    } else if (next === "paradox" && informationProgress < 1) {
      setInformationRunning(true);
    }
  };

  const lastExit = () => {
    setChapter("choice");
    setView("decision");
    setMotionProgress(1);
    setPaused(false);
  };

  const turnAway = () => {
    setChoiceOutcome(null);
    if (reducedMotion) {
      setChoiceOutcome("retreated");
      setView("decision");
      return;
    }
    beginView("retreat");
  };

  const crossHorizon = () => {
    setChoiceOutcome(null);
    if (reducedMotion) {
      setChapter("penrose");
      setPenroseStep("inside");
      setDescentProgress(.72);
      return;
    }
    beginView("crossing");
  };

  const sendSignal = (mode: Exclude<SignalMode, "none">) => {
    setSignal(mode);
    setSignalProgress(0);
    setPenroseStep("inside");
  };

  const runEvaporation = () => {
    setEvaporationProgress(0);
    setEvaporationRunning(true);
    setPaused(false);
  };

  const enterParadox = () => {
    setChapter("paradox");
    setInformationProgress(.04);
    setInformationChannel("thermal");
    setShowIsland(false);
    setInformationRunning(true);
    setPaused(false);
  };

  const replayInformation = () => {
    setInformationProgress(.04);
    setInformationRunning(true);
    setShowIsland(false);
    setPaused(false);
  };

  const fire = () => {
    const next = simulateSchwarzschildLightRay(impactParameterRs);
    setTraces((current) => [...current, next].slice(-7));
  };

  const chapterIndex = CHAPTERS.findIndex((item) => item.id === chapter);
  const factCopy = fact ? FACTS[fact] : null;
  const approachVisible = chapter === "approach" || chapter === "choice";

  return <main className={styles.lab} style={DESIGN_CSS_VARIABLES} data-chapter={chapter} data-view={view}>
    <CourseRail active="detector" />

    <header className={styles.topbar}>
      <Link href="/gravity">← CANNONBALL</Link>
      <div><b>BLACK-HOLE FLIGHT</b><span>{CHAPTERS[chapterIndex]?.number} / 06 · {CHAPTERS[chapterIndex]?.title}</span></div>
      <nav aria-label="Black-hole flight chapters">
        {CHAPTERS.map((item) => <button key={item.id} type="button" data-current={item.id === chapter} onClick={() => goChapter(item.id)} aria-label={`Open chapter ${item.number}: ${item.title}`}><b>{item.number}</b><span>{item.title}</span></button>)}
      </nav>
      {!reducedMotion && <button type="button" className={styles.pause} onClick={() => setPaused((current) => !current)}>{paused ? "RESUME" : "PAUSE"}</button>}
    </header>

    <section className={styles.stage}>
      {approachVisible && <RelativisticRenderer view={view} progress={motionProgress} paused={paused} reducedMotion={reducedMotion} exposure={exposure} mode={displayMode} onRenderer={setRenderer} />}

      {chapter === "approach" && <>
        <article className={styles.director}>
          <span>ONE CONTINUOUS FLIGHT · {displayMode === "cinema" ? "ART-DIRECTED OPENING" : renderer === "webgl2" ? "LIVE LENS" : "CANVAS FALLBACK"}</span>
          <h1>Ride the light<br />toward the dark.</h1>
          <p>Begin with the cinematic target, then switch on the live lens and restore the asymmetry that movie display choices can hide. The exact experiment waits in Bend Light.</p>
          <button type="button" data-primary-action onClick={lastExit}>{motionProgress >= 1 || reducedMotion ? "CONTINUE · LAST EXIT" : "SKIP APPROACH"}</button>
        </article>
        {motionProgress > .32 && <div className={styles.hotspots} aria-label="Black-hole image guide">
          {(Object.keys(FACTS) as (keyof typeof FACTS)[]).map((key) => <button key={key} type="button" aria-pressed={fact === key} onClick={() => setFact((current) => current === key ? null : key)}>{FACTS[key][0]}</button>)}
        </div>}
        {factCopy && <aside className={styles.fact}><b>{factCopy[0]}</b><p>{factCopy[1]}</p></aside>}
        <div className={styles.displayMode} aria-label="Compare the art-directed cinema plate with the live procedural physics display">
          <button type="button" aria-pressed={displayMode === "cinema"} onClick={() => setDisplayMode("cinema")}>CINEMA · ART PLATE</button>
          <button type="button" aria-pressed={displayMode === "physics"} onClick={() => setDisplayMode("physics")}>PHYSICS · LIVE LENS</button>
        </div>
        <label className={styles.exposure}><span>EXPOSURE</span><input type="range" min=".55" max="2.2" step=".05" value={exposure} onChange={(event) => setExposure(Number(event.target.value))} /></label>
      </>}

      {chapter === "choice" && <article className={styles.choice}>
        {view === "retreat" ? <>
          <span>TURNING AWAY · EXTERIOR TRAJECTORY</span>
          <h1>The last exit is before the horizon.</h1>
          <p>The probe is not escaping from below the horizon. It is changing course while an outward future still exists.</p>
        </> : choiceOutcome === "retreated" ? <>
          <span>EXTERIOR OUTCOME</span>
          <h1>Your signal can still reach home.</h1>
          <p>It arrives increasingly delayed and redshifted as the turning point moves deeper—but this trajectory never crossed the causal boundary.</p>
          <div><button type="button" onClick={() => setChoiceOutcome(null)}>RETURN TO LAST EXIT</button><button type="button" data-primary-action onClick={crossHorizon}>STAY · CROSS THIS TIME</button></div>
        </> : view === "crossing" ? <>
          <span>CHANGING OBSERVER · DISTANT IMAGE → INFALLER</span>
          <h1>No wall. No flash.<br />One lost direction.</h1>
          <p>The distant signal fades and redshifts. For a freely falling probe at a large classical horizon, crossing is locally ordinary. The causal structure is what changes.</p>
        </> : <>
          <span>r ≈ 16M · SAFE EXTERIOR COMMIT POINT</span>
          <h1>Choose while “out” is still in the future.</h1>
          <p>A horizon is not a place to hover and decide. The real decision is made outside it.</p>
          <blockquote>“How can the distant observer and the traveler both be right?”</blockquote>
          <div><button type="button" onClick={turnAway}>ESCAPE · TURN AWAY NOW</button><button type="button" data-primary-action onClick={crossHorizon}>STAY · CROSS THE HORIZON</button></div>
        </>}
        <div className={styles.clockLedger} aria-label="What the two observers receive">
          <article><span>HOME TELESCOPE RECEIVES</span><b>{choiceOutcome === "retreated" ? "THE SIGNAL RECOVERS" : view === "crossing" ? "LATER · REDDER · FAINTER" : "DELAYED LIGHT"}</b></article>
          <article><span>PROBE MEASURES LOCALLY</span><b>{view === "crossing" ? "NO WALL · CLOCK TICKS" : "ITS OWN CLOCK TICKS NORMALLY"}</b></article>
        </div>
      </article>}

      {chapter === "penrose" && <>
        {showWarp ? <AlcubierreCounterfactual speedC={warpSpeedC} showReturnLeg={showWarpReturn} reducedMotion={reducedMotion} paused={paused} /> :
          <PenroseDescent descentProgress={descentProgress} signal={signal} signalProgress={signalProgress} showSpeculation={showSpeculation} />}

        {showWarp ? <article className={styles.warpDirector}>
          <span>COUNTERFACTUAL METRIC SURGERY · NOT AN ESCAPE TECHNOLOGY</span>
          <h1>You changed spacetime.<br />You did not outrun light.</h1>
          <p>The Alcubierre metric contracts space ahead and expands it behind a bubble. In the original proposal, its wall requires negative energy. Above light speed it also develops causal horizons and control problems.</p>
          <label><span>ASSUMED BUBBLE SPEED</span><output>{warpSpeedC.toFixed(2)}c</output><input type="range" min=".25" max="2.5" step=".05" value={warpSpeedC} onChange={(event) => { setWarpSpeedC(Number(event.target.value)); setShowWarpReturn(false); }} /></label>
          <div className={styles.warpActions}>
            <button type="button" onClick={() => setShowWarpReturn((current) => !current)} disabled={warpSpeedC <= 1}>{showWarpReturn ? "HIDE RETURN LEG" : "ADD A RETURN LEG"}</button>
            <button type="button" data-primary-action onClick={() => setShowWarp(false)}>RETURN TO THE REAL RESULT</button>
          </div>
          <p className={styles.warpDebt}>{warpSpeedC <= 1
            ? "SUBLUMINAL · the path stays inside the ordinary light cone."
            : "SUPERLUMINAL ASSUMPTION · the path leaves the old light cone. If a complete geometry permits escape, the old surface was not the final global event horizon."}</p>
          {showWarpReturn && <p className={styles.warpFootnote}>* With a suitable relative frame, controllable superluminal legs can form a closed causal loop. The picture exposes the debt; it does not build the drive.</p>}
        </article> : <article className={styles.penroseDirector}>
          <span>CAUSAL DIAGRAM · ANGLES PRESERVED, DISTANCES COMPRESSED</span>
          <h1>{penroseStep === "entering" ? "The image becomes a worldline." : penroseStep === "complete" ? "Classical GR ends the line here." : "Try to send light home."}</h1>
          <blockquote>“If light is the fastest thing, why can’t it leave?”</blockquote>
          <p>{penroseStep === "entering"
            ? "The green point is the same probe. We changed representation because an exterior image cannot show which futures remain possible."
            : penroseStep === "complete"
              ? "The singularity is a spacelike future boundary in this classical model—not a location you can steer around. Quantum gravity must replace the endpoint."
              : signal === "inside" && signalProgress >= 1
                ? "Your outward light ray still ends at r=0. It was not too slow; future null infinity is no longer in its causal future."
                : signal === "outside" && signalProgress >= 1
                  ? "The earlier signal reached future null infinity because it was emitted before crossing. Same action, different causal future."
                  : "After the horizon, even the outward-directed light cone points toward the classical singularity."}</p>
          {penroseStep === "inside" && <button type="button" data-primary-action onClick={() => sendSignal("inside")}>SEND LIGHT OUT</button>}
          {penroseStep === "signal-done" && <>
            <div className={styles.penroseActions}>
              <button type="button" onClick={() => sendSignal("outside")}>COMPARE AN EARLIER SIGNAL</button>
              <button type="button" data-primary-action onClick={() => { setSignal("none"); setSignalProgress(0); setPenroseStep("endpoint"); }}>CONTINUE INWARD</button>
            </div>
            <button type="button" className={styles.warpLaunch} onClick={() => setShowWarp(true)}>WHAT IF I CHANGE SPACETIME? · ALCUBIERRE</button>
          </>}
          {penroseStep === "complete" && <div className={styles.penroseActions}>
            <button type="button" onClick={() => setShowSpeculation((current) => !current)}>{showSpeculation ? "HIDE SPECULATION" : "SHOW BOUNCE HYPOTHESIS"}</button>
            <button type="button" data-primary-action onClick={() => { setChapter("hawking"); runEvaporation(); }}>WATCH THE LONG GOODBYE</button>
          </div>}
        </article>}
        <div className={styles.evidenceStrip}><span>EXTERIOR · OBSERVED</span><span>INTERIOR · CLASSICAL-GR PREDICTION</span><span>WARP · COUNTERFACTUAL</span><span>ENDPOINT · UNKNOWN</span></div>
      </>}

      {chapter === "hawking" && <>
        <HawkingFuture massSolar={massSolar} progress={evaporationProgress} showCartoon={showCartoon} reducedMotion={reducedMotion} paused={paused} />
        <article className={styles.hawkingDirector}>
          <span>QUANTUM-FIELD PREDICTION · ASTROPHYSICAL GLOW NOT OBSERVED</span>
          <h1>The glow is real theory.<br />The ending is unknown.</h1>
          <p>A solar-mass hole is about 6×10⁻⁸ K—far colder than the 2.725 K microwave background. Known holes absorb more from today&apos;s sky than this idealized Hawking output.</p>
          <label><span>LOG₁₀ MASS / M☉</span><output>{Math.log10(massSolar).toFixed(1)}</output><input type="range" min="-10" max="2" step=".1" value={Math.log10(massSolar)} onChange={(event) => setMassSolar(10 ** Number(event.target.value))} /></label>
          <div><button type="button" onClick={() => setShowCartoon((current) => !current)}>{showCartoon ? "HIDE PAIR CARTOON" : "SHOW PAIR CARTOON"}</button><button type="button" data-primary-action onClick={runEvaporation}>{evaporationProgress >= 1 ? "REPLAY THE LONG GOODBYE" : evaporationRunning ? "RUNNING…" : "RUN THE LONG GOODBYE"}</button></div>
          {showCartoon && <p className={styles.heuristic}>PAIR-SPLITTING CARTOON · HEURISTIC, NOT HAWKING&apos;S DERIVATION</p>}
          {evaporationProgress >= 1 && <button className={styles.hawkingNext} type="button" onClick={enterParadox}>FOLLOW THE INFORMATION →</button>}
        </article>
        <div className={styles.hawkingTimeline} aria-label="Black-hole evidence timeline">
          <span>1919 · LIGHT BENDING MEASURED</span><span>2015 · MERGERS HEARD</span><span>2019 · SHADOW IMAGED</span><span>1974 → NOW · HAWKING GLOW DERIVED, NOT DETECTED</span>
        </div>
      </>}

      {chapter === "paradox" && <>
        <InformationParadox
          progress={informationProgress}
          channel={informationChannel}
          message={informationMessage}
          showIsland={showIsland}
          reducedMotion={reducedMotion}
          paused={paused}
        />
        <article className={styles.informationDirector}>
          <span>THE INFORMATION PARADOX · CONTROLLED THEORY, NOT OBSERVATION</span>
          <h1>Random alone.<br />Structured together.</h1>
          <p>{informationProgress < 1
            ? "Drop a recognizable pattern in. Hawking's semiclassical calculation makes each outgoing quantum look thermal. If the hole vanishes and nothing else carries the pattern, pure quantum evolution appears to become mixed."
            : informationChannel === "thermal"
              ? "THERMAL-ONLY TOY · every quantum looks plausible, but the complete radiation never reconstructs what fell in. Entropy keeps rising."
              : "UNITARY-SCRAMBLE TOY · no single quantum contains the answer. Late global correlations reconstruct the pattern while the Page curve falls."}</p>
          <div className={styles.messagePicker} aria-label="Choose a message to drop into the teaching model">
            <button type="button" aria-pressed={informationMessage === "triangle"} onClick={() => setInformationMessage("triangle")}>△ TRIANGLE</button>
            <button type="button" aria-pressed={informationMessage === "wave"} onClick={() => setInformationMessage("wave")}>∿ WAVE</button>
          </div>
          {informationProgress < 1 ? <button type="button" data-primary-action onClick={replayInformation}>{informationRunning ? "EVAPORATING…" : "DROP THE PATTERN · RUN"}</button> : <>
            <div className={styles.channelPicker}>
              <button type="button" aria-pressed={informationChannel === "thermal"} onClick={() => { setInformationChannel("thermal"); setShowIsland(false); }}>HAWKING · THERMAL ONLY</button>
              <button type="button" aria-pressed={informationChannel === "unitary"} onClick={() => setInformationChannel("unitary")}>UNITARY · CORRELATIONS</button>
            </div>
            {informationChannel === "unitary" && <button type="button" className={styles.islandButton} onClick={() => setShowIsland((current) => !current)}>{showIsland ? "HIDE ISLAND BOOKKEEPING" : "SHOW THE ISLAND RESULT"}</button>}
            {showIsland && <p className={styles.islandNote}>ISLANDS · controlled semiclassical/holographic models can recover Page-curve entropy bookkeeping. This is not a photographed region inside an astrophysical black hole, and not a complete microscopic story.</p>}
          </>}
        </article>
        {informationProgress >= 1 && informationChannel === "unitary" && <aside className={styles.paradoxReceipt}>
          <span>YOU NOW KNOW</span>
          <p>“Thermal-looking” locally does not prove “information destroyed” globally. The unresolved question is what physical quantum-gravity mechanism preserves the correlations.</p>
          <div><button type="button" onClick={() => setChapter("bender")}>BEND LIGHT</button><Link href="/cosmos">HOLOGRAPHY · CAN A BOUNDARY KEEP A VOLUME?</Link></div>
        </aside>}
      </>}

      {chapter === "bender" && <>
        <BlackHoleCanvas scene={6} inclinationDeg={7} showLabels traces={displayTraces} reducedMotion={reducedMotion} paused={paused} aimImpactParameterRs={impactParameterRs} />
        <article className={styles.benderDirector} id="light-bender">
          <span>COMPUTED PATH · d²u/dφ² + u = 3Mu² · G=c=M=1</span>
          <h1>Find the edge of light.</h1>
          <p>Aim from both sides. One beautiful path is not evidence of a boundary.</p>
          <label><span>IMPACT PARAMETER · b / rₛ</span><output>{impactParameterRs.toFixed(2)}</output><input type="range" min=".6" max="6" step=".01" value={impactParameterRs} onChange={(event) => setImpactParameterRs(Number(event.target.value))} /></label>
          <button type="button" data-primary-action onClick={fire}>FIRE LIGHT</button>
          <b data-outcome={latest?.outcome}>{latest ? `${latest.impactParameterRs.toFixed(2)} rₛ → ${latest.outcome.toUpperCase()}` : "Three demonstration rays are already moving. Your shot is next."}</b>
        </article>
        {bracketed && <aside className={styles.finalReceipt}>
          <span>YOU BRACKETED THE CAPTURE EDGE</span>
          <h2>b<sub>crit</sub> = 3√3/2 r<sub>s</sub> ≈ {SCHWARZSCHILD_LIGHT_FACTS.criticalImpactParameterRs.toFixed(3)} r<sub>s</sub></h2>
          <p>You changed one variable, found two different outcomes, and trapped the transition between them.</p>
          <div><Link href="/orbit">CATCH THE BROKEN ANSWER SHEET</Link><Link href="/cosmos">M-THEORY + HOLOGRAPHY · THE BOUNDARY</Link></div>
        </aside>}
      </>}
    </section>
  </main>;
}
