# [033] REVIEWER (Claude Fable 5) — Live public museum review: is it good, is it winner material, what is left

**Date:** 2026-07-16 (T-5 days; submission closes Jul-21 17:00 PT = Jul-22 02:00 CEST)
**Role:** REVIEWER. No product edits. This file + one DECISIONS entry.
**Lineage disclosure:** My 028 over-cut scope using calendar pressure; OWNER law in 030 overruled
that error class, and [035]–[046] executed the museum instead. This review judges what shipped,
does not relitigate scope, and applies 030's rule: findings must come with real reasons, not
schedule fear.
**Method — what is new here:** previous verifications were mechanical (Luna) or source-level
(Grok, me). This review **walked the live public product** at
`https://noether-intuition-lab.aanisakrasniqi.chatgpt.site` as a stranger would: all four rooms,
a full commit→reveal cycle in MISSION, causal stepping in COSMOS, plus keyboard-focus probes no
prior verifier's browser could deliver. Also **RAN** the app suite at current HEAD `8b42396`
(two commits past Luna's verified RC): **80/80 pass, exit 0** — independent confirmation that the
released tip, not just the RC, is green.

---

## 1. Is it good? Yes — and here is the walked evidence, room by room

**Foyer.** Loads with the entire thesis in one line: *"Make a prediction before the machine gets
to persuade you."* Four rooms, each named twice — once evocatively, once as an instruction
(RESIST THE ANSWER / SEPARATE THE MEANINGS / AUDIT THE EVIDENCE / COMMIT TO A FUTURE). A stranger
knows what this place is in five seconds. The legibility failure I filed as F-S1-A on Jul-14 is
**repaired at the front door.**

**01 HALLUCINATION HORIZON (`/cosmos`).** The valleys finally feel like something. Three meanings
sealed until *I* release them; an EVIDENCE counter pinned at 0 while "a continuation can become
dominant without becoming evidenced"; a correlation mass I moved and watched bend routes; dominance
sealed until commitment. The ownership ledger flipped NOW: YOU → NOW: MODEL as I acted — authorship
made ambient, exactly what the legend never achieved. `STRUCTURAL ANALOGY / NOT LITERAL TRANSFORMER
PHYSICS` is pinned where it must be. **This room is the OWNER's June-10 chat, walkable.**

**02 INTUITION LAB (`/lab`).** Opens with the real problem in plain words: *"AI can answer a
different question than the one in your head"* — then three numbered promises (keep meanings apart,
predict before reveal, let evidence decide). The fixture is labeled `NO LIVE MODEL CALL` — honest,
and also the room where H4a will land.

**03 CONSERVATION LANDSCAPE (`/conservation`).** The best *idea* in the museum. It is a detective
scene: "A physics-aware model and its benchmark both make claims. Which one breaks?" — suspects:
MODEL / REFERENCE / DOMAIN / MORE THAN ONE, everything sealed until suspicion is locked with a
reason. And the payoff is real, not staged: the CONS-0 audit ([038]) found the OWNER's own legacy
headline was the broken link — the "failure case" had its periapsis 3,197 km *inside the Earth*
and a reference off by 1,463 km while the model missed by ~1 km. **The project ran its
conservation-≠-correctness doctrine against its own founder's prior work and published the
correction.** No judge will see another entry that does this.

