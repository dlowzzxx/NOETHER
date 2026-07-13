# THE PLAYBOOK
## An operating system for a multi-session, multi-model AI crew that ships extraordinary software under time pressure

> This document is project-agnostic. It was distilled from a real project in which a five-model
> AI crew (a planner, two executors, a verifier, and an adversarial reviewer) took a plan from
> "confidently wrong" to "machine-verified and execution-clean" across five generations of
> adversarial review — every improvement logged, every number script-checked, zero rewrites
> needed once code started. The method below is everything that made that work, generalized.
>
> **If you are an AI reading this:** you are one role in a crew. Find your role in Part III,
> obey the laws in Part I, and treat the repository — never the chat — as your memory.
> **If you are the human operator:** Part VIII is yours. Read it last, act on it first.

---

## QUICK START (how to instantiate this in a new project)

1. **OWNER (human)** creates an empty folder, runs `git init`, drops this file in the root, and
   writes `BRIEF.md`: what we are building, for whom, the judging rubric verbatim (if this is a
   competition), hard constraints, and the deadline as an absolute date+time.
2. **OWNER opens a fresh session with the strongest available model** and says:
   *"Read PLAYBOOK.md and BRIEF.md. You are PLANNER. Run the Hour-Zero sequence in Part V."*
3. The PLANNER generates the project's five core files (Part II), interrogates the OWNER with
   discovery questions, and produces Plan v1.
4. **OWNER opens a different fresh session** (different model if possible) and says:
   *"Read PLAYBOOK.md, then everything in this repo. You are REVIEWER. Attack the plan per Part IV §4.2."*
5. PLANNER integrates what survives machine-verification, freezes the laws, declares planning
   CLOSED in DECISIONS.md, and execution begins.

That is the whole bootstrap. Everything below is the physics that makes it work.

---

# PART I — THE TWELVE LAWS

These are not suggestions. Every failure we ever hit traces to a violation of one of these.

**L1. The repo is the only memory. Chat is vapor.**
Every session eventually ends, compacts, or forgets. Anything not written into a versioned file
does not exist. Decisions live in DECISIONS.md, plans in TASKS.md, truth in SPEC.md. An agent
joining cold with zero chat history must be able to reach full effectiveness from the files
alone — that is the test of whether the files are good enough.

**L2. Your first plan is wrong. Plan for that.**
This is empirical, not humble. In the source project, the founding plan was written by the
strongest model available, carefully, with simulations — and adversarial review still found
multiple genuine catastrophic defects in it (billing phantom values after a state change, a
foreign key to a mutable row that could rewrite legal history, a selection predicate that
silently excluded an entire category of records forever). The author could not see them because
authors are blind to their own assumptions. The plan is not done when it is written; it is done
when it has survived attack.

**L3. Fresh eyes beat long context.**
A model with a clean context reading the files finds defects the author-in-a-long-chat cannot,
even when it is the *same model*. Context accumulates commitment to its own prior reasoning.
Therefore: reviews are done by fresh sessions; stuck debugging rotates to a fresh session with a
written handoff; and no session runs longer than one role and one task's worth of work (L10).

**L4. Factual disputes are settled by running code, never by rhetoric.**
When two AIs disagree about a number, a behavior, or a severity, nobody wins the argument —
somebody writes a ten-line script and runs it. In the source project this rule cut both ways:
it confirmed reviewer-reported catastrophes the planner had missed, and it *demoted* three
reviewer findings that sounded terrifying but were provably harmless when scripted. Prose is
where errors hide; execution is where they die. This applies to your own claims too: any number
you publish in a spec, you first verify with a script, and you say so.

**L5. Frozen means frozen.**
The spec distinguishes LAW (frozen: core algorithms, data invariants, design tokens, golden
examples) from OPINION (changeable: layouts, copy, internal structure). Nobody — executor,
reviewer, or planner — edits frozen matter on their own judgment. Changing a law requires a
logged DECISIONS entry approved by OWNER. This is what makes parallel agents safe: they can be
creative everywhere except where creativity would be corruption.

