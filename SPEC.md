# SPEC.md — NOETHER v1

## 0. Reset-3 product contract — authoritative

Status: **035/036 ADJUDICATED; OLD MUSEUM/RESET-2 CONTRACTS BELOW ARE HISTORICAL.** Frozen numerical,
schema-validation, evidence, security, and provenance laws remain reusable where they do not force
the rejected product sequence.

### 0.1 Routes

| Route | Reset-3 contract |
|---|---|
| `/` | editable thought constellation and MAP / WORLD / EVIDENCE workbench |
| `/mission` | continuously integrated Artemis guided mission and custom launch sandbox |
| `/orbit` | Neural Orbit Lab: reference vs prior PINN vs Hamiltonian learner |
| `/gravity` | Newton's Cannonball; optional bounded Solar Brake pack |
| `/about` | concise provenance, limits, collaboration, and sources |

`/lab`, `/conservation`, and `/cosmos` become compatibility redirects only after their useful
engines/data are integrated. No redirect ships before the replacement surface works.

### 0.2 Workbench state

```text
LIVING_FREE_PLAY ↔ QUESTION_FROZEN → GRAPH_EDITABLE
LIVING_FREE_PLAY ↔ WORLD_EXPLORING
GRAPH_EDITABLE ↔ WORLD_EXPLORING
WORLD_EXPLORING → EXPERIMENT_DRAFT → PREDICTION_COMMITTED → EXPERIMENT_REPORTED
EXPERIMENT_REPORTED → GRAPH_EDITABLE
```

- Free play requires no prediction or reflection form.
- The unopened root already contains a touchable orbit; typing is not required before play.
- Direct world launch is allowed. A graph-opened world must carry exact node-sourced parameters and
  return measurements to the same lineage.
- A recorded experiment requires changed/fixed quantities plus a lightweight prediction.
- A result can create a graph node only with explicit model, measurement, scope, and provenance.
- Learner and GPT graph edits are immutable overlays; neither silently rewrites the other.
- Unsupported questions remain editable and may receive conceptual bridges; they never receive
  fabricated world configuration or executable code.

### 0.3 Typed graph minimum

```text
schemaVersion: "noether.constellation.v1"
nodes:
  id
  actor: "learner" | "gpt" | "engine" | "source"
  kind: "observation" | "mechanism" | "assumption" | "analogy" |
        "open_question" | "contradiction" | "testable_consequence" | "measurement"
  text
  quotedLearnerWords | null
  evidenceStatus: "unreviewed" | "proposal" | "measured" | "source_supported" | "open"
edges:
  id
  fromId
  toId
  relation
  sharedStructure | null
  breakPoint | null
  discriminator | null
```

Exact learner quotes validate against the frozen request. GPT cannot set `measured` or
`source_supported`; deterministic code or an allowlisted named source does. Compression and
reconstruction produce a deterministic node/edge diff.

### 0.4 World adapter minimum

Every executable world exposes a strict adapter with:

- supported question/parameter classes;
- validated configuration;
- deterministic initialize/step/reset;
- direct manipulation controls;
- camera contract where spatial;
- live telemetry;
- experiment snapshot;
- named reference and limitations;
- semantic DOM equivalent.

GPT configures only allowlisted adapter fields. It never supplies code, equations, integration
steps, thresholds, verdicts, or evidence status.

Reset-3 freezes three separate configuration unions rather than one generated pack language:

```text
pressure.v1: altitude/ambientPressure, gasTemperature, startingVolume, sealed
mission.v1:  ignitionOffsetMinutes, deltaVBranch within audited bounds
orbit.v1:    mu/centralMass, initialPosition, initialVelocity, valid-domain controls
```

Checked-in base packs own equations, bounds, camera, teaching beats, and metrics. `configure_world`
returns only `adapterId`, `basePackId`, an allowlisted patch, `sourceNodeIds`, and rationale.
Validators merge or reject it. Contract tests prove the same patch reaches initialization and the
result node points back to the exact source nodes.

### 0.5 Experiential acceptance

- meaningful manipulation within five seconds of a route opening;
- no more than 40 mandatory words before first play;
- MAP → WORLD in at most two learner actions for a supported node;
- Artemis live-state/camera/telemetry/custom-planner parity per `CURIOSITY-ENGINE.md` Section 8;
- Neural Orbit Lab drag/race/benchmark/Hamiltonian parity per Section 9;
- the OWNER can explain and voluntarily use the vertical slice before verifier work begins.
- one naive learner completes a ten-minute think-aloud at the vertical-slice gate; cryptic minimal
  copy fails even when it satisfies the word count.

