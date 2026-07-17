"use client";

import { useState } from "react";
import type { ConstellationNode, ConstellationState } from "@/lib/curiosity";
import styles from "./workbench.module.css";

const POSITIONS: Readonly<Record<string, readonly [number, number]>> = {
  "question-root": [14, 50], "pressure-branch": [40, 25], "temperature-branch": [40, 50],
  "wall-branch": [40, 75], "sealed-assumption": [62, 14], "keyword-orbit-branch": [42, 30],
  "keyword-orbit-model-branch": [42, 30], "keyword-mission-branch": [42, 68],
  "keyword-cannonball-branch": [42, 18], "keyword-pressure-branch": [42, 50],
};

const TYPE_LABEL: Readonly<Record<ConstellationNode["kind"], string>> = {
  question: "YOUR QUESTION", observation: "WHAT YOU SAW", possible_mechanism: "POSSIBLE CAUSE",
  assumption: "ASSUMPTION", analogy: "ANALOGY", open_question: "OPEN QUESTION",
  contradiction: "CONTRADICTION", testable_consequence: "TESTABLE BRANCH", measurement: "SIMULATION RESULT",
};

interface Props {
  readonly state: ConstellationState;
  readonly selectedNodeId: string | null;
  readonly onSelect: (nodeId: string) => void;
  readonly onPlay: (nodeId: string) => void;
  readonly onAddBranch: (text: string) => void;
  readonly onPin: (nodeId: string) => void;
  readonly onReject: (nodeId: string) => void;
  readonly onEdit: (nodeId: string, label: string, detail: string) => void;
}

