"use client";

import Link from "next/link";
import styles from "./course-rail.module.css";

export type CourseAct = "keyhole" | "detector" | "case" | "mirror";

const ACTS: readonly Readonly<{
  id: CourseAct;
  number: string;
  title: string;
  promise: string;
  href: string;
}>[] = [
  { id: "keyhole", number: "I", title: "The Keyhole", promise: "See what compression can lose", href: "/" },
  { id: "detector", number: "II", title: "The Detector", promise: "Change one thing and measure", href: "/gravity" },
  { id: "case", number: "III", title: "The Case", promise: "Catch a broken answer sheet", href: "/orbit" },
  { id: "mirror", number: "IV", title: "The Mirror", promise: "Test your own thought", href: "/?mode=mirror&course=1" },
] as const;

export function CourseRail({ active }: { readonly active: CourseAct }) {
  return <nav className={styles.rail} aria-label="NOETHER four-act learning course">
    <Link className={styles.brand} href="/" aria-label="NOETHER home">
      <b>NOETHER</b><span>Compression breaks information. Measurement catches the breaks.</span>
    </Link>
    <ol>
      {ACTS.map((act) => <li key={act.id} data-active={active === act.id}>
        <Link href={act.href} aria-current={active === act.id ? "step" : undefined} title={act.promise}>
          <span>{act.number}</span><b>{act.title}</b><small>{act.promise}</small>
        </Link>
      </li>)}
    </ol>
    <Link className={styles.freePlay} href="/?free=1" data-free-play>Free play</Link>
  </nav>;
}
