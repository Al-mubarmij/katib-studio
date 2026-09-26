# 0114 — The honest storage-status surface

**Status:** Accepted (2026-08-26). Unit 3 of the data-safety readiness phase (ADR 0111),
implemented exactly from the committed binding spec
[`../reference/data-safety-grounding-2026-08-25.md`](../reference/data-safety-grounding-2026-08-25.md)
§4 and its Cross-cutting notes, with sources in
[`../research/local-first-data-safety.md`](../research/local-first-data-safety.md) §4.
Builds on ADR 0112 (unit 1, `storagePersisted` on the studio context) and ADR 0113
(unit 2, PWA installability), both shipped this same phase. **The placement is superseded by ADR 0162** (2026-09-03): the storage fact leaves the status bar. Everything else stands, including the four honest states, one sentence per state, no colour and no verdict, and the Preferences ▸ Backups row. _(Supersession written back 2026-09-11, ADR 0221 rule 2.)_ Amended by ADR 0248 (2026-09-26): the storage facts in Preferences are a signed-out device's; a signed-in writer has no Preferences ▸ Backups.

## Context

ADR 0112 made `storagePersisted` a real, honestly-typed fact (`true` / `false` /
`'unsupported'` / `null`) — and left it unsurfaced on purpose, deferred to this unit. A
writer had no way to see whether this browser's storage was protected, how much of it
was in use, or what actually stands between them and losing work today. This unit is
**read-only**: it shows facts the studio already computes. It does **not** build the
backup engine (a remembered folder, `file.backupNow`, a live "last backup at T" value) —
that is Unit 4, ADR 0115, named explicitly in the spec's own dependency order (§0 item
5 depends on this unit's status surface existing, not the other way round). So every
backup-related fact here states an honest **absence**: no automatic backup exists yet,
and the manual `.ktb` export is the one protection today — the studio's own `.w-empty`
discipline (say plainly what is not there) applied to a fact row rather than a whole
panel.

## Decision

**1. Three real-world precedents, three real surfaces — no new surface class.** The
spec's own reading (§4) maps each precedent onto a control the studio already ships;
this unit builds nothing new in kind, only new content on three already-precedented
files:

- **Google Docs' beside-the-title, always-on chrome fact** → a second status-bar item,
  immediately beside `saveState`
  (`apps/studio/src/pages/editor/EditorPage.tsx:4066-4102`, the new
  `ed-statusbar-storage` item).
- **Excalidraw's help-area disclaimer** (the fuller, honest explanation kept out of the
  terse chrome fact) → the existing **Saving, history and backups** Help page
  (`apps/studio/src/pages/help/helpContent.ts`, the `SAVING` page), extended rather
  than replaced with a new page — "where work lives" and "what protects it" is
  precisely that page's own stated subject already.
- **draw.io's at-the-decision-point warning** → the existing Preferences ▸ Backups pane
  (`apps/studio/src/pages/preferences/PreferencesWindow.tsx:508-566`), extended with
  three new fact rows in the SAME `<dl className="pw-facts">` dt/dd shape the pane
  already uses.

