# [020] REVIEWER (Claude Fable 5) — Exhaustive M1A/COSMOS + whole-project state review

**Date:** 2026-07-14
**Role:** REVIEWER only. No product edits, no push of product code, no deployment, no verification
theater. This document and its DECISIONS entry are the only changes.
**Independence:** Read Luna's 019 and Grok's 017 in full but treated neither as evidence. Where a
prior claim was load-bearing I confirmed it by direct source inspection; where Luna's machine
reproduction was already exact and commanded (her §Command record), I did not re-burn quota
re-running identical suites (OWNER economy directive; L4 reserves scripts for *disputes*, and I
dispute none of her machine results). Everything below is labeled **RAN**, **INSPECTED**, or
**ACCEPTED (Luna/Grok evidence)**.

**Surface reviewed:** commits `5e6d6ad → 201cdbd → 5dc3b2a → 61d059e`; TASKS/DECISIONS/RULES/
M1-ARCHITECTURE/COSMOS/PINN-REVIVAL; `app/app/cosmos/*`; `mcp/worker-handler.ts`, `mcp/src/schemas.ts`;
`app/lib/noether/engine.ts` (RAN 30/30 at `5e6d6ad` in my prior session); reviews 017–019; the
OWNER's own first-user report of the deployed Sites v2.

---

## 0. Executive verdict

| Question | Answer |
|---|---|
| Is the M1A/COSMOS work real? | **Yes.** Four-tool MCP companion, Worker-routed `/mcp`, an interactive `/cosmos`, honest provenance labels — implemented, pushed, privately deployed. Not vapor. |
| Is it green? | **No. Luna's NOT GREEN verdict stands.** Her three S1s are confirmed (two by my direct source inspection). Do not advance M1-0/M1-1/LUX-COSMOS-01A. |
| Biggest risk right now? | **Not the S1s — they are bounded.** It is (1) cold-user legibility, proven by the OWNER's own confusion, and (2) schedule: the remaining DAG consumes essentially all 7 remaining days with zero slack. |
| Did Sol ignore the OWNER's asks (black hole, 11D, PINN, Hassabis)? | **Mostly no — and the OWNER should read §5, because more of it exists than Sol's chat summary conveyed.** One honest gap: the "beautiful black hole" is currently a schematic diagram, not a memorable simulation. |
| Are we on track to win? | **Conditional and honest: the idea and engineering discipline are top-tier; placement now depends on execution speed, legibility, and the video.** See §7. No placement promises — this repo exists to punish those. |

---

## 1. Disposition of Luna's findings (019)

| Luna finding | My disposition | Method |
|---|---|---|
| S1-1 production server drops client assets | **CONFIRM as S1, with a severity note (§1.1)** | ACCEPTED (her command record is exact and reproducible) |
| S1-2 `?raw` widget import breaks dev boot + typecheck | **CONFIRMED** | INSPECTED — `mcp/worker-handler.ts:3` imports `./public/noether-widget.html?raw`; the file lives outside `app/`'s Vite root (`../mcp/public/...`), so dev-server fs-allow denies it, and no ambient `*.html?raw` module declaration exists for `tsc` |
| S1-3 validator accepts duplicate + out-of-domain interpretations | **CONFIRMED** | INSPECTED — `mcp/src/schemas.ts:36-59`: candidates enforce id/quote/premise shape and ≥2 distinct semantic classes, but nothing tests material contrast of paraphrase content, and no gate classifies the hypothesis as central-force-domain or typed non-executable. "The weather is sunny today." compiling to `interpretations_proposed` violates the M1-1 AC verbatim ("materially different candidate meanings") |
| S2-1 COSMOS gradient/translucency law violations | **CONFIRM** | INSPECTED — `cosmos.module.css` raw rgba/gradients; also `cosmos-lab.tsx:222-253` defines radial/linear gradients + glow filters inside the SVG. DESIGN.md's exception covers the causal lens/trajectory field; the *shell* uses them too |
| S2-2 widget malformed-content crash | **CONFIRM** | ACCEPTED |
| S2-3 lint fail on `<a href="/">` | **CONFIRM** | INSPECTED — `cosmos-lab.tsx:169` |
| S2-4 MCP package lacks local tsc/@types/node | **CONFIRM** | ACCEPTED |
| S2-5 literal private path in BRIEF.md | **CONFIRM** | ACCEPTED; trivial fix |

