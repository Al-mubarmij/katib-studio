# Project lifecycle audit — 2026-08-13

**Status:** Audit complete. The owner approved lifecycle stabilization as the next bounded run on 2026-08-13. Implementation has not started. The seven product-contract defaults below become approved only when the owner explicitly accepts them, including by pasting the launcher in `docs/studio/LAUNCHER-PROMPT.md` unchanged.

This is an evidence record and implementation acceptance contract, not a rewrite of ADR 0012, ADR 0013, or the roadmap. If the owner accepts a lifecycle contract that changes ADR 0012, add a narrowly superseding ADR; do not edit ADR 0012 in place.

## Audited checkpoint

- Branch: `main`
- Audit commit: `ca47937d80e6b5a29c7bf3d472ef9e67a28c7d66`
- Previous bounded implementation checkpoint: `c4bc50509e8e18df0a2ff81469b0221e8eca1d0e`
- Worktree: clean before and after the read-only audit
- Executable evidence: 401 core tests and 353 Studio tests passed; Studio and core typechecks, Studio lint, and `git diff --check` passed.
- Browser evidence: a fresh read-only walkthrough confirmed the exposed lifecycle commands and labels. No application data was created, edited, renamed, moved, deleted, imported, or exported.

Current files, Git state, and executable tests remain the recovery authority. Line numbers below identify the audited checkpoint and may move during implementation.

## Decision

Insert one bounded **Lifecycle Foundation Gate** before selecting or starting the next roadmap phase.

The sequencing rule is met because current evidence confirms that the implementation can:

- omit or lose visible unsaved work;
- export the whole Library under the label “Export project”;
- keep contradictory Project membership/order representations;
- duplicate a materially incomplete working document;
- partially apply a `.ktb` import without general rollback or reliable side-state verification; and
- leave future Project-shared Materials, terms, comments, Deliverables, or Production Packets without a safe movement and ownership contract.

## Plain-language lifecycle contract to implement

```text
Library
├── Writing — optional permanent home
└── Project — one explicit shared-context boundary
    └── Document — exactly one scope

Document lifecycle
├── Save — checkpoint the current document
├── Duplicate — a new document lineage in the same scope
├── Move — same identity; shared dependencies handled explicitly
├── Archive — retained but outside active work (deferred unless required)
└── Trash — recoverable ordinary deletion
    └── Erase permanently — explicit action inside Trash

Portable outputs
├── Project copy (.ktb) — one selected Project
├── Library backup — separate whole-Library promise
├── Content export — rendered manuscript, not editable backup
└── Deliverables / Production Packet — derived production handoff
```

Projects remain optional. A document may stay in Writing indefinitely. No wizard, forced stage, nested hierarchy, mode, dashboard, or new editor container is authorized.

## Confirmed gaps