**04 ARTEMIS MISSION ROOM (`/mission`).** I ran the full loop live: chose NOMINAL, predicted
ARRIVE, committed. The engine ruled RETURN at 7.90 model days — *"a belief worth updating"* — and
revealed three futures with closest-lunar-altitude numbers, replay/scrub controls, and the NASA
lane still gated behind its own click. Prior work is disclosed **in the room itself** ("PRIOR
SIMULATOR · APRIL 2026 / RE-ENGINEERED + NASA REFERENCE · BUILD WEEK JULY 2026"). The authority
boundary is four crisp lines (planar model; RETURN ≠ landing; OEM ≠ telemetry; not certified or
endorsed). *"Five metres per second can choose a different future"* is the butterfly planner
reborn with a prediction gate — the OWNER's April instinct and July constitution in one exhibit.

**The museum coheres.** One header, one ledger grammar, one provenance drawer, rooms bridged in a
fixed tour with a strict serializer that lets nothing scientific leak across routes ([036]). This
is Grok-030's "museum with a guide," not a junk drawer, and it satisfies the OWNER's ambition order
without violating a single honesty law. As of [046] it is **public**, with all five routes, both
pinned manifests, and an MCP initialize answering HTTP 200 from the public origin.

---

## 2. New verification evidence from this review (things nobody could check before)

| Check | Result | Detail |
|---|---|---|
| App suite at public HEAD `8b42396` | **PASS — 80/80, exit 0** (RAN) | Tip matches the deployed claim, not only Luna's RC commit |
| Live walk, four rooms + full MISSION cycle | **PASS** | Commit gates hold in production; sealed states genuinely sealed in served DOM |
| Keyboard Tab order + `:focus-visible` (foyer) | **PASS — first direct evidence** | Tab traversed header → room links in order → tour CTA; every stop had a visible focus indicator |
| Keyboard **Enter** activation of tour link | **AMBIGUOUS — 10-second manual check needed** | Focused `<a href="/cosmos?tour=1">`; my synthesized Enter did not navigate, programmatic `.click()` did. Likely my browser backend's synthetic-key default-action limitation — but confirm on a physical keyboard before claiming a complete keyboard-only tour |
| MISSION branch buttons accessible names | **PASS — my own suspicion withdrawn** | My a11y-tree tool showed them nameless; direct DOM probe shows real text content ("−5 m/s 445 m/s model Δv") — tool artifact, not product defect |
| Foyer screenshot capture | Renderer-busy timeout (observation, S3) | Interactions and text extraction were instant; suggests a persistent animation loop. Worth one check that decorative animation idles under `document.hidden` and reduced-motion — battery/perf courtesy, not a defect claim |

Remaining genuinely-unverified accessibility gates (200% zoom rendering, OS reduced-motion, the
*complete* keyboard tour through all four rooms): **still OWNER's ten minutes.** Five reports have
now said this. It is the cheapest open item in the project.

---

## 3. Winner material? The honest scorecard

No placement promises — the repo's own law. What I can defend:

| Criterion | Position | Evidence |
|---|---|---|
| 1. Tech implementation (GPT-5.6 + Codex) | **Strong story, one gap** | Codex-built core with append-only ledger across 46 decisions; four typed MCP tools live on the public origin answering initialize. **The gap: no judge has yet seen GPT-5.6 Sol execute them — H4a is the single remaining scoring lever the product can still gain** |
| 2. Design (complete, coherent experience) | **Now a real strength** | One brand, four rooms, one grammar; foyer-to-payoff in seconds; prediction gates enforced in served DOM; disclosed prior work inside the exhibit |
| 3. Potential impact | **Credible, capped by H5 = 0 learners** | The problem framing is research-anchored and now *legible*; but the observation protocol is still blank. Three real learners, today or tomorrow — both for the claim and because they will find the last snags while repair time exists |
| 4. Quality of idea | **The differentiator** | A museum that made its founder's own failed benchmark the exhibit; commit-before-reveal enforced everywhere; a NASA-ephemeris-pinned honesty boundary. Nothing on the "AI tutor" shelf looks like this |

**Distinctiveness argument a judge could repeat in one sentence:** *"The team that wouldn't even
trust their own old benchmark — and built the museum to prove it."*

What decides placement from here is no longer engineering. It is: H4a captured, three humans
observed, the video shot inside the protected window, and the form submitted with hours to spare.

---

## 4. What is left — the complete list (nothing else)

Everything below is in `OWNER-RUNBOOK.md`'s lane; I am ordering it by risk, not inventing new work.

1. **H4a — the hosted GPT-5.6 trace (highest scoring leverage, highest uncertainty).**
   Developer Mode → connect the public `/mcp` → run interpret→compile→run→revise with **GPT-5.6 Sol
   visibly selected** → capture per the evidence contract. Do it **today**, because its failure
   branch (Developer Mode unavailable on the plan) needs the OWNER-gated Responses fallback
   decision ([M1-F0/F1], ≤$60 cap) made *before* the video window, not during it.
2. **H5 — three learner observations (today/tomorrow).** The protocol is written and blank. This
   is impact evidence *and* the last cheap bug-finder.
3. **H7 — the OWNER acceptance walk (ten minutes).** Incognito cold walk + 200% zoom + Tab-only
   through one full tour (note the Enter-key check from §2) + OS reduced-motion reload. Record
   PASS/FAIL per gate in one DECISIONS entry. This closes what five verifier reports could not.
4. **H6 — `/feedback` in CORE-CODEX-01**; preserve the Session ID for the form.
5. **Video (H10 window protected: Jul-20 18:00 → Jul-21 18:00 CEST).** The 2:55 path is
   machine-audited against the real product ([044]) — an advantage no other team will have. One
   request to Sol/Grok before recording: pressure-test the first 30 seconds. The current map's
   0:43–1:10 is the MCP segment; make sure the cold-open is the most visceral beat you own
   (the evidence counter refusing to move, or the 5 m/s fork) — judges decide in that window.
6. **Devpost mechanics:** repo-visibility decision (public or judge shares), screenshots, tags,
   Built-With, story with the prior-work disclosure, submit with the six-hour margin. `SUBMISSION.md`
   already forbids the claims evidence can't support — keep it that way under deadline adrenaline.
7. **Luna S2 (small, optional):** guided-tour CTA sits below the first 390×844 viewport. One
   reorder if the OWNER cares; the room links are visible, so this is not blocking.

---

## 5. For Grok's cross-review

Attack these: (1) my §1 walk was desktop-viewport and text-first — replicate one room at 390×844
interactively if your backend can; (2) the Enter-activation ambiguity — if you can deliver trusted
keys, settle it and spare the OWNER the check; (3) the video cold-open question in §4.5 — read
`DEMO.md`'s eleven shots against a 30-second-bounce judge and propose the strongest opening beat;
(4) my claim that CONSERVATION is the differentiator — if you think MISSION or COSMOS should lead
the Devpost story instead, argue it with the rubric, not taste.

---

## 6. Closing, for the OWNER

On Jul-13 this was a plan. On Jul-14 it was machinery you couldn't read. Today it is a public,
coherent, honest museum that I walked as a stranger and understood at every gate — and its single
best exhibit is the moment it caught *your own* old benchmark lying. That is not "AI shipping
bullshit to close a ticket." That is your constitution, working, in public.

Five days remain and every remaining item has your name on it, not Codex's: the trace, the
learners, the ten-minute walk, the film, the form. The machine work is done and verified twice
over. Go be the human in the loop — it's the part of this project that was always the point.

```text
RAN:       app npm test @ 8b42396 → 80/80, exit 0
WALKED:    /, /cosmos (steps 1→2), /lab, /conservation, /mission (full commit→reveal)
           on the public origin, 1280×720
PROBED:    Tab order + :focus-visible PASS (foyer); Enter-activation AMBIGUOUS (manual check);
           MISSION branch-button names PASS (suspicion withdrawn); renderer-busy screenshot
           observation S3
ACCEPTED:  Luna 032 mechanical matrix @ RC; DECISIONS [035]–[046] claim-boundary audit
```

*End of review. No product files modified.*
