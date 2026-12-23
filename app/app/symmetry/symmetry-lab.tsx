"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useStill } from "@/components/scene/stage";
import { Choice, More, Slider, Truth, World } from "@/components/ui/kit";
import type { Feature, Land, Launch, Quantity } from "@/lib/symmetry/physics";
import { EMPTY, GOALS, NEW_FEATURE, PRESETS, QUANTITIES, decode, encode } from "@/lib/symmetry/worlds";
import { LandScene, type Test } from "./land-scene";
import { Run, type Report } from "./run";

const FIRST = PRESETS[0]!;
const RESULTS: Readonly<Record<Quantity, readonly [fits: string, fails: string]>> = {
  energy: ["You waited and the copy still fits, so energy stays constant.", "You waited and the copy no longer fits, so energy isn’t protected."],
  px: ["Slid sideways, the copy still fits, so sideways momentum stays constant.", "Slid sideways, the red parts no longer fit, so sideways momentum isn’t protected."],
  py: ["Slid up, the copy still fits, so up-down momentum stays constant.", "Slid up, the red parts no longer fit, so up-down momentum isn’t protected."],
  angular: ["Turned about the pivot, the copy still fits, so angular momentum stays constant.", "Turned about the pivot, the red parts no longer fit, so angular momentum isn’t protected."],
  combo: ["Slid along with the wave while waiting, the copy still fits. So energy minus wave speed × momentum stays constant.", "Even sliding along with the wave, the copy no longer fits."],
};
const nameOf = (f: Feature) => (f.kind === "slope" ? "Slope" : f.kind === "ripples" ? "Ripples" : f.a < 0 ? "Well" : "Hill");
const MAIN: readonly Quantity[] = ["energy", "px", "py", "angular"];

