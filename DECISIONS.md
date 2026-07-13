# DECISIONS.md — append-only log (never edit old entries; corrections are new entries)

## [001] 2026-07-13 — PLANNER (Claude Fable 5) — IDEA — Corpus synthesis → NOETHER v1 (physics trust layer)
Status: DECISION (superseded by 002)
What: Read the full corpus: 8 Gemini chats (May–Jul 2026), AI-ORCHESTRATION-PLAYBOOK.md,
  KeplerLab PINN repo + case study, 3 symplectic-NN papers (SymODEN 1909.12077, SympNets
  2001.03750, P-SympNets 2408.09821). Proposed NOETHER v1: GPT-5.6 emits a Hamiltonian in a
  constrained DSL; a browser engine integrates it symplectically; a "referee" monitors
  conservation laws and certifies the physics.
Why: Strongest thread found in the corpus: unconstrained learned systems drift into confident
  nonsense; conservation laws as referee. Rejected alternatives: LLM hallucination detector
  (research problem, crowded genre), KeplerLab 2.0 HNN retrain (training curves demo poorly),
  autonomous AI-scientist failure lab (crowded, slow demos).
Files: none (chat phase)
Tests: none — this absence was the defect; see 002.
Deviations: none
Next/Needs: adversarial idea review (performed by GPT-5.6 Sol → 002)

## [002] 2026-07-13 — REVIEWER (GPT-5.6 Sol) + verification (Claude Fable 5) — IDEA — S0 confirmed: conservation ≠ correctness; v1 killed; v2 pivot
Status: DECISION
What: Sol's S0: an internally consistent wrong Hamiltonian passes every conservation check, so
  v1's "certified" badge greenlights fiction. Independently machine-verified
  (evidence/mu_test.py, plain-Python Verlet, no shared code with Sol): the μ=0.8 universe
  conserves its own energy to max|dE/E| = 1.28e-7 and its own angular momentum to ~1e-14
  (dt=1e-3), yet ends 2.6077 normalized units from the μ=1 truth after one true period
  (dt-independent; Sol reported 2.608 — confirmed). Corrections accepted on the record:
  symplectic integration ⇒ bounded modified-Hamiltonian error, not exact conservation of H;
  Noether invariants exist only where the symmetry does (derive them from H, never assume);
  energy conservation alone forbids no infall (E and L jointly bound r for central L≠0);
  driven/dissipative/controlled systems need energy accounting (port-Hamiltonian — SymODEN),
  not blanket conservation; the three papers support structure-preserving learning from data,
  not certifying arbitrary LLM-written H; KeplerLab's PINN is direct t→state and exactly
  periodic by construction (verified training/model.py), so "compounding step error"
  misdescribed it — its 23,000 km failure was training-time gradient shock, and that stage is
  a labeled diagnostic reconstruction (README), not a measured ablation; web/js/metrics.js
  fails `node --check` at line 183 (verified) — PINN repo is reference-only.
  Four-way second-generation idea attack (A thought-to-experiment compiler / B corrected trust
  layer / C thought-capture graph / D FALSIFY one-lie-universe game), scored against the
  published judging criteria. Verdict: A wins and absorbs the others — B is its engine, C its
  voice front door, D its future demo peak. Key design law from the counterexample: internal
  checks (dimensions, symmetry, invariants) ALL pass the wrong universe; only comparison
  against named reference evidence discriminates — so reference comparison outranks every
  internal status in the UI, or v2 rebuilds v1's hole one level up.
Why: L4 — the script decided, both directions: it confirmed Sol's S0 and demoted nothing.
Files: evidence/mu_test.py
Tests: `python evidence/mu_test.py` — separation 2.6077 at dt=1e-3 and dt=2e-4; drift numbers above.
Deviations: none
Next/Needs: gen-3 review by Sol on the pivot (→ 003)

## [003] 2026-07-13 — PLANNER (Claude Fable 5), integrating REVIEWER (GPT-5.6 Sol) gen-3 — IDEA — Three S1s integrated; IDEA SELECTION CLOSED
Status: DECISION — idea-phase planning CLOSED (L9)
What: Gen-3 review returned zero new S0. Three S1 findings integrated into BRIEF.md:
  (1) Reference data is evidence, not "reality" — every empirical status names source, tested
  domain, uncertainty/tolerance, error metric, fitted-vs-held-out, and discrimination among
  alternatives; maximum claim = "consistent with named evidence within stated uncertainty over
  this tested domain." (2) v1 audience = physics learners, educators, autodidacts, technically
  curious builders; research prototyping is vision, not claim. (3) Scope fence CORE/STRONG/
  LUXURY frozen in BRIEF.md; FALSIFY and SympNet distillation are LUXURY. Constitution frozen:
  "Intuition proposes. GPT-5.6 formalizes. Computation attacks. Evidence decides what
  survives." Demo reshaped per gen-3: opens on a genuinely ambiguous spoken intuition with
  interpretation-surfacing, not a prewritten Hamiltonian; μ-style wrongness remains the proof
  inside the system. Eligibility S0 from gen-2: RESOLVED — OWNER is 18 (the analyzed chats
  predate the birthday) and Kosovo is not on the event's blocked-country list.
Why: L9 — a generation with zero blocking findings closes the phase; further ideation is
  dilution (reviewer's own words). Build-week hard cap honored.
Files: BRIEF.md, TASKS.md, PLAYBOOK.md, evidence/mu_test.py, DECISIONS.md
Tests: n/a (phase close)
Deviations: Repo initialized before Official Rules posted — deliberate, OWNER-directed: only
  pre-planning files exist; full hour-zero (SPEC/DAG/DESIGN/golden examples) stays gated on
  [H1]/[H2] per REVIEWER's blocker note.
Next/Needs: [H] tasks in TASKS.md. Hour-zero fires the moment Rules + tracks post.
