# NOW — current state and stop boundary

> **This file is a WINDOW, not a ledger (ADR 0109).** It holds three things only: the
> current verified state, the live stop boundary, and the last few shipped units. A
> unit's authoritative record is its ADR in [`decisions/`](decisions/); when a new entry
> lands here, entries beyond the window move VERBATIM to
> [`reference/now-archive-2026-08.md`](reference/now-archive-2026-08.md) **in the same
> commit** — nothing is lost, and this file stays readable in one glance.
> `records.test.ts` (apps/studio) enforces the size budget; when it fails, archive old
> entries — never answer it by thinning the writing.

## Current verified state (2026-08-26)

- Everything is on `main`, tree clean, full gate green: **1101 core + 1740 studio tests**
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

**2026-08-27 — OWNER LIVE-REVIEW PASS: eight units shipped, gate green each,
three-engine suite green (72 passed / 1 known-skip).** The owner used the app and gave
19 issues in one message; the register
([`reference/owner-feedback-2026-08-27.md`](reference/owner-feedback-2026-08-27.md))
is the pass's ledger, and every row now carries its own stamp. What holds now: the
teleprompter transport wears the standard icons and the feed starts and ends ON the
reading line — the lead-in/lead-out padding was the confirmed root of "Play does
nothing" on a short script, and Play itself was pinned scrolling in real Chromium
(ADR 0132); a below-anchored menu can no longer rise over its own menu bar — the
wrong-edge clamp was fixed at BOTH positioner seams and pinned by CSS tests plus a
real-browser geometry spec proven failing pre-fix; promise marks confirm themselves
with a plain notice on every route (ADR 0133); the File menu speaks the standard
words — "Download a copy (.ktb)…", "Name this draft…", with three neighbours
survey-settled as already right (ADR 0134); and the breath mark got its insert
shortcut, ⌥⌘R (ADR 0091 addendum). Three durable reference docs landed: the register,
the 8-topic grounding spec (`reference/owner-feedback-grounding-2026-08-27.md`), and
the YouTube episode coverage map (`reference/youtube-episode-coverage-map-2026-08-27.md`).
Deliberately OPEN, as owner decisions: §A11 widened (standard names for the bottom
container AND its checks tab, plus the right-dock fork), §A17 (the "Promise" word
split, which gates the canvas badge), §A18 (the File menu's document-scope acts and
the multi-document model), and the adoption queue — PDF/Word export (§T7), the
teaser/Premiere-page deliverable (§T8 + the coverage map), the inline-affordance
family (§T6/T6b), and the coverage map's other candidates. Nothing new was
authorized: the stop boundary stands as written (ADR 0006). The real-browser suite
grew 60 → 73 tests with the pass's teleprompter and menus specs.

**2026-08-26 — PERFORMANCE & RESILIENCE PHASE COMPLETE (ADRs 0127–0131), closing
pass, gate green.** The orchestrator's closing pass over the four shipped units. What
holds now: a component fault shows an honest recoverable screen naming the real cause
where one is known, never a blank page (ADR 0128 + 0130's boundary-reported chunk
failure); export/packet/save failures all surface through the one notice pattern with
quota named specifically; the bundle ships split at its one real seam with the budget
in the per-commit gate (entry 174.58 kB gzip against a 195 kB limit, all-JS 385,
CSS 30 — regression now fails the gate); and a 125k-char project types at 16 ms/key
with zero long tasks, measured in real Chromium before and after. The assessment's
§8.13 row is closed in place. Residuals: §A16 (owner), and ADR-recorded
owner-overridables. Records: this entry, the roadmap flip (section archived
verbatim), ADR 0127's closing addendum. The scratchpad measurement harness's method
(seed shape, Event Timing observation, sourcemap-resolved profile) is recorded in
ADR 0131 so the measurement is repeatable.

