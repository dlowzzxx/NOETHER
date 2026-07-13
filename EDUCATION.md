# EDUCATION.md — NOETHER learning contract

Status: **EDUCATION-1 FROZEN FOR IMPLEMENTATION — PLAN-5R3 passed all Education findings; H5 still gates impact claims.**

This document translates the private discovery corpus into product law without copying any private
chat or PINN material into the repository. It changes the learning experience, not the verified
central-force mathematics, API authority boundary, cost fence, or evidence semantics.

## 1. The real problem

AI has made answers cheap. It has not made scientific understanding cheap.

A curious learner often has a useful physical intuition before they have the vocabulary, working
memory, or mathematics to express it. A conventional chatbot resolves that discomfort too quickly:
it silently chooses one interpretation, produces a fluent explanation, and often rewards the learner
with confidence before either party has made a prediction. The learner leaves with text, but no
reliable way to tell whether they understood the mechanism or merely recognized the explanation.

NOETHER addresses the missing middle between curiosity and equations:

> **Help me preserve a raw “what if?”, separate what it could mean, commit to a prediction, choose
> an experiment that can actually distinguish the alternatives, and revise my own model after the
> evidence—without requiring advanced mathematics before I begin or trusting AI as the authority.**

The product does not primarily teach orbital mechanics. Orbital mechanics is the bounded laboratory
in which v1 lets learners **practice and demonstrate six model-building moves**: separating meanings,
naming assumptions, predicting, selecting and justifying a test, reading scoped evidence, and
revising. One session does not establish general scientific literacy or cross-domain transfer.

## 2. Target learner and transformation

Primary learner: a physics-curious high-school, undergraduate, or self-directed learner comfortable
with high-school algebra and the basic idea of Newtonian gravity/orbits, but not necessarily equation
entry, differential equations, numerical solvers, or experimental discrimination.

Current workarounds:

- ask a generic AI and receive an answer before making a prediction;
- search for a fixed simulation that cannot express the learner’s meaning;
- build a notebook, which assumes the learner already knows the equation and experiment;
- keep the intuition in working memory until it fragments or disappears.

Before one NOETHER session, the learner has a hunch and a confidence feeling. After it, the learner
should be able to:

1. name at least two physically different meanings their words could carry;
2. state the assumption that separates source strength from distance dependence;
3. make a qualitative prediction before seeing the trajectory;
4. explain why one experiment can be non-discriminating even when it looks successful;
5. distinguish internal consistency from agreement with named evidence; and
6. author a semantic revision in their own words.

The completion artifact is therefore not an “AI answer.” It is a **belief replay**: frozen original
words, reviewed thought units, candidate/edited meaning, learner prediction, GPT predictions, both
experiment results, learner evidence explanations, belief diff, revision decision/run, and transfer.

## 3. The Intuition Loop

The complete v1 experience has five learner-visible acts. The learner must do cognitive work in
every act; NOETHER never becomes a lecture with animation beside it.

### Act 1 — CAPTURE: preserve the unfinished thought

The learner enters fragments in a bounded Thought Buffer. GPT-5.6 returns a small inspectable map of
observations, questions, analogies, causal claims, and uncertainties while preserving quoted source
phrases. It does not answer the question yet. Before anything compiles, the learner must approve,
correct, or reject each load-bearing paraphrase; corrections overlay rather than erase the original
utterance or GPT proposal. Full graph-link editing remains STRONG, not CORE.

Submitting the buffer freezes an exact request snapshot. GPT must return that same utterance; quotes
and premise links are checked against the frozen request, never against GPT's own rewrite. Editing
the buffer starts a new capture and invalidates downstream work.

V1 uses text and paste. Voice remains a cuttable enhancement because browser permission and
transcription reliability must not threaten the golden path.

### Act 2 — FORK: make the hidden choices visible

GPT-5.6 separates materially different semantic worlds. For the golden thought, those are:

- the source is weaker everywhere;
- the force falls off differently with distance; and
- an environmental correction changes the law.

The learner selects or edits the meaning and completes one contrast: “This differs from World __
because __ changes while __ stays fixed.” The edit is a learner-owned overlay linked to approved
premise ids; it never mutates GPT's candidate. A candidate whose premise was rejected cannot compile.
A non-executable meaning stays visible and receives an honest boundary, never fabricated mathematics.

