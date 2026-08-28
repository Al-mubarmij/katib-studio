# NOW — current state and stop boundary

> **This file is a WINDOW, not a ledger (ADR 0109).** It holds three things only: the
> current verified state, the live stop boundary, and the last few shipped units. A
> unit's authoritative record is its ADR in [`decisions/`](decisions/); when a new entry
> lands here, entries beyond the window move VERBATIM to
> [`reference/now-archive-2026-08.md`](reference/now-archive-2026-08.md) **in the same
> commit** — nothing is lost, and this file stays readable in one glance.
> `records.test.ts` (apps/studio) enforces the size budget; when it fails, archive old
> entries — never answer it by thinning the writing.

## Current verified state (2026-08-28)

- Everything is on `main`, tree clean, full gate green: **1188 core + 2001 studio tests**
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
  pass (typing 88 → 16 ms/key, zero long tasks). Its residuals: §A16 — RULED NO by the
  owner 2026-08-28, closed — and the ADR-recorded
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

**2026-08-28 — REGISTER ROW 65 BUILT: THE STUDIO WEARS REAL COLOUR (ADR 0148), gate
green, both themes looked at live.** On the owner's delegation ("you recommend the
colors... not only for dark also for light"), the mockup's recommended direction
shipped: Ink is a warm near-black family (ground `#0B0A09` → page `#131110` → panel
`#1B1815` → card `#201C18` → overlay `#292420`), tinted-not-pure neutrals, warm
near-white inks, the accent deepened AND saturated (`#E2603B`, hover LIGHTER per the
theme's own native pattern) — never pure black, per the research's first-party rule.
Paper keeps its identity (page/card/panel untouched, N5's measured pair intact) and
pulls its two lower layers apart (sunken `#EBE4D5`, ground `#DFD7C6`) with a
one-step-deeper accent (`#9C3620`). Every value was computed against
`colorContrast.test.ts`'s whole pair set BEFORE the files changed — one candidate
(on-accent on a darker hover, 4.30:1) failed and flipped the hover lighter — and the
ADR 0087 washes hold unchanged with BETTER distinctness (2.67–2.76:1) on the new
card. Token VALUES only; nothing renamed; suite green first run, 2001 studio tests.

**2026-08-28 — REGISTER ROW 67 CAPTURED AND ITS DESIGN DELIVERED: THE INLINE LAYER
(awaiting the owner's read).** The owner judged "@"/"/" unusable — "@" destroys the
selection it should act on; "/" is a directory — and directed a designed inline
SYNTAX, pointing at IDEs. Researched directly (no subagents, direction 22) into
`research/inline-syntax-and-ghosted-markers.md` — five first-party precedents:
Fountain's inline `[[notes]]` (annotations typed mid-line, never printed, in the
studio's own genre), VS Code auto-surround (a delimiter typed over a selection WRAPS
it), VS Code snippet tab-stops (Tab-through entry), Obsidian Live Preview (ghosted
syntax), Notion's slash scoping (at-the-caret acts only). The design
(`reference/inline-syntax-design-2026-08-28.md`, user's seat first): select-then-@
wraps and acts on the held words; annotations typed in the line lift out into the
records; double-tap for a literal character; "/" re-scoped to Format/Attach/Insert/
This-section groups (superseding row 51's whole-registry contents — the plumbing
stands); syntax is INPUT only, `.ktb` unchanged; three gated build units proposed.
No build starts before the owner reads it.

**2026-08-28 — REGISTER ROW 66 FIXED: THE KEBAB ONLY WHILE GENUINELY SQUEEZED — THE
SHARED COLLAPSE LEARNS TO GROW BACK (ADR 0136 addendum), gate green, three engines
green.** The owner caught toolbar actions living in the ⋯ menu "when it's full and
there's a space" — reproduced live: a 1327px window, zero actual overflow, four of
five actions stuck tucked. The mechanism only recovered on a WIDTH change, so a
transient over-tuck at constant width (mount-time layout, content that leaves) stuck
forever. `shared/overflowCollapse.ts` now walks both ways: room grows one item back
per pass pre-paint; a grow that re-overflows backs off once and records the boundary
(no oscillation); width changes and fresh squeezes clear the record. Red first at the
mocked seam (same-width recovery fails on the shipped code), live-verified (all
sixteen toolbar controls on the bar, no kebab), 15/15 e2e across three engines for
BOTH consumers — the status bar inherits the fix through the one shared
implementation. Studio tests 2001.

**2026-08-28 — REGISTER F9 CLOSED BY MEASUREMENT, AND PINNED (ADR 0033 §2 addendum),
three engines green.** The second-right-click nudge (probe V3's ~90px scroll that
dismissed the fresh menu) cannot be reproduced at HEAD: the faithful gesture holds
the page still and keeps the new menu open in Chromium, Firefox and WebKit. The
sighting predated row 46's final fix shape — the same scroll-capable focus restore
was the mechanism — so the closure is recorded as fixed-by-that-fix, not as
never-real, and the gesture is now a standing regression test in
`e2e/selectionContextMenu.spec.ts` rather than a deleted sighting.

**2026-08-28 — REGISTER ROW 51 BUILT: "/" JOINS "@" — THE COMMAND REGISTRY AT THE
CARET (ADR 0145 addendum), gate green, three engines green.** The axis correction the
owner ruled is now code: one caret plugin, two triggers, the trigger state carrying
WHICH character opened it. "@" keeps its sources-and-acts menu; "/" opens the WHOLE
command registry the context can see — menu-bar order, separators between top-level
menus, the same `toAction` rows the menu bar draws, greyed-with-reason intact per the
row's own spec (the palette-contrast tension recorded in the ADR). Shared contract
throughout: word-start only ("1/2" and emails just type), Escape keeps the literal
character, Tab never swallowed, the `<bdi>` isolate while open. Red first — 4 trigger
tests failed against the single-trigger plugin — then studio 1999 green;
`e2e/atMenu.spec.ts` grew the "/" cases and passes 20/1-skipped on
Chromium/Firefox/WebKit (Enter runs the filtered command for real; the breath marker
lands and the typed "/breath" vanishes). §B14 item 1 closed. Built by the main
session per the quota directive (playbook §d direction 22).

**2026-08-28 — REGISTER ROWS 47 + 53 FIXED: THE TAKES SWITCHER IS FINAL DRAFT'S OWN
CONTROL, ON STABLE SLOTS (ADR 0140 addendum), gate green.** Data first, as the spec
ordered: a section's versions are stable slots in creation order plus a `currentId`
pointer; stepping moves the pointer only, live edits are written BACK into the slot
being left (nothing lost, no id minted), `cutTake` refuses the embedded slot,
`migrateDocTakes` brings pre-rebuild saves forward idempotently on every open, and
the `.ktb` reader tolerant-reads archives that predate the pointer. UI: Previous/Next
chevrons either side of the "x of y" opener — `FindReplaceBar`'s own shipped stepper
shape, hover-named, greyed at the ends — and the ordinal finally names a real
position. Row 53's silent Add-take closes with it: the first press visibly produces
the "1 of 2" control. Red proven at both layers: the pre-rebuild model failed the
stepping-stability probe by minting an id (scoped stash-and-probe), and the switcher
pins moved off the recency order. One recorded divergence: the RTL chevron mirror
follows §B15/ADR 0147's wait-for-a-real-RTL-chrome posture, the pair added to B15's
flip list. Core 1188, studio 1994. Salvaged from the stopped Sonnet agent and
finished by the main session (owner quota directive, playbook §d).

**2026-08-28 — REGISTER ROW 49 FIXED: HELD BEATS — VISIBLE ON THE CANVAS, BOUNDED,
ICON-CONTROLLED (ADR 0017 addendum, ADR 0140 §4 revoked), gate green.** Built exactly
from the grounding spec (`reference/second-batch-grounding-2026-08-27.md` §P3), all
three parts of the owner's row 49 in one commit. (a) A section holding one or more Held
Beats now says so on its own heading: a count-bearing `.pc-held-beat` badge ("Held
Beat" / "Held Beats · N") in the shipped `.pc-marker`/`.pc-promise` family, clicking
through to the Inspector's Held Beats card through the same one-reveal seam the role
marker and Promise badge already use. The one open pick the spec flagged — no free
`--w-chart-*` token remains — is resolved: `--w-chart-3`, reused (its only other job,
the shot-passage underline, never shares a screen with a heading badge), reasoning
written into `canvas.css`. (b) The card's list wraps `BoundedList` (five rows, "Show N
more"), and ADR 0140 §4's Held-beats carve-out is formally revoked in that ADR. (c)
Earlier/Later/Edit/Remove/Add are icon buttons named on hover by the shared Tooltip,
every glyph already shipped. A vocabulary gap the spec named is closed (`beat` reserved,
`vocabulary.test.ts`) — and closing it surfaced a real, previously-invisible THIRD sense
of the word on its first run: `deliverableExports.ts`'s hand-off export wrapped every
section in `<section class="beat">`, a purely technical spacing class unrelated to
either shipped meaning, renamed to `handoff-section`. Proven red first throughout: four
new canvas tests (count-bearing text, appear/disappear, press-to-section, fingerprint),
an Inspector bounded-list pair, an icon-controls test, and a reveal test — every one
confirmed failing against HEAD for the stated reason before the fix landed. Full gate:
1179 core + 1994 studio tests, lint, build, size budget, Feature Register,
`git diff --check`.

**2026-08-28 — REGISTER ROW 45 FIXED: THE EXPLAINER/DISCLAIMER SWEEP (ADR 0024/0025
addenda), gate green.** Direction 16, built exactly from the grounding spec's own
table (`reference/second-batch-grounding-2026-08-27.md` §P4): nine standing sentences
CUT (the Shorts-frame and Packaging-preview "it's a drawing" captions, three
`PreviewLens.tsx` overlay notes, the two `ScreenNotesView.tsx` `<figcaption>`s the
census guard cannot see, `CraftTab.tsx`'s scene-card lede, `PublishView.tsx`'s
checklist legend), one SPLIT (the Teaser premiere line keeps its honest value, loses
its "· set on the Packaging page" pointer), one MOVE built (`PublishView.tsx`'s
header blurb folds into the existing `HelpLink`, the same quiet-link shape
`DeliverablesView.tsx`'s own `Head` already uses), 26 KEEP untouched. One honest
divergence from the spec: a second, unnamed instance of the exact Shorts-frame
caption sat on the Teaser frame too (same guard-blind reason, same text) — cut
alongside it rather than left an inconsistent survivor, recorded in the register
stamp rather than silently folded in. This OVERRULES ADR 0024 §5 and ADR 0025's own
"plainly-labelled" caption text — the owner's live decision outranks the record, so
both ADRs carry a dated addendum rather than the app reverting. Nine test files
updated to stop asserting cut text (four assert its absence instead); dead CSS
removed for every cut class. Full gate: 1179 core + 1986 studio tests, lint, build,
size budget, Feature Register, `studio:a11y`, `git diff --check`.

**2026-08-28 — REGISTER ROW 54 FIXED: ONE TOGGLE PER PANEL — FINDINGS FOLDS INTO
SHELF (ADR 0137 addendum), gate green, three engines green on the bar's own spec.**
The owner: "the bottom bar has two buttons that do the same thing, they need to be
one" — and mechanically they did: with Findings the shelf's default tab, the Shelf
and Findings toggles raised the same panel on most presses, side by side, the
cluster's only two worded buttons. The cluster's panel section now toggles PANELS
(Materials · Shelf · Properties) and the tab is chosen inside the panel: the Findings
toggle is gone, Shelf wears the new `PanelBottomIcon` (VS Code's own Panel glyph, the
shipped PanelLeft/PanelRight family and citation), the cluster is twelve toggles,
fully icon-only. Findings keeps its tab, Tools ▸ Review writing and its palette rows;
§A11's naming/placement question stays open. Proven red first (3 order-pin assertions
against the two-button bar), then 1986 studio tests green — and a measured bonus in
all three engines: the twelve-toggle bar now FITS at 601px, the narrowest width the
bar exists at, so the overflow kebab (still armed for growth) has nothing to hold on
any desktop width. Built by the main session per direction 19.

**2026-08-28 — REGISTER F6 + F7 FIXED: THE FIRST PAINT WEARS THE WRITER'S OWN THEME
(ADR 0034 addendum), gate green.** The owner's "go" (row 59) landed the standard fix:
an inline head script in `index.html` stamps `data-theme` from the persisted
preference before first paint — same key, same three choices, same system resolution
as `preferences.ts`, storage failure painting the shipped default — so a dark-theme
writer never sees the paper flash while React mounts. The provider still owns the
live value; the script only closes the navigation-to-mount gap. F7 with it: the head
comment's false promise of a pre-paint dir/lang script was corrected to the truth
(no such preference exists; content-only RTL). `firstPaintTheme.test.ts` pins the
cross-file contract by reading both sources, so a key or name drift fails the build.
Built by the main session per direction 19.

**Before this window:** THE THIRD OWNER BATCH CAPTURED — REGISTER ROWS 53–65, DIRECTIONS 19–21 ·
THE SECOND LIVE-REVIEW BATCH CAPTURED, EVENING HANDOFF (launcher b) ·
ROW 48 — HIGHLIGHTS READ LIKE A HIGHLIGHTER IN DARK MODE TOO
(ADR 0087 addendum) · ROW 46 — THE FIRST RIGHT-CLICK NO LONGER JUMPS THE PAGE
(ADR 0033 §2 addendum) ·
F3 CLOSED — PLAY GREYS WITH ITS REASON (ADR 0132 addenda 4–5) ·
F4's BUILDABLE PIECES — THE PATH SEPARATOR SPEAKS, ONE BACK CONTROL (ADR 0147) ·
ROW 44 CRAFT TAIL 1 — PRESS STATES AND DRAG CURSORS (ADR 0146) ·
F5 — THE RECOVERY BANNER ON PROJECT VIEWS TOO (ADR 0041 second addendum) ·
THE OWNER-REVIEW SESSION CLOSED: ADRs 0132–0145 AND ADDENDA,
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