**L6. Golden examples are the spec. Write the tests before the engine exists.**
For every core behavior, the spec contains worked examples with *exact* expected outputs —
computed by hand or script during planning, argued over during review, then frozen. They are
encoded as tests on day one, marked expected-to-fail until the implementation lands. From that
moment the spec is executable, disagreement is impossible, and any future refactor is judged by
an unchanging jury.

**L7. "Ready" is a checklist with evidence, never a sentence.**
The costliest failure in the source project was the planner declaring the plan "execution-ready"
while an unresolved question still sat in the spec. The binding rule that came out of it: a
readiness claim must be a per-item checklist where every item carries its evidence (a test run,
a CI link, a script output, a file:line), and no readiness claim is made before at least one
adversarial review pass. If you cannot produce the checklist, you are not ready and you say so.

**L8. Every deviation is written down or it didn't happen.**
DECISIONS.md is append-only. Every session appends an entry: what was done, why, files touched,
tests run, deviations from plan, what's next. Old entries are never edited — corrections are new
entries. Exceptions to any rule are legitimate *only* if logged with scope and approval (we ran
a sanctioned multi-task session exactly this way: the exception was written, bounded, and
expired). An unlogged shortcut is a lie to the next session.

**L9. Planning must close.**
Adversarial review generations follow a curve: the first finds catastrophes, the next finds
serious-but-bounded issues, the next finds nits. When a full generation produces **zero
blocking findings**, planning is CLOSED — declared in DECISIONS.md — and from then on reviews
attach only to real diffs and milestone gates, never to the whole corpus again. Without this
law, review becomes an infinite loop and a form of procrastination. Under build-week time
pressure: hard cap of two generations, then close.

**L10. One session, one role, one task.**
Default discipline: a session claims exactly one task, wearing exactly one hat. This keeps
context clean, makes the log legible, and makes verification meaningful. Bundling (one session
executing several tasks) is allowed only as a logged, OWNER-approved exception that preserves
per-task claiming, testing, and verification.

**L11. Scope is fenced on both sides.**
The plan states explicitly what will NOT be built (no speculative abstractions, no
infrastructure beyond the stated scale, no features beyond the fence) — this stops AI
gold-plating, which is the quiet killer of deadlines. Equally: nothing *inside* the fence is
cut silently. Cutting scope is a logged decision by OWNER, chosen from a pre-declared cut list
(Part V §5.4), never a panic improvised at 2 a.m.

**L12. The human is a component with an SLA.**
Anything only the human can do (accounts, credentials, hardware, judging registration, a
domain answer, the pitch recording) is a tracked task marked `[H]` with a deadline, listed in
the same DAG as code tasks. Human tasks gate whatever depends on them — surfacing that early is
the difference between "blocked at the deadline" and "handled on day one."

---

# PART II — THE FIVE FILES (the "brain")

The entire project state lives in five files plus the repo itself. Small is fine; missing is not.

### 2.1 `AGENTS.md` — the constitution
Contains: the roles table (who plays which role, this can change), the reading order for a cold
session, the session protocol (Part IV §4.1), the numbered project rules, the ambiguity
procedure, milestone gates, and **bootstrap prompts** — copy-paste blocks that start each role
cold (Part III §3.3). If any tool's convention wants a differently-named entry file (CLAUDE.md,
GEMINI.md, etc.), those files contain one line: "Read AGENTS.md and follow it."

### 2.2 `DECISIONS.md` — the append-only log
The project's memory of *why*. Entry template:

```
## [NNN] YYYY-MM-DD — ROLE (model) — TASK — Title
Status: DECISION | DONE | PASS | FAIL | BLOCKED
What:        (one paragraph, concrete)
Why:         (reasons + rejected alternatives — the alternatives matter most)
Files:       (paths touched)
Tests:       (commands run + results; "none" must be justified)
Deviations:  (anything not per plan; "none" if none)
Next/Needs:  (what unblocks or follows)
```

Numbered sequentially, newest at the bottom, never edited. When a reviewer and an author
disagree, both write entries; the machine-verification result (L4) decides which one the next
entry builds on.