Status: **INTUITION-LAB SCIENCE/SCHEMAS FROZEN; MUSEUM SHELL OWNER-AUTHORIZED.** PLAN-4 and
PLAN-5R3 remain valid for the central-force compiler. The route, Director, Artemis, COSMOS, and
Conservation contracts below are additive and cannot weaken Sections 3–10.

## 0. Museum shell contract — owner reset

### 0.1 Routes and scope

| Route | Contract id | Executable scope |
|---|---|---|
| `/` | `noether.museum.v1` | lobby, Director, non-scientific tour progress |
| `/lab` | `noether.central-force.v1` | the existing frozen GPT compiler and deterministic engine |
| `/cosmos` | `noether.cosmos.v2` | labeled semantic analogy; no generated physics or model verdict |
| `/mission` | `noether.mission.v1` | fixed Earth–Moon simulator and named Artemis II reference adapter |
| `/conservation` | `noether.conservation.v1` | whitelisted measured/recomputed prior-PINN evidence only |

`sessionStorage` may persist `tourStep` and completed room ids. It may not move a model AST,
prediction, evidence verdict, confidence, or learner explanation across rooms. An allowlisted fixture
id in a URL selects initial copy only and never proves scientific state continuity.

### 0.2 Shared room state

Every room implements this minimum state machine with room-specific typed payloads:

```text
ORIENTED -> PREDICTION_DRAFT -> PREDICTION_COMMITTED -> REVEALED
         -> LEARNER_EXPLANATION_COMMITTED -> ROOM_COMPLETE
```

- `REVEALED` is impossible before an immutable learner prediction exists.
- The Director may prompt but may not author or prefill the prediction/explanation.
- Each state exposes exactly one current owner: `LEARNER`, `GPT_5_6`, `MODEL`, or `EVIDENCE`.
- A room result includes `scope`, `provenance`, `interval`, `limitations`, and a plain-language
  contrast. It is not an overall truth/correctness score.
- `ROOM_COMPLETE` unlocks a bridge but does not assert mastery or transfer.

### 0.3 Director and provenance invariants

- One current action and one <=18-word Director sentence are visible without opening help.
- Future-stage controls do not leak evidence into markup before commitment.
- Guided tour and free explore use the same room components and scientific code.
- Fixture, recorded-hosted-live, hosted-live, synthetic, measured, and reconstructed labels are
  distinct and machine-testable.
- Prior Artemis/PINN imports require an entry in `PROVENANCE.md` and a versioned runtime manifest.
- Canvas/WebGL has a DOM text/table equivalent; reduced motion and keyboard inputs reach the same
  scientific endpoint.

### 0.4 Fixed-room authority boundaries

- **COSMOS:** visualizes a structural analogy. It may display the observed UI fact `NEW EVIDENCE: 0`;
  it may not expose invented internal Transformer energy, gravity, dimensionality, or certainty.
- **MISSION:** deterministic code owns trajectories and outcome classification. NASA ephemeris is a
  named external reference, not a training target, certification, or endorsement. Frames, units,
  epoch, alignment, and simplifications are explicit.
- **CONSERVATION:** a checked-in manifest distinguishes measured model exports, diagnostic
  reconstructions, regenerated references, and synthetic examples. Stored legacy metrics are never
  trusted without recomputation. A failed/coarse reference may be the finding; the UI may not
  misattribute it to the learned model.
The Luna-verified physics, authority, provenance, and cost boundaries remain unchanged. PLAN-5R3 and
PLAN-6 already closed the Intuition Lab interaction. DECISIONS [035] authorizes the additive museum
shell/fixed-room contracts above; implementation evidence, not another broad planning review, closes
their named TASKS gates.

## 1. Intuition Lab product contract — EDUCATION-1 FROZEN

Given a learner's ambiguous physical “what if?” and the supplied central-force benchmark,
NOETHER must:

1. preserve the raw thought as a bounded, inspectable map whose nodes retain exact source phrases;
2. expose at least two materially different meanings when the language permits them;
3. let the learner choose or edit a meaning rather than silently resolving the ambiguity;
4. require the learner to commit a qualitative prediction, causal reason, confidence, and choice of
   experiment before GPT's prediction or any trajectory is revealed;
5. compile the chosen meaning into a constrained, visible model AST plus a predicted
   discriminating consequence; deterministic code attaches both experiment plans and thresholds;
6. validate and simulate the circular and eccentric experiments with deterministic code and two
   independent numerical methods, explicitly reporting whether each test distinguishes the worlds;
7. compare the candidate with a named reference under frozen metrics and thresholds;
8. return typed failures to GPT-5.6 for one interpretation-level revision; and
9. require a learner-authored belief diff plus one qualitative transfer probe, while reporting
   lineage and scope without calling any hypothesis true or correct.

