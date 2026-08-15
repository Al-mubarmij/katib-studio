# Launcher prompt — current Studio cold start

```text
Continue Katib Studio in /Users/monzirbashir/Downloads/deewan-local.

First establish live Git truth: record branch, HEAD, full status, and recent commits. Current files and executable evidence outrank this prompt and any earlier chat. If the tree is dirty, identify ownership and preserve unrelated work; do not fold it into this task.

Read in order:

1. CLAUDE.md
2. docs/studio/HANDOFF.md
3. docs/studio/NOW.md
4. docs/studio/FEATURE-REGISTER.md
5. docs/README.md
6. docs/studio/product/CHARTER.md
7. docs/studio/decisions/README.md and the ADRs relevant to the proposed work
8. docs/studio/roadmap.md
9. relevant surface brief and reference evidence only after the authority above

Treat ownership precisely:

- The Feature Register is the permanent identity and disposition ledger for recovered features. Never delete a `FR-U###` row.
- The roadmap sequences approved work; NOW states the active stop boundary; ADRs make decisions; the reconciliation report and archive are provenance.
- A recovered feature changes in the register and its owning roadmap/NOW/ADR record in the same commit. Run `pnpm run studio:feature-register` whenever one of those records changes.

The completed archive/revision loop comprises the state-integrity gate, thin format-driven Timeline, Arabic-correct matching (`FR-U170`), bounded TXT/Markdown back-catalogue import with unknown source trail (`FR-U128` and `FR-U261`), read-only version comparison (`FR-U177`), durable range comments (`FR-U039`, ADR 0019), and exact Material-passage ↔ manuscript-range pointers (ADR 0020). Held Beats is also shipped. Do not reopen or expand those claims without evidence.

The next owner-accepted high-ROI sequence is planning only, not standing implementation authorization, except that the owner has explicitly requested the bounded comment interaction correction recorded in NOW and ADR 0019:

1. Correct and fresh-browser-accept the `FR-U039` comment first-use journey. Inspect it against the Charter and familiar Word/Google Docs conventions; do not treat the existing command or automated tests as UI acceptance and do not expand into replies/collaboration.
2. One deterministic Production Packet — one format and one real recipient, a small preflight, and stale-output warnings.
3. `FR-U184`/`FR-U185` names/terms only if capacity remains.

When a new implementation is explicitly authorized, implement only the stated bounded item. Keep the continuous non-modal canvas, data-driven packs, English/Arabic/bidi and keyboard accessibility, and honest non-scored values. Do not introduce a craft-instrument expansion, a forced workflow, a dashboard, a mode, autonomous research, or a broader lifecycle/archive project unless separately authorized.

Before calling any work complete: run the scoped acceptance evidence, `pnpm run studio:feature-register` when applicable, relevant typecheck/lint/tests/build, `git diff --check`, and a fresh-browser walkthrough where UI changed. Reconcile HANDOFF and NOW with the accepted scope. Stage, commit, and push only when explicitly authorized.
```
