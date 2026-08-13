# Launcher prompt — Lifecycle Foundation Gate

Paste this unchanged to approve the seven recommended lifecycle defaults and start the next bounded implementation session.

```text
Continue Katib Studio in /Users/monzirbashir/Downloads/deewan-local.

This is the owner-approved bounded Lifecycle Foundation Gate. I approve the seven recommended lifecycle defaults in docs/studio/reference/project-lifecycle-audit-2026-08-13.md as the implementation contract:

1. A document may remain in Writing indefinitely.
2. One .ktb represents one Project; whole-Library backup is separate.
3. document.projectId owns membership; any Project-side document IDs are validated order only.
4. Duplicate stays in the same scope, copies visible working state and all working attachments, remints owned IDs, starts fresh History, and records ancestry.
5. Ordinary Delete moves to durable Trash; permanent erase exists only inside Trash.
6. Add a Copy is the only .ktb import mode for now.
7. A Move with unresolved Project-shared dependencies is blocked; dependencies are never silently copied, promoted, leaked, or orphaned.

Do not ask me to re-approve those defaults unless current repository evidence proves one cannot be implemented safely. If that happens, stop before changing the contract and show the exact conflict and smallest alternatives.

First establish Git truth:

- Record branch, commit, full status, and recent commits.
- The last audited immutable checkpoint was main at ca47937d80e6b5a29c7bf3d472ef9e67a28c7d66.
- The previous session may have left exactly these four documentation changes unstaged: docs/studio/HANDOFF.md, docs/studio/NOW.md, docs/studio/LAUNCHER-PROMPT.md, and docs/studio/reference/project-lifecycle-audit-2026-08-13.md.
- If and only if those are the complete changes, review the diff, stage only those four files, and create a separate documentation checkpoint commit named `docs(studio): record lifecycle foundation gate`. This prompt explicitly authorizes that one checkpoint. Confirm the tree is clean before implementation.
- If any other file is dirty, another task is active, or the documentation packet cannot be separated reliably, report the exact blocker and stop without editing.
- Do not infer accepted behavior from an earlier conversation or dated reference snapshot.

Read in order:

1. CLAUDE.md
2. docs/studio/HANDOFF.md
3. docs/studio/NOW.md
4. docs/README.md
5. docs/studio/product/CHARTER.md
6. docs/studio/decisions/0011-document-model-ids-save-persistence.md
7. docs/studio/decisions/0012-projects-and-ktb-portable-file.md
8. docs/studio/decisions/0013-studio-workspace-architecture.md
9. docs/studio/roadmap.md
10. docs/studio/surfaces/003-projects-library.md
11. docs/studio/reference/project-lifecycle-audit-2026-08-13.md

Implement only the saved audit’s “Smallest safe implementation scope,” in its stated order:

1. Add a new ADR that narrowly supersedes only the affected lifecycle/scope portions of ADR 0012. Do not rewrite ADR 0012 or ADR 0013.
2. Make document.projectId the single membership owner and make any Project-side document IDs validated order only. Repair or reject contradictions losslessly.
3. Centralize dirty-state behavior for New, Open, Close, Rename, Duplicate, Move, Delete, Project copy, and import. No lifecycle action may silently lose or omit visible work.
4. Make Duplicate complete and honest: same scope, visible state, working attachments, fresh IDs, fresh History, ancestry.
5. Add durable Trash using the existing Library, menus, rows, notices, command registry, and persistence conventions. Permanent erase belongs inside Trash.
6. Make one .ktb represent one selected Project copy. Do not expose the current whole-Library serializer as “Export project.” Keep Library backup, content export, and Deliverables separate.
7. Make Add-a-Copy import aggregate-valid and fully committed or fully recoverable. Validate every relationship, inject failure after every write boundary, verify rollback/recovery after reload, and read back every state category before reporting success.
8. Block Move when unresolved Project-shared dependencies would cross the ownership boundary.

Constraints:

- Do not edit the roadmap during this run.
- Do not add a dashboard, wizard, forced stage, nested-project hierarchy, mode, new editor container, Archive UI, whole-Library backup design, or identity-aware archive merge/update.
- Keep Projects optional and Writing non-modal.
- Preserve the continuous ProseMirror canvas and ADR 0013’s Navigator · Canvas/Lenses · Inspector · Shelf · Deliverables homes.
- Reuse current Library rows, inline rename, Move to, notices, menus, command registry, and persistence ports.
- Do not hardcode behavior by format, Project name, or document type.
- Preserve English, Arabic, mixed bidi, keyboard, and accessibility behavior.
- Prefer direct, reversible actions and honest labels.
- Treat Save, Project copy, Library backup, content export, and production Deliverables as separate promises.
- Preserve all unrelated user work in the checkout.

Acceptance is the matrix in docs/studio/reference/project-lifecycle-audit-2026-08-13.md. At minimum:

- Run invalid aggregate fixtures and failure injection after every import write boundary.
- Verify clean and dirty paths for New, Open, Close, Rename, Duplicate, Move, Delete/Trash, Project copy, and import.
- Use a two-Project fixture and inspect the .ktb field by field.
- Verify persistence and recovery after reload, not only in component state.
- Verify Arabic/mixed-bidi names and content, keyboard paths, and live notices.
- Run core and Studio tests, both typechecks, Studio lint, and git diff --check.
- Perform a fresh-browser functional walkthrough without relying on a hot-reloaded tab.

Stop conditions:

- Stop if the worktree is not clean after the explicitly authorized documentation checkpoint.
- Stop before changing the approved contract if evidence makes a default unsafe.
- Stop if atomic/recoverable import requires a persistence migration broader than the bounded gate; report the exact boundary and safest migration options.
- Stop if existing Libraries or .ktb files contain contradictions that cannot be repaired without loss.
- Stop if Trash requires a Library redesign instead of extending the existing interaction grammar.
- Stop rather than recombining Save, Project copy, Library backup, content export, or Deliverables.
- Do not call the run complete without the full acceptance evidence and a final clean reconciliation of HANDOFF.md and NOW.md.

Beyond the explicitly authorized documentation checkpoint above, do not stage, commit, or push unless I explicitly ask after reviewing the implementation and evidence.
```
