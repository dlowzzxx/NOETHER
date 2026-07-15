"use client";

import { useEffect, useMemo, useState } from "react";

import { Director, type MuseumActor } from "@/components/museum/director";
import { MuseumHeader } from "@/components/museum/museum-shell";
import { RoomExit } from "@/components/museum/room-exit";
import type { ProvenanceItem } from "@/components/museum/provenance-drawer";
import type { CompactNasaReference } from "@/lib/mission/nasa-reference.ts";
import { MissionCanvas } from "./mission-canvas";
import {
  MISSION_BRANCHES,
  type MissionBranchId,
  type MissionOutcome,
} from "./mission-scenarios";
import styles from "./mission.module.css";

type RoomPhase = "predict" | "model" | "evidence";
type ReferenceStatus = "idle" | "loading" | "ready" | "error";

interface Commitment {
  readonly branchId: MissionBranchId;
  readonly prediction: MissionOutcome;
}

const BRIDGE = "Small choices branch under one law; good judgment keeps the model and evidence visible.";
const OUTCOMES: readonly MissionOutcome[] = ["ARRIVE", "MISS", "IMPACT", "RETURN"];

const PROVENANCE_ITEMS: readonly ProvenanceItem[] = Object.freeze([
  {
    label: "PRIOR WORK",
    detail: "The original owner-built browser simulator and mission teaching grammar predate Build Week.",
  },
  {
    label: "MODEL",
    detail: "Build Week extraction: typed deterministic planar restricted Earth–Moon velocity-Verlet code.",
  },
  {
    label: "EVIDENCE",
    detail: "NASA/JSC/FOD/FDO Artemis II flight-derived planning/reference ephemeris, EME2000 and UTC.",
  },
  {
    label: "LIMIT",
    detail: "Educational comparison only; not flight software, telemetry at every sample, NASA-certified, or endorsed.",
  },
]);

const DIRECTOR: Record<RoomPhase, Readonly<{ actor: MuseumActor; prompt: string; why: string }>> = {
  predict: {
    actor: "YOU",
    prompt: "Choose one burn, then commit what its future will be.",
    why: "The trajectory stays sealed so the model cannot write your prediction for you.",
  },
  model: {
    actor: "MODEL",
    prompt: "Scrub all three futures, then inspect the consequence of your five metres per second.",
    why: "One deterministic law receives three nearby initial conditions and owns every displayed classification.",
  },
  evidence: {
    actor: "EVIDENCE",
    prompt: "Compare range and speed without pretending two different frames are the same trajectory.",
    why: "The NASA lane is a named 3D EME2000 reference, not a score for this planar model.",
  },
};