### 1.1 Severity reconciliation on S1-1 (important, in Luna's favor overall)

The OWNER browsed deployed Sites v2 and reported *overlapping text* — a complaint that requires
CSS to have loaded. So the **deployed Worker runtime serves assets and hydrates**; Luna's 404s are
the **local `vinext start` path**. Sol's suspicion ("Luna's 'entirely unusable' may be too broad")
is therefore right for the deployed artifact — but the finding **stays S1**, because a project whose
local dev boot (S1-2) *and* local production command (S1-1) are both broken cannot iterate, test the
widget, or debug the connector week. Fix both; add the smoke assertions Luna specified.

---

## 2. New findings (this review only), ranked

### F-S1-A — Cold-user legibility failure, proven by the OWNER

- **Evidence:** The OWNER — the single most motivated, most context-loaded user this product will
  ever have — walked the deployed app and reported: overwhelming, "random things I've never heard
  of," "I don't see how I can personally use this myself." A tired judge gives it ~60 seconds.
- **Where:** both routes. The lab opens into a five-act instrument dense with untranslated terms
  (semantic class, radial falloff, source strength, periapsis, RMSE, NON-DISCRIMINATING).
  `/cosmos` opens **mid-narrative** (initial state `mass=72`, `reinforcement=2` — the story has
  already started before the learner does anything) and its controls are jargon-labeled
  ("HIDDEN-CORRELATION MASS", "REINFORCEMENT 02").
- **Failure:** judges bounce before the commit-before-reveal moment ever lands; criterion 2
  ("complete, coherent product experience") scores mediocre despite the depth being real.
- **Smallest repair (one bounded pass, not a redesign):**
  1. A three-beat plain-language opening on `/` — *what you type → what NOETHER does → what you
     leave with* — dismissible, one sentence per beat.
  2. Every term of art gets an inline definition on first use (tooltip/expandable chip), with the
     jargon **kept** (learners should acquire it) but never load-bearing for comprehension.
  3. One decision visible at a time; defer secondary panels behind explicit disclosure.
  4. `/cosmos` starts at `reinforcement=0`, `mass≈30`, with a one-line caption per control in
     plain words ("this slider = things the AI learned that you can't see").
  5. Acceptance criterion (machine- and human-checkable): an H5 learner can state, unprompted,
     what to do next at each act; zero overlapping/clipped text at 1280×800, 1440×900, 390×844,
     375×812.
- **Sequencing:** this pass and the S1 build repairs are the *same* repair window, before any new
  feature. H5 (due Jul-15!) is the test instrument for it — run H5 *after* this pass or you will
  measure the confusion, not the pedagogy.

### F-S1-B — The text-overlap root cause in `/cosmos` is structural, not cosmetic

