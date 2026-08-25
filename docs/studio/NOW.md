# NOW — current state and stop boundary

> **This file is a WINDOW, not a ledger (ADR 0109).** It holds three things only: the
> current verified state, the live stop boundary, and the last few shipped units. A
> unit's authoritative record is its ADR in [`decisions/`](decisions/); when a new entry
> lands here, entries beyond the window move VERBATIM to
> [`reference/now-archive-2026-08.md`](reference/now-archive-2026-08.md) **in the same
> commit** — nothing is lost, and this file stays readable in one glance.
> `records.test.ts` (apps/studio) enforces the size budget; when it fails, archive old
> entries — never answer it by thinning the writing.

## Current verified state (2026-08-24)

- Everything is on `main`, tree clean, full gate green: **1101 core + 1565 studio tests**
  · lint · build · Feature Register · a11y · `git diff --check`. Always read HEAD from
  `git log`, never from this file.
- **The core YouTube-type goal is met end to end** (P13 acceptance, 2026-08-23,
  [`reference/p13-end-to-end-acceptance-2026-08-23.md`](reference/p13-end-to-end-acceptance-2026-08-23.md)):
  idea → script → packaging → deliverables → Hand off, in English AND Arabic, verified in
  a fresh browser. The first real full-featured project (a 16-section Arabic episode with
  two translations) has been through the whole flow including a `.ktb` round trip.

## Stop boundary — live

- **The data-safety readiness phase is COMPLETE (2026-08-26, ADRs 0111–0115)** — all four
  units shipped, gated, and live-verified (the assessment's §11 item 1 is marked done in
  place). Its one residual is owner-only: the provisional letterform app icon
  (OPEN-QUESTIONS §A14). **One initiative remains authorized and in build: the native
  mobile shell** (owner directive 2026-08-25, ADR 0110). It is grounded and its acceptance criteria are written
  (`reference/mobile-ux-acceptance-criteria-2026-08-25.md`); the phased build (roadmap
  "Adopted and in build") follows, each phase a committed, gated, desktop-safe unit. The
  hard rule for every mobile unit: **desktop is untouched** (touch behind `pointer: coarse`,
  layout behind a width breakpoint — neither matches a full-width mouse desktop), and every
  new mobile surface cites a precedent. Everything ELSE below is shipped history — Phases
  0–5, N1–N8, N9, N10, the de-personalization pass and the finishing batches through P13 —
  and a NEW, non-mobile phase still needs the owner to adopt it first (ADR 0006).
- **What remains is owner decisions and named polish, tracked in
  [`OPEN-QUESTIONS.md`](OPEN-QUESTIONS.md)** (raise §A items early in a session, not at
  the end): the P7 rundown view's placement; the Shelf→Panel rename (blocked, §A11); the
  P9 seed shape; native-speaker verification of every first-pass Arabic string (flagged
  in the vocab files themselves); and the RhythmTab placement follow-up (grounded,
  buildable). The Feature Register ([`FEATURE-REGISTER.md`](FEATURE-REGISTER.md)) still
  sequences its own rows — no `FR-U###` row moves until its phase ships.
- **Standing prohibitions that outlive any phase** — each owned by its ADR, details there
  and in `CLAUDE.md`'s working rules: no autosave (0011); packs/formats stay data (0002);
  no scores or verdicts (0004); one word one thing (0039); one pattern one implementation
  (0046); every writer-facing surface cites a real precedent (0046 addendum); visuals are
  static template frames, never files (0025 + owner directive); the studio ends at Hand
  off — pre-production only (owner directive); craft/AI stay pull-only and post-hoc.

## Recent units (the window — full records in their ADRs)

