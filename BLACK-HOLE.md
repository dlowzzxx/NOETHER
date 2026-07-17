# BLACK-HOLE.md — The One-Way Sky scientific contract

Status: **IMPLEMENTED LOCALLY / OWNER LEARNING GATE OPEN.** This room is Act II of the NOETHER
course. It is a physics lesson about distinguishing a model, an illustration, a derivation, and an
observation. It is not a proposed mechanism for AI hallucination.

## Learner arc

1. **The one-way door** — the event horizon is a causal boundary, not a hard surface or ordinary
   escape-velocity shell.
2. **The warped disk** — light from a hot thin disk is lensed; the approaching side is qualitatively
   brighter. The image is stamped `REAL-TIME VISUAL APPROXIMATION · NOT RADIATIVE TRANSFER`.
3. **The glow from nothing** — the familiar pair-splitting cartoon is stamped `HEURISTIC PICTURE ·
   NOT THE DERIVATION`.
4. **Colder than the sky** — Hawking temperature scales as (T_H\propto 1/M); a solar-mass hole is
   about (6\times10^{-8}\,\mathrm K), below the 2.7 K cosmic microwave background.
5. **The long goodbye** — the idealized mass curve accelerates toward the endpoint; the displayed
   solar-mass timescale is order (10^{67}) years.
6. **Keep the labels straight** — measured bending, detected mergers, imaged horizon-scale shadow,
   and unobserved astrophysical Hawking glow receive different evidence labels.
7. **The Light Bender** — the learner changes impact parameter and fires light until escaped and
   captured paths bracket the analytic Schwarzschild edge.

## Computed instrument

`app/lib/gravity/light-bending.ts` integrates the spatial shape of an equatorial Schwarzschild null
geodesic in units (G=c=M=1):

\[
\frac{d^2u}{d\phi^2}+u=3Mu^2,\qquad u=\frac1r.
\]

The equivalent Cartesian central acceleration used by the bounded visualizer is

\[
\ddot{\mathbf r}=-\frac{3ML^2}{r^5}\mathbf r.
\]

The analytic capture threshold is (b_\mathrm{crit}=3\sqrt3M=(3\sqrt3/2)r_s\approx2.598r_s).
Tests require (b=2.590r_s) to be captured and (b=2.605r_s) to escape. This computes path shape;
it does not compute coordinate time, redshifted spectra, polarization, plasma, spin, or radiative
transfer.

## Visual model boundary

The Canvas accretion system is project-authored code-native illustration. No NASA/EHT image, shader,
texture, or third-party asset is copied. It encodes only these qualitative relationships:

- the apparent Schwarzschild capture shadow is larger than the event-horizon scale;
- near-critical paths can form a thin bright feature;
- a non-rotating thin circular disk begins near the Schwarzschild ISCO, (r=6M=3r_s);
- the far side can appear above/below the shadow through lensing; and
- the approaching side is qualitatively brighter through relativistic beaming.

Particle brightness, color, disk thickness, far-side warp, starfield lensing, and inclination are not
a radiative-transfer solution and are never presented as one. “As close to real life as possible”
therefore means accurate relationships and explicit omissions, not photorealism that impersonates a
scientific render.

## Primary/official sources

- S. W. Hawking, [Particle Creation by Black Holes](https://projecteuclid.org/journals/communications-in-mathematical-physics/volume-43/issue-3/Particle-creation-by-black-holes/cmp/1103899181.pdf), *Communications in Mathematical Physics* 43 (1975).
- NASA Goddard SVS, [Black Hole Accretion Disk Visualization](https://svs.gsfc.nasa.gov/13326/) —
  lensing of the disk's far side and relativistic Doppler beaming.
- Event Horizon Telescope Collaboration,
  [First M87 Event Horizon Telescope Results I](https://doi.org/10.3847/2041-8213/ab0ec7) and
  [IV](https://arxiv.org/abs/1906.11241) — horizon-scale ring/shadow imaging.
- LIGO/Virgo Collaboration,
  [Observation of Gravitational Waves from a Binary Black Hole Merger](https://arxiv.org/abs/1602.03837) —
  GW150914, detected in 2015.

## Acceptance boundary

Passing numerical and source-inspection tests establishes implementation evidence only. This room is
not accepted as education until the OWNER or a naive learner can state, without prompting, at least
one distinction among horizon, shadow, accretion light, and Hawking radiation and can bracket the
capture edge with the instrument.

## Animation and evidence clock contract

- Entering a scene resets that scene's visible-time clock. Pausing freezes it; replay starts at zero.
- The one-way-door photons move along their changing causal cones; the pair cartoon visibly sends
  one member inward and one outward; the CMB scene shows incoming background light and only a rare
  outgoing Hawking speck.
- The long-goodbye curve is drawn progressively, the visual mass shrinks as the idealized endpoint
  approaches, and the terminal burst is labeled `FINAL FLASH · PREDICTED, NOT OBSERVED`.
- Entering Light Bender auto-fires three progressively drawn demonstrations. Pressing FIRE starts a
  separate trace clock, preserves completed earlier trails, and advances one luminous head along the
  newly computed path.
- `prefers-reduced-motion` replaces those transitions with complete, readable final diagrams; it
  does not omit the path, curve, status, or evidence label.
