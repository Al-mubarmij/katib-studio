# Co-writing the whole project — grounding for T1 (T1-6)

The one grounding pass for T1-7 to T1-11 (ADR 0222 §5), run after the owner's ruling of 2026-09-23 that a guest opens the writer's whole project in the same studio (ADR 0235 §5). Three read-only passes ran in parallel on HEAD `564b60fa`, each by Claude Sonnet 5 as a subagent, each writing as it went; their files are kept here whole and in order. The precedent they read is in `research/guest-in-the-hosts-project.md` and `research/live-records-by-id.md`. What the plan takes from this file is decided in ADR 0235 §4 and §5, not here.

The main session checked these claims against the code before relying on them: the relay closes a sender's socket with 1009 on a frame over `LIVE_SESSION_LIMITS.maxFrameBytes`, 262,144 bytes (`apps/share/src/room.ts:262`, `packages/core/src/liveSession.ts:36`); the crash backup is one localStorage key per document id (`apps/studio/src/shared/persistence/crashBackup.ts:8-9`), so several unsaved documents can each be kept; switching documents while dirty writes that backup and nothing else (`StudioProvider.tsx:1768-1778`); a command's reason for being unavailable already has a home, `whyDisabled` (`apps/studio/src/app/commands.ts:278-288`).

- Part 1, storage: every record a project holds, every storage touch, the door's surface.
- Part 2, the provider: boot, what the provider holds, Save and dirty, external change, commands, the canvas seam, preferences.
- Part 3, the session: the co-writing code as built, the relay's limits, materials, record sizes.

---

Sonnet 5 (claude-sonnet-5)

# T1-6 grounding, part 1 of 3 — storage

**Provenance:** Sonnet 5 (claude-sonnet-5) · subagent · 2026-09-23

Scope: the project's contents and every touch of browser storage in the studio, as HEAD
stands today (main, HEAD at the start of this pass = `564b60fa`). Re-verifies
`reference/co-writing-grounding-2026-09-17.md` §A1, §A4 against HEAD rather than
copying it — see the note at the end of §1 and §2.

---

## 1. The project's contents

Two storage tiers exist, and they behave very differently:

- **Tier A — embedded in the `StudioDocument` object itself.** The manuscript, brief,
  materials, comments, keywords, links to materials, promises, held beats, packaging,
  deliverables, translations and a dozen smaller records are all plain fields on ONE
  object (`packages/core/src/document.ts:484` `StudioDocument`). They travel together:
  wherever the document is stored, all of them are; whenever the document is written,
  all of them are written; there is no way to read or write one without the rest.
- **Tier B — sibling records, each in its own store, keyed by document id (or
  library-wide).** Takes, Cuts, Versions and Saved Lines are NOT fields on
  `StudioDocument` — they live in their own localStorage keys, written and read on
  their own schedule, independent of the document's own Save.

### 1A. Fields embedded in `StudioDocument` (packages/core/src/document.ts:484)

All of these: belong to the document · are stored wherever the document is stored
(IndexedDB `documents` store, `indexeddbRepo.ts`, or the localStorage fallback
`katib.documents.v1`, `localStorageRepo.ts`) · are written only when the document
itself is written (see "when written" below the table, once, for the whole tier) ·
are read only when the document itself is read (`repository.get(id)`, whole-object,
no partial load) · carry no cap unless stated.

| Record | Type · file:line | Field on `StudioDocument` | Cap |
|---|---|---|---|
| The manuscript | `Section` · document.ts:131 | `sections` | no cap |
| Section keywords ("threads") | `string[]` on `Section` · document.ts:145 | `Section.threads?` | no cap |
| Brief | `Brief` · brief.ts:41 | `brief?` | no cap (bag of strings, one per pack-declared field id) |
| Materials | `MaterialItem` · document.ts:266 | `materials?` | no cap |
| — a material's sources | `MaterialSource` · document.ts:251 (nested in `MaterialItem.sources`) | — | no cap |
| Comments | `RangeComment` · document.ts:391 | `comments?` | no cap |
| Breath marks | `BreathMark` · breathMarks.ts:28 | `breathMarks?` | no cap |
| Links to materials (passage-to-passage) | `MaterialPassageLink` · document.ts:405 | `passageLinks?` | no cap |
| Passage keywords (marked passages) | `MarkedPassage` · document.ts:429 | `markedPassages?` | no cap (never empty per record — last keyword off a passage deletes it) |
| Material↔section links (coarse lineage) | `Lineage` · lineage.ts:31 | `links?` | no cap |
| Promises (setup/payoff) | `StoryPromise` · document.ts:314 | `promises?` | no cap |
| Kept promises (cross-document) | `KeptPromise` · document.ts:353 | `keptPromises?` | no cap |
| Held beats | `HeldBeat` · document.ts:376 | `heldBeats?` | no cap |
| Packaging (title/thumbnail/description/tags/pinned comment) | `Packaging` · packaging.ts:51 | `packaging?` | no cap |
| Deliverables (shot rows, on-screen text, shorts) | `Deliverables` · documentDeliverables.ts:330 | `deliverables?` | no cap |
| Runtime target | `RuntimeTarget` · targets.ts:52 | `target?` | value-capped (`MAX_TARGET_WPM=400`, `MAX_TARGET_MINUTES=600`, targets.ts:65/67) — not a record-count cap |
| Translations | `Translation` · translations.ts:30 | `translations?` | no cap on number of languages (deliberately unbounded, translations.ts:12) |
| Translator notes | `TranslatorNotes = Record<string,string>` · translatorNotes.ts:25 | `translatorNotes?` | no cap |
| Dismissed findings | `FindingDismissal` · findingDismissals.ts:82 | `dismissedFindings?` | no cap |
| Craft: Spark | `Spark` · craftInstruments.ts:55 | `spark?` | no cap |
| Craft: Worries | `Worry` · craftInstruments.ts:111 | `worries?` | capped, `MAX_WORRIES=200` (craftInstruments.ts:121, enforced craftInstruments.ts:145) |
| Craft: obvious takes | `string[]` | `obviousTakes?` | no cap |
| Craft: constraints | `ActiveConstraint` · craftInstruments.ts:312 | `constraints?` | no cap |
| Beat sheet ticks | `string[]` | `beatSheet?` | no cap |
| Copy-scaffold ticks | `Record<string,string[]>` | `scaffoldSheets?` | no cap |
| Section birth records (derived docs) | `SectionLink` · document.ts:122 | `sectionLinks?` | no cap |
| Ancestry, import record, sequence step | `DocumentAncestry` document.ts:437 · `importRecord` field document.ts:592 · `SequenceStep` (sequence.ts) | `ancestry?` / `importRecord?` / `sequenceStep?` | n/a (single value) |

**When Tier A is written** (all embedded fields ride along in the SAME call — there is
no autosave, ADR 0011): `repository.save(doc)` in
`apps/studio/src/features/session/StudioProvider.tsx`, called from: the explicit Save
(`save()`, StudioProvider.tsx:5349-5439, the durable write itself at :5364); a new
document (:2450); promoting a take/short to its own document (:2525); deriving a
document (:2619); renaming, which also stamps and re-verifies (:2870, rollback
at :2881); the tutorial's seeded first save (:3362); a sequence-step edit (:3819); and
landing an imported `.ktb` document (:3913). Every one of these is a real, immediate
`await repository.save(...)` — not deferred to a later explicit Save.

**When Tier A is read:** `repository.get(id)` returns the WHOLE document, every field
above, in one call — `indexeddbRepo.ts:48-51`, `localStorageRepo.ts:59-61`. There is no
partial or lazy load of a document once it is opened. `repository.list()` returns only
`DocumentSummary` (`persistence.ts:12`: id/title/formatId/status/updatedAt/wordCount/
projectId/ancestry/sequenceStep) so the Library can draw without loading every body
(`indexeddbRepo.ts:19-37`, `localStorageRepo.ts:31-49`).

### 1B. Sibling per-document records — own store, own write timing

| Record | Type · file:line | Belongs to | Stored | Written (trigger, file:line) | Read (when) | Cap |
|---|---|---|---|---|---|---|
| Takes (alternate section versions) + anchors | `Take` takes.ts:49 / `TakeAnchor` takes.ts:96, bundled as `DocTakes` takes.ts:104 | a document (keyed by `docId`) | localStorage `katib.takes.v1` (`takesStore.ts:17`) | immediately on every take action — add/choose/undo — `writeTakes(docId, takes)` at StudioProvider.tsx:1884, 2154, 5288; also settled on open, takesStore.ts's `settleTakes` (StudioProvider.tsx) | `readTakes(docId)` at document open | no count cap found |
| Cuts (removed sections, kept) | `Cut` · cutsStore.ts:38 | a document (keyed by `docId`) | localStorage `katib.cuts.v1` (`cutsStore.ts:25`) | immediately when a section is removed — `appendCutVerified(...)` at StudioProvider.tsx:4352 | `listCuts(docId)` when the Cuts tray opens / doc opens | `MAX_CUTS_PER_DOC = 50` (cutsStore.ts:28), oldest dropped |
| Versions (restorable snapshots) | `DocumentVersion` · version.ts:11 | a document (keyed by `docId`) | localStorage `katib.versions.v1` (`versionsStore.ts:12`) | tied to the SAME `repository.save()` sites as Tier A — `appendVersion(...)` at StudioProvider.tsx:2872, 3914, 5377, 5584 (and versionsStore.ts:58) | `listVersions(docId)` when History opens | `MAX_VERSIONS_PER_DOC = 50` (versionsStore.ts:15), oldest dropped — **each entry carries a full `structuredClone` of the WHOLE `StudioDocument`** (`version.ts:38,59`, field `snapshot`), so up to 50 full document copies accumulate per document |

### 1C. Library-wide / project-wide records

| Record | Type · file:line | Belongs to | Stored | Written (trigger, file:line) | Read (when) | Cap |
|---|---|---|---|---|---|---|
| Project (incl. `sharedMaterials: MaterialItem[]`) | `Project` · project.ts:19 | itself (a project) | IndexedDB `projects` store (`db.ts:29`/`indexeddbRepo`-style in `projectsStore.ts:29-44`) or localStorage `katib.projects.v1` (`projectsStore.ts:27,46-77`) | `projectsRepo.save(project)` — StudioProvider.tsx:1717, 2382, 3281, 3432, 3456 | `projects.list()` at boot (`refreshProjects`) | no cap on `documentIds` or `sharedMaterials` count |
| Saved lines | `SavedLine` · craft.ts:268 | a document (`docId` field), but the STORE is library-wide, one key for the whole library | localStorage `katib.savedLines.v1` (`savedLinesStore.ts:16`) | immediately when the writer saves/unsaves a line — StudioProvider.tsx:4026, 4040, 4050 | `readSavedLines()` when the craft drawer / Saved Lines view opens | `MAX_SAVED_LINES = 200`, GLOBAL across the whole library (craft.ts:281, enforced craft.ts:313) |

### 1D. Trash (documents and projects)

| Record | Type · file:line | Belongs to | Stored | Written (trigger, file:line) | Read (when) | Cap |
|---|---|---|---|---|---|---|
| Trashed document | `TrashRecord` · trashStore.ts:17 (bundles a full document clone + its versions + cuts + takes) | a document | localStorage `katib.trash.v1` (trashStore.ts:15) | `moveToTrash(document, repository, deletedAt)` — trashStore.ts:85-107, called from the studio's delete-document action | `listTrash()`/`trashSummaries()` when Trash opens — trashStore.ts:35,56 | no cap; every trashed document is kept until permanently erased |
| Trashed project | `ProjectTrashRecord` · projectTrashStore.ts:45 (the project + two id lists — live docs trashed with it, docs already in Trash) | a project | localStorage `katib.projectTrash.v1` (projectTrashStore.ts:15) | `moveProjectToTrash(...)` — projectTrashStore.ts:127-155 | `listProjectTrash()`/`projectTrashSummaries()` — projectTrashStore.ts:82,90 | no cap |

### 1E. Machine/writer-local records that gate or shadow project data

Not project content by themselves, but each one either holds a COPY of project data
for safety, or gates where real project bytes get written.