function useReducedMotion(): boolean {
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

function isCompactReference(value: unknown): value is CompactNasaReference {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const record = value as Record<string, unknown>;
  if (record.schemaVersion !== "noether.artemis-ii.reference.v1") return false;
  if (record.referenceFrame !== "EME2000" || record.timeSystem !== "UTC") return false;
  if (!Array.isArray(record.samples) || record.samples.length === 0) return false;
  return record.samples.every((sample) => (
    Array.isArray(sample)
    && sample.length === 8
    && sample.every((field) => typeof field === "number" && Number.isFinite(field))
  ));
}

function branchById(id: MissionBranchId) {
  return MISSION_BRANCHES.find((branch) => branch.id === id) ?? MISSION_BRANCHES[1];
}

export function MissionLab() {
  const reducedMotion = useReducedMotion();
  const [phase, setPhase] = useState<RoomPhase>("predict");
  const [selectedBranchId, setSelectedBranchId] = useState<MissionBranchId | null>(null);
  const [prediction, setPrediction] = useState<MissionOutcome | null>(null);
  const [commitment, setCommitment] = useState<Commitment | null>(null);
  const [modelProgress, setModelProgress] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [nasaReference, setNasaReference] = useState<CompactNasaReference | null>(null);
  const [referenceStatus, setReferenceStatus] = useState<ReferenceStatus>("idle");
  const [nasaProgress, setNasaProgress] = useState(0);
  const director = DIRECTOR[phase];
  const committedBranch = branchById(commitment?.branchId ?? "nominal");
  const displayedModelProgress = reducedMotion && phase !== "predict" ? 1 : modelProgress;
  const displayedPlaying = playing && !reducedMotion;

  useEffect(() => {
    if (!playing || phase === "predict" || reducedMotion) return;
    let previous = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const delta = now - previous;
      previous = now;
      setModelProgress((current) => {
        const next = Math.min(1, current + (delta / 12_000));
        if (next >= 1) setPlaying(false);
        return next;
      });
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [phase, playing, reducedMotion]);

  useEffect(() => {
    if (phase !== "evidence") return;
    const controller = new AbortController();
    fetch("/data/artemis-ii/artemis-ii-eme2000.v1.json", {
      cache: "force-cache",
      signal: controller.signal,
    })
      .then((response) => {
        if (!response.ok) throw new Error(`REFERENCE_HTTP_${response.status}`);
        return response.json() as Promise<unknown>;
      })
      .then((value) => {
        if (!isCompactReference(value)) throw new Error("REFERENCE_SCHEMA_INVALID");
        setNasaReference(value);
        setReferenceStatus("ready");
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setReferenceStatus("error");
      });
    return () => controller.abort();
  }, [phase]);

  const nasaSample = useMemo(() => {
    if (!nasaReference) return null;
    const index = Math.min(
      nasaReference.samples.length - 1,
      Math.round(nasaProgress * (nasaReference.samples.length - 1)),
    );
    return nasaReference.samples[index];
  }, [nasaProgress, nasaReference]);

  const nasaMetrics = useMemo(() => {
    if (!nasaSample) return null;
    return {
      elapsedDays: nasaSample[1] / 86_400,
      earthRangeKm: Math.hypot(nasaSample[2], nasaSample[3], nasaSample[4]),
      speedKmS: Math.hypot(nasaSample[5], nasaSample[6], nasaSample[7]),
    };
  }, [nasaSample]);

  const commitPrediction = () => {
    if (!selectedBranchId || !prediction) return;
    setCommitment(Object.freeze({ branchId: selectedBranchId, prediction }));
    setPhase("model");
    setModelProgress(reducedMotion ? 1 : 0);
    setPlaying(!reducedMotion);
  };

  const togglePlayback = () => {
    if (reducedMotion) {
      setPlaying(false);
      setModelProgress(1);
      return;
    }
    if (modelProgress >= 1) setModelProgress(0);
    setPlaying((current) => !current);
  };

  const revealEvidence = () => {
    setPlaying(false);
    setModelProgress(1);
    setReferenceStatus("loading");
    setPhase("evidence");
  };

  const predictionMatched = Boolean(
    commitment && commitment.prediction === committedBranch.outcome,
  );

  return (
    <main className={styles.shell} data-phase={phase} data-reduced-motion={reducedMotion}>
      <MuseumHeader
        room="mission"
        actor={director.actor}
        provenanceLabel="Prior simulator · rebuilt + NASA/JSC reference"
        provenanceItems={PROVENANCE_ITEMS}
      />
      <Director actor={director.actor} prompt={director.prompt} why={director.why} />

      <div className={styles.room}>
        <header className={styles.intro}>
          <div>
            <span className={styles.eyebrow}>ARTEMIS MISSION ROOM / CONTROLLED PREDICTION</span>
            <h1>Five metres per second can choose a different future.</h1>
          </div>
          <p className={styles.priorLabel}>
            <b>PRIOR SIMULATOR · APRIL 2026</b>
            <span>RE-ENGINEERED + NASA REFERENCE · BUILD WEEK JULY 2026</span>
          </p>
        </header>

        {phase !== "predict" && commitment && (
          <section className={styles.consequence} aria-live="polite" aria-labelledby="mission-consequence">
            <span>ONE DOMINANT CONSEQUENCE / {committedBranch.label}</span>
            <h2 id="mission-consequence">{committedBranch.outcome}: {committedBranch.consequence}</h2>
            <p>
              You predicted <b>{commitment.prediction}</b>. The deterministic model classified this branch as{" "}
              <b>{committedBranch.outcome}</b>—{predictionMatched ? "the same call" : "a belief worth updating"}.
            </p>
          </section>
        )}

        <div className={styles.workbench}>
          <section className={styles.visualPanel} aria-labelledby="mission-visual-title">
            <header className={styles.panelHeader}>
              <div>
                <span>DETERMINISTIC INSTRUMENT</span>
                <h2 id="mission-visual-title">Three nearby burns, one fixed law</h2>
              </div>
              <span className={styles.authorTag}>MODEL</span>
            </header>

            <MissionCanvas
              branches={MISSION_BRANCHES}
              selectedBranchId={commitment?.branchId ?? selectedBranchId ?? "nominal"}
              revealed={phase !== "predict"}
              modelProgress={displayedModelProgress}
              nasaReference={phase === "evidence" ? nasaReference : null}
              nasaProgress={nasaProgress}
            />

            <p id="mission-canvas-description" className={styles.srOnly}>
              {phase === "predict"
                ? "Three deterministic model trajectories are sealed until a learner prediction is committed."
                : `The minus five metres per second branch is ${MISSION_BRANCHES[0].outcome}; the nominal branch is ${MISSION_BRANCHES[1].outcome}; the plus five metres per second branch is ${MISSION_BRANCHES[2].outcome}. ${phase === "evidence" ? "A separate NASA/JSC EME2000 X–Y reference projection is shown below the model plot." : "NASA evidence is not yet open."}`}
            </p>

            {phase !== "predict" && (
              <div className={styles.playback} aria-label="Model trajectory playback">
                <button type="button" onClick={togglePlayback} aria-pressed={displayedPlaying}>
                  {displayedPlaying ? "PAUSE" : displayedModelProgress >= 1 ? "REPLAY" : "PLAY"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPlaying(false);
                    setModelProgress((current) => Math.min(1, current + 0.05));
                  }}
                >
                  STEP +5%
                </button>
                <label>
                  <span>MODEL REPLAY <output>{Math.round(displayedModelProgress * 100)}%</output></span>
                  <input
                    type="range"
                    min="0"
                    max="1000"
                    value={Math.round(displayedModelProgress * 1_000)}
                    onChange={(event) => {
                      setPlaying(false);
                      setModelProgress(Number(event.target.value) / 1_000);
                    }}
                    aria-label="Scrub the deterministic model replay"
                  />
                </label>
              </div>
            )}

            {phase !== "predict" && (
              <ul className={styles.branchLegend} aria-label="Text equivalent for all deterministic branches">
                {MISSION_BRANCHES.map((branch) => (
                  <li key={branch.id} data-branch={branch.id} data-selected={branch.id === commitment?.branchId}>
                    <span>{branch.label}</span>
                    <b>{branch.outcome}</b>
                    <small>
                      Closest lunar altitude {branch.minMoonAltitudeKm.toLocaleString(undefined, { maximumFractionDigits: 0 })} km · max Earth range {branch.maxEarthRangeKm.toLocaleString(undefined, { maximumFractionDigits: 0 })} km
                    </small>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <aside className={styles.decisionPanel} aria-labelledby="mission-decision-title">
            {phase === "predict" ? (
              <form onSubmit={(event) => { event.preventDefault(); commitPrediction(); }}>
                <span className={styles.stepLabel}>YOU / PREDICTION SEALED</span>
                <h2 id="mission-decision-title">Choose the burn you are willing to call.</h2>

                <fieldset>
                  <legend>1 / BURN BRANCH</legend>
                  <div className={styles.optionGrid} role="group" aria-label="Choose a trans-lunar burn branch">
                    {MISSION_BRANCHES.map((branch) => (
                      <button
                        key={branch.id}
                        type="button"
                        aria-pressed={selectedBranchId === branch.id}
                        onClick={() => setSelectedBranchId(branch.id)}
                      >
                        <b>{branch.label}</b>
                        <span>{branch.transLunarDvMps} m/s model Δv</span>
                      </button>
                    ))}
                  </div>
                </fieldset>

                <fieldset disabled={!selectedBranchId}>
                  <legend>2 / YOUR OUTCOME</legend>
                  <div className={styles.outcomeGrid} role="group" aria-label="Predict the branch outcome">
                    {OUTCOMES.map((outcome) => (
                      <button
                        key={outcome}
                        type="button"
                        aria-pressed={prediction === outcome}
                        onClick={() => setPrediction(outcome)}
                      >
                        {outcome}
                      </button>
                    ))}
                  </div>
                </fieldset>

                <p className={styles.sealNotice}>No trajectory, outcome, or NASA reference is present before commitment.</p>
                <button
                  className={styles.primaryAction}
                  type="submit"
                  disabled={!selectedBranchId || !prediction}
                >
                  COMMIT YOUR OUTCOME / REVEAL THREE FUTURES
                </button>
              </form>
            ) : (
              <div className={styles.modelReadout}>
                <span className={styles.stepLabel}>MODEL / CLASSIFICATION</span>
                <h2 id="mission-decision-title">The five-metre change survives the same equations.</h2>
                <dl>
                  <div><dt>Chosen branch</dt><dd>{committedBranch.label} / {committedBranch.transLunarDvMps} m/s</dd></div>
                  <div><dt>Your call</dt><dd>{commitment?.prediction}</dd></div>
                  <div><dt>Model call</dt><dd>{committedBranch.outcome}</dd></div>
                  <div><dt>Model horizon</dt><dd>{committedBranch.durationDays.toFixed(2)} days</dd></div>
                  <div><dt>Stop condition</dt><dd>{committedBranch.endReason.replaceAll("_", " ")}</dd></div>
                </dl>
                {phase === "model" && (
                  <button className={styles.primaryAction} type="button" onClick={revealEvidence}>
                    OPEN THE NASA REFERENCE LANE
                  </button>
                )}
                {phase === "evidence" && (
                  <p className={styles.evidenceOpen}>Evidence lane open. The model remains visibly separate.</p>
                )}
              </div>
            )}
          </aside>
        </div>

        {phase === "evidence" && (
          <section className={styles.nasaLane} aria-labelledby="nasa-reference-title">
            <header>
              <div>
                <span>NASA/JSC FLIGHT-DERIVED REFERENCE</span>
                <h2 id="nasa-reference-title">Range and speed in Earth-centered EME2000</h2>
              </div>
              <span className={styles.authorTag}>EVIDENCE</span>
            </header>

            {referenceStatus === "loading" && <p role="status">Loading the checked-in same-origin reference…</p>}
            {referenceStatus === "error" && (
              <p role="alert">The pinned local reference could not be read. No replacement values were fabricated.</p>
            )}
            {referenceStatus === "ready" && nasaReference && nasaMetrics && (
              <div className={styles.nasaGrid}>
                <div className={styles.nasaMetrics} aria-live="polite">
                  <div><span>REFERENCE ELAPSED</span><b>{nasaMetrics.elapsedDays.toFixed(2)} days</b></div>
                  <div><span>EARTH-CENTER RANGE</span><b>{nasaMetrics.earthRangeKm.toLocaleString(undefined, { maximumFractionDigits: 0 })} km</b></div>
                  <div><span>EARTH-CENTER SPEED</span><b>{nasaMetrics.speedKmS.toFixed(3)} km/s</b></div>
                </div>
                <label className={styles.nasaScrub}>
                  <span>REFERENCE TIMELINE <output>{Math.round(nasaProgress * 100)}%</output></span>
                  <input
                    type="range"
                    min="0"
                    max="1000"
                    value={Math.round(nasaProgress * 1_000)}
                    onChange={(event) => setNasaProgress(Number(event.target.value) / 1_000)}
                    aria-label="Scrub the NASA Artemis II reference timeline"
                  />
                </label>
                <div className={styles.frameNote}>
                  <b>EME2000 X–Y PROJECTION / REFERENCE ONLY</b>
                  <p>
                    Range and speed use all three coordinates. The drawing projects X and Y only.
                    Different initial conditions, dimensions, frames, and operational burns mean no position-error score is computed.
                  </p>
                </div>
              </div>
            )}
          </section>
        )}

        <section className={styles.limitations} aria-labelledby="mission-limitations-title">
          <div>
            <span>AUTHORITY BOUNDARY</span>
            <h2 id="mission-limitations-title">Useful model. Named evidence. Different jobs.</h2>
          </div>
          <ul>
            <li>Planar restricted Earth–Moon model; no Sun, J2, atmosphere, attitude, or operational navigation burns.</li>
            <li>“RETURN” means an Earth-radius crossing after lunar passage, not a modeled landing or recovery.</li>
            <li>NASA/JSC OEM samples are flight-derived planning/reference ephemeris, not raw telemetry at every timestamp.</li>
            <li>Educational comparison only—neither flight software nor NASA-certified or endorsed.</li>
          </ul>
        </section>

        {phase === "evidence" && (
          <RoomExit
            roomId="mission"
            bridge={BRIDGE}
            nextHref="/?tour=result"
            nextLabel="SEE YOUR TOUR RESULT"
          />
        )}
      </div>
    </main>
  );
}
