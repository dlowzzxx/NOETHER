"use client";

import { useMemo, useState } from "react";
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

type MirrorPhase = "ready" | "compressed" | "diff";

interface MirrorRun {
  readonly reconstruction: MirrorReconstruction;
  readonly diff: MirrorDiff;
  readonly findings: readonly MirrorFinding[];
  readonly mode: "prepared_fixture" | "local_rule";
}

function actorLabel(actor: string): string {
  if (actor === "learner") return "YOUR WORDS";
  if (actor === "gpt") return "AI SUGGESTION";
  if (actor === "engine") return "SIMULATION / RULE";
  return "NAMED SOURCE";
}

function findingLabel(kind: MirrorFinding["kind"]): string {
  switch (kind) {
    case "missing": return "LOST";
    case "merged": return "MERGED";
    case "reversed": return "REVERSED";
    case "invented_node": return "INVENTED NODE";
    case "invented_edge": return "INVENTED EDGE";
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
  const [phase, setPhase] = useState<MirrorPhase>("ready");
  const [sentence, setSentence] = useState(experiment.sentence);
  const [run, setRun] = useState<MirrorRun | null>(null);
  const [meaningChanging, setMeaningChanging] = useState<ReadonlySet<string>>(() => new Set());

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
    setMeaningChanging(new Set());
    setPhase("diff");
  };

  const toggleMeaning = (id: string) => setMeaningChanging((current) => {
    const next = new Set(current);
    if (next.has(id)) next.delete(id); else next.add(id);
    return next;
  });

  const mergedOriginalCount = run?.diff.mergedGroups
    .reduce((total, group) => total + group.originalNodeIds.length, 0) ?? 0;

  return <section className={styles.mirror} data-phase={phase} aria-labelledby="mirror-title">
    <header className={styles.header}>
      <div><span>THE MIRROR · COMPRESSION-LOSS EXPERIMENT</span><h1 id="mirror-title">What survives one sentence?</h1></div>
      <p>{question}</p>
      <button type="button" onClick={onBackToMap}>BACK TO MY MAP</button>
    </header>

    <div className={styles.stage}>
      <section className={styles.original} aria-label="Original learner map">
        <header><span>01 · BEFORE</span><b>YOUR MAP</b><small>{originalNodes.length} active nodes · {Object.keys(graph.edges).length} relations</small></header>
        <div className={styles.nodeCloud}>
          {originalNodes.map((node) => <article key={node.id} data-actor={node.actor}>
            <small>{actorLabel(node.actor)}</small><p>{node.label}</p>
          </article>)}
        </div>
      </section>

      <section className={styles.bottleneck} aria-label="One sentence bottleneck">
        <div className={styles.slit} aria-hidden="true"><i /><span>1-D</span></div>
        <header><span>02 · BOTTLENECK</span><b>ONE SENTENCE</b></header>
        {phase === "ready" ? <div className={styles.sealedSentence}>
          <p>The sentence is still sealed. Start the compression to expose exactly what gets a place in the line.</p>
          <button type="button" onClick={() => setPhase("compressed")}>FORCE THIS MAP THROUGH ONE SENTENCE →</button>
        </div> : <div className={styles.sentenceEditor}>
          <label htmlFor="mirror-sentence">The entire map, forced into one line</label>
          <textarea id="mirror-sentence" rows={5} maxLength={480} value={sentence}
            onChange={(event) => { setSentence(event.target.value); setRun(null); setPhase("compressed"); }} />
          <div><span>{sentence.length} / 480</span><button type="button" onClick={reconstruct} disabled={!sentence.trim()}>RECONSTRUCT FROM THIS SENTENCE →</button></div>
          <p>{sentence === experiment.sentence ? experiment.disclosure : "You edited the bottleneck. Reconstruction now uses transparent local clause rules—not AI."}</p>
        </div>}
      </section>

      <section className={styles.rebuilt} aria-label="Reconstructed map and deterministic diff">
        <header><span>03 · AFTER</span><b>WHAT CAME BACK</b><small>{run ? `${run.reconstruction.nodes.length} nodes · ${run.reconstruction.edges.length} relations` : "sealed until reconstruction"}</small></header>
        {!run ? <div className={styles.emptyRebuild} aria-hidden="true"><i /><i /><i /><p>NO STRUCTURE YET</p></div> : <>
          <div className={styles.rebuiltNodes}>
            {run.reconstruction.nodes.map((node) => {
              const invented = run.diff.inventedNodeIds.includes(node.id);
              const merged = run.diff.mergedGroups.some((group) => group.reconstructedNodeId === node.id);
              return <article key={node.id} data-invented={invented} data-merged={merged}>
                <small>{invented ? "NEVER IN YOUR MAP" : merged ? "MULTIPLE IDEAS COLLAPSED HERE" : "RECONSTRUCTED"}</small>
                <p>{node.label}</p>
              </article>;
            })}
          </div>
          <ol className={styles.rebuiltEdges} aria-label="Reconstructed relations">
            {run.reconstruction.edges.map((edge) => {
              const from = run.reconstruction.nodes.find((node) => node.id === edge.fromNodeId)?.label;
              const to = run.reconstruction.nodes.find((node) => node.id === edge.toNodeId)?.label;
              return <li key={edge.id} data-invented={run.diff.inventedEdgeIds.includes(edge.id)}>{from} <b>→</b> {to}</li>;
            })}
          </ol>
        </>}
      </section>
    </div>

    {run && <section className={styles.diff} aria-live="polite" aria-atomic="true">
      <header>
        <div><span>DETERMINISTIC LEXICAL / EDGE DIFF</span><h2>The sentence did not preserve the map.</h2></div>
        <dl>
          <div data-kind="survived"><dt>{run.diff.preservedNodeIds.length}</dt><dd>SURVIVED</dd></div>
          <div data-kind="merged"><dt>{mergedOriginalCount}→{run.diff.mergedGroups.length}</dt><dd>MERGED</dd></div>
          <div data-kind="missing"><dt>{run.diff.missingNodeIds.length}</dt><dd>LOST</dd></div>
          <div data-kind="reversed"><dt>{run.diff.reversedEdgeIds.length}</dt><dd>REVERSED</dd></div>
          <div data-kind="invented"><dt>{run.diff.inventedNodeIds.length + run.diff.inventedEdgeIds.length}</dt><dd>INVENTED</dd></div>
        </dl>
      </header>
      <div className={styles.findingGrid}>
        {run.findings.length === 0 ? <p>No difference crossed this lexical audit&apos;s thresholds.</p> : run.findings.map((finding) => <article key={finding.id} data-kind={finding.kind} data-marked={meaningChanging.has(finding.id)}>
          <span>{findingLabel(finding.kind)}</span><h3>{finding.title}</h3><p>{finding.detail}</p>
          <button type="button" aria-pressed={meaningChanging.has(finding.id)} onClick={() => toggleMeaning(finding.id)}>
            {meaningChanging.has(finding.id) ? "MARKED · THIS CHANGED MY MEANING" : "THIS CHANGED WHAT I MEANT"}
          </button>
        </article>)}
      </div>
      <aside className={styles.mirrorReceipt}>
        <span>ACT IV RECEIPT · YOU NOW KNOW</span>
        <b>A fluent sentence can preserve words while changing relationships.</b>
        <p>The computed diff can flag losses, merges, reversals, and inventions. You—not the model—decide which ones changed your meaning.</p>
      </aside>
      <footer>
        <p><b>{meaningChanging.size}</b> differences marked meaning-changing by you. NOETHER does not decide that threshold.</p>
        <p>This measures this reconstruction under a literal lexical/edge audit. It does not prove why a Transformer hallucinates, and synonyms can look falsely missing.</p>
        <div><button type="button" onClick={() => { setRun(null); setMeaningChanging(new Set()); setPhase("compressed"); }}>EDIT THE SENTENCE · RUN AGAIN</button><button type="button" onClick={onBackToMap}>RETURN TO MY MAP</button></div>
      </footer>
    </section>}
  </section>;
}
