"use client";

import { useEffect, useMemo, useState } from "react";
import {
  computeMirrorDiff,
  mirrorFindings,
  prepareMirrorExperiment,
  reconstructSentenceLocally,
  type ConstellationState,
  type MirrorDiff,
  type MirrorFinding,
  type MirrorReconstruction,
} from "@/lib/curiosity";
import styles from "./mirror-lab.module.css";

type MirrorPhase = "example" | "handoff" | "ready" | "compressed" | "diff";

const BOTTLE_EXAMPLE = [
  {
    kicker: "00â€“05 s · THE THOUGHT",
    title: "The bottle run began with four relationships.",
    body: "Altitude changed outside pressure. The bottle stayed sealed. Temperature was held fixed. The wall response remained a separate unknown.",
  },
  {
    kicker: "05â€“10 s · THE KEYHOLE",
    title: "One fluent line sounded complete.",
    body: "‘The sealed bottle changed shape because outside pressure rose on the drive down.’ The line kept the headline and dropped the temperature and wall conditions.",
  },
  {
    kicker: "10â€“15 s · THE DIFF",
    title: "The reconstruction quietly invented heat.",
    body: "The literal audit marked a held-fixed condition as lost, merged pressure relationships, and found HEAT — NEVER YOURS. That is a warning to inspect structure, not proof of a theory of hallucination.",
  },
] as const;

interface MirrorRun {
  readonly reconstruction: MirrorReconstruction;
  readonly diff: MirrorDiff;
  readonly findings: readonly MirrorFinding[];
  readonly mode: "prepared_fixture" | "local_rule";
}

function findingLabel(kind: MirrorFinding["kind"]): string {
  switch (kind) {
    case "missing": return "LOST";
    case "merged": return "MERGED";
    case "reversed": return "REVERSED";
    case "invented_node": return "INVENTED";
    case "invented_edge": return "INVENTED RELATION";
  }
}

