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
  place). Its one residual — the provisional letterform app icon — is CLOSED 2026-08-31:
  the owner delivered the identity and it is applied (§A14, ADR 0152). **The launch-hygiene & deployability phase is COMPLETE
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
  cites a precedent. **The memory phase is owner-adopted and in build (2026-08-31,
  ADR 0153)** — three grounded units from
  `reference/memory-fix-grounding-2026-08-31.md`, each its own gated commit, acceptance
  by the investigation's own probes. **The performance & resilience phase is COMPLETE (2026-08-26,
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

**2026-08-31 — THE MEMORY PHASE ADOPTED + GROUNDED (ADR 0153).** The ~1.3 GB Safari
tab was root-caused by measurement (an earlier hand-off report's Slate.js finding was
false — the string was `doNotTranslate`): (1) an unbounded ~6.5 KB-per-keystroke
closure-chain retention through `commandBridge`/`contextMenuSeam`; (2) ADR 0131's
content-keyed caches retaining ~7.5–10 KB per character of the edited section
(~100 MB at 12k chars — the grapheme `Set` measured at 13.7 B/char); (3) three
whole-document passes per keystroke driving WebKit to 450–650 MB while typing.
The one batched grounding pass (`reference/memory-fix-grounding-2026-08-31.md`)
mapped every fix to a real source and a shipped pattern — mozilla/source-map's
binary-search shape, the app's own `ctxRef` ref-read pattern, `sameTextMarks` value
equality — and resolved three correctness traps before any code (the `role` field a
naive fast path would drop, the re-normalised marks array, the reactive selection
ids). Three units, each its own commit: byte-bounded `Uint32Array` caches → the chain
cut at both edges → one document walk per keystroke. Acceptance is the
investigation's own probes re-run per unit (plateau to single-digit MB; slope to ~0;
patch-skip proven). Two deliberate leftovers → B19. Units land next; this entry
gains their real measured numbers as they do. **Unit 1 SHIPPED (byte-bounded
`Uint32Array` caches + empty-marks early return): retention at 1,000 keys
80.1 → 33.4 MB, the 46.7 MB grapheme-`Set` term gone; the measured remainder was
re-profiled and is Root 1's chain (Unit 2's target), not a cache.** **Unit 2 SHIPPED
(the chain cut: `hasContent` on the bridge, the seam's builders on refs — plus four
more same-class churn deps the new identity test caught): constant-content slope
6.5 → ~0.26 KB/key, and the whole growing-body curve now PLATEAUS at Δ3.9 MB after
1,000 keys.** **Unit 3 SHIPPED (one document walk per keystroke; the
`canvasSnapshotsMatch` fast path, proven equivalent to the signature it fronts):
phase acceptance measured — WebKit typing footprint 450–650 → 249–322 MB,
idle-settled Δ+113 → Δ+5 MB. THE PHASE IS COMPLETE; the two named leftovers are
B19.**

**2026-08-31 (dawn) — THE OWNER'S SECOND REVIEW BATCH: THE APP'S OWN WORDS PASS THE READ,
THE TUTORIAL GAINS ITS WITNESS (ADR 0027 round two · ADR 0150 addendum 3 · ADR 0152 part d ·
ADR 0034 addendum 5 · ADR 0151 addenda 11d–11e), every unit full-gate green, 123 site
browser tests, CWV in budget.** The owner read the shipped surfaces live and the fixes went
to the roots: the packet generator's second read (label flourishes and the naming-rationale
explainer cut, EN+AR — "The packaging" replaces the met-by flourish); the APP-WIDE explainer
sweep (Brief/Packaging/Preferences and every sibling — em-dash asides, negation chains and
reassurance address gone, the ADR 0004/0011 facts kept, 98 lines swapped); the identity
INSIDE the app, grounded by a 12-app corpus pass (`research/in-app-identity-placement.md`):
working chrome stays mark-free by measurement, the new Help ▸ About surface carries the
symbol + both names + the rights line (no version line exists to show — flagged, not
invented), and the phone wall wears the site's exact lockup. The tutorial's Arabic gained
its owner-approved witness: Al-A'sha's qahwa-as-wine line from his Mu'allaqa, verified at
three sources, set as classical staggered hemistichs by the owner's own whitespace
mechanism, with a plain translation. Home lost the phone capture (Handoff keeps it) and its
nine same-shaped frames: station media is now a stated focused CROP of the owner-ruled
captures (Adobe's bounded per-stage mechanism; `crop-shots.mjs`), accepted by the owner on
sight. The sample, captures, crops and OG all rebuilt from the corrected app. Answers the
owner asked for, all measured: no theme toggle (0 of 6 comparables), no site
articles/newsletter yet (the 360's own staging: /notes at two+ real pieces; no email list
exists in the plan), and the CTA set is complete (Open Studio = Linear's measured Open-app
pattern; nothing grounded is missing). Honest residuals: the FF teleprompter e2e timeout
joined B12's upstream class; the machine's own disk hit 100% twice mid-build (owner-level);
the studio CSS budget sits at 29.72/30 kB. **And the deploys are REAL (addendum 11f):**
the site's first deploy is live on the quiet channel (noindex, every recorded
first-deploy uncertainty closed on the wire) and app.katibstudio.com rebuilt through its
mirror flow in 80 seconds — the identity, the About surface and the plain words are what
the world's copy now serves. **And the site is LAUNCHED (addendum 11g):** the owner
attached the domains, the noindex came off, and katibstudio.com serves the site on the
wire — 302 to /en/, full headers, 123 browser tests green over the launched state.

