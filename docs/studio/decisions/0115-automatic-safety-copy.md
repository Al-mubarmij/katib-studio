# 0115 — The automatic `.ktb` safety copy

**Status:** Accepted (2026-08-26). Unit 4 (the last) of the data-safety readiness phase
(ADR 0111), implemented exactly from the committed binding spec
[`../reference/data-safety-grounding-2026-08-25.md`](../reference/data-safety-grounding-2026-08-25.md)
§3 (plus §4's `file.backupNow` command paragraph) and "Cross-cutting notes", with sources
in [`../research/local-first-data-safety.md`](../research/local-first-data-safety.md) §3.
Builds on ADR 0112 (`storagePersisted`, the persist path), ADR 0113 (PWA installability),
and ADR 0114 (the honest storage surface, whose own "Automatic backups: none yet" absence
row this unit finally makes real). Amended by ADR 0248 (2026-09-26): the banner asking for a backup copy goes for everyone; the backup folder stays for a signed-out desk only.

## Context

A writer's only copy of their work lives in one browser's storage. ADR 0112/0113/0114
answered "is this browser's storage protected" and "does the writer know". This unit
answers the harder question the deployment assessment named as the #1 pre-launch risk:
if the browser clears its storage anyway (Safari's 7-day window, a wiped profile, a
mistaken "clear site data"), is there a second copy anywhere? Before this unit, the
answer was "only if the writer remembers to run File ▸ Copy this project to a file" — a
real, working escape hatch, but one that depends entirely on the writer's own memory.

## Step 0 — the one targeted verification

The orchestrator's working hypothesis: Scrivener's own Backup preferences already ship
this exact shape — a chosen folder, "back up with each manual save", "keep the most
recent N" — as one real product, not a synthesis. Checked directly, 2026-08-26 (full
finding in the research corpus, §3's dated follow-up):

- **[Literature & Latte's own blog](https://www.literatureandlatte.com/blog/how-to-back-up-your-scrivener-projects)**
  confirms a chosen backup folder and an "Only Keep" menu offering 3/5/10/25 kept copies.
- **Two independent secondary sources** ([loreteller.com](https://loreteller.com/learn/scrivener-backup-recovery/)
  and a corroborating search aggregate) quote the SAME exact checkbox label, **"Back up
  with each manual save"** (off by default in Scrivener), and both name **File ▸ Back Up
  ▸ Back Up Now** as the on-demand command — the real precedent this unit's own
  `file.backupNow` label ("Back up now") is transcribed from.
- **Verdict: CONFIRMED.** Scrivener genuinely ships a chosen folder + manual-save trigger
  + small numeric retention cap as one real, shipped feature. **This ADR is written on
  that footing**: Unit 4 transcribes Scrivener's own backup-preferences MODEL onto the
  File System Access mechanism (the plumbing Scrivener, a native app with real file
  access, never needed) — not a three-part synthesis of unrelated products, which is what
  the spec's own §3 framing assumed before this verification. What genuinely IS a
  synthesis, and stays framed as such: the FSA directory-handle mechanism itself (Logseq's
  real, confirmed pattern) combined with Scrivener's preferences MODEL layered on top of
  it — Scrivener itself never had to solve "how does a web page get a folder handle".
- Not independently verified: the PDF manual's or in-app panel's own literal pixel-level
  labels — WebFetch could not reach Literature & Latte's manual or knowledge base
  directly this pass. Flagged honestly, not presented as a screenshot-level match.

## Decision

**1. Reconciling ADR 0011 — stated in full, because this is the one thing a future
session must never get backwards.** ADR 0011's save model is unchanged: **explicit
`save()` (⌘S / File ▸ Save) remains the ONLY durable checkpoint.** A document becomes
"saved" exactly when `repository.save()` succeeds and a version is recorded — nothing in
this unit touches that moment, that condition, or the meaning of "saved"/"unsaved
changes" anywhere in the UI. The automatic backup this unit adds is a **byproduct OF**
that same checkpoint, written to a DIFFERENT place (a folder on disk, via `writeAndRotateBackup`)
immediately after the checkpoint succeeds — never a second way to become saved, never a
trigger of its own, never running on a timer. **This is explicitly NOT autosave**:
autosave would mean the studio deciding WHEN to write the durable checkpoint; this unit
never touches the checkpoint's timing at all — it only asks "given that a checkpoint just
happened, should a copy also go to the writer's chosen folder?" A cancelled Save never
produces a backup (there is no success to piggyback on); a failed automatic backup never
un-saves the document, never marks it dirty, and never surfaces as a save failure (see
§6). The single word this reasoning rests on — "backup" — is now reserved in
`vocabulary.test.ts` with exactly this meaning, distinct from Save and from the manual
export.

**2. Schema: `db.ts` v2 → v3, additive only**, following the file's own documented
pattern exactly (read `db.ts:1-16` before touching it, per the spec's cross-cutting
note). A new `backupHandle` store — no keyPath, a single row at the fixed key
`'default'` — holding `{ handle: FileSystemDirectoryHandle, grantedAt: string }`
(`StoredBackupHandle`). `documents`/`projects` are completely untouched; a `db.test.ts`
proves the upgrade path directly by hand-seeding a real v2 database (`documents` +
`projects` only, one pre-existing document) and confirming `getDb()` at v3 adds the new
store without touching the seeded data.

**3. A new one-concern module, `shared/persistence/backupFolderStore.ts`**, beside
`crashBackup.ts`/`cutsStore.ts`/`versionsStore.ts`. It owns everything about WHERE the
folder is and WHETHER writing to it is currently possible:
- `hasDirectoryPickerSupport()` / `pickBackupDirectory()` / `queryBackupPermission()` /
  `requestBackupPermission()` — feature-detected exactly like `storagePersistence.ts`'s
  own primitives, `'unsupported'` never confused with a denial. `queryPermission`/
  `requestPermission`/directory iteration (`keys()`) are declared locally
  (`BackupDirectoryHandle extends FileSystemDirectoryHandle`) because TypeScript's
  `lib.dom.d.ts` ships the STATIC handle shape but not these methods — the identical gap
  `ktbArchive.ts`'s own header comment already names for the picker functions.
- `storeBackupHandle()` / `loadBackupHandle()` / `clearBackupHandle()` — the v3 store's
  only readers/writers.
- `suggestedBackupFileName()` — reuses `ktbArchive.ts`'s own `suggestedKtbFileName()`
  sanitizer for the base name (never a second sanitizer), joined with the em dash
  `publish.ts`'s `publishArchiveFilename()` already uses for a date suffix (ADR
  0086/0107 territory), but carrying a FULL timestamp (`2026-08-26 14-32-05`, colons
  replaced for Windows) rather than a bare date — second-level granularity is what lets
  several same-day backups coexist long enough for rotation to prune between them.
- `pruneBackupFileNames()` — PURE, newest-first, oldest dropped past the cap; the
  timestamp format sorts correctly as plain text, no date parsing needed.
  `rotateProjectBackups()` wraps it against a real directory (`keys()`/`removeEntry()`),
  best-effort: a listing or removal failure is swallowed, because a stale extra copy is a
  smaller problem than turning a JUST-SUCCEEDED backup into a reported failure.
- `getLastBackupRecord()` / `recordBackupSuccess()` / `recordBackupFailure()` — the
  small per-project record, `crashBackup.ts`'s `katib.backup.<id>` key-prefix idiom
  (`katib.autobackup.<projectId>`). **Both the automatic engine AND a successful manual
  export write into this SAME record** — a completed `File ▸ Copy this project to a
  file` genuinely puts a fresh copy outside the browser too, so it counts toward "when
  was this project last protected" for the export reminder (§5) on browsers that can
  never run the automatic engine at all. It does NOT count as an "automatic backup" in
  Preferences (`describeAutomaticBackup()` only ever reads an `origin: 'automatic'`
  success) — crediting a manual act to the automatic mechanism would be exactly the kind
  of dishonest status ADR 0004 refuses.
- `describeAutomaticBackup()` — the ONE sentence function the Preferences pane reads, so
  it can never say something the engine's own recorded state disagrees with (the same
  "one fact, one home" reasoning `storagePersistedSentence()` already established).

**4. The write mechanics live beside `saveKtb()` in `ktbArchive.ts`, not in the new
module** — `writeKtbToDirectory()` is the one other place `.ktb` bytes touch a real
filesystem, and it copies `saveKtb()`'s own proven try/write/catch/0-byte-husk-cleanup
shape (`:288-324`) for this exact API's failure modes. It differs from `saveKtb()` in
the one way that matters: a failure is RETHROWN, never swallowed into a download
fallback, because the caller (the engine) needs to know a specific automatic attempt
failed so it can record that fact rather than silently doing nothing. `saveKtb()` itself
now returns `Promise<boolean>` (`true` = a copy actually left the browser, `false` = the
writer dismissed the dialog) — every existing call site already discarded the return
value, so this is additive; `exportProject()` reads it to decide whether a manual export
counts as a real protective copy for the reminder (a cancelled dialog must never be
recorded as one).

**5. The engine: `StudioProvider`'s `runBackupAfterSave()`**, called fire-and-forget from
`save()`'s SAME success branch ADR 0112's `persist()` request already rides (right after
`setLastSavedAt`/`setSavedTick`) — the cadence is "with each explicit Save", Scrivener's
own model, tied to ADR 0011's own checkpoint moments, never a new independent clock.
Three branches:
- **Connected + permitted** (`kind: 'active'`): calls `exportProjectToKtb()` — the EXACT
  same bytes `file.exportProject` produces, never a second serialization — then
  `writeAndRotateBackup()` against the remembered folder, then records success or
  failure. **Nothing here can ever throw into `save()`**: the whole body is wrapped in
  its own try/catch, and a rejection is recorded via `recordBackupFailure()`, never
  re-thrown, never surfaced as a save error. Proven directly:
  `StudioProvider.backupEngine.test.tsx` mocks a rejecting `writeAndRotateBackup` and
  asserts `save()` still resolves cleanly with no notice and a clean (`dirty: false`)
  document.
- **No folder connected yet** (`kind: 'none'`): silent — nothing to write to, and
  Preferences carries the invitation instead. No nagging.
- **This browser cannot offer a folder at all** (`kind: 'unsupported'`): the honest
  fallback (§5 below).

**6. Permission lifecycle — on provider boot**, the SAME mount-effect seam ADR
0112/0113 already use: load the remembered handle, `queryPermission` silently (never
prompts on its own). `'granted'` → active. `'prompt'` → paused, ONE non-nagging notice
this session ("Backups are paused until you reconnect "<folder>".", action "Reconnect
backup folder"). `'denied'`/missing → paused/none, stated plainly in Preferences, no
notice at all — a denial is not something to keep asking about, the same posture ADR
0112 already takes for `persist()`. `requestPermission()` — the possibly-prompting call —
runs ONLY from a real click handler: the reconnect notice's action, Preferences' own
"Reconnect…", or `backupNow()`'s own click.

**7. The chooser — Preferences ▸ Backups**, a native `showDirectoryPicker({mode:
'readwrite'})` call behind "Choose a backup folder…" (none connected) / "Change…" +
"Stop backing up" (connected) — no custom widget, no patterns-table row (the guard's own
preferred outcome is reuse of the native picker, exactly as `saveKtb()` already does).
Where FSA is absent (Safari/Firefox, confirmed via caniuse in the corpus): the pane
states plainly that this browser cannot offer a folder, and shows no chooser at all —
there is nothing it could do.

**8. The fallback reminder (Safari/Firefox)** — a dismissible, non-sticky notice
pointing at the EXISTING `file.exportProject` handler (one shared writer, never a
duplicate), shown at most once per session (an in-memory ref, this component's own
lifetime — a reload starts a fresh session) and only when `isBackupReminderDue()` says
the last known protective copy (manual OR automatic — automatic is impossible here, so
in practice always manual) is older than **7 days** or absent. **The 7-day figure is
reasoned, not cited**: Safari's own storage-eviction window is seven days, so a reminder
cadence shorter than that window is the only cadence that can plausibly matter — no
external source states this AS a reminder-cadence recommendation, and it is **open to
owner override**.

**9. `file.backupNow` in `commands.ts`**, modeled exactly on `file.exportProject`
(`NEEDS_PROJECT`, `run: (c) => c.backupNow()`), labeled **"Back up now"** — Time
Machine's own menu-bar label for the identical act, and now independently confirmed as
Scrivener's own label too (Step 0 above). Its own separator-fenced group (`'backup'`),
placed directly beside the export/import pair it complements (adjacent, per the corpus's
menu-ordering rule) rather than folded into `'project-copy'` — a recurring write to a
remembered folder and a per-call export dialog are close cousins, not the same promise.
The `file.exportProject` row's own long-standing comment ("the only two rows here that
act on the project") is corrected in place with a dated note rather than silently left
wrong. Three branches, proven in `StudioProvider.backupEngine.test.tsx`: connected →
immediate write + a result notice; no folder yet (Chromium) → the chooser, then a write
on success; unsupported → `exportProject()` itself runs (proven by asserting the SAME
`downloadFile` call `saveKtb()`'s own fallback makes) — one shared writer.

**10. The dated supersession of the Preferences pane's "no backup folder" stance.** The
pane's "What is not here" row stated, as this studio's own deliberate design position:

> No autosave, no backup folder and no backup frequency. Scrivener has all three; this
> studio deliberately does not, because an interval to set is the first half of saving
> behind your back. To keep a copy somewhere else, use File > Copy this project to a
> file, which writes one `.ktb` file holding the whole project.

**This is superseded, dated 2026-08-26.** A backup folder and a backup frequency (albeit
one fixed frequency — "with each Save", never a writer-set interval) now exist, built to
Scrivener's own transcribed model. The row's still-true half survives: there is still no
AUTOSAVE (ADR 0011 is untouched, per §1 above) — only that claim remains, rewritten
short:

> No autosave. ⌘S, or File > Save, is still the only way this studio writes durably — an
> automatic backup folder (below) is a safety copy written alongside your saves, never a
> replacement for one.

Per the spec's own explicit warning, this is NOT a silent prose edit standing alone — the
retirement is recorded here, in full, with the old sentence quoted verbatim, in the same
commit the feature that supersedes it ships.

**11. Every open decision, stated plainly, open to owner override:**
- **Rotation count: 5** per project. Mirrors the SHAPE of `versionsStore.ts`'s 50-cap,
  deliberately smaller — these are whole project archive files on the writer's real
  disk, not lightweight in-app snapshots. Scrivener's own smallest option is 3; 5 sits
  between Scrivener's 3 and its default range.
- **Cadence: every explicit Save**, not a wall-clock timer or an every-Nth-save
  throttle — ties the copy to ADR 0011's own checkpoint moments, matching Scrivener's
  "with each manual save" exactly (confirmed real, Step 0).
- **7-day reminder threshold** — reasoned from Safari's own eviction window, not cited
  from any source that recommends it as a reminder cadence.
- **Per-project scope** — mirrors `file.exportProject`'s own existing scope
  (`exportProjectToKtb`, not `exportLibraryToKtb`), so the automatic copy and the manual
  export always mean the same "one project" unit.
- **A manual export's success counts toward the reminder's "last known protective
  copy"**, but never toward the Preferences "Automatic backups" fact — a reasoned
  addition beyond the spec's own literal words, recorded here explicitly rather than
  silently decided.

**12. Guard obligations, checked, not assumed.**
- `vocabulary.test.ts`: a new row for **"backup"** — meaning the automatic safety copy,
  distinct from Save and from the manual export — was required (confirmed absent by a
  direct grep before this unit) and is added. Homes: `StudioProvider.tsx`,
  `backupFolderStore.ts`, `commands.ts`, `PreferencesWindow.tsx`, `helpContent.ts` (the
  last two also carry the STUDIO'S OWN PRE-EXISTING "crash backup" phrase, a genuinely
  different sense — both senses are explained in the same two files, exactly the
  `emphasis` row's own precedent one entry up). `crashBackup.ts`'s own
  `'katib.backup.'` key-prefix literal is exempted by `literals`, a stored id predating
  this row.
- `precedents.test.ts`: `PreferencesWindow.tsx`'s existing `Precedent:` line (already
  citing `local-first-data-safety.md` §4 for Unit 3) is extended to also cite §3 for this
  unit's chooser/actions — no new census row, an extension of the existing citation.
- `patterns.test.ts`: verified passing unchanged — the chooser is `showDirectoryPicker`
  (native, not a custom widget) and every button is an ordinary `<button>`; no row
  needed.
- A NEW test-infrastructure note, not previously load-bearing: **any test that mounts a
  real `StudioProvider` AND stubs `window.showDirectoryPicker` now touches REAL
  IndexedDB** (the boot effect's `loadBackupHandle()` call) — `PreferencesWindow.test.tsx`
  needed `fake-indexeddb/auto` added for exactly this reason (confirmed: every OTHER
  StudioProvider-mounting test file in this repo lacks that import and remains safe,
  because `hasDirectoryPickerSupport()` short-circuits before touching storage when
  jsdom's default absence of the picker is left unstubbed).

## Consequences

- A writer using Chrome or Edge who chooses a backup folder gets a second, independent
  copy of their open project, written automatically after every Save, rotated to the 5
  most recent — without having to remember File ▸ Copy this project to a file.
- A writer on Safari or Firefox gets an honest, once-per-session nudge toward the manual
  export when their last known protective copy is stale or absent — never a fabricated
  "backed up" claim on a browser that structurally cannot make one.
- ADR 0011's save contract is completely unchanged: explicit Save is still the only
  durable checkpoint, and this feature is a safety copy riding it, never a replacement.
- The Preferences pane's long-standing "no backup folder, deliberately" design stance is
  formally retired, quoted and dated here, with its still-true half (no autosave)
  preserved.
- This closes the data-safety readiness phase's four units (ADR 0111). The orchestrator,
  not this unit, closes the phase itself after live verification — nothing here marks the
  phase complete.
- Deliberately left for a later pass, named rather than dropped: an owner-facing copy
  pass over every exact sentence in this unit (flagged the same way ADR 0114 flagged its
  own four sentences); a proactive "folder unreachable / moved" detection beyond what
  `queryPermission` itself reports; and a real end-to-end live-browser walkthrough
  (choosing a real folder, confirming real files appear and rotate) — this unit's own
  gate proves logic + wiring only, per the standing INFRA-STALL rule against starting a
  browser mid-build.
- Tests: `db.test.ts` (+1, the v2→v3 upgrade itself), `backupFolderStore.test.ts` (+36,
  the module's own logic against real feature-detection and a function-free IndexedDB
  round trip), `StudioProvider.backupEngine.test.tsx` (+13, the provider wiring: boot
  states, the engine's write/failure/none branches, the reminder's once-per-session gate,
  `backupNow()`'s three branches), `ktbSave.test.ts` (+4, `saveKtb()`'s new boolean return
  and `writeKtbToDirectory()`'s own husk-cleanup/rethrow shape), `helpContent.test.ts`
  (+3, the Saving page's new fact and corrected "two ways" claim),
  `PreferencesWindow.test.tsx` (+2, net: the retired-prose test rewritten, three new
  reachable-state tests added, two now-stale ADR-0114-era tests removed). Studio tests
  1648 → 1707; core unchanged at 1101.

## Addendum — live verification (2026-08-26, orchestrator, real Chromium via `vite preview`)

The walkthrough this unit's own gate could not perform was run immediately after the
commit, against the built `dist/` on `:4173`. Because a native OS folder-picker dialog
sits outside any page automation, `showDirectoryPicker` was shimmed to return a REAL
`FileSystemDirectoryHandle` from the origin-private file system (OPFS) — the same
interface, real `createWritable` writes, native `queryPermission` — so everything from
the button click down ran the true code path against a real filesystem:

- **Chooser**: Preferences ▸ Backups' "Choose a backup folder…" connected the folder;
  the fact row read *Connected to "backup-test". No backup written yet.* with Change… /
  Stop backing up beside it.
- **Engine**: each explicit File ▸ Save wrote a real `.ktb` into the folder —
  timestamped, project-named (`YouTube video — 2026-08-25 21-36-26.ktb`, …).
- **Rotation**: after more saves than the cap, the folder held EXACTLY five files and
  the oldest two had been pruned — verified by enumerating the directory before and
  after two further saves (count stayed 5, the oldest name advanced).
- **The bytes are the real format**: a backup file parsed as JSON with the `.ktb`
  bundle's own shape (`app`, `appVersion`, `ktbFormatVersion`, `project`, `documents`,
  `cuts`, `materials`, `savedLines`).
- **File ▸ Back up now** sits beside the manual-export pair and posted *Backed up to
  "backup-test".*; the Preferences fact then read *Last backup: 8/26/2026, 1:37:43 AM
  to "backup-test".*
- **Not live-verifiable here, stated honestly**: the Safari/Firefox reminder fallback
  (this Chromium has the API; the unsupported path is jsdom-covered), a real
  Firefox `persist()` prompt, and a genuine quota-full save (the QuotaExceededError
  branch is test-covered). These stand on their tests, not on a live sighting.

The test data (the OPFS folder and the preview origin's IndexedDB/localStorage) was
removed after the walkthrough.
