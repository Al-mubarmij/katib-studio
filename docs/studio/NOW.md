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

- Everything is on `main`, tree clean, full gate green: **1179 core + 1978 studio tests**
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

**2026-08-27 (EVENING) — THE SECOND LIVE-REVIEW BATCH: CAPTURED, TWO BUGS FIXED, THE
LINK-MODEL DESIGN DELIVERED, FOUR BUILDS GROUNDED AND HANDED OFF.** The owner's second
batch became register rows 45–52 and standing directions 16–18 the moment it landed
(`c3a182e`); the first right-click on a selection no longer jumps the page (`8230c32`,
ADR 0033 §2 addendum — the menu's close-time focus restore was stealing the keyboard
back out of the comment box); dark-mode highlights read like a highlighter (`aaa86d6`,
below); the repurposing link-model design the owner directed is on disk, user-side
first (`reference/repurposing-link-model-2026-08-27.md` — paragraphs have no ids
today; sections keep identity and every derived section keeps its birth words), and
waits on the owner's read; and rows 45/47/49/51 plus F9 are grounded with specs
(`reference/second-batch-grounding-2026-08-27.md` §P1–§P4) and handed to the next
session, which per the owner's directive runs SONNET agents for research AND builds —
the live launcher is
[`reference/next-session-launcher-2026-08-27b.md`](reference/next-session-launcher-2026-08-27b.md),
carrying the build queue and the owner-decision list re-presented from the user's
seat (direction 18). The "/" question is DECIDED on the corrected axis (feature
shape, not document shape — the register row 51 stamp carries the reasoning); its
build is queue #4.

**2026-08-27 — REGISTER ROW 48 FIXED: HIGHLIGHTS READ LIKE A HIGHLIGHTER IN DARK MODE
TOO (ADR 0087 addendum), gate green.** The dark theme's highlight wash was the
text-tuned `--w-mark-*` token at 26–30% translucency over a near-black manuscript, so
the ground dominated: 1.56–2.07:1 against the card, measured — the owner's "barely
visible" report, with the mechanism named. Per the corpus (Notion authors a DIFFERENT
dark swatch per colour; Word's forum and Docs' extensions both document the
uniform-transform failure), the wash is now its own token: `--w-mark-*-wash`, Paper
keeping the original formula verbatim (byte-identical rendering), Ink carrying six
independently authored dark tints — one uniform family, body ink 5.0–5.2:1 on every
wash, every wash 2.63–2.71:1 off the ground. `colorContrast.test.ts` grew the srgb
wash resolver, the six ink-primary text pairs, and an Ink-only 2.4:1 distinctness
floor. Proven red first with the shipped values' own numbers — and one honest
divergence from the grounding spec recorded in the ADR: the spec's expected red
control (the text pairs) was GREEN against the bug (6.6–8.7:1 — a wash that is nearly
the page carries text perfectly); the distinctness floor is the detector. Classes,
ids, picker chips and the light-ground export mirrors unmoved. Studio tests 1982,
core 1179.

**2026-08-27 — REGISTER ROW 46 FIXED: THE FIRST RIGHT-CLICK ANNOTATE NO LONGER JUMPS
THE PAGE (ADR 0033 §2 addendum), gate green, three engines green.** Reproduced in real
Chromium first, and the register's hidden-until-measured suspicion was checked and
CLEARED — the first open never scrolled (1483 → 1483, menu at the pointer). The jump
lives on the first ANNOTATE: Add comment's composer mounts in the same React commit
that unmounts the menu, its `autoFocus` fires during the commit, and the menu's
close-time focus restore — a passive cleanup, which runs after — stole the keyboard
back into the contenteditable; Chromium answers that re-focus by dropping the caret at
the document start and scrolling the manuscript to the top (1483 → 48). Second try
works because `autoFocus` fires only on mount — why it read as intermittent. Fixed at
the shared seam for every `ContextMenu` consumer: the restore runs only when the
keyboard would otherwise strand on `<body>`, with `preventScroll` and no reveal, so
closing a menu can never move the page. Red first in `e2e/selectionContextMenu.spec.ts`
on all three engines (Chromium/WebKit 1750 → 48, Firefox 1751 → 1684), green after;
a jsdom pair pins both restore directions by `activeElement` identity (the yield case
fails pre-fix). Studio tests 1981, core 1179.

