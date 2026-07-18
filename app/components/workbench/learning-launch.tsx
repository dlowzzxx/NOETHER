"use client";

import Link from "next/link";
import { LivingOrbit } from "./living-orbit";
import styles from "./learning-launch.module.css";

export function LearningLaunch({ onReplay }: { readonly onReplay: () => void }) {
  return <section className={styles.stage} aria-label="NOETHER learning worlds">
    <LivingOrbit />
    <div className={styles.vignette} aria-hidden="true" />

    <section className={styles.launcher}>
      <span>NOETHER · LEARN BY TESTING</span>
      <h1>Choose a world.<br />Change one thing.</h1>
      <p>Make a prediction, touch the model, and inspect what survives. No dashboard. No answer before your move.</p>

      <Link className={styles.primary} data-primary-action href="/gravity/light">
        <small>GUIDED COURSE · 8 MIN</small>
        <b>BEGIN THE FALL</b>
        <span>Approach a black hole → cross the horizon → read the Penrose diagram</span>
      </Link>

      <nav className={styles.worlds} aria-label="Playable worlds">
        <Link href="/gravity"><small>PHYSICS GAME</small><b>Newton&apos;s Cannonball</b><span>Fire until falling becomes orbit.</span></Link>
        <Link href="/mission"><small>FULL SIMULATOR</small><b>Fly Artemis</b><span>Camera, burns, telemetry, and a live Moon.</span></Link>
        <Link href="/orbit"><small>AI × PHYSICS CASE</small><b>Catch the broken answer sheet</b><span>Make two learned laws face a launch.</span></Link>
        <Link href="/cosmos"><small>M-THEORY + HOLOGRAPHY</small><b>The Boundary</b><span>When can fewer dimensions preserve everything?</span></Link>
      </nav>

      <details className={styles.advanced}>
        <summary>ADVANCED · APPLY YOUR OWN QUESTION WITH GPT-5.6</summary>
        <p>The any-question Question Lab lives inside the NOETHER ChatGPT app. The public site contains the deterministic worlds; it does not pretend a keyword box understands you.</p>
      </details>
      <button className={styles.replay} type="button" onClick={onReplay}>REPLAY THE KEYHOLE</button>
    </section>

    <aside className={styles.worldHint}>
      <span>LIVE WORLD</span>
      <b>Drag the amber velocity arrow.</b>
      <p>The orbit behind the menu is already running.</p>
    </aside>
  </section>;
}
