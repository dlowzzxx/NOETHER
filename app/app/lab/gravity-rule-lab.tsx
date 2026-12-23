"use client";

import { useEffect, useMemo, useState } from "react";
import { Choice, Facts, LineKey, More, Slider, Truth, World } from "@/components/ui/kit";
import { DESIGN_COLORS } from "@/lib/design/tokens";
import { CANONICAL_COMPILATION, CANONICAL_SEMANTIC_REVISION, runExperiment, type CentralForceModel, type ExperimentId } from "@/lib/noether";
import { useStill } from "@/components/scene/stage";
import { RuleScene } from "./rule-scene";

const RUN_MS = 9_000;
const CIRCLE: ExperimentId = "kepler-circular-r1-v1";
const STRETCHED: ExperimentId = "kepler-eccentric-a1-e04-v1";
type Rule = "distance" | "strength";
type Guess = "same" | "turns" | "different";

const GUESSES = [
  { id: "same", label: "Match" },
  { id: "turns", label: "Slowly turn" },
  { id: "different", label: "Take another path" },
] as const;

function outcome(rule: Rule, amount: number, start: ExperimentId, difference: number, turnDegrees: number | null): readonly [Guess, string, string] {
  if (difference < .05) return rule === "distance" && start === CIRCLE && amount !== 0
    ? ["same", "You can’t see any difference", "On this circle the distance never changes, so a rule about distance has nothing to act on. The two laws really are different. This test just can’t show it. Try the stretched orbit."]
    : ["same", "It’s ordinary gravity", "With no change to the rule, both orbits match."];
  if (rule === "distance") return ["turns", `The orbit turns by ${Math.abs(turnDegrees ?? 0).toFixed(1)}° each lap`, "Ordinary gravity brings a planet back to exactly where it started. Change how gravity fades with distance and the orbit no longer closes, so it slowly swings around."];
  return ["different", "It takes a different path", "The launch is the same but the pull isn’t, so the orbit has another size. It still closes, because gravity still fades with distance in the usual way."];
}

export function GravityRuleLab() {
  const [rule, setRule] = useState<Rule>("distance");
  const [fade, setFade] = useState(.1);
  const [strength, setStrength] = useState(.8);
  const [start, setStart] = useState<ExperimentId>(STRETCHED);
  const [guess, setGuess] = useState<Guess | null>(null);
  const [progress, setProgress] = useState(0);
  const [playing, setPlaying] = useState(false);
  const still = useStill();
  const complete = progress >= 1;

  const run = useMemo(() => {
    const model: CentralForceModel = rule === "distance"
      ? { ...CANONICAL_COMPILATION.model, epsilon: fade } as CentralForceModel
      : { ...CANONICAL_SEMANTIC_REVISION.compilation.model, mu: strength } as CentralForceModel;
    return runExperiment(model, start, "gravity-rule");
  }, [fade, rule, start, strength]);

  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const elapsed = document.hidden ? 0 : Math.min(60, now - last);
      last = now;
      setProgress((current) => {
        const next = Math.min(1, current + elapsed / RUN_MS);
        if (next >= 1) setPlaying(false);
        return next;
      });
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  const change = <T,>(set: (value: T) => void) => (value: T) => { set(value); setProgress(0); setPlaying(false); };
  const launch = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setProgress(1); return; }
    if (complete) setProgress(0);
    setPlaying((current) => !current);
  };

  const turn = run.metrics.periapsisAdvanceRad;
  const turnDegrees = turn === null ? null : turn * 180 / Math.PI;
  const [result, title, text] = outcome(rule, rule === "distance" ? fade : strength - 1, start, run.metrics.referencePositionRmse ?? Infinity, turnDegrees);

  return <World id="gravity-rule"
    stage={<RuleScene reference={run.referencePrimary.samples} candidate={run.candidatePrimary.samples} progress={progress} turnRad={complete && result === "turns" ? turn : null}
      fading={rule === "distance" ? fade : 0} strength={rule === "strength" ? strength : 1} still={still} />}
    tools={progress > 0 && !complete && <button type="button" onClick={() => { setPlaying(false); setProgress(1); }}>Skip to the end</button>}>
    <div className={complete ? "result" : "intro"} aria-live="polite">
      <h1>{complete ? title : "Change the rule of gravity"}</h1>
      <p>{complete ? text : "What if gravity were a little different around this orbit? Pick what “different” means, then launch it next to ordinary gravity."}</p>
    </div>
    <Choice label="What changes about gravity?" value={rule} onChange={change(setRule)} options={[{ id: "distance", label: "Its fading" }, { id: "strength", label: "Its strength" }]} />
    {rule === "distance"
      ? <Slider label="Fading with distance" shown={fade === 0 ? "Ordinary" : `${Math.abs(fade * 100).toFixed(0)}% ${fade > 0 ? "steeper" : "gentler"}`} min={-.5} max={.5} step={.01} value={fade} onChange={change(setFade)} />
      : <Slider label="Strength" shown={`${(strength * 100).toFixed(0)}%`} min={.8} max={1.2} step={.01} value={strength} onChange={change(setStrength)} />}
    <Choice label="Launch" value={start} onChange={change(setStart)} options={[{ id: STRETCHED, label: "Stretched orbit" }, { id: CIRCLE, label: "Perfect circle" }]} />
    {!complete && <Choice label="What will your orbit do? Guess if you like" value={guess} onChange={setGuess} options={GUESSES} />}
    <button type="button" className="main" onClick={launch}>{playing ? "Pause" : complete ? "Play again" : progress > 0 ? "Continue" : "Launch both"}</button>
    <LineKey items={[[DESIGN_COLORS.paper, "Ordinary gravity"], [DESIGN_COLORS.engine, "Your gravity"], ...(complete && result === "turns" ? [[DESIGN_COLORS.learner, "Turn after one lap"]] as const : [])]} />
    {complete && guess && <p>You guessed “{GUESSES.find((item) => item.id === guess)?.label.toLowerCase()}”. <b>{guess === result ? "That’s right." : "Not this time."}</b></p>}
    {complete && <More title="The numbers">
      <Facts items={[
        ["Average distance between the two", (run.metrics.referencePositionRmse ?? 0).toFixed(3)],
        ["Turn each lap", turnDegrees === null || start === CIRCLE && rule === "distance" ? "None to measure" : `${turnDegrees.toFixed(1)}°`],
        ["Energy error", (run.metrics.energyDrift ?? 0).toExponential(1)],
        ["Two calculations agree within", (run.metrics.solverPositionRmse ?? 0).toExponential(1)],
      ]} />
      <p>Your law: a = −μ r / r³ × (1/r)<sup>ε</sup>, with μ = {rule === "distance" ? 1 : strength} and ε = {rule === "distance" ? fade : 0}.</p>
    </More>}
    <More title="A question to think about">
      <p>One orbit stays between 0.95 and 1.05 from the centre. Another swings between 0.55 and 1.45. Which one is better for testing how gravity fades with distance?</p>
      <More title="Show the answer"><p>The second. It visits many distances, so a change in the fading has room to show up. The first barely moves in or out, so both laws look nearly the same.</p></More>
    </More>
    <Truth items={[["Both paths", "are computed twice, with two different methods, to catch mistakes."], ["Mercury’s orbit", "really does turn like this, but by a tiny amount, and Einstein explained why."], ["Something else nearby,", "like dust or another planet, could also change an orbit. That isn’t included here."]]} />
  </World>;
}
