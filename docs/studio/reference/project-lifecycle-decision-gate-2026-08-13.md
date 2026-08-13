# Project lifecycle decision gate — 2026-08-13

_Status: reference audit and owner-decision gate. This is not build authority, an implementation order, or an approved roadmap change._

## Purpose

Before selecting or starting the next owner-approved phase or slice, determine whether Katib Studio's Document, Project, and `.ktb` lifecycle is safe and coherent enough to build on.

This gate preserves the current roadmap unless the owner explicitly approves resequencing. It begins with a repository checkpoint check, then a read-only evidence audit. It does not authorize implementation.

## Snapshot caution

At the observed Git snapshot, `main` still pointed to `c05383a`, and the prior run was **user-reported as finished but remained uncommitted**: **37 modified files and 14 untracked files**. That work appeared to improve `.ktb` completeness, the format-driven Timeline, Arabic matching, bounded back-catalogue import, and version comparison. None of those working-tree behaviors—or the run's completion—are accepted facts until they are reviewed, verified, and checkpointed.

Current files and Git state—not this dated snapshot or a previous chat—are the recovery authority.

## Gate 0 — establish an immutable starting point

Before auditing the lifecycle:

1. Record the current branch, commit, and complete worktree status.
2. Identify which files belong to the prior completed run and whether another session is still changing them.
3. Review and verify that run against its stated scope.
4. If it is complete and the session is authorized to checkpoint it, commit it separately before beginning this audit.
5. If it cannot be reviewed, remains mixed with unrelated work, lacks authorization to commit, or another session is active, stop and report the exact blocker.

Do not audit an unstable working tree as though it were a released design. Do not mix lifecycle edits into the prior run's checkpoint.

## Underlying intent

The writer should be able to begin immediately, organize work later, recover anything removed, and understand what a portable file contains without learning Katib-specific rules.

Projects should add useful shared context without becoming a required setup wizard or forced workflow stage. A document may remain in the implicit `Writing` scope indefinitely if the owner accepts that contract. Common writer, file-browser, and project-container conventions should be used. Format and product behavior must remain pack/data-driven rather than hardcoded.

The lifecycle promises must be distinct and honest:

- **Save** preserves the current working document.
- **Project membership** says where a document and its shared dependencies belong.
- **Duplicate or branch** creates a new working lineage with defined ancestry.
- **Delete, Trash, and Archive** have different recovery promises.
- **`.ktb` Project copy** and **whole-Library backup** have different scopes.
- **Production export** is a derived handoff, not an editable project backup.

## Authority to read

Read the Charter, roadmap, ADRs 0003, 0005, 0011, 0012, and 0013, surface brief 003, and the current implementation and tests.

ADR 0012 describes `.ktb` as a portable Project file and says a single document is a project of one. The reviewed snapshot appeared to contain an implicit `Writing` scope while the command labelled `Export project` assembled a whole-Library backup. That is a **hypothesis of contract drift**, not a final finding. Verify it at the stable checkpoint.

## Critical hypotheses to verify

Treat every item below as unconfirmed until its owning code path, persistence behavior, and tests have been inspected.

| Hypothesis | Why it matters | Minimum evidence |
|---|---|---|
| `Export project` writes the whole Library, Project records, and library-wide data | The label may promise a narrower portable unit than the file contains | Trace the command to serialization and inspect a round-trip fixture with two Projects |
| `.ktb` import preflights but writes across stores without one transaction or general rollback | A runtime failure may leave a partial additive import | Failure-injection test after at least one store write, followed by persisted-state inspection |
| Archive validation checks fields but not every aggregate relationship | Dangling document, Project, Section, Version, Take, Cut, Saved Line, or lineage references may pass | Invalid cross-reference fixtures for every transported entity type |
| New, Duplicate, Delete, or Export can use durable state while visible edits are dirty | The result may omit work or navigate away from it without a clear recovery promise | Exercise each action from a dirty editor and inspect active, saved, backup, exported, and reopened state |
| Rename persists the in-memory document but bypasses the normal Version-history checkpoint | Save state and History may disagree | Rename a dirty open document, reopen it, and compare Versions before and after |
| `StudioDocument.projectId` and `Project.documentIds` both claim membership | The two representations can diverge and make grouping, order, export, or deletion inconsistent | Trace create, move, delete, duplicate, import, export, and reorder writes to both fields |
| A writer cannot create or import directly inside a selected Project | Project membership becomes filing ceremony after creation rather than contextual work | Inspect all New/Import entry points and perform a Project-scoped walkthrough |
| Duplicate omits Project membership, beat-sheet/craft state, dependent stores, visible dirty state, or ancestry | A familiar Duplicate action may silently produce an incomplete copy | Compare every owned and referenced field/store between source and copy |
| Document deletion becomes permanently destructive after a short timer | The Charter's “nothing is lost” promise may not match routine deletion | Let Undo expire, reload, and inspect Document, Versions, Takes, Cuts, Saved Lines, and backups |
| The implemented default-`Writing` lifecycle conflicts with ADR 0012's project-of-one migration and `.ktb` semantics | Future Project Materials, terms, Deliverables, and Production Packets may attach to an ambiguous owner | Compare ADR text, core types, persistence schema, Library behavior, and archive format |