The v1 experience is a single-session educational lab. There are no accounts, collaboration,
saved cloud projects, arbitrary uploaded datasets, GPU jobs, or research-grade claims. The only
durable production state is privacy-preserving API usage counters needed to protect the project
credit; no utterance, model, result, IP address, or user profile is stored.

## 2. Glossary — EDUCATION-1 FROZEN

| Name | Meaning |
|---|---|
| Utterance | Learner's raw natural-language hypothesis. |
| Thought unit | Learner-authored observation, question, analogy, causal claim, or uncertainty, paired with an exact source phrase. |
| Thought link | A typed relation proposed between two thought units; never proof that the relation is physically real. |
| Interpretation | One semantically distinct meaning GPT surfaces from an utterance. |
| Semantic class | Stable category describing what changed physically, not just a parameter value. |
| Model AST | Versioned JSON data accepted by the deterministic engine. Never executable code. |
| Test plan | Deterministic observables, reference, interval, metric, and threshold used to attack a model. |
| Reference | Named comparison trajectory with explicit provenance; not “reality.” |
| Run | Immutable snapshot of utterance, interpretation, AST, plan, outputs, and statuses. |
| Failure packet | Structured deterministic result returned to GPT for revision. |
| Revision | New interpretation/AST with an explicit semantic delta from the prior run. |
| Learner prediction | Immutable pre-reveal commitment: expected signature, experiment choice, reason, and confidence. |
| Discrimination status | Whether the selected experiment can distinguish the candidate from the named alternative on its tested domain. |
| Belief diff | Learner-authored before/after statement naming what evidence or clarification changed. |
| Transfer probe | A new qualitative case used to test whether the learner can carry the distinction beyond the rehearsed input. |
| Claim lineage | Utterance → interpretation → AST/equation → test → scoped result. |

Forbidden synonyms in product copy: “truth score,” “AI scientist,” “certified physics,” “proved,”
“correct model,” and “validated against reality.”

## 3. Supported lab domain and benchmark — PHYSICS/EDUCATION FROZEN

- Coordinates: nondimensional 2D Cartesian state `(x, y, vx, vy)`.
- Experiment A, circular trap: `r=(1, 0)`, `v=(0, 1)`, id `kepler-circular-r1-v1`.
- Experiment B, eccentric probe: `r=(0.6, 0)`, `v=(0, sqrt(7/3))`, id
  `kepler-eccentric-a1-e04-v1`; this corresponds to the supplied Kepler reference with `μ=1`,
  semi-major axis `a=1`, and eccentricity `e=0.4`.
- The learner chooses A or B before reveal. The complete golden path runs the chosen experiment
  first and the other second; choice measures experimental judgment and does not hide evidence.
- Reference provenance: analytic/synthetic inverse-square baseline generated by NOETHER;
  held out from candidate definition; not observational evidence.
- Comparison interval: four Kepler periods for the result card; eight periods for the demo's
  periapsis measurement.
- Supported force-law AST variants:
  - `inverse_square`: parameter `mu` in `[0.8, 1.2]`, acceleration `a=-mu*r/|r|^3`;
  - `power_law`: parameters `mu`, `epsilon`, `referenceLength`, acceleration
    `a=-mu*(referenceLength/|r|)^epsilon*r/|r|^3`.
- Other semantic classes may be surfaced as interpretations, but cannot run unless they compile
  to a supported variant. The UI labels them “not executable in this lab,” not “invalid physics.”

## 4. Typed Intuition Lab contracts — EDUCATION-1 FROZEN

### 4.1 Thought-map and interpretation response

The GPT interpretation call returns strict JSON only:

```text
schemaVersion: "noether.interpretation.v2"
utterance: string (1..500 chars)
thoughtUnits: array (1..8)
  id: stable short string
  kind: "observation" | "question" | "analogy" | "causal_claim" | "uncertainty"
  paraphrase: string
  quotedUserWords: string
  loadBearing: boolean
thoughtLinks: array (0..10)
  fromId: thought-unit id
  toId: thought-unit id
  relation: "supports" | "depends_on" | "analogizes" | "contradicts" | "questions"
ambiguityStatus: "unambiguous" | "ambiguous"
candidates: array (1..4)
  id: stable short string
  label: string
  semanticClass: "radial_exponent_change" | "source_strength_change" |
                 "environment_dependent_correction" | "other_in_domain"
  paraphrase: string
  quotedUserWords: string[] (max 3)
  premiseIds: thought-unit id[] (1..8 unique)
  hiddenAssumptions: string[] (max 5)
  executableInV1: boolean
clarifyingQuestion: string | null
```