**2026-08-31 — THE IDENTITY APPLIED EVERYWHERE; THE SITE MIRRORS THE STUDIO; THE WHOLE STORY
ON ONE PAGE (ADR 0152 a–c · ADR 0151 addendum 11a–11b), site gate green per commit, 123
browser tests green on three engines, CWV within budget, full app gate green.** The
owner-delivered identity package was VERIFIED value-by-value against the studio before
anything applied — every master hex is a real shipped value, the type system is the studio's
own — and §A14 CLOSED. Masters live at `brand/identity/` with provenance. The site now wears
the studio's palette verbatim, both themes, accent included (`palette-check.mjs` replaces the
achromatic deriver in the gate: cascade-accurate drift check + AA floors on all 24 painted
pairs — and it caught that the old dark set had missed base.css's ink-faint fix). The
identity is applied as one unit: site favicon/icons (pixel-verified), the nav's EN horizontal
lockup at the master's measured ratios, OG cards on the delivered template's ink colorway
with the symbol read from the repo master, Organization `logo`, and the app's own four icons
byte-identical to the package. /product is REMOVED on the fourth research pass's measurement
(12 of 12 single-product comparables tell the whole story on home) — the stations, the named
YouTube-type section (the owner restated the frame: the studio is the subject, the type is a
worked example inside its named section) and the grids moved to Home verbatim; the root
x-default forwards to `/en/` while one locale is live (data-conditional; the Arabic flip
restores the chooser). **The owner's live look-pass then landed the same night (addendum
11c):** the hero's unmeasured Adobe+Linear blend became the measured centered stack with the
symbol at Apple's live-read 54px; standalone bands center while media bands keep the
editorial column; the capability grids became real card grids; the symbol became ONE
component; and the owner's real profiles (X/Instagram @katibstudio, LinkedIn, Facebook)
shipped as Obsidian's measured footer icon row + the schema's `sameAs`. **The hand-off
packet now reads plainly (ADR 0027 addendum):** the owner caught AI-register prose in the
generated HTML, and the GENERATOR was fixed — every English and Arabic chrome string read
against the signs catalog, the `.num` AA failure cleared (#888→#555, 7.46:1), one stale
per-section fact corrected, then the browsable sample and the phone capture rebuilt from
the fixed app. Final state: site gate green, 123 browser tests on three engines, CWV in
budget, full app gate green. Next session: `reference/next-session-launcher-2026-08-31.md`.

**Before this window:** THE SPINE CORRECTED: THE STUDIO IS THE SUBJECT; THE SAMPLE IS REAL; CLEAN STOP
(ADR 0151 addenda 10j–10k) · THE OWNER’S LOOK-PASS: TWO PAGES REMOVED, THE WIDE
WORKSPACE IS THE STANDARD (ADR 0151 addendum 10h) · THE OUTSTANDING LIST WORKED
DOWN: THE SITE SHOWS THE REAL STUDIO (ADR 0151 addendum 10a–10g) · THE WEBSITE'S DEPLOY SURFACE, AND A CSP THAT WOULD HAVE SHIPPED BROKEN
(ADR 0151 addendum 4) · THE WEBSITE REBUILT FROM THE APPROVED PLAN: FOUNDATION, CHROME AND
ALL TEN PAGES (ADR 0151 addendum 3) · THE WEBSITE AUDITED END TO END, AND STOPPED FOR A HANDOFF (launcher
2026-08-30b) · THE WEBSITE’S IMPROVISED SKELETON DISCARDED; THE REBUILD BEGINS
(ADR 0151 addendum 2) · THE TUTORIAL IS A WORKED EXAMPLE, PERFORMED AT BIRTH (ADR 0034
addendum 4) · THE PHONE WALL AND THE UNINDEXED APP (ADR 0150) ·
THE 2026-08-29 EVENING CLEAN SHUTDOWN HANDOFF ·
ROW 50, PHASE 2 — THE BIRTH RECORD IS PORTABLE (ADR 0149) ·
ROW 50, PHASE 2b — CAPABILITY FOLLOWS THE FORMAT (ADR 0149) ·
THE 2026-08-29 MID-QUEUE CLEAN SHUTDOWN HANDOFF ·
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
