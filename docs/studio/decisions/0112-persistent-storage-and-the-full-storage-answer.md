# 0112 — Persistent storage, and the full-storage answer

**Status:** Accepted (2026-08-25). Unit 1 of the data-safety readiness phase (ADR 0111),
implemented exactly from the committed binding spec
[`../reference/data-safety-grounding-2026-08-25.md`](../reference/data-safety-grounding-2026-08-25.md)
§1 (persistent storage) and §5 (quota resilience), with sources in
[`../research/local-first-data-safety.md`](../research/local-first-data-safety.md) §1/§5. Amended by ADR 0248 (2026-09-26): `persist()` is asked for at each start on a signed-out device; a signed-in writer's projects are on their account.

## Context

The studio is local-first: every writer's work lives in this browser's IndexedDB and
nowhere else. Two related, unaddressed risks the deployment assessment named (§8 items 1
and 3): the studio never called `navigator.storage.persist()`, so its storage sat in the
browser's ordinary "best-effort" tier — eligible for storage-pressure eviction under the
same rules as any other site — and a save that failed because the browser's storage was
genuinely full looked, to the writer, exactly like any other save failure: the same
generic "could not be saved" text, with no hint that the fix is to free space or export a
copy. Both are answered by this unit; PWA installability, the honest status surface, and
the automatic safety copy are separate, later units (ADR 0111).

## Decision

**1. A small wrapper module,** `apps/studio/src/shared/persistence/storagePersistence.ts`,
one concern per file like its neighbors (`crashBackup.ts`, `verifiedLocalStore.ts`).
Two feature-detected primitives:

- `checkPersisted()` — a silent read of `navigator.storage.persisted()`. Never prompts.
- `requestPersist()` — the possibly-prompting `navigator.storage.persist()` call itself
  (Firefox shows a real permission dialog; Chrome and Safari decide silently).

Both report `boolean | 'unsupported'` (`StoragePersisted`) — feature-detected the same
way `shared/persistence/index.ts` feature-detects `indexedDB`, so a browser with no
Storage Manager API at all is never confused with "checked and denied." Layered on top,
`StoragePersistedStatus` adds `null` for "not yet checked" — the value `StudioProvider`
holds before the boot-time read resolves, modeled on `CrashRestore`
(`StudioProvider.tsx:260-265`)'s own reasoning: a small named type, not a bare boolean, so
every real state is representable.