Before call 1, the client freezes `requestUtterance`; the response `utterance` must be byte-for-byte
equal to that snapshot. An unambiguous utterance may return one candidate and
`ambiguityStatus="unambiguous"`. For an
unrehearsed, genuinely ambiguous in-domain utterance, acceptance requires at least two distinct
`semanticClass` values. Rewording the same parameter change does not count. Every
`quotedUserWords` value must be an exact, non-empty, case-sensitive substring of the frozen
`requestUtterance`; thought-link and candidate-premise ids must resolve to returned units. Every
premise unit must be `loadBearing=true`. A thought link is proposal metadata, not evidence. Editing
the Thought Buffer after submission starts a new capture, invalidates downstream state, and requires
a new interpretation operation; the original request snapshot is never rewritten.

### 4.2 Compile response

The selected interpretation is compiled by GPT into strict JSON:

```text
schemaVersion: "noether.compilation.v2"
interpretationId: string
model:
  schemaVersion: "noether.central-force.v1"
  kind: "inverse_square" | "power_law"
  mu: finite number in [0.8, 1.2]
  epsilon: finite number in [-0.5, 0.5]       # power_law only
  referenceLength: finite number in (0, 10]  # power_law only
predictions: array (exactly 2; one per frozen experiment)
  experimentId: "kepler-circular-r1-v1" | "kepler-eccentric-a1-e04-v1"
  expectedSignature: "closes" | "precesses" | "escapes" | "unknown"
  expectedSeparation: "overlapping" | "separating" | "unknown"
  rationale: string
assumptions: string[] (max 8)
```

Deterministic code then attaches, rather than accepting from GPT:

```text
testPlans:
  - experimentId: "kepler-circular-r1-v1"
    initialState: [1, 0, 0, 1]
    referenceId: "kepler-circular-r1-v1"
    observables: ["radial_span", "position_rmse"]
    interval: [0, 25.132741228718345]
    positionRmseTolerance: 0.05
  - experimentId: "kepler-eccentric-a1-e04-v1"
    initialState: [0.6, 0, 0, 1.5275252316519468]
    referenceId: "kepler-eccentric-a1-e04-v1"
    observables: ["periapsis_advance", "position_rmse"]
    interval: [0, 25.132741228718345]
    positionRmseTolerance: 0.05
```

Unknown fields, non-finite values, unsupported versions/kinds, out-of-range `mu`, missing scales,
and generated thresholds are rejected. GPT cannot send source code or expressions. All GPT text
is HTML-escaped and visually labeled `GPT PROPOSAL`; authority terms such as “true,” “correct,”
“certified,” “proved,” and “validated” outside `quotedUserWords` reject the response with
`MODEL_AUTHORITY_LANGUAGE` before rendering.

The compile request contains the selected/edited interpretation plus both deterministic experiment
ids/initial states, but must omit the learner's expected signature, experiment choice, reason, and
confidence. A request-builder test enforces that exclusion so the later side-by-side predictions are
genuinely independent.

### 4.3 Learner-owned records

These records are local deterministic state. GPT may not author or revise them:

```text
thoughtMapReview: array (one entry per load-bearing thought unit)
  thoughtUnitId: string
  action: "approve" | "correct" | "reject"
  correctedParaphrase: string (1..280 chars) | null

selectedMeaning:
  id: stable local string
  baseInterpretationId: string
  mode: "accept" | "edit"
  editedParaphrase: string (1..280 chars) | null
  approvedPremiseIds: thought-unit id[] (1..8 unique)

forkContrast:
  selectedMeaningId: string
  comparedInterpretationId: string
  changedQuantity: string (1..140 chars)
  heldFixedQuantity: string (1..140 chars)

learnerPrediction:
  interpretationId: string
  expectedSignature: "closes" | "precesses" | "escapes" | "unsure"
  chosenExperiment: "circular" | "eccentric"
  reason: string (1..280 chars)
  confidence: integer 1..5

beliefDiff:
  beforeMeaning: string (1..280 chars)
  afterMeaning: string (1..280 chars)
  changeDriver: "evidence" | "clarification" | "both" | "no_change"
  remainsUntested: string (1..280 chars)

evidenceReflection:
  nondiscriminationExplanation: string (1..280 chars)
  coherenceVsReferenceExplanation: string (1..280 chars)

revisionDecision:
  revisionId: string
  decision: "accept" | "decline"
  resultingRunId: string | null

transferProbe:
  promptId: "orbit-radius-transfer-v1"
  selectedOrbit: "A" | "B" | "unsure"
  response: string (1..280 chars)
  submittedBeforeFeedback: true
```