export function ConstellationMap({ state, selectedNodeId, onSelect, onPlay, onAddBranch, onPin, onReject, onEdit }: Props) {
  const [composing, setComposing] = useState(false);
  const [branchDraft, setBranchDraft] = useState("");
  const selected = selectedNodeId ? state.nodes[selectedNodeId] : null;
  const nodes = Object.values(state.nodes);
  const hasOnlyQuestion = nodes.length === 1 && Boolean(state.nodes["question-root"]);
  const curationUnlocked = nodes.some((node) => node.kind === "measurement");
  const doorNodes = nodes.filter((node) => node.id !== "question-root"
    && node.kind !== "measurement"
    && node.kind !== "open_question"
    && node.sourceNodeIds.includes("question-root")).slice(0, 3);
  const hasKeywordMatches = nodes.some((node) => node.id.startsWith("keyword-"));
  const isKeywordMatch = Boolean(selected?.id.startsWith("keyword-"));
  const runnableIds = [
    "pressure-branch", "temperature-branch", "sealed-assumption", "mission-branch", "orbit-branch", "keyword-pressure-branch",
    "keyword-cannonball-branch", "keyword-mission-branch", "keyword-orbit-branch", "keyword-orbit-model-branch",
  ];
  const canPlay = Boolean(selected && runnableIds.includes(selected.id) && !selected.rejected);
  const playLabel = selected?.id === "mission-branch"
    ? "Open checked-in Artemis world"
    : selected?.id === "keyword-cannonball-branch"
      ? "Play Newton's Cannonball"
    : selected?.id === "keyword-mission-branch"
      ? "Play this Moon-flight experiment"
    : selected?.id === "orbit-branch"
      ? "Open checked-in Orbit Lab"
      : selected?.id === "keyword-orbit-branch" || selected?.id === "keyword-orbit-model-branch"
        ? "Play this orbit experiment"
      : selected?.id === "temperature-branch"
        ? "Play the temperature change"
        : selected?.id === "sealed-assumption"
          ? "Test what a leak changes"
          : "Play this pressure change";
  const submitBranch = () => {
    const text = branchDraft.trim();
    if (!text) return;
    onAddBranch(text);
    setBranchDraft("");
    setComposing(false);
  };
  return (
    <section className={styles.mapStage} aria-label="Your thought constellation">
      <header className={styles.surfaceIntro}>
        <span>{hasKeywordMatches ? "LOCAL KEYWORD MATCH · NOT AI" : "YOUR QUESTION, KEPT INTACT"}</span>
        {hasOnlyQuestion
          ? <><h2>No prepared branch matched this question.</h2><p>GPT-5.6 proposes branches when NOETHER runs inside ChatGPT. This local app has no live model, so it will not pretend. Author the first branch here.</p></>
          : hasKeywordMatches
            ? <p>These playable suggestions came from explicit words in your question. No model generated or interpreted them.</p>
            : <p>Your question has been compressed three ways. One may not be what you meant. That is the point: test one before curating the map.</p>}
        {!composing
          ? <button type="button" className={styles.addBranchButton} data-spotlight={hasOnlyQuestion} onClick={() => setComposing(true)}>Add my own branch</button>
          : <form className={styles.branchComposer} onSubmit={(event) => { event.preventDefault(); submitBranch(); }}>
            <label htmlFor="learner-branch">My branch</label>
            <input id="learner-branch" value={branchDraft} maxLength={120} autoFocus
              onChange={(event) => setBranchDraft(event.target.value)} placeholder="Maybe it happens because…" />
            <button type="submit" disabled={!branchDraft.trim()}>Add in my words</button>
            <button type="button" onClick={() => { setComposing(false); setBranchDraft(""); }}>Cancel</button>
          </form>}
      </header>
      {!hasOnlyQuestion && !curationUnlocked && <div className={styles.branchDoors} aria-label="Three testable readings of your question">
        {doorNodes.map((node, index) => {
          const runnable = runnableIds.includes(node.id) && !node.rejected;
          return <article key={node.id} data-actor={node.actor}>
            <span>DOOR {index + 1} · {node.id.startsWith("keyword-") ? "KEYWORD MATCH · NOT AI" : TYPE_LABEL[node.kind]}</span>
            <h2>{node.label}</h2>
            <p>{node.detail}</p>
            {runnable
              ? <button type="button" onClick={() => onPlay(node.id)}>PLAY THIS</button>
              : <button type="button" onClick={() => onSelect(node.id)}>KEEP THIS QUESTION</button>}
          </article>;
        })}
      </div>}

      {!hasOnlyQuestion && !curationUnlocked && <p className={styles.curationLock}>Pin, edit, and reject unlock after your first measurement—when those decisions mean something.</p>}

      {curationUnlocked && <details className={styles.curateMap}>
        <summary>CURATE MY MAP · PIN, EDIT, OR REJECT</summary>
      <div className={styles.constellationField}>
        <svg viewBox="0 0 1000 600" preserveAspectRatio="none" aria-hidden="true">
          {Object.values(state.edges).map((edge) => {
            const from = POSITIONS[edge.fromNodeId] ?? [20, 50];
            const to = POSITIONS[edge.toNodeId] ?? [80, 50];
            return <line key={edge.id} x1={from[0] * 10} y1={from[1] * 6} x2={to[0] * 10} y2={to[1] * 6}
              data-active={edge.fromNodeId === selectedNodeId || edge.toNodeId === selectedNodeId} data-relation={edge.relation} />;
          })}
        </svg>
        {nodes.map((node, index) => {
          const position = POSITIONS[node.id] ?? [28 + (index % 3) * 22, 28 + Math.floor(index / 3) * 24];
          return <button type="button" key={node.id} className={styles.constellationNode}
            style={{ left: `${position[0]}%`, top: `${position[1]}%` }} data-actor={node.actor} data-kind={node.kind}
            data-selected={selectedNodeId === node.id} data-pinned={node.pinned} data-rejected={node.rejected}
            aria-pressed={selectedNodeId === node.id}
            aria-label={`${TYPE_LABEL[node.kind]}: ${node.label}. ${node.pinned ? "Pinned. " : ""}${node.rejected ? "Rejected." : "Active."}`}
            onClick={() => onSelect(node.id)}>
            <small>{node.id.startsWith("keyword-") ? "KEYWORD MATCH · NOT AI" : TYPE_LABEL[node.kind]}</small><span>{node.label}</span>{node.pinned && <em>PINNED</em>}
            {node.rejected && <em>REJECTED</em>}
          </button>;
        })}
      </div>
      {selected && <aside className={styles.nodeInspector} aria-label="Selected thought">
        <div><span>{isKeywordMatch ? "DETERMINISTIC KEYWORD MATCH · NOT AI" : selected.actor === "learner" ? "YOUR WORDS" : selected.actor === "engine" ? "SIMULATION" : selected.actor === "source" ? "CHECKED-IN WORLD BRANCH" : "CHECKED-IN AI EXAMPLE"}</span>
          <h2>{selected.label}</h2><p>{selected.detail}</p></div>
        <p className={styles.nodeStatus} role="status">Selected · {selected.pinned ? "pinned" : "not pinned"} · {selected.rejected ? "rejected" : "active"}</p>
        <div className={styles.nodeActions}>
          {canPlay && <button className={styles.primaryAction} type="button" onClick={() => onPlay(selected.id)}>{playLabel}</button>}
          <button type="button" disabled={selected.rejected || selected.pinned} onClick={() => onPin(selected.id)}>{selected.pinned ? "Pinned" : "Pin"}</button>
          <button type="button" onClick={() => {
            const label = window.prompt("Rewrite this branch in your own words", selected.label);
            if (label?.trim()) onEdit(selected.id, label.trim(), selected.detail);
          }} disabled={selected.rejected}>Edit</button>
          {selected.id !== "question-root" && selected.kind !== "measurement" && <button type="button" disabled={selected.rejected} onClick={() => onReject(selected.id)}>{selected.rejected ? "Rejected" : "Reject"}</button>}
        </div>
        {canPlay && <p className={styles.nodeHint}>{isKeywordMatch ? "The matcher only chose a door. Deterministic code owns the experiment and its equations." : "This checked-in branch opens a bounded world. Deterministic code owns its equations."}</p>}
        {!canPlay && selected.id.startsWith("learner-branch-") && !selected.rejected && (
          <p className={styles.nodeHint}>
            Your branch stays on the map. It needs a checked-in world adapter or a validated live GPT configuration before NOETHER can run it.
          </p>
        )}
      </aside>}
      </details>}
    </section>
  );
}
