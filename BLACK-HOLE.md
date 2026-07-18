# BLACK-HOLE.md — Black-Hole Flight scientific and product contract

Status: **W8 LOCAL IMPLEMENTATION GREEN / PUBLIC VISUAL GATE OPEN.** `/gravity/light` is one
continuous six-chapter experience. It joins a sharp interactive exterior, a consequential
pre-horizon choice, a causal diagram, an Alcubierre counterfactual, Hawking evaporation, an
information-paradox experiment, and a deterministic light-bending instrument. It does not present
cinematic appearance as numerical evidence.

## Learner arc

1. **Approach — compare spectacle with calculation.** The learner approaches a rapidly spinning
   black hole, drags the view, and switches between two disclosed surfaces:
   - `CINEMA`: an art-directed raster plate, animated in WebGL and stamped `NOT NUMERICAL EVIDENCE`;
   - `PHYSICS`: a live Kerr-inspired procedural display with asymmetric beaming/redshift.

   The live display draws a procedural thin disk, distorted celestial sphere, capture silhouette,
   and critical-curve layer at the drawing-buffer resolution. `EXPORT 3840×2160 FRAME` re-renders
   the current display into an image with exactly those pixel dimensions. The cinema plate itself
   has a 1672×941 source and is not mislabeled as native 4K detail.
2. **Last exit — choose while choice still exists.** At approximately $16M$, the learner chooses
   `ESCAPE · TURN AWAY NOW` or `STAY · CROSS THE HORIZON`. The telescope/probe ledger distinguishes
   delayed, redshifted received light from locally ordinary free fall.
3. **Inside — test causality, then change the premise.** The same probe becomes a worldline on a
   collapsing-Schwarzschild Penrose diagram. An outward light ray sent after crossing still ends on
   the classical $r=0$ boundary. Only then may the learner open `WHAT IF I CHANGE SPACETIME?`, an
   animated Alcubierre counterfactual showing contraction, expansion, a negative-energy wall, and
   the ordinary light cone. It is labeled metric surgery, not escape technology. If a completed
   geometry permits escape, the former surface was not the final global event horizon.
4. **Hawking — run the long goodbye.** The learner changes mass and sees
   $T_H\propto M^{-1}$, $P\propto M^{-2}$, and $t_{\rm evap}\propto M^3$. The idealized mass
   curve, radiation particles, heuristic pair cartoon, and late-time acceleration animate. The
   endpoint is explicitly unknown quantum-gravity territory, not an observed explosion.
5. **Paradox — distinguish a quantum from the whole pattern.** The learner drops a triangle or wave
   into the hole, compares thermal-only output with a unitary-correlation target, and watches the
   semiclassical entropy curve diverge from a Page curve. An optional island changes the entropy
   bookkeeping. Page curves, replica-wormhole/island calculations, and holography are controlled
   theoretical results, not observations of an evaporating astrophysical black hole.
6. **Bend light — bracket the edge.** A deterministic Schwarzschild integrator lets the learner fire
   rays until one escapes and one is captured. Only then is
   $b_{\rm crit}=3\sqrt3M\approx2.598r_s$ revealed.

## Exterior rendering boundary

The exterior contains two intentionally different surfaces. `CINEMA` animates a project-generated
art plate for composition and awe; the UI labels it as non-evidence. `PHYSICS` is project-authored
WebGL2 code: a **Kerr-inspired teaching display**, not the DNGR renderer used for *Interstellar*,
not a full Kerr ray-bundle calculation, and not a GRMHD/radiative-transfer plasma model. Presenting
both makes the distinction between a visual target and a calculation part of the lesson.

It does encode these bounded relationships:

- a spinning black hole produces an asymmetric capture silhouette and frame-dragging effects;
- the apparent capture shadow is larger than the event-horizon scale;
- near-critical light accumulates around an unstable photon region;
- far-side disk light can appear above and below the shadow;
- frequency shifts and relativistic beaming can make the approaching side brighter; and
- a 2-D exterior image cannot answer an interior causal question, so the lesson changes instruments.

The procedural disk is intentionally legible rather than a claim about a particular plasma. The
generated raster is reused as the cinema plate and social preview, always separated from computed
evidence by its on-canvas label.

## Deterministic physics instrument

`app/lib/gravity/light-bending.ts` integrates the spatial shape of an equatorial Schwarzschild null
geodesic in units $G=c=M=1$:

\[
\frac{d^2u}{d\phi^2}+u=3Mu^2,\qquad u=\frac1r.
\]

