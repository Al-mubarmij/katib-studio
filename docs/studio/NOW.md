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

- **Two initiatives are authorized. (1) The data-safety readiness phase** (owner directive
  2026-08-25, ADR 0111): persistent storage, PWA installability, the honest storage surface,
  and the automatic `.ktb` safety copy — four gated units (ADRs 0112–0115), built from the
  committed grounding spec (`reference/data-safety-grounding-2026-08-25.md`), decisions
  recorded with an open-to-owner-override note rather than asked. **(2) The native mobile
  shell** (owner directive 2026-08-25, ADR 0110). It is grounded and its acceptance criteria are written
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

**2026-08-25 — DATA-SAFETY PHASE ADOPTED + GROUNDED (ADR 0111), docs-only, gate green.** Owner
directive: close the #1 pre-launch risk (deployment assessment §8.1/§8.3, §11.1) — the studio is
local-first and a writer's only copy can silently vanish (Safari's 7-day eviction; clearing site
data; no manifest/service worker/`storage.persist()`). ONE batched grounding pass ran corpus-first
and wrote its findings as they landed: `research/local-first-data-safety.md` (sources, dates,
honest confidence — including the corrected finding that Excalidraw does NOT call `persist()`,
and that the WebKit exemption is a per-app seven-day usage counter, not blanket immunity) and the
binding build spec `reference/data-safety-grounding-2026-08-25.md` (per feature: the real pattern,
the exact shipped control to reuse file:line, the schema change, the guard obligations). Four
units follow, each gated + committed with its own ADR: 0112 persistent storage + quota answer ·
0113 PWA installability (interim letterform icon, provisional — the real mark stays an owner
call) · 0114 honest storage surface · 0115 automatic `.ktb` safety copy (reconciles ADR 0011 —
a safety copy riding the explicit Save, never autosave; supersedes the Preferences pane's "no
backup folder" stance with a dated note). Full record: ADR 0111.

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

**2026-08-25 — NATIVE MOBILE SHELL ADOPTED + GROUNDED (ADR 0110), docs-only, gate green.**
Owner directive: make the studio native on a phone, still recognizably the studio, without
breaking desktop — research first, then define the acceptance criteria, then build. Three
concurrent Sonnet discovery passes were run and written to the corpus AS THEY LANDED
(`research/mobile-app-shell-and-navigation.md`, `…/touch-targets-gestures-and-responsive-strategy.md`,
`…/mobile-text-editing-and-rtl.md`), each citing Apple HIG, Material 3, WCAG 2.2, MDN and
named real apps directly. Synthesised into a binding acceptance-criteria spec
(`reference/mobile-ux-acceptance-criteria-2026-08-25.md`, 30+ testable criteria) and ADR 0110,
which reconciles the mobile shell with the studio's own laws (ADR 0013 five containers —
same areas, one at a time; ADR 0003 non-modal — sheets are non-modal summoned chrome, not
modes; ADR 0046 precedents; ADR 0002 feature-availability — the shell is a rendering concern,
not pack data). The shape decided, grounded: Canvas is the default full-screen surface; a
bottom `<nav>` (not `role="tab"`) switches the five areas; Inspector/Shelf become non-modal
"peek" sheets; the menu bar redistributes by frequency into a grouped "More" overflow;
formatting becomes a keyboard accessory bar reusing `FormattingToolbar`; keyboard avoidance
via the Visual Viewport API. Desktop untouched is a property of the branch (`pointer: coarse`
+ width breakpoint). A standing real-device obligation is recorded (ProseMirror marks + Android
IME). No code changed; this unit is the grounded plan. Full record: ADR 0110 + the AC spec.

**2026-08-24 — .KTB EXPORT/IMPORT FIXED AT THE RULE (ADR 0012 addendum), gate green.**
Owner report: a project copy exported as `.ktb` failed import as "not valid JSON". The
file on disk was a 0-BYTE HUSK: the Save dialog creates the file BEFORE the write, and
a write that dies afterwards left the husk behind while the download fallback could be
silently blocked — a failed save masquerading as a saved copy. Three fixes: (1)
`saveKtb` now removes the created file best-effort (`handle.remove()`) on a failed
write before falling back to the download, so the husk can never survive; (2)
`parseKtb` names an EMPTY file plainly ("the save that made it failed — export again")
instead of calling it invalid JSON; (3) the real gap the same pass surfaced —
`remapImportedDocument` re-mints every section id but carried `translations` (ADR
0053: `sections` + `reviewedSource`, both section-keyed) and `translatorNotes` through
un-re-keyed, so an imported copy's languages silently vanished — both bags now ride
the same memoised `mapSectionId` walk `remapPackaging` gives `chapterLabels`, with
fresh per-row translation ids held consistent across History snapshots. No format
change (`ktbFormatVersion` stays 1). Verified live on the first real full-featured
project through this path (16-section Arabic episode, two translations, 34 shot rows):
export 592 KB, re-import lands 16/16 section keys aligned in both languages; the
verification copy was removed after. Core tests 1100→1101, studio 1556→1562 (+2
archive round-trip, +4 `ktbSave.test.ts`). Full record: the ADR 0012 addendum.

