# NOW — current state and stop boundary

> **This file is a WINDOW, not a ledger (ADR 0109).** It holds three things only: the
> current verified state, the live stop boundary, and the last few shipped units. A
> unit's authoritative record is its ADR in [`decisions/`](decisions/); when a new entry
> lands here, entries beyond the window move VERBATIM to
> [`reference/now-archive-2026-08.md`](reference/now-archive-2026-08.md) **in the same
> commit** — nothing is lost, and this file stays readable in one glance.
> `records.test.ts` (apps/studio) enforces the size budget; when it fails, archive old
> entries — never answer it by thinning the writing.

## Current verified state (2026-08-29)

- Everything is on `main`, tree clean, full gate green: **1209 core + 2054 studio tests**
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
  place, except the repo split, which ADR 0116 records out of scope). Its residual is
  owner-only: the license-grant posture (§A15(b); the product-NAME question is closed
  2026-08-29, §A14). **The accessibility & real-browser hardening phase is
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

**2026-08-29 — THE PHONE WALL AND THE UNINDEXED APP (ADR 0150), gate green.** The
public deployment's posture, ahead of the quiet test channel (owner rulings
2026-08-28/29): on phone-shaped screens the DEPLOYED studio shows a full-screen
bilingual notice instead of the workspace — the honest wall ("not ready to our
standard yet"), no URL hardcoded so it stays true across the workers.dev channel and
the later domain. Posture precedent: Descript's desktop-only editor and Figma
mobile's scoped-down app (mobile corpus entry, As-applied note added); form reuses
the boundary-fallback notice (ADR 0128) and the ONE compact bound (`useCompactShell`,
ADR 0110). Build-flag scoped — `VITE_SMALL_SCREEN_GATE=1`, set only by the
deployment's build command — and deliberately NOT `PROD`-keyed, because e2e runs the
BUILT bundle: the Pixel-7 project and the mobile build stay ungated, and
flag-off-narrow-screen-still-renders is the new test's load-bearing assertion
(5 tests). With it: the app surface is never search-indexed — meta robots in
`index.html` plus `X-Robots-Tag: noindex` in `_headers`, belt and braces. The wall
lifts by decision when ADR 0110's acceptance bar is met, never by drift. Built by the
main session.

**2026-08-29 — REGISTER ROW 50, PHASE 2b (PIECES 1–2): CAPABILITY FOLLOWS THE FORMAT
(ADR 0149 phase 2b), gate green.** Built from the committed leakage audit. **Piece 1:**
Promises and Threads follow the Format's declared lanes — two bridge flags
(`promisesDeclared`/`threadsDeclared`, computed like `heldBeatsDeclared`), the two Marker
commands greyed-with-reason on a Thread, the Inspector Promises/Threads groups hidden on
the undeclared lane. **Piece 2:** Shorts — a new per-Format `reelCapable` capability
(pack DATA, only the Video script), so "Mark as a Short"/Promote grey and the Inspector
Short row hides on text formats; Promote also checks `reelCapable` so a stale imported
`reel` cannot promote. Red-first throughout, with positive controls on the Inspector
hides; studio 2049. Remaining audit leaks (clocks/lenses/pronunciation, the Packaging/
Deliverables tree rows) are next.

**2026-08-29 — REGISTER ROW 50, PHASE 2 BUILT: THE BIRTH RECORD IS PORTABLE
(ADR 0149 phase 2), gate green.** `.ktb`/duplicate/import now carry `sectionLinks`,
closing phase 1's stated limits 1 and 2. Strict parse in `parseSectionLinks`
(`validateKtbAggregate` re-parses every document through the whitelist and replaces it,
so an unparsed field silently drops — the whole reason limit 1 existed); import re-keys
BOTH ends (keys through `mapSectionId` in `rekeyDoc`; source pointers through the source
document's own map in the cross-document pass — kept verbatim when the script section is
gone, never a fabricated id, the `ac2ec38` pattern); the `duplicateDocument` remap.
Red-first (5 core + 3 studio failed at HEAD); core 1209, studio 2042. Limits 3 (Cuts
tray) and 4 (no surface yet — phases 3/4) stand.

**2026-08-29 — CLEAN SHUTDOWN HANDOFF (owner-directed).** The session stopped
cleanly mid-queue on the owner's word, after landing five build units and one
records note, each its own full-gate commit (rows 63 · 67-unit-2 · 60 · 56 · 50
phase 1 · the §A14 identity concept). The live launcher is
[`reference/next-session-launcher-2026-08-29.md`](reference/next-session-launcher-2026-08-29.md):
row 50's remaining phases lead the queue (phase 2 portability closes ADR 0149's
stated limits first), the format-leakage audit is committed and grounds phase 2b,
and the owner-decision list opens with the still-unanswered look verdict and the
identity mark's two one-liners.

