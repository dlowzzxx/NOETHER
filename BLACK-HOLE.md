# BLACK-HOLE.md — Black-Hole Flight scientific contract

Status: **W7 INTEGRATED REBUILD / PUBLIC DEPLOYMENT PENDING.** `/gravity/light` is one continuous
learning experience. It joins a computed exterior image, a consequential pre-horizon choice, a
causal diagram, an idealized Hawking future, and a playable light-ray experiment. It is not a
generic gallery and it is not a proposed mechanism for AI hallucination.

## Learner arc

1. **Approach — Ride the light toward the dark.** A project-authored observer probe travels from
   \(38M\) to \(8M\). A full-resolution WebGL2 renderer backward-traces a procedural sky and thin
   disk through the bounded Schwarzschild path equation. The learner can identify the disk, capture
   shadow, and photon-sphere feature without opening a cockpit.
2. **Last exit — Choose before the horizon.** At \(8M\), the learner chooses `ESCAPE · TURN AWAY
   NOW` or `STAY · CROSS THE HORIZON`. This corrects the tempting but false horizon-menu story:
   below the horizon, turning around cannot recover future null infinity. The home telescope and
   probe ledger distinguishes delayed/redshifted received light from locally ordinary free fall.
3. **Inside — The image becomes a worldline.** The same green probe becomes a curve on a collapsing
   Schwarzschild Penrose diagram. The learner sends an outward light ray before and after crossing.
   The former reaches future null infinity; the latter ends at the classical \(r=0\) boundary.
   A dashed FTL line is explicitly counterfactual. A bounce/new-region path appears only behind
   `SHOW BOUNCE HYPOTHESIS` and is stamped as speculation outside classical GR.
4. **Afterglow — Run the long goodbye.** The learner changes mass, sees \(T_H\propto1/M\), and
   progressively draws the idealized \(M/M_0=(1-t/T)^{1/3}\) curve. The particle-pair picture is an
   animated heuristic, not Hawking's derivation. The endpoint burst is a prediction, not an
   observation.
5. **Bend light — Find the edge by bracketing it.** The learner changes impact parameter and fires
   light until one path escapes and another is captured. Only then is the analytic Schwarzschild
   threshold revealed.

The chapter prompts are distilled from the learner's real question sequence: how distant and local
observers can both be right; why outward light still fails; whether FTL changes the causal answer;
and where a bounce hypothesis belongs. Personal chat content and unsupported Gemini claims do not
ship.

## Computed instrument

`app/lib/gravity/light-bending.ts` integrates the spatial shape of an equatorial Schwarzschild null
geodesic in units \(G=c=M=1\):

\[
\frac{d^2u}{d\phi^2}+u=3Mu^2,\qquad u=\frac1r.
\]

The equivalent Cartesian central acceleration used by the bounded visualizer is

\[
\ddot{\mathbf r}=-\frac{3ML^2}{r^5}\mathbf r.
\]

The analytic capture threshold is
\(b_\mathrm{crit}=3\sqrt3M=(3\sqrt3/2)r_s\approx2.598r_s\). Tests require a captured and escaped
path on opposite sides of the edge. This computes path shape; it does not compute coordinate-time
arrival, polarization, plasma, spin, magnetohydrodynamics, or full radiative transfer.

## Visual model boundary

The cinematic renderer is project-authored code. It does not copy a NASA, EHT, film, shader,
texture, or third-party asset. Every pixel in the WebGL2 view is produced at the displayed canvas
resolution, capped at 1600×900, so the old low-resolution upscale path is gone.

It accurately encodes these bounded relationships:

- the apparent Schwarzschild capture shadow is larger than the event-horizon scale;
- near-critical paths accumulate around an unstable photon orbit near \(r=3M\);
- a non-rotating thin disk begins at the Schwarzschild ISCO, \(r=6M=3r_s\);
- light from the far side can appear above and below the shadow;
- relativistic/gravitational frequency shifts alter observed brightness; and
- the exterior image becomes insufficient for causal questions, requiring a Penrose diagram.

The renderer is **Schwarzschild, not Kerr**. Gargantua in *Interstellar* is a rapidly spinning Kerr
black hole and required a substantially richer ray-bundle/radiative model. NOETHER aims for the
same legibility and awe while labeling its smaller domain instead of impersonating that calculation.

## Evidence layers

- **Observed exterior:** gravitational lensing, binary-black-hole gravitational waves, and
  horizon-scale ring/shadow structure.
- **Classical-GR prediction:** the illustrated collapsing-Schwarzschild interior and spacelike
  singularity.
- **Quantum-field prediction:** Hawking temperature and the idealized evaporation relationship;
  astrophysical Hawking glow has not been measured.
- **Unknown endpoint:** the terminal quantum-gravity regime.
- **Speculation:** bounce/white-hole/new-region continuations.

## Primary/official sources

- S. W. Hawking, [Particle Creation by Black Holes](https://projecteuclid.org/journals/communications-in-mathematical-physics/volume-43/issue-3/Particle-creation-by-black-holes/cmp/1103899181.pdf), *Communications in Mathematical Physics* 43 (1975).
- O. James et al., [Gravitational Lensing by Spinning Black Holes in Astrophysics, and in the Movie Interstellar](https://arxiv.org/abs/1502.03808), *Classical and Quantum Gravity* 32 (2015).
- Event Horizon Telescope Collaboration,
  [M87 Results I](https://arxiv.org/abs/1906.11238) and
  [IV](https://arxiv.org/abs/1906.11241).
- LIGO/Virgo Collaboration,
  [Observation of Gravitational Waves from a Binary Black Hole Merger](https://arxiv.org/abs/1602.03837).

## Acceptance boundary

Code and numerical tests establish implementation evidence, not educational success. The room is
accepted only when an unbriefed learner can state:

1. why `ESCAPE` is offered before the horizon;
2. why an outward light ray can still end at the singularity;
3. which displayed claims are observed, classically derived, quantum-predicted, or speculative; and
4. how two outcomes bracket the light-capture edge.

## Motion and accessibility contract

- Approach, retreat, crossing, Penrose descent, light signals, particle pairs, evaporation curve,
  endpoint burst, and fired light rays visibly animate while their chapter is active.
- Pause freezes lesson motion. Hidden-tab return wakes the renderer without silently completing a
  stale animation.
- `prefers-reduced-motion` presents complete static diagrams and keeps every decision and result
  available.
- No instructional control is below 44 CSS pixels. Course chrome occupies 56 pixels; the simulated
  world owns the remaining viewport.
