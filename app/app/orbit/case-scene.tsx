"use client";

// The orbit that was used to judge the AI, at its true size round Earth. One unit is one Earth radius.
// It starts and ends 3,197 km under the surface. Every point comes from the checked results.

import { useCallback, useMemo } from "react";
import { SceneStage, type Frame, type Shot } from "@/components/scene/stage";
import type { ConservationEvidenceArtifact } from "@/lib/conservation";
import { BROKEN_EARTH_CASE_SCENARIO, EARTH_RADIUS_M, buildReferenceBundle } from "@/lib/orbit";
import { BLUE, CORAL, CYAN, SUN } from "@/lib/scene/color";
import { probe } from "@/lib/scene/models";
import { Streaks, type Scene } from "@/lib/scene/scene";
import { add, curve, length, level, mix, normalize, scale, smooth, sub, type Vec3 } from "@/lib/scene/vector";

export const ERROR_ZOOM = 350;
const EARTH_KM = EARTH_RADIUS_M / 1000;
const SUNLIGHT: Vec3 = normalize([.35, .42, .8]);
const AXIS = BROKEN_EARTH_CASE_SCENARIO.semiMajorAxisM / EARTH_RADIUS_M, STRETCH = .87;
const km = ([x, y]: readonly [number, number] | readonly number[]): Vec3 => level(x! / EARTH_KM, y! / EARTH_KM);
/** A point on the exact orbit. The angle runs evenly round the ellipse, which looks smooth. */
const along = (angle: number): Vec3 => level(AXIS * (Math.cos(angle) - STRETCH), AXIS * Math.sqrt(1 - STRETCH ** 2) * Math.sin(angle));
const ORBIT = Array.from({ length: 401 }, (_, index) => along(index / 400 * Math.PI * 2));

function earth(scene: Scene, time: number, glass: number): void {
  if (glass < 1) scene.ball("earth", { at: [0, 0, 0], radius: 1, sun: SUNLIGHT, spin: 1.2 - time * .01, tilt: .35, clouds: time * .002 });
  if (glass > 0) scene.ball("glass", { at: [0, 0, 0], radius: 1, sun: SUNLIGHT, tint: [.12, .42, .9], power: glass * 1.5 });
}

export type CaseView = "whole" | "dive" | "ends";