**2026-08-29 — REGISTER ROW 50, PHASE 1 BUILT: EVERY DERIVED SECTION KEEPS ITS
BIRTH RECORD (ADR 0149 — the linked project), gate green.** Row 55's three approval
conditions folded into the design doc's phases first (§8: format capability gating,
the Short's own preview, per-format instrument sets), then phase 1 of the
owner-approved model shipped red-first (10 failed/1192 at HEAD; core 1202 after):
`sectionLinks` on `StudioDocument` — per copied section, which script section it came
from and the exact words it was cut from — captured inside `deriveDocumentFromSource`
and `promoteShortToDocument` (never the typed hook), the pure two-axis
`linkedSectionState` (in-step / script-changed / script-section-removed ×
still-the-scripts-words / rewritten), and the residue-free `removeSectionLink`
sweep in the provider's removal chain. The phase's stated limits are in the ADR
(no `.ktb` carry until phase 2 — next; duplicates drop the field; the Cuts tray does
not carry a link). No surface reads the record yet — phases 3/4 draw it.

**2026-08-29 — REGISTER ROW 56 BUILT: READING ONE KEYWORD STATES ITS REACH
(ADR 0079 addendum), gate green.** The grounding spec
(`reference/row56-keywords-implementation-spec-2026-08-29.md`) found the dim half
already shipped — the solo-lane mechanism dims non-matching sections to 20% in
place, the Miro/iA Writer family where "highlighted" means "left at full strength"
(one corpus entry called it a hide; corrected). Built: the missing half — while a
keyword is solo'd the masthead states "N of M sections" beside the picker (Excel
AutoFilter's shown-and-total, the research's clearest indicator precedent, in
`CoverageView`'s own wording), computed from the same section data the dim reads so
the number and the paint cannot disagree. Three recommendations recorded for the
owner to override: highlight = not-dimmed, section grain stands, single-select
stands. Red-first (4 failed at HEAD); studio 2039.

**2026-08-29 — REGISTER ROW 60 CLOSED AS SUBSTANTIALLY SHIPPED (the stamp carries
the evidence), one hygiene fix, §B18 opened.** A read-only re-check walked all 34
dimensions of `research/interaction-craft-and-polish.md` against HEAD: everything
the launcher still listed as a gap is BUILT and guarded (tooltip ADR 0142 · toast
motion · `::selection` · press states/drag cursors ADR 0146 · tap-highlight ·
teleprompter literals on the central tokens · first-paint theme ADR 0034 addendum).
The one change: the dead `--w-motion-pulse` token (foundation scaffolding, consumed
by nothing) is removed. Deliberately NOT built, recorded as §B18 with the reasoning:
the enter/exit easing split (no exit animation exists to consume it yet) and View
Transitions (its own adoption decision). Register row 60 ► stamped.

**2026-08-28 — REGISTER ROW 67, UNIT 2 BUILT: THE ANNOTATION IS TYPED IN THE LINE
(ADR 0145 addendum 3), gate green, three engines green, §B17 item 1 closed.** The
design's part 1.2, whole: filter the trigger menu to an act that carries text of its
own — Comment, On-screen text, Pronunciation, Held Beat, four ids as DATA
(`ENTRY_ACT_IDS`) — and press Tab instead of Enter. A dim `(` opens right there in
the line; the annotation is typed in it, accumulating in the plugin's own state and
NEVER in the script (Fountain's rule: a mid-line note never reaches the printed
page); Enter or Tab lifts it out into the record — ghost out first, then the SAME
starters and provider calls every other route uses, one undoable step (the provider's
`addScreenNote`/`addPronunciationAnchor` gained optional text for exactly this);
Escape or an empty Enter abandons, with Escape's standing promise intact in both
modes. Tab's unit-1 rule is REFINED, not broken: claimed only when an entry actually
starts or commits, unclaimed on greyed and non-text rows and everywhere no trigger is
live (the patterns-table exception records the reasoning). Honest limits in the
addendum: the entry is silent to a screen reader WHILE typed (the acts keep their
fully accessible composer/menu routes; the outcome lands as the standard live-region
notice), IME unproven, the held beat's typed text is its intention whole — duration
stays the composer's 1s default. Red-first: 10 failed/32 passed at HEAD in the
plugin's suite; studio 2034. Unit 3 (silent input rules) remains open on purpose.

