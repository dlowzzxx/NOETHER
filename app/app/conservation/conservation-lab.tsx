"use client";

import { useState } from "react";
import { Director, type DirectorPip, type MuseumActor } from "@/components/museum/director";
import { MuseumHeader } from "@/components/museum/museum-shell";
import { RoomExit } from "@/components/museum/room-exit";
import {
  assertEvidenceArtifact,
  type ConservationEvidenceArtifact,
} from "@/lib/conservation";
import diagnosticJson from "@/public/data/pinn/evidence/legacy-diagnostic-reconstructions.v1.json";
import fixedHighEJson from "@/public/data/pinn/evidence/fixed-high-e-analytic.v1.json";
import hybridInDomainJson from "@/public/data/pinn/evidence/hybrid-in-domain-analytic.v1.json";
import hybridOodJson from "@/public/data/pinn/evidence/hybrid-ood-e085-a45m-analytic.v1.json";
import legacyQuarantineJson from "@/public/data/pinn/evidence/quarantined-legacy-ood-e087-a24m.v1.json";
import { ExportTraceFigure, LegacyAutopsyFigure } from "./conservation-figure";
import styles from "./conservation.module.css";

type Phase = 0 | 1 | 2 | 3 | 4;
type Culprit = "model" | "reference" | "domain" | "multiple" | "";
type BeliefKey = "lowLoss" | "structure" | "domain" | "benchmark";

const FIXED_HIGH_E = fixedHighEJson as unknown as ConservationEvidenceArtifact;
const HYBRID_IN_DOMAIN = hybridInDomainJson as unknown as ConservationEvidenceArtifact;
const HYBRID_OOD = hybridOodJson as unknown as ConservationEvidenceArtifact;
const LEGACY_QUARANTINE = legacyQuarantineJson as unknown as ConservationEvidenceArtifact;
const DIAGNOSTIC_RECONSTRUCTIONS = diagnosticJson as unknown as ConservationEvidenceArtifact;

[
  FIXED_HIGH_E,
  HYBRID_IN_DOMAIN,
  HYBRID_OOD,
  LEGACY_QUARANTINE,
  DIAGNOSTIC_RECONSTRUCTIONS,
].forEach(assertEvidenceArtifact);

const PIPS: readonly DirectorPip[] = [
  { plain: "SUSPECT", technical: "PREDICT" },
  { plain: "SEPARATE", technical: "TRACE" },
  { plain: "AUDIT", technical: "BENCHMARK" },
  { plain: "REVISE", technical: "BELIEF" },
  { plain: "HAND OFF", technical: "SCOPE" },
] as const;

const DIRECTOR: readonly Readonly<{
  actor: MuseumActor;
  prompt: string;
  why: string;
}>[] = [
  {
    actor: "YOU",
    prompt: "Name the failing link before any measured result enters the room.",
    why: "The old headline assigned blame before auditing its model, reference, and physical domain. Your prediction is frozen first.",
  },
  {
    actor: "MODEL",
    prompt: "Separate the exported model from the reference and every reconstructed diagnostic.",
    why: "Only the final exported weights are measured model evidence. The analytic orbit is a regenerated reference; old stages are reconstructions.",
  },
  {
    actor: "EVIDENCE",
    prompt: "Attack the benchmark and physical domain before blaming the network.",
    why: "A benchmark can accumulate numerical phase error, and an Earth-labelled scenario can become physically invalid before model quality is judged.",
  },
  {
    actor: "YOU",
    prompt: "Rewrite four beliefs: loss, structure, domain, and benchmark trust.",
    why: "These claims answer different questions. Combining them into one score recreates the failure this autopsy exposed.",
  },
  {
    actor: "EVIDENCE",
    prompt: "Keep the scoped verdict and its remaining uncertainty together.",
    why: "The legacy catastrophe is quarantined. That does not validate the model outside its architecture, trajectory, or tested scenarios.",
  },
] as const;