/** `flown` is how far round the satellite is, from 0 to 1. Only the part it has flown is drawn. */
export function CaseScene({ view, flown, glass, ends, still }: Readonly<{ view: CaseView; flown: number; glass: boolean; ends: Readonly<{ sheet: Vec3; ai: Vec3 }> | null; still: boolean }>) {
  const coarse = useMemo(() => buildReferenceBundle(BROKEN_EARTH_CASE_SCENARIO.initialState, BROKEN_EARTH_CASE_SCENARIO, "coarse_sabotage").primary.samples
    .map((sample) => level(sample.state.x * AXIS, sample.state.y * AXIS)), []);
  const angle = flown * Math.PI * 2, craft = along(angle), speed = normalize(sub(along(angle + .004), along(angle - .004)));

  const shot = useCallback((time: number): Shot => {
    if (view === "dive") {
      const side: Vec3 = normalize([-speed[2], 0, speed[0]]), way = normalize(add(add(scale(speed, -.72), scale(side, -.42)), [0, .42, 0]));
      return { target: add(craft, scale(speed, .2)), distance: 1.7, yaw: Math.atan2(way[0], way[2]), pitch: Math.asin(way[1]), focal: 1.4 };
    }
    if (view === "ends") return { target: [.36, 0, .12], distance: 1.75, yaw: .5 + Math.sin(time * .1) * .2, pitch: .62, focal: 1.8 };
    // Starts close to Earth and pulls back as the satellite climbs.
    const out = smooth(flown * 2.4);
    return { target: [-AXIS * .62 * out, 0, 0], distance: 4.6 + 7.4 * out, yaw: .42 + Math.sin(time * .07) * .12, pitch: .5 + .06 * out, focal: 1.7 };
  }, [craft, flown, speed, view]);

  const draw = useCallback(({ scene, time, label }: Frame) => {
    scene.sky(.7);
    earth(scene, time, glass ? 1 : 0);
    const seen = Math.max(1, Math.round(flown * 400));
    const inside = (index: number): readonly [number, number, number, number] => (length(ORBIT[Math.min(index, 400)]!) < 1 ? [CORAL[0], CORAL[1], CORAL[2], 1] : [CYAN[0], CYAN[1], CYAN[2], .9]);
    scene.line(ORBIT.slice(0, seen + 1), { color: CYAN, width: 4, power: 1.7, colors: glass ? inside : undefined, behind: glass ? .8 : .10 });
    if (ends) {
      scene.line(coarse, { color: SUN, width: 3, power: 1, fade: [.05, 1], behind: .8 });
      scene.line([ends.ai, ends.sheet], { color: CORAL, width: 7, power: 2.4, behind: 1 });
      scene.glow(ends.sheet, 46, SUN, 3, true); scene.glow(ends.ai, 46, BLUE, 3, true);
      label(view === "ends" ? "The “correct” answer ended here" : "The “correct” answer", ends.sheet, "#ffd98a");
      label(view === "ends" ? "The AI ended here, 1 km from the truth" : "The AI", ends.ai, "#c3ceff", true);
    } else if (flown > 0) {
      scene.solid(probe(), { at: craft, size: .085, forward: speed, sun: SUNLIGHT, fill: [.08, .12, .2] });
      scene.glow(craft, 30, CYAN, 2, glass);
    }
  }, [coarse, craft, ends, flown, glass, speed, view]);

  return <SceneStage label="A satellite orbit that passes straight through Earth." shot={shot} shotKey={view} draw={draw} still={still} zoom={[.2, 4]} />;
}

const FRINGE = new Streaks(1200);

/** The one orbit the AI learned, with its error drawn much larger than life. */
export function FairScene({ artifact, still }: Readonly<{ artifact: ConservationEvidenceArtifact; still: boolean }>) {
  const { truth, wild } = useMemo(() => ({
    truth: curve(artifact.trace.map((sample) => km(sample.referencePositionKm))),
    wild: curve(artifact.trace.map((sample) => { const from = km(sample.referencePositionKm); return add(from, scale(sub(km(sample.modelPositionKm), from), ERROR_ZOOM)); })),
  }), [artifact]);
  const shot = useCallback((time: number): Shot => ({ target: [-2.6, 0, 0], distance: 13, yaw: -.4 + Math.sin(time * .07) * .14, pitch: .66, focal: 1.7 }), []);
  const draw = useCallback(({ scene, time, label }: Frame) => {
    scene.sky(.7);
    earth(scene, time, 0);
    scene.line(truth, { color: CYAN, width: 4, power: 1.7, behind: .12 });
    FRINGE.clear();
    truth.forEach((from, index) => FRINGE.add(from, wild[index]!, CORAL, .25, 1.1));
    scene.streaks(FRINGE, 2.4, .12);
    const at = time * 24 % (truth.length - 1), index = Math.floor(at), craft = mix(truth[index]!, truth[index + 1]!, at - index);
    scene.solid(probe(), { at: craft, size: .13, forward: normalize(sub(truth[index + 1]!, truth[index]!)), sun: SUNLIGHT, fill: [.08, .12, .2] });
    scene.glow(craft, 30, SUN, 2);
    label("Both paths", craft, "#ffd98a");
  }, [truth, wild]);
  return <SceneStage label={`The AI’s orbit lies on the true orbit round Earth. Red strokes show its error, ${ERROR_ZOOM} times larger than life.`} shot={shot} shotKey="fair" draw={draw} still={still} zoom={[.2, 4]} />;
}
