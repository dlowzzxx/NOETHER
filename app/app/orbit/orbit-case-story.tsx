"use client";

import { sitePath } from "@/lib/site-path";
import { useCallback, useEffect, useRef, useState } from "react";
import { useStill } from "@/components/scene/stage";
import { Truth, World } from "@/components/ui/kit";
import { startVisibilitySafeLoop } from "@/lib/qa/visibility-safe-loop";
import { smooth } from "@/lib/scene/vector";
import { CaseScene } from "./case-scene";
import { CASE_ENDS, CASE_TABS } from "./tabs";

const DURATION_MS = 21_000;
/** When each part of the story starts, as a share of the whole. */
const BEATS = [0, .3, .62, .86] as const;
const COPY = [
  "To score an AI that predicts orbits, we compared it with a path marked “correct”.",
  "But that path goes straight into the sea. It passes 3,197 km below Earth’s surface, where no satellite can fly.",
  "The answer sheet was also badly calculated. It ended 1,464 km from the truth. The AI had ended about 1 km from it.",
  "The AI only looked wrong because the answer sheet was broken. It was exact, repeatable and physically impossible. Checking it against the real world is what caught it.",
] as const;

export function OrbitCaseStory() {
  const elapsed = useRef(0);
  const [progress, setProgress] = useState(0);
  const [playing, setPlaying] = useState(true);
  const still = useStill();
  const now = still ? 1 : progress, complete = now >= 1;
  const beat = BEATS.findLastIndex((start) => now >= start);

  useEffect(() => {
    if (!playing || still) return;
    let previous = performance.now();
    return startVisibilitySafeLoop((at) => {
      elapsed.current = Math.min(DURATION_MS, elapsed.current + Math.min(80, Math.max(0, at - previous)));
      previous = at;
      setProgress(elapsed.current / DURATION_MS);
      if (elapsed.current >= DURATION_MS) setPlaying(false);
    });
  }, [playing, still]);

  const replay = useCallback(() => { elapsed.current = 0; setProgress(0); setPlaying(true); }, []);
  // Out to the far end first, then the fall back, which ends inside the planet.
  const flown = beat === 0 ? .09 + .41 * smooth(now / BEATS[1]) : beat === 1 ? .5 + .472 * ((now - BEATS[1]) / (BEATS[2] - BEATS[1])) ** 1.15 : 1;

  return <World id="broken-test" tabs={CASE_TABS} tab="story"
    stage={<CaseScene view={beat === 1 ? "dive" : beat === 2 ? "ends" : "whole"} flown={flown} glass={beat > 1} ends={beat > 1 ? CASE_ENDS : null} still={still} />}
    tools={!still && <>
      {!complete && <button type="button" onClick={() => setPlaying((current) => !current)}>{playing ? "Pause" : "Play"}</button>}
      <button type="button" onClick={replay}>Start over</button>
    </>}>
    <h1>The AI looked wrong. The answer sheet was worse.</h1>
    <p aria-live="polite">{COPY[beat]}</p>
    <a className="button main" href={sitePath("/orbit/test")}>Test it yourself</a>
    <a className="button" href={sitePath("/conservation")}>See the evidence</a>
    <Truth items={[["This happened", "in this project, in June 2026."], ["The orbit and both end points", "are the real ones from the check, drawn to scale. It’s a simulated orbit, not a real satellite."], ["The satellite", "is drawn far too big, or you couldn’t see it."]]} />
  </World>;
}
