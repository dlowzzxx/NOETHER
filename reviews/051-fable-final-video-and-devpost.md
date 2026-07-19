# [051] THE FILM + THE SUBMISSION — historical script and Devpost package

> **SPOKEN COPY RETIRED:** `reviews/052-core-codex-final-film.md` supersedes every narration beat in
> this file. Keep the recorder workflow and Devpost checklist; do not record the claims below.

**Date:** 2026-07-19 (T-2). This file is the single object the owner asked for: the final
video (words + actions, beat by beat), the recorder tool, and every Devpost field drafted.
Supersedes [049] (script) where they differ. Claim locks from SUBMISSION.md bind everything.

---

# PART 1 — THE FINAL SCRIPT (9 beats, ~367 words, lands ≈2:51)

Speak at your natural pace (~145 wpm). One beat = one take. If a beat runs 4+ seconds over
twice, cut its LAST sentence, never your pace.

### BEAT 1 · 0:00–0:18 · COLD OPEN
**DO:** On camera. Suit. The ring light is behind you, glowing, from frame one — do NOT
mention it. Look at the lens.
**SAY:**
> String theory. Neural networks.
> You're probably wondering how these intersect.
> *(hold two seconds)*
> Honestly? They don't. Not the way the internet sells it.
> But they share one enemy: **compression.**

### BEAT 2 · 0:18–0:42 · THE KEYHOLE — YOURS (owner's line №1, polished)
**DO:** Cut to screen: Bottleneck cinema (scenes 1→3), full screen.
**SAY:**
> Last week I typed a message to an AI and wrote this mid-sentence:
> "A keyboard is nothing. I just thought of a hundred ideas writing this —
> and they all vanished."
> Hallucination is not a bug. It's geometry:
> force a massive, multi-dimensional thought through a one-dimensional keyhole —
> information must break.
> Mine breaks. So does the machine's.

### BEAT 3 · 0:42–1:04 · PROVENANCE + NAME
**DO:** Screen: course map / foyer. (Optional: 1s flash of the real chat file, physics line
only — nothing personal visible.)
**SAY:**
> I'm Erin, from Kosovo. A month before this hackathon existed, at two in the morning,
> I asked an AI why it hallucinates — whether it breaks the laws of physics.
> And in May I trapped one into apologizing for the truth, just by pressuring it.
> You can gaslight a language model. You can't gaslight an orbit.
> That's NOETHER: the AI proposes. Physics referees.

### BEAT 4 · 1:04–1:28 · JUNE
**DO:** Screen: CASE FILE №1, the numbers readable. Come back on camera for the last two
sentences if you can hold the lens.
**SAY:**
> This isn't theoretical for me. In June, my AI orbit result went viral.
> Then I audited it. The trusted reference was off by fourteen hundred kilometers —
> its orbit dipped three thousand kilometers **inside the Earth.**
> My own headline was lying. Nothing caught it except measurement.
> That audit is Case File Number One.

### BEAT 5 · 1:28–1:45 · PLAY
**DO:** Screen: cannonball — fire slow, fire fast, orbit (8s). Then Artemis — the 5 m/s
three-futures moment (7s).
**SAY:**
> Fire the cannonball faster — does gravity pull harder? No.
> It's still falling. It just keeps missing.
> Nudge a Moon mission by five meters per second — three futures, same law.
> The world grades you. Not the AI.

### BEAT 6 · 1:45–2:10 · THE RING
**DO:** Back on camera. Turn slightly, acknowledge the light for the first time. Then step
OUT of frame; hold on the glowing ring 1s; MATCH CUT to the renderer's photon ring
(/gravity/light APPROACH, then the dive).
**SAY (on camera):**
> By the way — you're probably wondering why this light is behind me.
> If you've watched Interstellar… you already know.
**SAY (VO over the renderer — owner's line №2, polished, lands as the film's thesis):**
> Theirs took a render farm.
> This one runs live in your browser — a non-spinning black hole
> where every pixel is a computed light path.
> A model choosing its next word… light grazing an event horizon…
> it's the same picture: high-dimensional geometry,
> squeezed through a bottleneck so humans can look at it.

