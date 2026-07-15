"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { OrbitCanvas } from "./orbit-canvas";
import { Director, LAB_DIRECTOR_PIPS, type MuseumActor } from "@/components/museum/director";
import { MuseumHeader } from "@/components/museum/museum-shell";
import { RoomExit } from "@/components/museum/room-exit";
import {
  CIRCULAR_EXPERIMENT_ID,
  ECCENTRIC_EXPERIMENT_ID,
  createSession,
  getSessionAct,
  transitionSession,
  type BeliefReplayEvent,
  type ExperimentId,
  type LearnerPredictionCommit,
  type NoetherSession,
} from "@/lib/session";
import {
  CANONICAL_COMPILATION,
  CANONICAL_INTERPRETATION,
  CANONICAL_LEARNER_STATE,
  CANONICAL_SEMANTIC_REVISION,
  REQUEST_SNAPSHOT,
  runExperiment,
} from "@/lib/noether";

const ACTS = ["CAPTURE", "FORK", "COMMIT", "BREAK", "REBUILD"] as const;
const SOURCE_PHRASE = "gravity is a little different around this orbit";
const RUN_DURATION_MS = 5400;

type ReviewAction = "approve" | "correct" | "reject";
type Signature = LearnerPredictionCommit["expectedSignature"];
type ExperimentKey = "circular" | "eccentric";
type RevisionChoice = "accept" | "decline" | "";
type TransferChoice = "A" | "B" | "unsure" | "";

const SIGNATURE_SUMMARY: Record<Signature, string> = {
  closes: "close",
  precesses: "precess",
  escapes: "escape",
  unsure: "do something I am not yet sure about",
};

const EVENT_LABELS: Record<BeliefReplayEvent["type"], string> = {
  request_frozen: "Raw words",
  interpretation_received: "GPT map",
  thought_review_committed: "Thought review",
  meaning_committed: "Meaning",
  learner_prediction_committed: "Prediction",
  compilation_received: "Compiled world",
  experiment_reported: "Experiment",
  evidence_reflection_committed: "Evidence explanation",
  belief_diff_committed: "Belief diff",
  revision_received: "GPT revision",
  revision_decided: "Decision",
  revision_run_reported: "Revision run",
  transfer_submitted: "Transfer",
  complete: "Complete",
};

const WORLD_COPY: Record<string, Readonly<{
  title: string;
  summary: string;
  term: string;
  availability: string;
}>> = {
  exponent: {
    title: "Gravity changes with distance",
    summary: "The pull has the same strength scale, but its shape changes as the orbit moves nearer or farther away.",
    term: "Physics term · radial falloff",
    availability: "Guided path · runnable now",
  },
  strength: {
    title: "Gravity is weaker everywhere",
    summary: "The shape stays inverse-square, but the source pulls less strongly at every distance.",
    term: "Physics term · source strength",
    availability: "Returns later as a new hypothesis",
  },
  environment: {
    title: "Something around the orbit interferes",
    summary: "The source and distance law stay fixed while an environmental effect adds another influence.",
    term: "Physics term · environmental correction",
    availability: "Visible boundary · outside this first lab",
  },
};

function NoetherWelcome({
  entryContext,
  onStart,
}: Readonly<{
  entryContext: "direct" | "cosmos";
  onStart(): void;
}>) {
  return (
    <div className="welcome-shell">
      <MuseumHeader
        room="lab"
        actor="YOU"
        provenanceLabel="Canonical planning fixture · no live model call"
      />
      <main className="welcome-main">
        <div className="welcome-copy">
          <span className="surface-kicker">The problem</span>
          <h1>AI can answer a different question than the one in your head.</h1>
          <p>
            NOETHER slows the answer down. You decide what your words mean, make a prediction,
            and only then let a deterministic physics engine try to break the idea.
          </p>
        </div>
        <ol className="welcome-steps" aria-label="How the guided experiment works">
          <li><b>01</b><span><strong>Keep meanings apart</strong>Check whether the AI preserved your unfinished thought.</span></li>
          <li><b>02</b><span><strong>Predict before reveal</strong>Choose what you expect and which test should expose it.</span></li>
          <li><b>03</b><span><strong>Let evidence decide</strong>Compare two worlds without calling either one true.</span></li>
        </ol>
        <blockquote data-frozen-learner-source="">
          “{REQUEST_SNAPSHOT.utterance}”
        </blockquote>
        {entryContext === "cosmos" && (
          <p className="welcome-handoff">
            Same guided phrase, now entering the lab. COSMOS carried no prediction, model, or result across this boundary.
          </p>
        )}
      </main>
      <footer className="welcome-action-row">
        <div>
          <span>About six minutes</span>
          {entryContext === "direct" && <Link href="/cosmos">First see why one phrase can collapse into one answer</Link>}
        </div>
        <button type="button" onClick={onStart}>Begin with the unfinished thought</button>
      </footer>
    </div>
  );
}

function eventAuthority(event: BeliefReplayEvent) {
  return event.actor === "learner" ? "learner" : event.actor === "gpt" ? "gpt" : "engine";
}

function asRecord(value: unknown) {
  return value as Readonly<Record<string, unknown>>;
}

function createFixtureSession() {
  let session = createSession("run-001");
  session = transitionSession(session, { type: "start_capture" });
  session = transitionSession(session, {
    type: "freeze_request",
    utterance: REQUEST_SNAPSHOT.utterance,
  });
  return transitionSession(session, {
    type: "receive_interpretation",
    interpretation: asRecord(CANONICAL_INTERPRETATION),
  });
}

function experimentId(key: ExperimentKey): ExperimentId {
  return key === "circular" ? CIRCULAR_EXPERIMENT_ID : ECCENTRIC_EXPERIMENT_ID;
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  return reduced;
}