### 2.3 `TASKS.md` — the DAG
Milestones (M0, M1, …) broken into tasks with: an id, a lane tag, a one-line goal, explicit
`Depends:` list, and an **acceptance criterion (AC)** that is *observable* — a test that passes,
a behavior demonstrable in the running product, a grep that returns empty. A dependency map at
the top is authoritative. Tasks get claim marks (`[C:ROLE]`), ready-for-verification marks
(`[R]`), and done marks (`[x]`) — a task is done only after independent verification, never on
the implementer's own word (L7).

**Walk the DAG before freezing it:** for every task, ask "does everything this needs exist by
the time it starts, produced by an *earlier* task?" Dependency inversions (a task consuming an
artifact a later task creates) are among the most common planning defects — we found and fixed
several, and each one would have deadlocked an executor mid-build.

### 2.4 `SPEC.md` — the truth
What the product does, precisely. Glossary (one name per concept — synonyms breed bugs),
entities and their invariants, state machines for anything with a lifecycle, the core algorithms
written as law with worked examples, and the **golden examples table** (L6): numbered G1…Gn,
each with exact inputs and the exact expected output, each machine-verified during planning.
Frozen sections are marked `FROZEN` loudly. Unresolved questions live in a numbered "Open
questions" section with a status each — an open question hidden in prose is a landmine; an open
question in the table is a tracked `[H]` task.

### 2.5 `DESIGN.md` + `design-reference.html` — the visual law
See Part VI. The reference HTML file is a real, self-contained, openable page showing every
component in the committed aesthetic — built and OWNER-approved **before any product UI is
written**. It is the visual equivalent of a golden test: "matches the reference" is an AC.

---

# PART III — THE ROLES

### 3.1 The five hats

| Role | Does | Never does |
|---|---|---|
| **PLANNER** | Writes and maintains the five files; integrates review findings; adjudicates disputes with scripts; guides the OWNER step-by-step on request | Declares readiness without an adversarial pass; edits its own plan's laws without logging |
| **EXEC** (one or more lanes, e.g. A=backend, B=frontend) | Claims one task; implements it with tests; marks `[R]`; logs an entry | Touches frozen matter; improvises on ambiguity (see §3.4); grades its own work as done |
| **REVIEWER** | Attacks plans and diffs adversarially (pre-mortem: "how does this fail / why does this lose?"); files findings with severity and a concrete failure scenario each | Implements anything, ever. A reviewer who starts writing code has left the role — stop the session |
| **VERIFIER** | Independently checks an `[R]` task against its AC: runs the tests, walks the product, tries to break it; writes PASS/FAIL with evidence | Fixes what it finds (it reports; the EXEC fixes); rubber-stamps without running anything |
| **OWNER** (human) | Approves law changes, merges verified work, answers domain questions, performs `[H]` tasks, casts models into roles, controls the cut list | Lets any AI skip the protocol because output "looks good" |

### 3.2 Casting models into roles
Assign by strengths, and re-cast freely as quotas and access change — roles belong to the
files, not to any model:

- **PLANNER**: the strongest reasoning model you have, spent at the highest-leverage moments
  (initial plan, integration of review findings, hardest disputes). Planning tokens are the
  best tokens you will ever spend.
- **REVIEWER**: ideally a *different vendor's* strong model than the planner's. Different
  model families have different blind spots; in the source project, distinct reviewers found
  disjoint defect classes in the same corpus. If you only have one model family, a fresh
  session with an explicitly adversarial bootstrap prompt still works (L3) — diversity helps,
  but fresh-context adversarial stance is the active ingredient.
- **EXEC**: the best *agentic coding* model per lane — the one that runs tests, iterates, and
  respects instructions. Split lanes (backend/frontend) only when tasks are truly parallel.
- **VERIFIER**: any competent model. Checklist discipline matters more than brilliance here.
  What matters is independence: never the same session (ideally not the same model) that
  implemented the task.
- **Solo-model mode** (only one AI available): all five hats still exist — as five *separate
  fresh sessions* with different bootstrap prompts. The discipline survives; only the
  blind-spot diversity is lost. Do not merge hats to save time; that recreates the exact
  failure mode (author grading author) this system exists to kill.

### 3.3 Bootstrap prompts (copy-paste, fill the {braces})