export function SymmetryLab() {
  const still = useStill();
  const [land, setLand] = useState<Land>(FIRST.land);
  const [launch, setLaunch] = useState<Launch>(FIRST.launch);
  const [preset, setPreset] = useState<string | null>(FIRST.id);
  const [picked, setPicked] = useState(-1);
  const [test, setTest] = useState<Test | null>(null);
  const [report, setReport] = useState<Report | null>(null);
  const [paused, setPaused] = useState(false);
  const [goal, setGoal] = useState<string | null>(null);
  const [done, setDone] = useState<readonly string[]>([]);
  const [undo, setUndo] = useState<readonly Readonly<{ land: Land; launch: Launch; preset: string | null }>[]>([]);
  const [note, setNote] = useState("");
  const [first] = useState(() => new Run(FIRST.land, FIRST.launch));
  const run = useRef(first);
  const tests = useRef(0);

  /** Starts a fresh flight over a landscape. */
  const start = useCallback((nextLand: Land, nextLaunch: Launch) => {
    run.current = new Run(nextLand, nextLaunch);
    setLand(nextLand); setLaunch(nextLaunch); setTest(null); setPaused(false);
  }, []);
  const remember = () => setUndo((list) => [...list.slice(-50), { land, launch, preset }]);
  const change = (next: Land) => { remember(); setPreset(null); start(next, launch); };
  const open = (id: string) => {
    const next = PRESETS.find((item) => item.id === id)!;
    remember(); setPreset(id); setPicked(-1); setGoal(null); start(next.land, next.launch);
  };
  const edit = (f: Feature) => { setPreset(null); start({ ...land, features: land.features.map((old, index) => (index === picked ? f : old)) }, launch); };
  const addFeature = (kind: keyof typeof NEW_FEATURE) => {
    const f = NEW_FEATURE[kind]();
    // Steps aside if something already sits in the middle.
    const taken = (x: number) => land.features.some((old) => old.kind === "bump" && old.x === x && old.y === 0);
    const placed = f.kind === "bump" ? { ...f, x: [0, 2.5, -2.5, 4, -4, 1.25, -1.25, 5].find((x) => !taken(x)) ?? 0 } : f;
    setPicked(land.features.length);
    change({ ...land, features: [...land.features, placed] });
  };

  useEffect(() => {
    const read = () => {
      const shared = window.location.hash.startsWith("#w=") ? decode(window.location.hash.slice(3)) : null;
      if (shared) { setPreset(null); setPicked(-1); start(shared.land, shared.launch); }
    };
    // Waits a moment, so the page first matches what the server sent.
    const wait = setTimeout(() => {
      read();
      try { const saved: unknown = JSON.parse(window.localStorage.getItem("noether-goals") ?? "[]"); if (Array.isArray(saved)) setDone(saved.filter((id): id is string => typeof id === "string")); } catch { /* storage is optional */ }
    }, 0);
    window.addEventListener("hashchange", read);
    return () => { clearTimeout(wait); window.removeEventListener("hashchange", read); };
  }, [start]);
  useEffect(() => { if (!note) return; const wait = setTimeout(() => setNote(""), 3000); return () => clearTimeout(wait); }, [note]);

  const aim = GOALS.find((item) => item.id === goal) ?? null;
  const onReport = useCallback((next: Report) => {
    setReport(next);
    const wanted = GOALS.find((item) => item.id === goal);
    if (!wanted || !next.settled) return;
    const right = MAIN.every((key) => { const reading = next.readings.find((item) => item.key === key); return reading?.kept === wanted.keep.includes(key) && reading.steady === reading.kept; });
    if (right) setDone((list) => {
      if (list.includes(wanted.id)) return list;
      const all = [...list, wanted.id];
      try { window.localStorage.setItem("noether-goals", JSON.stringify(all)); } catch { /* storage is optional */ }
      return all;
    });
  }, [goal]);
  const onTestEnd = useCallback(() => setTest(null), []);

  const share = async () => {
    const url = `${window.location.origin}${window.location.pathname}#w=${encode(land, launch)}`;
    try { await navigator.clipboard.writeText(url); setNote("Link copied. It opens this exact land and launch."); } catch { window.history.replaceState(null, "", url); setNote("The link is in your address bar, ready to copy."); }
  };

  const readings = report?.readings ?? [], keptOf = (key: Quantity) => readings.find((item) => item.key === key)?.kept;
  const lucky = report?.settled ? readings.find((item) => item.steady && !item.kept) : undefined;
  const mapFits = aim !== null && MAIN.every((key) => keptOf(key) === aim.keep.includes(key));
  const caption = note || (test ? RESULTS[test.key][keptOf(test.key) ? 0 : 1]
    : aim ? done.includes(aim.id) && mapFits && report?.settled ? `Done. ${aim.text}` : !mapFits ? `Goal: ${aim.text}` : lucky ? "The land is right, but one value stayed put by luck. Aim another way." : "This land should do it. Watch the ball."
      : lucky ? `${QUANTITIES.find((item) => item.key === lucky.key)!.name} held only for this launch. Aim another way.`
        : report?.left ? "The ball left the land. Launch it again, or drag the yellow light to aim."
          : "A ball slides over the land. Drag the yellow light to aim it. Then test the land: slide it, turn it or wait, and see if a copy still fits.");
  const f = land.features[picked];

  return <World id="symmetry"
    stage={<LandScene land={land} launch={launch} run={run} picked={picked} test={test} paused={paused} still={still} onReport={onReport} onTestEnd={onTestEnd}
      onLaunchChange={setLaunch} onLandChange={(next) => { setPreset(null); setLand(next); }} onPick={setPicked} onDrop={() => start(land, launch)} />}
    tools={<>
      {!still && <button type="button" aria-pressed={paused} onClick={() => setPaused((now) => !now)}>{paused ? "Play" : "Pause"}</button>}
      <button type="button" onClick={share}>Copy link</button>
    </>}>
    <h1>Every symmetry keeps something constant</h1>
    <p aria-live="polite">{caption}</p>
    <Choice label="Land" value={preset} onChange={open} options={PRESETS} />
    <ul className="meters">{QUANTITIES.filter((item) => readings.some((reading) => reading.key === item.key)).map((item) => {
      const reading = readings.find((one) => one.key === item.key)!;
      const says = !reading.steady ? "Changes" : !report?.settled ? "Steady" : reading.kept ? "Constant" : "Constant this time";
      return <li key={item.key} data-steady={reading.steady}>
        <button type="button" aria-pressed={test?.key === item.key} onClick={() => { tests.current += 1; setPaused(false); setTest(test?.key === item.key ? null : { key: item.key, id: tests.current }); }}>{item.move}</button>
        <div><span>{item.name}</span><b>{says}</b>
          <i aria-hidden="true"><u style={{ left: `${50 + reading.low * 46}%`, right: `${50 - reading.high * 46}%` }} /><em style={{ left: `${50 + reading.now * 46}%` }} /></i>
        </div>
      </li>;
    })}</ul>
    <button type="button" className="main" onClick={() => start(land, launch)}>Launch again</button>
    <More title="Shape the land">
      <div className="row">
        {(["well", "hill", "slope", "ripples"] as const).map((kind) => <button key={kind} type="button" disabled={land.features.length >= 8} onClick={() => addFeature(kind)}>Add {kind === "slope" ? "slope" : kind === "ripples" ? "ripples" : `a ${kind}`}</button>)}
        <button type="button" aria-pressed={land.pulse} onClick={() => change({ ...land, pulse: !land.pulse })}>Pulse</button>
      </div>
      {land.features.length > 0 && <Choice label="Change one part" value={picked} onChange={(index) => setPicked(index === picked ? -1 : index)}
        options={land.features.map((item, index) => ({ id: index, label: land.features.filter((other) => nameOf(other) === nameOf(item)).length > 1 ? `${nameOf(item)} ${land.features.slice(0, index + 1).filter((other) => nameOf(other) === nameOf(item)).length}` : nameOf(item) }))} />}
      {f?.kind === "bump" && <>
        <Slider label={f.a < 0 ? "Depth" : "Height"} shown={Math.abs(f.a).toFixed(1)} min={.2} max={3} step={.1} value={Math.abs(f.a)} onChange={(value) => edit({ ...f, a: Math.sign(f.a) * value })} />
        <Slider label="Width" shown={f.s.toFixed(1)} min={.5} max={2.5} step={.1} value={f.s} onChange={(s) => edit({ ...f, s })} />
        <Slider label="Left or right" shown={f.x.toFixed(2)} min={-6} max={6} step={.25} value={f.x} onChange={(x) => edit({ ...f, x })} />
        <Slider label="Down or up" shown={f.y.toFixed(2)} min={-4.5} max={4.5} step={.25} value={f.y} onChange={(y) => edit({ ...f, y })} />
      </>}
      {f && f.kind !== "bump" && <>
        <Slider label={f.kind === "slope" ? "Steepness" : "Height"} shown={f.a.toFixed(2)} min={.05} max={f.kind === "slope" ? .5 : .8} step={.05} value={f.a} onChange={(a) => edit({ ...f, a })} />
        <Slider label="Direction" shown={`${f.dir}°`} min={0} max={345} step={15} value={f.dir} onChange={(dir) => edit({ ...f, dir })} />
        {f.kind === "ripples" && <Slider label="Wave speed" shown={f.c.toFixed(1)} min={0} max={2} step={.1} value={f.c} onChange={(c) => edit({ ...f, c })} />}
      </>}
      <div className="row">
        {f && <button type="button" onClick={() => { setPicked(-1); change({ ...land, features: land.features.filter((_, index) => index !== picked) }); }}>Remove this part</button>}
        <button type="button" disabled={!undo.length} onClick={() => { const last = undo.at(-1)!; setUndo(undo.slice(0, -1)); setPreset(last.preset); setPicked(-1); start(last.land, last.launch); }}>Undo</button>
        <button type="button" disabled={!land.features.length && !land.pulse} onClick={() => { setPicked(-1); change(EMPTY); }}>Flatten</button>
      </div>
    </More>
    <More title="Can you build it?">
      <p>Pick a goal, shape land that meets it, then let the ball prove it.</p>
      <ul className="goals">{GOALS.map((item) => <li key={item.id}>
        <span>{done.includes(item.id) ? "✓ " : ""}{item.text}</span>
        <button type="button" aria-pressed={goal === item.id} aria-label={`${goal === item.id ? "Stop" : "Try"}: ${item.text}`} onClick={() => {
          if (goal === item.id) { setGoal(null); return; }
          remember(); setGoal(item.id); setPreset(null); setPicked(-1); start(EMPTY, { x: -3.5, y: -1.5, vx: 1.1, vy: .6 });
        }}>{goal === item.id ? "Stop" : "Try it"}</button>
      </li>)}</ul>
    </More>
    <More title="How it works">
      <p>In 1918 Emmy Noether proved that each smooth symmetry of a system like this one comes with something that never changes. If the land looks the same after you slide it sideways, the ball’s sideways momentum is constant. If it looks the same after a turn, angular momentum is. If it looks the same later, energy is.</p>
      <p>The two sides are worked out separately. One looks only at the land, the other only at the ball, and neither is told the other’s answer.</p>
    </More>
    <Truth items={[
      ["The rule:", "Noether’s theorem, proved in 1918. It holds for every motion like this one."],
      ["The ball:", "slides without friction. Height stands for energy, and its own bobbing up and down is left out."],
      ["A lucky launch:", "can keep a value constant without a symmetry, so try another direction."],
      ["On a slope,", "sliding uphill raises every height equally. The pull doesn’t change, but this lab only asks whether the heights match."],
    ]} />
  </World>;
}