The learner must review every load-bearing paraphrase and write the fork contrast before prediction.
`correct` requires non-empty `correctedParaphrase`; `approve`/`reject` require null. A rejected unit
cannot appear in `approvedPremiseIds` or remain a premise of the selected meaning. `mode=edit`
requires `editedParaphrase`; `mode=accept` requires null. Compile receives the effective learner
overlay plus approved/corrected premises while the original GPT candidate remains immutable;
compilation `interpretationId` resolves to `selectedMeaning.id`, not the mutable display text.
The prediction is snapshotted before compilation/reveal and cannot be mutated. The belief diff
and both evidence explanations record authorship and reasoning, not an automated correctness score.
Transfer prompt
`orbit-radius-transfer-v1` presents Orbit A spanning `r=0.95..1.05` and Orbit B spanning
`r=0.55..1.45`, then asks which better tests a change in radial falloff and why. It is a new
qualitative case inside the same domain, not a second simulated domain; feedback appears only after
submission and required completion uses no fourth GPT call.

### 4.4 Experiment-discrimination record

Deterministic code returns one record per experiment:

```text
experimentDiscrimination:
  experimentId: string
  comparedModelIds: string[2]
  observable: string
  measuredSeparation: finite number
  separationThreshold: finite number
  status: "DISCRIMINATING" | "NON_DISCRIMINATING" | "INCONCLUSIVE"
  reasonCode: "BELOW_THRESHOLD" | "ABOVE_THRESHOLD" | "NUMERICAL_UNCERTAINTY" |
              "INSUFFICIENT_OBSERVATIONS"
```

For the golden exponent candidate versus the `mu=1` inverse-square reference with `r0=1`, the
circular initial state is intentionally `NON_DISCRIMINATING`: at `|r|=r0`, the exponent factor is
exactly one and both models begin on the same circular solution. This statement is scoped to that
candidate/reference pair and initial state. The eccentric probe samples multiple radii and is
`DISCRIMINATING` under the frozen reference-RMSE threshold. A nondiscriminating experiment is a
first-class result, not a failed UI action.

The four-period plan produces exactly 2,515 samples per trajectory: initial state, every 20 steps,
and the final remainder step. Candidate-primary, candidate-independent, and reference arrays must
all have that equal count and finite `x/y`; missing/mismatched/short arrays return
`INCONCLUSIVE / INSUFFICIENT_OBSERVATIONS`. Any non-finite coordinate or derived RMSE returns
`INCONCLUSIVE / NUMERICAL_UNCERTAINTY`. If candidate solver RMSE exceeds `0.001`, status is likewise
`INCONCLUSIVE / NUMERICAL_UNCERTAINTY`; otherwise reference position RMSE `>0.05` is
`DISCRIMINATING` and `<=0.05` is `NON_DISCRIMINATING` over the stated interval. This is a separation
test, not a statement that either model is true.

### 4.5 Failure packet and revision

The engine returns typed facts only: validation codes, solver disagreement, invariant drifts,
reference metric, threshold, interval, provenance, and verdicts. After both experiment reports, the
learner commits both evidence explanations, then authors a clarification and belief diff before the
third semantic GPT operation. No revision proposal is rendered before that commit. A revision
response must include
`revisionId`, `fromSemanticClass`, `toSemanticClass`, `semanticDelta`, and a new compilation. The learner may
accept and run it or decline, and `revisionDecision` snapshots that choice. Accept requires the linked
revision run to reach `reported` before transfer; decline requires `resultingRunId=null`. A post-
response rewrite is preserved but not compiled through a hidden fourth semantic operation. The
golden revision changes `radial_exponent_change` to `source_strength_change`;
shrinking epsilon alone does not satisfy the semantic-revision AC.

### 4.6 Immutable belief-replay events

Session state stores an append-only local event log; D1 still stores usage counters only:

```text
schemaVersion: "noether.belief-replay.v1"
events: array (strictly contiguous sequence starting at 1)
  sequence: positive integer
  type: "request_frozen" | "interpretation_received" | "thought_review_committed" |
        "meaning_committed" | "learner_prediction_committed" | "compilation_received" |
        "experiment_reported" | "evidence_reflection_committed" | "belief_diff_committed" |
        "revision_received" | "revision_decided" | "revision_run_reported" |
        "transfer_submitted" | "complete"
  actor: "learner" | "gpt" | "engine"
  snapshotId: stable local string
```

The engine rejects duplicate/out-of-order sequence values and impossible transitions. Exactly two
distinct experiment reports precede evidence reflection. `belief_diff_committed` precedes
`revision_received`; `revision_decided` precedes transfer; an accepted decision additionally requires
`revision_run_reported` before transfer, while a declined decision forbids it. `complete` is last.
Every referenced snapshot is deep-frozen; history views inspect copies and cannot mutate live state.