### Act 3 — COMMIT: predict before reveal

Before seeing GPT’s compiled prediction or any trajectory, the learner commits:

- expected signature: closes, precesses, escapes, or unsure;
- which experiment should distinguish the selected world: circular or eccentric;
- one short reason; and
- confidence from 1–5.

The commitment is session-local and immutable inside the run snapshot. “Unsure” is valid; skipping
is not. The compile request excludes the learner’s signature, reason, confidence, and experiment
choice, so GPT cannot simply mirror them. GPT’s independently generated discriminator is revealed
only afterward and is labeled a proposal, not the answer; the redacted request trace is inspectable.

### Act 4 — BREAK: choose an experiment and attack the model

The learner can run two controlled experiments against the same candidate:

Before commitment, the controls use neutral names: **near-circular orbit** and **eccentric orbit**.
Only after the result may the interface describe their teaching roles:

1. **Circular trap:** `r=(1,0), v=(0,1)`. At `r=r₀`, the modified factor
   `(r₀/r)^ε` equals one. The selected exponent world can trace an apparently perfect circle for
   every ε in the supported range. This experiment is internally clean but cannot expose the
   distance dependence.
2. **Eccentric probe:** `r=(0.6,0), v=(0,√(7/3))`. The orbit samples multiple radii. In the frozen
   golden run (`ε=0.1` over the stated interval), the exponent change produces visible periapsis
   advance and strong reference disagreement; other valid settings may be inconclusive.

This is the primary educational wow:

> **The first experiment cannot decide between the worlds. The second can.**

The learner may toggle the experiments and scrub time. A bounded ε adjustment forks a new immutable
run and requires a new prediction; it never mutates the committed run. Deterministic code owns the
`DISCRIMINATING`, `NON_DISCRIMINATING`, or `INCONCLUSIVE` status. GPT cannot award it.

### Act 5 — REBUILD: explain the change and transfer it

After both scoped reports, the learner first explains in their own words why the overlapping test was
nondiscriminating and how internal coherence differs from agreement with a named reference. They
then commit a short belief diff:

- what I meant before;
- what evidence or clarification changed;
- what I mean now; and
- what remains untested.

Only after that commit may GPT-5.6 use it with the typed failure packet to propose one interpretation-
level formal revision. The learner accepts and runs it or declines it; the proposal cannot anchor the
earlier learner text. A post-response rewrite is preserved but not silently compiled through a fourth
semantic operation. Transfer remains hidden until the decision is resolved and an accepted revision
run is reported. A final unfamiliar qualitative probe presents unseen initial conditions and asks which
orbit better distinguishes radial dependence and why. The learner answers before feedback appears.
The product reports the response; it does not manufacture a mastery badge from one trial.

## 4. Human–AI symbiosis as an implementable division of labor

| Participant | Owns |
|---|---|
| Learner | curiosity, analogy, semantic choice, prediction, experiment choice, interpretation, revision |
| GPT-5.6 | thought-map proposal, competing meanings, visible assumptions, typed model proposal, predicted discriminator, semantic revision proposal |
| Deterministic engine | validation, experiment contracts, integration, invariants, metrics, thresholds, discrimination and evidence statuses |
| Named reference | the bounded comparison, with provenance and tested domain |

This is the project’s implementable human–AI symbiosis contract: AI is constrained to propose; the
learner retains semantic authorship; deterministic evidence retains verdict authority. The learner
commits first; GPT then generates an independent prediction without receiving that commitment; both
precede computation, and evidence may contradict either one.

## 5. Interaction laws

1. **No answer before commitment.** The first result screen cannot render until the learner records
   a qualitative prediction and experiment choice.
2. **No praise as pedagogy.** The product never labels the learner brilliant, genius, correct, or
   wrong. It may state that a specific formal claim is invalid or contradicted over a named domain.
3. **No analogy laundering.** Every connection is labeled `METAPHOR`, `STRUCTURAL ANALOGY`,
   `CANDIDATE MECHANISM`, or `MATHEMATICAL EQUIVALENCE`; only the last requires an explicit mapping.
4. **No invisible semantic replacement.** Original learner words remain beside every GPT paraphrase.
5. **Failure is material.** A non-discriminating experiment is a successful learning result, not an
   error or empty state.
