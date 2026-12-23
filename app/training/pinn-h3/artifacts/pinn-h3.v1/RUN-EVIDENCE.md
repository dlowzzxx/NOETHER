# PINN-H-3 v1 run evidence

This directory records the first and only execution of the frozen
`pinn-h3.preregistration.v1` protocol. The protocol was sealed before data,
weights, metrics, or outcomes at normalized SHA-256
`72d06f5b3ebd0cdd4f0da6717c134b5ef6a6cc01b58ced262cba64cde97f0d2d`.

## Runtime

- Python `3.12.13`
- NumPy `2.3.5`
- Torch `2.7.0+cpu`
- CUDA build: none
- CUDA available: false
- device/dtype: CPU float64

The disposable environment lived outside the repository at
`C:\dev\BuildWeek\.venv-pinn-h3`. It is not a product dependency or shipped
artifact.

## Execution

The deterministic data stage had already produced dataset manifest
`a6d5e366551c56f0553b4c3cf191728b0d39bd7a8fe0bf56e3557a1bb6168c27`.
The following frozen commands were then run exactly once for each lane/seed:

```text
python train.py --model structured --seed 17
python train.py --model baseline   --seed 17
python train.py --model structured --seed 29
python train.py --model baseline   --seed 29
python train.py --model structured --seed 43
python train.py --model baseline   --seed 43
python evaluate.py evaluate-all
```

Training-manifest self-hashes:

| Lane | Seed | Best step | Manifest SHA-256 |
|---|---:|---:|---|
| structured | 17 | 4000 | `203aeafa031fee1f1d5feb4dd51988d4ea2a57d44d9b446cf0a823664540f09d` |
| baseline | 17 | 3900 | `82ff8f99e660a11d4e42fb9d858c11af66662502ebd01a298fe3d18dfbe76c53` |
| structured | 29 | 4000 | `710846474e09a9038416ebaa6942a5f27268a109f48ba68d692cb2429ff7f524` |
| baseline | 29 | 4000 | `441d54e1f9047288e9e70d767455fa63335fdca525359dfb5599699d18a6c8ab` |
| structured | 43 | 4000 | `eda09a511eaa08c9917de8e144c824b7bffdafdded44022dcbd8ce9a3e90a153` |
| baseline | 43 | 3900 | `83c55f7abf6d2e3673d0ec734b87f2c19cdaa517bccc4dc7574934152d013c11` |

## Result

The preregistered symmetric classifier returned **`STRUCTURED_ADVANTAGE`**.
The evaluation-manifest self-hash is
`3e40691a45820ec2dabbf80a0e9a3b387f3cb083e0866572a111708f9a81f266`;
the bound raw result file SHA-256 is
`8bb384bcbfe0e2ca5d77c6acef881b9a01ef79b56b825b140c2a46e705bd0693`.

All 24 preregistered ID/OOD launches remained finite for every structured
seed. Every baseline seed had 6 of 24 trajectories escape before the
20-period horizon: 2 of 16 ID and 4 of 8 OOD launches. Under the frozen
invalid-primary policy, each affected seed's three primary aggregates is
therefore null; no failed rollout was dropped and no median over survivors was
substituted. Structured per-seed medians were:

| Seed | 20-period position RMSE | target-energy envelope | absolute angular-momentum drift |
|---:|---:|---:|---:|
| 17 | 0.6373863974 | 3.1050425477e-4 | 2.6645352591e-14 |
| 29 | 0.6895469507 | 2.0558296840e-4 | 2.7311486406e-14 |
| 43 | 0.6597855024 | 1.6571495951e-4 | 2.5313084961e-14 |

This is a synthetic altered-central-force comparison. It does not establish a
new law of gravity, exact energy conservation, a SympNet, N-body behavior, or
relativistic validity. The parameter-matched baseline was not required to
fail; its failures are reported because the sealed test produced them.

## Export recovery incident

The first post-evaluation invocation of the frozen exporter failed before
writing any model file. Frozen `export.py` SHA-256
`fc012bb329ab0f18abc8b06f3146c9662e492f549f5c708fae300a889bd39f3d`
contains JSON's lowercase `false` in three Python metadata expressions. It
raised `NameError` after creating an empty `exports/` directory.

The frozen file was not edited. The separately named one-shot wrapper
`export_recovery_false_binding.py` (SHA-256
`947c7bec0b000e58d7541edef8a0d8e44be918d4282db1b8b161614ce563a315`)
verified that the directory existed and was empty, supplied only the missing
module binding `false = False`, removed that empty directory, and delegated to
the original export function. No training or evaluation was rerun.

The recovery produced all 36 fixed/best JSON exports. Export-manifest
self-hash: `9392ca84e95c6660df6c05d6756641046c228caa33ae6f88742a74ff6c312229`.

