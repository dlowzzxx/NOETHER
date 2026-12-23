"use client";

// One stage for every chapter about black holes, so the camera can glide from one to the next.

import { useRef } from "react";
import { SceneStage, type Frame, type Shot } from "@/components/scene/stage";
import type { LightRayTrace } from "@/lib/gravity";
import { bridgeScene, type BridgePhase } from "./scene-bridge";
import { fallScene, type FallView } from "./scene-fall";
import { hawkingScene, paradoxScene, type InformationChannel, type InformationMessage } from "./scene-glow";
import { lightScene } from "./scene-light";
import { riverScene, type SignalMode } from "./scene-river";
import { warpScene } from "./scene-warp";

export type HoleScene =
  | Readonly<{ kind: "fall"; view: FallView; progress: number; curvature: boolean }>
  | Readonly<{ kind: "river"; descent: number; signal: SignalMode; signalProgress: number; bounce: boolean }>
  | Readonly<{ kind: "warp"; speed: number; returning: boolean }>
  | Readonly<{ kind: "hawking"; progress: number; cartoon: boolean }>
  | Readonly<{ kind: "paradox"; progress: number; channel: InformationChannel; message: InformationMessage; island: boolean }>
  | Readonly<{ kind: "bridge"; phase: BridgePhase; measures: number }>
  | Readonly<{ kind: "light"; traces: readonly LightRayTrace[]; aim: number }>;

export const QUALITY = { fast: { scale: .6, steps: 160 }, high: { scale: 1, steps: 260 }, best: { scale: 2, steps: 420 } } as const;
export type Quality = keyof typeof QUALITY;

const WORDS: Readonly<Record<HoleScene["kind"], string>> = {
  fall: "A black hole bending the light around it, with a glowing disk.",
  river: "Space flowing into a black hole like a river, with light swimming against it.",
  warp: "A ship inside a warp bubble, with space swelling behind it and shrinking ahead.",
  hawking: "A black hole glowing faintly and shrinking until it is gone.",
  paradox: "A shape falls into a black hole and scattered light comes back out.",
  bridge: "Two entangled particles joined by a wormhole.",
  light: "A ring of light fired past a black hole. Some of it bends, some is swallowed.",
};

/** Names the view. The camera glides whenever it changes. */
function keyOf(scene: HoleScene): string {
  if (scene.kind === "bridge") return scene.phase === "pair" ? "pair" : "bridge";
  if (scene.kind === "light") return "light";
  if (scene.kind === "fall") return fallScene({ ...scene, steps: 0 }).key;
  if (scene.kind === "river") return riverScene(scene).key;
  if (scene.kind === "warp") return warpScene(scene).key;
  return scene.kind === "hawking" ? hawkingScene(scene).key : paradoxScene(scene).key;
}

export function HoleStage({ scene, quality, paused, still, onSlow, onFail }: Readonly<{ scene: HoleScene; quality: Quality; paused: boolean; still: boolean; onSlow: () => void; onFail: () => void }>) {
  // Moments the drawings count from: a new phase, a measurement, a shot of light.
  const marks = useRef({ phase: "", phaseAt: 0, measures: 0, measureAt: -99, shots: -1, shotAt: 0 });
  const current = (time: number) => {
    const mark = marks.current;
    if (scene.kind === "bridge") {
      if (mark.phase !== scene.phase) { mark.phase = scene.phase; mark.phaseAt = time; }
      if (mark.measures !== scene.measures) { mark.measures = scene.measures; if (scene.measures) mark.measureAt = time; }
      return bridgeScene({ ...scene, since: still ? 5.9 : time - mark.phaseAt, sinceMeasure: still ? 9 : time - mark.measureAt });
    }
    if (scene.kind === "light") {
      const newest = scene.traces.length ? scene.traces.length + scene.traces.at(-1)!.impactParameterRs : 0;
      if (mark.shots !== newest) { mark.shots = newest; mark.shotAt = time; }
      return lightScene({ ...scene, since: still ? 99 : time - mark.shotAt });
    }
    if (scene.kind === "fall") return fallScene({ ...scene, steps: QUALITY[quality].steps });
    if (scene.kind === "river") return riverScene(scene);
    if (scene.kind === "warp") return warpScene(scene);
    if (scene.kind === "hawking") return hawkingScene(scene);
    return paradoxScene(scene);
  };
  return <SceneStage label={WORDS[scene.kind]} shot={(time: number): Shot => current(time).shot(time)} shotKey={keyOf(scene)} draw={(frame: Frame) => current(frame.time).draw(frame)}
    paused={paused} still={still} quality={QUALITY[quality].scale} zoom={[.35, 4]} onSlow={onSlow} onFail={onFail} />;
}
