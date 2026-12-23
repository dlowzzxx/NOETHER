# PINN-H-3 preregistered comparison

This directory is deliberately a **protocol and executable skeleton, not a result**. No dataset,
batch schedule, checkpoint, evaluation, or exported weight was generated while this v1 protocol
was written. The repository must not claim that either model won until the preregistered pipeline
has run and every raw per-seed record is published.

## Scientific question

The synthetic target is

\[
\ddot q=-\frac{q}{\lVert q\rVert^{3.1}},\qquad
V^*(r)=-\frac{1}{1.1r^{1.1}}.
\]

Both learners receive the same exact correction-acceleration labels over the same Latin-hypercube
states. The structured learner predicts a scalar radial correction
`DeltaV_theta(r)` inside

\[
H_\theta(q,p)=\frac{\lVert p\rVert^2}{2}-\frac1r+\Delta V_\theta(r),
\]

and its force is obtained by differentiation. The parameter-matched baseline predicts a direct
two-component correction `g_phi(q)`. Both use the same inverse-square base, `qdot=p`, fixed KDK
step schedule, data, batches, optimizer, and reporting. The baseline is not required to lose.

Scientific rollouts copy checkpoint weights into a NumPy 2.3.5 CPU float64 dense/tanh evaluator.
For the structured lane, the radial derivative is evaluated by the explicit layer-by-layer chain
rule and converted to `-(d DeltaV/dr) q/r`; the baseline uses a direct dense forward pass. Before
each rollout, the evaluator must agree elementwise with Torch 2.7.0 float64 on the first 64 frozen
validation states at `atol=rtol=1e-12`, or evaluation refuses. Browser arithmetic is not used to
classify the experiment.

This is a Hamiltonian **model comparison** because the structured lane explicitly represents a
separable Hamiltonian and derives its force. It is not a SympNet reproduction, not a claim of exact
energy conservation, and not evidence that a model discovered real gravity.

## Freeze and refusal rules

`preregistration.v1.json` freezes the target, architectures, parameter counts, splits, seeds,
rollouts, optimizer, checkpoints, metrics, event reporting, and symmetric outcome classifier before
data generation or outcome inspection. Its `integrity.preregistration_sha256` is the SHA-256 of the
raw UTF-8 file after replacing only that unique JSON string value with 64 ASCII zero bytes.

Every executable entry point:

1. accepts only the canonical preregistration path;
2. recomputes and verifies the preregistration hash;
3. accepts only the artifact root frozen in the preregistration;
4. validates upstream manifests and file hashes before consuming them;
5. refuses to overwrite an existing stage unless a later operator deliberately removes it;
6. emits manifests that bind outputs to the preregistration and exact source tree.

Outcome-producing commands also refuse any Python version other than the frozen 3.12.13 runtime,
any NumPy version other than 2.3.5, or any Torch build other than CPU-only 2.7.0. Package artifact
hashes were unavailable before installation, so the lock file does not fabricate them; later run
manifests record the exact imported build while hashing every source and generated artifact.

Changing the v1 protocol or its scripts after artifacts exist invalidates those artifacts. Make a
new version instead. Never repair a disappointing result by editing v1.

## Deferred commands

These commands document the later operator sequence. **They were not run while preregistering.**
Install only into a disposable CPU environment after an owner authorizes the experiment.

```powershell
python -m venv .venv-pinn-h3
.\.venv-pinn-h3\Scripts\python -m pip install -r app\training\pinn-h3\requirements.lock.txt
.\.venv-pinn-h3\Scripts\python app\training\pinn-h3\dataset.py prepare
.\.venv-pinn-h3\Scripts\python app\training\pinn-h3\train.py --model structured --seed 17
.\.venv-pinn-h3\Scripts\python app\training\pinn-h3\train.py --model baseline --seed 17
# Repeat the two train commands for seeds 29 and 43.
.\.venv-pinn-h3\Scripts\python app\training\pinn-h3\evaluate.py evaluate-all
.\.venv-pinn-h3\Scripts\python app\training\pinn-h3\export.py export-all
```

Run each script with `--help` to inspect its bounded CLI. The scripts never select CUDA. They set
float64, deterministic CPU algorithms, and one Torch thread. The frozen deferred runtime is
Python 3.12.13, NumPy 2.3.5, and the official CPU build of Torch 2.7.0. Data and outcomes belong only below
`app/training/pinn-h3/artifacts/pinn-h3.v1/`, which is intentionally absent at preregistration.

## Outcome language

All raw results remain visible per seed. `STRUCTURED_ADVANTAGE` and `BASELINE_ADVANTAGE` are exact
mirror images: the named model must improve the median by at least 10% on **all three** 20-period
primary metrics and win at least two of three seeds on **each** metric. Anything else is
`NON_DISCRIMINATING`. A green training run is not a scientific verdict.