Also inspect how moving a document affects Project-shared Materials and any future Project-owned dependency. A move must not silently break, leak, or duplicate shared context.

## Evidence discipline

Keep these categories separate in the result:

- **Fact:** demonstrated by current code, tests, persisted data, or a fresh-browser walkthrough at the stable commit.
- **Inference:** a likely usability, integrity, or maintenance consequence of confirmed facts.
- **Owner decision:** a product contract evidence cannot choose.

Do not turn a source comment, old ADR, passing unit test, or prior chat claim into current product truth without checking the executable path it claims to describe.

## Sequencing rule

Recommend a bounded **Lifecycle Foundation Gate** before selecting or starting the next owner-approved phase or slice only if current evidence confirms one or more critical risks that can:

- lose, omit, or make visible work difficult to recover;
- make an archive contain a materially different scope from its label;
- produce contradictory Project membership or ordering;
- strand shared dependencies during move or duplicate;
- leave a failed import partially applied without a clear recovery path; or
- make future Project-level Materials, comments, terms, Deliverables, or Production Packets attach to an ambiguous owner.

If integrity is sound and the remaining gaps are only discoverability or convenience problems, preserve the roadmap and schedule lifecycle polish separately.

## Options

### Option A — bounded Lifecycle Foundation Gate before the next phase

Use only if a critical risk is confirmed. This is the recommended outcome under that condition.

Limit the slice to the smallest safe contract:

- one source of truth for membership, with ordering represented separately if needed;
- explicit dirty-state behavior for every lifecycle action;
- honest `.ktb` scope and label;
- safe Duplicate and Move semantics;
- archive aggregate validation plus failure/recovery behavior; and
- direct New/Import Document in a selected Project only if the chosen model requires it.

Do not expand this into a Library redesign or a general workflow system.

### Option B — preserve the roadmap and record bounded lifecycle debt

Use if the audit proves persistence and recovery are sound and the remaining gaps are convenience or naming issues. Continue the next scheduled phase, but record the exact debt and which later feature boundary must not depend on it.

### Option C — full lifecycle redesign now

This could include durable Trash, Archive, identity-aware merge/update, project dashboards, nesting, or a broad information-architecture change. Do not recommend it unless evidence proves Options A and B cannot make the model safe. It has the highest disruption and scope risk.

## Provisional model for the audit to test

This is a recommendation to evaluate, not an accepted decision:

- `Writing` is an implicit/default scope; an explicit Project is never required before writing.
- Every document resolves to exactly one scope.
- `document.projectId` owns membership. A Project-side ID list, if retained, owns order only and cannot independently claim membership.
- Global New Document creates in `Writing`; New Document inside a Project creates there directly.
- Import Document inside a Project targets that Project.
- Move to Project preserves document identity and all dependent state.
- Duplicate stays in the same scope, copies the visible working state, remints owned identities, starts a fresh history line, and records ancestry.
- One `.ktb` represents one selected Project copy. A whole-Library backup is a separate, clearly named operation.
- `.ktb` import supports **Add a Copy** first. Identity-aware Update Existing and merging are deferred.
- Ordinary Delete should eventually mean durable Trash; permanent erase belongs inside Trash.

## Owner decisions required

1. May a document remain in `Writing` indefinitely without an explicit Project?
2. Does one `.ktb` mean one Project, with whole-Library backup as a separate operation?
3. Is `document.projectId` the membership owner, with any Project-side IDs limited to ordering?
4. Should Duplicate stay in the same scope and copy the visible working state?
5. Should ordinary Delete move to durable Trash?
6. Is Add a Copy the only `.ktb` import mode for now?
7. When a document moves, should required Project-shared dependencies be copied, promoted to Library scope, or block the move?

The audit may recommend answers, but it must not silently choose them or implement them.

## Acceptance matrix for the audit result

| Area | Evidence required before calling it safe | Decision output |
|---|---|---|
| Git truth | Stable commit, clean or fully explained status, no overlapping live session | Auditable baseline named |
| Create/Open/Close | Dirty and clean paths checked in persistence and fresh browser | Recovery promise stated |
| Rename | Saved document, dirty flag, backup, and Version history checked | Rename contract stated |
| Duplicate/Branch | Visible state, IDs, Project scope, ancestry, and dependent stores compared | Copy-versus-branch contract stated |
| Move | Membership, order, shared dependencies, undo, save/reopen checked | Single ownership rule stated |
| Delete | Before timer, after timer, reload, and all dependent stores checked | Trash decision requested or safety proven |
| `.ktb` export | Two-Project fixture inspected field by field | Project-copy versus Library-backup promise stated |
| `.ktb` import | Validation, remapping, collision, injected failure, and post-failure state checked | Atomicity or recovery contract stated |
| ADR alignment | ADR 0012 compared with current domain and UI behavior | Keep, partially supersede if owner-approved, or defer recommended |
| Sequencing | Confirmed risks ranked by severity and dependency | Option A, B, or C recommended |

