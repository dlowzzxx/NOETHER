"use client";

import { useState } from "react";
import type { ConstellationNode, ConstellationState } from "@/lib/curiosity";
import styles from "./workbench.module.css";

const POSITIONS: Readonly<Record<string, readonly [number, number]>> = {
  "question-root": [14, 50], "pressure-branch": [40, 25], "temperature-branch": [40, 50],
  "wall-branch": [40, 75], "sealed-assumption": [62, 14], "pressure-result": [70, 28],
  "wall-open-question": [88, 28],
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
  const canPlay = Boolean(selected && ["pressure-branch", "mission-branch", "orbit-branch"].includes(selected.id) && !selected.rejected);
  const playLabel = selected?.id === "mission-branch"
    ? "Open checked-in Artemis world"
    : selected?.id === "orbit-branch"
      ? "Open checked-in Orbit Lab"
      : "Play this pressure branch";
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
        <span>YOUR QUESTION, KEPT INTACT</span>
        <p>Select a branch. Change it, reject it, or turn the testable one into a world.</p>
        {!composing
          ? <button type="button" className={styles.addBranchButton} onClick={() => setComposing(true)}>Add my own branch</button>
          : <form className={styles.branchComposer} onSubmit={(event) => { event.preventDefault(); submitBranch(); }}>
            <label htmlFor="learner-branch">My branch</label>
            <input id="learner-branch" value={branchDraft} maxLength={120} autoFocus
              onChange={(event) => setBranchDraft(event.target.value)} placeholder="Maybe it happens because…" />
            <button type="submit" disabled={!branchDraft.trim()}>Add in my words</button>
            <button type="button" onClick={() => { setComposing(false); setBranchDraft(""); }}>Cancel</button>
          </form>}
      </header>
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
            <small>{TYPE_LABEL[node.kind]}</small><span>{node.label}</span>{node.pinned && <em>PINNED</em>}
            {node.rejected && <em>REJECTED</em>}
          </button>;
        })}
      </div>
      {selected && <aside className={styles.nodeInspector} aria-label="Selected thought">
        <div><span>{selected.actor === "learner" ? "YOUR WORDS" : selected.actor === "engine" ? "SIMULATION" : selected.actor === "source" ? "CHECKED-IN WORLD BRANCH" : "CHECKED-IN AI EXAMPLE"}</span>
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
        {canPlay && <p className={styles.nodeHint}>This checked-in branch opens a bounded world. Deterministic code owns its equations.</p>}
        {!canPlay && selected.id.startsWith("learner-branch-") && !selected.rejected && (
          <p className={styles.nodeHint}>
            Your branch stays on the map. It needs a checked-in world adapter or a validated live GPT configuration before NOETHER can run it.
          </p>
        )}
      </aside>}
    </section>
  );
}