- **Where:** `cosmos-lab.tsx:194-208` — three annotation `div`s absolutely positioned by the CSS
  module *over* an SVG that uses `preserveAspectRatio="xMidYMid slice"` (line 213). Slice-cropping
  means the SVG's visible window shifts with aspect ratio while the HTML annotations do not: at
  some viewport shapes they **must** collide with SVG text (`routeLabels` at x≈936/1000 are also
  crop-adjacent, and `lensCaption` moves with `lensY` while HTML overlays don't).
- **Repair:** move annotations into the SVG coordinate space (or anchor them to measured SVG
  points), or switch to `meet` + explicit responsive breakpoints. Add the overflow scan from the
  M0-2 AC to `/cosmos`.
- **Note:** this is almost certainly the specific "text overlaps a lot" the OWNER saw.

### F-S1-C — Schedule: the remaining DAG ≈ the remaining time, with zero slack

Deadline Jul-21 17:00 PT; internal M4-3 gate Jul-21 20:00 CEST; today is Jul-14. Honest estimate:
S1 repairs + legibility pass + Luna re-verify (1–1.5d) → H3c/public-access decision/H4a trace
(0.5d, OWNER-dependent) → M1-2/M1-3/M1-4 (1–1.5d) → M1-5/M2-0/M2-1/M2-2 (1.5–2d) → M3-0/M3-1 (1d)
→ M4-0/M4-1/M4-2 video/M4-3 (1.5d). **Total 6.5–8 days against 7.** Consequences:

1. **LUX-PINN-01/02 and LUX-COSMOS-01B are already effectively cut** unless something beats its
   estimate. Say this out loud now so it is a decision, not a surprise.
2. **Protect one full day for the video (M4-2).** Judges see the video first, the product second,
   this repo never. A mediocre video in front of an excellent product loses to the reverse.
3. Any new scope request this week must displace a named item from this chain, in writing, in
   DECISIONS.

### F-S1-D — H4c is in conflict: the DAG requires an email the OWNER has refused to send

TASKS H4c blocks the "final qualification claim" on a written Devpost answer; the OWNER has stated
they will not ask. Both positions are currently recorded, which means M4-0/M4-3 will hit a
permanently open gate. **Decision-tree, honestly:**

- RULES:36 requires using *both Codex and GPT-5.6*; RULES:108 requires GPT-5.6 *visible in
  product/video*. Codex **is** GPT-5.6-powered, and the MCP route puts GPT-5.6 Sol visibly in the
  product. If the H4a hosted trace lands, the requirement is satisfied under any reasonable
  reading and the email is genuinely unnecessary.
- The only risky branch is: H4a *fails* (Developer Mode unavailable / connector unreachable) AND
  the API fallback is not exercised. In that branch, the sole GPT-5.6 evidence is Codex-as-builder
  — a defensible but contestable reading, and the email would have mattered.
- **Required action either way:** one OWNER DECISIONS entry that either (a) waives H4c with the
  above reasoning recorded, re-pointing the gate at "H4a trace exists OR M1-F1 exercised," or
  (b) sends the email. An append-only ledger cannot carry a silently dead task.

### F-S2-a — The spectacle gap is real; spend the spectacle budget on the video first

`/cosmos` is genuinely interactive (sliders causally bend trajectories; the eccentric injection
fractures the dominant route) — the "static site" criticism no longer holds there. But the lens is
a schematic ellipse assembly, not the "beautiful black hole" the OWNER has wanted for months, and
nobody will screenshot it to a friend. Honest ordering:

1. The **video** is where the wow is scored. A well-shot capture of `/cosmos` + the shutter reveal,
   with the OWNER's voice, beats an in-app shader no judge reaches.
2. *If* M1-2 lands with ≥1.5 days of slack (see F-S1-C: unlikely), one timeboxed half-day may
   upgrade the lens to a true gravitational-lensing shader (single canvas, same controls, same
   labels). It is a LUXURY line item behind everything CORE. Do not let it move earlier.

### F-S2-b — `npm audit`: 13 vulnerabilities (6 high) in app dependencies

Luna recorded them in passing; nobody owns them. Before the site goes **public** (required for the
ChatGPT connector), run the triage: most will be dev-only transitive noise, but a public `/mcp`
endpoint raises the bar. Ten minutes of `npm audit` reading; do it in the S1 repair window.

### F-S2-c — Public `/mcp` is unauthenticated compute with `Access-Control-Allow-Origin: *`

By design (stateless, deterministic, no secrets — INSPECTED `worker-handler.ts`), so the exposure
is compute/abuse, not data. Acceptable for one competition week on Workers. Note it in the README
threat model alongside the (already excellent) SHA-256-receipts honesty paragraph, and rely on
platform rate limits. No code change required for the week.

### F-S2-d — Carried forward from my M0 review: periapsis detector seeds the initial angle

Still correct behavior for the two frozen experiments (eccentric golden IC starts *at* periapsis);
still wrong the moment any free-IC feature exists. No current task unfreezes ICs, so this stays S2
with a tripwire: the fix must land in the same commit as any future IC-widening change.

---

## 3. What I verified about the honesty of the ledger itself

- Sol's DECISIONS [022]-[024] and the M1-1 "Current boundary" paragraph are **unusually honest**:
  no post-refactor MCP test total claimed after the subagent's stale 8/8; deployment explicitly not
  counted as H4a evidence; SHA-256 receipts explicitly disclaimed as authentication. This is the
  playbook working under pressure. (INSPECTED)
- Sol's *chat summary to the OWNER* undersold the repo: it did not mention that PINN-REVIVAL.md,
  the Hassabis disposition, and the Aetherion no-copy rule were all captured in [022]. The OWNER
  concluded their asks were being ignored partly because the chat channel compresses what the
  ledger records. **Recommendation to Sol:** every OWNER-facing reply that closes a work cycle
  should end with a 3-line "your asks → where they now live" map.
- The cookie-relay refusal (M1-ARCHITECTURE) is correct and non-negotiable: "Sign in with ChatGPT"
  is identity, not inference entitlement; scraping or relaying a session would be a ToS violation
  discovered at the worst possible moment (judging). The Apps SDK/MCP route **is** the legitimate
  version of the OWNER's "use my ChatGPT account" idea. Do not revisit.

---

## 4. Rubric mapping (Devpost criteria, honest)

| Criterion | Current strength | Current hole | Repair vehicle |
|---|---|---|---|
| 1. Technological implementation (GPT-5.6 + Codex depth) | Codex provenance bound (H6); typed three-operation semantic contract; adversarial validator matrix | **No live GPT-5.6 trace yet.** H3c/H4a are the whole ballgame | S1 fixes → public access decision → H4a |
| 2. Design (complete, coherent experience) | Five-act loop enforced in code; `/cosmos` interactive; material-authorship language | OWNER's own confusion; overlapping text; two routes with divergent visual grammars | F-S1-A/B pass |
| 3. Potential impact | Real, research-anchored problem (premature closure under fluent AI) | H5 = zero learners observed; due Jul-15 | Run H5 after legibility pass |
| 4. Quality of idea | Commit-before-reveal + circular trap + compression landscape is genuinely non-obvious | Crowded "AI tutor" shelf if the video leads with features instead of the trap | M4-2 script leads with the trap |

---

## 5. OWNER-asks scorecard (the "are you ignoring me" audit)

| OWNER ask | Status in repo | Evidence |
|---|---|---|
| Black hole, beautiful | **Partial** — schematic lens in `/cosmos`; true sim is LUXURY-gated | F-S2-a |
| String theory 11D→1D as AI explanation | **Present, honestly labeled** ("SPECULATIVE ANALOGY · not an exact correspondence") | `cosmos-lab.tsx:204-208`; COSMOS.md epistemic labels |
| Mountains/valleys hallucination traps | **Present** — attractor valleys contours + reinforcement mechanic ("ATTRACTOR SATURATED") | `cosmos-lab.tsx:256-260,377` |
| PINN revived with Hamiltonian physics | **Planned and specced** — PINN-REVIVAL.md; LUX-PINN-01/02 with correct physics honesty (soft loss penalties ≠ symplectic; Störmer-Verlet; no SympNet naming without the architecture) | TASKS:432-436 |
| Hassabis essay | **Recorded** as thematic motivation, not evidence | DECISIONS [022] |
| Aetherion inspiration | **Recorded** — ambition only, no copying | DECISIONS [022] |
| Not static / interactive | **`/cosmos` yes; lab is interactive but illegible** | F-S1-A |
| Use ChatGPT account instead of API | **Delivered in the only legitimate form** — Apps SDK/MCP host-model route | M1-ARCHITECTURE |
| Delegate small work to Luna, save big-model quota | **Operating** — Luna owns verification; this review honored it by not re-running her suites | §Independence |
| Video that hooks in 60 seconds | **Script exists** (COSMOS.md first-minute hook; M4-2 AC has the 0:30 cold-judge test); production day must be protected | F-S1-C |

The chats were not ignored. They were compressed into law (Grok's §2.2 table is the definitive
mapping) — and the one layer that was genuinely missing, the cosmic one, now has a working route,
a source-of-truth doc, and honest labels. What remains missing is *spectacle*, and the plan places
it correctly behind CORE.

---

## 6. Answers to the OWNER's direct questions

**Are we doing well?** Engineering: yes, unusually — two shipped milestones in ~30 hours, each
independently attacked before acceptance, with an honest ledger. Product: not yet — the person it
was built for couldn't follow it, and that is the highest-severity open finding in this review.
Competition: undecided, and it will be decided by the next ~72 hours (S1 repairs + legibility +
H4a trace), not by anything already in the repo.

**Developer Mode?** Sol's guidance is correct and I countersign it: the account-level toggle is
reversible, free, and required for connecting a custom MCP app; turning it on now is fine. Do not
touch the plugin listing, and do not connect anything until the S1s are repaired and you have
explicitly decided to make the site public (that is a separate, real decision — public means
public to everyone, not just to ChatGPT).

**The Devpost email?** Your read ("Codex is GPT-5.6, we satisfy it") holds **if the H4a hosted
trace lands**. Record the waiver in DECISIONS so H4c doesn't sit as a dead gate (F-S1-D). If
Developer Mode turns out to be unavailable on your plan, the calculus changes and the $60-capped
API fallback (M1-F0/F1) becomes the qualification insurance — budget for it mentally now.

---

## 7. Priority-ordered plan (advisory; OWNER/Sol dispose)

| P | Work | Owner | Gate it closes |
|---|---|---|---|
| P0 | Luna's S1-1/S1-2/S1-3 + S2-3/S2-4 smallest repairs, with her specified smoke/typecheck assertions | Codex | build/dev/typecheck green |
| P1 | Legibility + overlap pass (F-S1-A, F-S1-B), both routes, one bounded commit; npm-audit triage (F-S2-b) | Codex | OWNER can hand the app to a stranger |
| P2 | Luna re-verify P0+P1; H3c check; OWNER public-access decision; connect; **capture H4a trace with GPT-5.6 Sol visibly selected** | Luna + OWNER | M1-2 — the criterion-1 gate |
| P3 | H5 three learners (after P1, not before) | OWNER | impact claims |
| P4 | M1-3/4/5 → M2 chain; freeze DEMO.md; rehearse | Codex + OWNER | the demo |
| P5 | **One protected video day** (M4-2), script already drafted in COSMOS.md/M2-2 | OWNER | the thing judges actually see |
| P6 | Only with recorded slack: lens shader upgrade, then LUX-PINN-01 | Codex | spectacle |

One process note, from watching three reviewers converge: Luna, Grok, and I now agree on every
material finding, derived independently, with machine or source evidence. That agreement is worth
something *because* it was independent (F13). Keep the lanes separate exactly as they are.

---

## 8. Evidence appendix

```text
RAN (prior session, at 5e6d6ad):  app npm test → exit 0, 30/30
ACCEPTED (Luna 019 command record, at 5dc3b2a/61d059e): 30/30 app, 9/9 mcp,
  lint FAIL (1), tsc FAIL (TS2307 ?raw), dev boot FAIL (Denied ID ?raw),
  vinext start asset 404s, MCP initialize 200 / preflight 204 / health 200
INSPECTED (this session): mcp/worker-handler.ts:3; mcp/src/schemas.ts:25-74;
  app/app/cosmos/cosmos-lab.tsx (full, 420 lines); TASKS.md (full);
  DECISIONS [020]-[025]; RULES.md:36,41,72-79,108; M1-ARCHITECTURE.md;
  COSMOS.md; PINN-REVIVAL.md; reviews/017,019 (full)
OWNER field report (deployed Sites v2): renders + styled + interactive,
  text overlaps, cognitively overwhelming → F-S1-A/B
```

*End of review. No product files modified. Verdict: sustain Luna's NOT GREEN; repair order P0→P2
before any new capability; the clock, the legibility pass, and the H4a trace decide the week.*
