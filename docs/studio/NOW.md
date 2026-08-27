# NOW — current state and stop boundary

> **This file is a WINDOW, not a ledger (ADR 0109).** It holds three things only: the
> current verified state, the live stop boundary, and the last few shipped units. A
> unit's authoritative record is its ADR in [`decisions/`](decisions/); when a new entry
> lands here, entries beyond the window move VERBATIM to
> [`reference/now-archive-2026-08.md`](reference/now-archive-2026-08.md) **in the same
> commit** — nothing is lost, and this file stays readable in one glance.
> `records.test.ts` (apps/studio) enforces the size budget; when it fails, archive old
> entries — never answer it by thinning the writing.

## Current verified state (2026-08-27)

- Everything is on `main`, tree clean, full gate green: **1179 core + 1915 studio tests**
  · lint · build · bundle budget · Feature Register · a11y · `git diff --check`. Always
  read HEAD from `git log`, never from this file.
- **The core YouTube-type goal is met end to end** (P13 acceptance, 2026-08-23,
  [`reference/p13-end-to-end-acceptance-2026-08-23.md`](reference/p13-end-to-end-acceptance-2026-08-23.md)):
  idea → script → packaging → deliverables → Hand off, in English AND Arabic, verified in
  a fresh browser. The first real full-featured project (a 16-section Arabic episode with
  two translations) has been through the whole flow including a `.ktb` round trip.

## Stop boundary — live