| Record | Type · file:line | What it is | Stored | Written (trigger, file:line) | Read (when) | Cap |
|---|---|---|---|---|---|---|
| Crash backup | `Backup{doc, backedUpAt}` · crashBackup.ts:11 (full `StudioDocument` clone) | writer-local safety net, per document | localStorage `katib.backup.<id>` (crashBackup.ts:8-9) | debounced 400ms after every dirty edit — StudioProvider.tsx:2397-2402 (the effect) → crashBackup.ts:17-27 (`writeBackup`); also on `beforeunload` (StudioProvider.tsx:2179) and inside the `protectVisibleWork` guard before any lifecycle action that could hide work (StudioProvider.tsx:1768-1778, write at :1771) | offered as a "restore a newer backup?" choice when the document is opened | one key per doc id, overwritten each time — no cap |
| Remembered backup-folder handle | `StoredBackupHandle` · db.ts:37 (`FileSystemDirectoryHandle` + `grantedAt`) | the writer's OWN machine permission — never project content | IndexedDB `backupHandle` store, one fixed row (db.ts:32-34,54-57,80-85) | `storeBackupHandle(handle, grantedAt)` — backupFolderStore.ts:110-113, when the writer picks a folder | `loadBackupHandle()` — backupFolderStore.ts:115-119, at Preferences open / automatic-backup boot | single fixed row |
| Last-backup status | `LastBackupRecord` · backupFolderStore.ts:239 | status facts (timestamps, reasons) about a project's protective copies — not the bytes | localStorage `katib.autobackup.<projectId>` (backupFolderStore.ts:248-249) | `recordBackupSuccess`/`recordBackupFailure` — backupFolderStore.ts:273-293 | `getLastBackupRecord(projectId)` — backupFolderStore.ts:251-258, by the Preferences pane | one record per project, overwritten |
| Import journal | `ImportJournal` · ktbImportJournal.ts:19 (doc/project ids **plus full snapshots of `versions`/`cuts`/`takes`/`savedLines`** at the moment an import starts) | a TRANSIENT, whole-library-scoped bundle — genuinely holds a slice of project data while in flight | localStorage `katib.ktb-import-journal.v1` (ktbImportJournal.ts:17) | `writeImportJournal(journal)` — ktbImportJournal.ts:28-30, before an "Add a Copy" `.ktb` import begins | `readImportJournal()`/`hasPendingKtbImport()` — ktbImportJournal.ts:32-34,43-46, at boot; cleared via `clearImportJournal()` when the import finishes or rolls back | no cap — this is the one place a whole slice of Tier-B state (not just one document's) sits in ONE localStorage value at once |

### Notes

- **Document content is checkpointed only at explicit save-like actions** (ADR 0011,
  no autosave) — but every Tier-A field rides along in that ONE `repository.save()`
  call, so a comment, a material, a brief line, a translation are all exactly as
  "saved" or "unsaved" as the manuscript text is.
- **Takes, Cuts and Saved Lines are NOT gated by the document's Save at all** — they
  write to their own localStorage key the instant the writer acts (§1B/§1C above).
  A guest's take/cut/saved-line action would reach storage sooner than a guest's typed
  edit to the manuscript would (which waits for the writer's own explicit Save,
  ADR 0011/ADR 0235 §5's "the writer's Save is the only save").
- **Versions are tied to the SAME save cadence as the document**, and each one is a
  full clone of the whole document — the heaviest record per save event.
- **Re-verifying `co-writing-grounding-2026-09-17.md` §A4 against HEAD:** its claim of
  "at least eight further sites" calling `repository.save` beyond the traced `save()`
  callback is confirmed and now countable exactly — eight sites (StudioProvider.tsx:
  2450, 2525, 2619, 2870, 2881, 3362, 3819, 3913) plus the explicit `save()` itself
  (:5364), nine in total, unchanged in location since 2026-09-17 (line numbers match
  exactly). Its crash-backup finding (StudioProvider.tsx:2397-2402) also matches
  exactly at HEAD. What §A4 did NOT cover, and this pass adds: Takes/Cuts/Saved-Lines
  write on their own schedule, independent of Save (not just "the crash-backup path,"
  as §A4's own conclusion singled out) — this is a second, separate way a guest's
  browser could write host data before Save if the door does not also wrap
  `takesStore`/`cutsStore`/`savedLinesStore`, not only `crashBackup`.

---

## 2. Every storage touch

Grep basis: `localStorage`, `sessionStorage`, `indexedDB`, `caches`, `navigator.storage`,
File System Access (`showDirectoryPicker`/`showSaveFilePicker`/`showOpenFilePicker`/
handles), service-worker registration, `document.cookie`, `BroadcastChannel`, across
`apps/studio/src` and `packages/*/src`, excluding `*.test.*`. `sessionStorage`,
`document.cookie` and data-carrying `BroadcastChannel`: **zero hits anywhere** in either
tree.

### `apps/studio/src/shared/persistence/*` (the existing near-door)

| File:line | R/W | What | Project data or writer's own |
|---|---|---|---|
| db.ts:67-89 | infra | opens the one IndexedDB `katib-studio` (stores: `documents`, `projects`, `backupHandle`) | infra (declares the schema both repos below use) |
| indexeddbRepo.ts:43 `db.getAll(DOCUMENTS_STORE)` | R | every document (for summaries) | project |
| indexeddbRepo.ts:50 `db.get(DOCUMENTS_STORE, id)` | R | one whole document | project |
| indexeddbRepo.ts:54 `db.put(DOCUMENTS_STORE, doc)` | W | one whole document | project |
| indexeddbRepo.ts:58 `db.delete(DOCUMENTS_STORE, id)` | W | one document | project |
| localStorageRepo.ts:20,28 `localStorage['katib.documents.v1']` | R/W | the whole document map (fallback adapter) | project |
| projectsStore.ts:33,37,41 `db.getAll/put/delete(PROJECTS_STORE)` | R/W | projects | project |
| projectsStore.ts:48,56 `localStorage['katib.projects.v1']` | R/W | projects (fallback) | project |
| trashStore.ts:28,32 `localStorage['katib.trash.v1']` | R/W | trashed documents + their versions/cuts/takes | project |
| projectTrashStore.ts:69,73 `localStorage['katib.projectTrash.v1']` | R/W | trashed projects | project |
| cutsStore.ts:118,127,202,206 `localStorage['katib.cuts.v1']` | R/W | cut sections | project |
| takesStore.ts:21,30,76,80 `localStorage['katib.takes.v1']` | R/W | takes/anchors | project |
| versionsStore.ts:27,50,132,136 `localStorage['katib.versions.v1']` | R/W | version snapshots | project |
| savedLinesStore.ts:21,42 `localStorage['katib.savedLines.v1']` | R/W | saved lines | project |
| crashBackup.ts:20,37,48 `localStorage['katib.backup.<id>']` | R/W | full document clone | project (writer-local safety copy) |
| backupFolderStore.ts:112,117,123 `db.put/get/delete(BACKUP_HANDLE_STORE)` | R/W | a `FileSystemDirectoryHandle` | writer's own (machine permission) |
| backupFolderStore.ts:203,210 `directory.keys()`/`removeEntry()` | R/W | filenames in a REAL folder on disk (rotation) | project (the `.ktb` files themselves) |
| backupFolderStore.ts:253,262 `localStorage['katib.autobackup.<projectId>']` | R/W | backup status facts | writer's own (about a project, not its content) |
| storagePersistence.ts:43-51,54-62,113-123 `navigator.storage.persisted/persist/estimate()` | R | feature queries, no document data | n/a |
| storagePersistence.ts:66,74 `localStorage['katib.storage.persistRequested']` | R/W | one boot flag | writer's own |
| verifiedLocalStore.ts:3,10 generic `localStorage.getItem/setItem` | R/W | infra helper used by the stores above (cuts/takes/versions/saved-lines/trash/import-journal "verified" variants) | infra |
| ktbImportJournal.ts (via verifiedLocalStore, plus :37,45 `removeItem`/`getItem`) `localStorage['katib.ktb-import-journal.v1']` | R/W | ids + full versions/cuts/takes/savedLines snapshot, transient | project (transient) |
| ktbArchive.ts:313-344 `showSaveFilePicker`/`handle.createWritable/write/close` | W | the WHOLE library or one project, serialized `.ktb` text | project — leaves the browser's storage model entirely (writer's real disk) |
| ktbArchive.ts:357-379 `writeKtbToDirectory` (`directory.getFileHandle`/`createWritable`) | W | same, to the remembered backup folder, no dialog | project |
| ktbArchive.ts:386-403 `showOpenFilePicker`/`handle.getFile().text()` | R | a `.ktb` file the writer picks | project (incoming) |
| index.ts:21 `typeof indexedDB !== 'undefined'` | feature-detect | which adapter to use | n/a |

### `apps/studio/src` outside `shared/persistence`

| File:line | R/W | What | Project data or writer's own |
|---|---|---|---|
| app/SmallScreenGate.tsx:35,45 `localStorage['katib-studio.wall-language']` | R/W | the phone-wall's chosen language | writer's own |
| features/preferences/preferences.ts:262-263,274-275 `localStorage['katib.preferences']`, `['katib.editor.editorWidth']` | R/W | pace defaults, right-click behaviour, theme, editor width | writer's own — the file's own header states this explicitly: "Preferences are NOT part of a document, a project or a `.ktb`" (preferences.ts:37-40) |
| pages/editor/CraftTab.tsx:222,241 `localStorage['katib.craft.v1']` | R/W | which craft-drawer sub-tab/template/act-count is open | writer's own (view state, not document data — file's own comment, CraftTab.tsx:178-181) |
| pages/editor/EditorPage.tsx:475,484 `localStorage['katib.editor.savedLayout']` | R/W | which panels are open/closed | writer's own |
| pages/editor/EditorPage.tsx:492,503 `localStorage['katib.editor.leftWidth'/'rightWidth'/'shelfHeight'/'besideWidth']` (generic `readSize`/`writeSize`, keys at EditorPage.tsx:321-324, call sites :1815-1829) | R/W | docked-panel pixel sizes | writer's own |
| shared/download.ts:55-70 `URL.createObjectURL`/`<a download>`/`URL.revokeObjectURL` | W (transient) | project content, serialized (export bytes) | project — see §5, this is a Blob-URL download path, not a storage write, but it is a place project bytes leave the tab outside the persistence port |
| shared/pwa/registerStudioSw.ts:34 `registerSW()` (virtual:pwa-register → `navigator.serviceWorker.register`) | infra | registers the app-shell service worker | not project data (app shell only, see §5) |
| pages/preferences/PreferencesWindow.tsx | calls `backupFolderStore`'s picker/permission/handle functions | UI wiring only, no new storage of its own | n/a |

`app/StudioErrorBoundary.tsx`'s one `localStorage` hit is a comment naming a feature
that was deliberately NOT built (a raw-dump `<textarea>`, lines 30-34) — confirmed by
reading the file: **no actual storage touch there.**

`main.tsx` itself touches no storage directly; it calls `createRepository()` and
`createProjectRepository()` (see §3) — re-verifying `co-writing-grounding-2026-09-17.md`
§A1: **still true at HEAD**, `apps/studio/src/main.tsx` has no router and no
`window.location.search`/`.hash` read (confirmed by reading the file fresh this pass).

### `packages/*/src`

Two hits total, both comments, neither a real touch:
`packages/core/src/takes.ts:35` ("the app layer (`takesStore.ts`) owns the localStorage
side") and `packages/core/src/documentDeliverables.ts:1257` ("The Cuts tray PERSISTS
(localStorage) …"). **No package under `packages/*/src` touches browser storage
itself** — core stays a pure domain layer, exactly as `persistence.ts`'s own header
claims (persistence.ts:1-6). This matters for the door: the port (`DocumentRepository`/
`ProjectRepository`) already lives in core, storage-free; every real touch is in
`apps/studio/src`.

### `features/cowriting/` (T1's own engine)

Confirmed clean: `grep -rl "localStorage|indexedDB|shared/persistence"` over
`apps/studio/src/features/cowriting` returns one hit, `react/GuestApp.tsx`, and it is
a comment stating the guard, not a touch: "imports nothing from `shared/persistence`,
and touches no browser storage — guarded statically and at [test time]"
(GuestApp.tsx:8). Re-verifies ADR 0235's T1-3 claim.

### Workbox / the PWA service worker (not application code, flagged for §5)

`apps/studio/vite.config.ts:31-69` configures `vite-plugin-pwa`'s `generateSW` to
precache the build's own JS/CSS/HTML/PNG/WOFF2 and two Google Fonts origins into the
Cache Storage API, under Workbox's own cache names (`google-fonts-stylesheets`,
`google-fonts-webfonts`). This is real `caches.*` usage on the origin, but it is
generated code the studio's own source never calls directly, and it holds only the
app shell and fonts — never project data. See §5.

---

## 3. The door's surface

Grouped by store. **Every SYNCHRONOUS function is marked ⚠ SYNC** — none of these can
be answered by a network round-trip to another tab without either becoming async (a
call-site change everywhere it is used) or being pre-fetched and cached before the
guest needs it.

### `DocumentRepository` (packages/core/src/persistence.ts:42-51) — ASYNC throughout

```ts
export interface DocumentRepository {
  list(): Promise<DocumentSummary[]>
  get(id: string): Promise<StudioDocument | undefined>
  save(doc: StudioDocument): Promise<void>
  delete(id: string): Promise<void>
}
```
Two implementations, same shape: `createIndexedDbRepository()` (indexeddbRepo.ts:39-61)
and `createLocalStorageRepository()` (localStorageRepo.ts:51-75), chosen by
`createRepository()` (index.ts:20-23). Called throughout `StudioProvider.tsx` (the
create/rename/derive/promote/sequence/import/explicit-save sites listed in §1A).

### `ProjectRepository` (packages/core/src/persistence.ts:63-73) — ASYNC throughout

```ts
export interface ProjectRepository {
  list(): Promise<Project[]>
  save(project: Project): Promise<void>
  delete(id: string): Promise<void>
}
```
Two implementations: `createIndexedDbProjectRepository()` / `createLocalStorageProjectRepository()`
(projectsStore.ts:29-77), chosen by `createProjectRepository()` (projectsStore.ts:85-90).

### `cutsStore.ts` — ⚠ ALL SYNCHRONOUS

```ts
export function previewOf(body: string): string                                    // pure, no I/O
export function makeCut(docId, section, cutAt, atIndex?, heldBeats?, comments?,
  links?, passageLinks?, deliverables?, breathMarks?): Cut                          // pure, no I/O
export function appendCut(cut: Cut): void                          // ⚠ SYNC — writes localStorage
export function appendCutVerified(cut: Cut): void                  // ⚠ SYNC — write + read-back verify, throws on mismatch
export function listCuts(docId: string): Cut[]                     // ⚠ SYNC — reads localStorage
export function removeCut(cutId: string): void                     // ⚠ SYNC
export function removeCutVerified(cutId: string): void             // ⚠ SYNC
export function clearCuts(docId: string): void                     // ⚠ SYNC
export function readCutsState(): Record<string, Cut[]>             // ⚠ SYNC
export function writeCutsStateVerified(state): void                // ⚠ SYNC
export function replaceCutsVerified(docId, cuts): void             // ⚠ SYNC
export function replaceCutsVerifiedAtomic(docId, cuts): void       // ⚠ SYNC
```
Called from StudioProvider.tsx:4352 (`appendCutVerified`, mid-edit, section removal —
a direct-manipulation gesture the writer expects to feel instant) and from the Cuts
tray UI (`listCuts`) whenever it renders.

### `takesStore.ts` — ⚠ ALL SYNCHRONOUS

```ts
export function readTakes(docId: string): DocTakes                         // ⚠ SYNC
export function writeTakes(docId: string, takes: DocTakes): void           // ⚠ SYNC
export function clearTakes(docId: string): void                            // ⚠ SYNC
export function readTakesState(): Record<string, DocTakes>                 // ⚠ SYNC
export function writeTakesStateVerified(state): void                       // ⚠ SYNC
export function writeTakesVerified(docId: string, takes: DocTakes): void   // ⚠ SYNC
export function lostTakesMessage(count: number): string                    // pure, no I/O
```
`readTakes(docId)` is called on every document open (settling/re-anchoring) and
`writeTakes` on every take action (StudioProvider.tsx:1884, 2154, 5288) — these fire
mid-gesture, not at Save.

### `versionsStore.ts` — ⚠ ALL SYNCHRONOUS

```ts
export function appendVersion(v: DocumentVersion): void
export function listVersions(docId: string): DocumentVersion[]
export function listAllVersions(): DocumentVersion[]
export function getVersion(id: string): DocumentVersion | undefined
export function updateVersionNote(id: string, note: string): void
export function updateVersionLabel(id: string, label: string): void
export function clearVersions(docId: string): void
export function readVersionsState(): Record<string, DocumentVersion[]>
export function writeVersionsStateVerified(state): void
export function replaceVersionsVerified(docId, versions): void
```
All ⚠ SYNC. `listVersions(docId)` is read by the History panel on open; `appendVersion`
fires inside the same save-adjacent sites as §1B.

### `savedLinesStore.ts` — ⚠ ALL SYNCHRONOUS

```ts
export function readSavedLines(): SavedLine[]                              // ⚠ SYNC
export function writeSavedLines(lines: readonly SavedLine[]): void         // ⚠ SYNC
export function writeSavedLinesVerified(lines: readonly SavedLine[]): void // ⚠ SYNC
```

### `trashStore.ts` — MIXED

```ts
export function listTrash(): TrashRecord[]                                                // ⚠ SYNC
export function trashSummaries(): TrashSummary[]                                          // ⚠ SYNC
export async function moveToTrash(document, repository, deletedAt): Promise<void>          // async (calls repository)
export async function recoverTrash(repository): Promise<void>                              // async
export async function restoreFromTrash(id, repository): Promise<void>                      // async
export function eraseTrashPermanently(id: string): void                                    // ⚠ SYNC
```

### `projectTrashStore.ts` — MIXED

```ts
export function listProjectTrash(): ProjectTrashRecord[]                                   // ⚠ SYNC
export function projectTrashSummaries(): ProjectTrashSummary[]                             // ⚠ SYNC
export async function moveProjectToTrash(project, documents, keptInTrashIds,
  repository, projects, deletedAt): Promise<void>                                          // async
export async function recoverProjectTrash(projects): Promise<void>                         // async
export async function restoreProjectFromTrash(id, repository, projects): Promise<void>     // async
export function eraseProjectPermanently(id: string): void                                  // ⚠ SYNC
export function trashedProjectIds(): Set<string>                                           // ⚠ SYNC
```

### `crashBackup.ts` — ⚠ ALL SYNCHRONOUS

```ts
export function writeBackup(doc: StudioDocument, backedUpAt: string): boolean  // ⚠ SYNC — returns success/failure immediately
export function readBackup(id: string): Backup | null                          // ⚠ SYNC
export function clearBackup(id: string): void                                  // ⚠ SYNC
```
Called from a debounced `useEffect` mid-typing (StudioProvider.tsx:2397-2402) — this
is the tightest-loop synchronous write in the app: it fires 400ms after every dirty
keystroke.

### `verifiedLocalStore.ts` — ⚠ ALL SYNCHRONOUS (the shared primitive underneath most of the above)

```ts
export function readJsonStrict<T>(key: string, fallback: T): T   // ⚠ SYNC
export function writeJsonVerified<T>(key: string, value: T): void // ⚠ SYNC — throws if read-back doesn't match
```

### `ktbImportJournal.ts` — ⚠ ALL SYNCHRONOUS

```ts
export function writeImportJournal(journal: ImportJournal): void // ⚠ SYNC
export function readImportJournal(): ImportJournal | null        // ⚠ SYNC
export function clearImportJournal(): void                       // ⚠ SYNC
export function hasPendingKtbImport(): boolean                   // ⚠ SYNC — read on every boot
```

### `backupFolderStore.ts` — MIXED

```ts
export function hasDirectoryPickerSupport(): boolean                                        // ⚠ SYNC (feature-detect only)
export async function pickBackupDirectory(): Promise<BackupDirectoryHandle | 'unsupported' | 'cancelled'>  // async
export async function queryBackupPermission(handle): Promise<FileSystemPermissionStateValue> // async
export async function requestBackupPermission(handle): Promise<FileSystemPermissionStateValue> // async
export async function storeBackupHandle(handle, grantedAt): Promise<void>                    // async
export async function loadBackupHandle(): Promise<StoredBackupHandle | null>                 // async
export async function clearBackupHandle(): Promise<void>                                     // async
export async function rotateProjectBackups(directory, projectTitle, keep?): Promise<void>    // async
export async function writeAndRotateBackup(directory, bundle, projectTitle, iso): Promise<void> // async
export function getLastBackupRecord(projectId: string): LastBackupRecord                     // ⚠ SYNC
export function recordBackupSuccess(projectId, at, origin, folderName?): void                // ⚠ SYNC
export function recordBackupFailure(projectId, at, reason): void                             // ⚠ SYNC
export function isBackupReminderDue(record, nowIsoStamp): boolean                            // pure, no I/O
export function describeAutomaticBackup(status, record): string                              // pure, no I/O
```

### `storagePersistence.ts` — ASYNC throughout (all `navigator.storage.*` calls)

```ts
export async function checkPersisted(): Promise<StoragePersisted>
export async function requestPersist(): Promise<StoragePersisted>
export async function requestPersistOnce(): Promise<StoragePersisted>
export async function readStorageEstimate(): Promise<StorageEstimateResult>
```

### `ktbArchive.ts` — ASYNC for anything touching disk; the assembly functions are async too (they read the repository)

```ts
export async function exportProjectToKtb(repository, opts): Promise<KtbBundle>
export async function exportLibraryToKtb(repository, opts): Promise<KtbBundle>
export async function saveKtb(bundle, suggestedName): Promise<boolean>
export async function writeKtbToDirectory(bundle, directory, fileName): Promise<void>
export async function pickAndReadKtb(): Promise<string | null>
export async function recoverPendingKtbImport(...): Promise<...>
export async function importKtbIntoLibrary(...): Promise<...>
export function remapImportedDocument(...): ...                    // pure, no I/O
export { suggestedKtbFileName } from './ktbFileName'                // pure, no I/O
```

### Outside `shared/persistence` — writer's-own UI state, ⚠ ALL SYNCHRONOUS

```ts
// preferences.ts
export function readPreferences(): StudioPreferences   // ⚠ SYNC
export function writePreferences(preferences): void    // ⚠ SYNC
// CraftTab.tsx (module-private)
function readView(): CraftView                         // ⚠ SYNC
function writeView(view: CraftView): void               // ⚠ SYNC
// EditorPage.tsx (module-private)
function readSavedLayout(): LayoutState | null           // ⚠ SYNC
function writeSavedLayout(layout: LayoutState): void     // ⚠ SYNC
function readSize(key, fallback, lo, hi): number          // ⚠ SYNC
function writeSize(key, value): void                      // ⚠ SYNC
// SmallScreenGate.tsx (module-private)
function initialLang(): WallLang                          // ⚠ SYNC
function rememberLang(lang): void                          // ⚠ SYNC
```
None of these is called from outside its own file/folder today — they are not part of
the cross-module "door" surface a guest's tab would need, but they DO run inside the
same tab and the same render path, so a door built only around `DocumentRepository`/
`ProjectRepository` would leave every one of these untouched (correctly — they are
writer's-own, see §4).

**Summary count:** of every exported read/write function found across
`shared/persistence/*` plus the module-private UI-state readers/writers, the ASYNC
ones are exactly: `DocumentRepository` (4), `ProjectRepository` (3),
`backupFolderStore.ts`'s directory/handle/permission functions (7 of its 13 exports),
`storagePersistence.ts` (4), `ktbArchive.ts`'s disk-touching functions (5), and the
async halves of `trashStore.ts`/`projectTrashStore.ts` (3 each). **Every other
storage-touching function in the app — cuts, takes, versions, saved lines, crash
backup, the verified-write primitive, the import journal, the trash/project-trash
list-and-summarise reads, and every writer's-own UI-state store — is synchronous.**
That is the greater part of the surface by function count.

---

## 4. Where the writer's own data and the project's data share one store

Checked every localStorage key and IndexedDB store found in §2 for mixed content.
**No single key mixes a writer preference with project content** — the split is
clean key-by-key. What DOES sit adjacent, worth naming so a door's boundary is drawn
in the right place:

- **`katib.autobackup.<projectId>`** (backupFolderStore.ts:248-249, `LastBackupRecord`)
  is keyed BY a project id, and is read by the same Preferences pane that shows the
  project's own name — but the value itself is only status facts (timestamps, a
  reason string, a folder name), never project bytes. It is writer's-own machine
  state ABOUT a project, not project content, and a door that swaps the writer's
  project door for a guest's would correctly leave this one behind (a guest has no
  local backup folder to report on).