*(Timing: BEATs 2+6 grew by ~20 words. Pay for it: cut BEAT 3's "at two in the morning,"
and BEAT 4's "This isn't theoretical for me." Total lands ≈2:56 — inside the AC, but
stopwatch BEATs 2/6 twice; if either runs +4s, cut its last sentence.)*

### BEAT 7 · 2:10–2:24 · THE GEMINI LINE
**DO:** Screen: STAY branch — the dive ends, the causal diagram rises, the escape ray dies
on r=0.
**SAY:**
> Months ago an AI told me the singularity isn't a place —
> it's a moment in your future.
> Here, that sentence is drawn — on a real causal diagram — and labeled.

### BEAT 8 · 2:24–2:40 · THE BUILD
**DO:** Screen: 2s repo, 2s test run (207/207), 2s DECISIONS scroll, then course map.
**SAY:**
> I built this in one week — Codex running GPT-5.6 as my implementer.
> I owned the physics, the boundaries, and the claims we refused to make.
> Two hundred seven tests. Every visual computed.

*CONDITIONAL (+12s, only if you record a genuine hosted trace during the exemplar task —
model picker visible): ChatGPT screen, one map_question call →* "And inside ChatGPT the same
constitution runs live: GPT-5.6 maps your question into competing meanings — then stops.
Code owns the verdict." *If this goes in, drop BEAT 2's last line and BEAT 5's first two
words of pause. Never fake the trace.*

### BEAT 9 · 2:40–2:53 · CLOSE
**DO:** Screen: course map. Then 3 seconds of SILENT end card:
`NOETHER — The Curiosity Engine · noether-intuition-lab.aanisakrasniqi.chatgpt.site ·
Education · OpenAI Build Week`
**SAY:**
> NOETHER doesn't tell you what to believe.
> It trains one reflex: **predict, then measure.**
> Compression will keep breaking information.
> Learn to catch the break.

### Never said, anywhere in the film
"Harder to fool" / learning gains · ours "is" Interstellar/Gargantua/Kerr (reference their
film; call ours non-spinning) · string theory explains transformers · a live trace that
wasn't recorded · music you don't own.

---

# PART 2 — HOW TO RECORD (the workflow + the tool)

**Order of operations: footage FIRST, voice SECOND, assemble THIRD.**

1. **Publish first.** Footage must be the real product. Repo main (`ffa41ff`) has every fix;
   give Sol: *"Publish current main to Sites. Everything is committed and 207/207 green."*
   Record from the PUBLIC URL once live (dev URL only as fallback).
2. **Screen footage — automated (built tonight, WORKS):**
   `C:\Users\erina\AppData\Local\Temp\claude\C--dev-BuildWeek\1d49c5b7-34a1-4918-bfca-69bee63f265e\scratchpad\recorder`
   `node record.mjs <url> <seconds> <name> [--headful]` → produces `<name>.webm` + `<name>.mp4`
   (1920×1080). **Use `--headful` for every moving clip** (a Chrome window opens; don't touch
   it while it records) — headless screencast tabs report hidden, and the app's
   visibility-safe clocks correctly pause, freezing chapter progress. Headless is fine for
   stills and framing checks. One clip per beat.
   Interactions (firing the cannonball, choosing STAY) — record those headful and drive the
   mouse yourself, or ask me and I'll script the clicks per beat.
3. **Face beats (1, 4-end, 6):** phone camera, suit, ring light behind you, lens at eye level,
   window light on your face. Say each beat until it bores you — then it's ready.
4. **Voice:** quiet room, phone mic close. Record each beat's VO separately. (Devpost allows
   AI narration, but your voice IS the story here — June and the trap only land in first
   person.)
5. **Assemble:** any editor (CapCut/DaVinci free). Cut loading and typing. No music, or
   CC0 only. Captions on (rules require audio/captions). Export ≤2:57, upload PUBLIC on
   YouTube, title: "NOETHER — The Curiosity Engine | OpenAI Build Week 2026".
6. **Verify:** watch it once on your phone, logged out. Hook lands by 0:12? URL readable?
   Codex + GPT-5.6 both said aloud? Under 3:00?

---

# PART 3 — DEVPOST, FIELD BY FIELD

### Elevator pitch (≤200 chars — pick one, count before pasting)
- A: "Learn why AI hallucinates — and how measurement catches it. Playable physics with
  computed black holes, a real broken benchmark, and GPT-5.6 as mapmaker, never referee."
  (~168)