Both `EditorPage.tsx`'s and `PreferencesWindow.tsx`'s head-comment `Precedent:` lines
are extended (not replaced) to also cite `research/local-first-data-safety.md`, per the
spec's own guard obligation — `precedents.test.ts` checks the citation exists on disk;
`HelpWindow.tsx` needed no new census row, since adding content to an already-precedented
surface is not a new surface (the spec's own explicit note).

**2. The status-bar item, exactly.** `storageStatusLabel()` (`EditorPage.tsx`, beside
`formatSavedAt`) maps `StoragePersistedStatus` to a terse, 2–4-word label:

| State | Status-bar label |
|---|---|
| `true` | **"Storage protected"** |
| `false` | **"Storage at risk"** |
| `'unsupported'` | **"Storage status unknown"** |
| `null` (not yet checked) | *(nothing — the item does not render)* |

`null` renders nothing — no spinner, no guess — the same discipline `saveState` itself
already follows before the first save. The fuller sentence rides the EXACT `BasisCard`
idiom the runtime-target item already uses two items over (`openDirection="up"`, the
status bar sits at the window's bottom) — no new tooltip mechanism, per the spec's own
instruction. **Exact wording, open to owner override — copy, not mechanism:**

- `true` → *"Your work is protected from being cleared automatically to free up space
  in this browser."*
- `false` → *"Your browser may clear this if it needs space. See Help for what
  protects your work today."*
- `'unsupported'` → *"This browser does not report whether your storage is
  protected."*
- `null` (only reachable in Preferences, never in the status bar) → *"Not checked
  yet."*

This is UX copy per the spec's own §4 open decision (confidence: n/a, "flag to a copy
pass"), not a research-settled sentence — a later pass may reword it freely; the
mechanism (one shared sentence, read by two surfaces, never overselling `persist()`
into "your data is safe") is the part this ADR fixes. The sentence function
(`storagePersistedSentence`, `shared/persistence/storagePersistence.ts`) is the ONE
place it is written, so the status bar and Preferences cannot drift apart on the same
fact — the same "one fact, one home" reasoning `twoClocksMethod` already applies
elsewhere in this file.

**3. The status bar's slot budget (ADR 0013 caps it at six) is NOT broken — it is
extended the same way the two clocks already are.** The bar today holds format ·
save-state · clocks · length · target (5 named slots, 2 conditional) plus the trailing
toggle cluster (1 slot) = 6. Rather than treat storage as a 7th independent slot, this
unit COUNTS it with save-state, the same accounting move ADR 0015 already made for the
two clocks (reading + speaking time are two numbers answering ONE question, "how long
does this run," counted as one slot): save-state and storage-state are two facts
answering ONE question a writer has — "is my work safe right now" — so the leading
cluster is still one slot, format · **save/storage** · clocks · length · target ·
toggles. This reasoning is written directly into the footer's own JSX comment
(`EditorPage.tsx`, immediately above the new item) so a future container-budget review
does not have to re-derive it. **Open to owner override**: if a future review reads
this as a genuine 7th slot rather than a bundled fact, that is a container-budget call
this ADR does not foreclose — the reasoning is stated so the call can be made
deliberately, not by omission.

**4. Desktop-only, by an existing property of the branch, not a new decision.**
`.ed-statusbar` is already hidden at phone width (`editor.css`, ADR 0110 Phase 3) — its
"readouts need a mobile home" gap is already a named, tracked deferral (NOW.md, ADR
0110 Phase 4/5 notes). This unit adds one more readout to that same, already-deferred
list. Nothing here reopens or resolves that deferral.

**5. Preferences ▸ Backups gains three fact rows**, in the same `<dl className="pw-facts">`
dt/dd shape the pane already uses, appended after the existing "What is not here" row:

- **"This browser's storage"** — `storagePersistedSentence(storagePersisted)`, the SAME
  sentence function and SAME live value the status bar reads (`useStudio()`, no second
  copy of the fact).
- **"Storage used"** — a plain labeled reading of `navigator.storage.estimate()`:
  *"N MB used, of about M GB available."* `'unsupported'` states plainly: *"This
  browser does not report how much storage is used or available."* Never a percentage,
  a bar, or a color (ADR 0004). Rounds to whole MB/GB, with `<1 MB` for a real, small,
  non-zero amount rather than a misleading `0 MB`/`0 GB` — `formatStorageEstimate()`,
  `shared/persistence/storagePersistence.ts`.
- **"Automatic backups"** — stated as an honest absence: *"None yet — this studio does
  not write a copy for you on its own today. File > Copy this project to a file above
  is the one way to keep a copy outside this browser."* No button, no mechanism — that
  is Unit 4 (ADR 0115).

**The pane's standing "What is not here" prose (no autosave, no backup folder, no
backup frequency, deliberately) is left completely untouched by this unit.** The spec
is explicit that this stance is superseded by ADR 0115, not this one — editing it here
would strand a promise ("this studio deliberately does not [have a backup folder]")
with Unit 4 about to build exactly that. **The tension is real and left open on
purpose**: the pane now states, three rows apart, both "no backup folder, deliberately"
and a labeled "Automatic backups: none yet" fact that reads almost the same. This ADR
does not resolve it — ADR 0115 is where the "What is not here" paragraph gets rewritten
to match what actually ships, in the same commit the backup engine lands.

**6. The `estimate()` read is a LOCAL read in the pane, not new provider state.** The
spec left this choice open ("provider state only if genuinely required — prefer a
local read in the pane"). `storagePersisted` already lives on `StudioProvider`
(read via `useStudio()` from `PreferencesWindow.tsx`, which did not call that hook
before this unit) because ADR 0112 already needed it on the save path; `estimate()` has
no such second consumer anywhere in the app, so a `useEffect`/`useState` pair local to
`PreferencesWindow`, re-reading fresh every time the Backups category is actually
opened, is the smaller change and matches "one concern, one home" — provider state
would have added a value nothing outside this one pane reads. `readStorageEstimate()`
itself (the feature-detected wrapper) lives beside `checkPersisted()`/`requestPersist()`
in `storagePersistence.ts` — same `navigator.storage` object, same feature-detection
shape, one file per concern rather than a second file for one function.

**7. Guard obligations, checked, not assumed.**

- `precedents.test.ts`: `EditorPage.tsx` and `PreferencesWindow.tsx`'s existing
  `Precedent:` lines are extended to also cite `research/local-first-data-safety.md`;
  verified passing. `HelpWindow.tsx` needed no new row (already-precedented surface,
  new content only).
- `vocabulary.test.ts`: checked, no new row added. None of the new words — "storage",
  "protected", "at risk", "unknown", "used", "available" — are specialized studio nouns
  distinguishing two meanings on one screen (the failure mode the table exists for);
  they are used with their ordinary English meaning, the same as "Saved" or "Unsaved
  changes" beside them, neither of which is reserved either. "Backup"/"backup" appears
  in this unit's new copy (the honest-absence row, the Help page) exactly as it already
  did in the pane's pre-existing prose and `crashBackup.ts` — informally, not as a
  formal product noun — so it stays unreserved here too. **Unit 4 (ADR 0115) is where
  "Backup" becomes a real, automatic, named feature and gets its own row**, per the
  spec's own instruction; reserving it a phase early, before the feature exists, would
  have nothing real to point the row at.
- `patterns.test.ts`: `BasisCard` reuse is the compliant path by the guard's own design
  (reuse, not a new tooltip widget) — no new row.
- `records.test.ts`: NOW.md stays inside its byte budget after this entry (checked
  before commit).

## Consequences

- A writer can now see, at a glance, whether this browser's storage is protected —
  without leaving the manuscript — and get the fuller honest explanation, including the
  Safari-specific nuance (a home-screen install's own seven-day counter, not blanket
  immunity — stated by the corpus entry's own verified WebKit wording), from Help.
- Preferences ▸ Backups now states real, live facts about the browser's storage
  (persisted or not, how much is used) beside its existing crash-backup facts — still
  no fake reassurance, no score, no color-coded verdict (ADR 0004).
- Nothing here writes a backup, remembers a folder, or adds a command. Every
  backup-related sentence in this unit is a stated absence, honestly labeled — the
  studio's own empty-state discipline applied to a fact row.
- The pane's "no backup folder, deliberately" promise and this unit's new "Automatic
  backups: none yet" fact sit three rows apart, saying almost the same thing for two
  different reasons (one a design stance, one a plain status) — left as a named tension
  for ADR 0115 to resolve when the engine actually ships, not silently smoothed over
  here.
- Deliberately deferred, named rather than dropped: the mobile home for status-bar
  readouts (ADR 0110's own tracked gap); any owner-facing copy pass over the four exact
  sentences above, which this ADR marks explicitly as UX copy, not research-settled
  wording.
- Tests: `storagePersistence.test.ts` 22 (+10: `readStorageEstimate`,
  `storagePersistedSentence`, `formatStorageEstimate`), a new
  `pages/editor/StorageStatusItem.test.tsx` (7: every label state including `null`
  rendering nothing, the BasisCard sentence, `openDirection="up"`), a new
  `pages/preferences/PreferencesWindow.test.tsx` (7: the three new fact rows across
  every `storagePersisted`/`estimate()` state, the untouched "What is not here" row,
  no "Back up now" button), and 4 new assertions in `helpContent.test.ts` for the
  extended Saving page (the exact Safari sentence, the persistence explanation, the
  `.ktb` export pointer, search reachability). `standingProse.test.ts`'s
  `PreferencesWindow.tsx` row line numbers were updated (125→134, 192→201, 193→202) —
  the same three already-justified pace-field/radio captions, shifted by this unit's
  own unrelated insertions above them, not a new instance of the violation. Studio
  tests 1620 → 1648; core unchanged at 1101.

## Addendum, 2026-09-03 — the label could be wrong, and never said what moves it

The owner, on the status bar: "in the bottom bar there's this annoying label which is
storage at risk! why is there and when will it disappear i think it's just ai slop."

**It is not invented copy.** It is `navigator.storage.persisted()` returning `false`,
which is a real answer with a real consequence: this origin holds best-effort storage and
the browser may evict it under storage pressure. That is the fact this unit exists to
show, and the corpus entry it was built from warns by name against overselling the other
direction. Nothing about the label was made up.

**Two things about it were wrong, though, and both are fixed here.**

*It could be stale, indefinitely.* `storagePersisted` was written in exactly two places:
the silent boot-time read (ADR 0112) and the one-shot request after the writer's first
successful Save. Nowhere else. Chrome grants persistence silently on its own criteria —
the Site Engagement Score, whether the site was installed or bookmarked, and the
notifications permission (`research/local-first-data-safety.md` §1, web.dev's own named
list) — so the answer genuinely changes while the app is open, and the studio never asked
again. A writer refused at boot read "Storage at risk" for the whole session even after
the grant arrived. The honest answer to "when will it disappear" was "not until you
reload", which is the label being WRONG rather than merely persistent.

The silent check now re-runs on the two moments that can carry a new answer: the document
becoming visible again, and the `appinstalled` event, which is the exact moment one of
Chrome's named criteria flips. `checkPersisted()` never prompts, so re-reading carries
none of the hazard the boot/first-Save split exists to manage, and that split is
untouched — the one possibly-prompting call still happens once, still after the first
Save.

*It never said what moves it.* The sentence ended at "See Help for what protects your work
today", which answers a different question than the one a writer standing in front of the
label is asking. It now names the mechanism: browsers decide this themselves, and
installing the studio as an app is one of the things they count. Worded as what browsers
COUNT, never as a promise that installing grants it — the decision stays theirs, and
promising a grant would be the same overselling the corpus warns about, pointed the other
way.

**Guarded.** `StorageStatusItem.test.tsx` gains three cases: the label follows a grant
that arrives while the writer was away, it follows the grant on `appinstalled`, and the
sentence names what moves it without promising it. The first two were confirmed against
the pre-fix effect and fail on it.

**Not done here.** Whether an always-on storage line belongs in the status bar at all is
the owner's call, not this addendum's. It is a true fact, shown the way ADR 0114 grounded
it, and it now stays true; making it quieter, or moving it to Preferences ▸ Backups where
the same fact already appears, is a design decision and would supersede this ADR rather
than extend it.