| Gap | Severity | Evidence at the audited checkpoint | Consequence |
|---|---|---|---|
| “Export project” exports the whole Library | Critical | `apps/studio/src/shared/persistence/ktbArchive.ts:126-185`; `apps/studio/src/app/commands.ts:209-218`; `ktbArchive.test.ts:132-159` | A file presented as one Project can include unrelated Projects, documents, sources, History, Cuts, Takes, and library-wide Saved Lines. |
| Project export omits dirty visible work | Critical | `StudioProvider.tsx:1126-1144` exports from the repository rather than the active buffer | A successful archive can omit the words on screen without warning. |
| New and Delete can outrun crash backup | Critical | Backup is delayed in `StudioProvider.tsx:846-853`; New replaces the active document at `:855-878`; Delete closes it at `:982-1023` | A quick lifecycle action, or unavailable localStorage, can discard visible work. |
| Duplicate is incomplete and unexpectedly unfiled | Critical | `StudioProvider.tsx:1068-1104`; `packages/core/src/document.ts:255-299` | It copies last-saved prose, drops Project membership, beat-sheet/import facts, Takes, Cuts, History, dirty edits, and ancestry, then lands in Writing. |
| Delete becomes permanent after a short timer | Critical | `StudioProvider.tsx:944-960` and `:1014-1037` | Routine Delete removes the document, backup, History, Cuts, and Takes with no durable Trash. |
| “Permanent” erasure is not verifiable | High | Side-store deletion is best-effort; Saved Lines intentionally outlive source documents | A document can be unrecoverable in the UI while copied text or failed-to-clear state remains in browser storage. |
| `.ktb` import is non-atomic | Critical | `ktbArchive.ts:549-568` writes documents, side state, then Projects sequentially | A later write failure leaves a partial additive import with no recovery command. |
| Side-state failures can still report success | Critical | Versions, Cuts, Takes, and Saved Lines stores swallow localStorage failures; import performs no read-back verification | The UI can report success while History or recoverable writer state was omitted. |
| Aggregate validation is incomplete | High | `packages/core/src/ktb.ts:405-457` casts live documents, Project records, Project lists, and shared Materials after limited checks | Duplicate IDs, dangling lineage/promise/version references, or contradictory Project ownership can pass preflight. |
| Membership and order have competing representations | Critical foundation risk | `Project.documentIds` claims ordered grouping; live grouping uses `document.projectId`; normal create/move/delete does not maintain Project lists | Future Project-owned state cannot safely choose which representation is authoritative. |
| Rename silently becomes Save | High | `StudioProvider.tsx:1039-1066` saves the whole active buffer and clears dirty without the normal Save/History path | Durable document state and History can disagree; a metadata action commits prose. |
| Project-scoped creation is incomplete | Medium | Global New always targets Writing; back-catalogue import alone offers an explicit Project selector | This is filing friction, not by itself a data-integrity blocker. |
| Move has no Project-shared dependency contract | High, dormant | `Project.sharedMaterials` exists, while `StudioProvider.tsx:1313-1372` changes only `document.projectId` | Current Materials are document-local, but future Project-shared context would be silently crossed or stranded. |
| `.ktb` compatibility identity is weak | High | New optional state remains format v1; `KATIB_APP_VERSION` is fixed at `0.0.0` | An older v1 reader can accept a newer v1 file while ignoring newer writer state. |

## Smallest safe implementation scope

1. **One ownership rule**
   - `document.projectId` is the sole membership owner.
   - `Project.documentIds`, if retained, represents validated order only.
   - Repair or reject contradictory persisted/imported records without losing documents.

2. **One dirty-state policy**
   - Protect the current buffer synchronously before New, Open, Close, Delete, or another document replaces it.
   - Duplicate and Project copy use visible state.
   - Rename must not silently commit unrelated prose or bypass History.

3. **Complete, honest Duplicate**
   - Stay in the same scope.
   - Copy visible document state plus document-owned Materials/links, Promises, beat-sheet state, Takes, and Cuts.
   - Remint owned IDs, start a fresh History line, and record ancestry.

4. **Recoverable ordinary deletion**
   - Delete moves the document and dependent state to durable Trash.
   - Permanent erase exists only inside Trash and states what copied library-wide data remains.
   - Reuse the Library, existing rows/menus/notices, and persistence conventions; do not add a dashboard.

5. **Honest portable-file scope**
   - One `.ktb` is one selected Project copy.
   - Whole-Library backup is a separate future operation/contract, not “Export project.”
   - Content exports and future Deliverables stay separate.

6. **Aggregate-safe Add-a-Copy import**
   - Validate every transported identity and relationship before writing.
   - Stage all writes and either commit atomically or use a durable import journal with verified rollback/recovery.
   - Read back every category before reporting success.
   - Do not add Update Existing or merge.

7. **Dependency-aware Move**
   - Current document-local Materials move with the document.
   - Block movement across unresolved Project-shared references until a writer-approved copy/promotion rule exists.
   - Never silently copy, leak, or orphan shared context.

## Owner contract defaults

These are the audit’s recommendations. Pasting the saved launcher unchanged explicitly accepts them for the next bounded implementation run.

