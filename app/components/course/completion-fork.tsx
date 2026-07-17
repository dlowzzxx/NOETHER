"use client";

import Link from "next/link";
import styles from "./completion-fork.module.css";

interface CompletionForkProps {
  readonly receipt: string;
  readonly varyLabel: string;
  readonly carryLabel: string;
  readonly carryHref?: string;
  readonly onCarry?: () => void;
  readonly freeLabel?: string;
  readonly onVary: () => void;
  readonly onFreePlay: () => void;
}

export function CompletionFork({
  receipt,
  varyLabel,
  carryLabel,
  carryHref,
  onCarry,
  freeLabel = "Stay with this world",
  onVary,
  onFreePlay,
}: CompletionForkProps) {
  return <section className={styles.fork} aria-label="Choose what to do with this discovery">
    <p>{receipt}</p>
    <div>
      <button type="button" onClick={onVary}><span>VARY IT</span><b>{varyLabel}</b></button>
      {onCarry
        ? <button type="button" onClick={onCarry}><span>CARRY IT</span><b>{carryLabel}</b></button>
        : <Link href={carryHref ?? "/"}><span>CARRY IT</span><b>{carryLabel}</b></Link>}
      <button type="button" onClick={onFreePlay}><span>FREE PLAY</span><b>{freeLabel}</b></button>
    </div>
  </section>;
}
