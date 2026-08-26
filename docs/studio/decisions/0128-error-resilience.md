# 0128 — Error resilience: the boundary and the loud failures

- **Status:** Accepted (2026-08-26). Unit 1 of the performance & resilience phase
  (ADR 0127).
- **Grounded by** [`../reference/perf-resilience-grounding-2026-08-26.md`](../reference/perf-resilience-grounding-2026-08-26.md)
  §3, itself grounded in [`../research/error-boundaries-and-recovery-ui.md`](../research/error-boundaries-and-recovery-ui.md).
  Implemented from the spec with no per-feature re-research; the async-save and
  export-path claims were each re-verified against the live code before being closed
  (CLAUDE.md's "verify before fixing" rule) — §"What the audit actually found" below.

## Context

The studio shipped with **zero React error boundaries anywhere** — a render fault in
any component blanked the whole page — and one confirmed async-save gap the phase's
own baseline named: `indexeddbRepo.ts`'s `save()` has no `try`/`catch` of its own. The
studio's async-failure surface (`errorNotice()`/`Notice`, `features/session/notice.ts`)
is already proven at 20+ sites in `StudioProvider.tsx`; this unit's job was to add the
ONE thing that was genuinely missing (a render-time boundary) and close the REAL
uncaught async/export paths, not to invent a second failure-handling mechanism.

## Decision

### 1. The boundary — `apps/studio/src/app/StudioErrorBoundary.tsx`

A hand-rolled class component (`static getDerivedStateFromError` + `componentDidCatch`
→ `console.error`), transcribed from the convergent real choice of BOTH Excalidraw's
`TopErrorBoundary.tsx` and tldraw's `RefreshErrorBoundary` — neither reaches for the
maintained `react-error-boundary` package, because both wanted bespoke fallback UI a
generic `FallbackComponent` prop buys nothing over.

**Placement** (`src/main.tsx`): OUTSIDE every provider, including `StrictMode` —
`<StudioErrorBoundary><StrictMode><PreferencesProvider><StudioProvider>…`. The spec's
own reasoning: the fallback must not depend on a provider that may itself be the thing
that crashed. This is the more conservative of the spec's two named options and matches
both real precedents' own literal placement (outside even their auth/config providers).

**The fallback UI** (`StudioCrashFallback`, same file): a heading, one honest sentence,
one Reload button (`window.location.reload()`) — nothing else. Styled with plain
`.studio-crash*` classes added to `apps/studio/src/app/styles.css` (imported globally
in `main.tsx`, before any provider) rather than `.ed-control`/`.new-start__primary`
(both live in screen-scoped stylesheets — `editor.css`/`library.css` — that are not
guaranteed loaded if the crash happens before that screen ever mounted); text roles
reuse `.w-page-title`/`.w-note`/`.w-note--loud` from `@katib/ui/type.css`, which is
also global and provider-free.

**The sentence, verified against the real save path before it was written** (not
assumed): *"Your last save is safe on this device. Reload the page — if you had typed
anything since, the studio will offer to bring it back."* True on two counts — an
explicit Save writes straight through to the durable store (ADR 0011,
`indexeddbRepo.ts`/`localStorageRepo.ts`), which a reload reads back unchanged; and any
typing since the last Save has its own separate net (`crashBackup.ts`'s per-edit
write), which `EditorPage.tsx` already offers to restore on the next load rather than
losing silently (its "Unsaved changes from a previous session were found… Restore"
banner) rather than recovering it automatically and silently. The sentence promises
exactly that — not more (a silent auto-recovery it does not do) and not less (only "the
last save" when unsaved typing also has a net).

**Not copied from Excalidraw, named so nothing is lost by omission (ADR 0008):** the
"clear local data and reload" escape hatch (OPEN-QUESTIONS §A16 — a multi-project
library is not a single-scene whiteboard, deferred to the owner rather than built
silently), the raw-`localStorage`-dump `<textarea>`, and the Sentry/GitHub-issue
integration (this studio has neither a reporting service nor a public issue tracker for
writers).

**Guard obligations:** `precedents.test.ts`'s `SURFACE_SUFFIX` regex does not match
`StudioErrorBoundary.tsx` (confirmed by reading the guard), so no census row is
mechanically required — a `Precedent:` line is in the file's own header comment anyway,
citing the research entry, per the spec's own recommendation. `vocabulary.test.ts`: the
fallback's copy was checked against the reserved-word table before shipping; it uses
none of `reel`/`thread`/`youtube`/`exposure`/`emphasis`/`backup` (the word "backup" is
reserved to the automatic-folder feature, ADR 0115 — the fallback says "save"/"restore"
instead, which is also the more accurate word for what's actually happening).

### 2. The async-save gap — what the audit actually found

The spec named `indexeddbRepo.ts`'s `save()` (`db.put` with no `try`/`catch`) as the
gap. Tracing every call site of `repository.save`/`projectsRepo.save` in
`StudioProvider.tsx`, `trashStore.ts` and `ktbArchive.ts` found the spec's own
diagnosis technically imprecise, stated honestly here: an `async` function with no
`try`/`catch` does not swallow a rejection — it propagates the rejection to whatever
awaits it, unchanged. Every real call site of `repository.save`/`projectsRepo.save`
already sits inside a caller's own `try`/`catch` or `.catch()` — the document-save path
(`save()`, `StudioProvider.tsx:~4050-4166`) already differentiates a
`QuotaExceededError` from every other failure (ADR 0112/0114, unchanged, confirmed
working, its own test suite `StudioProvider.storagePersistence.test.tsx` untouched and
still green).

**The REAL gap, found by finishing the trace:** `writeProject`
(`StudioProvider.tsx:1224-1243`, the background half of `commitEdit`'s project delta —
reached from `editProjectBrief` and from undo/redo over a Brief edit) caught EVERY
failure with the same fixed message, `'Sorry, that change to the project could not be
saved.'`, even a `QuotaExceededError` — the one background save path that did not tell
a full-storage failure apart from any other one. Fixed by extracting the document
path's own check into two module-scope names (`isQuotaExceededError`,
`QUOTA_EXCEEDED_MESSAGE`, `StudioProvider.tsx:315-328`) and using them at BOTH sites —
the project-save path gains quota-awareness, and the document-save path now reuses the
same literal text instead of a second copy of it that could drift.

**A second, genuinely uncaught path, found while tracing the same call sites — not
named in the spec, closed the same way:** `moveDocumentToProject`'s own "Undo" notice
action (`StudioProvider.tsx:~2862-2882`) ran `fileDocument(docId, from)` inside a bare
`void (async () => {…})()`, with no `try`/`catch` of its own and no catch anywhere
downstream — the surrounding `moveDocumentToProject`'s own `try` had already exited by
the time a writer clicks "Undo" later. A failed write there (a rejected
`repository.save`, a failed verification read) was a genuinely unhandled rejection: no
notice, and Undo silently did nothing. Fixed with the SAME message the move's own catch
already uses (`'Sorry, that document could not be moved.'`) — Undo is the identical
move in the other direction, so it earns the identical failure message, not an invented
third one.

**Confirmed already correct, not touched:** every other `repository.save`/
`projectsRepo.save` call site in `StudioProvider.tsx` (document create/promote/derive
at `:1731/1797/1879`, rename at `:2156/2167`, duplicate at `:2290`, project
create/rename/delete at `:2613/2694/2718/2771`, `fileDocument`'s own primary caller
`moveDocumentToProject` at `:2819`), `trashStore.ts`'s `restoreFromTrash` (caught by its
one caller, `:2099-2105`), and `ktbArchive.ts`'s import-time writes (`:1208/1243`,
inside the function's own try/rollback/re-throw, caught by its one caller,
`importKtbIntoLibrary`, `StudioProvider.tsx:~2522`).

