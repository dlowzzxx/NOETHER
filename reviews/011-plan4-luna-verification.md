# PLAN-5 VERIFIER report — GPT-5.6 Luna

Reviewed: 2026-07-13 · Scope: **diff `c37ab1b..d62a44e` only**. This report verifies the
dispositions in `reviews/008-hour-zero-plan-review.md`; it does not implement or alter planning,
product, or evidence files.

## Method and evidence

- Read `PLAYBOOK.md`, `AGENTS.md`, and the complete tracked repository, then inspected every file
  changed by `c37ab1b..d62a44e`.
- Ran `node evidence/hour_zero_golden.js` — PASS. It reported 3 candidates/3 semantic classes,
  valid model `[]`, missing-scale `DIMENSIONLESS_RATIO_REQUIRED`, upper-scale
  `REFERENCE_LENGTH_OUT_OF_RANGE`, out-of-box `MU_OUT_OF_RANGE`, solver RMSE
  `0.000009159096726634062`, reference RMSE `0.9335933258372409`, revision reference RMSE
  `2.9232603930937353`, and a changed model kind.
- Ran `node evidence/epsilon_precession_test.js` — PASS. It reported G4 radial span
  `1.3888887617774515e-7`, G5 advance `0.3529808168651041`, energy drift
  `3.434932090713748e-7`, and angular-momentum drift `2.374251156026214e-14`.
- Ran `node --check evidence/hour_zero_golden.js` and `git diff --check c37ab1b..d62a44e` — PASS.
- Independently reran the `mu=0.8` four-period periapsis boundary in Node: with `dt=0.0005`
  and guard `5026` steps, it produced exactly one periapsis angle (the initial angle), hence
  `NOT APPLICABLE`; `mu=1` and `mu=1.2` produced additional detections.
- A read-only assertion pass over the changed contracts checked 18 disposition anchors and the
  reduced desktop geometry. Its two-line heading estimate is `58 + (18+16+2*46) +
  (14+18+128) + 440 = 784px`, below the `900px` target.
- `python` and `py` are unavailable on this machine. The only discovered `python.exe` is an
  incompatible Python-2-style bundled tool and fails both Python scripts at syntax/runtime setup.
  I therefore make no claim that `evidence/mu_test.py` or `evidence/p3_epsilon_crosscheck.py`
  executed; the affected boundary was independently recomputed in Node. This is an environment
  limitation, not a PLAN-4 finding failure.

## Finding verification

### S0-1 — PASS

`AGENTS.md:57-61` makes Codex provenance a build invariant, names `CORE-CODEX-01` as the majority
core task, confines EXEC work to Codex, and reserves Fable/Grok for planning/review and Luna for
verification. `TASKS.md:53-55` turns this into H6, and every M0-M3 implementation task is tagged
`CORE-CODEX-01`; `RULES.md:67-72` supplies the required README and `/feedback` Session ID
artifact. The irreversible provenance risk is operationally gated before M0. No S0 remains.

### S1-1 — PASS

`SPEC.md:54`, `SPEC.md:96-98`, and `SPEC.md:155-157` restrict executable `mu` to `[0.8,1.2]`
and reject out-of-box values with `MU_OUT_OF_RANGE`; G7 records `mu=0.5` and `mu=5` as strict
rejections at `SPEC.md:222`. The updated evidence validator enforces both bounds at
`evidence/hour_zero_golden.js:57-73` and asserts the rejection at `:160-164` and `:207-208`.
The previously observed escape, parabolic, guard-aliasing, and `mu=5` credibility regimes are no
longer schema-legal executable inputs. The narrowed certified box is an explicit disposition,
not an untested claim of coverage for the old box.

### S1-2 — PASS

`SPEC.md:164-168` defines the observable as `value=null`, `NOT APPLICABLE`, with reason
`INSUFFICIENT_PERIAPSES` when fewer than two angles including the initial one exist; `SPEC.md:221`
binds that rule to canonical G6. The independent boundary run found one angle for canonical
G6 (`mu=0.8`, four-period interval), so it cannot render NaN. The M0/M1 acceptance criteria repeat
the N/A requirement at `TASKS.md:150-152` and `:190-192`.

### S1-3 — PASS

The guessed `medium`/`1,200` cap is removed. `TASKS.md:45-49` makes H4 measure input, reasoning,
output tokens, cost, and latency and freeze the smallest reliable settings; `SPEC.md:230-239`
requires that measurement before M1 integration, with truncation/schema failure switching to the
labeled recorded run. `TASKS.md:200-204` carries measured p50/p95 latency and a fixed fallback
decision into the demo draft. H4 remains an explicit external gate, so this disposition does not
pretend that live API measurements already exist.

### S1-4 — PASS

The inversion is removed in `TASKS.md:18-22`: M1-5 is a draft after M1-4, then M2-0 builds the
physical instrument, M2-1 builds lineage, and M2-2 freezes/rehearses `DEMO.md`. M0-4 already owns
a basic orbit plot (`TASKS.md:146-152`), so the draft does not consume the later wow instrument.
`AGENTS.md:77-80` now explicitly places physical orbit comparison and lineage before demo freeze.

### S1-5 — PASS