- B: "Compression breaks information. Measurement catches the breaks. A physics lab where AI
  proposes and code referees — black holes computed live, a viral benchmark caught lying."
  (~178)

### About the project (Project Story, Markdown)
**Use SUBMISSION.md — it is already written, audited, and claim-locked.** Three edits before
pasting: (1) update the release line to the FINAL Sites version + commit; (2) the
accomplishments list may add tonight's items (single-wordmark chrome, the 2.6M horizon dive,
always-animating Hawking/warp) only after they are live on the public URL; (3) fill the video
URL + /feedback Session ID placeholders. Per Devpost's own warning, read it once and edit
three sentences into your own voice — especially Inspiration, where your June story belongs
in first person. Optional one-paragraph add (your call): the thread — the chats behind the
product (keyhole both ways, the sycophancy trap) per reviews/050.

### Built with (≤25 tags — this list is 24)
codex · gpt-5.6 · openai-apps-sdk · model-context-protocol · typescript · react · vinext ·
cloudflare-workers · cloudflare-sites · webgl2 · glsl · canvas-api · svg · node.js · zod ·
python · pytorch · numpy · velocity-verlet · runge-kutta · hamiltonian-neural-networks ·
physics-informed-neural-networks · schwarzschild-geodesics · nasa-artemis-ephemeris

### Try it out links
Public site · /api/noether endpoint · GitHub repo. (You said you know this one.)

### Additional info — Upload a File (35 MB): make an EVIDENCE PACK
`NOETHER-evidence-pack.zip` containing: `EVIDENCE.md`, `PROVENANCE.md`, `RELEASE.md`,
`README.md`, `DECISIONS.md` (the full honest ledger — judges who open it see a build
discipline no one fakes), the PINN-H-3 preregistration + sealed-run verification scripts,
the 207/207 test output as a text file, and the hosted-trace screenshots. All markdown/text/
png — well under 35 MB. I can assemble this zip the moment the trace screenshots exist.

### Plugin/dev-tool instructions (fill it — the ChatGPT app qualifies)
> NOETHER includes a ChatGPT app (Apps SDK/MCP). To test: ChatGPT → Settings → Security and
> login → enable Developer mode → Settings → Plugins → add app with endpoint
> `https://noether-intuition-lab.aanisakrasniqi.chatgpt.site/api/noether` (no API key — the
> server accepts no credentials; ChatGPT hosts the model). Test path: ask any physics-adjacent
> question → `map_question` returns competing meanings as branch cards → choose one → the
> tools end at a playable world (PLAY THIS) or a bounded Learning Probe. "Unsupported" is
> never the final state. Tools are typed and read-only; supported platforms: any ChatGPT
> client with Developer mode.

### Final-reminder checklist → current state
1. Video <3:00 public — **script ready (Part 1); record after publish**
2. Voiceover says Codex + GPT-5.6 — **BEAT 8, guaranteed-true wording**
3. /feedback Session ID — **run in CORE-CODEX-01 after Sol's publish, before Devpost; due
   Jul-20 18:00 CEST; save what the flow returns; review any include-logs choice**
4. Private repo shared with Devpost & OpenAI — **add `testing@devpost.com` +
   `build-week-event@openai.com` as read collaborators**
5. README setup + Codex/GPT-5.6 usage — **exists; refresh the release line at publish**
6. Plugin instructions — **text above, paste it**
7. Team members — solo; confirm on the form
8. Category — **Education**
9. Not a draft — **submit by Jul-21 20:00 CEST (internal), official Jul-22 02:00 CEST**
Project name tip compliance: NOETHER is yours — named for Emmy Noether; one line if asked:
*"her theorem ties symmetry to conservation — and conservation is how we catch lies."*

---

# PART 4 — WHAT REMAINS AND WHO

**Me (done tonight):** owner fix list [087] · Hawking/warp motion [089] · recorder tool ·
this package. **Sol (one paste):** publish main → new Sites version; refresh README release
line. **You (owner-only):** publish approval · hosted exemplar trace · /feedback ·
face+voice recording · edit/upload · Devpost paste · submit.

*— Fable. The film's words are yours now, dated and real. Go say them.*