- **The data-safety readiness phase is COMPLETE (2026-08-26, ADRs 0111–0115)** — all four
  units shipped, gated, and live-verified (the assessment's §11 item 1 is marked done in
  place). Its one residual is owner-only: the provisional letterform app icon
  (OPEN-QUESTIONS §A14). **The launch-hygiene & deployability phase is COMPLETE
  (2026-08-26, ADRs 0116–0121)** — all five units shipped and gated, the deploy config
  live-verified from the built bundle (the assessment's §11 item 2 is marked done in
  place, except the repo split, which ADR 0116 records out of scope). Its residuals are
  owner-only: the license posture/copyright name (§A15) and the product NAME question
  (assessment §11 item 3). **The accessibility & real-browser hardening phase is
  COMPLETE (2026-08-26, ADRs 0122–0126)** — all four units shipped and gated, the
  three-engine suite green (60 passing), OPEN-QUESTIONS §B6 and B3 closed; its honest
  residuals: B12 (Firefox Arabic-typing scatter, upstream-suspected), the deliberately
  open tree/menu/dialog/live-region canonicalization rows (ADR 0046's own reasoning),
  and the standing human look-pass (a real VoiceOver/NVDA session, a real visual RTL
  read) that no automated layer replaces. **One initiative remains authorized and in
  build: the native mobile shell** (owner directive 2026-08-25, ADR 0110) — grounded, acceptance criteria in
  `reference/mobile-ux-acceptance-criteria-2026-08-25.md`, each phase a committed, gated,
  desktop-safe unit; the hard rule for every mobile unit: **desktop is untouched** (touch
  behind `pointer: coarse`, layout behind a width breakpoint), and every new mobile surface
  cites a precedent. **The performance & resilience phase is COMPLETE (2026-08-26,
  ADRs 0127–0131)** — all four units shipped, gated, and measured in real Chromium
  (the assessment's §8.13 row is closed in place): the top-level error boundary +
  loud export/save failures; the size-limit budget as a per-commit gate step; the
  editor-seam code split (entry JS −50% gzip, throttled first-load −40%,
  live-verified including the chunk-removed failure path); and the large-project
  pass (typing 88 → 16 ms/key, zero long tasks). Its residuals: §A16 (the
  deliberately-not-built "clear local data" hatch, owner question) and the ADR-recorded
  owner-overridables (`manualChunks` skipped, `PreferencesWindow` eager). Everything
  ELSE below is shipped history — Phases 0–5, N1–N8, N9,
  N10, the de-personalization pass and the finishing batches through P13 — and a NEW
  phase beyond the mobile shell still needs the owner to adopt it first (ADR 0006).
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

**2026-08-27 — REGISTER ISSUE 18 FIXED: THE "@" MENU — INLINE REACH INTO THE PROJECT
(ADR 0145), gate green, three engines green.** The owner's "why don't we have inline
commands like notion", answered by the evidence rather than by the literal ask, and
grounded THREE times before a line was written (§T6 discovery, §T6b the wider family,
§G8 the binding build spec). **"@" ships; "/" does not.** Every pure prose tool checked
— Scrivener, Ulysses, iA Writer, Final Draft — ships NEITHER, and the one comparator
that shares this studio's own document shape, **Google Docs, ships "@" and has never
shipped "/"**: the family's members are independent choices, not one bundle. "/" is
recorded as weighed-and-not-taken, an open owner call. Type "@" at the start of a word
in the script and a menu opens at the caret and filters as you keep typing: **the
sources this document has** (one row per material — the registry already emitted those
rows for `Edit ▸ Link to source`, so §G8's "needs a new name index" turned out not to
be needed) and **the marking acts** (the toolbar's own five, plus the breath mark, the
one act that works from a plain caret). Enter takes the typed characters back out and
runs the row; Escape closes and leaves the "@" as typed — the literal-"@" route; Tab is
deliberately left alone, because it is the manuscript's keyboard way out (WCAG 2.1.1).
A ProseMirror plugin at the canvas seam holds only a POSITION and a QUERY; the surface
is a new caret-anchored combobox+listbox (both existing floating surfaces were weighed
and each fails for the same reason — the keyboard must stay in the writing), declared as
a `patterns.test.ts` row naming TWO homes for that contract, with placement reusing
`shared/floatingMenu.ts`. **The RTL hazard was proved, not assumed:** "@" is the one
trigger with a real dated bug report (Pachli #870 — a Latin "@name" flipping an RTL
paragraph, and every canvas paragraph here is `dir="auto"`), so the typed trigger lives
inside a real `<bdi>`, which HTML's own first-strong-character walk skips — and
`e2e/atMenu.spec.ts` builds a POSITIVE CONTROL in the same page and engine (an identical
paragraph without the fix, which must flip) before asserting the shipped one stays `rtl`,
while open AND after the commit. 14 passed / 1 known-skip across Chromium, Firefox and
WebKit; the skip is the Firefox Arabic-after-a-space scatter (§B12), not an "@" defect,
and the RTL gate itself passes on Firefox. Studio tests 1956, core 1179; entry JS
178.32 kB of 195. Deliberately open, named in the ADR: whether "/" joins it despite the
evidence, and whether the silent input-rule half of the family (`**bold**` while typing,
`--` → em dash) earns its own unit.

**2026-08-27 — REGISTER ISSUE 16 FIXED: THE TEASER — THE EPISODE ANNOUNCED BEFORE IT
AIRS (ADR 0144), gate green.** The last row of the owner's live-review register, and the
first genuinely NEW feature of the pass. Grounded twice before a line was written (§T8
discovery, §G7 build spec, `research/episode-teaser-and-announcement-assets.md`), and
built to the split the platform itself makes. **The writing half** is one new deliverable
— `deliverable.teaser`, "Teaser post" — declared as pack DATA on the long-video profile
exactly like its neighbours, so a second project type that does not announce its episodes
simply does not carry it (ADR 0002). It asks for exactly two things, because a YouTube
community post IS exactly two things: the **picture** (which still goes in the slot, in
words — never a file) and the **caption** (its own words; hashtags and the premiere time
both live in there, because a post has no time field). **The structured half** — the
Premiere page's scheduled date-time — joined **Packaging**, beside the title and
description it is the same kind of fact as, declared per destination
(`PackagingProfile.premiere`) so a destination with no premiere mechanism shows no field;
the teaser page READS it back and never keeps a second copy (ADR 0013). The countdown
length stays out on purpose: a platform setting, not written material. The frame is 16:9
from YouTube's own published 1280×720 spec, drawn by the SAME mock plate the Shorts frame
uses (ADR 0046), still saying it is a drawing (ADR 0024/0025's second cited instance).
**Nothing derives** — a teaser announces the whole episode, so no line of the script is
its natural source, and writing it would be inventing words. Two words went through the
vocabulary table and one found a REAL collision: `helpContent.ts` already said
"Premiere's marker colours", meaning Adobe's editor, so that sentence now names the
product in full ("Premiere Pro") and the row's ban licenses only that form. Found along
the way and fixed: the `.ktb` validator builds its records from scratch, so both new
fields would have been silently DROPPED by a round trip — the test caught it on its first
run. Studio tests 1915, core 1179; entry JS 178.18 kB of 195. Deliberately open, named in
the ADR: whether the teaser belongs in the hand-off packet (an owner call — that folder is
for the person who edits the video), and a human look at the date-time control in Arabic.

**2026-08-27 — REGISTER ISSUE 19 FIXED: THE SCRIPT LEAVES AS PDF AND WORD (ADR
0143), gate green, three engines green.** The last-but-one row of the owner's
live-review register, grounded twice before a line was written (§T7 discovery, §G6
build spec, `research/script-export-pdf-word.md`). Both are DATA at the one export
seam. **PDF** is a print stylesheet, not a library: `Export > PDF (.pdf)` renders the
MANUSCRIPT into one element, states each block's direction, offers the script's own
slug as the dialog's filename, and calls `window.print()` — the only zero-cost
mechanism found, since every real client-side PDF library weighs a serious fraction of
the whole 195 kB entry budget (jsPDF ~95–230 kB; pdfmake's own "makes my bundle size
huge" issue). The studio hands over the page and stops, as it does at every other
hand-off (ADR 0027). **Word** is real OOXML from the `docx` package behind ADR 0130's
lazy seam: measured at **99.59 kB gzip in its own chunk**, with the always-loaded entry
up **0.92 kB** (177.49 / 195). Arabic was checked, not assumed — `w:bidi` paired with
an explicit right alignment against the open upstream bug `dolanmiu/docx#3419`, pinned
by a test that unzips a real export and reads `word/document.xml`. Direction is decided
per BLOCK, so an English quote inside an Arabic script stays LTR. ADR 0129's `all JS`
row is amended in place: renamed `all JS a writer loads (gzip)` with the on-demand
encoder excluded and given its own 110 kB row — excluded is not unwatched. Studio tests
1901, core 1164; `e2e/scriptExport.spec.ts` green on Chromium, Firefox and WebKit.
Deliberately open, named in the ADR: the two-column AV-script shape, PDF/Word on the
written Formats (a one-id data edit), DOCX IMPORT (its own roadmap row), and two human
looks — a printed page, and an Arabic `.docx` opened in real Word.

**2026-08-27 — REGISTER ROW 40 FIXED: THE RECOVERY BANNER PUSHES, NEVER COVERS (ADR
0041 addendum), gate green.** Another follow-up off the owner's live-review register:
`.ed-banner` (Restore/Dismiss) used to overlay the formatting toolbar while it showed
— the owner flagged it directly, and OPEN-QUESTIONS §B7c had left the push-down-vs-
overlay call open since F5. Grounded (§G20, `research/error-boundaries-and-recovery-
ui.md` §7 against Word/Excel's AutoRecover yellow bar and Chrome's restore infobar):
every real precedent reserves the notice its own slot BELOW the toolbar, never an
overlay. `.ed-banner` is now that slot — a normal-flow row `ProseCanvas.tsx` renders
directly below `FormattingToolbar` and above the find bar/manuscript body, so the
toolbar (and everything above it) never moves and is never covered; only the writing
below an already-stable toolbar shifts. Does not reopen C-021 (ADR 0041 rule 7's
original bug, where the WHOLE body shifted). Pinned by `editorBanner.test.ts` (the
CSS mechanism) and a new `e2e/recoveryBanner.spec.ts`, confirmed as a positive
control to fail against the pre-fix overlay in real Chromium. OPEN-QUESTIONS §B7c
closed.

**2026-08-27 — REGISTER ROW 38 FIXED-IN-PART: COMMENTS READ AND WRITE PROPERLY (ADR
0054 extended), gate green.** A follow-up build off the owner's live-review register
below, grounded first (§G19, `research/comment-review-surfaces-and-add-flow.md`
against Google Docs and Word). The add flow already matched the real convention —
neither Docs nor Word can start a comment from their own sidebar either,
selection-first is the standard, and this studio already does that — so the real gap
was legibility: the Comments card's compose form now scrolls-then-pulses ITSELF
(ADR 0054's own reveal voice, pointed at a new target) the instant a selection lands,
and both comment fields — an existing comment's own field and the compose form's —
grow to their real content height (`useAutoGrow`, the same mechanism
`MaterialReader.tsx`'s reading body already uses) instead of hiding a long comment
behind a fixed well. The dedicated whole-document review surface (Docs' sidebar /
Word's List view — a real, right-docked precedent) stays PARKED: its home sits on
§A11/§A13, both already awaiting the owner directly, and building ahead of that would
mean guessing an answer the owner is about to give. Found along the way:
`FindingsPanel.tsx` already renders a partial (open-only, bottom-docked, mixed with
other finding kinds) whole-document comments list today — real, but not the
precedent-matched surface — noted for whoever resolves those two rows. Studio tests
1850.

**Before this window:** OWNER LIVE-REVIEW PASS — EIGHT UNITS (ADRs 0132–0134, 0091
addendum) · PERFORMANCE & RESILIENCE PHASE COMPLETE (ADRs 0127–0131) ·
A11Y-HARDENING PHASE COMPLETE (ADRs 0122–0126) ·
PERFORMANCE & RESILIENCE UNITS 1–4 + PHASE ADOPTED/GROUNDED (ADRs 0127–0131) ·
A11Y-HARDENING UNIT 4 + UNIT 1 ADDENDUM (ADRs 0126, 0123) · A11Y-HARDENING UNITS 1–2 (ADRs 0123–0124) · A11Y-HARDENING PHASE ADOPTED + GROUNDED (ADR 0122) ·
LAUNCH-HYGIENE PHASE COMPLETE (ADRs 0116–0121) ·
LAUNCH-HYGIENE UNITS 1–5 (ADRs 0117–0121) · DATA-SAFETY PHASE COMPLETE + LIVE-VERIFIED (ADRs 0111–0115) ·
DATA-SAFETY UNITS 1–4 (ADRs 0112–0115) · MOBILE EDITING PHASE 6a (ADR 0110) ·
MOBILE SHELL PHASES 4a · 5 · 7 (ADR 0110) · MOBILE SHELL PHASES 1–3 (ADR 0110) ·
NATIVE MOBILE SHELL ADOPTED + GROUNDED (ADR 0110) ·
DATA-SAFETY PHASE ADOPTED + GROUNDED (ADR 0111) ·
.KTB EXPORT/IMPORT FIXED AT THE RULE (ADR 0012 addendum) ·
PREVIEW SHOT CUTS ARE PER-PASSAGE (ADR 0076 addendum) · THE `▸` → `>` PATH-SEPARATOR
SWEEP (ADR 0108) · BILINGUAL ARABIC HAND-OFF FILENAMES (ADR 0107) — and everything
older, in
[`reference/now-archive-2026-08.md`](reference/now-archive-2026-08.md) verbatim.