`SPEC.md:188-195` replaces network-subject limiting with a random signed HttpOnly session,
30 calls per UTC day, OWNER-only session bypass, an H4-derived global cost fence at no more than
$60 worst-case, and a recorded/fixture fallback. `TASKS.md:224-226` makes rehearsals use OWNER
bypass without consuming anonymous quota; H8 at `TASKS.md:58-60` and Q5 at `SPEC.md:253` cover
the July 31 credit expiry versus August 5 judging. Shared-NAT collision, rehearsal/M3 rate
collisions, viral global drain, and post-expiry availability each have an explicit control.

### S1-6 — PASS

`SPEC.md:69-84` adds `ambiguityStatus` and changes the schema to `candidates: array (1..4)`;
one candidate is valid for an unambiguous utterance while genuinely ambiguous input still needs
two distinct semantic classes. G10 and the live/unrehearsed acceptance criteria at
`SPEC.md:225` and `TASKS.md:182-184`, `:241-243` preserve that distinction. The exact-strength
input therefore need not fabricate ambiguity.

### S1-7 — PASS

The current scaffold still truthfully shows the pre-implementation state: `app/.openai/hosting.json`
has `d1: null`, `app/db/schema.ts` is intentionally empty, and `app/db/index.ts` throws when DB is
absent. PLAN-4 makes this a prerequisite rather than letting M1 depend on it implicitly:
`TASKS.md:16` orders `M0-5 → M1-0[D1] → M1-1`, and `TASKS.md:162-168` requires the logical binding,
reviewed migration, atomic reservation, production increment/deny/read round-trip, and explicit
fixture fallback before the adapter. The original first-live-call 500 scenario is therefore
blocked by the DAG and AC.

### S2-1 — PASS

`SPEC.md:161-163` freezes RMSE sampling: initial state, every 20 integration steps, final step,
and equal-index positions. The independent evidence implementation matches this at
`evidence/hour_zero_golden.js:84-99` and `:116-133`; the exact G5 output reproduced the frozen
RMSE. Sampling cadence is no longer implicit in the script alone.

### S2-2 — PASS

`SPEC.md:221` explicitly labels G6 digits fixture-exact and says live revisions may choose any
in-range value, judged by semantic delta. `TASKS.md:194-198` repeats the split: canonical fixture
must match G6, live runs must change semantic class/model kind without requiring `mu=0.8`, and no
improvement is claimed before evidence. Fixture and live verification obligations are separable.

### S2-3 — PASS

`BRIEF.md:84-93` now requires GPT to emit a predicted discriminating consequence, while
`SPEC.md:99-114` gives it bounded choices of observable, direction, and rationale and makes the
deterministic engine attach the reference, interval, and thresholds. This is a real bounded GPT
choice and removes model authority over the test contract; it is not merely a relabeled constant.

### S2-4 — PASS

`SPEC.md:165-168` freezes the periapsis comparison tolerance at `0.02 rad/orbit`, and the golden
failure packet carries the same value at `evidence/hour_zero_golden.js:41-47`. The threshold now
has a specification source and fixture agreement.

### S2-5 — PASS

`evidence/hour_zero_golden.js:153-159` adds a `referenceLength=1000` fixture; its assertion at
`:204-205` requires `REFERENCE_LENGTH_OUT_OF_RANGE`. The fresh golden run reported that error.
This directly covers the previously missing upper-bound evidence for the frozen `(0,10]` schema.

### S2-6 — PASS

`SPEC.md:116-120` requires HTML escaping, `GPT PROPOSAL` styling, and rejection of authority terms
outside `quotedUserWords` before rendering as `MODEL_AUTHORITY_LANGUAGE`. The corresponding ACs
cover injection and quarantine at `TASKS.md:126-131`, `:146-152`, `:230-236`, and proposal styling
at `TASKS.md:215-219`. The exact injected authority string therefore has a typed pre-render path;
no authority-styled implementation is being claimed prematurely.

### S2-7 — PASS

The authoritative map now contains `H7 → M0-2` at `TASKS.md:14`, and M0-2 directly declares
`Depends: M0-0, H7` at `TASKS.md:133-138`. Design approval cannot be bypassed by following the
map rather than the task body.

### S2-8 — PASS

`TASKS.md:61-63` adds H9 to keep valid Albanian residency evidence ready before submission, never
commit/upload it, and seek written clarification only if the actual documents are ambiguous. This
directly supplies the missing evidence-readiness task while respecting `RULES.md:25-27`.

### S2-9 — PASS

`DESIGN.md:82-83` and `DESIGN.md:136-138` make the 1440×900 above-fold proof an explicit captured
screenshot AC and remove the decorative failure-color treatment. The reference CSS reduces the
desktop stack to a 58px header, compact intro/rail, and 440px instrument (`design-reference.html:
41-71`); the two-line static estimate is 784px, below 900px, and the h1 now uses ink with a signal
underline (`design-reference.html:52-53`). The in-app browser rejected local-file navigation by
policy, so this is a source-geometry verification, not a claimed screenshot capture; the actual
capture remains correctly scheduled as M0-2 evidence.

### S2-10 — PASS

H4 measures latency before live integration (`TASKS.md:45-49`, `SPEC.md:233-235`), and M1-5 must
record per-call p50/p95 plus a fixed slow/truncated fallback point (`TASKS.md:200-204`). The
three-call 55–60 second path is therefore gated by measured evidence rather than an assumed API
speed.

## Result

**18/18 dispositions PASS; unresolved S0 count: 0.** PLAN-4 is independently verified for this
scope. Planning is not declared closed here; PLAN-6 still owns the freeze/close decision after this
report and OWNER gates remain in force.