**2026-08-27 — REGISTER FOUND-ITEM F3 CLOSED: AN EMPTY SCRIPT GREYS PLAY WITH ITS
REASON INSTEAD OF A SILENT NO-OP (ADR 0132 addendum 4), gate green, three engines
green.** The grounding's arithmetic (§Q3) showed the play loop's silent bail survives
only for a zero-word script; the narrow "record + test" verdict was weighed and the
shipped convention won on recorded policy (no silent no-ops, ADR 0047). Both halves
shipped: the prompter's transport now renders for an empty script with Play
`aria-disabled` — focusable, reason "Nothing to read." in the shared Tooltip, a press
starting nothing — and `teleprompterView.test.ts` pins the zero-word arithmetic while
the loop's bail stays as commented belt-and-braces. The build found the pre-fix truth
was worse than described: the whole transport was hidden, and the still-mounted Space
shortcut could leave `playing` invisibly stuck on. Red first on all three engines (no
Play button existed for an empty script), then 12/12 green. Studio tests 1979, core
1179. *Audited per row 27 the same day (ADR 0132 addendum 5): the reason now reads
the verbatim "Nothing to read yet.", and the "Section 0 of 0" claim was corrected —
a fresh seeded project honestly reads "Section 1 of 4" while Play greys.*

**2026-08-27 — REGISTER FOUND-ITEM F4's BUILDABLE PIECES SHIPPED: THE PATH SEPARATOR
SPEAKS, AND THE BACK CONTROL HAS ONE HOME (ADR 0147), gate green, three engines
green.** ADR 0108's one deferred piece is built: Google's accessible separator form —
`<span aria-label="and then">></span>`, so a screen reader says "File, and then,
Export" instead of running the words together — lives once in
`shared/PathSeparator.tsx` and is adopted at 49 of that ADR's 62 occurrences through
six render sites (Help, Preferences prose and Shortcuts headings, notices, the
runtime-target pointer, the tree's empty rows, the Hand-off reasons). The exclusions
are named in the ADR with reasons — one found by measurement, not assumption: a named
span inside the palette's `role="listbox"` composite is an axe-critical invalid child
on all three engines, so the palette keeps its plain string. A new `patterns.test.ts`
row (carried by a new `ariaLabels` signature kind) fails a twelfth hand-rolled copy.
Proven red first: `e2e/pathSeparator.spec.ts` failed on all three engines against the
pre-fix bundle (no wrapped span existed anywhere) while its raw-`>` positive control
passed; 9/9 after, full suite 152 passed / 2 skipped (the §B12 fixmes). The Arabic
Hand-off reason drops its hand-mirrored `◀` for the plain `>` that mirrors itself
under UAX #9 (test-pinned; its stale wording deliberately left for §A12/F8). And the
two hand-written back arrows became ONE `shared/BackControl.tsx` — identical look,
classes unmoved, both surfaces' tests passing unchanged — whose head comment records
the RTL convention Material and Apple agree on (directional icons mirror in RTL; `←`
is not Bidi_Mirrored so nothing is free; the flip itself deliberately waits for a
real RTL chrome — §B15 says what closing it takes). Studio tests 1978, core 1179.

**2026-08-27 — REGISTER ROW 44's CRAFT TAIL ITEM 1 CLOSED: PRESS STATES AND DRAG
CURSORS, PATTERN-LEVEL (ADR 0146), gate green, three engines green.** Only 3 of 29
stylesheets had a `:active` rule at all, and the three disagreed — one identical to
hover, which says nothing. Pressed is now its own state through a three-token
`--w-press-*` family in warraq.css (the `--w-motion-*` shape, named once and consumed
everywhere): the 1px down-stroke `library.css` already shipped, promoted to a token and
spread to every discrete control; the accent tint the app's `aria-pressed` idiom
already wears, as the pressed ground for rows — never the hover sunken, the audit's
exact complaint; and the accent's own deeper step for the splitter's held seam. 19
stylesheets swept; greyed controls excluded everywhere; inputs, inline text actions,
in-canvas annotations and chart marks left un-pressed on purpose, each with its reason
in the ADR. Drag cursors: a reorderable tree row now wears `cursor: grab` at rest —
scoped to `[draggable='true']` so plain rows keep their click affordance (weighed
against a grip element in the ADR) — and both `.is-dragging` rules declare `grabbing`
with the platform ceiling recorded beside them: browsers largely ignore a CSS cursor
override during a native HTML5 drag, so the e2e asserts only the rest-state cursor and
the stylesheet census pins the rest. Proven red first, both halves:
`e2e/dragCursor.spec.ts` failed on all three engines against the pre-fix bundle
(`pointer`, not `grab`), and the new `app/pressStates.test.ts` census — which walks
EVERY stylesheet, files not written yet included — failed against the pre-fix
`mobileMenu.css`. Studio tests 1974, core 1179.

**2026-08-27 — REGISTER FOUND-ITEM F5 FIXED: THE RECOVERY BANNER SHOWS ON PROJECT VIEWS
TOO (ADR 0041, second addendum), gate green, three engines green.** F5 was recorded as
"flagged not diagnosed": the session-recovery banner rode only inside the manuscript's
hidden wrapper, so a writer on Brief, Packaging or Deliverables was never told there was
work to restore. The grounding (§Q5) settled the design call against the
manuscript-scope reading — Word's Document Recovery pane, Word/Excel's AutoRecover bar
and VS Code's session restore are all window-level, never scoped to one content view,
and the banner's own words state a project-wide fact. The fix is one insertion, not a
relocation: the same already-built `crashBanner` value renders a second time as the
first row of `.ed-project-stage` (now a flex column), covering all three views at once;
the manuscript slot is unchanged. The trap the spec named — hoisting the banner above
`.ed-body`, the exact shape ADR 0041's first addendum rejected (C-021: a shifting layout
landed a Save click on Duplicate) — was not taken: the stage occupies only its own grid
cell, and the new e2e test asserts the project bar, Navigator and status bar hold their
exact boxes while the banner mounts and leaves. Proven red first: the new
`e2e/recoveryBanner.spec.ts` test failed on all three engines against the old code (the
banner absent from the accessibility tree while Packaging was up), passes on all three
after. `editorBanner.test.ts` became `.tsx` and pins the CSS mechanism and the
structure, including one Dismiss clearing both render sites. Studio tests 1967, core
1179.

**Before this window:** THE OWNER-REVIEW SESSION CLOSED: ADRs 0132–0145 AND ADDENDA,
EACH ITS OWN FULL-GATE COMMIT (the handoff pair:
`reference/continuation-playbook-2026-08-27.md` ·
`reference/next-session-launcher-2026-08-27.md`) ·
THE STATUS BAR OVERFLOWS INTO A KEBAB (ADR 0137 addendum) ·
THE "@" MENU — INLINE REACH INTO THE PROJECT (ADR 0145) ·
THE TEASER — THE EPISODE ANNOUNCED BEFORE IT AIRS (ADR 0144) ·
THE SCRIPT LEAVES AS PDF AND WORD (ADR 0143) · THE RECOVERY
BANNER PUSHES, NEVER COVERS (ADR 0041 addendum) · COMMENTS READ AND WRITE PROPERLY
(ADR 0054 extended) · OWNER LIVE-REVIEW PASS — EIGHT UNITS (ADRs 0132–0134, 0091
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