## 5. Authority boundary — FROZEN

| Capability | GPT-5.6 | Deterministic code |
|---|---:|---:|
| Preserve thought units/source phrases and surface competing meanings | proposes | validates exact quotes, ids, and schema |
| Explain assumptions and lineage | yes | preserves snapshots |
| Emit AST and predicted discriminator | yes | accept/reject |
| Author learner prediction, experiment choice, belief diff, or transfer response | no | records immutable learner input |
| Reveal GPT prediction or trajectory before learner commitment | no | state-machine rejects |
| Decide whether an experiment discriminates two named models | no | yes, frozen metric/threshold |
| Attach metrics, interval, or thresholds | no | yes, frozen here |
| Execute equations | no | yes |
| Compute invariants/drift | no | yes |
| Set evidence verdict | no | yes |
| Revise interpretation from failure | yes | checks semantic delta and reruns |

The primary live transport is an official ChatGPT App/MCP companion. ChatGPT hosts the model and
supplies typed tool arguments; NOETHER exposes schemas, validators, learner-order gates, and the
deterministic engine. This path accepts no OpenAI API key, ChatGPT cookie, browser session token, or
account credential. In the recorded demo the OWNER selects GPT-5.6 Sol visibly in ChatGPT; the MCP
server itself does not claim or choose the host model.

Product development uses a checked-in canonical fixture until H4a captures a real hosted trace.
Developer Mode surfaces were reported available on the OWNER account on 2026-07-14. If the official
connector cannot be made reachable or event guidance actually obtained by the OWNER requires a
literal API call, an optional server-side Responses adapter may use the official `gpt-5.6-sol`
model only after explicit OWNER activation. That fallback uses
`responses.parse` with strict Structured Outputs and a separately funded, hard-capped server-side
key. Both transports must produce the same versioned application contracts; neither changes the
authority table above.

