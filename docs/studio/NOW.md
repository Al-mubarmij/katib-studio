# NOW — current state and stop boundary

> **This file is a WINDOW, not a ledger (ADR 0109).** It holds three things only: the
> current verified state, the live stop boundary, and the last few shipped units. A
> unit's authoritative record is its ADR in [`decisions/`](decisions/); when a new entry
> lands here, entries beyond the window move VERBATIM to
> [`reference/now-archive-2026-08.md`](reference/now-archive-2026-08.md) **in the same
> commit** — nothing is lost, and this file stays readable in one glance.
> `records.test.ts` (apps/studio) enforces the size budget; when it fails, archive old
> entries — never answer it by thinning the writing.

## Current verified state (2026-08-30)

- Everything is on `main`, tree clean, full gate green: **1209 core + 2075 studio tests**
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

**2026-08-30 — THE WEBSITE REBUILT FROM THE APPROVED PLAN: FOUNDATION, CHROME AND ALL TEN
PAGES (ADR 0151 addendum 3), site gate green.** `apps/web` exists again, built from the plan
rather than from taste. Every token names its source — PRODUCT, MEASURED, or DERIVED — and the
provenance is EXECUTABLE, not commented: the light palette is the product's own light theme with
its hue removed (the achromatic gray of equal WCAG luminance, so no hue is chosen anywhere), and
`derive-grays.mjs` re-derives it from `warraq.css` every gate run and fails on drift, checking
each ink against both grounds (15.52 / 6.51 / 5.02 : 1, all clear of AA). `fonts.css` is
GENERATED from the product's own font files with a `--check` mode. The nav's collapse was
MEASURED, not assumed, as the spec demands and in both languages: a flat bar needs 501px in
English and 431px in Arabic against a 375px phone's 343px, so iA Writer's no-hamburger outcome
does not transfer and Linear's rule ships — links collapse, "Open Studio" never leaves the bar
and is never platform-gated. The Product page drops the alternating zigzag: measuring the three
sites it was cited from found none of them alternates. Seven zero-dependency guards ship with
it, including a precedents census that fails when an `.astro` surface cites a document that is
not on disk. **Rows 1–3 are ONE commit and the roadmap says why** — the chrome links the whole
IA, so the link checker fails a build without the pages, and the parity gate fails a build with
zero pages on purpose. Built with four Sonnet lanes on the separable leaves and the serial spine
in the main session; the briefs' hard rule (a value the specs do not carry is a STOP) held —
both page lanes reported real stops rather than inventing, so the Standard page's rules and the
Terms text ship as labelled placeholders. One over-claim was caught in review and fixed: the
Accessibility Statement had asserted the APP's axe-and-three-engines record as the site's.
Honest limits in the ADR: no `og:image`, screenshots are labelled slots, no axe/keyboard/CWV in
the per-commit gate yet, the wordmark's serif has no Arabic glyphs (D6), and the Arabic tree is
still one flag away.

**2026-08-30 — THE WEBSITE'S IMPROVISED SKELETON DISCARDED; THE REBUILD BEGINS FROM THE
APPROVED PLAN (ADR 0151 addendum 2, owner directive).** The `apps/web` package built earlier
this day is REMOVED wholesale — source and its lockfile importer entry — not patched. It was
assembled the wrong way round: a generic layout composed first, precedent names attached
afterwards, then the measured defects fixed. The owner ruled that patching keeps the invented
spine. ADR 0151's DECISIONS stand unchanged (stack, routing, `ARABIC_LIVE`, the parity gate,
logical CSS, two-tier nav, About product-led, Handoff as the novel page, colour deferred);
only the implementation goes. Nothing is lost: the four grounding files and the corpus entry
are committed, and the fonts re-derive from `apps/studio/public/fonts` where the ADR already
says they come from. The rebuild's authority is the owner-approved
[`website-build-plan-2026-08-30.md`](reference/website-build-plan-2026-08-30.md), built in its
Part 6 order — Foundation · Chrome · Pages · Assets · Deploy surface, each its own gated
commit. The binding method, from the owner: **provenance is the acceptance test, not
appearance** — every value, layout, section and string traces to a cited real source or the
product's own tokens, "does it look AI" is circular and is not the test, transcribe before
building, and **a value the plan does not carry is a stop, not a judgement call**. The full
prior entry is preserved verbatim in the archive.

