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

- Everything is on `main`, tree clean, full gate green: **1188 core + 1999 studio tests**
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

**2026-08-28 — THE THIRD OWNER BATCH: THIRTEEN REPLIES CAPTURED, TWO RULINGS CLOSED,
THE COLOUR THEME REOPENED, RESEARCH DISPATCHED.** The owner answered the re-presented
decision list in one message — register rows 53–65, playbook directions 19–21
(no Opus at all; Sonnet researches; the main session does the muscle work itself; a
pushback is never dropped). The rulings: the teaser joins the hand-off packet AFTER
the feature is re-grounded — the owner named it improvised (§A19 ruled, row 58); the
crash wipe-everything hatch is refused (§A16 closed, row 61); promises are NESTED and
the top-bar promise renames to the field's own term once research finds it (row 57,
§A17 reframed); the link model is approved with per-format feature availability as
pack DATA, a Short getting its own preview (row 55); keywords live on as
highlight-and-dim in place — semantic filed to the AI era as recorded pushback
(row 56); the status bar's Shelf and Findings buttons must become ONE (row 54); the
first-paint theme flash got its GO (row 59); motion/hover polish is wanted studio-wide
from conventions (row 60); the prompter is REOPENED — still failing in real Safari
(row 62); the Word export re-grounds against real typography standards for both
languages while the PDF is accepted (row 63); Export grows a per-document → file-type
submenu (row 64); and the whole colour theme is reopened as pale (row 65, discovery
running). Found by the row-53 audit: the Document card's Status chips journey nowhere
(owner decision pending), and Add take confirms nothing (folded into row 47's
rebuild).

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

**Before this window:** ROW 48 — HIGHLIGHTS READ LIKE A HIGHLIGHTER IN DARK MODE TOO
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