- **`katib.ktb-import-journal.v1`** (§1E) is the one record that genuinely BUNDLES
  writer-local bookkeeping (which import is in flight) together with a real slice of
  project data (full `versions`/`cuts`/`takes`/`savedLines` snapshots) in one
  localStorage value, for the duration of an interrupted `.ktb` import. It is not a
  mixed KEY in the sense the question asks (one key holding one preference plus one
  piece of project data), but it is the one place project data and pure
  transaction-bookkeeping share one JSON blob — flagged so a door does not assume
  "whole-key" splitting is always enough.
- **`StoredBackupHandle`** (IndexedDB `backupHandle` store) holds a real
  `FileSystemDirectoryHandle` — a capability grant to the writer's own disk — which is
  as purely writer's-own/machine-local as anything in the app; it happens to sit in
  the SAME IndexedDB database as `documents`/`projects` (db.ts's one `katib-studio`
  database, three stores), so a door drawn at "the database" rather than "the store"
  would wrongly hand a guest a channel to ask about the writer's own folder
  permission. The existing code already separates it correctly by STORE
  (`BACKUP_HANDLE_STORE` vs `DOCUMENTS_STORE`/`PROJECTS_STORE`), which is the
  granularity a door needs to preserve.
- **Preferences (`katib.preferences`, `katib.editor.editorWidth`) and every UI-layout
  key** (`katib.craft.v1`, `katib.editor.savedLayout`, `katib.editor.leftWidth` etc.,
  `katib-studio.wall-language`) are cleanly writer's-own by the code's own stated
  intent (preferences.ts:37-40 says so explicitly) and touch no project field at all.

---

## 5. Surprises

Things that would let project data reach a guest's disk (or leave the tab) that a
door wrapping only `DocumentRepository`/`ProjectRepository`/the stores in §3 would miss:

