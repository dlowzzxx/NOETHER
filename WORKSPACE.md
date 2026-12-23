# WORKSPACE.md — file ownership and placement

The NOETHER product repository is:

`C:\dev\BuildWeek\noether`

All plans, decisions, reviews, application/MCP source, tests, manifests, and checked-in evidence
belong inside that directory.

Read-only OWNER reference projects/corpus:

- `C:\dev\BuildWeek\Artemis-Sim`
- `C:\dev\BuildWeek\PINN`
- `C:\dev\BuildWeek\chats`
- `C:\dev\BuildWeek\AI-ORCHESTRATION-PLAYBOOK.md`

These are not subdirectories of the NOETHER repository and are not edited during the revamp.
Selected prior code/data enters only through `PROVENANCE.md`.

External generated evidence may live at:

`C:\dev\BuildWeek\noether-release-evidence`

It must be referenced from checked-in evidence with exact purpose/commit, and never treated as source
or silently included in a deployment.

Historical root scratch such as `.luna-verify-*`, `.verify-noether-*`, archives, logs, and the
empty `C:\dev\BuildWeek\.git` directory are not product inputs. Do not create another repository,
brain, review, or implementation file at the BuildWeek root. Cleanup is OWNER-approved housekeeping;
do not delete historical scratch during product work.

OWNER-owned untracked review files remain untouched unless explicitly authorized for commit. At
Reset-3 planning close these include reviews 021, 034, and 036.