**2026-08-28 — REGISTER ROW 63 BUILT: THE WORD EXPORT DEFINES ITS TYPOGRAPHY —
NOTHING LEFT TO THE READER (ADR 0143 addendum), gate green.** The owner judged the
`.docx` "terrible"; the grounding pass (`research/docx-export-typography-standards.md`)
generated a real file from the shipped code and found `docDefaults` completely
EMPTY — no font, no size, no spacing, no `Normal` style, no `w:rFonts` anywhere:
every visual property was supplied by whichever app opened the file. Now defined,
every value transcribed from the standard, none invented: Aptos 11pt body / Aptos
Display headings (Word's own current defaults), Sakkal Majalla in the
complex-script slot with a deliberate `w:szCs` (Microsoft's own named Arabic body
face), the 1.08-line / 8pt-after paragraph rhythm, a real named `Normal` on every
body paragraph, Word's own heading sizes/accent given their missing faces plus the
built-in 12pt space before, and the A4/1in page geometry made deliberate and
test-pinned (A4 is regionally correct for most of this studio's own audience,
corpus §4). Red first on the emitted XML — 4 of 5 failed against HEAD;
`exportDocx.test.ts` +5, studio 2019. The PDF is owner-accepted and untouched.

**2026-08-28 — CLEAN SHUTDOWN HANDOFF (owner-directed).** The session stopped after
the teaser unit as asked. The live launcher is
[`reference/next-session-launcher-2026-08-28.md`](reference/next-session-launcher-2026-08-28.md):
the grounded build queue (Word-export typography first, then inline-layer unit 2,
motion pass, keywords, the link model, the Export submenu) and the owner-decision
list written from the user's seat — the FIRST item is the owner's own verdict on the
new neutral-dark + derived-indigo look, which they have not yet given. §A19 and §A16
moved to Answered; the window was trimmed and the older entries archived verbatim.

**2026-08-28 — REGISTER ROW 58 BUILT: THE TEASER WEARS ITS REAL 1:1 FRAME AND JOINS
THE HAND-OFF PACKET (ADR 0144 addendum), gate green.** The owner named ADR 0144's
teaser improvised — built from the owner's own word and description, not from
evidence. Re-grounded (`research/episode-teaser-and-announcement-assets.md`, "Second
pass, 2026-08-28"): the teaser correctly models the Community post, but its shipped
frame was drawn to the PREMIERE page's 16:9 spec — the mechanism the ADR deliberately
does NOT model. YouTube's own Community-post Help page states the opposite: "We
suggest 1:1 ratio because that's how images are shown in the feed." Fixed at the
drawing site — `deliverableSpecs.ts`'s `teaserFrame`, `ShortFrame.tsx`,
`DeliverablesView.tsx`'s citation — red first (`DeliverablesView.test.tsx`, pinned to
1:1). **§A19 ruled YES: the teaser joins the packet**, sized exactly as the row
called it: one item in `publishRecipes.ts` (`02-packaging`, `teaser-post.txt`), one
core serializer (`publish.deliverables.teaser`, the SAME labelled-block shape
`publish.internal.brief` already writes, reading the premiere time back from
Packaging through the teaser page's own `premiereTimeText`), an Arabic overlay entry,
and the packet round-trip test extended (`productionPacketFoundation.test.ts`,
`publish.test.ts`) — red first throughout. Core 1191, studio 2014.

**Before this window:** ROW 67, UNIT 1 — THE SELECTION SURVIVES ITS TRIGGER,
DOUBLE-TAP LITERALS, A SCOPED "/" (ADR 0145 addendum 2) ·
ROW 65 — THE STUDIO WEARS REAL COLOUR: warm shipped and
rejected, neutral-cool dark + derived indigo accent (ADR 0148 + addenda, owner
verdict still pending) ·
ROW 67 CAPTURED AND ITS INLINE-SYNTAX DESIGN DELIVERED
(research + `reference/inline-syntax-design-2026-08-28.md`) ·
ROW 66 — THE KEBAB ONLY WHILE GENUINELY SQUEEZED (ADR 0136
addendum) · F9 — SECOND RIGHT-CLICK CLOSED BY MEASUREMENT, PINNED (ADR 0033 §2) ·
ROW 51 — "/" JOINS "@" (ADR 0145 addendum; its whole-registry contents superseded by
row 67 unit 1 the same day) ·
ROWS 47 + 53 — THE TAKES SWITCHER ON STABLE SLOTS
(ADR 0140 addendum) · ROW 49 — HELD BEATS, VISIBLE/BOUNDED/ICON-CONTROLLED
(ADR 0017 addendum, ADR 0140 §4 revoked) · ROW 45 — THE EXPLAINER/DISCLAIMER SWEEP
(ADR 0024/0025 addenda) · ROW 54 — ONE TOGGLE PER PANEL, FINDINGS FOLDS INTO SHELF
(ADR 0137 addendum) · F6 + F7 — THE FIRST PAINT WEARS THE WRITER'S OWN THEME
(ADR 0034 addendum) ·
THE THIRD OWNER BATCH CAPTURED — REGISTER ROWS 53–65, DIRECTIONS 19–21 ·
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