1. **Downloads bypass the persistence port entirely.** `shared/download.ts:54-83`
   (`downloadFile`/`downloadBytes`) builds a `Blob`, calls `URL.createObjectURL`,
   synthesises an `<a download>` click, then `URL.revokeObjectURL` — no
   `DocumentRepository` call anywhere in that path. It is called from
   `StudioProvider.tsx`, `shared/persistence/ktbArchive.ts` (the manual `.ktb` export,
   `saveKtb`), `pages/editor/deliverables/ScreenNotesView.tsx`,
   `pages/editor/publish/PublishView.tsx` (the Publish archive — a real ZIP of the
   whole hand-off packet, built from `publishArchive`/`assembleProductionPacket`,
   confirmed by its own imports, PublishView.tsx:1-30), and
   `pages/editor/deliverables/DeliverablesView.tsx`. **Any File-menu command that
   triggers one of these hands the browser a file to save, independent of whatever
   storage door the studio builds.** If a guest keeps the same File menu (ADR 0235 §5
   says a guest gets the writer's own commands), a guest could still save project
   bytes to their own disk this way even if every localStorage/IndexedDB call is
   routed through one door — this is a gap the door alone cannot close; it needs a
   command-level decision (grey the export/download commands for a guest, or accept
   the risk).
2. **The File System Access save/open dialogs are a second, separate route to real
   disk**, already used for the manual `.ktb` export/import (`ktbArchive.ts:313-403`)
   and the automatic backup folder (`backupFolderStore.ts`) — these do not touch
   `localStorage`/`indexedDB` at all, so a door defined only in terms of "storage
   APIs" would not even see them as storage. They are real project-bytes-to-real-disk
   paths and belong in the same inventory as the downloads above.
3. **The PWA service worker (Workbox, via `vite-plugin-pwa`) opens the Cache Storage
   API on its own** (`vite.config.ts:31-69`) — this is a library opening a storage API
   the studio's own source never calls directly. Checked and CLEAR: it precaches only
   the build's own JS/CSS/HTML/PNG/WOFF2 and two Google Fonts origins, never anything
   from `DocumentRepository`/`ProjectRepository` — confirmed by reading the
   `globPatterns`/`runtimeCaching` config in full. Not a leak, but worth naming
   because `caches.*` IS touched in this app, just never with project data.
4. **`idb` (the only IndexedDB-opening library in `apps/studio/package.json`) opens
   exactly the one database this grounding already covers** (`katib-studio`, three
   stores) — checked the dependency list for `localforage`/`dexie`/other
   IndexedDB-wrapping libraries; none found. `fake-indexeddb` is test-only
   (`devDependencies`).
5. **No module-level (outside-any-function) mutable cache of document or project
   content was found** anywhere in `shared/persistence/*` — `db.ts`'s `dbPromise`
   (db.ts:65) memoises a CONNECTION, never content. The only place project data sits
   in memory outside the two repositories is ordinary React state in
   `StudioProvider.tsx` (`activeDocument`, `projects`, etc.) — ADR 0235 §5's own plan
   ("everything in the tab's memory behind the same provider") already accounts for
   this; it is not a storage leak, just the thing the provider legitimately holds
   while the tab is open.
6. **`BroadcastChannel` is unused anywhere in the app** — a genuinely clean answer,
   not a gap: multiple open tabs of the studio today do not coordinate at all, so
   there is no existing cross-tab channel the co-writing engine could be confused
   with or accidentally piggyback on.

---

## What the build must cover

- **Every Tier-A field (brief, materials, comments, keywords, links, promises, held
  beats, packaging, deliverables, translations, craft instruments, and the rest) rides
  inside the ONE `StudioDocument` object** (§1A) — a door around `repository.get`/
  `repository.save` covers all of them at once; there is no way to expose "just the
  manuscript" without also deciding what to do with the other twenty-odd fields on the
  same object.
- **Takes, Cuts, Versions and Saved Lines are NOT part of `StudioDocument`** (§1B/§1C)
  — they are four more stores a door must wrap separately, each with its own key,
  its own read/write timing, and (for Takes/Cuts/Saved-Lines) a write that happens
  mid-gesture, not at Save.
- **Almost every one of those four stores' own read/write functions is
  SYNCHRONOUS** (§3) — `readTakes`, `writeTakes`, `listCuts`, `appendCutVerified`,
  `listVersions`, `appendVersion`, `readSavedLines`, `writeSavedLines`,
  `readCutsState`/`writeCutsStateVerified`, and their siblings all return their value
  immediately, in the same tick, from the caller's point of view. A guest's tab
  cannot answer a synchronous call over a network relay — each of these call sites
  either needs to become async (touching every caller) or needs its data pre-fetched
  into the guest's own in-memory copy before the guest can act at all.
- **`writeJsonVerified` (verifiedLocalStore.ts:8-14) reads its own write back and
  throws if it does not match** — several callers (`appendCutVerified`,
  `writeTakesVerified`, `restoreFromTrash`, `restoreProjectFromTrash`) depend on this
  synchronous, same-tick guarantee to prove a write landed before proceeding. A door
  that turns these writes into a round trip to another tab changes what "verified"
  can mean.
- **`repository.get(id)` returns the WHOLE document in one call, with no partial
  load** (§1A) — this is good news for "send the project": there is no lazy
  sub-loading to replicate. But Takes/Cuts/Versions/Saved-Lines are fetched through
  FOUR SEPARATE calls, not bundled with the document fetch — a guest arriving needs
  all four, not just `repository.get`.
- **`DocumentVersion.snapshot` is a full clone of the whole document, up to 50 per
  document** (§1B) — the single heaviest record in the project; any door that
  eagerly sends "everything" needs to reckon with N documents × up to 50 full
  document clones each.
- **`katib.ktb-import-journal.v1` can hold a real slice of project data (all
  versions/cuts/takes/savedLines) transiently, in one blob, outside any per-document
  key** (§1E/§4) — a door keyed purely by document id would miss this record's
  contents while an import is interrupted.
- **Downloads and the File System Access save/open dialogs are project-bytes-leave-
  the-tab paths that never call `DocumentRepository`/`ProjectRepository` at all**
  (§5.1–5.2) — a storage door does not see them, so covering "nothing reaches a
  guest's disk" needs a separate decision about which File-menu commands a guest may
  even invoke, not just a storage seam.
- **`StoredBackupHandle` (the writer's own folder permission) lives in the SAME
  IndexedDB database as `documents`/`projects`, separated only by object-store name**
  (§4) — a door must split at the store, not the database, or a guest's "door" could
  end up able to ask about the writer's own backup-folder grant.
- **The cowriting engine (`features/cowriting/`) already imports nothing from
  `shared/persistence` and touches no storage** (§2, re-verified) — the door work is
  additive to what T1-3 already built, not a retrofit of the engine itself.


---

# Grounding part 2/3 — StudioProvider, T1-6

## 1. Boot and routing

**This part of the prior grounding (A1) is now stale.** As of 2026-09-17 A1 said main.tsx had no code reading `?together=`. That changed with T1-3 (landed 2026-09-17, same day, later commit): main.tsx now DOES read the URL, before any provider exists.

`apps/studio/src/main.tsx` (77 lines, read in full):
- Line 27: `const liveLink = parseLiveLink(window.location.href)` — parses `?together=<sessionId>#<key>` via `@katib/core/liveSession`.
- Lines 29-44: if `liveLink` is set, the app renders a **completely separate tree**: `StudioErrorBoundary > StrictMode > SmallScreenGate > Suspense > GuestApp` (lazy-loaded from `./features/cowriting/react/GuestApp`). No `PreferencesProvider`, no `StudioProvider`, no `createRepository()` call at all — the writer's repository is never constructed for a guest boot (main.tsx:29-44, comment lines 23-26 make this isolation claim explicit: "a guest must never touch the writer's own library (isolation by construction)").
- Lines 46-77 (else branch, the writer's normal boot): `const repository = createRepository()` (line 47, IndexedDB-or-localStorage adapter, ADR 0011), then renders `StudioErrorBoundary > StrictMode > PreferencesProvider > StudioProvider(repository) > SmallScreenGate > App` (lines 49-76). This is the same fixed tree the prior grounding found, unchanged for a non-link URL.

There is still **no router** (React Router, wouter, etc.) anywhere in the writer's tree. `App.tsx` (11 lines, read in full) is unchanged from the prior grounding: `export function App() { return <AppShell /> }`, with the same comment: "Non-modal (ADR 0003)... state-based switching keeps the skeleton boring."

**Library vs. editor is a plain state field, not a route.** `AppShell.tsx:582,586` (and `apps/studio/src/features/session/StudioProvider.tsx:350,1387`): `StudioProvider` holds `const [view, setView] = useState<StudioView>('library')` where `type StudioView = 'library' | 'editor'` (line 350). `AppShell` reads `studio.view === 'editor'` twice: once to decide whether to render `<MenuBar>` at all (line 582 — the library gets no menu bar, ADR 0138) and once to choose `<EditorPage>` vs `<LibraryPage>` (line 586).

**Call chain, writer opens a project then a document, each file:line:**
1. Writer clicks a project card on `LibraryPage` → (library UI calls) `studio.openProject(projectId)`.
2. `openProject` (`StudioProvider.tsx:3409-3418`): finds the project's first document in order (`documentsInProjectOrder(projectId)[0]`, line 3411) and, if one exists, calls `openDocument(first.id)` (line 3416). If the project is empty it shows a notice and stops (lines 3412-3415) — it "adds no new opening machinery" (comment, lines 3401-3407).
3. `openDocument` (`StudioProvider.tsx:2669-2705`): guards unsaved work (`protectVisibleWork`, line 2670), loads the full document from the repository (`repository.get(id)`, line 2673), migrates legacy shapes (line 2688), reads the crash backup for this id (`readBackup(id)`, line 2691), resets the undo history and takes (lines 2693-2697), sets `activeDocRef.current` and `setActiveDocument(doc)` (lines 2698-2699), sets `lastSavedAt`, `dirty=false`, `backup` (lines 2700-2703), and finally `setView('editor')` (line 2704) — this is the one line that actually switches the shell from the library screen to the editor screen.
4. `activeProject` (`StudioProvider.tsx:5710-5717`, a `useMemo`) is derived FROM `activeDocument`, not tracked separately: it reads `projectIdOf(activeDocument)` and looks the project up in the `projects` list. There is no separate "open project" state — "which project" is always a read of "which document is open."
5. Opening a *document* directly (e.g. from a project's internal tree, not the library) goes straight to step 3 (`openDocument`), skipping `openProject` entirely.

**What the app would need to open straight into one project's editor with no library step:** a place to read a project id (or a document id) from the URL before/alongside `createRepository()` — `main.tsx`'s guest branch (lines 29-44) is the closest existing precedent for "branch before any provider exists," though that branch skips `StudioProvider` entirely. For a writer or guest to land inside one project's editor within the *normal* provider tree, the missing piece is: (a) a signal read at boot (main.tsx, before or inside `StudioProvider`) naming which project/document to open, and (b) a call into `openDocument`/`openProject` before first render settles on `view === 'library'` — today `view` always starts at `'library'` (StudioProvider.tsx:1387) with no seam that overrides the initial value from outside.

## 2. What the provider holds in memory

Two IndexedDB object stores (`katib-studio` DB, `apps/studio/src/shared/persistence/db.ts:26-32`, v3 schema) back nearly everything: `documents` and `projects`, plus a single-row `backupHandle` store (db.ts:29-33). `DocumentRepository` (the `documents` store, or `localStorageRepo.ts` fallback) is injected as `repository`; a second, separate `ProjectRepository` (`projectsRepo`, StudioProvider.tsx:1373-1376) covers `projects` — created inside the provider via `createProjectRepository()` unless a test injects one. Several other records live in their OWN localStorage keys, siblings of each other, each with its own try/catch posture (never throws, never blocks editing):

| localStorage key | file | what |
|---|---|---|
| `katib.backup.<docId>` | `shared/persistence/crashBackup.ts:8-9` | one crash-backup doc per document id |
| `katib.takes.v1` | `shared/persistence/takesStore.ts:16` | all documents' takes, one map |
| `katib.savedLines.v1` | `shared/persistence/savedLinesStore.ts:16` | library-wide "saved lines" (craft drawer) |
| `katib.cuts.v1` | `shared/persistence/cutsStore.ts:25` | cuts, `Record<string, Cut[]>` keyed by document id (`cutsStore.ts:116-125`) |
| `katib.versions.v1` | `shared/persistence/versionsStore.ts:12` | document version history |
| `katib.trash.v1` | `shared/persistence/trashStore.ts:15` | deleted documents |
| `katib.projectTrash.v1` | `shared/persistence/projectTrashStore.ts:15` | deleted projects |

**comments, materials, links (lineage), promises, keptPromises, heldBeats, breathMarks, passageLinks, markedPassages, translations are NOT separate stores** — they are optional fields directly on `StudioDocument` (`packages/core/src/document.ts:484-741`, e.g. `comments?: RangeComment[]` line 507, `materials?: MaterialItem[]` line 527, `translations?: Translation[]` line 741) and are persisted as part of the one `repository.save(doc)` call, in the `documents` IndexedDB store, along with the section text itself. **The project brief and keywords/lexicon are fields on `Project.metadata`**, read via `projectBriefOf`/`projectLexiconOf` (StudioProvider.tsx:1533, 1598-1601) and saved through `projectsRepo.save`, not a separate store.

State inventory, `apps/studio/src/features/session/StudioProvider.tsx`:

**useState (project/document data and its loading state):**
- `documents: DocumentSummary[]` (1377) — library summaries, loaded by `refreshLibrary()` (2193-2205) from `repository.list()` (2197); runs once on mount (2208-2210) and again after every mutating action (create/save/delete/etc. each call `refreshLibrary()`).
- `trashedDocuments` (1378), `trashedProjects` (1380) — from `trashSummaries()`/`projectTrashSummaries()` (localStorage), read inside `refreshLibrary()`.
- `projects: Project[]` (1383) — loaded by `refreshProjects()` (2374-2388) from `projectsRepo.list()` (2379); runs once on mount (2391-2393) and after mutations.
- `activeDocument: StudioDocument | null` (1386) — the FULL open document body, loaded by `openDocument()` (2669-2705) via `repository.get(id)` (2673), only when a document is actually opened (not part of the library summaries).
- `view: StudioView` (1387, `'library' | 'editor'`) — set by `openDocument`/`createDocumentAction` (→ `'editor'`) and `closeActive` (→ `'library'`).
- `dirty` (1388), `saving` (1389), `lastSavedAt` (1390), `savedTick` (1391) — save-cycle flags, all reset on `openDocument`/`closeActive`.
- `backup: {backedUpAt} | null` (1392) — set on `openDocument` (2703) by comparing `readBackup(id)` against `doc.updatedAt`; tells the UI "a newer crash backup exists, offer to restore."
- `takes: DocTakes` (1427) — the open document's takes, loaded on `openDocument` via `readTakes(id)` → `settleTakes(doc, ...)` (2694-2697, `shared/persistence/takesStore.ts`), re-pinned to current sections on every open.
- `savedLines: SavedLine[]` (1433) — library-wide, loaded ONCE at provider construction (`useState(() => readSavedLines())`, 1433) and refreshed after craft actions (line 3181), not per-document.
- `inheritedBrief: Brief | null` (1521) — resolved lazily per project (see `projectBrief` useMemo below), null until resolved.
- `undoFlags`, `versionsRev`, `cutsRev`, `pendingComparison`, `jobPromises`, `promisesKeptElsewhere`, `notice`, `backCatalogueImportOpen`, `justCreatedProjectId`, `loadingLibrary`, `storagePersisted`, `backupFolderStatus` — UI/derived-refresh bookkeeping, not raw project data.

**Derived (useMemo, recomputed from the above, not separately stored):**
- `activeProject: Project | null` (5710-5717) — `projects.find(id === projectIdOf(activeDocument))`. There is no separate "open project" state; it is always read off `activeDocument`.
- `activeProjectRecord`, `storedProjectBrief`, `projectBrief` (1531-1533, 1677-1680) — the brief resolution chain: project's own stored brief (`projectBriefOf`) else `inheritedBrief` else `emptyBrief()`.
- `projectTerms` (1598-1601), `liveDocument` (1616-1635), `jobConstraints` (1656-1665) — all `useMemo`s reading `activeProjectRecord`/`documents`/`projects`, recomputed on every relevant change, not held as independent state.

**useRef mirrors** (kept in sync by a `useEffect` that copies the matching `useState`, so async callbacks can read the CURRENT value without becoming stale closures — same idiom repeated ~10 times): `activeDocRef` (1437, mirrors `activeDocument`), `documentsRef` (1444), `projectsRef` (1451), `takesRef` (1428), `liveDocumentRef` (1643), `jobConstraintsRef` (1666), `projectTermsRef` (1671), `projectBriefRef` (1681), `backupFolderStatusRef` (1409, set synchronously, not via effect), `currentVersionIdRef` (2124, which version a save chains from), `dirtyRef` (1761), `editSeqRef` (1765), `undoRef`/`canvasHistoryRef` (1785, 1788, undo state). Function-holding refs used to break circular dependencies between callbacks defined at different points in the file: `saveRef` (1733), `openDocumentRef` (1736), `restoreDocumentRef` (2810), `restoreProjectRef` (3495), `tutorialActionsRef` (3297).


## 3. Save and dirty

**Confirms prior grounding A4 line-for-line — nothing drifted here.** `save` (`StudioProvider.tsx:5349-5439`, read in full) is still the one durable-save path, same line numbers as the 2026-09-17 pass:
1. Stamp `updatedAt` (5356).
2. Re-pin takes to current sections, `settleTakes` (5359), write if changed (5360-5363, also writes through to `katib.takes.v1` via `writeTakes` elsewhere — see below).
3. `await repository.save(stamped)` (5364) — the one call that reaches IndexedDB/localStorage for the document body (comments, materials, translations, links, promises all ride inside `stamped` since they are document fields, see Q2).
4. Conditionally append a `DocumentVersion` to `katib.versions.v1` if the content actually changed since the last version (5369-5379).
5. `setLastSavedAt`, `setSavedTick` (5380-5381).
6. Fire-and-forget: `void requestPersistOnce().then(setStoragePersisted)` (5390, a storage-permission request, not a data write) and `void runBackupAfterSave(stamped)` (5397, the `.ktb` folder backup — see below).
7. Reconcile: `setActiveDocument((cur) => cur === doc ? stamped : cur)` (5401) — if the writer typed DURING the `await`, the newer in-memory doc is kept, not clobbered.
8. Only clear `dirty`/`backup` if no edit happened during the await (`editSeqRef.current === seqAtStart`, 5402-5406).
9. `await refreshLibrary()` at the very end (5438) re-reads the summaries list.

**"Unsaved changes" (dirty) tracking.** `dirty` is a plain boolean state (1388), mirrored to `dirtyRef` (1761-1764). It is set true in exactly two places: `commitSnapshot` (1876-1880, `apps/studio/src/features/session/StudioProvider.tsx`) whenever `next.doc !== before.doc`, and `stepTo` (5273-5281, the undo/redo landing function) under the same condition. **Every edit funnels through `commitSnapshot`/`commitEdit`** — including the canvas's own typing: `ProseCanvas.tsx`'s `onChange` (`apps/studio/src/pages/editor/canvas/ProseCanvas.tsx:415-450`) builds a patch from the ProseMirror doc and calls the provider's edit functions with `record: false` (the canvas already has its own undo entry — see undoRoute.ts), which land in `commitEdit`/`commitSnapshot` and so set `dirty`. `dirty` is cleared only inside `save()` (5403) and on `openDocument`/`createDocumentAction`/`closeActive` (each explicitly `setDirty(false)` when loading or leaving a document).

**Switching documents while dirty does NOT save, and does NOT prompt to save.** `openDocument` (2669-2705) calls `protectVisibleWork('open another document')` first (2670). `protectVisibleWork` (1768-1776) is a **crash-backup-and-proceed** guard, not a save-and-confirm dialog: if the current document isn't dirty, it returns `true` immediately; if it IS dirty, it calls `writeBackup(document, document.updatedAt)` (localStorage, not the repository) and returns `true` if that write succeeded — letting the switch proceed — or shows an error notice and returns `false` (blocking the switch) only if the backup write itself failed. **There is no code path that calls `repository.save()` when switching documents.** The pending edits are only ever protected by the localStorage crash backup (`katib.backup.<docId>`); the durable copy on disk stays as of the last explicit Save. If the writer later reopens that document, `openDocument` compares `readBackup(id)` against the reloaded doc's `updatedAt` (2691, 2703) and offers the newer backup as a restore choice — the pending edits are not silently lost, but they are not silently kept either; they sit in the crash backup until the writer notices the offer.

**The crash backup** (`apps/studio/src/shared/persistence/crashBackup.ts`, key `katib.backup.<docId>`, localStorage): fired from a debounced `useEffect` at `StudioProvider.tsx:2397-2402` — 400ms after any change while `[activeDocument, dirty]` is `[doc, true]` (every keystroke that leaves the doc dirty re-arms this timer; cleanup on the next render cancels a pending write, so only the last keystroke's debounce actually fires). Also fired synchronously and unconditionally in two more places: `protectVisibleWork` (1770, on any lifecycle action while dirty) and a `beforeunload` handler (2175-2184, flushing the backup on tab close if `dirtyRef.current` is true). `writeBackup`/`readBackup`/`clearBackup` are plain localStorage read/write, per-document-id keyed, never touching the durable repository.

**The `.ktb` folder backup** (`runBackupAfterSave`, `StudioProvider.tsx:3060-3110`, called only from `save()` line 5397 — never fires for edits that are only crash-backed-up, only after an actual explicit Save succeeds): if no backup folder is connected (`status.kind === 'unsupported'`), it periodically nudges the writer to use `.ktb` manual export instead (3065-3082); if a folder IS connected (`status.kind === 'active'`), it dynamically imports `ktbArchive` (on-demand chunk, ADR 0190) and calls `exportProjectToKtb(repository, {project, visibleDocument: doc})` (3093-3098) — **this exports the WHOLE PROJECT through the live `repository`, not just the open document** — then writes the bundle to the remembered `FileSystemDirectoryHandle` (3099) and records success/failure (3100-3106).


## 4. External change

**Central finding: every "external" change the app knows about today is actually the writer's OWN action, in the SAME call stack, in the SAME tab — the provider is the single synchronous source of truth, and there is no existing path for a change to arrive from outside that call stack.** "Import," "restore a version," "add a comment," "restore a cut" are all first-party provider callbacks that mutate provider state directly and immediately; none of them "learn about" a change that happened elsewhere. Confirmed by a repo-wide search: `grep -rn "BroadcastChannel\|addEventListener('storage'" apps/studio/src` returns **zero hits** — no BroadcastChannel, no `window.addEventListener('storage', ...)` anywhere in the app. This directly answers the question "is there an existing path by which the provider accepts a change made somewhere else": **not found.**

**The refresh paths that DO exist, all synchronous, all first-party, file:line:**
- **`refreshLibrary`** (`StudioProvider.tsx:2193-2205`) — re-reads `repository.list()` (2197), `trashSummaries()`, `projectTrashSummaries()` (localStorage) and calls `setDocuments`/`setTrashedDocuments`/`setTrashedProjects`. Runs once on mount (2208-2210) and is explicitly called again, by name, at the end of nearly every mutating action: `createDocumentAction` (2464), `openDocument` (on a missing-doc path, 2683), `importProject` (3175), `restoreDocument` (2813), `save` (5438), and others.
- **`refreshProjects`** (2374-2388) — re-reads `projectsRepo.list()` (2379), reconciles document order, `setProjects`. Runs once on mount (2391-2393) and after project-level actions (`importProject` 3176, `restoreDocument` 2814, etc.) — the same "call it again after you changed something" pattern as `refreshLibrary`.
- **`bumpVersions`** (2129) / **`bumpCuts`** (1422) — these are NOT full re-reads into React state; they are memo-bust counters (`versionsRev`, `cutsRev`, plain `useState(0)` incremented). The actual readers, `versions(docId)` (5541-5545) and `cuts(docId)` (5618-5622), call `listVersions(docId)`/`listCuts(docId)` directly against the localStorage store EVERY render, but are wrapped in `useCallback` keyed on the revision number purely so a consumer that depends on the function's identity re-renders. A version/cut write that does NOT go through `commitEdit` (versions and cuts are their own stores, not document fields — see Q2) would be invisible to the UI without this bump; every version/cut-writing action (`lockDraft`, `restoreVersion`, cut record/restore/clear) calls the matching bump.
- **Comments, materials, links, promises, translations — no separate refresh path at all, because they are document FIELDS (Q2).** `addRangeComment` (`StudioProvider.tsx:4151-4159`) is the representative case: it computes `next` via the pure core function `addRangeCommentPure`, then calls `commitEdit(cur, {...next, updatedAt: nowIso()})` (4157) — the exact same choke point ordinary typing uses (`commitEdit` → `commitSnapshot` → `setActiveDocument(next.doc)`, `StudioProvider.tsx:1840-1889`). A comment "arriving" and a keystroke "arriving" are, today, structurally identical: both are a direct, synchronous `setActiveDocument` call made by code running inside this same tab's event handler.

**What this means for a guest's change reaching the writer's screen (and vice versa), stated plainly, no design:** the app has no existing "accept an external patch and refresh" seam to reuse. Every existing "refresh" is really "the function that just changed the data also updates the state that renders it," in one synchronous call. A guest's edit arriving asynchronously (from a relay message, not from a local event handler) would be a genuinely new kind of input to this provider — ADR 0235 §4 states this directly: "prosemirror-collab, with the writer's own tab as the central authority" and names `useProseCanvas.ts`'s `onViewReady` as the one new seam built for it (T1-3, landed). Outside the canvas, nothing comparable exists yet for the non-text records (comments, cuts, versions, project membership) that T1-6 through T1-10 must also carry (ADR 0235 §6, T1-10 row: "every record beside the text... applied by the writer's tab").


## 5. Commands

**Registry:** `apps/studio/src/app/commands.ts` (2,740 lines). `Command` shape (282-305): `{ id, label, menu, shortcut?, group?, visible?, checked?, run, ...CommandAvailability }`. `CommandAvailability` (282-289) is a discriminated pair — a command either declares NEITHER `enabled` nor `whyDisabled`, or BOTH; TypeScript rejects declaring one without the other (comment 264-279 names this a deliberate fix: "The production run found the File menu greying four rows with nothing anywhere saying why"). Shared preconditions declared once and spread into rows: `NEEDS_PROJECT` (310-313, `enabled: inEditor(c)`), `NEEDS_DOCUMENT` (315-318, `enabled: c.hasDocument`), `NEEDS_EDITOR_VIEW` (320-323), `NEEDS_LIBRARY_VIEW` (355-358). `buildMenus(ctx)` (2626) turns the registry into the rendered menu tree; some command GROUPS are generated dynamically from pack data at render time rather than being static rows — e.g. one `file.newProject.<typeId>` row per project type (539-543) and one `file.<exportPresetId>` row per entry in `ctx.exportEntries` (858-869, itself built from the open document's Format via `exportMenuEntries`, `packages/core/src/export.ts:1132`).

**Precedent for "unavailable with a reason shown on hover": confirmed, and it is the studio's OWN standing rule, not something to newly invent.** `whyDisabled` is rendered as `disabledReason` on the menu row (`MenuBar.tsx:51-56`) and shown via `<Tooltip label={item.disabled ? item.disabledReason : undefined}>` at `apps/studio/src/pages/editor/MenuBar.tsx:609` and `:664` (component defined `apps/studio/src/shared/Tooltip.tsx:159`). The rule is stated in `commands.ts:264-279`: "a command either says nothing about availability, or it says both... `whyDisabled` is only ever read when `enabled` is false... say what would make it available, in the writer's words" (cites Apple's HIG). Every greyed command in the app already works this way.

**Commands that write outside the tab or reach past the open project** (representative set matching the brief's own list; export-format rows and new-project rows are each ONE pattern repeated per pack entry, not enumerated per format/type):

| id | what it does | file:line | enabled today |
|---|---|---|---|
| `file.save` | `repository.save()` the open document + version + `.ktb` folder backup (Q3) | commands.ts:727-737; run → `StudioProvider.tsx:5349` | `c.dirty && !c.saving` |
| `file.writeTogether` | opens the co-writing window (today's session start) | commands.ts:741-757 | `NEEDS_DOCUMENT` — "a fact about the OPEN DOCUMENT itself," no per-project gate |
| `file.<exportPresetId>` (dynamic, one row per `ctx.exportEntries`) | writes a `.txt`/`.md`/Word file, or (the `export.script-sources`-adjacent PDF route) calls `window.print()` (`StudioProvider.tsx:2987`, `shared/printScript.ts:41`) | commands.ts:858-869 | `c.hasDocument && !entry.disabled && entry.preset !== undefined` |
| `file.publish` | writes a FOLDER of files (hand-off) via `c.editor?.publish?.()` | commands.ts:893-910 | `c.editor?.canPublish === true` (the project type's recipe) |
| `file.exportProject` | opens a native Save dialog and writes a `.ktb` archive of the WHOLE project (`saveKtb`) | commands.ts:921-967; run → `StudioProvider.tsx:2915` `exportProject` | `NEEDS_PROJECT` |
| `file.importProject` | opens a native file picker, reads a `.ktb`, adds documents/projects to the library | commands.ts:977-984; run → `StudioProvider.tsx:3166` `importProject` | **no gate at all** — always enabled, including from the library with nothing open |
| `file.backupNow` | writes the remembered backup FOLDER on demand (File System Access API handle) | commands.ts:988-1001; run → `StudioProvider.tsx:3120` `backupNow` | `NEEDS_PROJECT` |
| `file.importWriting` | imports `.txt`/`.md`/`.docx` back-catalogue files into a chosen project | commands.ts:1004-1010; run → `openBackCatalogueImport` | `NEEDS_LIBRARY_VIEW` — only from the library screen |
| `file.newProject.<typeId>` (dynamic, one per pack project type) | creates and opens a DIFFERENT project, abandoning the current one behind the crash-backup-only guard (Q3) | commands.ts:539-543; run → `StudioProvider.tsx:3316` `createProjectOfType` | always enabled ("these rows work from anywhere," comment 530-532) |
| `file.close` | leaves the open project, back to the library (`view: 'library'`) | commands.ts:1078-1088; run → `c.close` → `AppShell.tsx:361` `studio.closeDocument` → `StudioProvider.tsx:2734` `closeDocument` (guards via `protectVisibleWork`, then calls `closeActive`, `StudioProvider.tsx:2722`) | `NEEDS_EDITOR_VIEW` |
| `file.delete` | moves the open document to Trash | commands.ts:1055-1075 | `NEEDS_DOCUMENT` |

**Not found:** a dedicated "open project" command (project switching happens through the library/tree UI, not the command registry — see Q1); a dedicated "project trash" or "library" command (Trash and the Library screen are reached only through `LibraryPage`'s own UI, never a `commands.ts` row); a "clipboard of whole documents" command — the only `navigator.clipboard` use anywhere in `apps/studio/src` is the co-writing invitation link's Copy button (`apps/studio/src/pages/cowriting/CoWritingWindow.tsx`), not a document/project copy.


## 6. The canvas seam

**This section supersedes prior grounding A2/A3, which predates T1-3 (landed 2026-09-17, same day, later than the prior grounding). The "no seam yet" finding is now stale — the seam exists and is built exactly the way A2 predicted it would need to be.**

**One EditorView, keyed on document id — unchanged fact.** `useProseCanvas.ts:676-680`: `const mountKey = wiring.doc?.id ?? ''`; the mount `useEffect` (681-804, dependency array at 798-805 keyed on `mountKey`) creates exactly one `new EditorView(mount, {...})` and its cleanup (779-797) destroys it. Opening a different document tears down the old view and its whole undo history and builds a fresh one — still true, same as the 2026-09-17 finding.

**`onViewReady`, the seam T1-3b built** (`useProseCanvas.ts:163-171`, `ProseCanvasWiring.onViewReady?: (view: EditorView | null) => void`): fired with the live `EditorView` the moment the mount effect finishes (line 756, `wiringRef.current.onViewReady?.(view)`), and fired with `null` in the mount effect's cleanup, BEFORE `view.destroy()` (line 793, `wiringRef.current.onViewReady?.(null)`, comment: "a session holding this view must detach while it can still see it"). The seam's own doc comment states the design directly: "This is the ONE seam a co-writing session needs to reach the writer's own page: it calls `session.attach(view)` once, the same transaction funnel every keystroke already runs through (dispatchTransaction)... a transaction the engine dispatches (carrying no `SYNC_META`) already flows OUT to the provider exactly like typing, with nothing else to add here."

**This resolves the old A3 "third voice" worry, not by adding a third category to the echo guard, but by making the engine's own dispatched transactions indistinguishable from the writer's own typing.** In `dispatchTransaction` (useProseCanvas.ts:702-748), any `tr.docChanged` transaction without `SYNC_META` (706) is treated as local input and pushed OUT via `wiringRef.current.onChange(out, meta)` (721-731) — whether that transaction came from the writer's keyboard or from `prosemirror-collab`'s own apply of a remote step. The echo guard (`echoRef`, a fingerprint of the last thing pushed OUT, set at line 727 here — line numbers shifted slightly from the old grounding's 719/746/825 but the mechanism is identical) still only needs to tell "my own round-trip" from "everything else"; the collab engine's remote-step application counts as "everything else" exactly like a take swap or restored version would, and is expected to.

**`apps/studio/src/features/cowriting/react/useCoWritingHost.ts`** (105 lines, read in full) is the writer's side, and its own header states the binding directly: "One session at a time, bound to the document it was started on — closing that document, opening a different one, or the page itself unmounting all end it the same way an explicit `end()` does" (lines 2-4). Mechanics:
- `start(name)` (63-86) requires `viewRef.current` (the CURRENT `onViewReady`-supplied view) to exist at all — "No open document to write together on" if not (69) — and re-checks after the async connect that neither the document nor the view changed while connecting (73-78) before calling `created.attach(view)` (79).
- **Two independent triggers both end the session on a document switch:** (1) `useEffect(() => () => end(), [documentId, end])` (95-96) — a cleanup effect keyed on the hook's own `documentId` prop, so the moment `documentId` changes the PREVIOUS session's `end()` runs in cleanup; (2) `onViewReady` itself (98-104) calls `end()` whenever it is invoked with `null` — which happens on every canvas teardown regardless of why (document switch, `file.close`, or the page unmounting).
- **The hook is mounted exactly once per `EditorPage`, bound to the studio's one `activeDocument`.** `apps/studio/src/pages/editor/EditorPage.tsx:5128`, `<CoWritingHostProvider documentId={activeDocId}>` wraps the whole editor page render (through line 6152); `CoWritingHostProvider` (`apps/studio/src/features/cowriting/react/CoWritingHostContext.tsx`) holds ONE `useCoWritingHost` call, shared via React context by every surface that reads it (the File-menu row, the window, the presence strip). There is no per-document registry of sessions — one hook instance, one `documentId` at a time, one `EditorView` reference (`viewRef`), one `session` state.

**Why the session ends when the writer switches documents, plainly:** the whole chain — `StudioProvider.openDocument` changing `activeDocument` → `EditorPage` re-rendering with a new `activeDocId` → `CoWritingHostProvider documentId` prop changing → `useProseCanvas`'s `mountKey` changing → the OLD `EditorView` being destroyed and `onViewReady(null)` firing on it → a NEW `EditorView` being created for the new document and `onViewReady(newView)` firing — was built, start to finish, around "one document, one view, one session." Nothing in this chain currently distinguishes "the writer switched documents" from "the writer closed the document" or "the page unmounted"; all three collapse to the same `onViewReady(null)`/`end()` path.

**What would have to change for several documents to be live at once, one per person, stated as facts not design:**
- `useProseCanvas` would need to mount more than one `EditorView` concurrently (today it mounts exactly one, in one `mountRef` DOM node, keyed on a single `mountKey`) — or an equivalent per-document canvas instance for whichever document each guest is actually looking at, since the writer's own visible canvas only ever shows `activeDocument` (the studio's single-document `view: 'editor'` model, Q1/Q2).
- `CoWritingHostProvider`/`useCoWritingHost` would need to hold a session (or session set) keyed per document id, not a single `documentId` prop and a single `viewRef`/`session` — today ending is wired 1:1 to ONE `documentId` changing.
- A remote step log for a document the writer does NOT currently have open would need somewhere to apply incoming edits without a live `EditorView` to dispatch into — today `dispatchTransaction`/the echo guard/`onChange` only exist while that document's `EditorView` is mounted; a document with no open canvas has no seam at all to receive a step through (the provider's own document-field model, Q2/Q4, is the only other path, and nothing wires collab steps into it directly today).
- ADR 0235 §4 itself states the plan's target shape: "one step log for each document open in anyone's tab, and every other change to the project applied by the writer's tab and sent to everyone" — this is the destination the grounding above shows has no existing multi-document machinery yet, only the proven single-document one.


## 7. Preferences and the writer's own state

`PreferencesProvider` (`apps/studio/src/features/preferences/PreferencesProvider.tsx`, 152 lines, read in full). Its own header: "one owner for the writer's own settings (N6, ADR 0034)... It sits ABOVE both screens... That is also why it wraps `StudioProvider` rather than living inside it — preferences are about the person, and `StudioProvider` is about the work" (lines 1-8). Confirmed by `main.tsx` (Q1): the writer's tree is `PreferencesProvider > StudioProvider > ... > App`.

- **Storage: synchronous `localStorage`, two keys**, `apps/studio/src/features/preferences/preferences.ts:227-228`: `PREFERENCES_KEY = 'katib.preferences'` and `EDITOR_WIDTH_KEY = 'katib.editor.editorWidth'`. `readPreferences()` (260-268) and `writePreferences()` (271-276) are plain, synchronous `localStorage.getItem`/`setItem`, both in try/catch (best-effort, "exactly like the dock widths and the saved..." per the file's own comment at line 38).
- **Initial state is read synchronously at mount**: `const [preferences, setState] = useState<StudioPreferences>(readPreferences)` (line 64) — no async load, no loading flag; the value is correct on the very first render.
- `setPreferences(patch)` (88-94) merges into state AND writes through to localStorage in the same call, synchronously, every time — there is no separate "save preferences" action; every change persists immediately.
- Also holds: dark-mode tracking via `matchMedia` (70-76, live-updating, not persisted itself — it's a read of the OS, not a stored writer choice) and `paceFocusRequested` (102-104, transient UI signal, not persisted).
- **A guest's boot tree has no `PreferencesProvider` at all** (confirmed in Q1 — `main.tsx`'s `liveLink` branch renders `GuestApp` directly under `SmallScreenGate`, no `PreferencesProvider`/`StudioProvider`). `usePreferences()` (150-152) is written to tolerate exactly this: outside a provider it returns a module-constant `NO_PROVIDER` object of shipped defaults (134-142) rather than throwing — "a unit test that mounts one panel on its own must not have to know that the studio has preferences" (145-148). Any component shared between the writer's and guest's trees that calls `usePreferences()` today silently gets the DEFAULT theme/pace/etc., never the writer's actual choices, and never errors.

**Other writer-own-setting stores found, none behind `PreferencesProvider`, each its own localStorage key, all synchronous, all best-effort/never-throws (same posture as the document-adjacent stores in Q2):**
- `apps/studio/src/pages/editor/EditorPage.tsx:475-505` — the docked panel sizes and the named "saved layout" (`view.saveLayout`/`view.restoreLayout` commands), `SAVED_LAYOUT_KEY` and a second per-panel-size key, both plain `localStorage.getItem`/`setItem`.
- `apps/studio/src/pages/editor/CraftTab.tsx:180-243` — the craft drawer's own panel view state, `VIEW_KEY`, "one localStorage key, best-effort, never throws" (comment, line 180).
- `apps/studio/src/app/SmallScreenGate.tsx:35-45` — the phone wall's own remembered language choice, `LANG_KEY`.

None of these three route through `usePreferences()`/`PreferencesProvider` — they are independent, siblings of it in posture (localStorage, try/catch, best-effort) rather than extensions of it.


## 8. Surprises

- **Project-level facts are ALREADY autosaved, unlike the writing — a fact the "the writer's Save is the only save" framing (ADR 0235 §5) does not quite cover.** `writeProject` (`StudioProvider.tsx:1706-1719`) writes to `projects` state AND to `projectsRepo.save(project)` (asynchronously, fire-and-forget, only surfacing a notice on failure) on EVERY call, with no `dirty` flag and no explicit-Save gate. Its own comment states this is deliberate and long-standing: "Project state has always been written THROUGH immediately in this studio — a rename, a reorder, a move — and this is the same write, so it needs no new persistence model and changes nothing about ADR 0011's explicit save for the WRITING" (1688-1691). This covers project title, document order, the brief, the lexicon, job constraints, and the live-document/set-aside choice (all read off the `Project` record, Q2). **A guest changing any of these today would write straight through with no Save gesture at all** — a materially different promise than the document body, which stays dirty until the writer presses Save (Q3).
- **The provider assumes exactly one open document, system-wide, in this tab, full stop.** `view: 'library' | 'editor'` (Q1) and `activeDocument`/`activeDocRef` (Q2) are singular by construction; nothing in the state shape has room for "also open, in another tab or by another person." This is the single fact Q6 traces through the whole canvas/session chain.
- **No existing multi-source-of-truth machinery at all.** Confirmed by a repo-wide search: zero `BroadcastChannel`, zero `window.addEventListener('storage', ...)` in `apps/studio/src` (Q4). Every "refresh" in the app today is the function that changed something also calling `setState` in the same call stack. A change arriving asynchronously from outside this tab (a guest's edit via the relay) has no precedent to extend — T1-3's `onViewReady` seam (Q6) is the first, and only for the ONE open document's canvas.
- **Switching documents while dirty does not save — it only crash-backs-up and abandons the in-memory edit** (`protectVisibleWork`, Q3). This already assumes a single stream of edits from one person in one tab; it was never tested against "someone else might be relying on this document staying open."
- **File-System-Access-API objects (`backupHandleRef`) are live, unserializable browser handles — they cannot exist in, or be sent to, a guest's tab.** `StudioProvider.tsx:1403`, `backupHandleRef = useRef<BackupDirectoryHandle | null>(null)`; `runBackupAfterSave` (Q3) reads it directly. This is exactly why ADR 0235 §5's stated limit ("no folder backup" for a guest) is not a policy choice but a hard fact about what a `FileSystemDirectoryHandle` is — it only ever exists in the tab that was granted it.
- **Several "once per session" refs assume one provider instance is one person's one sitting**: `reconnectNoticeShownRef`, `exportReminderShownRef` (`StudioProvider.tsx:1417-1418`, "ONE reconnect notice and ONE export reminder per app session (this component's own lifetime...)"). Meaningless for a guest today only because no `StudioProvider` mounts in the guest tree at all (Q1) — the moment a guest's tab DOES mount something StudioProvider-shaped, this class of "once per component lifetime" ref needs re-examination.
- **`recoverLifecycle`/`lifecycleRecoveryRef` (1740-1757) — an interrupted `.ktb` import or trash-delete is rolled forward once per provider lifetime, memoized in a ref.** Assumes one tab is doing this recovery; not designed against a second concurrent actor (not guest-relevant today only because a guest's tree never runs it — no repository exists there, Q1).
- **Undo already has a real per-person answer, but it sits BELOW `undoRoute.ts`, not in it.** The engine (`apps/studio/src/features/cowriting/session.ts`) uses `prosemirror-collab`'s own `clientID`/`receiveTransaction(view.state, steps, clientIDs)` (session.ts:118, 167, 471-522) — a remote peer's steps are applied through collab's own rebasing, which by construction never enters the writer's LOCAL `history()` plugin, so the writer's ⌘Z naturally only ever touches their own typing. `undoRoute.ts` itself (Q6/old A5) is unchanged and still has no participant identity in its own types — it only ever arbitrated "studio stack vs. canvas history," and that arbitration is still exactly two-way. The per-person safety is a property of `prosemirror-collab`+`prosemirror-history`'s own design, not something this codebase built — worth knowing precisely because it means `undoRoute.ts` is NOT the place multi-writer undo logic already lives, despite being the obvious-looking place to check first.
- **The single-writer Help sentence has already been partly corrected.** Prior grounding (A11) found `helpContent.ts:458` reading "...There are no replies and no collaboration — this is a single-writer studio." T1-4 already rewrote it (`apps/studio/src/pages/help/helpContent.ts:458` now reads: "...It sticks to those words as you edit, and says so plainly if it comes loose. There are no replies.") — the "single-writer studio" branding is gone; "there are no replies" is still literally true (comments have no thread/reply feature yet) and is exactly the fact T1-6 through T1-10 (comments/cuts/versions arriving from a guest) will need to look at again once comments themselves become a shared, live record.

## What the build must cover

- **A boot-time branch already exists and is the precedent to extend, not invent.** `main.tsx:27-44` reads `?together=` before any provider exists and renders a fully separate `GuestApp` tree with no `StudioProvider`/`PreferencesProvider`/`createRepository()` (Q1). Any "open straight into one project" boot path — for a guest or otherwise — has this as its nearest, only, working precedent.
- **`view`/`activeDocument` are the whole of "where the writer is"; there is no separate project-open state** (Q1, Q2) — `activeProject` is always derived from `activeDocument`. A guest's studio needs an answer for "which project," "which document," and "library or editor" that plugs into this same shape, because nothing else in the render tree reads anything else.
- **Comments, materials, links, translations, promises, and the brief/lexicon are document or project FIELDS, not separate stores** (Q2) — they travel automatically with `repository.save()`/`projectsRepo.save()`. Takes, cuts, versions, saved lines, and the crash backup are SEPARATE localStorage stores, each independently keyed (Q2, table). Any "give the guest the whole project" plan needs to reach both kinds of storage, not just the document body.
- **The durable Save writes only the open document; everything else the writer does while dirty is protected by a debounced, best-effort LOCAL crash backup that never reaches the repository** (Q3). Document-switch-while-dirty already discards the durable copy's currency in favor of a crash backup, today, for one writer alone — this existing behavior, not a new one, is what a guest's edits would also be subject to if routed the same way.
- **Project-level writes (title, order, brief, lexicon, live-document choice) already autosave with no dirty flag and no Save gesture, through `writeProject`** (Q8) — different from the document body's explicit-Save contract, and worth being deliberate about which model a guest's non-text changes should follow.
- **There is no existing "accept a change from outside this tab" mechanism anywhere in the provider** (Q4) — no BroadcastChannel, no storage event, nothing. Every apparent "refresh" is the acting function's own direct `setState`. The co-writing engine's `onViewReady` seam (Q6) is the ONE precedent for receiving an outside change, and it only covers the text of the one open document.
- **The co-writing session today is hard-bound 1:1 to one `documentId` and one `EditorView`, by two independent enforcement paths** (`useEffect` cleanup on `documentId`, and `onViewReady(null)`) (Q6) — several people in several documents at once needs this binding to become one-session-to-many-documents, not one-session-to-one-document, and needs a place to apply a remote document's steps when that document has no mounted canvas in this tab.
- **`PreferencesProvider` and at least three other localStorage-backed "writer's own settings" stores (panel layout, craft drawer view, phone-wall language) sit above/beside `StudioProvider` and are absent from the guest's tree entirely** (Q7) — any shared component that calls `usePreferences()` in a guest context silently gets shipped defaults, never a real writer preference, by the provider's own designed fallback.
- **File-System-Access handles and other once-per-tab objects/refs cannot be shared with a guest by construction, not by choice** (Q8) — this is *why* ADR 0235 §5's stated guest limits (no folder backup, no crash backup, no export) are true at the code level, not only as a stated promise.



---

# T1-6 grounding part 3 of 3 — session mapping

(Skeleton headings were seeded here at start; content below is organized under the same six numbered headings plus a closing "What the build must cover" section, each with lettered sub-sections for §1.)

## 1. The co-writing code as built

### 1a. `protocol.ts` — the six app-level frames

File: `apps/studio/src/features/cowriting/protocol.ts`. These ride inside the sealed bytes that `@katib/core/liveSession`'s `sealFrame`/`openFrame` carry; the relay's own control protocol (open/join/end/ready/peer-joined/peer-left/ended/refused) is separate and typed in `packages/core/src/liveSession.ts` (below).

1. `HelloFrame` (protocol.ts:30-43) — `t:'hello'`, `peer: string`, `name: string`, `colorIndex: number`, `isHost: boolean`, optional `colors?: Record<string,number>` (writer only, peer id → colour index, since the writer's tab is the authority that hands colours out). Sent on join and on a name change.
2. `NeedDocFrame` (protocol.ts:46-48) — `t:'need-doc'`, no fields. A guest asks the host for the current page on join, reconnect, or a failed apply.
3. `DocFrame` (protocol.ts:56-62) — `t:'doc'`, `epoch: number`, `version: number`, `doc: unknown`, optional `to?: string` (one peer id; relay only ever broadcasts — apps/share/src/room.ts's `onBinaryFrame` forwards to every OTHER ready socket, never addressed — so `to` is a "reply meant for one peer" convention the other clients must ignore, not a routing feature).
4. `StepsFrame` (protocol.ts:65-71) — `t:'steps'`, `epoch`, `version`, `clientID: number`, `steps: readonly unknown[]` (prosemirror-collab's own shape). A client submits sendable steps against `version`.
5. `ConfirmedFrame` (protocol.ts:74-80) — `t:'confirmed'`, `epoch`, `version` (the version BEFORE the steps), `steps`, `clientIDs: readonly number[]`. Host broadcasts steps it accepted.
6. `PresenceFrame` (protocol.ts:83-97) — `t:'presence'`, `peer`, `version` (the CONFIRMED version the positions belong to — held back until the receiver's doc reaches this version, to fix a caret landing on a page that doesn't have the typing yet), `anchor: number|null`, `head: number|null`. Selection, throttled to ~10/sec, sent only when changed.

Every frame carries only ONE document's worth of state: `DocFrame`/`StepsFrame`/`ConfirmedFrame` have no document id field at all — `epoch`+`version` identify a position in ONE step log, not which document. This is the single-document assumption at the wire level (see Q1 surprises below).

Parsing is strict both ways: `parseCoWritingFrame` fails closed (protocol.ts:201-219), every parser checks `hasExactlyKeys` so an extra or missing field is rejected, not best-effort. `encodeCoWritingFrame`/`decodeCoWritingFrame` (protocol.ts:229-249) do UTF-8 JSON in/out of the plaintext bytes that `sealFrame`/`openFrame` then encrypt/decrypt.

### 1b. `packages/core/src/liveSession.ts` — the transport-level contract

Owns: ids/keys, the link, AES-GCM encryption, and the relay's own control protocol. Nothing here is per-document; it is the same for T1 (co-writing) and reused conceptually by L-1 (reader's link uses its own page store, not this file).

- `LIVE_SESSION_LIMITS` (liveSession.ts:32-41): `maxPeople: 5`, `maxFrameBytes: 262_144` (256 KiB), `hostGraceMs: 120_000` (2 min), `maxSessionMs: 43_200_000` (12 hours).
- The link: `buildLiveLink`/`parseLiveLink` (liveSession.ts:136-170) — `https://app.katibstudio.com/?together=<sessionId>#<key>`; the key lives only after `#` so it never reaches the server (RFC 3986 §3.5).
- Encryption: `sealFrame`/`openFrame` (liveSession.ts:185-220), AES-256-GCM via WebCrypto, fresh random 12-byte IV per frame, key never extractable (`importSessionKey`, non-extractable).
- Control protocol: `ClientToRelayMessage` = `open`(hostSecret) | `join` | `end` (liveSession.ts:233-236); `RelayToClientMessage` = `ready`(you, host, people) | `peer-joined`(peer) | `peer-left`(peer) | `ended`(reason: host-ended|host-away|too-long) | `refused`(reason: full|no-session|bad-secret|bad-frame) (liveSession.ts:239-244). These are TEXT frames, JSON, parsed with the same fail-closed discipline (`parseClientToRelayMessage`/`parseRelayToClientMessage`, liveSession.ts:271-324).

### 1c. `authority.ts` — the host's in-page authority (single document)

File: `apps/studio/src/features/cowriting/authority.ts`. `class CoWritingAuthority` (authority.ts:31-108) holds exactly ONE `doc: PMNode` (line 32) and ONE `version` counter (line 33), constructed with `(doc: PMNode, readonly epoch: number)` (line 35). `docFrame(to?)` (lines 50-58) serializes `this.doc.toJSON()` — the WHOLE document, not a diff, every time a joiner needs it. `receive(frame: StepsFrame)` (lines 67-107) fails closed: wrong epoch, wrong version, empty/malformed/out-of-range steps are all refused, returning `null`; the caller then re-sends a full `docFrame()`. There is one `CoWritingAuthority` instance per session today (created once in `session.ts` `attach()`, line 729) — the class itself has no notion of "which document," it just IS one document's authority. Binding a session to many documents would mean many `CoWritingAuthority` instances, keyed somehow (no such key exists on the wire today — see protocol.ts notes above, no document id field).

`authority.ts` deliberately does NOT import the canvas schema (FSD layer guard, ADR 0002/0013 — `features/` cannot import `pages/`); it reads the schema off whatever `PMNode` it's handed. This makes the class reusable across documents in principle, but the WIRING (one authority per `CoWritingSessionImpl`, one `epoch`/`version` global to the session, protocol frames with no doc id) is single-document.

### 1d. `session.ts` — `CoWritingSessionImpl`, the shape that assumes one document

File: `apps/studio/src/features/cowriting/session.ts`. `hostCoWriting()` (lines 819-839) and `joinCoWriting()` (lines 841-859) are the two entry points. `CoWritingSessionImpl` (line 162) is the whole engine:

- ONE `authority: CoWritingAuthority | null` field (line 185) — one document's authority per session instance.
- ONE `view: EditorView | null` field (line 187) — `attach(view)` (line 722) wires exactly one ProseMirror view; a second `attach()` call would overwrite the first (no multi-view tracking).
- `GuestSeed { doc: unknown }` (protocol-adjacent, session.ts:98-100) — a guest's join resolves with exactly one document's JSON, from the first `doc` frame the host sends (`applyDocFrame`, lines 450-463).
- `epoch`/`joinVersion` are single scalars on the session (lines 183-184), not per-document.
- `people: Map<string, PersonRecord>` (line 168) and presence/carets ARE already keyed by peer, not by document — this part is document-agnostic (a person's identity, colour, name are session-wide, not tied to the one document). This is the part a multi-document build could keep as-is.
- The transport (`CoWritingTransport`, line 166) is a single instance per session — one WebSocket-ish connection, wrapping one relay session id. Multiple documents in one project would need to multiplex over this same transport (session id is already project-wide per ADR 0235 §5's ruling) rather than one relay session per document.

**Reusable across a multi-document project, as built:** `protocol.ts`'s six frame shapes generalize (add a document id field); `packages/core/src/liveSession.ts` (ids, keys, encryption, link, relay control protocol) is entirely document-agnostic already — it just carries opaque sealed bytes; the `people`/presence/carets bookkeeping in `session.ts` is peer-keyed, not doc-keyed, so it is close to reusable as-is; `transport.ts`'s reconnect logic (next read) is per-connection, not per-document.

**Single-document, would need rework:** `CoWritingAuthority` is instantiated once per session tied to one `PMNode`; `session.ts`'s `authority`/`view`/`epoch`/`joinVersion`/`cachedPlugins` fields are all scalar (one document's worth), not maps keyed by document id; `GuestSeed` carries one `doc`; `DocFrame`/`StepsFrame`/`ConfirmedFrame` carry no document id on the wire.

### 1e. `transport.ts` — reconnection

File: `apps/studio/src/features/cowriting/transport.ts`. `CoWritingTransport` wraps one WebSocket to `${relayUrl}/live/${sessionId}` (transport.ts:92-114). On open it sends `{t:'open',hostSecret}` (host) or `{t:'join'}` (guest) (lines 99-105). On `close` (not `error` — the code comments that a browser WebSocket always fires `close` after `error`, lines 109-113), `onSocketClosed` (lines 160-167) fires `onReconnecting`, then retries with exponential backoff `min(500 * 2^attempt, 8000)` ms (line 55, `DEFAULT_BACKOFF`) via `setTimeout`. Backoff resets to 0 on a successful `ready` (line 139). A reconnect and a fresh join look identical to the relay — `onJoin` mints a brand-new peer id every time (comment, transport.ts:11-14) — so a guest reconnecting sends `join` again and then `need-doc` once `ready` fires (lines 138-141, `sendNeedDoc`). `send()` silently drops frames while the socket is not open (lines 174-179) — nothing is queued or buffered client-side; `session.ts` re-derives lost ground once `ready` fires again via a fresh `doc`/`confirmed` frame, never a replay queue (module header, lines 16-20). A definitive `ended`/`refused` sets `closed = true` and stops the reconnect loop for good (lines 149-156).

### 1f. What the host sends a guest who arrives

`session.ts`'s `onPeerJoined` (lines 280-294): when a peer joins, the host (if it has an `authority`) pushes the peer onto `awaitingDoc` and sends `this.authority.docFrame(peer)` — the WHOLE current document as JSON, targeted `to` that peer (line 288). Also on `hello` exchange, so a newcomer learns who else is present (comment lines 291-292: "the relay does not replay history — so everyone re-announces themselves on a fresh join"). Today this is exactly ONE document (the one the writer had open when the session started, via `attach(view)`), never the whole tree, brief, materials, comments, keywords, takes, cuts, versions or translations — those are entirely absent from the wire protocol as built. `GuestSeed { doc: unknown }` (session.ts:98-100) is what a guest's join resolves to: one document's JSON, nothing else.

### 1g. The guest's own separate tree — files that exist ONLY for the isolated guest app, would be deleted per ADR 0235 T1-9

- `apps/studio/src/main.tsx:26-50` — reads `?together=` via `parseLiveLink` BEFORE any provider/repository exists (line 31), lazy-loads `GuestApp` and renders it in place of the normal `App` tree, with no `StudioProvider`/`PreferencesProvider`/`createRepository()` at all.
- `apps/studio/src/features/cowriting/react/GuestApp.tsx` (106 lines) — the whole guest life state machine: arrival → connecting → page → ended. Never imports `shared/persistence`; reaches the engine (`../session`) only via dynamic `import()` (comment lines 35-39) so it stays out of the guest's own startup chunk.
- `GuestArrival.tsx` (53 lines) — name field, "Continue" button, note "Nothing is kept on this device." Own CSS classes (`cowriting-guest-arrival` etc.) reusing `SmallScreenGate`'s whole-screen look and the studio's `--w-*` tokens directly (comment lines 8-14) since `editor.css` is never loaded in this isolated tree.
- `GuestPage.tsx` (75 lines) — builds a FRESH `EditorView` from `seed.doc` alone, using `@/shared/canvas/schema` and `baseCanvasPlugins()` (the chrome-free half of the studio's real canvas plugins) plus `session.plugins()`. No `onChange` out, no patch-in, no undo routing, no crash backup, no save (header comment lines 4-7) — none of the studio's real editing chrome (toolbar, inspector, tree, window commands) is present; ONE document only, no tree of the project.
- `GuestPeopleStrip.tsx` (38 lines) — reuses `PeopleList` (the same component the writer's window uses) plus a "Leave" button; the ADR calls this component itself possibly reusable (shared, not guest-only in spirit) since it just renders `session.snapshot().people`.
- `GuestEnded.tsx` (35 lines) — one of eight fixed sentences keyed by `CoWritingEndReason`, whole-screen.
- `guestIsolation.test.tsx` (240 lines) — TWO guards: (1) a static import-graph walk from `GuestApp.tsx` asserting no file under `shared/persistence` is ever statically reached, and that `../session` (the engine) is reached only via dynamic `import()`, never statically (lines 103-122); (2) a runtime guard across a whole guest life (arrival, write, leave, and a failed join) asserting zero calls to `localStorage.setItem`, `sessionStorage.setItem`, `indexedDB.open`, or `caches.open` (lines 136-229). Both guards would need to be REPLACED, not just deleted, if the guest instead mounts inside the real app (they currently assert the opposite of what T1-9 onward intends: they prove isolation of a separate tree that ADR 0235's history says the owner rejected on sight, "it should be the same studio... that's how applications work").

### 1h. What binds a session to one document

`apps/studio/src/features/cowriting/react/useCoWritingHost.ts` is the writer-side binding point. `UseCoWritingHostOptions.documentId: string | null` (lines 25-30, comment: "The document a session may be bound to."). `start(name)` (lines 63-88) captures `boundTo = documentIdRef.current` before awaiting `hostCoWriting()`, and if `documentIdRef.current !== boundTo` by the time the host connects, it ends the just-created session immediately rather than attach it (lines 74-79) — a session started on one document must never attach to a different one. `useEffect(() => () => end(), [documentId, end])` (line 92) ends the session automatically whenever `documentId` changes (closing the document, opening a different one) or the component unmounts. The module header states it outright (lines 2-4): "One session at a time, bound to the document it was started on — closing that document, opening a different one, or the page itself unmounting all end it the same way an explicit `end()` does." `onViewReady(view)` (lines 94-102) also ends the session if the view goes away (the page itself unmounting). This is the single strongest piece of evidence that today's co-writing session is architecturally scoped to ONE open document, not a project.

`CoWritingHostContext.tsx` (27 lines) just wires `useCoWritingHost` through React context so multiple writer-side surfaces (a File-menu row, a people strip, a copy-link control) share one running session — itself unopinionated about document count, but it is fed a single `documentId` prop by its caller.

## 2. The relay's limits

All four numeric limits live in ONE place, `packages/core/src/liveSession.ts:32-41`, `LIVE_SESSION_LIMITS`, and `apps/share/src/room.ts` is the only consumer that enforces them:

- **Message size cap:** `maxFrameBytes: 262_144` (256 KiB) — `liveSession.ts:36`. Enforced in `apps/share/src/room.ts:262-265`, `onBinaryFrame`: `if (data.byteLength > LIVE_SESSION_LIMITS.maxFrameBytes) { socket.close(1009, ...) }` — a frame over the cap closes the SENDER's socket outright (code 1009, "message too big"), it is not just dropped or rejected with a retry signal.
- **People cap:** `maxPeople: 5` — `liveSession.ts:34`. Enforced in `room.ts:236-240`, `onJoin`: a sixth `join` is refused with `{t:'refused', reason:'full'}` and the socket closed (1002). The host counts as one of the five (comment, `liveSession.ts:34`, "host included").
- **Session lifetime:** `maxSessionMs: 43_200_000` (12 hours) from the session's first `open`, "however busy it stays" (`liveSession.ts:39-40`). Enforced via a Durable Object alarm set to `createdAt + maxSessionMs` (`room.ts:209, 225, 291-293`, `onAlarm`); on expiry every socket gets `{t:'ended', reason:'too-long'}` and the session's storage is wiped (`endSession`, `room.ts:301-309`).
- **Host grace:** `hostGraceMs: 120_000` (2 minutes) — not in the Q2 prompt's literal list but load-bearing for "how long a session lives": when the host's socket closes, `onClose` (`room.ts:270-280`) marks `hostAway: true` and sets an alarm for `now + hostGraceMs`; if the host has not returned when that alarm fires, `onAlarm` (`room.ts:282-299`) ends the session with reason `host-away`.
- **Rate limit:** none found in `apps/share/src/room.ts` or `index.ts` for the live-session path (`/live/:sessionId`). No per-IP or per-session message-rate throttling exists for co-writing frames; the only "rate limit" in the codebase is L-1's own (the reader's-link `pagesStore`/`pagesCore`, a separate mechanism, out of scope for T1). Not found beyond that.
- **Ordering:** the relay does not reorder — `onBinaryFrame` (`room.ts:258-266`) forwards each frame to every other ready socket in the order it arrived on that one sender's WebSocket connection (`this.deliver(other, data)` inside a `for` loop over `othersThan(...)`, no queue or buffer in between). WebSocket itself guarantees in-order, reliable delivery per connection, so each SENDER's frames arrive at each OTHER peer in the order that sender sent them; there is no global total order across multiple simultaneous senders — that is exactly why `session.ts`'s `CoWritingAuthority` exists (a single point that serializes concurrent `steps` frames by `version`).
- **A message sent while a peer is reconnecting — is anything buffered?** No. `onBinaryFrame` only iterates `readySockets()` (sockets that completed `open`/`join`) at the instant the frame arrives (`room.ts:111-113, 266`); a peer mid-reconnect is not in that list and the relay holds nothing for it — the frame is simply never delivered to that peer. Nothing server-side buffers or replays. Recovery is entirely client-driven: a guest reconnecting re-sends `join` then `need-doc` once `ready` fires again (`transport.ts:138-141`), and the host answers with a fresh, complete `docFrame()` (`session.ts` `onPeerJoined`/`handleNeedDoc`) — never a backlog of missed frames.
- **One-document assumptions in the relay itself:** NONE. `room.ts`'s `onBinaryFrame` (lines 257-267) is explicit that "a binary frame is opaque here — the relay forwards it and never looks inside it." The relay has no concept of documents, projects, or content at all — it only knows peers, a host secret, and byte counts. The relay's limits (5 people, 256 KiB/frame, 12 hours, 2-minute host grace) are already PROJECT-scoped, not document-scoped — nothing in `apps/share/src` would need to change for a session to carry a whole project instead of one document. The constraint is entirely on the STUDIO side (§1 above): the wire protocol inside the sealed bytes (`protocol.ts`) and the single-document session shape (`session.ts`/`authority.ts`).

## 3. Materials

**The type.** `packages/core/src/document.ts:251-282`. A Material is TEXT ONLY, never a file, audio, or image:

```
export interface MaterialSource { id: string; text: string }      // document.ts:251-255
export interface MaterialItem {
  id: string
  title: string
  sources: MaterialSource[]   // every place it came from, writer's own order (ADR 0170)
  body: string                // the material's text: a quote, an excerpt, or a note
}                                                                    // document.ts:266-282
```

Materials are "a first-class LINKED sibling of the manuscript... NOT a generic notes bin" (comment, document.ts:257-264), deliberately excluded from word count, runtime readout, export, and back-catalogue search. There is no `MaterialSource.text` fetch or resolution — "Never fetched, never checked, never resolved: this is a line the writer typed" (document.ts:240-242, ADR 0004). No file/audio/image material type exists anywhere in `packages/core/src` or `apps/studio/src/pages/editor/materials/` — grepped for `audio`, `.mp3`, `.wav`, `Blob`, `upload`, `File(` in the materials code and found nothing.

**Where the bytes live.** Inside the project's own JSON: `blankMaterial()` (document.ts:2966-2968) mints `{ id, title: '', sources: [], body: '' }`; `addMaterial(doc, item)` (document.ts:2976-2978) appends it to `StudioDocument.materials` — the SAME persisted document record the manuscript itself lives in (via the writer's storage, IndexedDB or localStorage per `shared/persistence`, unrelated to any separate file store). Created in the app via `StudioProvider.tsx:4868`, `addMaterial()` → `applyEdit((cur) => addMaterialPure(cur, blankMaterial()))`.

**Size cap: none found.** No `maxLength`, no byte/character ceiling anywhere in `document.ts` for `MaterialItem.title`/`.body`/`MaterialSource.text`. `apps/studio/src/pages/editor/materials/MaterialReader.tsx`'s own header (lines 59-65) cites a REAL production Material body of 28,235 characters that once rendered at 0px height before ADR 0031/0040 fixed the reading surface — concrete evidence materials run tens of thousands of characters in practice, with no upper bound enforced.

**How shown.** `MaterialReader.tsx` — a reading/editing surface, either a docked pane (ADR 0031) or a full page (ADR 0040), editable, with the sources list below the body (GOV.UK `add_another` pattern) and marks/keyword highlighting inside the body text (ADR 0228).

**Against the relay's cap.** The relay's `maxFrameBytes` is 262,144 bytes (256 KiB) per SEALED frame (`packages/core/src/liveSession.ts:36`). A material's `body`/`title`/`sources[].text` are plain UTF-8 strings; even the 28,235-character example above is roughly 28-56 KB depending on script (Arabic runs ~2 bytes/character in UTF-8) — well under one frame. A material would need MANY frames only if it were unusually large (a body of several hundred thousand characters, not seen in this codebase) or if it travelled bundled with a large batch of other project data in one frame; as plain text, one ordinary material fits in a single relay frame with wide headroom. NOTE (ties to Q1/Q6): materials are NOT part of the ProseMirror document the co-writing engine's `DocFrame` carries today — the canvas schema (`apps/studio/src/shared/canvas/schema.ts:11-13`) defines only `doc → title, section+`; materials, comments, keywords, takes, cuts, versions and translations all live on the surrounding `StudioDocument`/`Project` record, entirely outside today's wire protocol (see §6 Surprises).

## 4. Other records' sizes

**Versions — a FULL document copy, confirmed by the type itself.** `packages/core/src/version.ts:11-33`, `DocumentVersion.snapshot: StudioDocument` (line 32) — "A structural clone of the document at save time" — `makeVersion()` (lines 39-52) builds it with `structuredClone(doc)` (the WHOLE `StudioDocument`: manuscript sections, materials, comments, takes-anchors, etc., everything that document type carries). So one version record is roughly the same size as one whole document's JSON — the single largest per-record size among the four, and it repeats in full at every save (no diffing/delta storage in this type: `DocumentVersion` stores the complete snapshot, not a patch against its `parentId`). `DocTakes`/versions live per-document (`KtbBundle.versions` keyed by document id per `ktbFormat.ts:53`), so N saves means N full-document-sized records.

**Takes — one section's text, small.** `packages/core/src/takes.ts:49-94`, `Take { id, anchorId, text, preview, name, description(?) }` (roughly; `text` is "the alternate's full text — what goes into the section when it is chosen," line ~52) — bounded to ONE section's body, not the whole document. `preview` is capped at 90 characters (`PREVIEW_MAX`, takes.ts:110). Typically a few hundred to a few thousand characters — small compared to a version.

**Cuts — one section plus its small owned metadata.** `packages/core/src/ktbFormat.ts:29-45`, `KtbCut { id, docId, section: Section, title, preview, cutAt, heldBeats?, comments?, breathMarks?, links?, passageLinks?, deliverables? }` — carries the FULL removed `Section` (its body text) plus whatever held beats, range comments, breath marks, lineage links, passage links and deliverables belonged to that one section. Bigger than a bare Take (it drags associated records along) but still scoped to one section, not the whole document — small to medium.

**Translations — one language's worth of the WHOLE manuscript, N languages, unbounded.** `packages/core/src/translations.ts:30-90ish`, `Translation { id, language, code?, register?, numerals?, sections: Record<string,string>, reviewedSource?: Record<string,string>, ... }` — `sections` is the translated text for EVERY section, keyed by section id (line ~68), i.e., roughly the same total text volume as the whole manuscript, once per language. The module header states explicitly "N LANGUAGES, never one slot... unbounded" (translations.ts:12-14) — so total translation volume for a project scales with section-count × language-count, each language roughly manuscript-sized.

**For a guest arriving with the whole project:** ranked roughly smallest-to-largest per record: a Take (one section) < a Cut (one section + small metadata) < a Translation (one language, whole manuscript) ≈ a Version (whole document, ALL fields) but repeated once per save. A project with many saved versions and several translated languages could well exceed the relay's single 256 KiB frame cap in TOTAL even though any one material or one section fits easily — this is why T1-6's brief in ADR 0235 flags "the materials' files through the relay, sealed, in pieces under its message cap" as its own later unit (T1-11) and why a real send of "everything" will need chunking across many frames, not one.

## 5. Precedent, one targeted check

Full write-up: `docs/studio/research/guest-in-the-hosts-project.md` (new file, this pass). Read first, per the rule: `docs/studio/research/INDEX.md`, `docs/studio/research/handing-work-to-a-second-person.md`, `docs/studio/research/live-shared-editing-in-a-browser-editor.md`, `docs/studio/reference/working-together-recommendation-2026-09-17.md`, plus (already on disk, directly relevant, re-read) `docs/studio/research/a-team-inside-one-studio-project.md` and `several-people-on-one-piece-of-writing.md`. Those already covered most of the landscape (six hand-off mechanisms, VS Code Live Share/Code With Me as the only two "project never leaves the host" live-editing precedents, Final Draft's no-server-storage posture). What they did not state — the five specific sub-questions this brief asks — needed one targeted fetch pass against the vendors' own current pages (Microsoft Learn, JetBrains, Final Draft's blog); a Zendesk-hosted Final Draft KB article 403'd, consistent with the corpus's own prior note on that domain.

**Headline findings (full quotes and URLs in the new research entry):**
- **VS Code Live Share**: "the entire solution is available the moment a guest joins" (learn.microsoft.com/en-us/visualstudio/liveshare/overview/features, fetched 2026-09-23) — default is the WHOLE project tree, narrowed only by an explicit `.vsls.json` opt-out (`excludeFiles`/`hideFiles`). A guest's Ctrl+S writes through to the HOST's own disk, never the guest's (a closed GitHub feature request asking for guest-local save is itself the confirming evidence). Read-only mode is an explicit host toggle; a blocked action shows a UI message ("The host doesn't allow[] running this command"). Session end: "the moment a host ends a collaboration session, the content is no longer available," temp files auto-cleaned.
- **JetBrains Code With Me**: "There are no restrictions in accessing different parts of the host's project... if the host gives permissions" (jetbrains.com/help/idea/2025.3/faq-about-code-with-me-security.html, fetched 2026-09-23) — same whole-project-by-default shape; a "hide files" narrowing exists but is explicitly "not a guaranteed restriction." Default guest permission is read-only; a blocked action surfaces a notification with a "Request to edit files" link the host approves/declines. Ending the session "terminates the session and disables all the guests." The CLIENT app persists on the guest's machine across sessions; the shared CODE itself does not.
- **Final Draft Collaboration**: the odd one out — no "whole project" concept at all. A collaborator "will see on their screen what you as the host sees on your screen" (finaldraft.com/blog/collaborative-writing, fetched 2026-09-23), a mirrored view of the ONE open script, not an independently browsable tree. Save happens only at session end, and EVERY participant keeps their own full local copy ("Your computer and your colleagues' computers are the only place where the work is saved") — the opposite of "keeps nothing," unlike the other two.
- **What this means for Katib**: ADR 0235 §5's ruling (whole project in the tree, opt-out not opt-in, nothing on the guest's disk) matches the VS Code Live Share / Code With Me shape, not the Final Draft shape — even though Final Draft is the writing-trade precedent named for "write on the same page together." No precedent's save mechanism matches Katib's own (writer's tab is the sole save point) exactly; Live Share/Code With Me have no separate "guest save" at all because there is only ever one file on one machine.

INDEX row to add (the caller adds it, not this pass, per the brief):
`- [A guest inside the host's whole project — three named precedents, checked directly](guest-in-the-hosts-project.md) — VS Code Live Share and JetBrains Code With Me default a guest to the WHOLE project the instant they join, narrowed only by an explicit host opt-out; a guest's Ctrl+S writes to the host's own disk in Live Share, never the guest's; Final Draft mirrors only the host's current screen and gives every participant their own saved copy at the end — the odd one out. Checked 2026-09-23`

## 6. Surprises

1. **The wire protocol has no document-id field at all.** `DocFrame`/`StepsFrame`/`ConfirmedFrame` (protocol.ts:56-80) carry `epoch`+`version` but nothing naming WHICH document — because today there is only ever one. Multiplexing many documents over one relay session needs a document id added to every frame, not just a bigger `CoWritingSessionImpl`.
2. **The ProseMirror `doc` the engine syncs is narrower than "a document."** The canvas schema is `doc → title, section+` (`shared/canvas/schema.ts:11-13`) — the manuscript BODY only. Materials, comments, keywords, takes, cuts, versions and translations all live on the surrounding `StudioDocument`/`Project` record, entirely outside `CoWritingAuthority`'s `PMNode` and outside every protocol frame. Today's engine does not merely sync "one document out of many" — it syncs one FRACTION of one document, and has no mechanism at all for the rest, even for the single open document.
3. **`useCoWritingHost.ts` actively ENDS the session when the open document changes** (lines 74-79, 92). This is the opposite of what a whole-project session needs — it is deliberately hostile to a session that should survive the writer moving between documents. This is the single piece of code most directly in the way of the ruling in ADR 0235 §5.
4. **The relay itself needs nothing new.** `apps/share/src/room.ts` treats every binary frame as opaque bytes and has no document concept, no people limit tied to content, and no per-document logic anywhere — its 5-person/256 KiB/12-hour/2-minute-grace limits are already project-scoped, not document-scoped. The whole burden of "whole project, live" sits on the studio side (`apps/studio/src/features/cowriting/`), not the relay.
5. **A version is a FULL document clone, repeated every save, with no delta storage** (`version.ts:32`, `structuredClone(doc)`) — sending "every version" to an arriving guest, verbatim, would be the single most expensive record type to transmit, potentially dwarfing the relay's 256 KiB single-frame cap for a document with much history. ADR 0235's own T1-11 ("materials' files... in pieces under its message cap") anticipates chunking for materials; nothing on record yet anticipates chunking or excluding old versions.
6. **The guest's own separate tree duplicates the studio's real canvas stylesheet wholesale** ("All CSS" rose from 36 kB to 40 kB, ADR 0235's Stated Limits) — a concrete, already-measured cost of the very isolation-by-a-second-tree approach the owner rejected on sight ("it should be the same studio"). This is direct evidence for why T1-9 deletes the guest tree rather than patches it.
7. **`guestIsolation.test.tsx`'s two guards (static import-graph walk + runtime storage-touch spy) currently PROVE the isolated-tree design the owner overturned.** They do not merely need deletion — a mount-inside-the-real-app design still needs an equivalent promise enforced ("nothing the guest does writes to the guest's own disk"), just proved a different way (e.g., at the storage PORT itself, per T1-8's "one door to storage" plan already on record), so this is real replacement work, not a subtraction.
8. **Final Draft — the studio's own precedent for co-writing at all — is NOT the precedent for "whole project."** Its guest sees only a mirrored view of the host's current screen, one script, and every participant leaves the session holding an independent full local copy. Reusing "the Final Draft way" uncritically for the whole-project ruling would be reusing the wrong half of the wrong precedent; VS Code Live Share and JetBrains Code With Me are the precedents that actually match ADR 0235 §5's shape.

## What the build must cover

- A document identifier must be added to `DocFrame`/`StepsFrame`/`ConfirmedFrame`/`PresenceFrame` (or an equivalent envelope) — protocol.ts's six frames carry none today (§1a, §6.1).
- `CoWritingAuthority` must become one-per-document, not one-per-session — `session.ts`'s `authority`/`view`/`epoch`/`joinVersion`/`cachedPlugins` fields are scalar today (§1c, §1d).
- The engine must sync more than the ProseMirror body — materials, comments, keywords, takes, cuts, versions, translations live entirely outside today's `doc` and need their own place on the wire or a different sync mechanism entirely (§1f, §3, §4, §6.2).
- `useCoWritingHost.ts`'s document-change-ends-the-session behaviour (lines 74-79, 92) must be replaced with something that survives the writer moving between documents, since a whole-project session by definition spans documents (§1h, §6.3).
- The guest's own separate tree (`GuestApp.tsx`, `GuestArrival.tsx`, `GuestPage.tsx`, `GuestPeopleStrip.tsx`, `GuestEnded.tsx`, `guestIsolation.test.tsx`, and `main.tsx`'s pre-provider branch) is the part ADR 0235 T1-9 already names for deletion; `PeopleList.tsx` (reused by both trees) and the protocol/authority/session/transport engine files are the parts to keep and extend (§1g).
- Whatever mounts the guest inside the real app needs an equivalent "nothing reaches the guest's disk" guarantee, proved a different way now that `guestIsolation.test.tsx`'s own static+runtime guards assume a separate tree (§6.7); T1-8's planned storage port is the on-record place to anchor it.
- Sending "the whole project" to an arriving guest cannot be one `docFrame()`-style full-JSON send per record type without limits: versions are full-document clones with no delta storage (§4, §6.5) and materials/translations are unbounded in count and size (§3, §4) — chunking under the relay's 256 KiB `maxFrameBytes` (already anticipated for materials as T1-11) likely needs to cover versions and translations too, or an explicit choice to send less than everything (e.g., not every saved version).
- The relay itself (`apps/share/src`) needs no change for a whole-project session — its limits are already project-scoped, not document-scoped (§2, §6.4).
- Whichever precedent grounds the whole-project design should be VS Code Live Share / JetBrains Code With Me (both default to whole-project access, opt-out not opt-in, nothing kept on the guest's disk) — not Final Draft, whose own "guest sees only the host's current screen" and "everyone keeps a local copy" shape is the opposite of ADR 0235 §5's ruling (§5, §6.8).
