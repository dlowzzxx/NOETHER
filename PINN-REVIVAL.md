# PINN revival — Conservation Landscape

Status: gated LUXURY transfer mode. The prior PINN is reference material and evidence only; it is
not Build Week core work and its old UI is not reused.

## Honest audit

The existing per-scenario models map time through Fourier features and a tanh network to one fixed
orbit. Physics residual, energy, and angular momentum are soft loss penalties. That does not make
the architecture Hamiltonian or symplectic, and a time-only periodic model is not a general learned
dynamical law.

The parametric surrogate embeds an exact Kepler solver and learns a bounded residual. Its accuracy
on pure Kepler motion is therefore not evidence that a network discovered gravity. Its useful
artifact is the explicit out-of-domain failure trace and the provenance-aware measured exports.

## Stage 1 — Conservation Landscape

After M1 is live, port only algorithms and evidence contracts into TypeScript:

- commit-before-reveal prediction of where a learned trajectory will fail;
- orbit plus effective-potential/phase-space view;
- measured high-e and out-of-domain traces with provenance;
- error vectors and domain-boundary crossing;
- belief diff separating “low physics loss” from “structure-preserving model.”

No retraining or GPU is required. Diagnostic reconstructions stay visibly distinct from measured
model exports. The old page, CSS, boot flow, and replay labeled “Live Orbit” are not reused.

## Stage 2 — Hamiltonian residual

Only after M2 and if time remains, learn a small scalar radial correction

\[
H_\theta(q,p)=\frac12\lVert p\rVert^2-\frac1r+\Delta V_\theta(r),
\]

derive dynamics through Hamilton's equations, integrate with kick-drift-kick Störmer-Verlet, and
compare against a same-data unstructured baseline on held-out initial conditions/eccentricities.
Report long-horizon position RMSE, bounded energy-error envelope, angular-momentum drift, and the
recovered potential. Symplectic integration does not imply exact energy conservation, and the mode
is not called SympNet unless that compositional architecture is actually implemented.

Full Universe Sandbox scope, live browser training, general N-body/relativity, reproduction of all
three reference papers, and claims linking Hamiltonian learning to AGI are cut before submission.