export function MirrorLab({
  graph,
  question,
  onBackToMap,
}: Readonly<{
  graph: ConstellationState;
  question: string;
  onBackToMap: () => void;
}>) {
  const experiment = useMemo(() => prepareMirrorExperiment(graph), [graph]);
  const originalNodes = useMemo(() => Object.values(graph.nodes)
    .filter((node) => !node.rejected)
    .sort((left, right) => left.createdSequence - right.createdSequence), [graph]);
  const [phase, setPhase] = useState<MirrorPhase>("example");
  const [exampleBeat, setExampleBeat] = useState(0);
  const [sentence, setSentence] = useState(experiment.sentence);
  const [run, setRun] = useState<MirrorRun | null>(null);

  useEffect(() => {
    if (phase !== "example") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      queueMicrotask(() => {
        setExampleBeat(BOTTLE_EXAMPLE.length - 1);
        setPhase("handoff");
      });
      return;
    }
    const timeout = window.setTimeout(() => {
      if (exampleBeat >= BOTTLE_EXAMPLE.length - 1) setPhase("handoff");
      else setExampleBeat((current) => current + 1);
    }, 5_000);
    return () => window.clearTimeout(timeout);
  }, [exampleBeat, phase]);

  const reconstruct = () => {
    const normalizedSentence = sentence.trim();
    if (!normalizedSentence) return;
    const usesPreparedPass = normalizedSentence === experiment.sentence && experiment.mode === "prepared_fixture";
    const reconstruction = usesPreparedPass
      ? experiment.reconstruction
      : reconstructSentenceLocally(normalizedSentence);
    const diff = computeMirrorDiff(graph, reconstruction);
    setRun({
      reconstruction,
      diff,
      findings: mirrorFindings(graph, reconstruction, diff),
      mode: usesPreparedPass ? "prepared_fixture" : "local_rule",
    });
    setPhase("diff");
  };

  const resetToSentence = () => {
    setRun(null);
    setPhase("compressed");
  };

  const mergedOriginalCount = run?.diff.mergedGroups
    .reduce((total, group) => total + group.originalNodeIds.length, 0) ?? 0;
  const changedCount = run
    ? run.diff.missingNodeIds.length
      + run.diff.reversedEdgeIds.length
      + run.diff.inventedNodeIds.length
      + run.diff.inventedEdgeIds.length
      + mergedOriginalCount
    : 0;

  return <section className={styles.mirror} data-phase={phase} aria-labelledby="mirror-title">
    <header className={styles.header}>
      <div>
        <span>ACT IV · THE MIRROR</span>
        <h1 id="mirror-title">Can one sentence carry the whole thought?</h1>
        <p>Compress it. Rebuild it without the original. Then compare the relationships—not the confidence.</p>
      </div>
      {phase !== "example" && phase !== "handoff" && <button type="button" onClick={onBackToMap}>EXIT TO MY QUESTION</button>}
    </header>

    <ol className={styles.steps} aria-label="Mirror experiment steps">
      <li data-active={phase === "example" || phase === "handoff" || phase === "ready"} data-done={phase === "compressed" || phase === "diff"}><span>1</span><b>THE THOUGHT</b></li>
      <li data-active={phase === "compressed"} data-done={phase === "diff"}><span>2</span><b>ONE SENTENCE</b></li>
      <li data-active={phase === "diff"}><span>3</span><b>THE DIFFERENCE</b></li>
    </ol>

    {phase === "example" && <main className={styles.exampleStage} aria-live="polite" aria-atomic="true">
      <span>WORKED EXAMPLE · OWNER&apos;S BOTTLE RUN · PREPARED, NOT LIVE AI</span>
      <div className={styles.exampleClock} aria-label={`Worked example beat ${exampleBeat + 1} of ${BOTTLE_EXAMPLE.length}`}>
        {BOTTLE_EXAMPLE.map((_, index) => <i key={index} data-current={index === exampleBeat} data-complete={index < exampleBeat} />)}
      </div>
      <article>
        <small>{BOTTLE_EXAMPLE[exampleBeat]!.kicker}</small>
        <h2>{BOTTLE_EXAMPLE[exampleBeat]!.title}</h2>
        <p>{BOTTLE_EXAMPLE[exampleBeat]!.body}</p>
      </article>
      <p>Watch one complete before → bottleneck → difference story. Your own thought comes next.</p>
    </main>}

    {phase === "handoff" && <main className={styles.exampleStage} data-handoff="true">
      <span>WORKED EXAMPLE COMPLETE</span>
      <article><small>THE METHOD</small><h2>Preserve the structure. Compress it. Compare what came back.</h2>
        <p>The bottle example lost a condition and invented a cause. Your map may behave differently; the audit does not know which relationship matters to you.</p></article>
      <button type="button" data-primary-action onClick={() => setPhase("ready")}>NOW YOURS</button>
    </main>}

    {phase === "ready" && <main className={styles.focusStage}>
      <span>START WITH THE STRUCTURE</span>
      <blockquote>{question}</blockquote>
      <p>This thought currently contains <b>{originalNodes.length} ideas</b> and <b>{Object.keys(graph.edges).length} named relationships</b>. The next step forces all of them through one line.</p>
      <div className={styles.ideaPreview} aria-label="A sample of ideas in the thought map">
        {originalNodes.slice(0, 4).map((node) => <span key={node.id}>{node.label}</span>)}
      </div>
      <button type="button" onClick={() => setPhase("compressed")}>COMPRESS IT TO ONE SENTENCE →</button>
    </main>}

    {phase === "compressed" && <main className={styles.focusStage}>
      <span>THE ONE-DIMENSIONAL KEYHOLE</span>
      <blockquote className={styles.sentence}>{sentence}</blockquote>
      <p>This sounds complete. The rebuild gets only this line—never the original map.</p>
      <button type="button" onClick={reconstruct} disabled={!sentence.trim()}>REBUILD FROM THE LINE →</button>
      <details className={styles.editDisclosure}>
        <summary>Advanced · edit the sentence before rebuilding</summary>
        <label htmlFor="mirror-sentence">The entire map, forced into one sentence</label>
        <textarea id="mirror-sentence" rows={4} maxLength={480} value={sentence} onChange={(event) => setSentence(event.target.value)} />
        <small>{sentence === experiment.sentence ? experiment.disclosure : "Edited by you. Reconstruction uses transparent local clause rules—not AI."}</small>
      </details>
    </main>}

    {phase === "diff" && run && <main className={styles.resultStage} aria-live="polite">
      <header>
        <span>THE SENTENCE SOUNDED WHOLE. THE RELATIONSHIPS WERE NOT.</span>
        <h2>{changedCount === 0 ? "This audit found no flagged change." : `${changedCount} pieces changed in this reconstruction.`}</h2>
        <p>This is a deterministic word-and-edge comparison. It can miss synonyms; it cannot decide what matters to you.</p>
      </header>

      <dl className={styles.scoreRow}>
        <div><dt>{run.diff.preservedNodeIds.length}</dt><dd>SURVIVED</dd></div>
        <div><dt>{mergedOriginalCount}→{run.diff.mergedGroups.length}</dt><dd>MERGED</dd></div>
        <div><dt>{run.diff.missingNodeIds.length}</dt><dd>LOST</dd></div>
        <div><dt>{run.diff.inventedNodeIds.length + run.diff.inventedEdgeIds.length}</dt><dd>INVENTED</dd></div>
      </dl>

      <section className={styles.findings} aria-label="Most important reconstruction differences">
        {run.findings.length === 0
          ? <p>No difference crossed this literal audit’s thresholds. That is a bounded result, not proof that meaning was preserved.</p>
          : run.findings.slice(0, 4).map((finding) => <article key={finding.id}>
            <span>{findingLabel(finding.kind)}</span><h3>{finding.title}</h3><p>{finding.detail}</p>
          </article>)}
      </section>

      <aside className={styles.receipt}>
        <span>ACT IV RECEIPT · YOU NOW KNOW</span>
        <b>A fluent sentence can preserve words while changing relationships.</b>
        <p>The machine can flag losses, merges, reversals, and inventions. You—not the model—decide which ones changed your meaning.</p>
      </aside>

      <details className={styles.auditDisclosure}>
        <summary>Advanced · inspect the complete before/after audit</summary>
        <div>
          <section><h3>BEFORE · {originalNodes.length} IDEAS</h3><ul>{originalNodes.map((node) => <li key={node.id}>{node.label}</li>)}</ul></section>
          <section><h3>AFTER · {run.reconstruction.nodes.length} IDEAS</h3><ul>{run.reconstruction.nodes.map((node) => <li key={node.id}>{node.label}</li>)}</ul></section>
        </div>
        <p>Run mode: {run.mode === "prepared_fixture" ? "prepared disclosed reconstruction" : "transparent local clause rules"}. This does not prove a causal theory of Transformer hallucination.</p>
      </details>

      <footer>
        <button type="button" onClick={resetToSentence}>EDIT THE SENTENCE · TRY AGAIN</button>
        <button type="button" onClick={onBackToMap}>ASK A DIFFERENT QUESTION</button>
      </footer>
    </main>}
  </section>;
}