const PROVENANCE_ITEMS = [
  {
    label: "YOU",
    detail: "Your culprit prediction, reason, and four-part belief diff are stored locally before reveal.",
  },
  {
    label: "GPT PROPOSAL · ABSENT",
    detail: "This canonical fixture uses no live or replayed GPT diagnosis. A proposal never owns this verdict.",
  },
  {
    label: "MODEL",
    detail: "Measured exports come from prior frozen PINN weights. They are direct trajectory surrogates, not learned evolution laws.",
  },
  {
    label: "EVIDENCE",
    detail: "Analytic Kepler is authoritative for these synthetic pure-Kepler cases; Velocity Verlet is a convergence cross-check only.",
  },
  {
    label: "DIAGNOSTIC RECONSTRUCTION",
    detail: "The four old training-stage curves were synthetic transformations and are never labeled measured output.",
  },
] as const;

const CULPRITS: readonly Readonly<{ id: Exclude<Culprit, "">; label: string; detail: string }>[] = [
  { id: "model", label: "MODEL", detail: "The exported network is wrong." },
  { id: "reference", label: "REFERENCE", detail: "The comparison target is wrong." },
  { id: "domain", label: "DOMAIN", detail: "The scenario is not physically admissible." },
  { id: "multiple", label: "MORE THAN ONE", detail: "Several links fail together." },
] as const;

const BELIEF_PROMPTS: Readonly<Record<BeliefKey, string>> = {
  lowLoss: "Low physics loss can tell me…",
  structure: "Structure preservation can tell me…",
  domain: "A tested domain can tell me…",
  benchmark: "A trustworthy benchmark requires…",
};

function artifactSource(artifact: ConservationEvidenceArtifact, classification: string) {
  return artifact.sources.find((source) => source.classification === classification);
}

function metric(value: number | undefined) {
  return value === undefined ? "—" : value.toFixed(3);
}

function PredictionFields({
  culprit,
  reason,
  onCulprit,
  onReason,
}: Readonly<{
  culprit: Culprit;
  reason: string;
  onCulprit: (value: Exclude<Culprit, "">) => void;
  onReason: (value: string) => void;
}>) {
  return (
    <div className={styles.predictionControls}>
      <div className={styles.culpritChoices} role="group" aria-label="Predicted failing link">
        {CULPRITS.map((item) => (
          <button key={item.id} type="button" aria-pressed={culprit === item.id} onClick={() => onCulprit(item.id)}>
            <b>{item.label}</b><span>{item.detail}</span>
          </button>
        ))}
      </div>
      <label>
        <span>WHY?</span>
        <input
          value={reason}
          maxLength={240}
          onChange={(event) => onReason(event.target.value)}
          placeholder="Commit a reason before reveal"
        />
      </label>
    </div>
  );
}