The equivalent Cartesian central acceleration used by the bounded visualizer is

\[
\ddot{\mathbf r}=-\frac{3ML^2}{r^5}\mathbf r.
\]

The analytic capture threshold is
$b_{\rm crit}=3\sqrt3M=(3\sqrt3/2)r_s\approx2.598r_s$. Tests require captured and escaped paths on
opposite sides of the edge. This computes path shape; it does not compute coordinate-time arrival,
polarization, plasma, spin, magnetohydrodynamics, or full radiative transfer.

## Hawking and information boundary

For a non-rotating, neutral black hole, the displayed teaching relations are

\[
T_H=\frac{\hbar c^3}{8\pi Gk_BM},\qquad
P\approx\frac{\hbar c^6}{15360\pi G^2M^2},\qquad
t_{\rm evap}\approx\frac{5120\pi G^2M^3}{\hbar c^4}.
\]

Greybody factors, spin, charge, accretion, and particle-species changes are outside this idealized
readout. A solar-mass black hole is far colder than the cosmic microwave background, so present-day
astrophysical holes absorb more ambient radiation than they emit through Hawking radiation.

The information chapter makes one narrow distinction: a single emitted quantum can look thermal
while correlations in the full radiation state can still carry structure. It does not claim that
NOETHER resolves the information paradox. The Page curve is a unitarity target; islands/replica
wormholes are a powerful controlled-theory development; direct experimental confirmation is absent.

## Alcubierre boundary

The warp display visualizes the sign and geometry of the original Alcubierre construction. Its
energy-density readout is normalized for teaching; it is not an engineering estimate. The original
metric requires negative energy, superluminal variants create horizon/control problems, and return
legs expose causality problems. The chapter therefore asks a counterfactual question — “what must
the spacetime itself change?” — rather than claiming a vehicle can leave a black-hole interior.

## Evidence labels

- **Observed:** exterior lensing, black-hole merger gravitational waves, and horizon-scale ring/shadow
  structure.
- **Classical-GR calculation:** the light-bending threshold and the illustrated collapsing interior.
- **Quantum-field prediction:** Hawking temperature and the idealized evaporation relationships.
- **Controlled theory:** Page-curve targets, holographic dictionaries, and island calculations.
- **Counterfactual:** Alcubierre metric surgery and superluminal return-leg causality.
- **Unknown:** the actual late evaporation endpoint and a complete theory of quantum gravity.

## Primary sources

- O. James et al., [Gravitational Lensing by Spinning Black Holes in Astrophysics, and in the Movie Interstellar](https://arxiv.org/abs/1502.03808), *Classical and Quantum Gravity* 32 (2015).
- S. W. Hawking, [Particle Creation by Black Holes](https://projecteuclid.org/journals/communications-in-mathematical-physics/volume-43/issue-3/Particle-creation-by-black-holes/cmp/1103899181.pdf), *Communications in Mathematical Physics* 43 (1975).
- D. N. Page, [Information in Black Hole Radiation](https://arxiv.org/abs/hep-th/9306083) (1993).
- A. Almheiri et al., [The Entropy of Hawking Radiation](https://arxiv.org/abs/1908.10996) (2019).
- G. Penington et al., [Replica Wormholes and the Black Hole Interior](https://arxiv.org/abs/1911.11977) (2019).
- J. Maldacena, [The Large N Limit of Superconformal Field Theories and Supergravity](https://arxiv.org/abs/hep-th/9711200) (1997).
- M. Alcubierre, [The Warp Drive: Hyper-Fast Travel Within General Relativity](https://arxiv.org/abs/gr-qc/0009013) (1994/2000).
- Event Horizon Telescope Collaboration, [M87 Results I](https://arxiv.org/abs/1906.11238) and [IV](https://arxiv.org/abs/1906.11241).

## Acceptance boundary

Mechanical acceptance requires clean typecheck, lint, production build, and the complete automated
suite. Public visual acceptance additionally requires the deployed desktop and mobile room to show:

1. a sharp exterior without masked/globe artifacts or a black fallback;
2. visible motion in the disk, Hawking line/particles, paradox reconstruction, warp grid, and fired
   light ray;
3. all six chapters reachable without overlapping chrome;
4. correct static meaning under reduced motion; and
5. honest display boundaries present at the moment each speculative or unobserved claim appears.

Educational success remains an OWNER/human outcome: after an unbriefed run, the learner should be
able to explain why escape is offered before the horizon, why an outward ray can still fail inside,
what Hawking radiation does not yet establish, and why changing the metric changes the question.