**2026-08-26 — PERFORMANCE & RESILIENCE UNIT 4 SHIPPED: LARGE-PROJECT PERFORMANCE
(ADR 0131), gate green + measured before AND after in real Chromium.** Last of the
four units (ADR 0127). Measure-first, as adopted: a seeded 48-section / ~125k-char
mixed-script project (6-project library, marks/comments/breath marks at scale)
driven through the BUILT bundle. The measurement found exactly ONE real slow path —
**typing cost p50 88 ms PER KEYSTROKE, every keystroke a long task** (save 65 ms,
lens switches 83–204 ms, find, and the library were all fine and left untouched).
The sourcemap-resolved profile named the mechanism: every keystroke re-derived
identity-stable data across ALL sections — `graphemeBoundaries` (45.6% self-time,
via `canvasSignature`/`normaliseTextMarks` running 2–3× per key over every section),
`arabicScriptShare` over a fresh 125k-char manuscript join (18.3% + 3.9%), whole-doc
`countWords` (2.6%). The fix (build agent, verified call chains first): bounded
content-keyed LRU caches at four pure core leaves (`graphemeBoundaries`,
`arabicLetterCounts`, `countWords`, `runtimeMinutesForText`) — string `===` is value
equality, so ProseMirror's per-key POJO rebuilds still hit — plus
`documentIsPredominantlyArabic` decomposed to a ratio of per-section sums (provably
identical; the join is gone). **After: p50/p95 16 ms, max 24 ms, ZERO long tasks,
profile 78% idle while typing at 25 cps**; save 39 ms, every lens switch faster. Core
tests 1101 → 1113 (cache correctness, ratio-of-sums identity, section-identity pin).
No new gate step — the numbers and the reproducible harness method live in the ADR.
Full record: ADR 0131.