**2. The boot-time check lives in `StudioProvider`, not `main.tsx`.** The spec named
`main.tsx` as the suggested call site but left the choice open ("pick whichever yields
the cleaner testable seam"). `main.tsx` has no test today and is exactly the kind of file
this codebase does not unit-test (it composes providers and mounts the tree); a mount-time
`useEffect` inside `StudioProvider` sits beside the file's own established boot-effect
idiom — `useEffect(() => { void refreshLibrary() }, [])`-shaped, immediately after it — so
it is reachable from the SAME headless-provider test harness every other provider behavior
already uses, with no new test infrastructure. It is silent by construction: it calls
`checkPersisted()` only, never `requestPersist()`.

**3. The one gesture-tied `persist()` request rides `save()`'s success path**
(`StudioProvider.tsx`, right after `setLastSavedAt`/`setSavedTick`, now at
`:3762-3772` — see `requestPersistOnce()`'s call site). This is both a real user gesture
(satisfying web.dev's "wrap it in a gesture") and the moment "critical user data" first
exists (satisfying web.dev's "when you save critical data") — the exact timing the
corpus entry's §1 recommends after correcting an earlier wrong assumption that real apps
call `persist()` unconditionally at boot (they do not; web.dev and Dexie both advise
against it).

The call is **fire-and-forget** (`void requestPersistOnce().then(setStoragePersisted)`),
never awaited inside `save()`. A Firefox permission dialog can sit unanswered for an
arbitrary time; awaiting it would hold the Save button in its `saving` state for exactly
that long, which is worse than the alternative (the state updates a tick later, once the
promise resolves). This mirrors an existing fire-and-forget-with-state-update idiom
already in this file (`writeProject`'s `void projectsRepo.save(project).catch(...)`).

**4. Gated to ONCE PER APP LIFETIME, via a plain localStorage flag**
(`katib.storage.persistRequested`, following `crashBackup.ts`'s `katib.backup.<id>`
key-prefix idiom) — not the spec's own suggestion of a flag inside "the same store the
boolean status lives in" (there is no such durable store here; the status is in-memory
React state, gone on reload, which is exactly why a flag has to live somewhere that
survives reload). **Open to owner override**: the spec itself rates this "moderate
confidence — reasoned from Dexie's 'don't nag' spirit, no source states a specific re-ask
cadence." A once-per-BROWSER-SESSION cadence was considered and rejected: it would
re-prompt a returning writer who dismissed Firefox's dialog once, which is precisely what
Dexie's own guidance warns against.

**5. The race the spec named — "what if the first Save happens before the boot check
resolves?"** — is answered exactly as recommended: `requestPersistOnce()` calls
`checkPersisted()` fresh every time, ignoring whatever the boot effect's own promise is
doing. If storage is already persisted, the request is skipped and that fact is recorded
— no flag is written, because there was nothing to gate. If the browser is unsupported,
likewise. Only when the fresh check reports `false` does the once-per-lifetime gate apply.

**6. Denial is recorded honestly, never re-asked in a loop.** `requestPersistOnce()`
returns whatever `persist()` actually resolves — `true` or `false` — and `StudioProvider`
stores it verbatim as `storagePersisted`. **Open to owner override**: no UI in this unit
surfaces that value yet (that is unit 3, the honest storage-status surface, ADR 0114);
this unit only makes the value exist and behave honestly once something does read it.

**7. Quota resilience — `StudioProvider.save()`'s catch block** (`:3786-3810`) changes
`catch {` to `catch (err) {` and branches on `err instanceof DOMException && err.name ===
'QuotaExceededError'`. That one condition gets its own notice text, chosen to say the
three things the spec required — the browser's storage for this site is full, the save
did not go through, and the way to protect the work right now:

> Sorry, this browser's storage for Katib Studio is full, so this change did not save.
> Your work is still here. Use File > "Copy this project to a file (.ktb)…" to protect
> it, then free up space or try a different browser.

The quoted command name is copied verbatim from `commands.ts:774`'s `file.exportProject`
label, and the `File > "…"` reference uses the plain, spaced `>` path separator ADR 0108
established for every rendered path string in this studio (not `▸`). Every OTHER error —
including a `DOMException` under any other name — keeps the pre-existing generic text
("Sorry, your changes could not be saved. Your work is still here.") and the same `Retry`
action shape; only the text (and, here, the same action) differs for the one named error.

**8. `indexeddbRepo.ts` needed no change.** The spec's §5 asked whether the
`DOMException` already propagates to the caller untouched — it does. `save()`
(`indexeddbRepo.ts:49-52`) has no `try`/`catch` of any kind, and `getDb()`'s `idb` wrapper
(`db.ts`) does not alter rejection values; a native `QuotaExceededError` reaches
`StudioProvider.save()`'s `catch` exactly as thrown. `crashBackup.ts`'s catch-all
(`writeBackup()`) is untouched, per the spec's explicit instruction: its "never break
editing, best-effort" posture is correct as-is and does not need to distinguish quota from
any other failure.

**9. Guard obligations checked, not assumed.** No `apps/studio/src/app/vocabulary.test.ts`
row: the new notice text and module introduce no reserved noun (no mention of "backup" —
that word is reserved for unit 4, ADR 0115 — and none of the five words already in the
table appear). No `precedents.test.ts` row: no new file matches
`(View|Lens|Window|Page|Panel|Dock|Reader|Tab)\.tsx$`; this unit added no UI surface at
all. No `patterns.test.ts` row: no JSX, no ARIA role, no interactive widget.

## Consequences

- A writer's storage is now marked persistent (where the browser grants it) after their
  first Save, silently and without nagging on repeat visits — the same mechanism that
  protects against storage-pressure eviction, though (per the corpus entry) NOT against
  Safari's separate seven-day usage-counter rule, which only installability (ADR 0113)
  answers.
- A full-storage save failure now tells the writer what actually happened and what to do,
  instead of the generic message that gave no next step beyond Retry (which cannot
  succeed while storage is still full).
- Nothing here changes what a Save means (ADR 0011) or adds a score/verdict (ADR 0004);
  `storagePersisted` is a plain three-state fact, not surfaced anywhere yet.
- Deliberately deferred to their own units: showing `storagePersisted` anywhere a writer
  can see it (ADR 0114), and the automatic `.ktb` safety copy (ADR 0115).
- Tests: `apps/studio/src/shared/persistence/storagePersistence.test.ts` (12, the module
  in isolation) and `apps/studio/src/features/session/StudioProvider.storagePersistence.test.tsx`
  (8, the provider wiring: boot populates state including `'unsupported'`; save asks
  once per lifetime and honors the flag across a second save and a fresh mount; an
  already-persisted result skips the request; denial is recorded as `false`; the quota
  notice is specific while every other failure keeps the generic one). Studio tests
  1588 → 1608; core tests unchanged at 1101.