**2026-08-26 — DATA-SAFETY PHASE COMPLETE + LIVE-VERIFIED (ADRs 0111–0115), docs-only,
gate green.** The orchestrator's closing pass over the four shipped units. Live, in real
Chromium against the built app: the un-persisted origin honestly shows "Storage at risk"
beside the save state (units 1+3 chained end to end); the PWA's manifest, service worker,
offline reload and writer-clicked update path all verified — including one real defect the
offline walk caught and fixed forward (`a70c5d4`: the self-hosted fonts, Arabic face
included, were not precached); the backup engine wrote real timestamped `.ktb` files into
a chosen folder on every explicit Save, rotated at exactly five, and the bytes parse as
the real bundle format (verified via an OPFS directory handle standing in for the native
picker — the true code path, a real filesystem). The assessment's §11 item 1 is marked
DONE in place; the one owner-only residual is the provisional letterform icon
(OPEN-QUESTIONS §A14). Records: the ADR 0115 verification addendum + this entry.

**2026-08-26 — DATA-SAFETY UNIT 4 SHIPPED: THE AUTOMATIC `.KTB` SAFETY COPY (ADR 0115),
gate green.** Fourth and LAST of the four data-safety units (ADR 0111) — the orchestrator,
not this unit, closes the phase after live verification. Step 0 confirmed the
orchestrator's own hypothesis: Scrivener's real Backup preferences (checked directly,
two independent sources) already combine a chosen folder, "back up with each manual
save", and a small "keep the most recent N" cap as ONE shipped feature — this unit
transcribes that model onto the File System Access mechanism, corrected from the spec's
"three-part synthesis" framing. `db.ts` v2→v3 (additive: a new `backupHandle` store, one
row, the remembered directory handle) and a new one-concern module,
`backupFolderStore.ts` (permission wrappers, filename/rotation rules reusing
`ktbArchive.ts`'s own sanitizer, the per-project last-backup record). The engine
(`StudioProvider.runBackupAfterSave`) rides `save()`'s SAME success branch ADR 0112's
`persist()` request already uses — cadence = every explicit Save, never a new clock —
and writes through a NEW `writeKtbToDirectory()` beside `saveKtb()` in `ktbArchive.ts`,
the exact bytes `file.exportProject` already produces, rotated to the 5 most recent;
`saveKtb()` itself now returns whether it actually wrote, so a cancelled manual export
is never mistaken for a protective copy. A write failure is caught and recorded —
**never surfaced as a save failure**, proven directly with a rejecting mock. Chromium
only (caniuse-confirmed): Safari/Firefox get an honest, dismissible, once-per-session
reminder toward the existing manual export instead, gated on a real 7-day staleness
check, never a fabricated "backed up" claim. `file.backupNow` (label "Back up now" —
Time Machine's AND, independently confirmed this pass, Scrivener's own label) joins the
File menu in its own group beside Export/Import. Preferences ▸ Backups goes live: the
chooser (`showDirectoryPicker`, no custom widget), and the pane's long-standing "no
backup folder, no backup frequency… deliberately" stance is formally retired — quoted
verbatim and dated in the ADR — with its still-true half (no autosave, ADR 0011
untouched) kept. `vocabulary.test.ts` gains a "backup" row (the automatic copy,
distinct from Save and the manual export; the studio's own pre-existing "crash backup"
phrase is a different, coexisting sense in the same two homed files). Studio tests
1648 → 1707 (+59: `backupFolderStore.test.ts` 36, `StudioProvider.backupEngine.test.tsx`
13, `db.test.ts` 1, `ktbSave.test.ts` +4, `helpContent.test.ts` +3,
`PreferencesWindow.test.tsx` +2 net); core unchanged at 1101. Full record: ADR 0115.

**2026-08-26 — DATA-SAFETY UNIT 3 SHIPPED: THE HONEST STORAGE SURFACE (ADR 0114), gate
green.** Third of the four data-safety units (ADR 0111), read-only — no backup engine
(that is Unit 4, ADR 0115). Three precedents, three already-shipped surfaces extended,
no new surface class: Google Docs' beside-the-title chrome fact → a new status-bar item
beside `saveState` (`EditorPage.tsx`, `ed-statusbar-storage`) reading `storagePersisted`
(ADR 0112) — "Storage protected" / "Storage at risk" / "Storage status unknown", and
nothing at all while `null` (not yet checked), the same discipline `saveState` already
follows. The fuller sentence rides the runtime-target item's own `BasisCard` two items
over — no new tooltip mechanism — and is written ONCE
(`storagePersistedSentence()`, `storagePersistence.ts`) so the status bar and
Preferences cannot say different things about the same fact. Counted WITH save-state,
not as a 7th status-bar slot (ADR 0013 caps it at six) — the same "two facts, one
question" accounting ADR 0015 already used for the two clocks. Excalidraw's help-area
disclaimer → the existing Saving/history/backups Help page gains the Safari nuance by
name (a home-screen install's own seven-day counter, not blanket immunity — the corpus's
verified WebKit wording) and the persistent/best-effort explanation, rather than a new
page. draw.io's at-the-decision-point warning → Preferences ▸ Backups gains three fact
rows in its existing `<dl>` shape: the same persisted-state sentence, a plain
`estimate()` reading ("N MB used, of about M GB available", never a percentage/bar —
ADR 0004), and automatic backups stated as an honest absence (none yet; the manual
`.ktb` export is the protection today). The pane's standing "no backup folder,
deliberately" prose is left untouched on purpose — superseded by ADR 0115, not this
unit — and the resulting tension (two adjacent facts saying almost the same thing for
different reasons) is named in the ADR, not smoothed over. `estimate()` is read locally
in the pane (no new provider state — nothing else consumes it). No vocabulary row
("storage"/"protected"/"used" are ordinary words, not a second meaning of a reserved
one; "backup" stays informal until Unit 4 makes it a real feature); both `EditorPage.tsx`
and `PreferencesWindow.tsx`'s `Precedent:` lines extended to cite the corpus entry.
Studio tests 1620 → 1648 (+10 `storagePersistence.test.ts`, +7
`StorageStatusItem.test.tsx`, +7 `PreferencesWindow.test.tsx`, +4 `helpContent.test.ts`);
core unchanged at 1101. Full record: ADR 0114.

**2026-08-25 — DATA-SAFETY UNIT 2 SHIPPED: PWA INSTALLABILITY (ADR 0113), gate green.**
Second of the four data-safety units (ADR 0111), built on ADR 0112. `vite-plugin-pwa`
(`generateSW`, `registerType: 'prompt'`) ships a manifest (`app/webManifest.ts`: name
"Katib Studio", short_name "Katib" — a technical field, not a branding decision —
standalone display, the Warraq paper token `#F6F3EC` for both colors) and a service
worker precaching the app shell, plus a Google-Fonts runtime-caching recipe with
`CacheableResponsePlugin` restricted to status 200 only (a real Workbox caching bug the
corpus cites). The four PNGs already in `public/` — a Fraunces "K" in the paper ink
token, EXPLICITLY PROVISIONAL, the real mark an owner call — became the manifest's
icons plus `apple-touch-icon.png` (its own `<link>`, since the plugin injects the
manifest link but not that one). A new `shared/pwa/registerStudioSw.ts` isolates the
one `virtual:pwa-register` import; `StudioProvider` registers it on mount (same seam as
ADR 0112's boot check, same testability reason) and posts ONE sticky notice — "A new
version of Katib Studio is ready." / "Reload to update" — when a worker is waiting,
never reloading on its own (ADR 0003/0011). WebKit's 7-day rule is recorded precisely:
an installed app gets its OWN usage counter, reset by use, not blanket immunity.
`workbox-window` needed adding as an explicit devDependency (pnpm's strict linking, a
build-tooling fix, not a design choice). No vocabulary/precedent/pattern row needed
(checked, not assumed). Studio tests 1608 → 1620 (+4 manifest, +3 wrapper, +5 provider
wiring); core unchanged at 1101. Live browser verification (SW registering and
controlling, manifest served, offline reload) follows as a dated ADR addendum — this
unit's own gate proves build + config + wiring only. Full record: ADR 0113.

**2026-08-25 — DATA-SAFETY UNIT 1 SHIPPED: PERSISTENT STORAGE + THE FULL-STORAGE ANSWER
(ADR 0112), gate green.** First of the four data-safety units (ADR 0111). A new
`shared/persistence/storagePersistence.ts` wraps `navigator.storage`'s `persisted()`
(silent) and `persist()` (may prompt, Firefox) behind a `boolean | 'unsupported'` type, so
"the browser has no Storage Manager API" is never confused with "checked and denied".
`StudioProvider` reads it silently on boot (a mount-time effect, chosen over `main.tsx` for
a testable seam) and makes the one possibly-prompting request from `save()`'s success path
— the writer's first explicit Save, a real gesture, per web.dev's/Dexie's own timing
guidance — fire-and-forget so a slow Firefox dialog can never hold up the Save button.
Gated to once per app lifetime by a `katib.storage.persistRequested` localStorage flag
(open to owner override); a fresh `persisted()` re-check answers the boot-race the spec
named; a denial is recorded honestly as `false` and never re-asked. Quota resilience rides
the same save path: `catch {` became `catch (err) {`, and a `DOMException` named
`QuotaExceededError` now gets its own specific notice (storage is full, the save did not
go through, use File > "Copy this project to a file (.ktb)…" to protect the work) while
every other failure keeps the generic text. `indexeddbRepo.ts` needed no change — the
error already propagated untouched. No vocabulary/precedent/pattern row needed (checked,
not assumed). Studio tests 1588 → 1608 (+12 `storagePersistence.test.ts`, +8
`StudioProvider.storagePersistence.test.tsx`); core unchanged at 1101. Full record: ADR
0112.

**2026-08-25 — MOBILE EDITING PHASE 6a SHIPPED (ADR 0110), gate green, desktop untouched.** The
safe, verifiable slice of Phase 6: prose virtual-keyboard input hints (AC-4.5). The manuscript's
contenteditable root now carries `autocapitalize="sentences"` + `enterkeyhint="enter"` — via the
exported `CANVAS_EDITOR_ATTRIBUTES` on the ProseMirror `EditorView`'s `attributes` prop — and the
library search field carries `inputmode="search"` + `enterkeyhint="search"`. Per MDN all four
shape ONLY on-screen keyboards / voice input; a desktop PHYSICAL keyboard ignores them, so desktop
typing is untouched by construction. `spellcheck`/`autocorrect` were DELIBERATELY left untouched
(those DO affect desktop rendering). Guards: `keyboardHints.test.ts` (the constant's shape + a real
`EditorView` mount proving the DOM node carries the hints, with spellcheck/autocorrect absent) and
a `LibraryFrontDoor` search-field case. Studio tests 1584 → 1588. **6b stays deferred — real-device
only (ADR 0008)**: the keyboard accessory bar (AC-4.1), Visual-Viewport keyboard avoidance
(AC-4.3/4.4), and the real Android marks/IME test (AC-4.6) cannot be built or verified here without
a real mobile keyboard/device. Full record: ADR 0110 + the AC spec.

**2026-08-25 — MOBILE SHELL PHASES 4a · 5 · 7 SHIPPED/VERIFIED (ADR 0110), gate green, desktop
untouched.** The native mobile shell continues. **P4a** (`a38ddfa`): the cross-area jump gap
Phase 3 left is closed — every Shelf/Inspector jump (findings, comments, source links, screen
notes, keyword locate) now brings the stage back on a phone, landing the writer on the manuscript.
(P4b — the non-modal peek SHEET for Inspector/Shelf — stays deferred with reasons, ADR 0008:
full-surface works and reads native, and drag physics aren't harness-verifiable.) **P5a**
(`0975627`): the project-bar title truncates instead of running off the edge; Hand off stays
reachable. **P5b** (`2f0f62d`): the desktop menu bar collapses on a phone to a single "Menu"
overflow — a scrimmed bottom sheet of the SAME commands, still grouped by their original category
(Apple's grouping rule + Google Docs mobile), run from the same `commands.ts` registry
(`MobileMenu`); the desktop `MenuBar` is untouched (AC-3.x). **P7 RTL** (this commit, docs-only):
verified live — at 375px with `dir=rtl` every mobile surface mirrors correctly because all were
built with LOGICAL properties (inset-inline, padding-inline, flex): the bottom nav reverses (Write
becomes rightmost), the top bar and formatting toolbar mirror, the Menu button moves right. No
code was needed; the studio's own Arabic UI-chrome (bilingual chrome, `FR-U216`) is a later-bucket
item, so the surfaces are RTL-READY, not yet shown in Arabic. Status-bar readouts still need a
mobile home (folds into a later polish pass with P4b). **Next: P6 editing** — the keyboard
accessory bar + Visual-Viewport keyboard avoidance + the real-device Android marks/IME pass.

**2026-08-25 — MOBILE SHELL PHASES 1–3 SHIPPED (ADR 0110), gate green, desktop untouched.**
Three committed, verified, desktop-safe units built from the acceptance criteria. **P1
Foundation** (`eb8f5c6`): `viewport-fit=cover` + `env(safe-area-inset-*)` on `.app-shell`,
the `--w-touch-target: 44px` token, and `overscroll-behavior: contain` gated behind
`@media (pointer: coarse)` — no visible restructure. **P2 Front door** (`126ddb7`): the
library row card stacks title-over-actions at ≤37.5rem, its hover-only actions become
reachable on narrow-OR-touch, tap targets grow to 44px on a coarse pointer. **P3 The shell**
(`cdf5653`): the naive vertical stack is replaced by a native single-surface shell — the
manuscript fills the screen and a fixed bottom `<nav>` (Write/Navigator/Inspector/Shelf, NOT
role=tab) switches areas; only the active dock mounts; the stage stays mounted but hidden when
another area is up (ADR 0003); the clipping status bar hides on a phone. Desktop is untouched
as a property of the branch (`pointer: coarse` + a 37.5rem width gate — neither matches a
full-width mouse desktop): verified live at 1280px (grid, no bottom nav, status bar present,
both docks) and 375px (single surface, bottom nav, tab-switching, section-tap returns to the
stage). Guards: `mobile.test.ts`, `libraryMobile.test.ts`, `MobileTabBar.test.tsx`. Studio
tests 1566 → 1579. **Next: P4 (Inspector/Shelf as non-modal sheets), P5 (mobile menu/overflow
+ top bar), P6 (keyboard accessory bar + Visual-Viewport avoidance + Android device test), P7
(RTL pass).** The status bar's readouts (save-state etc.) need a mobile home in P4/P5, and the
Shelf's cross-area jump handlers land in P4 — both named, not dropped.

**Before this window:** NATIVE MOBILE SHELL ADOPTED + GROUNDED (ADR 0110) ·
DATA-SAFETY PHASE ADOPTED + GROUNDED (ADR 0111) ·
.KTB EXPORT/IMPORT FIXED AT THE RULE (ADR 0012 addendum) ·
PREVIEW SHOT CUTS ARE PER-PASSAGE (ADR 0076 addendum) · THE `▸` → `>` PATH-SEPARATOR
SWEEP (ADR 0108) · BILINGUAL ARABIC HAND-OFF FILENAMES (ADR 0107) — and everything
older, in
[`reference/now-archive-2026-08.md`](reference/now-archive-2026-08.md) verbatim.
