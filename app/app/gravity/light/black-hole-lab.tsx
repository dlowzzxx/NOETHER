"use client";

import { sitePath } from "@/lib/site-path";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Choice, Facts, More, Slider, Truth, World } from "@/components/ui/kit";
import {
  SCHWARZSCHILD_LIGHT_FACTS,
  simulateSchwarzschildLightRay,
  type LightRayTrace,
} from "@/lib/gravity";
import { startVisibilitySafeLoop } from "@/lib/qa/visibility-safe-loop";
import { HawkingFacts, scientific } from "./hawking-facts";
import { HoleStage, type HoleScene, type Quality } from "./hole-stage";
import { PageCurve } from "./page-curve";
import type { BridgePhase } from "./scene-bridge";
import { fallDistance, type FallView } from "./scene-fall";
import { massLeft, type InformationChannel, type InformationMessage } from "./scene-glow";
import type { SignalMode } from "./scene-river";
import { useStill } from "@/components/scene/stage";

type Chapter = "approach" | "choice" | "penrose" | "warp" | "hawking" | "paradox" | "bridge" | "bender";
type PenroseStep = "entering" | "inside" | "signal-done" | "endpoint" | "complete";

const CHAPTERS: readonly Readonly<{ id: Chapter; label: string }>[] = [
  { id: "approach", label: "Fly in" },
  { id: "choice", label: "Last exit" },
  { id: "penrose", label: "Inside" },
  { id: "warp", label: "Warp drive" },
  { id: "hawking", label: "Evaporation" },
  { id: "paradox", label: "Lost information" },
  { id: "bridge", label: "Wormholes" },
  { id: "bender", label: "Bend light" },
];