**2026-08-26 — PERFORMANCE & RESILIENCE UNIT 3 SHIPPED: CODE-SPLITTING + LOADING
(ADR 0130), gate green + live-verified.** Third of the four units (ADR 0127), built by
the orchestrator. `React.lazy` at the app's ONE heavy seam — `AppShell`'s
`studio.view` switch (tldraw's non-router precedent): `EditorPage` (all of
ProseMirror + the editor-only core) and `HelpWindow` (whose eager import pinned the
50 kB help content to the entry) now load on demand; HelpWindow mounts on first open
and STAYS mounted, so ADR 0124's focus-return is untouched. Entry JS **1,150.54 →
577.08 kB (346.66 → 174.58 kB gzip, −50%)**; throttled first-load usable **2,489 →
1,487 ms (−40%)**; budgets re-tightened 380→195 kB entry. Honest loading: an
immediate one-line "Opening…" fallback (the library's own loading-line form; no
delayed spinner — that trick is for sub-300 ms dialog flashes), bare fallback for
Help, `index.html` stays empty (Excalidraw's own convention). ONE recorded deviation
from the spec, taken on live evidence: `vite:preloadError` → notice CANNOT work (the
failed import throws to the root boundary, which unmounts the notice's own renderer
— proved by deleting the chunk under a running tab), so the boundary's fallback
itself names the cause ("may have been updated since this page opened") via a
timestamped `markPreloadError()` wired in `main.tsx`. Live-verified against the
built bundle: library fetches only the entry; project-open fetches EditorPage;
Help-open fetches HelpWindow; chunk-removed failure shows the explaining fallback
with Reload. Studio tests 1751 → 1755; six integration files wait for the lazy
mount through one shared `testLazyReady.ts` (a global module-warm was tried and
REJECTED — it silently defeats `vi.mock`; reason recorded in the helper). Full
record: ADR 0130.

**2026-08-26 — PERFORMANCE & RESILIENCE UNIT 2 SHIPPED: THE BUNDLE BUDGET IN THE GATE
(ADR 0129), gate green.** Second of the four units (ADR 0127), built by the
orchestrator. `size-limit` + `@size-limit/file` (v13, the corpus entry's
registry-checked winner over bundlewatch) as its own gate step — `pnpm --filter
@katib/studio run size`, wired into CLAUDE.md's gate sequence right after `build`
(vitest never builds, so a budget can never live inside `test`; spec §1.4). Three
gzip budgets in `apps/studio/.size-limit.json`, measure-then-gate at ~10% over the
at-adoption sizes: entry JS 380 kB (measured 346.31), all JS summed 400 kB (348.66),
CSS 30 kB (27.06). Proved by breaking: a 300 kB entry limit exits 1, restored exits 0
(ADR 0046's practice). Landed BEFORE the split (ADR 0130) so the split's effect is
provable by the gate; that unit re-tightens the entry limit from its own measured
after. No writer-facing change; studio tests unchanged at 1751. Full record: ADR 0129.

**2026-08-26 — PERFORMANCE & RESILIENCE UNIT 1 SHIPPED: ERROR RESILIENCE (ADR 0128),
gate green.** First of the phase's four units (ADR 0127). `StudioErrorBoundary.tsx` —
the hand-rolled Excalidraw/tldraw-convergent class boundary, wrapping `main.tsx`
OUTSIDE every provider (the fallback must not depend on the thing that may have
crashed); its own honest fallback (reload + "your last save is safe, and the studio
will offer to restore anything typed since" — true under ADR 0011 + `crashBackup.ts`)
deliberately does NOT copy Excalidraw's "clear local data" hatch (OPEN-QUESTIONS §A16,
owner question). The audit re-verified the spec's own async-save diagnosis rather than
building blind: `indexeddbRepo.ts`'s `save()` propagates fine to its callers, which
already catch — the REAL gap was `writeProject` (the project-save path) being
quota-blind while the document-save path already wasn't; fixed by sharing one
`isQuotaExceededError`/`QUOTA_EXCEEDED_MESSAGE` between both. Tracing the same call
sites surfaced a second, genuinely uncaught path the spec did not name: the Move
action's own "Undo" button had no catch anywhere downstream of it — closed with the
same message the move itself already uses. The export/hand-off audit found Hand-off's
`run()` had no catch at all (closed, reusing the engine's own `'refused'`-outcome
shape) while `.ktb` export (ADR 0107) and the automatic backup engine (ADR 0115) were
both already correctly handled — confirmed, not redone. Studio tests 1740 → 1751
(+11). Full record: ADR 0128.

**2026-08-26 — PERFORMANCE & RESILIENCE PHASE ADOPTED + GROUNDED (ADR 0127), docs-only,
gate green.** Owner directive (session goal): lift the assessment's §8.13 ceiling (one
1,150.54 kB JS chunk, no code-splitting, no error boundary anywhere) and make the studio
degrade honestly under a big project, a failed export, or storage pressure. ONE batched
grounding pass produced three corpus entries (code-splitting/bundle budgets · editor
large-document performance · error boundaries/recovery UI) and the binding spec
`reference/perf-resilience-grounding-2026-08-26.md`. The orchestrator's own baseline is
in the ADR: bundle composition attributed by sourcemap (editor+ProseMirror+editor-only
core ≈ half the bundle; the first screen is always the library), first-load usable
810 ms plain / 2,489 ms Fast-3G-class throttled. Four units follow (ADRs 0128–0131):
the top-level error boundary (Excalidraw/tldraw's convergent hand-rolled pattern) +
the `indexeddbRepo.save()` gap; `size-limit` as its own gate step BEFORE the split so
the split is provable; `React.lazy` at the `studio.view` seam + lazy `HelpWindow` +
`vite:preloadError` recovery through the existing notice; then measure-first
large-project performance (fix only measured costs). Full record: ADR 0127.

**2026-08-26 — A11Y-HARDENING PHASE COMPLETE (ADRs 0122–0126), closing pass, gate
green.** The orchestrator's closing pass over the four shipped units. What holds now:
runtime axe INSIDE the per-commit gate (jsdom, every surface family) with the
real-browser AxeBuilder scans in the per-phase suite; ONE focus trap (`useFocusTrap`,
guarded by its patterns row) plus the `inert` shell taken on WebKit evidence; the
logical-CSS law in the per-commit lint; and the Playwright three-engine acceptance —
60 passing — that closed B3 with a real Enter in three engines and extracted the
Hand-off ZIP with `ditto`. This pass also lifted the one parked contrast residual: Ink's
`--w-ink-faint` → `#99958E` (was 4.48:1 on the warn tint; the guard's own computed-tint
extension now proves every pair, and `KNOWN_UNFIXED_TEXT_FAILURES` is empty — the
healthy state), and added the two lens scans unit 1 had deferred. Residuals live in the
stop boundary above. Records: this entry, the roadmap flip (section archived verbatim),
ADR 0122's closing addendum.

**Before this window:** A11Y-HARDENING UNIT 4 + UNIT 1 ADDENDUM (ADRs 0126, 0123) · A11Y-HARDENING UNITS 1–2 (ADRs 0123–0124) · A11Y-HARDENING PHASE ADOPTED + GROUNDED (ADR 0122) ·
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