**2026-08-24 — PREVIEW SHOT CUTS ARE PER-PASSAGE, NOT PERSIST-TO-END (ADR 0076 addendum,
owner decision), gate green.** The bug: a shot marked "camera 1" (or a footage type) changed
the preview at that point but held to the end of the video — the old "persist between cuts"
model asserted the last shot onto moments the writer never marked (an ADR 0004 violation).
The owner reasoned the fix out, content-agnostic: a shot is anchored to a PASSAGE (ADR 0058),
so it is specified for that passage and nothing else — A-roll is the script itself, the
baseline, not a listed deliverable. `CameraCut`/`FrameCut` gain an `endSeconds` (the passage
out-point, from `shotCoverage`'s own `spanWithinSection`, ADR 0078 §4c); `activeCameraAt`/
`activeFrameKindAt` return the shot whose span `[seconds, endSeconds)` covers the instant, else
`null` → the preview reverts to the baseline (camera label gone; Frame = Auto →
`defaultFrameKind`) in the gaps. **Only `preview.ts` + its two tests** — no data model, no
shot-list UI, no settable-default control or "default rows" (owner considered and rejected
those as inventing non-standard machinery; the baseline is inherent). Packet bytes unchanged,
no `FR-U###` moved. Deferred/named: a future multicam "persist" toggle; and the ADR 0004
question of rendering unmarked time as an explicit "A-roll / not specified". Full record: the
ADR 0076 addendum. Studio tests 1556 → 1556 (two persist assertions rewritten to revert).

**2026-08-23 — THE `▸` → `>` PATH-SEPARATOR SWEEP (ADR 0108), gate green.** Closes
`OPEN-QUESTIONS.md` §B7e: the corpus (`research/pointing-at-a-fact-that-lives-elsewhere.md`)
found `▸` and `»` have zero published backing as a UI path separator, while Microsoft,
Google and Apple all independently specify a spaced, unbolded `>`. Every RENDERED
writer-facing path string was found and changed — 62 occurrences across 11 files: the
command palette's computed path, Preferences ▸ Shortcuts rows and prose, Help content (35),
the greyed "Move to" reason, four Deliverables notices plus the landmark name, the
runtime-target pointer, the empty-documents note, a Craft notice, and — found beyond the
corpus's named list by auditing every `▸` in the repo, not only the named surfaces — the
tutorial project's own seeded script/material text (10) and one Hand-off screen reason
(app-UI only; confirmed no packet serializer touched, so `PUBLISH_BUILDER_REVISION` is
unchanged). ~180 code-comment and test-label `▸` occurrences are internal shorthand,
never rendered, and were deliberately left untouched, as was `MenuBar.tsx`'s submenu
disclosure chevron (confirmed a chevron, not a path separator). Six test assertions that
hard-coded or recomputed the old separator were updated in the same commit. One related
finding, NOT fixed here: an Arabic string (`publishRecipeVocab.ts:176`) uses a different,
mirrored glyph (`◀`) for the same job — no source in this pass addresses RTL convention,
so it is flagged as its own research task rather than guessed at. The accessible
`aria-label="and then"` form (Google's own recipe) stays deferred, named in §B7e as the
one remaining follow-up. No vocabulary/pattern/precedent/standingProse row, no `FR-U###`
row moved. Gate green: typecheck, core tests (1100, unchanged), studio tests (1556,
unchanged), lint, build, Feature Register, a11y, `git diff --check`. Full record: ADR
0108.

**Before this window:** BILINGUAL ARABIC HAND-OFF FILENAMES (ADR 0107) · P13 END-TO-END
ACCEPTANCE (`reference/p13-end-to-end-acceptance-2026-08-23.md`) · PER-LANGUAGE CAPTION
FILES (ADR 0106) · INDEX RUNTIME LINE + EMPTY SHOT LIST (ADR 0105) · LOCALIZATION TAIL
(ADR 0104) — and everything older, in
[`reference/now-archive-2026-08.md`](reference/now-archive-2026-08.md) verbatim.