export function ConservationLab() {
  const [phase, setPhase] = useState<Phase>(0);
  const [culprit, setCulprit] = useState<Culprit>("");
  const [predictionReason, setPredictionReason] = useState("");
  const [beliefs, setBeliefs] = useState<Record<BeliefKey, string>>({
    lowLoss: "",
    structure: "",
    domain: "",
    benchmark: "",
  });
  const director = DIRECTOR[phase];
  const beliefReady = Object.values(beliefs).every((value) => value.trim());
  const legacyAudit = LEGACY_QUARANTINE.quarantine?.endpointAudit;
  const diagnosticCount = DIAGNOSTIC_RECONSTRUCTIONS.sources.length;

  return (
    <main className={styles.shell} data-phase={phase}>
      <MuseumHeader
        room="conservation"
        actor={director.actor}
        provenanceLabel="Prior frozen PINN exports · Build Week reference audit"
        provenanceItems={PROVENANCE_ITEMS}
      />
      <Director actor={director.actor} prompt={director.prompt} why={director.why} pips={PIPS} activePip={phase} />

      <section className={styles.stage} aria-labelledby="conservation-title">
        {phase === 0 && (
          <div className={styles.sealedCase}>
            <div className={styles.caseCopy}>
              <span className={styles.kicker}>CONSERVATION LANDSCAPE / EVIDENCE AUTOPSY</span>
              <h1 id="conservation-title">A physics-aware model and its benchmark both make claims. Which one breaks?</h1>
              <p>
                A legacy report blamed an exported PINN for a dramatic out-of-domain failure.
                The model trace, reference, domain check, and numerical audit remain sealed until you commit.
              </p>
              <div className={styles.mobilePrediction} data-mobile-prediction>
                <div className={styles.mobileStepLabel}><span>01 / 05</span><b>SUSPECT / PREDICT</b></div>
                <PredictionFields
                  culprit={culprit}
                  reason={predictionReason}
                  onCulprit={(value) => setCulprit(value)}
                  onReason={(value) => setPredictionReason(value)}
                />
                <button
                  className={styles.primaryAction}
                  type="button"
                  disabled={!culprit || !predictionReason.trim()}
                  onClick={() => setPhase(1)}
                >
                  LOCK SUSPICION / REVEAL TRACE
                </button>
              </div>
              <div className={styles.actorRail} aria-label="Evidence authors in this room">
                <span data-actor="you"><b>YOU</b>prediction</span>
                <span data-actor="gpt"><b>GPT PROPOSAL</b>absent in fixture</span>
                <span data-actor="model"><b>MODEL</b>frozen export</span>
                <span data-actor="evidence"><b>EVIDENCE</b>named reference</span>
              </div>
            </div>
            <div className={styles.sealedPipeline} aria-label="Evidence remains sealed">
              <div><span>01</span><b>FINAL EXPORTED TRACE</b><em>SEALED</em></div>
              <i aria-hidden="true" />
              <div><span>02</span><b>REFERENCE AUTHORITY</b><em>SEALED</em></div>
              <i aria-hidden="true" />
              <div><span>03</span><b>PHYSICAL DOMAIN</b><em>SEALED</em></div>
              <p>No measured result exists in this initial view.</p>
            </div>
          </div>
        )}

        {phase === 1 && (
          <div className={styles.traceReveal}>
            <header className={styles.stageHeader}>
              <span className={styles.kicker}>FIRST SEPARATION / PHYSICALLY VALID FITTED CASE</span>
              <h1 id="conservation-title">The model has real error. Now keep its sources apart.</h1>
              <p>One fitted high-e trajectory is audited here. It is not a learned state-transition law.</p>
            </header>

            <ExportTraceFigure artifact={FIXED_HIGH_E} />

            <div className={styles.evidenceLanes}>
              <article data-kind="model">
                <span>MODEL</span>
                <b>FINAL EXPORTED PINN TRACE</b>
                <p>{artifactSource(FIXED_HIGH_E, "measured_export")?.publicLabel}</p>
                <em>Measured from prior frozen weights</em>
              </article>
              <article data-kind="reference">
                <span>EVIDENCE</span>
                <b>EXACT / REGENERATED REFERENCE</b>
                <p>{artifactSource(FIXED_HIGH_E, "regenerated_reference")?.publicLabel}</p>
                <em>M = E − e sin(E) · tolerance 1e−14</em>
              </article>
              <article data-kind="diagnostic">
                <span>PROVENANCE ONLY</span>
                <b>DIAGNOSTIC RECONSTRUCTION</b>
                <p>{diagnosticCount} prior synthetic stage transformations</p>
                <em>Not measured · not plotted as a model run</em>
              </article>
            </div>

            <dl className={styles.diagnosticStrip}>
              <div><dt>MEAN POSITION ERROR</dt><dd>{metric(FIXED_HIGH_E.metrics?.meanPositionErrorKm)} km</dd></div>
              <div><dt>MAX POSITION ERROR</dt><dd>{metric(FIXED_HIGH_E.metrics?.maxPositionErrorKm)} km</dd></div>
              <div><dt>MAX ENERGY DRIFT</dt><dd>{metric(FIXED_HIGH_E.metrics?.maxEnergyDriftPct)}%</dd></div>
              <div><dt>MAX ANGULAR-MOMENTUM DRIFT</dt><dd>{metric(FIXED_HIGH_E.metrics?.maxAngularMomentumDriftPct)}%</dd></div>
              <div><dt>DOMAIN</dt><dd>Exterior orbit · fitted scenario</dd></div>
            </dl>
          </div>
        )}

        {phase === 2 && (
          <div className={styles.benchmarkReveal}>
            <header className={styles.stageHeader}>
              <span className={styles.kicker}>LEGACY HEADLINE / QUARANTINED</span>
              <h1 id="conservation-title">The catastrophe belonged to the evidence pipeline—not cleanly to the model.</h1>
              <p>
                The model is still approximate and out of domain. But this benchmark cannot support the old catastrophic-failure verdict.
              </p>
            </header>

            <LegacyAutopsyFigure artifact={LEGACY_QUARANTINE} />

            <div className={styles.auditColumns}>
              <section>
                <span>ENDPOINT AUDIT</span>
                <dl>
                  <div><dt>Corrected model ↔ analytic</dt><dd>{legacyAudit?.correctedModelVsAnalyticKm.toFixed(3)} km</dd></div>
                  <div><dt>Coarse reference ↔ analytic</dt><dd>{legacyAudit?.coarseReferenceVsAnalyticKm.toFixed(3)} km</dd></div>
                  <div><dt>Legacy headline</dt><dd>{legacyAudit?.legacyBrowserModelVsCoarseReferenceKm.toFixed(3)} km</dd></div>
                </dl>
              </section>
              <section>
                <span>REFERENCE CONVERGENCE</span>
                <dl>
                  {LEGACY_QUARANTINE.referenceAudit?.convergence.map((point) => (
                    <div key={point.stepsPerOrbit}><dt>{point.stepsPerOrbit.toLocaleString()} steps/orbit</dt><dd>{point.endpointPositionErrorKm.toFixed(3)} km</dd></div>
                  ))}
                </dl>
              </section>
              <section className={styles.quarantineReasons}>
                <span>WHY MODEL FAILURE IS FORBIDDEN</span>
                <ul>{LEGACY_QUARANTINE.quarantine?.reasons.map((reason) => <li key={reason}>{reason}</li>)}</ul>
              </section>
            </div>

            <table className={styles.scenarioTable}>
              <caption>What remains measurable after quarantine</caption>
              <thead><tr><th>Scenario</th><th>Domain relation</th><th>Physical domain</th><th>Mean / max error</th><th>Energy / angular drift</th></tr></thead>
              <tbody>
                {[HYBRID_IN_DOMAIN, HYBRID_OOD, LEGACY_QUARANTINE].map((artifact) => (
                  <tr key={artifact.artifactId} data-quarantined={artifact.status === "quarantined"}>
                    <th>{artifact.title}</th>
                    <td>{artifact.scenario?.trainingRelation.replaceAll("_", " ")}</td>
                    <td>{artifact.scenario?.physicalDomain.replaceAll("_", " ")}</td>
                    <td>{metric(artifact.metrics?.meanPositionErrorKm)} / {metric(artifact.metrics?.maxPositionErrorKm)} km</td>
                    <td>{metric(artifact.metrics?.maxEnergyDriftPct)}% / {metric(artifact.metrics?.maxAngularMomentumDriftPct)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {phase === 3 && (
          <div className={styles.beliefStage}>
            <header className={styles.stageHeader}>
              <span className={styles.kicker}>LEARNER-OWNED BELIEF DIFF</span>
              <h1 id="conservation-title">Do not replace one slogan with another. Separate four claims.</h1>
              <p>Your original suspicion remains visible. Complete each sentence in your own words; no field is pre-authored.</p>
            </header>

            <div className={styles.beforeBelief}>
              <span>BEFORE THE REVEAL</span>
              <b>You suspected {CULPRITS.find((item) => item.id === culprit)?.label.toLowerCase()}.</b>
              <p>{predictionReason}</p>
            </div>

            <div className={styles.beliefGrid}>
              {(Object.keys(BELIEF_PROMPTS) as BeliefKey[]).map((key, index) => (
                <label key={key}>
                  <span>0{index + 1}</span>
                  <b>{BELIEF_PROMPTS[key]}</b>
                  <textarea
                    rows={3}
                    maxLength={220}
                    value={beliefs[key]}
                    onChange={(event) => setBeliefs((current) => ({ ...current, [key]: event.target.value }))}
                    placeholder="Write the boundary this evidence taught you"
                  />
                </label>
              ))}
            </div>
          </div>
        )}

        {phase === 4 && (
          <div className={styles.resultStage}>
            <header className={styles.resultHeader}>
              <span className={styles.kicker}>SCOPED RESULT / NO MASTERY CLAIM</span>
              <h1 id="conservation-title">Benchmark and domain failure broke the catastrophic headline.</h1>
              <p>
                The corrected hybrid endpoint was {legacyAudit?.correctedModelVsAnalyticKm.toFixed(3)} km from analytic Kepler;
                the coarse reference was {legacyAudit?.coarseReferenceVsAnalyticKm.toFixed(3)} km away, in a scenario whose periapsis lay inside Earth.
                The model remains an approximate OOD trajectory surrogate with measurable error—not a validated law.
              </p>
            </header>

            <div className={styles.verdictRail}>
              <article>
                <span>YOUR PREDICTION</span>
                <b>{CULPRITS.find((item) => item.id === culprit)?.label}</b>
                <p>{predictionReason}</p>
              </article>
              <article data-result="quarantined">
                <span>EVIDENCE VERDICT</span>
                <b>MODEL FAILURE / QUARANTINED</b>
                <p>Reference phase error + invalid physical domain. Model quality remains separately scoped.</p>
              </article>
            </div>

            <div className={styles.frozenDiff}>
              {(Object.keys(BELIEF_PROMPTS) as BeliefKey[]).map((key) => (
                <article key={key}>
                  <span>{BELIEF_PROMPTS[key]}</span>
                  <p>{beliefs[key]}</p>
                </article>
              ))}
            </div>

            <aside className={styles.scopeNote}>
              <b>PROVENANCE / SCOPE</b>
              <p>
                Prior OWNER-built frozen PINN exports, re-audited during Build Week against regenerated analytic Kepler.
                All displayed orbits are synthetic two-body scenarios; none are observational orbit evidence. No training, GPU, or live model call occurs here.
              </p>
            </aside>
          </div>
        )}
      </section>

      {phase < 4 ? (
        <footer className={styles.actionDock}>
          <div className={styles.stepLabel}><span>0{phase + 1} / 05</span><b>{PIPS[phase].plain}</b></div>

          {phase === 0 && (
            <PredictionFields
              culprit={culprit}
              reason={predictionReason}
              onCulprit={(value) => setCulprit(value)}
              onReason={(value) => setPredictionReason(value)}
            />
          )}

          {phase === 1 && <p className={styles.actionMessage}>The valid fitted case shows real model error. The dramatic legacy claim still needs its own reference and domain audit.</p>}
          {phase === 2 && <p className={styles.actionMessage}>The old verdict is quarantined. Preserve the model’s real limitations while removing unsupported blame.</p>}
          {phase === 3 && <p className={styles.actionMessage}>Your four statements become the inspectable result. They are not graded as mastery.</p>}

          <button
            className={styles.primaryAction}
            type="button"
            disabled={(phase === 0 && (!culprit || !predictionReason.trim())) || (phase === 3 && !beliefReady)}
            onClick={() => setPhase((current) => Math.min(4, current + 1) as Phase)}
          >
            {phase === 0 ? "LOCK SUSPICION / REVEAL TRACE" : phase === 1 ? "AUDIT THE LEGACY HEADLINE" : phase === 2 ? "WRITE THE BELIEF DIFF" : "FREEZE THE AUDIT"}
          </button>
        </footer>
      ) : (
        <RoomExit
          roomId="conservation"
          bridge="Now make a decision in a fixed model whose consequences you can inspect."
          nextHref="/mission?tour=1"
          nextLabel="Enter the Artemis Mission Room"
        />
      )}
    </main>
  );
}