function SourceSentence({ compact }: Readonly<{ compact: boolean }>) {
  const utterance = REQUEST_SNAPSHOT.utterance;
  const start = utterance.indexOf(SOURCE_PHRASE);
  return (
    <div className={compact ? "source-sentence source-sentence--compact" : "source-sentence"}>
      <span className="source-owner">Learner · frozen source</span>
      <p data-frozen-learner-source="">
        {utterance.slice(0, start)}
        <mark>{SOURCE_PHRASE}</mark>
        {utterance.slice(start + SOURCE_PHRASE.length)}
      </p>
      <span className="source-lock">request-001 · immutable</span>
    </div>
  );
}

function SignatureGlyph({ kind }: Readonly<{ kind: Signature }>) {
  return <span className={`signature-glyph signature-glyph--${kind}`} aria-hidden="true"><i /><i /></span>;
}

export function NoetherLab({
  entryContext = "direct",
}: Readonly<{
  entryContext?: "direct" | "cosmos";
}>) {
  const [started, setStarted] = useState(false);

  if (!started) {
    return <NoetherWelcome entryContext={entryContext} onStart={() => setStarted(true)} />;
  }

  return <NoetherInstrument />;
}

function NoetherInstrument() {
  const reducedMotion = useReducedMotion();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const inspectorCloseRef = useRef<HTMLButtonElement>(null);
  const inspectorTriggerRef = useRef<HTMLButtonElement | null>(null);
  const playbackRef = useRef(0);
  const [session, setSession] = useState<NoetherSession>(createFixtureSession);
  const [actIndex, setActIndex] = useState(0);
  const [reviews, setReviews] = useState<Record<string, ReviewAction | undefined>>({});
  const [corrections, setCorrections] = useState<Record<string, string>>({});
  const [reviewCursor, setReviewCursor] = useState(0);
  const [selectedWorld, setSelectedWorld] = useState("");
  const [forkStep, setForkStep] = useState(0);
  const [changedQuantity, setChangedQuantity] = useState("");
  const [heldFixedQuantity, setHeldFixedQuantity] = useState("");
  const [signature, setSignature] = useState<Signature | "">("");
  const [chosenExperiment, setChosenExperiment] = useState<ExperimentKey | "">("");
  const [predictionReason, setPredictionReason] = useState("");
  const [confidence, setConfidence] = useState(3);
  const [commitStep, setCommitStep] = useState(0);
  const [shutterOpening, setShutterOpening] = useState(false);
  const [currentExperiment, setCurrentExperiment] = useState<ExperimentKey>("circular");
  const [recordedExperiments, setRecordedExperiments] = useState<ReadonlySet<ExperimentKey>>(
    () => new Set(),
  );
  const [playback, setPlayback] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [rebuildStep, setRebuildStep] = useState(0);
  const [nondiscriminationExplanation, setNondiscriminationExplanation] = useState("");
  const [coherenceExplanation, setCoherenceExplanation] = useState("");
  const [beforeMeaning, setBeforeMeaning] = useState("The radial falloff changes.");
  const [afterMeaning, setAfterMeaning] = useState("The source may be weaker everywhere.");
  const [changeDriver, setChangeDriver] = useState<"evidence" | "clarification" | "both" | "no_change">("both");
  const [remainsUntested, setRemainsUntested] = useState("");
  const [revisionChoice, setRevisionChoice] = useState<RevisionChoice>("");
  const [revisionRunning, setRevisionRunning] = useState(false);
  const [transferChoice, setTransferChoice] = useState<TransferChoice>("");
  const [transferReason, setTransferReason] = useState("");
  const [inspectedEvent, setInspectedEvent] = useState<BeliefReplayEvent | null>(null);
  const [replayOpen, setReplayOpen] = useState(false);
  const [sourceExpanded, setSourceExpanded] = useState(true);

  const circularRun = useMemo(
    () => runExperiment(CANONICAL_COMPILATION.model, CIRCULAR_EXPERIMENT_ID, "candidate-run-001"),
    [],
  );
  const eccentricRun = useMemo(
    () => runExperiment(CANONICAL_COMPILATION.model, ECCENTRIC_EXPERIMENT_ID, "candidate-run-001"),
    [],
  );
  const revisionRun = useMemo(
    () => runExperiment(
      CANONICAL_SEMANTIC_REVISION.compilation.model,
      ECCENTRIC_EXPERIMENT_ID,
      "candidate-run-002",
    ),
    [],
  );
  const activeRun = currentExperiment === "circular" ? circularRun : eccentricRun;
  const activeRecorded = recordedExperiments.has(currentExperiment);

  const updateSession = useCallback((...commands: Parameters<typeof transitionSession>[1][]) => {
    setSession((current) => commands.reduce(
      (next, command) => transitionSession(next, command),
      current,
    ));
  }, []);

  useEffect(() => {
    headingRef.current?.focus();
  }, [actIndex, rebuildStep, reviewCursor, forkStep, commitStep]);

  useEffect(() => {
    if (!inspectedEvent) return;
    const frame = requestAnimationFrame(() => inspectorCloseRef.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, [inspectedEvent]);

  const closeInspector = useCallback(() => {
    setInspectedEvent(null);
    requestAnimationFrame(() => inspectorTriggerRef.current?.focus());
  }, []);

  const recordCurrentExperiment = useCallback(() => {
    if (recordedExperiments.has(currentExperiment)) return;
    updateSession({
      type: "report_experiment",
      report: {
        experimentId: experimentId(currentExperiment),
        runId: `run-001-${currentExperiment}`,
        discrimination: activeRun.discrimination,
      },
    });
    setRecordedExperiments((current) => new Set([...current, currentExperiment]));
  }, [activeRun.discrimination, currentExperiment, recordedExperiments, updateSession]);

  useEffect(() => {
    playbackRef.current = playback;
  }, [playback]);

  useEffect(() => {
    if (!playing) return;
    const startingProgress = playbackRef.current;
    const startedAt = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const next = Math.min(1, startingProgress + (now - startedAt) / RUN_DURATION_MS);
      setPlayback(next);
      if (next >= 1) {
        setPlaying(false);
        recordCurrentExperiment();
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, recordCurrentExperiment]);

  const startPlayback = () => {
    if (activeRecorded) return;
    if (reducedMotion) {
      setPlayback(1);
      recordCurrentExperiment();
      return;
    }
    setPlaying(true);
  };

  const switchExperiment = (next: ExperimentKey) => {
    if (next === currentExperiment || playing) return;
    if (!recordedExperiments.has(currentExperiment)) return;
    if (recordedExperiments.size === 1 && !recordedExperiments.has(next)) {
      updateSession({ type: "start_next_experiment" });
    }
    setCurrentExperiment(next);
    setPlayback(recordedExperiments.has(next) ? 1 : 0);
  };

  const thoughtUnits = CANONICAL_INTERPRETATION.thoughtUnits;
  const currentThoughtUnit = thoughtUnits[Math.min(reviewCursor, thoughtUnits.length - 1)];
  const currentReview = currentThoughtUnit ? reviews[currentThoughtUnit.id] : undefined;
  const currentReviewReady = currentReview === "approve"
    || (currentReview === "correct" && Boolean(corrections[currentThoughtUnit.id]?.trim()));
  const allReviewsComplete = thoughtUnits.every((unit) => {
    const action = reviews[unit.id];
    return action === "approve" || (action === "correct" && corrections[unit.id]?.trim());
  });
  const hasRejectedReview = thoughtUnits.some((unit) => reviews[unit.id] === "reject");

  const primaryState = (() => {
    if (actIndex === 0) return {
      label: reviewCursor < thoughtUnits.length - 1 ? "Review the next piece" : "Freeze my review",
      disabled: !currentReviewReady || hasRejectedReview,
      hint: currentReview === "reject"
        ? "This piece cannot enter the run. Change the review to a correction, or restart with different words."
        : `Piece ${reviewCursor + 1} of ${thoughtUnits.length}. You—not the AI—decide whether it preserved your meaning.`,
    };
    if (actIndex === 1) return {
      label: forkStep === 0 ? "Define the contrast" : "Commit this meaning",
      disabled: selectedWorld !== "exponent"
        || (forkStep === 1 && (!changedQuantity.trim() || !heldFixedQuantity.trim())),
      hint: selectedWorld && selectedWorld !== "exponent"
        ? "That is a valid different hypothesis, but this guided example runs the distance-law world."
        : forkStep === 0
          ? "Choose which meaning you want this saved example to test."
          : "Name what changes and what must stay fixed so the comparison is fair.",
    };
    if (actIndex === 2) return {
      label: shutterOpening
        ? "Opening evidence…"
        : commitStep === 0
          ? "Choose the test"
          : commitStep === 1
            ? "Explain the mechanism"
            : commitStep === 2
              ? "Set confidence"
              : "Lock my prediction",
      disabled: shutterOpening
        || (commitStep === 0 && !signature)
        || (commitStep === 1 && !chosenExperiment)
        || (commitStep === 2 && !predictionReason.trim()),
      hint: commitStep < 3
        ? `Prediction step ${commitStep + 1} of 4. Evidence is still sealed.`
        : "Check your claim. The sealed side stays empty until you freeze it.",
    };
    if (actIndex === 3) return {
      label: recordedExperiments.size === 2 ? "Explain what changed" : "Run both experiments",
      disabled: recordedExperiments.size !== 2,
      hint: recordedExperiments.size === 0
        ? "Run the experiment you chose. The pending chamber shows no path."
        : recordedExperiments.size === 1
          ? "Change only the initial conditions and run the other experiment."
          : "Both scoped reports are immutable. The learner explains them next.",
    };
    if (rebuildStep === 0) return {
      label: "Keep this explanation",
      disabled: !nondiscriminationExplanation.trim(),
      hint: "Explain the overlap before moving to the disagreement.",
    };
    if (rebuildStep === 1) return {
      label: "Commit both explanations",
      disabled: !coherenceExplanation.trim(),
      hint: "Separate numerical credibility from agreement with the named reference.",
    };
    if (rebuildStep === 2) return {
      label: "Commit my belief diff",
      disabled: !beforeMeaning.trim() || !afterMeaning.trim() || !remainsUntested.trim(),
      hint: "GPT’s revision is still sealed. The learner changes first.",
    };
    if (rebuildStep === 3) return {
      label: "Resolve this revision",
      disabled: !revisionChoice,
      hint: "Accepting creates a new run; declining preserves Run 001 only.",
    };
    if (rebuildStep === 4) return {
      label: revisionRunning ? "Running semantic revision…" : "Run 002",
      disabled: revisionRunning,
      hint: "A semantic revision is a new hypothesis, never an automatic pass.",
    };
    if (rebuildStep === 5) return {
      label: "Freeze belief replay",
      disabled: !transferChoice || !transferReason.trim(),
      hint: "Answer the unfamiliar radial-range case before feedback.",
    };
    return { label: "Belief replay complete", disabled: true, hint: "The completed session is inspect-only." };
  })();

  const handlePrimary = () => {
    if (primaryState.disabled) return;
    if (actIndex === 0) {
      if (reviewCursor < thoughtUnits.length - 1) {
        setReviewCursor((current) => current + 1);
        return;
      }
      if (!allReviewsComplete) return;
      updateSession({
        type: "commit_thought_review",
        review: thoughtUnits.map((unit) => ({
          thoughtUnitId: unit.id,
          action: reviews[unit.id],
          correctedParaphrase: reviews[unit.id] === "correct" ? corrections[unit.id] : null,
        })),
      });
      setActIndex(1);
      return;
    }
    if (actIndex === 1) {
      if (forkStep === 0) {
        setForkStep(1);
        return;
      }
      updateSession(
        { type: "select_meaning", selectedMeaning: asRecord(CANONICAL_LEARNER_STATE.selectedMeaning) },
        { type: "commit_contrast", contrast: {
          ...CANONICAL_LEARNER_STATE.forkContrast,
          changedQuantity: changedQuantity.trim(),
          heldFixedQuantity: heldFixedQuantity.trim(),
        } },
      );
      setActIndex(2);
      return;
    }
    if (actIndex === 2) {
      if (commitStep < 3) {
        setCommitStep((current) => current + 1);
        return;
      }
      if (!signature || !chosenExperiment) return;
      updateSession(
        { type: "commit_prediction", prediction: {
          interpretationId: CANONICAL_LEARNER_STATE.selectedMeaning.id,
          expectedSignature: signature,
          chosenExperiment,
          reason: predictionReason.trim(),
          confidence,
        } },
        { type: "receive_compilation", compilation: asRecord(CANONICAL_COMPILATION) },
      );
      setCurrentExperiment(chosenExperiment);
      setShutterOpening(true);
      window.setTimeout(() => {
        setPlayback(0);
        setActIndex(3);
        setShutterOpening(false);
      }, reducedMotion ? 0 : 620);
      return;
    }
    if (actIndex === 3) {
      updateSession({ type: "begin_evidence_reflection" });
      setActIndex(4);
      setRebuildStep(0);
      return;
    }
    if (rebuildStep === 0) {
      setRebuildStep(1);
      return;
    }
    if (rebuildStep === 1) {
      updateSession({ type: "commit_evidence_reflection", reflection: {
        nondiscriminationExplanation: nondiscriminationExplanation.trim(),
        coherenceVsReferenceExplanation: coherenceExplanation.trim(),
      } });
      setRebuildStep(2);
      return;
    }
    if (rebuildStep === 2) {
      updateSession(
        { type: "commit_belief_diff", beliefDiff: {
          beforeMeaning: beforeMeaning.trim(),
          afterMeaning: afterMeaning.trim(),
          changeDriver,
          remainsUntested: remainsUntested.trim(),
        } },
        { type: "begin_revision" },
        { type: "receive_revision", revision: CANONICAL_SEMANTIC_REVISION },
        { type: "begin_revision_decision" },
      );
      setRebuildStep(3);
      return;
    }
    if (rebuildStep === 3 && revisionChoice) {
      if (revisionChoice === "accept") {
        updateSession({ type: "decide_revision", decision: {
          revisionId: CANONICAL_SEMANTIC_REVISION.revisionId,
          decision: "accept",
          resultingRunId: "run-002",
        } });
        setRebuildStep(4);
      } else {
        updateSession(
          { type: "decide_revision", decision: {
            revisionId: CANONICAL_SEMANTIC_REVISION.revisionId,
            decision: "decline",
            resultingRunId: null,
          } },
          { type: "begin_transfer" },
        );
        setRebuildStep(5);
      }
      return;
    }
    if (rebuildStep === 4) {
      setRevisionRunning(true);
      updateSession({ type: "start_revision_run" });
      window.setTimeout(() => {
        updateSession(
          { type: "report_revision_run", report: {
            runId: "run-002",
            discrimination: revisionRun.discrimination,
            referencePositionRmse: revisionRun.metrics.referencePositionRmse,
          } },
          { type: "begin_transfer" },
        );
        setRevisionRunning(false);
        setRebuildStep(5);
      }, reducedMotion ? 0 : 720);
      return;
    }
    if (rebuildStep === 5 && transferChoice) {
      updateSession({ type: "submit_transfer", transfer: {
        promptId: "orbit-radius-transfer-v1",
        selectedOrbit: transferChoice,
        response: transferReason.trim(),
        submittedBeforeFeedback: true,
      } });
      setRebuildStep(6);
    }
  };

  const actName = ACTS[actIndex];
  const sessionAct = getSessionAct(session);
  const visibleEvents = session.replay.events
    .filter((event) => !(actIndex === 0 && event.type === "interpretation_received"));
  const latestEvent = visibleEvents.at(-1);
  const directorState: Readonly<{ actor: MuseumActor; prompt: string; why: string }> = (() => {
    if (actIndex === 0) return {
      actor: "GPT PROPOSAL",
      prompt: "Decide whether GPT preserved this piece of your unfinished thought.",
      why: "A fluent paraphrase can quietly replace the question you meant to ask.",
    };
    if (actIndex === 1 && forkStep === 0) return {
      actor: "GPT PROPOSAL",
      prompt: "Compare the proposed meanings, then choose the world you intend.",
      why: "Each meaning changes a different physical quantity, so each compiles into a different model.",
    };
    if (actIndex === 1) return {
      actor: "YOU",
      prompt: "Name exactly what changes and what the comparison must hold fixed.",
      why: "A fair test needs a controlled contrast, not only a preferred sentence.",
    };
    if (actIndex === 2) return {
      actor: shutterOpening ? "MODEL" : "YOU",
      prompt: shutterOpening
        ? "Your claim is locked. The deterministic model may now compile."
        : commitStep === 0
          ? "Call the orbit's shape before seeing a trajectory."
          : commitStep === 1
            ? "Choose the experiment most likely to expose the difference."
            : commitStep === 2
              ? "Explain why that experiment should separate the worlds."
              : "Check your sealed claim, set confidence, then lock it.",
      why: "Prediction-before-reveal prevents the result from rewriting what you remember believing.",
    };
    if (actIndex === 3 && playing) return {
      actor: "MODEL",
      prompt: "Watch the deterministic trace; the engine, not GPT, computes it.",
      why: "Only the experiment changes here. The compiled model remains immutable across both runs.",
    };
    if (actIndex === 3 && !activeRecorded) return {
      actor: "MODEL",
      prompt: "Run your chosen experiment; the chamber contains only initial conditions.",
      why: "Only the experiment changes here. The compiled model remains immutable across both runs.",
    };
    if (actIndex === 3) return {
      actor: "EVIDENCE",
      prompt: recordedExperiments.size === 1
        ? "Change only the initial distance and run the other experiment."
        : "Compare what overlap concealed with what the wider orbit exposed.",
      why: "One test can hide a difference that another initial condition exposes.",
    };
    if (rebuildStep <= 2) return {
      actor: "YOU",
      prompt: rebuildStep === 0
        ? "Explain why perfect overlap could not distinguish the worlds."
        : rebuildStep === 1
          ? "Separate numerical coherence from agreement with the reference."
          : "Write what changed before seeing GPT's proposed revision.",
      why: "GPT's revision remains sealed until your interpretation of the evidence is committed.",
    };
    if (rebuildStep === 3) return {
      actor: "GPT PROPOSAL",
      prompt: "GPT proposes another meaning. Accept it only as a new hypothesis.",
      why: "The proposal changes the interpretation class; it does not inherit the previous result.",
    };
    if (rebuildStep === 4) return {
      actor: "MODEL",
      prompt: "Run the revision against the same named reference.",
      why: "A revision earns a fresh run, not a reward for sounding more plausible.",
    };
    return {
      actor: "YOU",
      prompt: rebuildStep === 5
        ? "Transfer the principle to an unfamiliar orbit before feedback."
        : "Inspect the belief replay and keep the remaining uncertainty visible.",
      why: "The final artifact records authorship and uncertainty; it does not assign mastery.",
    };
  })();

  return (
    <div className="noether-shell" data-act={actName.toLowerCase()} data-rebuild-step={rebuildStep}>
      <MuseumHeader
        room="lab"
        actor={directorState.actor}
        provenanceLabel="Canonical planning fixture · no live model call"
        showActor={false}
      />
      <Director
        actor={directorState.actor}
        prompt={directorState.prompt}
        why={directorState.why}
        pips={LAB_DIRECTOR_PIPS}
        activePip={actIndex}
      />

      <main className="living-field">
        <button
          className="mobile-source-toggle"
          type="button"
          aria-expanded={sourceExpanded}
          onClick={() => setSourceExpanded((value) => !value)}
        >
          {sourceExpanded ? "Collapse source" : "Show source"}
        </button>
        {sourceExpanded && <SourceSentence compact={actIndex > 0} />}
        <div className="hypothesis-thread" aria-hidden="true"><i /><i /><i /></div>

        {actIndex === 0 && (
          <section className="act-surface capture-surface" aria-labelledby="capture-heading">
            <div className="surface-intro">
              <span className="surface-kicker">Before the equation</span>
              <h1 id="capture-heading" ref={headingRef} tabIndex={-1}>Do not answer it yet.</h1>
              <p>First, make the AI prove that it preserved the unfinished thought.</p>
            </div>
            <div className="annotation-field">
              {currentThoughtUnit && (
                <article className="source-annotation" key={currentThoughtUnit.id} data-index={reviewCursor + 1}>
                  <div className="annotation-bracket" aria-hidden="true" />
                  <span className="proposal-owner">AI proposal · piece {reviewCursor + 1} of {thoughtUnits.length}</span>
                  <q>{currentThoughtUnit.quotedUserWords}</q>
                  <p>{currentThoughtUnit.paraphrase}</p>
                  <div className="inline-actions" role="group" aria-label={`Review proposal ${reviewCursor + 1}`}>
                    {(["approve", "correct", "reject"] as const).map((action) => (
                      <button
                        type="button"
                        key={action}
                        aria-pressed={reviews[currentThoughtUnit.id] === action}
                        onClick={() => setReviews((current) => ({ ...current, [currentThoughtUnit.id]: action }))}
                      >
                        {action === "approve" ? "That matches" : action === "correct" ? "Let me fix it" : "That changes it"}
                      </button>
                    ))}
                  </div>
                  {reviews[currentThoughtUnit.id] === "correct" && (
                    <label className="inline-correction">
                      <span>Your faithful paraphrase</span>
                      <input
                        value={corrections[currentThoughtUnit.id] ?? ""}
                        maxLength={280}
                        onChange={(event) => setCorrections((current) => ({
                          ...current,
                          [currentThoughtUnit.id]: event.target.value,
                        }))}
                      />
                    </label>
                  )}
                </article>
              )}
            </div>
          </section>
        )}

        {actIndex === 1 && (
          <section className="act-surface fork-surface" aria-labelledby="fork-heading">
            <div className="surface-intro surface-intro--compact">
              <span className="surface-kicker">The hidden decision</span>
              <h1 id="fork-heading" ref={headingRef} tabIndex={-1}>One sentence. Three physical worlds.</h1>
            </div>
            {forkStep === 0 ? (
              <>
                <div className="branch-origin"><span>“different” could change…</span></div>
                <div className="branch-lines" aria-hidden="true"><i /><i /><i /></div>
                <div className="world-branches" role="group" aria-label="Possible meanings">
                  {CANONICAL_INTERPRETATION.candidates.map((candidate, index) => {
                    const copy = WORLD_COPY[candidate.id];
                    return (
                      <button
                        type="button"
                        className="world-branch"
                        key={candidate.id}
                        data-world={candidate.id}
                        data-selected={selectedWorld === candidate.id}
                        aria-pressed={selectedWorld === candidate.id}
                        onClick={() => setSelectedWorld(candidate.id)}
                      >
                        <span className="branch-index">0{index + 1}</span>
                        <strong>{copy?.title ?? candidate.label}</strong>
                        <span>{copy?.summary ?? candidate.paraphrase}</span>
                        <em>{copy?.term} · {copy?.availability}</em>
                      </button>
                    );
                  })}
                </div>
              </>
            ) : (
              <div className="contrast-stage">
                <span className="surface-kicker">Your chosen meaning</span>
                <h2>{WORLD_COPY[selectedWorld]?.title}</h2>
                <p>{WORLD_COPY[selectedWorld]?.summary}</p>
                <div className="contrast-sentence">
                  <span>This world changes</span>
                  <input
                    aria-label="What changes"
                    placeholder="one physical quantity"
                    value={changedQuantity}
                    maxLength={140}
                    onChange={(event) => setChangedQuantity(event.target.value)}
                  />
                  <span>while holding</span>
                  <input
                    aria-label="What stays fixed"
                    placeholder="one condition"
                    value={heldFixedQuantity}
                    maxLength={140}
                    onChange={(event) => setHeldFixedQuantity(event.target.value)}
                  />
                  <span>fixed.</span>
                </div>
              </div>
            )}
          </section>
        )}

        {actIndex === 2 && (
          <section className={`act-surface commit-surface ${shutterOpening ? "is-opening" : ""}`} aria-labelledby="commit-heading">
            <div className="surface-intro surface-intro--compact">
              <span className="surface-kicker">Learner first</span>
              <h1 id="commit-heading" ref={headingRef} tabIndex={-1}>Seal a prediction before the world speaks.</h1>
            </div>
            <div className="commit-track">
              <span className="commit-progress">Prediction · {commitStep + 1} / 4</span>
              {commitStep === 0 && (
                <fieldset className="signature-set">
                  <legend>What shape do you expect the orbit to make?</legend>
                  <div className="signature-choices">
                    {(["closes", "precesses", "escapes", "unsure"] as const).map((value) => (
                      <button
                        type="button"
                        key={value}
                        aria-pressed={signature === value}
                        onClick={() => setSignature(value)}
                      >
                        <SignatureGlyph kind={value} />
                        <span>{value}</span>
                      </button>
                    ))}
                  </div>
                </fieldset>
              )}
              {commitStep === 1 && (
                <fieldset className="specimen-set">
                  <legend>Which neutral test should expose the difference?</legend>
                  <button type="button" aria-pressed={chosenExperiment === "circular"} onClick={() => setChosenExperiment("circular")}>
                    <b>Nearly unchanging distance</b><span>Experiment A · start at r = 1.00</span>
                  </button>
                  <button type="button" aria-pressed={chosenExperiment === "eccentric"} onClick={() => setChosenExperiment("eccentric")}>
                    <b>A wide range of distances</b><span>Experiment B · start at r = 0.60</span>
                  </button>
                </fieldset>
              )}
              {commitStep === 2 && (
                <label className="reason-line">
                  <span>Why should that test expose the difference?</span>
                  <textarea value={predictionReason} maxLength={280} rows={4} placeholder="Explain the mechanism in your own words" onChange={(event) => setPredictionReason(event.target.value)} />
                </label>
              )}
              {commitStep === 3 && (
                <div className="commit-summary">
                  <span className="surface-kicker">Your sealed claim</span>
                  <p>I expect the orbit to <b>{signature ? SIGNATURE_SUMMARY[signature] : "not set"}</b>.</p>
                  <p>I chose <b>Experiment {chosenExperiment === "circular" ? "A" : "B"}</b> because {predictionReason}</p>
                  <fieldset className="confidence-ticks">
                    <legend>How confident are you?</legend>
                    {[1, 2, 3, 4, 5].map((value) => (
                      <button key={value} type="button" aria-pressed={confidence === value} onClick={() => setConfidence(value)}>{value}</button>
                    ))}
                  </fieldset>
                </div>
              )}
            </div>
            <div className="evidence-wall" aria-hidden="true">
              <div className="wall-panel wall-panel--top" />
              <div className="wall-panel wall-panel--bottom" />
              <div className="wall-copy"><b>Evidence sealed</b><span>This side stays empty until you lock your claim</span></div>
            </div>
          </section>
        )}

        {actIndex === 3 && (
          <section className="act-surface break-surface" aria-labelledby="break-heading">
            <h1 id="break-heading" ref={headingRef} tabIndex={-1} className="break-focus-heading">BREAK / Attack the model</h1>
            <div className="equation-pin">
              <span>Held fixed</span>
              <code>a = −μr / r³ · (r₀/r)<sup>ε</sup> · μ=1 · r₀=1 · ε=0.1</code>
            </div>
            <div className="experiment-rail" role="group" aria-label="Experiment initial conditions">
              <button type="button" aria-pressed={currentExperiment === "circular"} disabled={playing || (!recordedExperiments.has(currentExperiment) && currentExperiment !== "circular")} onClick={() => switchExperiment("circular")}>
                <span>A</span><b>{recordedExperiments.has("circular") ? "Circular trap" : "r 1.00"}</b>
              </button>
              <div className="radial-lever" aria-hidden="true"><i data-open={currentExperiment === "eccentric"} /></div>
              <button type="button" aria-pressed={currentExperiment === "eccentric"} disabled={playing || (!recordedExperiments.has(currentExperiment) && currentExperiment !== "eccentric")} onClick={() => switchExperiment("eccentric")}>
                <span>B</span><b>{recordedExperiments.has("eccentric") ? "Eccentric probe" : "r 0.60"}</b>
              </button>
            </div>
            <div className="orbit-field">
              <OrbitCanvas
                reference={activeRun.referencePrimary.samples}
                candidate={activeRun.candidatePrimary.samples}
                progress={playback}
                experiment={currentExperiment}
              />
              <div className="prediction-ledger">
                <span><b>Learner · locked first</b>{signature || "—"} · {confidence}/5</span>
                <span><b>GPT proposal · independent</b>{currentExperiment === "circular" ? "closes / overlapping" : "precesses / separating"}</span>
              </div>
              {!activeRecorded && playback === 0 && (
                <div className="pending-initial-state"><span>Initial conditions only</span><b>No trajectory. No verdict.</b></div>
              )}
              {activeRecorded && currentExperiment === "circular" && (
                <div className="attached-verdict attached-verdict--non" aria-live="polite">
                  <span>NON-DISCRIMINATING · BELOW THRESHOLD</span>
                  <h2>The lines overlap. This test cannot tell the worlds apart.</h2>
                  <p>At r=r₀, the changed factor equals one. Agreement here supports neither world.</p>
                </div>
              )}
              {activeRecorded && currentExperiment === "eccentric" && (
                <div className="attached-verdict attached-verdict--fail" aria-live="polite">
                  <span>DISCRIMINATING · ABOVE THRESHOLD</span>
                  <h2>Internally coherent. Does not agree with this named benchmark.</h2>
                  <strong>20.2° <small>/ orbit</small></strong>
                  <p>Position RMSE 0.934 &gt; 0.050 · independent-solver RMSE 9.16e−6.</p>
                </div>
              )}
            </div>
            <div className="playback-controls">
              {!activeRecorded && (
                <button type="button" onClick={playing ? () => setPlaying(false) : startPlayback}>{playing ? "Pause trace" : playback > 0 ? "Resume trace" : "Run this experiment"}</button>
              )}
              <label>
                <span>Evidence time</span>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={Math.round(playback * 100)}
                  disabled={activeRecorded}
                  onChange={(event) => {
                    setPlaying(false);
                    const next = Number(event.target.value) / 100;
                    setPlayback(next);
                    if (next >= 1) recordCurrentExperiment();
                  }}
                />
                <output>{Math.round(playback * 100)}%</output>
              </label>
              {activeRecorded && recordedExperiments.size === 1 && (
                <button className="open-range" type="button" onClick={() => switchExperiment(currentExperiment === "circular" ? "eccentric" : "circular")}>
                  Open the radial range <span>change initial conditions only →</span>
                </button>
              )}
            </div>
            <table className="sr-only">
              <caption>Text equivalent for active deterministic experiment</caption>
              <tbody>
                <tr><th>Experiment</th><td>{currentExperiment === "circular" ? "A, circular r=1" : "B, eccentric r=0.6"}</td></tr>
                <tr><th>Candidate equation</th><td>Power-law radial falloff with mu one, r zero one, epsilon zero point one</td></tr>
                <tr><th>Status</th><td>{activeRecorded ? activeRun.discrimination.status : "No result"}</td></tr>
                <tr><th>Metric</th><td>{activeRecorded ? activeRun.metrics.referencePositionRmse : "Pending"}</td></tr>
                <tr><th>Threshold</th><td>Position RMSE 0.050 over four periods</td></tr>
                <tr><th>Reference</th><td>Synthetic Kepler reference</td></tr>
              </tbody>
            </table>
          </section>
        )}

        {actIndex === 4 && (
          <section className="act-surface rebuild-surface" aria-labelledby="rebuild-heading">
            <div className="evidence-ghost" aria-hidden="true">
              <OrbitCanvas reference={eccentricRun.referencePrimary.samples} candidate={eccentricRun.candidatePrimary.samples} progress={1} experiment="eccentric" />
            </div>
            <div className="rebuild-thread" aria-hidden="true"><i /><i /></div>
            <div className="rebuild-prompt">
              {rebuildStep === 0 && (
                <>
                  <span className="surface-kicker">At the merged trace</span>
                  <h1 id="rebuild-heading" ref={headingRef} tabIndex={-1}>Why did perfect overlap tell us so little?</h1>
                  <textarea value={nondiscriminationExplanation} maxLength={280} rows={3} placeholder="Explain the limitation of the experiment, not the model" onChange={(event) => setNondiscriminationExplanation(event.target.value)} />
                </>
              )}
              {rebuildStep === 1 && (
                <>
                  <span className="surface-kicker">At the divergence wedge</span>
                  <h1 id="rebuild-heading" ref={headingRef} tabIndex={-1}>What is the difference between coherence and agreement?</h1>
                  <textarea value={coherenceExplanation} maxLength={280} rows={3} placeholder="Stable invariants show… The named reference comparison shows…" onChange={(event) => setCoherenceExplanation(event.target.value)} />
                </>
              )}
              {rebuildStep === 2 && (
                <>
                  <span className="surface-kicker">Learner-owned belief diff</span>
                  <h1 id="rebuild-heading" ref={headingRef} tabIndex={-1}>Change the meaning before GPT changes the equation.</h1>
                  <label><span>I meant before</span><input value={beforeMeaning} maxLength={280} onChange={(event) => setBeforeMeaning(event.target.value)} /></label>
                  <label><span>I mean now</span><input value={afterMeaning} maxLength={280} onChange={(event) => setAfterMeaning(event.target.value)} /></label>
                  <label><span>The change came from</span><select value={changeDriver} onChange={(event) => setChangeDriver(event.target.value as typeof changeDriver)}><option value="evidence">evidence</option><option value="clarification">clarification</option><option value="both">both</option><option value="no_change">no change</option></select></label>
                  <label><span>This still does not test</span><input value={remainsUntested} maxLength={280} placeholder="one honest remaining uncertainty" onChange={(event) => setRemainsUntested(event.target.value)} /></label>
                </>
              )}
              {rebuildStep === 3 && (
                <>
                  <span className="surface-kicker surface-kicker--gpt">GPT proposal · revealed after learner commit</span>
                  <h1 id="rebuild-heading" ref={headingRef} tabIndex={-1}>Change the semantic class, not the tuning knob.</h1>
                  <div className="semantic-diff-line">
                    <span><b>Run 001</b>radial falloff changes · power law · ε=0.1</span>
                    <i aria-hidden="true">→</i>
                    <span><b>Proposed Run 002</b>source weakens · inverse square · μ=0.8</span>
                  </div>
                  <div className="revision-decisions" role="group" aria-label="Revision decision">
                    <button type="button" aria-pressed={revisionChoice === "accept"} onClick={() => setRevisionChoice("accept")}>Accept as a new hypothesis</button>
                    <button type="button" aria-pressed={revisionChoice === "decline"} onClick={() => setRevisionChoice("decline")}>Decline and preserve Run 001</button>
                  </div>
                </>
              )}
              {rebuildStep === 4 && (
                <>
                  <span className="surface-kicker surface-kicker--engine">Deterministic run · pending</span>
                  <h1 id="rebuild-heading" ref={headingRef} tabIndex={-1}>{revisionRunning ? "Run 002 is under attack." : "The revision has not earned a result."}</h1>
                  <p className="run-two-copy">The new inverse-square model restores radial shape and changes source strength. It still must face the same named reference.</p>
                  {revisionRunning && <div className="run-scan" aria-label="Revision run in progress"><i /></div>}
                </>
              )}
              {rebuildStep === 5 && (
                <>
                  <span className="surface-kicker">Unseen transfer · learner first</span>
                  {revisionChoice === "accept" && (
                    <div className="run-two-result" role="status">
                      <b>Run 002 · tested, not vindicated</b>
                      <span>solver coherence {revisionRun.metrics.numericalCredibility.toLowerCase()} · reference RMSE {revisionRun.metrics.referencePositionRmse?.toFixed(3)} &gt; 0.050</span>
                    </div>
                  )}
                  {revisionChoice === "decline" && (
                    <div className="run-two-result run-two-result--declined" role="status">
                      <b>Run 002 · declined</b>
                      <span>The proposal remains visible, but no trajectory was manufactured for it.</span>
                    </div>
                  )}
                  <h1 id="rebuild-heading" ref={headingRef} tabIndex={-1}>Which orbit better exposes changed radial falloff?</h1>
                  <div className="transfer-ranges" role="group" aria-label="Transfer orbit choice">
                    <button type="button" aria-pressed={transferChoice === "A"} onClick={() => setTransferChoice("A")}><b>Orbit A</b><span>r = 0.95…1.05</span><i className="range-glyph range-glyph--narrow" /></button>
                    <button type="button" aria-pressed={transferChoice === "B"} onClick={() => setTransferChoice("B")}><b>Orbit B</b><span>r = 0.55…1.45</span><i className="range-glyph range-glyph--wide" /></button>
                    <button type="button" aria-pressed={transferChoice === "unsure"} onClick={() => setTransferChoice("unsure")}><b>Unsure</b><span>preserve uncertainty</span></button>
                  </div>
                  <label><span>Your mechanism</span><textarea value={transferReason} maxLength={280} rows={2} placeholder="Why should that radial range distinguish the laws?" onChange={(event) => setTransferReason(event.target.value)} /></label>
                </>
              )}
              {rebuildStep === 6 && (
                <>
                  <span className="surface-kicker">Belief replay · complete</span>
                  <h1 id="rebuild-heading" ref={headingRef} tabIndex={-1}>You did not receive an answer. You built an experiment.</h1>
                  <div className="completion-line"><span>{beforeMeaning}</span><i>→</i><span>{afterMeaning}</span></div>
                  <p className="completion-note">No mastery badge. No claim of truth. The artifact records what changed, who changed it, and what remains untested.</p>
                  <RoomExit
                    roomId="lab"
                    bridge="Even physics-shaped evidence can mislead when the model, domain, or benchmark is wrong."
                    nextHref="/conservation?tour=1"
                    nextLabel="Enter Conservation Landscape"
                  />
                </>
              )}
            </div>
          </section>
        )}
      </main>

      <footer className="provenance-seam">
        <div className="artifact-stream" aria-label="Immutable belief replay artifacts">
          <button type="button" className="seam-label replay-toggle" aria-expanded={replayOpen} onClick={() => setReplayOpen(true)}>
            Belief replay <b>{String(visibleEvents.length).padStart(2, "0")}</b>
          </button>
          <span className="replay-latest">
            {latestEvent ? <><b>Latest · {latestEvent.actor}</b>{EVENT_LABELS[latestEvent.type]}</> : "No committed artifact yet"}
          </span>
        </div>
        <div className="primary-zone">
          <span className="primary-hint">{primaryState.hint}</span>
          <button type="button" className="primary-action" disabled={primaryState.disabled} onClick={handlePrimary}>{primaryState.label}</button>
        </div>
      </footer>

      <div className="session-integrity" aria-hidden="true">{sessionAct === actName ? "state aligned" : `state ${sessionAct.toLowerCase()}`}</div>

      {replayOpen && (
        <aside className="belief-replay-drawer" aria-labelledby="replay-title">
          <button type="button" className="inspector-close" onClick={() => setReplayOpen(false)}>Close</button>
          <span className="surface-kicker">Immutable session history</span>
          <h2 id="replay-title">Belief replay</h2>
          <p>Inspecting a snapshot never changes the current experiment.</p>
          <ol>
            {visibleEvents.map((event) => (
              <li key={`${event.sequence}-${event.snapshotId}`}>
                <button
                  type="button"
                  className={`replay-event replay-event--${eventAuthority(event)}`}
                  onClick={(clickEvent) => {
                    inspectorTriggerRef.current = clickEvent.currentTarget;
                    setReplayOpen(false);
                    setInspectedEvent(event);
                  }}
                >
                  <b>{String(event.sequence).padStart(2, "0")}</b>
                  <span>{EVENT_LABELS[event.type]}</span>
                  <em>{event.actor}</em>
                </button>
              </li>
            ))}
          </ol>
        </aside>
      )}

      {inspectedEvent && (
        <aside
          className="artifact-inspector"
          aria-labelledby="artifact-title"
          onKeyDown={(event) => {
            if (event.key === "Escape") closeInspector();
          }}
        >
          <button ref={inspectorCloseRef} className="inspector-close" type="button" onClick={closeInspector}>Close</button>
          <span className={`authority authority--${eventAuthority(inspectedEvent)}`}>{inspectedEvent.actor}</span>
          <h2 id="artifact-title">{EVENT_LABELS[inspectedEvent.type]}</h2>
          <p>Immutable snapshot <code>{inspectedEvent.snapshotId}</code> · event {inspectedEvent.sequence}</p>
          <pre>{JSON.stringify(session.snapshots[inspectedEvent.snapshotId]?.data ?? {}, null, 2)}</pre>
        </aside>
      )}
    </div>
  );
}
