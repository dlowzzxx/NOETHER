# NOETHER

**Fall into a black hole in your browser.** Every ray of light is really bent, and you can look back out from inside.

[![Falling into the black hole and looking back out from inside](media/fall.webp)](https://dlowzzxx.github.io/NOETHER/gravity/light/)

### [▶ Try it](https://dlowzzxx.github.io/NOETHER/)

Nothing to install, no account, and it works on a phone. The clip is sped up.
[How the black hole works](HOW-THE-BLACK-HOLE-WORKS.md)

There are eight more worlds: take Orion around the Moon, fire Newton's cannon, or reshape a landscape and watch what
symmetry keeps constant. Each one runs in real 3D and says what is measured, what is theory and what was simplified.
If you like it, a star helps other people find it.

Drag to look around, scroll or pinch to zoom, and double-click to go back. Arrow keys, plus and minus work too.

## The worlds

| World | Route | What you can do |
|---|---|---|
| Black hole | `/gravity/light` | Fly in and cross the horizon, send light from the inside, ride a warp bubble, watch a hole evaporate, follow lost information, open a wormhole, bend light |
| Artemis to the Moon | `/mission` | Fly Orion around the Moon and home |
| Build a Moon flight | `/mission/custom` | Choose one engine burn and see where it takes you |
| Newton's cannonball | `/gravity` | Fire sideways until falling turns into an orbit |
| Holography and M-theory | `/cosmos` | Volumes, areas, a world on its own boundary, and hidden dimensions |
| Two AIs learn gravity | `/orbit` | Give two neural networks the same launch and see which one stays in orbit |
| The broken test | `/orbit/case`, `/orbit/test`, `/conservation` | See how a bad answer sheet made an AI look wrong, and test it yourself |
| Change the rule of gravity | `/lab` | Make gravity fade faster and compare the orbits |
| Symmetry lab | `/symmetry` | Shape the land, launch a ball, and test Noether's theorem |

## What is real

- **The black hole** is traced ray by ray for a hole that does not spin (Schwarzschild), as seen by someone
  hovering, falling freely, or already inside. The disk of gas is simplified. It is not a spinning (Kerr) hole or
  a full simulation of hot gas.
- **The inside of the hole** uses the exact "river" form of Einstein's equations (Gullstrand and Painlevé, 1921).
  Every point of the flash of light follows them, and tests check that none gets out.
- **Bent light** is integrated separately and compared with the exact edge, 3√3⁄2 horizon radii.
- **Evaporation, lost information, wormholes, warp drives, holography and M-theory** are labelled in each world as
  prediction, model, conjecture or speculation.
- **The Moon flights** use a flat model of Earth, the Moon and Orion with real sizes and distances. They are not NASA
  flight data and are not endorsed by NASA.

## The evidence behind the AI worlds

- **The broken test:** an old test orbit passed about 3,197 km inside Earth. After one orbit the AI was about
  1.02 km from the exact answer, while the "correct" reference was about 1,463.75 km away.
- **The duel (PINN-H-3):** a comparison registered before it was run, with structured and baseline networks at seeds
  17, 29 and 43. The frozen rule returned `STRUCTURED_ADVANTAGE`, and no failed run was dropped. It does not show
  that such networks are better in general.

Exact limits and file hashes are in [`EVIDENCE.md`](EVIDENCE.md). The full study is in [`PINN-REVIVAL.md`](PINN-REVIVAL.md).

## Run it

You need Node.js 22.13 or newer.

```powershell
cd app
npm.cmd install
npm.cmd run dev
```

## Check it

```powershell
cd app
npm.cmd test
npm.cmd run lint
npm.cmd run typecheck
npm.cmd run smoke:worker

cd ..
node app/scripts/verify-pinn-h3-sealed-run.mjs
```

## Where things are

- `app/lib/scene/`: the 3D engine, written from scratch on WebGL 2 with no 3D library.
- `app/lib/gravity`, `mission`, `orbit`, `hamiltonian`, `symmetry`: the physics, which never touches the page.
- `app/app/`: one folder for each world.
- `EVIDENCE.md`, `PROVENANCE.md`, `DECISIONS.md` and `reviews/`: the records from the original build. They describe the
  site as it was then, including parts that have since been replaced.

## How Codex was used

`CORE-CODEX-01` is the primary implementation task and contains the majority of the core build;
the task ran GPT-5.6 as its implementing model. Codex converted the OWNER's learning problem, scientific intuition,
prior experiments, evidence
boundaries, and repeated unbriefed product verdicts into:

- typed learner state machines and prediction-before-reveal gates;
- deterministic physics engines and independent numerical cross-checks;
- an Apps SDK/MCP server and widget for ChatGPT, since removed (it is still in the Git history);
- responsive Canvas/SVG learning worlds and visibility-safe animation runtime;
- the sealed neural-dynamics pipeline, provenance manifests, and evidence quarantine;
- public Sites releases, regression suites, release gates, and this claim registry.

Fable and Grok contributed adversarial planning and review. Under an explicit late owner grant,
Fable also implemented a bounded final visual/copy pass covering Hawking motion, Alcubierre flow,
and the black-hole shader transplant. `CORE-CODEX-01` reviewed and integrated that pass, added the
prepared Boundary claim audit, and owns the final validated release. This does not change the
majority-core Codex attribution. The append-only rationale is in `DECISIONS.md`; executable status
is in `TASKS.md`.

## How the redesign was made

In December 2026 the interface, every picture and the 3D engine were rebuilt with Claude Code, under the owner's
direction. The physics engines, the trained networks and the sealed evidence are from the original build, except for the
river model of the black hole and the Symmetry lab, which are new. The rebuild also removed the ChatGPT connector and
the question tools.

## Prior work and claim boundary

NOETHER began during OpenAI Build Week and meaningfully extends two earlier owner-built experiments:
an Earth–Moon browser simulator and an orbital PINN study. During the week, those artifacts were
re-engineered into typed learning worlds with new pedagogy, a preregistered Hamiltonian comparison,
corrected references, shared provenance, and a connected course. Exact prior/new
classification is in [`PROVENANCE.md`](PROVENANCE.md).

NOETHER does not claim learning gains, literal visualization of model internals, a derivation of
Hawking radiation, arbitrary-physics simulation, NASA endorsement, a discovered gravity law, or
general Hamiltonian-network superiority. It shows who proposed what, what was measured, what failed,
and over which named domain.
