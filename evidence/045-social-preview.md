# Evidence 045 — NOETHER social preview

Role: **CORE-CODEX-01 submission-asset implementation, not product screenshot or H7 evidence.**

## Shipped asset

- runtime path: `app/public/og.png`
- dimensions: 1731 × 909
- SHA-256: `DF76FC5D17258828E5B46DE3A2849A2FB10AC4D4AF2F65E4241BB655ADD15DC3`
- generated once with the built-in image-generation path; no API key or separately billed API call
- visually inspected at original resolution before inclusion

The card spells all required copy correctly: `NOETHER`, `THE MUSEUM OF TESTABLE ANSWERS`, and
`PREDICT FIRST. REVEAL THE MODEL. KEEP THE DIFFERENCE.` Its diagram keeps learner prediction, GPT
proposal, deterministic model, and named evidence as separate labeled authors. It contains no NASA
mark, OpenAI mark, stock image, external asset, scientific metric, truth claim, or product screenshot.

## Final generation prompt

```text
Create a wide Open Graph card for NOETHER — The Museum of Testable Answers: an editorial science
museum crossed with a live instrument. On a deep near-black field, show one warm-paper hypothesis
branching into cool-blue semantic paths, passing an opaque prediction shutter, then an acid-lime
deterministic orbit separating from a dashed paper reference with a restrained vermilion evidence
mark and subtle bounded lensing contour. Use Swiss editorial museum-poster composition, hard rules,
flat geometry, square corners, generous safe margins, and the NOETHER palette. Typeset exactly:
“NOETHER”; “THE MUSEUM OF TESTABLE ANSWERS”; “PREDICT FIRST. REVEAL THE MODEL. KEEP THE DIFFERENCE.”
Also label learner prediction, GPT proposal, deterministic model, and named evidence. Avoid logos,
NASA marks, decorative equations, false metrics, scores, truth claims, gradients, glass, rounded
cards, sparkles, chat bubbles, starfields, robots, brains, circuit clichés, and glossy 3D.
```

## Metadata and validation

The existing Sites project was queried read-only. Its verified canonical hostname is
`https://noether-intuition-lab.aanisakrasniqi.chatgpt.site`; access remains `custom`, and the current
live deployment predates this reset. No access or deployment state changed.

The app emits that absolute `/og.png` URL in Open Graph metadata and uses `summary_large_image` for
X/Twitter. Production build, all 80 app tests, lint, and typecheck pass. The release audit requires
the exact asset hash and continues to reject remote runtime assets, analytics, unsafe HTML,
credential relay, and unexplained executable media.

No push, version save, deployment, access change, Developer Mode action, external login, API spend,
`/feedback`, learner observation, video upload, or Devpost mutation occurred.