Passing automated checks is necessary but not sufficient for interaction, recovery, or archive claims. Use a fresh browser profile/tab when available and inspect persisted results after reload.

## Constraints for any later implementation

- Research familiar, established patterns before changing UI.
- Use existing Library, menu, inline rename, Move to, notice, command-registry, and persistence conventions.
- Respect ADR 0013's Navigator, Canvas/Lenses, Inspector, Shelf, and Deliverables homes.
- Do not add a wizard, dashboard, forced stage, nested-project system, mode, or new editor container.
- Do not hardcode behavior by format, Project name, or document type; packs and configuration remain data-driven.
- Preserve English/Arabic content and real bidi behavior.
- Prefer direct, reversible actions with honest labels.
- Reuse existing domain and storage primitives where they are sound; do not invent parallel ledgers or duplicate sources of truth.
- Add failure-path, persistence, and round-trip tests—not only happy-path component tests.
- A `.ktb` completeness claim requires export/import evidence from persisted state.
- Do not edit code, ADRs, or the roadmap during this audit.

If the owner accepts a lifecycle change, a new ADR may supersede only the affected portions of ADR 0012; do not rewrite ADR 0012's Decision or discard its unaffected constraints. Update the roadmap only after explicit owner approval.

## Stop conditions

Stop without lifecycle edits if:

- no stable checkpoint exists;
- the prior run cannot be safely reviewed and checkpointed;
- another session is changing overlapping files;
- current code contradicts the snapshot and the difference cannot be resolved read-only;
- a product choice materially changes the lifecycle model; or
- lifecycle stabilization would resequence the roadmap without owner approval.

The audit ends with one concise recommendation: continue the roadmap, or insert one bounded Lifecycle Foundation Gate first. It does not implement either outcome.

## Copy-ready launcher for the next session

```text
Continue Katib Studio in /Users/monzirbashir/Downloads/deewan-local.

This session is a repository-checkpoint check followed by a READ-ONLY Project lifecycle decision gate. Do not implement lifecycle changes, edit ADRs, or change the roadmap.

Read, in order:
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
11. docs/studio/reference/project-lifecycle-decision-gate-2026-08-13.md

First establish Git truth. Record the current branch, commit, and complete worktree status. The 2026-08-13 snapshot was main at c05383a with 37 modified and 14 untracked files from a reportedly completed run. Do not assume that state still exists or that it was accepted.

Identify and review the prior run. If it is complete, verified, and this session is authorized to checkpoint it, commit it separately. If it is mixed, unverifiable, lacks authorization to commit, or another session is active, report the exact blocker and stop. Do not mix lifecycle work into that checkpoint.

After a stable checkpoint exists, perform a read-only evidence audit to decide whether a bounded Project/Document/.ktb Lifecycle Foundation Gate must precede selecting or starting the next owner-approved phase or slice, or whether the roadmap can continue safely.

Inspect current code, tests, and persisted behavior for:
- global and Project-scoped document creation;
- the implicit Writing scope;
- Project membership and document ordering ownership;
- dirty-state behavior across New, Open, Close, Rename, Duplicate, Move, Delete, export, and import;
- what Duplicate preserves, what it omits, and where the copy lands;
- whether Delete is recoverable after its short Undo window;
- what Export project actually contains;
- .ktb aggregate validation, scope, round-trip completeness, ID remapping, collision behavior, partial-write behavior, and recovery;
- movement of documents that use Project-shared dependencies;
- current behavior versus ADR 0012.

Treat the concerns in the gate document as hypotheses, not conclusions. Separate confirmed facts, inferences, and owner decisions. Flag anything unusual, destructive, misleadingly labelled, contradictory, overengineered, hardcoded, or inconsistent with familiar professional-app conventions.

Deliver:
1. a plain-language lifecycle model of Library → Writing/Project → Document → save/archive/export;
2. an evidence-backed gap table with severity;
3. a recommendation: preserve the roadmap, or insert one bounded Lifecycle Foundation Gate first;
4. the smallest safe scope if stabilization is needed;
5. explicit owner decisions still required;
6. acceptance evidence and stop conditions for any later implementation.

Rules:
- Research familiar established patterns before recommending UI changes.
- Use common writer, file-browser, and project-container conventions.
- Do not invent a workflow, dashboard, wizard, mode, or container.
- Do not hardcode format, Project, or document behavior.
- Keep Projects optional and the writing canvas continuous/non-modal.
- Prefer direct reversible actions and honest labels.
- Treat .ktb Project copy, Library backup, save, production export, and handoff as separate promises unless evidence supports combining them.
- Preserve the current roadmap unless the owner explicitly approves resequencing.

Stop after the audit and recommendation. Do not implement.
```
