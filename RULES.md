# RULES.md — OpenAI Build Week 2026 compliance contract

Captured from the Official Rules supplied by the OWNER on **2026-07-13**. The Official Rules,
including any later amendments, control over this summary. Source:
<https://openai.devpost.com/rules>.

## Event clock

- Registration: 2026-07-09 10:00 PT through 2026-07-21 17:00 PT.
- Submission: 2026-07-13 09:00 PT through 2026-07-21 17:00 PT.
- **Submission deadline: 2026-07-21 17:00 PT = 2026-07-22 02:00 CEST.**
- Judging: 2026-07-22 10:00 PT through 2026-08-05 17:00 PT.
- Winners expected around 2026-08-12 14:00 PT.
- No substantive submission changes after the submission deadline.

## Eligibility and truthful identity

- An individual entrant must be at least the legal age of majority where they reside when
  entering.
- The entrant must be a resident of a country or territory where OpenAI API access is supported
  and must not fall within an exclusion in the Official Rules.
- Albania appears on OpenAI's supported-country list; Kosovo does not. The rule is based on
  **residence**, not citizenship. The OWNER states Albanian residency as well as citizenship, so
  H0b is resolved subject to truthful, consistent registration details and ordinary verification.
- Identity, qualifications, and role in the project may be verified before any prize is awarded.
  Registration and submission information must remain truthful. Written clarification should be
  requested from `support@devpost.com` before the deadline if the residence question is ambiguous.
- Individuals and teams may enter. A team must designate a representative authorized to act for
  the team.

H0b is **RESOLVED on the OWNER's stated fact of Albanian residency**. No repository entry is a
substitute for the Sponsor's final eligibility determination.

## Required build and selected track

- A qualifying project must use **both Codex and GPT-5.6** and enter one track.
- Available tracks: Apps for Your Life; Work and Productivity; Developer Tools; Education.
- **NOETHER enters Education.** Its primary user, core interaction, demonstrated outcome, and
  impact case are a physics learner learning to turn intuition into falsifiable experiments.
- The project must function consistently with the submission description and demo.
- It must be new during the submission period or meaningfully extended with Codex/GPT-5.6 after
  the start. NOETHER is a new museum/product built during the event and meaningfully extends selected
  artifacts from two older OWNER projects: Artemis-Sim and the PINN orbit study. Only the Build Week
  additions are eligible to be judged as new work. The original simulator, original training,
  weights, traces, and old results must be identified as prior work; the new React integration,
  Director/pedagogy, corrected evidence audit, NASA reference lane, tests, accessibility, and unified
  tour must be identified separately. `PROVENANCE.md` is the source of truth.
- Third-party code, SDKs, APIs, data, media, and marks require authorization and license
  compliance. Do not use copyrighted music or unlicensed third-party branding in the video.

## $100 challenge credits

- Registered entrants may request **$100 of free OpenAI credits**, subject to approval and
  availability while supplies last.
- The request deadline is 2026-07-17 12:00 PT.
- Credits are not cash and expire **2026-07-31**.
- The OWNER submitted the request on 2026-07-13 and reports receipt on **2026-07-14**. The grant
  visible in the OWNER's account is labeled for **Codex**, not OpenAI API usage. This resolves
  receipt tracking but does **not** establish an API balance, API billing authority, or a project
  API key.
- ChatGPT subscriptions, Codex credits, and API billing are separate product entitlements. NOETHER
  must not borrow ChatGPT browser cookies, session tokens, or account credentials to obtain model
  inference inside the standalone site.
- The primary no-API-key experiment is an official ChatGPT App built with Apps SDK/MCP, where
  ChatGPT hosts the selected model and NOETHER exposes typed tools. A server-side Responses API
  adapter remains a last-resort fallback only if separately funded and hard-capped.
- Any usage beyond granted credits is the entrant's responsibility. Add a hard application budget
  before enabling an API fallback; never commit an API key.

## Submission definition of done

The submission is not complete until all applicable items below are present:

- English text description.
- A **public YouTube video under 3 minutes**, with audio, clearly showing the working project and
  explaining how **both Codex and GPT-5.6** were used. Judges need not watch beyond three minutes.
- A code-repository URL. Either:
  - public, with an appropriate license; or
  - private, shared with `testing@devpost.com` and `build-week-event@openai.com`.
- A README that explains the collaboration with Codex: where Codex accelerated development,
  which product/engineering/design decisions the OWNER made, and how GPT-5.6 and Codex materially
  contributed to the implementation and quality.
- The Codex Session ID obtained through `/feedback` for the project task in which the majority of
  the core functionality was built. Build core functionality in one identifiable Codex task and
  preserve that ID before submission.
- A working, freely accessible project URL or test build, without payment or restricted access,
  through the end of judging on 2026-08-05. Judges may still judge solely from the submitted
  text, images, and video, so the video must stand alone.
- Accurate disclosure of prior work versus work created during Build Week.
- Install/test instructions only if the project is submitted as a plugin or developer tool;
  NOETHER's Education web-app submission does not currently require this extra section.

## Judging contract

Stage 1 is pass/fail: reasonable track fit and use of the required APIs/SDKs.

Stage 2 has four **equally weighted** criteria:

1. **Technological Implementation** — how thoroughly and skillfully the project uses Codex, and
   whether the code shows genuine effort and a working, non-trivial implementation.
2. **Design** — a complete, coherent, working/runnable product experience rather than only a
   technical proof of concept.
3. **Potential Impact** — a credible, specific real problem and audience, with a demonstrated
   solution that actually addresses the problem.
4. **Quality of the Idea** — creativity, novelty, and differentiation.

Tie-breaking applies those criteria in that order, making Technological Implementation the first
tie-breaker. Review may involve expert panels, peer review, or automated AI analysis. The listed
judges may change.

This Official Rules rubric supersedes the earlier live-page wording preserved historically in
DECISIONS. GPT-5.6 remains mandatory for qualification and must be visible in the product/video;
Codex depth is the explicit Technological Implementation scoring question.

## Education prizes and recognition

- Education first place: **$15,000**, up to two OpenAI DevDay/Exchange passes, promotion through
  OpenAI Developers channels, a meeting with the Codex team, and one year of ChatGPT Pro.
- Education second place: **$10,000**, promotion through OpenAI Developers channels, and one year
  of ChatGPT Pro.
- One project can win only one prize. Any travel, lodging, visa, tax, and related costs remain the
  winner's responsibility. DevDay is scheduled for 2026-09-29.

## IP, publicity, and safety

- Entrants retain ownership of their project IP.
- The Sponsor receives a non-exclusive license for judging; Sponsor and Devpost may promote the
  submission and use the entrant's name, voice, likeness, image, hometown, and country of
  residence for Hackathon publicity for three years, subject to applicable law.
- The submission must be original, comply with open-source and third-party licenses, respect
  privacy/publicity rights, and contain no malicious code.
- The entrant must not have received prohibited preferential assistance from Sponsor or
  Administrator. The challenge credits explicitly offered under the Official Rules are permitted.
- If any clause is unclear, obtain written clarification before relying on an interpretation.