**2026-08-30 — THE TUTORIAL IS A WORKED EXAMPLE, PERFORMED AT BIRTH (ADR 0034
addendum 4, owner ruling), gate green.** The owner overruled the "pre-performs nothing"
design: every feature is already performed in the tutorial when it opens — an example,
not a text; the teaching moved into the comments. A real short video script (the word
"coffee" across four languages: قهوة → kahve → koffie → coffee) now carries, performed at
birth through the studio's OWN action layer (`tutorialSeed.ts`, called from
`createProjectOfType`, seed DTO unwidened per the ruling): three teaching comments,
on-screen text, a quote card, a shot, a pronunciation guide, a keep-as-is mark, a breath,
an emphasis, a held beat, a closed promise, keywords, a full first-pass Arabic
translation, full Packaging, a teaser, a passage link, a filed take, a named version, and
one section cut into the tray. It opens clean — history reset and saved, so the first ⌘Z
does nothing. `tutorialPerformsAtBirth.test.tsx` (a headless provider render) proves every
record end to end and guards the `indexOf` anchoring against body drift. A **second gated
unit** added the multi-format siblings — a promoted Short (with its own plan: title, hook,
cover line, caption) and a derived Newsletter beside the Script, the writer landing back on
the Script, the multi-document flow's crash backups cleared so no spurious restore banner;
one real bug fixed along the way (`promoteShort` read a render-stale `projectsRef` in the
synchronous seed). Studio 2075. Owner look-pass on the example's tone still open (the
قهوة-first-named-wine etymology note flagged for their call).

**2026-08-29 — CLEAN SHUTDOWN HANDOFF (owner-directed).** The live launcher is
[`reference/next-session-launcher-2026-08-29.md`](reference/next-session-launcher-2026-08-29.md):
the tutorial-at-full-capacity unit first (owner ruling; spec in
`reference/tutorial-full-capacity-grounding-2026-08-29.md` — perform-at-birth via the
real domain actions, never a widened seed DTO), then the unbuilt inventory as the
queue, plus the day's surfaced items and the DEPLOYMENT LOOP (the studio is live as a
quiet test channel on Cloudflare from the filtered `katib-studio` GitHub mirror — the
split-and-push procedure is recorded in the launcher and nowhere else). The day's
shipped units, each in its ADR: the phone wall + noindex and its owner-ruled one-line
single-language revision (ADR 0150 + addenda); Tab never leaves an open trigger list
(ADR 0145 addendum 4 — committed and test-green, but the owner still reports Tab
broken from their seat at shutdown; re-verification is the launcher's queue item 2,
and the owner's experience outranks the green tests); Help's content refresh and its grounded typographic form
(ADR 0034 addenda; `research/help-viewer-typography.md`; the `w-kbd` chip); Ink as
the shipped default (ADR 0034 addendum 2); the terracotta accent restored on the
owner's live verdict (ADR 0148 addendum 3); the tutorial's first rewrite to the seed
shape's ceiling (superseded by the ruling above); the identity correction — a
multi-format writing studio, never "a video-scripting app" (README, `7ec8993`); and
the register gate: every writer-facing string measured against
`reference/ai-writing-signs.md` (CLAUDE.md working rule). One process failure closed
honestly: two commits rode a pipe-masked red typecheck, fixed forward in `1b5834b`.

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
main session. Deployed same day (Cloudflare Workers, ADR 0150 addenda: headers
live-verified on the wire; `_redirects` refused by the platform and removed, ADR 0120
addendum) — and revised same day by the owner's look-pass (addendum 2): ONE centered
line in ONE language at a time, browser-language first, a remembered switcher, no
excuse text, and the ruled Arabic name **استديو الكاتب**; the first copy's register is
recorded honestly as the AI-writing catch it was.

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

**Before this window:** THE 2026-08-29 MID-QUEUE CLEAN SHUTDOWN HANDOFF ·
ROW 50, PHASE 1 — EVERY DERIVED SECTION KEEPS ITS BIRTH RECORD (ADR 0149) ·
ROW 60 — SUBSTANTIALLY SHIPPED, §B18 OPENED (the stamp) ·
ROW 56 — READING ONE KEYWORD STATES ITS REACH (ADR 0079 addendum) ·
ROW 67, UNIT 2 — THE ANNOTATION IS TYPED IN THE LINE
(ADR 0145 addendum 3) ·
ROW 63 — THE WORD EXPORT DEFINES ITS TYPOGRAPHY (ADR 0143 addendum) ·
THE 2026-08-28 CLEAN SHUTDOWN HANDOFF (launcher
`reference/next-session-launcher-2026-08-28.md`) ·
ROW 58 — THE TEASER WEARS ITS REAL 1:1 FRAME AND JOINS THE PACKET (ADR 0144
addendum; §A19 ruled YES) ·
ROW 67, UNIT 1 — THE SELECTION SURVIVES ITS TRIGGER,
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
