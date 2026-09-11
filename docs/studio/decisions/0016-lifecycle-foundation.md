# 0016 — Lifecycle foundation: ownership, copies, Trash, and portable Project copies

**Status:** Accepted (2026-08-13, owner-approved Lifecycle Foundation Gate). Narrowly supersedes only ADR 0012's lifecycle and portable-file scope where stated below. ADR 0011's explicit-save model and ADR 0013's workspace architecture remain unchanged. **ADR 0023** (2026-08-16) then superseded one rule this ADR shares with ADR 0012: a project is a workspace you open and work inside, not a shelf in the Library. The rest of this ADR stands. _(Supersession written back 2026-09-11, ADR 0221 rule 2.)_

## Context

The accepted implementation exposed several unsafe ambiguities: Project membership had two competing owners; lifecycle actions could omit visible unsaved work; Duplicate omitted working state; ordinary Delete became permanent; and “Export project” serialized the whole Library. Add-a-Copy import also wrote several stores sequentially without verified recovery.

## Decision

1. `StudioDocument.projectId` is the sole owner of Project membership. `Project.documentIds` is validated display order only: it contains each member once, contains no non-member, and appends any missing members without hiding or deleting documents.
2. Writing is the permanent optional default scope. A document may remain there indefinitely; Projects never become a setup gate, mode, or hierarchy.
3. Every lifecycle transition protects the visible working document synchronously before it can be replaced or hidden. Rename does not silently save unrelated prose. Duplicate and Project copy read the visible buffer when it is their source.
4. Duplicate remains in the same scope, remints document-owned identities, copies working attachments, starts a fresh History root, and records its source as ancestry.
5. Ordinary Delete moves the document and its document-owned recovery state to durable Trash. Restore is available there. Permanent erase exists only inside Trash; library-wide Saved Lines remain explicit independent copies.
6. One `.ktb` v1 file written by this build represents one selected Project copy. It contains only that Project, its ordered documents, Project-shared Materials, related History, Cuts, Takes, and Saved Lines. Whole-Library backup, rendered content export, and Deliverables are separate promises.
7. `.ktb` import is Add a Copy only. The complete aggregate is validated before writes; fresh identities are planned; a durable import journal records rollback state; every written category is read back before success; an interrupted or failed import is rolled back on the next recovery pass.
8. Moving a document preserves its identity and visible working state. A move is blocked when a document still points at Project-shared dependencies owned by the source Project. Those dependencies are never silently copied, promoted, leaked, or orphaned.

## Compatibility and consequences

- Existing documents without `projectId` remain in Writing without rewrite.
- Existing Project order lists are repaired losslessly from document-owned membership. Contradictory imported aggregates are rejected before writes.
- Older `.ktb` v1 files that unambiguously describe one Project remain readable. Ambiguous whole-Library v1 files are rejected rather than guessed into a different scope.
- The import journal is an implementation recovery mechanism, not a new user-facing mode or Library architecture.
- Archive UI, whole-Library backup design, identity-aware update/merge import, nested Projects, and shared-dependency promotion rules remain deferred.