### 3. The export/hand-off audit

**Closed — a real, uncaught path:** `PublishView.tsx`'s `run()` (`File ▸ Hand off`) had
no `try`/`catch` at all. `publishArchive` (`packages/core/src/publish.ts:1580`) can
throw (`throw new Error('Artifact "…" is in the packet but no recipe item claims it.')`
at minimum, confirmed by reading the function), and `downloadBytes`
(`shared/download.ts`) is a real DOM call (`Blob`, `URL.createObjectURL`, a synthesized
`<a>` click) that is not guaranteed never to throw. An unexpected failure below the
engine's own fail-closed `assembly.ok` refusal left `outcome` stuck at `'working'`
forever — the button reading "Making it…" with nothing telling the writer why. Fixed by
wrapping the whole body in `try`/`catch`, reusing the SAME `'refused'` outcome shape the
engine's own fail-closed path already renders (`PublishView.tsx:462-536`), with its own
honest reason (`'Sorry, something unexpected stopped it. Try again.'`) rather than a
second, invented failure surface. **This is a READ-ONLY export** — nothing on this path
ever writes to the source document, the project, or the durable save — verified true by
reading every function `run()` calls; the ADR states it because the spec asked the
audit to.

**Confirmed already handled, not touched:**
- **The `.ktb` export** (`ktbArchive.ts`'s `saveKtb()`, `:305-342`) — its own
  try/write/catch/0-byte-husk-cleanup shape, shipped 2026-08-24 (per its own header
  comment), confirmed by reading it: an aborted native Save dialog is a quiet no-op, a
  write failure after the dialog created the file removes the husk best-effort and
  falls back to a plain download so the copy still lands. Its one caller,
  `exportProject` (`StudioProvider.tsx:2362-2397`), wraps the whole call in `try`/`catch`
  with its own `errorNotice`.
- **The automatic backup engine** (ADR 0115) — `ktbArchive.ts`'s `writeKtbToDirectory()`
  (`:354-376`) deliberately does NOT swallow its own failure (unlike `saveKtb()`) — it
  rethrows so the caller can record it. Its two callers, `runBackupAfterSave`
  (`StudioProvider.tsx:2415-2472`) and `backupNow` (`:2473-…`), both wrap the write in
  `try`/`catch`, recording success/failure via `recordBackupSuccess`/
  `recordBackupFailure` (`backupFolderStore.ts`) rather than ever surfacing a failed
  BACKGROUND backup as if it were a failed SAVE (ADR 0011's own boundary, unchanged).
  `rotateProjectBackups` (`backupFolderStore.ts:192-211`) is deliberately best-effort
  and silent on its own failure, by design (a stale extra file is a smaller problem than
  a false failure notice on a backup that just succeeded) — confirmed as intentional by
  its own comment, not a gap.

## Tests

- `apps/studio/src/app/StudioErrorBoundary.test.tsx` (new, 5 tests) — a child that
  throws on render, wrapped in the boundary: children render untouched when nothing
  throws; the fallback renders with the Reload button present on a real throw; Reload
  calls `window.location.reload()` and nothing else; no "clear local data" button or
  `<textarea>` is offered; the fallback render is axe-clean (`expectAxeClean`, ADR
  0123). Expected `console.error` noise (React's own double-log plus this boundary's
  own) suppressed the same way `StudioProvider.pwaUpdate.test.tsx`'s registration-
  failure test already does.
- `apps/studio/src/features/session/StudioProvider.projectQuota.test.tsx` (new, 3
  tests) — the project-save path, same harness shape as
  `StudioProvider.storagePersistence.test.tsx` (a `MemoryProjects` repository whose
  next `save()` can be made to reject): a `QuotaExceededError` surfaces the SAME
  full-storage message the document path uses; a generic `Error` and a
  differently-named `DOMException` both keep the existing generic project message.
  Driven through the real public path, `editProjectBrief`.
- `apps/studio/src/features/session/StudioProvider.test.tsx` (+1 test) — the Move
  Undo's own write failure: a `FailingUndoDocuments` repository (same technique as the
  file's own pre-existing `FailingMoveDocuments`) fails the write back to the source
  project; asserts the document stays put and the writer is told, instead of an
  unhandled rejection and a silently dead Undo button.
- `apps/studio/src/pages/editor/publish/PublishView.failure.test.tsx` (new, 2 tests) —
  a SEPARATE file from `PublishView.test.tsx` so this file's own `downloadBytes` mock
  (made to throw) cannot leak into that file's thirty-odd success-path tests: the
  button un-sticks from "Making it…" and shows an honest reason; the failure reuses the
  same `'refused'`-outcome markup the engine's own fail-closed refusal renders (one
  `<li>` reason, not a second shape).
- `docs/studio/decisions` note: `standingProse.test.ts`'s line-keyed table for
  `PublishView.tsx`'s six unconditional `.w-note`s was updated for the +17-line shift
  `run()`'s new `try` wrapper caused — a mechanical consequence of the fix, not a new
  finding.
- Studio test count: **1740 → 1751** (+5 boundary, +3 project-quota, +1 move-undo, +2
  publish-failure).

## Honest limits

- The boundary catches render-time throws only. Async failures (a rejected `Promise`,
  an event-handler throw) are invisible to it by React's own design — confirmed
  settled, uncontested behaviour, not independently re-sourced — and are the studio's
  `errorNotice()`/`Notice` toast's job, unchanged and already proven at 20+ sites.
  `StudioErrorBoundary.tsx`'s own header states this so the next reader does not have
  to re-derive it.
- The "clear local data and reload" escape hatch is deliberately NOT built — recorded
  as an owner question, OPEN-QUESTIONS §A16, with the reasoning the spec itself named
  (a multi-project library is not a single-scene whiteboard) rather than decided
  silently either way.
- `standingProse.test.ts`'s line-number-keyed table is a real maintenance cost of any
  edit inside `PublishView.tsx` above line 544 — noted here in case a future pass
  wonders why an unrelated diff touched that file.

## Consequences

- The assessment's §8 "blank-page" family (a component fault losing the whole screen)
  is addressed.
- No `FR-U###` row moves — error resilience is not a recovered capability (ADR 0046's
  own reasoning, restated for this phase by ADR 0127).
- `isQuotaExceededError`/`QUOTA_EXCEEDED_MESSAGE` are now the studio's one shared
  quota-check; a THIRD save path added later should reuse them rather than writing its
  own inline check.