export function BlackHoleLab() {
  const reducedMotion = useStill();
  const [chapter, setChapter] = useState<Chapter>("approach");
  const [view, setView] = useState<FallView>("approach");
  const [motionProgress, setMotionProgress] = useState(0);
  const motionProgressRef = useRef(0);
  const [paused, setPaused] = useState(false);
  const [flying, setFlying] = useState(false);
  const [curvature, setCurvature] = useState(false);
  const [quality, setQuality] = useState<Quality>("high");
  const chosen = useRef(false);
  const [works, setWorks] = useState(true);
  const [choiceOutcome, setChoiceOutcome] = useState<"retreated" | null>(null);
  const [penroseStep, setPenroseStep] = useState<PenroseStep>("entering");
  const [descentProgress, setDescentProgress] = useState(.28);
  const [signal, setSignal] = useState<SignalMode>("none");
  const [signalProgress, setSignalProgress] = useState(0);
  const [showSpeculation, setShowSpeculation] = useState(false);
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
  const [bridgePhase, setBridgePhase] = useState<BridgePhase>("pair");
  const [bridgeMeasures, setBridgeMeasures] = useState(0);
  const [impactParameterRs, setImpactParameterRs] = useState(3.4);
  const [traces, setTraces] = useState<readonly LightRayTrace[]>([]);

  const beginView = useCallback((nextView: FallView) => {
    motionProgressRef.current = 0;
    setMotionProgress(0);
    setView(nextView);
    setPaused(false);
  }, []);

  useEffect(() => { motionProgressRef.current = motionProgress; }, [motionProgress]);

  useEffect(() => {
    if (paused || view === "decision" || (view === "approach" && !flying)) return;
    const duration = view === "approach" ? 18_000 : view === "retreat" ? 7_000 : 14_000;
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
  }, [flying, paused, reducedMotion, view]);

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

  const demoTraces = useMemo<readonly LightRayTrace[]>(() => [simulateSchwarzschildLightRay(2.62)], []);
  const outcomes = useMemo(() => new Set(traces.map((trace) => trace.outcome)), [traces]);
  const bracketed = outcomes.has("captured") && outcomes.has("escaped");
  const latest = traces.at(-1) ?? null;

  const goChapter = (next: Chapter) => {
    setChapter(next);
    setPaused(false);
    if (next !== "approach") {
      // Kill any in-flight approach/crossing animation so its completion cannot
      // hijack the chapter the learner explicitly chose.
      motionProgressRef.current = 1;
      setMotionProgress(1);
      setView("decision");
    }
    if (next === "approach") {
      setChoiceOutcome(null);
      setFlying(false);
      beginView("approach");
    } else if (next === "penrose") {
      setPenroseStep("inside");
      setDescentProgress(.72);
    } else if (next === "hawking" && evaporationProgress === 0) {
      setEvaporationRunning(true);
    } else if (next === "paradox" && informationProgress < 1) {
      setInformationRunning(true);
    } else if (next === "bridge") {
      setBridgePhase("pair");
      setBridgeMeasures(0);
    }
  };

  const flyIn = () => {
    setPaused(false);
    setFlying(true);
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

  const pauseButton = !reducedMotion && <button type="button" aria-pressed={paused} onClick={() => setPaused((current) => !current)}>{paused ? "Play" : "Pause"}</button>;
  const showsHole = chapter === "approach" || chapter === "choice";
  const scene: HoleScene = showsHole ? { kind: "fall", view, progress: motionProgress, curvature }
    : chapter === "penrose" ? { kind: "river", descent: descentProgress, signal, signalProgress, bounce: showSpeculation }
      : chapter === "warp" ? { kind: "warp", speed: warpSpeedC, returning: showWarpReturn }
        : chapter === "hawking" ? { kind: "hawking", progress: evaporationProgress, cartoon: showCartoon }
          : chapter === "paradox" ? { kind: "paradox", progress: informationProgress, channel: informationChannel, message: informationMessage, island: showIsland }
            : chapter === "bridge" ? { kind: "bridge", phase: bridgePhase, measures: bridgeMeasures }
              : { kind: "light", traces: traces.length ? traces : demoTraces, aim: impactParameterRs };
  const away = fallDistance({ view, progress: motionProgress });
  const note = showsHole ? away >= 1 ? `${away.toFixed(1)} horizon radii from the centre` : `Inside. ${away.toFixed(2)} horizon radii from the centre`
    : chapter === "hawking" ? evaporationProgress >= 1 ? "Gone" : `${Math.round(massLeft(evaporationProgress) * 100)}% of its mass left` : "";

  return <World id="black-hole" tabs={CHAPTERS} tab={chapter} onTab={(id) => goChapter(id as Chapter)}
    stage={<>
      <HoleStage scene={scene} quality={quality} paused={paused} still={reducedMotion} onFail={() => setWorks(false)}
        onSlow={() => { if (!chosen.current) { chosen.current = true; setQuality("fast"); } }} />
      {works && note && <p className="stage-note">{note}</p>}
    </>}
    tools={<>
      {pauseButton}
      {showsHole && <button type="button" aria-pressed={curvature} onClick={() => setCurvature((shown) => !shown)}>Show curved space</button>}
      <button type="button" onClick={() => { chosen.current = true; setQuality(quality === "fast" ? "high" : quality === "high" ? "best" : "fast"); }}>Quality: {quality}</button>
    </>}>
    {chapter === "approach" && <>
      <h1>Fly into a black hole</h1>
      <p>Every point of light here has been bent by the hole on its way to you. Drag the picture to look around, then fly in.</p>
      {flying
        ? <button type="button" onClick={lastExit}>Skip to the edge</button>
        : <button type="button" className="main" onClick={flyIn}>Fly in</button>}
      <Truth items={[
        ["The bending of light", "is computed for a black hole that doesn’t spin."],
        ["The glowing disk", "is simplified. One side is brighter because its gas is racing towards you."],
        ["The stars", "are made up."],
        ["This view", "is traced live, ray by ray, on your graphics card."],
      ]} />
    </>}

    {chapter === "choice" && <>
      {view === "retreat" ? <>
        <h1>Turning away</h1>
        <p>The probe isn’t climbing out from below the horizon. It changes course while a way out still exists.</p>
      </> : choiceOutcome === "retreated" ? <>
        <h1>You can still call home</h1>
        <p>The deeper you go before turning, the later and redder your signal arrives. But you never crossed the horizon, so it does arrive.</p>
        <button type="button" className="main" onClick={crossHorizon}>Go back and cross it</button>
        <button type="button" onClick={() => setChoiceOutcome(null)}>Return to the last exit</button>
      </> : view === "crossing" ? <>
        <h1>No wall, no flash</h1>
        <p>From home, you seem to slow down, turn red and freeze. You feel nothing and your clock ticks normally. But from here on, every direction points inward. Drag to look around.</p>
      </> : <>
        <h1>This is the last exit</h1>
        <p>You can’t hover at the horizon and decide there. The real choice happens out here, while “out” is still in your future.</p>
        <button type="button" className="main" onClick={crossHorizon}>Cross the horizon</button>
        <button type="button" onClick={turnAway}>Turn away</button>
      </>}
      <Facts items={[
        ["Home receives", choiceOutcome === "retreated" ? "Your signal, late" : view === "crossing" ? "Later, redder, fainter light" : "Delayed light"],
        ["Your own clock", "Ticks normally"],
      ]} />
      <Truth items={[["What you see on the way in", "is computed for someone falling freely, before and after the horizon. The sky squeezes into a band because you’re moving so fast."], ["The speed of the fall", "is slowed down more and more, or the last part would be over in a blink."]]} />
    </>}

    {chapter === "penrose" && <>
      <h1>{penroseStep === "entering" ? "The same fall, from outside" : penroseStep === "complete" ? "Here the theory ends" : "Try to send light home"}</h1>
      <p>{penroseStep === "entering"
        ? "Think of space as a river flowing into the hole. Light can swim, but only at one speed. At the horizon the river runs exactly that fast."
        : penroseStep === "complete"
          ? "The singularity isn’t a place. It’s a moment in your future, like next Tuesday. What happens there needs physics nobody has yet."
          : signal === "inside" && signalProgress >= 1
            ? "All of it ended at the centre, even the part you aimed outward. Light swims as fast as ever, but in here the river is faster."
            : signal === "outside" && signalProgress >= 1
              ? "This flash left from outside, where the river is slower than light. The part that swam outward got away. The rest was carried in."
              : "You are past the horizon. Send a flash in every direction and watch where it goes."}</p>
      {penroseStep === "inside" && <button type="button" className="main" onClick={() => sendSignal("inside")}>Send light out</button>}
      {penroseStep === "signal-done" && <>
        <button type="button" className="main" onClick={() => setChapter("warp")}>Could a warp drive escape?</button>
        <button type="button" onClick={() => sendSignal("outside")}>Compare a flash sent earlier</button>
      </>}
      {penroseStep === "complete" && <>
        <button type="button" className="main" onClick={() => { setChapter("hawking"); runEvaporation(); }}>Watch the hole evaporate</button>
        <button type="button" aria-pressed={showSpeculation} onClick={() => setShowSpeculation((current) => !current)}>Show the “bounce” idea</button>
      </>}
      <Truth items={[["The river:", "an exact way to write Einstein’s equations for this hole, found in 1921. Every point of the flash follows them."], ["Inside the hole:", "predicted by general relativity, never observed."], ["The bounce:", "speculation."], ["The very centre:", "unknown."]]} />
    </>}

    {chapter === "warp" && <>
      <h1>Can a warp drive beat the horizon?</h1>
      <p>Nothing outruns light through space. A warp bubble would bend space itself instead. The price is negative energy that nobody has found in bulk, and a move that can double as a time machine.</p>
      <Slider label="Bubble speed" shown={`${warpSpeedC.toFixed(2)} × light`} min={.25} max={2.5} step={.05} value={warpSpeedC} onChange={(value) => { setWarpSpeedC(value); setShowWarpReturn(false); }} />
      <p>{warpSpeedC <= 1
        ? "Slower than light: the path stays inside the light cone, like any ordinary trip."
        : "Faster than light: the path leaves the light cone. If that could really happen here, this surface was never a true horizon."}</p>
      <button type="button" aria-pressed={showWarpReturn} onClick={() => setShowWarpReturn((current) => !current)} disabled={warpSpeedC <= 1}>{showWarpReturn ? "Back to the ship" : "Add a trip back"}</button>
      {showWarpReturn && <p>Here time runs upwards. Going out and back faster than light, with the right timing, can bring you home before you left.</p>}
      <button type="button" className="main" onClick={() => { setChapter("penrose"); setSignal("none"); setSignalProgress(0); setPenroseStep("endpoint"); }}>Keep falling</button>
      <Truth items={[["The bubble’s shape:", "a real solution of Einstein’s equations (Alcubierre, 1994)."], ["Negative energy in bulk:", "not available."], ["Escaping a black hole this way:", "never shown to work."]]} />
    </>}

    {chapter === "hawking" && <>
      <h1>Black holes glow, barely</h1>
      <p>A hole as heavy as the Sun is sixty billionths of a degree above absolute zero, colder than empty space. Today every known hole takes in more light than it leaks. Wait long enough and the glow wins.</p>
      <Slider label="Mass" shown={massSolar >= .1 ? `${Number(massSolar.toPrecision(2))} × the Sun` : `${scientific(massSolar, 1)} × the Sun`} min={-10} max={2} step={.1} value={Math.log10(massSolar)} onChange={(value) => setMassSolar(10 ** value)} />
      <HawkingFacts massSolar={massSolar} />
      <button type="button" className="main" onClick={runEvaporation} disabled={evaporationRunning}>{evaporationRunning ? "Evaporating…" : evaporationProgress >= 1 ? "Run it again" : "Let it evaporate"}</button>
      <button type="button" aria-pressed={showCartoon} onClick={() => setShowCartoon((current) => !current)}>Show the particle-pair picture</button>
      {showCartoon && <p>This popular picture is only a cartoon. It isn’t how Hawking derived the glow.</p>}
      {evaporationProgress >= 1 && <button type="button" onClick={enterParadox}>So where did the information go?</button>}
      <Truth items={[["Light bending:", "measured in 1919."], ["Merging black holes:", "heard in 2015."], ["A black hole’s shadow:", "imaged in 2019."], ["The Hawking glow:", "derived in 1974, never detected."]]} />
    </>}

    {chapter === "paradox" && <>
      <h1>Does the hole destroy information?</h1>
      <p>{informationProgress < 1
        ? "Drop a shape in. Everything that leaks back out looks random, with no trace of it. If the hole evaporates and the shape is truly gone, quantum mechanics breaks."
        : informationChannel === "thermal"
          ? "In this version the radiation stays random forever and the shape never comes back. This was Hawking’s original alarm. Now try the linked version."
          : "No single particle knows the shape, but all of the radiation together does. Late particles are secretly linked to early ones."}</p>
      <Choice label="Shape to drop in" value={informationMessage} onChange={setInformationMessage} options={[{ id: "triangle", label: "Triangle" }, { id: "wave", label: "Wave" }]} />
      {informationProgress < 1
        ? <button type="button" className="main" onClick={replayInformation} disabled={informationRunning}>{informationRunning ? "Evaporating…" : "Drop it in"}</button>
        : <>
          <Choice label="The radiation is" value={informationChannel} onChange={(id) => { setInformationChannel(id); if (id === "thermal") setShowIsland(false); }} options={[{ id: "thermal", label: "Purely random" }, { id: "unitary", label: "Secretly linked" }]} />
          {informationChannel === "unitary" && <>
            <button type="button" aria-pressed={showIsland} onClick={() => setShowIsland((current) => !current)}>Show the “island” result</button>
            {showIsland && <p>In some controlled models, counting a hidden “island” region gives the right amount of information. It isn’t a place anyone has seen, and it isn’t the full story.</p>}
            <button type="button" className="main" onClick={() => goChapter("bridge")}>What are those links made of?</button>
          </>}
          <button type="button" onClick={replayInformation}>Drop it in again</button>
        </>}
      <More title="How would you tell?"><PageCurve progress={informationProgress} /></More>
      <Truth items={[["Both versions:", "teaching models, not observations."], ["Looking random up close:", "doesn’t prove information is destroyed."], ["How nature keeps the links:", "an open question."]]} />
    </>}

    {chapter === "bridge" && <>
      <h1>{bridgePhase === "pair" ? "Two particles, one state"
        : bridgePhase === "bridge" ? "Maybe entanglement is a bridge"
          : bridgePhase === "drop" ? "Drop one into the hole"
            : bridgePhase === "read" ? "You can’t read the inside"
              : bridgePhase === "attack" ? "You can’t blow it up from here"
                : "A door that needs both sides"}</h1>
      <p>{bridgePhase === "pair"
        ? "Measure both particles the same way and their results match up, even though each one looks random by itself. It can’t carry a message you choose. This part is tested physics."
        : bridgePhase === "bridge"
          ? "In 2013 Maldacena and Susskind proposed “ER = EPR”: wormholes and entanglement may be two descriptions of one thing. For two ordinary particles it wouldn’t be a tunnel you could enter. It’s a beautiful idea, and unproven."
          : bridgePhase === "drop"
            ? "Let one partner fall in. The pair keeps its shared state, but that doesn’t give you a smooth wormhole or a window to the inside."
            : bridgePhase === "read"
              ? "Your particle’s answers stay 50/50. The match only shows when both records meet, and the one inside can’t come out to the meeting. That’s a theorem."
              : bridgePhase === "attack"
                ? "Measure, rotate or erase your particle and nothing you do shows up inside. To change the hole, you have to touch it or send energy in."
                : "In a special two-sided model, linking both ends opens a short-lived wormhole that something can cross. Seen another way, it’s quantum teleportation. It isn’t a way out of a real black hole."}</p>
      {bridgePhase === "pair" && <>
        <button type="button" className={bridgeMeasures === 0 ? "main" : undefined} onClick={() => setBridgeMeasures((count) => count + 1)}>Measure your particle</button>
        <button type="button" className={bridgeMeasures > 0 ? "main" : undefined} onClick={() => setBridgePhase("bridge")} disabled={bridgeMeasures === 0}>What connects them?</button>
      </>}
      {bridgePhase === "bridge" && <button type="button" className="main" onClick={() => setBridgePhase("drop")}>Drop one in</button>}
      {bridgePhase === "drop" && <button type="button" className="main" onClick={() => { setBridgePhase("read"); setBridgeMeasures((count) => count + 1); }}>Try to read the inside</button>}
      {bridgePhase === "read" && <>
        <button type="button" className="main" onClick={() => setBridgePhase("attack")}>Try to destroy the hole</button>
        <button type="button" onClick={() => setBridgeMeasures((count) => count + 1)}>Measure again</button>
      </>}
      {bridgePhase === "attack" && <button type="button" className="main" onClick={() => setBridgePhase("open")}>Then what could open it?</button>}
      {bridgePhase === "open" && <>
        <button type="button" className="main" onClick={() => setChapter("bender")}>Bend some light</button>
        <a className="button" href={sitePath("/cosmos")}>Can a surface hold a volume?</a>
      </>}
      <Truth items={[["Matching results:", "tested many times."], ["No messages this way:", "a theorem."], ["ER = EPR:", "a conjecture."], ["The open wormhole:", "a toy model in a different kind of space."]]} />
    </>}

    {chapter === "bender" && <>
      <h1>Find the edge of light</h1>
      <p>You fire a whole ring of light past the hole. Aim close and it’s swallowed. Aim wide and it bends past. Find where one turns into the other.</p>
      <Slider label="Aim, in horizon radii" shown={impactParameterRs.toFixed(2)} min={.6} max={6} step={.01} value={impactParameterRs} onChange={setImpactParameterRs} />
      <button type="button" className="main" onClick={fire}>Fire light</button>
      {latest && <p><b>{latest.impactParameterRs.toFixed(2)}:</b> {latest.outcome === "captured" ? "swallowed by the hole." : latest.outcome === "escaped" ? "bent, but it got away." : latest.outcome}</p>}
      {bracketed && <div className="result"><h2>You trapped the edge</h2><p>It lies between your two results. The exact value is 3√3⁄2, about {SCHWARZSCHILD_LIGHT_FACTS.criticalImpactParameterRs.toFixed(3)} horizon radii.</p></div>}
      <Truth items={[["Each path", "is computed from Einstein’s equations for a hole that doesn’t spin."], ["The dark circle", "is wider than the hole itself. From far away it’s exactly as wide as the aims that get swallowed: 2.6 horizon radii."]]} />
    </>}
  </World>;
}