6. **The learner closes the loop.** GPT can propose the revision; only the learner can author the
   final belief diff.
7. **One domain, deep interaction.** Build Week v1 does not add consciousness, quantum gravity,
   Higgs physics, or arbitrary equations. Those topics informed the learning method, not the scope.
8. **Three-operation ceiling.** Thought mapping and semantic forks share interpret; compile and one
   semantic revision are operations two and three. One transport/5xx retry permits at most four HTTP
   attempts, each budgeted. Experiment switches, reflection, and transfer are local/deterministic.
9. **Snapshots, not mutable theater.** Source, reviewed meaning, predictions, experiment reports,
   reflection, decision, and transfer become inspect-only after their lifecycle transition.

## 6. What judges should understand in sixty seconds

1. Ordinary AI completes a learner’s thought; NOETHER first shows the different worlds hidden in it.
2. The learner and GPT both make inspectable predictions before evidence.
3. The learner chooses the neutrally labeled near-circular experiment; both lines overlap, but
   NOETHER refuses to call that support and explains that the experiment cannot distinguish the
   models.
4. The learner switches to the eccentric probe; the candidate precesses while remaining numerically
   and internally coherent, then disagrees with the named synthetic reference.
5. The learner changes the meaning—not merely ε—and the complete reasoning trail remains visible.

The plain-language lesson is:

> **Changing how strong a law is is not the same as changing its shape—and an experiment can decide
> between alternatives only when they predict different things.**

## 7. Measurable Education acceptance criteria

The product may claim a complete educational interaction only when the artifact records these overt
learner actions rather than inferring learning from clicks:

1. identify at least two meanings and approve/correct their source-linked paraphrases;
2. complete the fork contrast: what changes and what stays fixed;
3. commit a signature, neutral experiment choice, reason, and confidence before any reveal;
4. after both runs, explain in one clause why overlap was nondiscriminating;
5. distinguish “internally coherent” from “agrees with this named reference” in their own words;
6. commit a clarification/belief diff before the GPT revision appears, then accept/run or decline;
   and
7. only after that decision, answer the unseen transfer case with both a choice and mechanism before
   feedback.

H5 asks three target-segment learners to complete those seven tasks and records each observable
result plus the current workaround, use moment, and confusion points. This is formative usability
evidence only: no impact percentage, mastery, or learning-gain claim is inferred from three people.

## 8. Research basis and claim limits

- Bastani et al., “Generative AI without guardrails can harm learning,” PNAS, found in a field
  experiment with nearly 1,000 high-school mathematics students that an unguarded GPT interface
  improved assisted practice performance but reduced later unassisted scores; guardrails largely
  mitigated that harm:
  https://doi.org/10.1073/pnas.2422633122
- Freeman et al.’s meta-analysis of 225 undergraduate STEM studies found better performance and
  lower failure under active learning than traditional lecturing:
  https://doi.org/10.1073/pnas.1319030111
- Chi and Wylie’s ICAP hypothesis/framework distinguishes passive consumption from active,
  constructive, and interactive engagement:
  https://doi.org/10.1080/00461520.2014.965823
- Kestin et al.’s college-physics RCT found greater learning and engagement in its carefully
  scaffolded AI-tutor condition, so the claim is not “AI tutoring is bad”; interaction design is
  the relevant design variable:
  https://pmc.ncbi.nlm.nih.gov/articles/PMC12179260/
- Sharma et al. document sycophancy across five AI assistants and show that human judgments and
  preference models can favor responses matching a user’s view over correct ones:
  https://arxiv.org/abs/2310.13548

These sources justify the problem and interaction principles. They do not prove NOETHER improves
learning. That requires H5 observation now and controlled evaluation after Build Week.

## 9. Cut order

**Core educational loop:** bounded Thought Buffer; interpretation fork; learner prediction;
circular/eccentric experiment choice; deterministic comparison; belief diff; one transfer probe.

**Strong:** editable thought-map links; learner sketch overlaid on the orbit; educator export;
parameter sensitivity with predicted-before-reveal checkpoints.

**Luxury:** microphone input; cross-session Intuition Atlas; arbitrary domains; multiplayer
classroom; adaptive curriculum; scores, streaks, badges, or leaderboards.

If time compresses, visual complexity and voice are cut before any learner commitment in the core
loop. A polished animation without prediction and revision is not the Education product.