Official contract captured 2026-07-13: [GPT-5.6 Sol model](https://developers.openai.com/api/docs/models/gpt-5.6-sol),
[model list/pricing](https://developers.openai.com/api/docs/models), and
[Structured Outputs](https://developers.openai.com/api/docs/guides/structured-outputs).

## 6. Deterministic algorithms and thresholds — FROZEN

1. Validate AST shape, ranges, exact keys, version, and domain. `mu` outside `[0.8,1.2]` returns
   `MU_OUT_OF_RANGE`. A power-law exponent without a positive reference length at most 10 returns
   `DIMENSIONLESS_RATIO_REQUIRED` or `REFERENCE_LENGTH_OUT_OF_RANGE`.
2. Primary integration: velocity Verlet at `dt=0.0005`.
3. Independent integration: classical RK4 at the same `dt` for the four-period credibility run.
4. Numerical credibility passes when trajectory position RMSE between solvers is `<=0.001`.
5. Reference-model agreement passes when time-aligned position RMSE over four periods is `<=0.05`.
   RMSE includes the initial state, samples every 20 integration steps, includes the final step,
   and compares equal-index positions.
6. Periapsis advance is the wrapped mean angular difference between successive local radial
   minima, excluding detections closer than `0.4*2π/dt` steps inside the narrowed certified `mu`
   range. Its comparison tolerance is `0.02 rad/orbit`. Fewer than two periapsis angles (including
   the initial periapsis) produces `value=null`, status `NOT APPLICABLE`, reason
   `INSUFFICIENT_PERIAPSES`; NaN never reaches a report.
7. Report maximum relative energy and angular-momentum drift only where the candidate law's
   time/rotation symmetries imply them. Passing these does not affect reference agreement.
8. The dominant result is reference-model agreement. No aggregation creates one overall score.

## 7. Intuition Lab lifecycle and invariants — EDUCATION-1 FROZEN

```text
idle → capturing → interpreting → reviewing → choosing → contrasting → predicting → compiling
          ↘ api_error                                                     ↘ rejected
      → running_experiment → reported_experiment → running_experiment → reported_both
             ↘ numerical_error
      → evidence_reflecting → belief_diff_committed → revising → revision_proposed
      → revision_deciding ─┬→ accepted → revision_running → revision_reported ─┐
                           └→ declined ────────────────────────────────────────┤
                                                                               └→ transfer → complete
```

- Each `Run` snapshots all inputs and outputs. Revision creates a new run linked by `parentRunId`;
  it never mutates the prior result.
- `reviewing` requires an approve/correct/reject overlay for every load-bearing thought unit;
  `choosing` snapshots the accepted/edited meaning and its approved premises; `contrasting` requires
  changed-versus-held-fixed learner text before prediction.
- `predicting` must produce a valid `learnerPrediction` before `compiling`, GPT prediction reveal,
  or trajectory rendering. The selected interpretation and prediction are immutable afterward.
- The experiment choice is captured inside `learnerPrediction` before either result appears. The
  selected test runs first; the other frozen test must also report before evidence reflection.
- `evidence_reflecting` requires the two learner explanations before `belief_diff_committed` can
  trigger the hidden revision operation. Transfer remains absent until the revision decision is
  resolved and, when accepted, its linked run is reported.
- `complete` requires both experiment reports, evidence reflection, learner-authored `beliefDiff`,
  `revisionDecision`, and submitted transfer response. Skipping may exit the lab, but the reasoning
  artifact is visibly incomplete and receives no mastery claim.
- Only `reported` runs render verdicts. Partial results show progress, not stale verdicts.
- API, schema, numerical, and out-of-domain failures are distinct states with distinct copy.
- Retrying an API failure cannot duplicate or overwrite a prior reported run.
- Before H4a, the hand-authored fixture is visibly labeled `CANONICAL PLANNING FIXTURE`. H4a may add
  a captured schema-valid trace labeled `RECORDED LIVE GPT-5.6 HOSTED RUN`. H4b may separately add
  `RECORDED LIVE GPT-5.6 API RUN`. None may be passed off as a call occurring live in the video.
- The Apps SDK/MCP path stores no ChatGPT credential and incurs no application-side model quota.
  Tool handlers are stateless or use opaque signed capabilities; retries must be idempotent. The
  standalone public site remains functional without ChatGPT access.
- D1 quota reservation applies only to the optional Responses fallback. Its subject is a random
  HttpOnly session cookie, not a network address; raw addresses, prompts, and outputs are never
  stored. The anonymous limit is 30 calls per UTC day. An OWNER bypass may affect the session cap
  only, never the global budget. Fixture/recorded-run mode remains unlimited.
- H4b, if activated, freezes reasoning effort, output cap, measured worst-case cost, latency budget,
  and a global call limit whose worst-case exposure is at most $60. The API path stays disabled
  until those values exist; the hosted/fixture paths remain available after API failure.

## 8. Status semantics — FROZEN

- **Formal validity:** executable schema/domain/dimensions passed.
- **Structural consequences:** applicable symmetry consequences and measured drift; individual
  observables may be `NOT APPLICABLE` with a typed reason.
- **Numerical credibility:** independent-solver RMSE against `0.001` on the stated interval.
- **Experiment discrimination:** whether the chosen test separates the two named model predictions
  beyond its frozen threshold; `NON_DISCRIMINATING` is informative, not a model verdict.
- **Reference-model agreement:** position RMSE against `0.05` for the named synthetic reference.

Interaction priority: experiment discrimination is dominant while deciding whether a test is
informative. Once a test is `DISCRIMINATING`, the model report retains the verified priority:
Reference-model agreement > Numerical credibility > Formal validity > Structural consequences.
Discrimination uses `DISCRIMINATING`, `NON_DISCRIMINATING`, or `INCONCLUSIVE`; evidence statuses
use `PASS`, `FAIL`, or `NOT APPLICABLE`. Color is never the only carrier.

## 9. Golden examples — FROZEN after planning close

Machine evidence: `node evidence/hour_zero_golden.js` and
`node evidence/epsilon_precession_test.js`.

| ID | Exact input | Exact expected result |
|---|---|---|
| G1 | Canonical ambiguous utterance in evidence script | strict schema `noether.interpretation.v2`; response utterance byte-equals request; exact-quote/premise-linked thought map; 3 candidates; 3 distinct semantic classes; no extra keys. |
| G2 | `power_law, mu=1, epsilon=0.1, referenceLength=1` | zero validation errors. |
| G3 | G2 without `referenceLength` | reject with `DIMENSIONLESS_RATIO_REQUIRED`. |
| G4 | Circular `r=(1,0), v=(0,1)`, epsilon=0.1, r0=1 versus μ=1 inverse-square reference | radial span `1.3888887617774515e-7`; analytically shared circular solution; report `NON_DISCRIMINATING / BELOW_THRESHOLD`. This is the first educational reveal, not an unsuitable input. |
| G5 | Golden eccentric IC, epsilon=0.1 | advance `0.3529808168651041` rad/orbit; solver RMSE `0.000009159096726634062` PASS; reference RMSE `0.9335933258372409` FAIL; energy drift `<3.5e-7`; angular-momentum drift `<2.4e-14`. |
| G6 | Canonical fixture failure packet + “weaker everywhere, not faster falloff” | semantic class changes exponent → strength; kind changes `power_law` → `inverse_square`, `mu=0.8`; fixture-exact reference RMSE `2.9232603930937353` FAIL; four-period periapsis advance `NOT APPLICABLE / INSUFFICIENT_PERIAPSES`. A live revision may choose another in-range value and is judged by semantic delta, not G6 digits. |
| G7 | `mu=0.5` or `mu=5` | reject with `MU_OUT_OF_RANGE`; nothing executes. |
| G8 | `referenceLength=1000`, unsupported kind, extra key, non-finite value, or model-supplied threshold | strict rejection; nothing executes. |
| G9 | Out-of-domain request (e.g. quantum field theory) | typed `OUT_OF_DOMAIN`; no fabricated AST. |
| G10 | “make gravity exactly twice as strong” | one candidate is permitted and labeled unambiguous; its out-of-range compilation is rejected honestly rather than fabricating ambiguity. |
| G11 | Attempt compile/GPT-prediction reveal/run without a complete learner prediction | reject with `PREDICTION_REQUIRED`; no GPT prediction or trajectory appears. |
| G12 | Reported runs missing either evidence explanation, belief diff, revision decision/resolved accepted run, or transfer response | may exit, but cannot enter `complete`; artifact labels `REFLECTION_INCOMPLETE`. |
| G13 | Canonical compilation response | strict `noether.compilation.v2`; exactly one unique prediction for each frozen experiment; no learner commitment fields or extra keys. |
| G14 | GPT returns an utterance different from frozen request, or any quote outside frozen request | reject with `RETURNED_UTTERANCE_MISMATCH`, `THOUGHT_QUOTE_NOT_IN_REQUEST`, or `CANDIDATE_QUOTE_NOT_IN_REQUEST`; downstream state remains locked. |
| G15 | Empty, one-point, short, mismatched, or non-finite trajectory arrays | deterministic `INCONCLUSIVE` with `INSUFFICIENT_OBSERVATIONS` or `NUMERICAL_UNCERTAINTY`; never false overlap. |
| G16 | Revision proposal before belief-diff commit, transfer before decision/resolved accepted run, duplicate sequence, or post-complete mutation | reject with typed replay-order error; no `complete` artifact. |

G6 deliberately remains evidentially wrong. Revision produces a new testable hypothesis, not an
automatic success state.

## 10. Model orchestration and cost fence — OWNER-AMENDED 2026-07-14

- Maximum three semantic model operations in the full demo: interpret (including thought map),
  compile, and revise. Prediction capture, experiment choice, discrimination, belief diff, and
  transfer submission are learner-owned or deterministic; completion never adds another semantic
  operation.
- **Primary path — ChatGPT host + official Apps SDK/MCP:** the host model constructs typed tool
  arguments against NOETHER's descriptors. Handlers validate source anchoring, semantic difference,
  compilation, and revision order, then run deterministic code. No application API key is present.
  A live trace is valid only when the video visibly shows GPT-5.6 Sol selected and the NOETHER app
  enabled; the server log alone cannot prove the host model.
- **Conditional path — Responses API:** activated only by a recorded fallback decision. Maximum
  utterance length is 500 characters; prompts and outputs are bounded; at most one transport/5xx
  retry is permitted across the three-operation flow. Every attempt reserves D1 session/global
  quota. Schema/truncation failure is typed and selects a correctly labeled recording or fixture.
- The public Sites app remains fully explorable through the canonical fixture without ChatGPT or
  API access. The companion is additive, not the only judge surface.
- “Sign in with ChatGPT” is identity only. NOETHER never treats identity OAuth, a ChatGPT
  subscription, a browser cookie, or a session token as inference authorization.

## 11. Open questions

| ID | Owner | Status | Question / consequence |
|---|---|---|---|
| Q1 | OWNER | RESOLVED / H3b | $100 received 2026-07-14 and reported as Codex-only; no API credit inferred. |
| Q2 | OWNER | PARTIAL / H3c RESOLVED, H4a OPEN | Developer Mode and Plugins surfaces are available; can a visibly selected GPT-5.6 Sol complete the official MCP trace after Luna green and OWNER public approval? |
| Q3 | OWNER | OPEN / H5 | Can three learners explain why the circular test cannot distinguish the worlds, author an evidence-linked belief diff, and attempt the transfer probe? Also record current workaround and use moment. Gates strength of impact claim, not M0. |
| Q4 | OWNER | RESOLVED | OWNER states age 18 and Albanian residency; eligibility registration must remain consistent. |
| Q5 | OWNER | OPEN / H8 | If an API fallback is required, decide whether to fund it through judging; hosted/fixture surfaces remain functional. |
| Q6 | OWNER | OWNER-WAIVED / H4c | No Devpost support email will be sent. Qualification evidence must be a visible H4a hosted trace or an explicitly approved and capped M1-F1 trace; no written clarification is claimed. |