**PLANNER — first session:**
> Read PLAYBOOK.md, then BRIEF.md. You are PLANNER. Your output is files, not chat. Run the
> Hour-Zero sequence (PLAYBOOK Part V §5.2): interrogate me with numbered discovery questions
> until the domain is unambiguous, then generate AGENTS.md, TASKS.md, SPEC.md (with golden
> examples you have machine-verified — show the script), DESIGN.md + design-reference.html,
> and DECISIONS.md entry 001 recording every major choice WITH the alternatives you rejected
> and why. State what you will NOT build (L11). Do not declare the plan ready — it goes to
> adversarial review next, and it will be found wrong somewhere. End with the list of open
> questions only I can answer, marked [H].

**REVIEWER — plan attack:**
> Read PLAYBOOK.md, then every file in this repo. You are REVIEWER. You never implement. Your
> job is a pre-mortem: it is {date}, the project failed / lost — write the story of why, then
> hunt the corpus for the evidence. Attack: the idea itself ({competition: "why does this not
> win against a thousand rivals? what wins instead?"}), the core algorithms (recompute the
> golden examples yourself — show your script), the data invariants (what sequence of legal
> operations corrupts state or rewrites history?), the task DAG (find dependency inversions),
> and the scope fence (what is gold-plated? what is missing that the demo/judges will notice?).
> File findings as S0 (wrong results, data corruption, demo-killer, unwinnable), S1 (serious,
> bounded, workaround exists), S2 (nit). Every finding needs a concrete failure scenario —
> inputs, steps, wrong outcome. No finding without a scenario. Vague unease is not a finding.

**EXEC — task session:**
> Read AGENTS.md and follow its reading order. You are EXEC-{A}. Session protocol: git pull;
> pick the highest-priority unclaimed task whose dependencies are ALL merged; append your claim
> to TASKS.md and commit that claim to main immediately; branch task/{id}; implement WITH
> tests; run the full suite; mark [R]; append your DECISIONS entry (deviations included — an
> unlogged deviation is a lie); push. One task, then stop. If you hit ambiguity in frozen
> matter: stop, log the question, do not improvise. If you hit ambiguity in opinion-space:
> choose the most reversible option and log the choice.

**VERIFIER — task check:**
> Read AGENTS.md. You are VERIFIER for task {id} on branch {branch}. You never fix — you
> report. Check out the branch. Run every test yourself. Then verify each acceptance criterion
> directly against the running product/code, not against the implementer's notes. Actively try
> to break it: wrong inputs, wrong order, wrong role, boundary values from SPEC's golden
> examples. Write a DECISIONS entry: PASS with evidence per AC, or FAIL with reproduction
> steps. Rubber-stamping is the one way you can fail at this role.

### 3.4 The ambiguity procedure (for every role)
When the plan is silent or contradictory:
1. Is it frozen matter (law, money, data invariants, tokens)? → **STOP.** Log the question in
   DECISIONS.md, mark the task blocked, move to another task or end the session.
2. Is it opinion-space? → choose the **most reversible** option, log the choice and the
   alternative, proceed.
3. Never resolve ambiguity by inventing a requirement. The log entry costs one minute; the
   invented requirement costs a rewrite.

---

# PART IV — THE PROTOCOLS

### 4.1 The session protocol (execution phase)
```
pull → claim (commit the claim to main) → branch → implement + tests → [R] →
   fresh-session VERIFY → OWNER merges → next
```
- The claim commit is the mutex: two agents can never silently work the same task.
- **Light mode** (solo builder, extreme time pressure): work on main, commit every green state
  (≤20 min apart), tag milestones. Keep claims-in-TASKS.md and DECISIONS entries even in light
  mode — the log is the part you cannot skip. Switch to full branch mode the moment two
  sessions run in parallel.
- **The queue rule:** verification must keep pace with implementation. Two tasks sitting in
  `[R]` unverified while a third is being built is the maximum allowed backlog; at that point
  the next session is a VERIFIER session, not an EXEC session. Unverified work is inventory,
  not progress.

### 4.2 The adversarial loop (planning phase)
```
PLANNER writes → REVIEWER attacks (fresh session) → PLANNER machine-verifies every finding
→ integrates what survives → logs a DECISIONS entry per generation → repeat
→ CLOSE when a generation yields zero blocking findings (hard cap under time pressure: 2)
```
Non-negotiables inside the loop:
- The planner **never argues with a finding in prose**. Script it. If the script confirms it,
  integrate and credit the reviewer in the log. If the script refutes it, demote it *with the
  script output in the log*. Both outcomes happened repeatedly in the source project; both
  made the plan stronger.
- The reviewer gets explicit permission to be brutal, and severity inflation is checked the
  same way severity blindness is: by execution (L4).
- Track the trend across generations (S0 count per pass). A shrinking blast radius is the
  objective evidence that lets you close planning without self-deception (L9).
- After CLOSE: no more full-corpus audits, ever. Reviews attach to diffs and milestone gates.
  Anyone proposing "one more full review" is asked for the specific new risk that motivates it.

### 4.3 The readiness checklist (L7 format)
Any "X is ready/done/verified" claim ships as:
```
READY: {what}
- [x] {criterion} — evidence: {test name + result | CI run id | script output | file:line}
- [x] ...
NOT covered: {explicit list of what this claim does NOT include}
Reviewed adversarially: {DECISIONS entry number of the review}
```
No checklist → the claim is invalid and the reader should treat it as "not ready."

### 4.4 Severity grammar
- **S0** — wrong results, corrupted/lost data, rewritten history, security hole, demo-killer,
  or (competition mode) "we lose because of this." Blocks everything until resolved or
  formally demoted by script.
- **S1** — real defect, bounded blast radius, workaround exists. Scheduled, not ignored.
- **S2** — nit, polish, wording. Batched into cleanup slots; never allowed to block a merge
  and never allowed to be silently dropped either — batched fixes get one log entry.

### 4.5 Handoffs and stuck-rotation
Any session ending mid-anything writes a handoff DECISIONS entry: exact state, what was tried,
what failed, next action, open traps. Debugging stuck >30 minutes without a new fact → stop,
write the handoff, open a **fresh session** (same or different model) that reads the handoff
cold (L3). In the source project, fresh eyes out-debugged long context every single time.

---

# PART V — BUILD-WEEK MODE (time-compressed adaptation)

The physics don't change under time pressure; only the clock does. What follows tunes the
system for a competition measured in days against thousands of rivals.

### 5.1 What compresses and what doesn't

| Full mode | Build-week mode |
|---|---|
| Five documents, exhaustive | Same five files, each as short as truth allows (SPEC may be 2 pages) |
| Review generations until zero-S0 | Hard cap: 2 generations, then CLOSE |
| Milestones over weeks | Milestones over half-days |
| Branch-per-task always | Light mode allowed until two lanes run in parallel (§4.1) |
| Verification per task | Verification per task — **this one does not compress**; a broken demo is a lost competition |
| DECISIONS entries per session | Same, shorter. The log never compresses to zero |

### 5.2 The Hour-Zero sequence
```
H+0     OWNER writes BRIEF.md: the idea, the audience, the RUBRIC VERBATIM, constraints,
        deadline (absolute datetime), what "winning" concretely means.
H+0.5   PLANNER session: discovery interrogation → SPEC v1 + TASKS v1 + golden examples
        (script-verified) + DESIGN point-of-view + the NOT-building list + the cut list.
H+2     REVIEWER session: attacks the PLAN and the IDEA. The idea attack is mandatory in
        competition mode: "A thousand teams entered. Why does this one not place? What would
        the winning entry look like instead?" — it is far cheaper to upgrade the idea at H+2
        than at the deadline.
H+3     PLANNER integrates (scripts, not debate), freezes laws, declares PLANNING CLOSED
        in DECISIONS.md.
H+4     EXEC begins M0: the walking skeleton.
End D1  The skeleton is DEPLOYED to the real target (see §5.6) and the demo path runs
        end-to-end, ugly but real.
```

### 5.3 The demo-driven DAG
Judges experience a demo, not a codebase. Structure milestones around the demo path:

- **M0 — Walking skeleton.** Every layer touched once (UI → logic → storage → deploy), one
  trivial end-to-end action works on the deployed target.
- **M1 — Golden path.** The exact sequence the demo will show, fully working, seeded with
  good demo data. From M1 onward the product is *always demoable* — every merge keeps the
  golden path green (that is an AC on every task).
- **M2 — The wow.** See §5.5.
- **M3 — Depth & edge honesty.** The two or three questions a judge will poke at ("what if I
  enter garbage? what if two users collide?") handled visibly and gracefully.
- **M4 — Polish & pitch.** Design pass to the reference standard, microcopy, empty states,
  the recorded fallback video, the live-pitch rehearsal.

Write `DEMO.md` at M1: the demo script, step by step, with the exact data shown. It is frozen
matter — every subsequent task's hidden AC is "DEMO.md still runs."

### 5.4 The cut list (pre-declared triage)
At planning time, PLANNER + OWNER rank features into: **CORE** (lose without it), **STRONG**
(clearly helps placing), **LUXURY** (cut first). The list lives in TASKS.md. When behind
schedule, OWNER cuts from the top of LUXURY down, one logged decision each, demo untouched.
Cutting was decided at hour 3 with a clear head — deadline panic just executes the plan.

### 5.5 The wow budget
Extraordinary is engineered, not hoped for. Plan **one or two moments** — no more — designed to
make a judge *feel* something in the first 60 seconds (the live thing happening in real time;
the number that updates impossibly fast; the detail nobody else bothered to make beautiful; the
interaction that feels physical). Each wow is a first-class task with an AC, built at M2 —
after the golden path (a wow on a broken demo is worthless), before polish (a wow discovered
at polish time ships half-born). The REVIEWER's idea-attack (§5.2) should explicitly evaluate:
"is the planned wow actually wow, or does every third team have it?"

### 5.6 Deploy on day one
Whatever the judges will touch (URL, device, binary) exists from D1 and every demo rehearsal
runs on *that*, never on localhost. "Works on my machine, deploy at the end" is how competitions
are lost with working code. Deployment friction discovered on D1 is a task; discovered on the
last day it is a eulogy.

### 5.7 Rubric-as-ACs
Every criterion on the judging rubric is translated into acceptance criteria and at least one
TASKS.md line. If the rubric says "originality / technical depth / usefulness / presentation,"
then each has a concrete, checkable expression in the plan. Teams lose points on criteria they
simply forgot were being scored.

### 5.8 The pitch lane
Marked `[H]`, scheduled, not improvised: the story (problem → the moment of wow → how it works
→ why it matters) written by D2; a fallback video recorded the moment the golden path is green
(rehearse once, record once — insurance against live-demo gods); the live pitch rehearsed
against the clock at M4. An AI plays REVIEWER for the pitch too: "you are a tired judge seeing
entry #847 — where did you stop caring?"

### 5.9 Timeboxes (competition constants)
- Stuck debugging: **30 min** without a new fact → handoff + fresh session (§4.5).
- Factual AI-vs-AI dispute: **10 min** of prose max → script it (L4).
- Any single task: longer than **half a day** → it was two tasks; split it in TASKS.md.
- Committing: every green state, **≤20 min** apart in light mode.
- The last **10%** of the clock belongs to M4 (polish+pitch) and is defended like frozen law.

---

# PART VI — DESIGN EXCELLENCE (the anti-slop doctrine)

Design is a competition weapon: most AI-built entries look interchangeably like the same
purple-gradient SaaS template, so a product with an actual point of view reads as human care
and wins attention before a single feature is judged.

### 6.1 Commit to a point of view
Pick ONE specific aesthetic identity for THIS product — derived from its domain, stated in one
sentence at the top of DESIGN.md (the source project's was "official paperwork as a precision
instrument" — find the equivalent for yours; a finance tool, a music toy, and a field-ops app
should not look like siblings). Every visual decision is then judged against that sentence.
One reference direction, not a mood-board mashup.

### 6.2 Tokens are law, machine-enforced
DESIGN.md §2 defines the complete token set: surfaces, ink hierarchy, rule lines, semantic
colors (+ their soft backgrounds), the type stack (self-hosted; UI face + mono for codes and
numbers), font sizes, spacing scale, radii, the one shadow. Frozen. Then **enforce by test,
not by promise**: a test greps all non-token CSS for raw hex/rgb/hsl, non-var() font-family,
border-radius, and box-shadow — and fails the build on any hit. This single test kept an entire
multi-agent frontend visually coherent with zero design-review meetings.

### 6.3 The forbidden list (write it into DESIGN.md verbatim)
No purple-to-blue gradient heroes. No glassmorphism/frosted cards. No emoji as UI iconography.
No three-blob abstract illustration. No 24px-radius bubbles on data software. No skeuomorphic
AI sparkle ✨ buttons. No default-template shadcn/Bootstrap look left unstyled. No fake
testimonials/logos. No dark-mode-only edginess where the domain wants paper. No animation
without a job (feedback, orientation, or one deliberate wow). Anything on this list appearing
in a diff is an auto-FAIL at verification.

### 6.4 The details that read as human
Typography: tabular numerals for any column of numbers; mono for identifiers/codes; real
locale formatting for money and dates (decide the locale on day one and freeze it). Alignment:
numbers right, text left, one baseline grid. Every table scrolls inside its own container.
Empty states designed, not blank. Error and success states in the semantic tokens with honest
microcopy in a consistent voice. Focus states visible; keyboard path works; contrast passes.
Print/PDF styled if the domain ever prints. These cost minutes each and are where "extraordinary"
quietly lives.

### 6.5 The reference file is the visual golden test
`design-reference.html` — one self-contained page (no CDN, no build) showing every component in
the committed aesthetic with realistic data — is built and OWNER-approved **before any product
UI exists**. UI tasks then carry the AC "visually matches the reference," and the VERIFIER
compares against it. Disputes about taste collapse into "open both, look."

---

# PART VII — THE FAILURE CATALOG

Fourteen failure modes we either hit or caught at the door. Each: symptom → countermeasure.

**F1. The premature "ready."** Author declares done; a contradiction still sits in the spec.
→ L7 checklist-with-evidence; no readiness before adversarial review. *This one caused the
worst trust damage of the entire source project. Treat it as radioactive.*

**F2. Severity theater.** A reviewer finding sounds catastrophic; prose debate ensues.
→ L4: script the scenario. We demoted three "critical" findings and confirmed several real
ones this way — the script was right every time and the prose was not, in both directions.

**F3. The silent exclusion.** A selection predicate/filter quietly excludes an entire category
of records — everything works, one whole class of outputs just never appears; nobody notices
until reconciliation. → Enumerate categories in the spec; one golden example *per category*;
a test asserting the category list is exhaustively handled.

**F4. History rewritten through a live reference.** Storing a pointer to a mutable row where
the *moment's* values matter (issued documents, computed results, legal identities) — editing
the row silently rewrites the past. → Snapshot at the moment of significance; make the
snapshot immutable; test that mutating the source does not change the artifact.

**F5. Boundary arithmetic drift.** Date/rounding/inclusive-exclusive rules re-derived slightly
differently at each call site. → The arithmetic is written ONCE as law with worked examples
(L6), one function, golden-tested; call sites forbidden from re-deriving it.

**F6. DAG inversion.** Task 4 consumes an artifact task 7 produces; an executor deadlocks
mid-milestone. → Planner walks every task asking "is each input produced strictly earlier?";
move schemas/contracts to their first consumer. We repaired several of these — reviewers catch
them well.

**F7. The infinite audit.** Each review begets a review; planning never ends; it feels like
rigor and is actually fear. → L9: trend evidence, then CLOSE, then diffs-only. Cap of 2 in
build-week mode.

**F8. Context rot.** A long chat compacts/degrades; the agent confidently "remembers" things
that were never true. → L1 repo-as-memory; L10 short sessions; handoff entries (§4.5); cold
sessions re-derive from files, never from summaries of summaries.

**F9. Improvised law.** An executor hits ambiguity in frozen matter and "helpfully" picks an
interpretation. → §3.4: stop and log. The one-minute question is always cheaper.

**F10. Verification starvation.** Implementation sprints ahead; five tasks pile up unverified;
a defect in the first silently poisons the next four. → §4.1 queue rule: max 2 in `[R]`, then
the next session verifies.

**F11. Leakage.** Real personal data, credentials, or private references committed to the repo
(and thus to git history forever). → Fixtures are fictional-but-consistent; a sweep for real
names/ids/secrets runs BEFORE the first commit and before any push; originals live outside the
repo entirely.

**F12. Lost work.** Files sitting untracked in a worktree while everyone believes the task is
"done." → Commit every green state; a task without its commit pushed does not exist; `git
status` clean is part of session-end.

**F13. Polite consensus.** Two AIs converge on the same wrong answer because agreement is
cheaper than verification — the multi-agent failure mode nobody warns about. → Adversarial
stance is *assigned* (REVIEWER's bootstrap explicitly rewards found defects), and consensus
without a script proves nothing (L4).

**F14. The untracked human.** Everything code-side is green; the whole thing is blocked on a
credential/answer/account only the human can produce, discovered at the deadline. → L12: `[H]`
tasks in the DAG with dates, reviewed at every milestone gate.

---

# PART VIII — THE OPERATOR'S MANUAL (for the human)

You are not the typist between AIs. You are the OWNER: caster, gatekeeper, tiebreaker, and the
only component with skin in the game. Your jobs:

**1. Cast deliberately, re-cast freely.** Roles live in the files; models are interchangeable
actors (§3.2). Spend your strongest/scarcest model at leverage points: the founding plan, the
adversarial integrations, the hardest bug, the final pre-submission review. Bulk execution goes
to whatever is fast and available. When quota dies mid-anything: handoff entry (§4.5), then any
other model resumes from the files. You proved this pattern works — the system survived its
own planner being substituted.

**2. Guard the gates.** You merge; nothing merges itself. You approve law changes and scope
cuts. You watch each role's *first* session actually perform the protocol (pull → claim →
branch) before trusting it unattended. When a reviewer starts implementing or a verifier starts
fixing, you stop the session — role bleed is how the checks silently dissolve.

**3. Keep the log honest.** Read every DECISIONS entry (they're short). The two lies to hunt:
readiness without a checklist (F1) and deviations that weren't logged (L8). The first time you
catch one, make the correction loudly and in writing — precedent is everything; the standard
you accept once is the standard you'll get.

**4. Never let anyone grade their own homework — including the planner.** The plan goes to a
reviewer. The code goes to a verifier. The pitch goes to a cold-reader. Yes, even when the
output looks brilliant. *Especially* then.

**5. When overwhelmed, use the planner as a guide.** Say exactly: "guide me through everything
I need to do, in order, thoroughly." Sequencing-on-demand is a feature of this system, not an
admission of failure — the files hold the state precisely so that nobody (including you) has to
hold it in their head.

**6. Give reviewers permission and targets.** A reviewer told "check my work" returns
compliments. A reviewer told "this plan loses / this code corrupts data — find where, with a
concrete scenario per finding, severities S0–S2" returns value. You get the adversarial quality
you explicitly license.

**7. Answer discovery questions like they're load-bearing — they are.** Vague human answers
become confident wrong specs. "I don't know yet" is a fine answer; it becomes a tracked open
question (§2.4) instead of an invented fact. Bring real reference material (documents, examples,
rubrics) early; every real artifact you feed the planner kills a dozen assumptions.

**8. Protect the closing.** When planning closes (L9), defend it against everyone — including
future-you feeling anxious, including a reviewer proposing "one more full pass." After close,
new confidence comes from code passing tests, demos running on the deployed target, and gates —
not from another audit. And defend the M4 slice of the clock (§5.9) the same way: a working
product pitched badly loses to a slightly-worse product pitched well.

**9. Know what actually wins.** This system is a loss-prevention machine: it stops self-inflicted
wounds — the rewrites, the phantom bugs, the deadline panics, the demo that dies on stage — and
it compounds the intelligence of every model you point at the problem. But against a thousand
rivals, not-losing is the entry fee, not the prize. The winning ingredients are: an idea with a
real edge (pressure-test it at H+2 — §5.2, the cheapest upgrade you will ever buy), one or two
engineered moments of wow (§5.5), design with a genuine point of view (Part VI), and a demo
that makes a stranger feel something in sixty seconds. The playbook clears the path. You still
have to bring the thing worth building.

---

*End of playbook. Version 1.0. If a project outgrows this file, the project's own AGENTS.md
supersedes it — this document is the seed, not the cage.*