1. A document may remain in Writing indefinitely: **yes**.
2. One `.ktb` represents one Project: **yes**; whole-Library backup is separate.
3. Membership owner: **`document.projectId`**; any Project-side IDs are order only.
4. Duplicate: **same scope, visible state, all working attachments, fresh History, recorded ancestry**.
5. Ordinary Delete: **durable Trash**.
6. `.ktb` import mode for now: **Add a Copy only**.
7. Project-shared dependencies on Move: **block until explicitly resolved; never silently copy or promote**.

## Acceptance matrix

| Area | Required evidence before acceptance |
|---|---|
| Writing and contextual creation | Writing remains permanent and optional; global New targets Writing; Project-context New/import targets that Project without a setup gate. |
| Membership and order | Every document resolves to exactly one scope; ordering cannot contradict membership and survives save, move, export, import, and reload. |
| New/Open/Close | Clean and dirty paths inspect visible text, durable state, backup, notices, and reopened state. No transition can outrun protection. |
| Save and Rename | Document, dirty flag, backup, and History agree after success/failure; Rename does not commit unrelated prose. |
| Duplicate | Field-by-field and side-store comparison proves visible state, same scope, fresh IDs/History, ancestry, and no source mutation. |
| Move | Identity, membership, order, dirty buffer, Undo, reload, and every shared dependency are verified, including destination-write failure. |
| Delete/Trash | Verify immediate Undo, reload while trashed, restore, permanent erase, failed erase, and every dependent/copy store. |
| Project copy | A two-Project fixture proves only the selected Project and relevant dependencies/state are present, including dirty visible text. |
| `.ktb` validation | Invalid fixtures cover every duplicate ID, dangling reference, contradictory membership/order, version edge, and orphan side record. Rejection writes nothing. |
| `.ktb` recovery | Failure is injected after every write boundary. The result is fully committed or fully absent/recoverable after reload; success requires read-back. |
| Output separation | Save, Project copy, Library backup, content export, and Deliverables have distinct labels, sources, and tests. |
| EN/AR/accessibility | Arabic and mixed-bidi names/content survive every lifecycle action; keyboard paths and factual live-region notices are verified. |
| Integrated proof | Core and Studio suites, both typechecks, lint, `git diff --check`, and fresh-browser persisted walkthrough pass. |

## Implementation order

Keep the work bounded and reviewable:

1. Lock the accepted lifecycle contract in a new narrowly superseding ADR for the affected portions of ADR 0012.
2. Make membership/order invariants executable and add repair/rejection tests.
3. Centralize dirty-state transitions; correct Rename and Duplicate.
4. Add durable Trash using existing Library interaction grammar.
5. Make one-Project `.ktb` export and aggregate validation truthful.
6. Make Add-a-Copy import atomic or recoverable and verify every store.
7. Run the complete acceptance matrix and reconcile `HANDOFF.md`/`NOW.md` only after working evidence exists.

Do not edit the roadmap during this run. Do not broaden into Archive UI, whole-Library backup design, identity-aware archive merge, nested Projects, or new craft instruments.

## Stop conditions and unresolved risks

Stop and report the exact blocker if:

- the launcher’s seven defaults were changed or not explicitly accepted;
- the worktree is dirty or another task overlaps lifecycle/persistence files;
- atomic import requires a persistence migration larger than this bounded gate;
- existing Libraries or `.ktb` files contain contradictions that cannot be repaired losslessly;
- durable Trash requires a new Library architecture rather than extending the existing surface;
- any proposal recombines Save, Project copy, Library backup, content export, or Deliverables;
- failure injection, read-back, Arabic/bidi, keyboard, reload, or fresh-browser evidence is incomplete; or
- an accepted decision would require rewriting ADR 0012/0013 rather than narrowly superseding affected portions.

Known residual risks to keep visible:

- Older v1 archives may already contain ambiguous whole-Library scope or incomplete optional state.
- Current writer-state stores are split between IndexedDB and best-effort localStorage.
- Project-shared Materials exist in the type but not as a proven user workflow.
- `.ktb` is plain unencrypted JSON; honest scope is required before handoff.
