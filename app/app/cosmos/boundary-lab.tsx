"use client";

import { sitePath } from "@/lib/site-path";
import { useState } from "react";
import { useStill } from "@/components/scene/stage";
import { Truth, World } from "@/components/ui/kit";
import { HolographyScene, type HolographyView } from "./holography-scene";

const SCENES: readonly Readonly<{ id: HolographyView; label: string; title: string; text: string }>[] = [
  { id: "volume", label: "A volume", title: "A region of space",
    text: "Everything inside this region sits in three dimensions: planets, light, ships and how they move. Does the information about them need three dimensions too?" },
  { id: "area", label: "Area", title: "Black holes count area",
    text: "A black hole’s entropy grows with the area of its horizon, not with the volume inside. So the surface seems to count how much information the region can hold. That was the first clue." },
  { id: "ads", label: "Holography", title: "The same world, one dimension lower",
    text: "In a special curved space called AdS, gravity inside is matched exactly by a quantum theory living on the boundary, with no gravity at all. Nothing is lost between them. But our universe isn’t known to work this way." },
  { id: "dimensions", label: "M-theory", title: "Eleven dimensions",
    text: "M-theory proposes that space and time have eleven dimensions. We only notice four. Most of the others could be curled up into a tiny shape like this one, at every single point of space." },
];

export function BoundaryLab() {
  const [at, setAt] = useState(0);
  const [paused, setPaused] = useState(false);
  const still = useStill();
  const scene = SCENES[at]!, next = SCENES[at + 1];

  return <World id="holography" tabs={SCENES} tab={scene.id} onTab={(id) => setAt(SCENES.findIndex((item) => item.id === id))}
    stage={<HolographyScene view={scene.id} title={scene.title} paused={paused} still={still} />}
    tools={!still && <button type="button" aria-pressed={paused} onClick={() => setPaused((current) => !current)}>{paused ? "Play" : "Pause"}</button>}>
    <h1>{scene.title}</h1>
    <p aria-live="polite">{scene.text}</p>
    {scene.id === "area" && <p className="quote">S = k<sub>B</sub>c³A / 4Gℏ</p>}
    {next ? <button type="button" className="main" onClick={() => setAt(at + 1)}>Next: {next.label.toLowerCase().replace("m-theory", "M-theory")}</button>
      : <a className="button main" href={sitePath("/gravity/light")}>Fly into a black hole</a>}
    <Truth items={[
      ["Area and entropy:", "worked out by Bekenstein and Hawking in the 1970s."],
      ["Holography in AdS:", "proposed by Maldacena in 1997, and strongly supported but not proven."],
      ["M-theory:", "proposed by Witten in 1995, with no experiment so far."],
      ["The pictures:", "the tiled discs and the folded shape come from real formulas. The horizon’s patches are drawn enormously too big, and the curled-up shapes even more so."],
    ]} />
  </World>;
}
