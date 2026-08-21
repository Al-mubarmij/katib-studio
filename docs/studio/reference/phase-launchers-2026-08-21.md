# Katib Studio — phased build plan & session launchers (2026-08-21)

**What this is.** Every remaining piece of decided-or-adopted work, grouped into phases,
ordered by recommendation, each with a **paste-able launcher prompt** to start a session on it.

**Authority.** `roadmap.md` is still the source of truth for sequence; this file just packages
its phases as launchers. If they ever disagree, the roadmap wins. Nothing here is authorized to
skip an owner decision (the ADR-per-phase discipline still holds).

**How to use.** Paste a phase's launcher to start that phase. Every launcher assumes the
**Shared rules** below (so it doesn't repeat them). Do phases roughly in order; a **Depends on**
line flags the exceptions. Each phase is one session's worth of work landing as one or a few
gate-green commits, each with its own ADR (or addendum).

**Why this order (my recommendation).** (1) Clear the decks — land the register sweep and settle
the small decisions, because several builds depend on them and a tidy ledger prevents rework.
(2) Reconcile F7–F11 so we don't rebuild things later work already fixed. (3) Then the cheapest,
most on-mission features you adopted — Arabic/translation and honest-derivation first (highest
value per effort, pure studio identity), then sourcing, packaging, timeline. (4) Then the
consolidated Hand off (it overlaps three carried-forward items — do it once). (5) Then the
remaining planned features, the chrome/debt burn-down, the de-personalization finish, the bigger
uncertain rows, and finally the end-to-end acceptance run that closes the whole goal.

---

## Order at a glance

| # | Phase | What it is | Size |
|---|---|---|---|
| 0 | ✅ Register sweep landing | Finish the recovered-feature sweep (ADR 0060) — **DONE 2026-08-21** | S |
| 1 | Settle the small decisions | A4, A5, A2b, A2d, A2e, A3 — decide + do the label-only ones (needs owner) | S |
| 2 | ✅ Reconcile F7–F11 | Triage the old fix sequence against what shipped — **DONE 2026-08-21** (FIX-PHASES reconciliation) | S |
| 3 | Arabic & translation, wave 1 | The richest adopted vein — cheap wins | M |
| 4 | Honest derivation & inspection | "Show the basis, click any object" — studio identity | M |
| 5 | Sourcing & disclosure | Sponsor line, rights, claim discipline (needs A4) | M |
| 6 | Packaging fit | Thumbnail safe-area, Arabic rendering, story-spine | M |
| 7 | Timeline, rundown & delivery | Rundown, exposure grid, delivery/breath marks | M |
| 8 | Hand off completeness | Theme 6 + F9 + Batch B packet — done once | L |
| 9 | Batch A remainder | Seed structure (#7), pronunciation, highlight palette (#8) | M |
| 10 | Chrome debt & string honesty | Batch C + F7 + F8 + F10 + A1 | L |
| 11 | De-personalization finish | Empty the precedents exceptions table (Batch D) | L |
| 12 | The bigger rows | DOCX + drag-to-link · read-aloud · reclaimed craft | L |
| 13 | End-to-end acceptance | Batch E + F11 — the re-run that closes the goal | M |

---

## Shared rules (every launcher assumes these)

**Read first, always:** `CLAUDE.md`, `docs/studio/HANDOFF.md`, `docs/studio/NOW.md`,
`docs/studio/FEATURE-REGISTER.md`, `docs/studio/OPEN-QUESTIONS.md` — then the phase's own pointers.
Verify HEAD and a clean tree before trusting any plan.

**Design rules (non-negotiable):** local-first, single-writer, **pre-production** studio (it ends
at Hand off — nothing that needs the shot/finished video) · **no AI** (out of scope) · **no fake
scores/verdicts/measures** (ADR 0004 — honest labeled values only) · **non-modal** (ADR 0003 — one
continuous page, no capability-gating modes) · not the Deewan show-analytics product (ADR 0001) ·
content is EN + Arabic with real bidi.

**Method:** research familiar patterns and **look at the real product's UI before building** —
reuse the corpus first (`docs/studio/research/INDEX.md`), search the web only for what it lacks,
write findings back as they land. **Transcribe a surface's form from a named precedent; never
compose from taste.** If a string or control isn't already shipped or transcribed from a checked
precedent, it doesn't ship. Fix the ROOT, not the instance. Design for the broad creator audience,
not one workflow. **The owner's live decisions outrank the written record** — if code diverges from
a doc, check git first; presume it's deliberate; update the record, never revert the owner.

**The four guard tables must stay green:** `vocabulary.test.ts` (one word one meaning) ·
`patterns.test.ts` (one pattern one implementation) · `precedents.test.ts` (every surface cites a
real precedent) · `standingProse.test.ts` (no undeclared standing note).

**Land it:** build in an isolated git worktree when a dev server is live on the main checkout
(port 5175/5176), else main is fine for one self-contained change. Run the **full gate in order**:
`pnpm -r typecheck` · `pnpm --filter @katib/core test` · `pnpm --filter @katib/studio test --
--maxWorkers=3` · `pnpm --filter @katib/studio lint` · `pnpm --filter @katib/studio build` ·
`node tools/check-studio-feature-register.mjs` · `pnpm run studio:a11y` · `git diff --check`.
**Code + records (ADR + roadmap/NOW/HANDOFF, and this file's status) in the SAME commit.** Verify
in a fresh browser tab (studio dev on 5175, or `studio-verify` on 5176 which serves main). Commit
when green — unasked. Read HANDOFF constraint 7 (the ~22 verification blindnesses) before trusting
any browser check; keep a positive control beside every negative one.

**Plain English** to the owner and in the records. Design decisions and ADR wording are never
delegated; research and mechanical muscle can go to subagents.

---

## Phase 0 — Land the Feature Register sweep (ADR 0060)

**Goal:** finish the recovered-feature sweep this session started; decisions are already made.
**Items:** correct the stale `FR-U267` row (the transcript object was cut by ADR 0053 — move it to
`cut/out-of-scope`); **archive the AI rows** (owner decision — out of scope); **cut the non-AI
Deewan-leaning rows** the owner dismissed (the brief's Groups 1–5); keep the honest-half rows
(U253/U161/U262/U035) as `later`; record the full needed/later/retire classification map as a dated
prose section in the register; update the guard (`tools/check-studio-feature-register.mjs`) in
lockstep (remove `FR-U267` from `shipped`; add the cut set; relax the Bucket-D-owner-decision and
B-candidate rules only for the archived/cut ids). **Depends on:** nothing.
**Read:** `reference/feature-sweep-decisions-2026-08-21.md`, the register + its guard.

### Launcher
```
Land the Feature Register sweep as ADR 0060. Read CLAUDE.md, HANDOFF.md, NOW.md,
FEATURE-REGISTER.md, and reference/feature-sweep-decisions-2026-08-21.md first.
The sweep is done and the owner decided: AI rows are out of scope and archived; the
non-AI Deewan-leaning rows in the decision brief (Groups 1-5) are cut; the honest-half
rows (research flags, date/number extractor, deadline list, texture counts) stay 'later';
FR-U267 (as-recorded transcript) is stale because ADR 0053 removed the code, so it moves
to cut/out-of-scope. Write ADR 0060 (the sweep: method, the 99/100-accurate verification,
the needed/later/retire map, U267, the AI archive, the non-AI cuts). Record the
classification as a dated 'Recorded (ADR 0060)' prose section in FEATURE-REGISTER.md (the
6-column table and its dispositions are guarded, so the new needed/later axis lives in
prose). Move FR-U267 and the archived/cut rows to cut/out-of-scope with the ADR cited, and
update tools/check-studio-feature-register.mjs in the SAME commit so the guard passes
(remove FR-U267 from shipped; add a cut set; relax the Bucket-D-must-stay-owner-decision
and B-must-be-candidate rules only for the cut ids; keep the identity digest — id|bucket|
capability are unchanged). Follow the Shared rules and the full gate. Bucket-D cuts are the
owner's, already given for AI + the dismissed non-AI set — do not cut anything beyond that
set without asking.
```

## Phase 1 — Settle the small owner decisions

**Goal:** close the quick decisions that unblock later phases; execute the label-only ones.
**Items:** **A4** — keep or cut Direct quotation + Rights (rights blocks Phase 5's tracker; if kept,
Phase 5 builds on it; if cut, re-point ADR 0052's quote-card pull). **A5** — the two shorts label
collisions (per-short "Caption" vs the Captions node; "Hook" vs the Hook role): decide rename or
keep, needs broader-than-one-user evidence (D8); label-only if renamed. **A2b** — a strikethrough
chord (⌘⇧X is the common one). **A2d** — a new key for File ▸ Close (⌘W is dead in browsers).
**A2e** — whether a one-script project hides the "Documents" group / "Video script" note. **A3** —
name the dock-clearing mode (5 candidates in the corpus). **Depends on:** nothing (but A4 gates P5).
**Read:** OPEN-QUESTIONS §A; the corpus entries each row cites.

### Launcher
```
Settle the small standing owner-decisions in OPEN-QUESTIONS §A and execute the ones that are
label-only. Read CLAUDE.md, HANDOFF.md, NOW.md, OPEN-QUESTIONS.md first. For each of A4
(Direct quotation + Rights), A5 (per-short Caption/Hook label collisions), A2b (strikethrough
chord), A2d (File > Close key, since Cmd+W is browser-reserved), A2e (one-script tree
qualifiers), A3 (dock-clearing mode name): present the evidence already gathered (cite the
corpus entry each names) and the honest options, get the owner's call, then DO the label-only
/ small ones the same session (each its own gate-green commit + OPEN-QUESTIONS/ADR update).
A rename is label-only (ids/fields/classes never move) and must clear vocabulary.test.ts and
show broader-than-one-user evidence (D8). Do not silently rename. Follow the Shared rules.
```

## Phase 2 — Reconcile F7–F11 against what shipped

**DONE 2026-08-21.** All F7–F11 cuts (C-058…C-097) verified against HEAD; findings are the
[Reconciliation section of `FIX-PHASES.md`](production-run-2026-08-18-review/FIX-PHASES.md#reconciliation-of-f7f11-against-head--2026-08-21-phased-plan-phase-2)
and summarised in the roadmap's carried-forward note; the owner-decisions it surfaced are
OPEN-QUESTIONS §A6. ~8 closed, ~9 owner-decisions, ~10 → Phase 8, ~10 → Phase 10, ~3–4 → Phase 13.

**Goal:** find what the old production-run fix sequence genuinely still needs, so later phases don't
rebuild done work. **Items:** for each cut in F7 (honest words/readouts), F8 (bidi-safe strings), F9
(usable package), F10 (scroll triage), F11 (the re-run), verify against HEAD whether it's done,
absorbed (by the feedback pass / ADR 0050 scrollport / ADR 0056 / the batch work), or still open;
produce the genuine-remaining list and fold it into Phases 8 (F9→Hand off) and 10 (F7/F8/F10→chrome).
**Depends on:** nothing. **Read:** `reference/production-run-2026-08-18-review/FIX-PHASES.md`.

### Launcher
```
Reconcile the F7-F11 production-run fix phases against the current code, so we don't rebuild
things later work already fixed. Read CLAUDE.md, HANDOFF.md, NOW.md, and
reference/production-run-2026-08-18-review/FIX-PHASES.md first. F7-F11 were planned 2026-08-18
and never formally closed; a lot shipped since (the owner feedback pass, ADR 0050's scrollport,
ADR 0056's header/explainer pass, ADRs 0052-0059). Fan the per-cut verification (C-058..C-097)
out to subagents, each checking its cuts against HEAD: done / absorbed-by-<what> / still-open.
Produce one honest remaining list, grouped by where it belongs (F9 -> Phase 8 Hand off; F7/F8/
F10 -> Phase 10 chrome; F11 -> Phase 13 acceptance). This is a triage + records pass — update
FIX-PHASES.md and the roadmap's carried-forward note with the findings; build nothing here.
Read-only verification; put the owner-decisions rule and verify-don't-guess in every subagent brief.
```

## Phase 3 — Arabic & translation, wave 1 (adopted; richest vein)

**Goal:** the cheap, on-mission Arabic/translation wins, all extending shipped surfaces, zero AI/MT.
**Items (each its own commit):** translation & **caption coverage view** (which sections still lack a
translation/captions — LANG-009) · **source-change staleness flags** (edit English → its Arabic
paragraphs marked stale — LEX-035) · **do-not-translate marking** (LEX-037) · **translator's note
per paragraph** (LEX-036) · **numeral display profile** (Arabic-Indic vs Western — LEX-015) ·
**transliteration field** for pronunciation (LEX-016) · **richer pronunciation entries**
(syllable/stress/dialect — LEX-027) · **register tag** (Fusha/dialect — LANG-011) · **marks survive
translation** (LEX-038) · **RTL/bidi hygiene check** on the script's own text (COMIC-010).
**Depends on:** nothing. **Read:** the Atlas sweep report; `research/transcripts-captions-and-
translation.md`; ADR 0053; the Translations/Captions/Pronunciation code.

### Launcher
```
Build the Arabic & translation wave-1 features the owner adopted from the Atlas sweep. Read
CLAUDE.md, HANDOFF.md, NOW.md, reference/atlas-sweep-youtube-2026-08-21.md (Theme 1), ADR 0053,
and research/transcripts-captions-and-translation.md first; look at how a real CAT/subtitle tool
presents each before building (corpus first). Build these, each its own ADR + gate-green commit,
each extending the SHIPPED per-section Translations / Captions / Pronunciation / Find surfaces,
with NO machine translation and no score: translation+caption coverage view (LANG-009); source-
change staleness flags (LEX-035); do-not-translate marking (LEX-037); translator's note per
paragraph (LEX-036); numeral display profile (LEX-015); transliteration field (LEX-016); richer
pronunciation entries (LEX-027); register tag (LANG-011); marks-survive-translation (LEX-038);
RTL/bidi hygiene check on the script text (COMIC-010). Transcribe each form from a named
precedent; keep the four tables green; EN+AR fresh-tab verify. Follow the Shared rules. Adopt
each Atlas row into the Feature Register/roadmap as it ships (owner decision already given).
```

**Recommended within-phase build order (grounded 2026-08-21; Phase 1 complete, this is the
teed-up next-session start).** Cheapest / highest-value first, mostly extending the shipped
per-section **Translations** surface, then **Pronunciation**, then a cross-cutting check. Nine
of the ten are already covered by the research corpus — reuse it, don't re-buy it — and only
one needs a small web check:

| # | Feature | Extends | Corpus entry (reuse first) |
|---|---|---|---|
| 1 | ✅ **SHIPPED 2026-08-21 (ADR 0064)** — untranslated-sections readout (LANG-009): which sections lack a translation/captions | Translations | `transcripts-captions-and-translation.md` |
| 2 | ✅ **SHIPPED 2026-08-22 (ADR 0072)** — do-not-translate marking (LEX-037), exact-phrase grain: a FIFTH anchored record (mirrors shot-row/screen-note lifecycle), a dashed marks-ladder rung, a "keep verbatim" grid reference, `[kept as-is]`/verbatim-caption hand-off. Closes the wave-1 build set | Translations | `translator-notes-and-non-translatables.md` |
| 3 | ✅ **SHIPPED 2026-08-22 (ADR 0071)** — translator's note, one per SECTION (LEX-036; the grounding pass's whole-section grain decision superseded this row's original "per paragraph" wording), document-owned, shown regardless of the selected language | Translations | `translator-notes-and-non-translatables.md` |
| 4 | ✅ **SHIPPED 2026-08-21 (ADR 0069)** — source-change staleness flag (LEX-035): edit EN → its AR section flagged "Source changed — re-check" (whole-section grain) | Translations | `transcripts-captions-and-translation.md` |
| 5 | ✅ **SHIPPED 2026-08-21 (ADR 0070)** — marks survive translation, read-only (LEX-038): a source paragraph's comment/shot/screen-note/source-link records shown beside its pair | Translations / marks | `annotated-text-interaction.md`, `transcripts-captions-and-translation.md` |
| 6 | ✅ **SHIPPED 2026-08-21 (ADR 0068)** — numeral display profile (LEX-015), Arabic-only, folded into LANG-011's gate | Translations (display) | `rtl-and-localization.md` |
| 7 | ✅ **SHIPPED 2026-08-21 (ADR 0065)** — transliteration field (LEX-016) | Pronunciation | `pronunciation-guides.md`, `transliteration-and-romanization.md` |
| 8 | ✅ **SHIPPED 2026-08-22 (ADR 0073)** — richer pronunciation entries (LEX-027): the caps-for-stress hint + a free-text Variant field folded into the pronunciation reshaping (guide inline in the script + in the teleprompter) | Pronunciation | `pronunciation-guides.md` |
| 9 | ✅ **SHIPPED 2026-08-21 (ADR 0067)** — language picker + register tag (LANG-011), Arabic-gated | Translations | `register-and-language-variety.md` |
| 10 | ✅ **SHIPPED 2026-08-21 (ADR 0066)** — RTL/bidi hygiene check (COMIC-010) on the script's own text | Find / script text | `rtl-and-localization.md` |

**The grounded build spec is on disk (2026-08-21):**
[`phase3-grounding-2026-08-21.md`](phase3-grounding-2026-08-21.md) — each remaining feature's REAL
implementation (open-source/standard sources), the exact shipped control it reuses (file:line), the
data change, and the guard obligations. Implement to it exactly; it is what stops any session
re-researching or inventing. The owner's grain decision is recorded there: exact-phrase for
do-not-translate, whole-section for the note and the stale flag; and the corrected cheapest-first
order (do-not-translate LAST — grounding showed it is the heaviest).

Shipped surfaces to build on: `packages/core/src/translations.ts` (`Translation = { id, language,
sections: Record<sectionId,string> }`; a missing section key = untranslated, residue-free),
`captions.ts` (`captionsFromSections`), the `PronunciationTerm` model in `documentDeliverables.ts`,
and the `Translations`/`Captions`/`Pronunciation` views in `DeliverablesView.tsx`. No AI, no
machine translation, no fake scores — a coverage/staleness readout is a plain labeled fact
(ADR 0004), never a verdict.

## Phase 4 — Honest derivation & one-click inspection (adopted)

**Goal:** the studio's "show the basis, never a verdict" identity, made systematic; cheap.
**Items:** **basis card on every derived number/count/highlight** (formula, inputs, exclusions,
staleness — IDE-039/040/054, includes the first-wave "basis card") · **click any object → its
definition, every use, its actions** (IDE-001/002 + passage-mirror CMP-004) · **write-back contract
per field** (IDE-042) · **effect label on every command** (IDE-046) · **honest recovery history**
(separate autosave from named versions — IDE-018) · **one standard "not-resolved-yet" vocabulary**
(CORE-014) · **structural search** (role+condition — IDE-007) · **marks legend** (MAP-008).
**Depends on:** nothing. **Read:** the Atlas sweep (Theme 3); ADR 0004; the Inspector/derived-clock/
marks code.

### Launcher
```
Build the honest-derivation & one-click-inspection features from the Atlas sweep (Theme 3). Read
CLAUDE.md, HANDOFF.md, NOW.md, reference/atlas-sweep-youtube-2026-08-21.md, and ADR 0004 first.
These make the studio's existing honesty discipline systematic; each its own ADR + gate-green
commit, each a plain labeled readout, never a verdict: a basis card on every derived number/count/
highlight showing its formula/inputs/exclusions/staleness (IDE-039/040/054); click any object
(keyword/Material/passage) to see its definition, every use, and its actions (IDE-001/002 + the
passage-mirror CMP-004, reusing the ADR 0054 click-opens-record routing); a visible write-back
contract per editable field - writes-to-script / local / one-time-copy (IDE-042); an effect label
on every command - inspect/write/export - before you run it (IDE-046); honest recovery history
that doesn't pretend to be a named version (IDE-018); one standard not-resolved-yet vocabulary
across comments/links/shot-rows/translations (CORE-014); structural search by role+condition
(IDE-007); a marks legend naming every canvas mark (MAP-008). Reuse existing seams; keep the four
tables green; fresh-tab verify. Follow the Shared rules.
```

## Phase 5 — Sourcing & disclosure (adopted; needs A4)

**Goal:** the factual-creator discipline — attribution and disclosure, never a truth verdict.
**Items:** **sponsor/funding disclosure statement** (extends the FTC note — PUB-025) · **claim +
disclosure unit** (a caveat can't be dropped when a line is trimmed — PUB-008) · **Materials rights
& expiry tracker** (fills the A4 Rights field, pull-only — ROOM-019) · **richer honest material
facts** (acquisition/excerpt-bounds/access-limits/unknowns, no credibility score — INTEL-002) ·
**unknown-provenance label** (CORE-013). **Depends on:** A4 (Phase 1) for the rights tracker.
**Read:** the Atlas sweep (Theme 2); ADR 0026 (Brief/sponsor/FTC), ADR 0052; the Materials code.

### Launcher
```
Build the sourcing & disclosure features from the Atlas sweep (Theme 2). Read CLAUDE.md,
HANDOFF.md, NOW.md, reference/atlas-sweep-youtube-2026-08-21.md, ADR 0026 and ADR 0052 first.
Confirm A4 is decided (Rights kept) before the rights tracker; if Rights was cut, skip that one
and say so. Build, each its own ADR + gate-green commit, each honest and never a truth/credibility
verdict: a sponsor/funding disclosure statement extending the shipped FTC note (PUB-025); a claim+
disclosure unit binding a caveat to a claim so trimming can't silently drop it (PUB-008); a
Materials rights & expiry tracker filling the Rights field as pull-only reference (ROOM-019);
richer honest material facts - how acquired, excerpt bounds, access limits, named unknowns, NO
credibility score (INTEL-002); an unknown-provenance label (CORE-013). Extend the Brief/Packaging/
Materials surfaces; keep the four tables green; EN+AR fresh-tab verify. Follow the Shared rules.
```

## Phase 6 — Packaging fit (adopted)

**Goal:** make the packaging frames check against where the words really land.
**Items:** **thumbnail/title safe-area guide** (YouTube's crop zones on the frame — PRESS-004) ·
**Arabic title/caption rendering check** on the frame (ROOM-007) · **story-spine across packaging**
(trace the Brief's angle through title/description/thumbnail/Shorts/quote-cards — PUB-017).
**Depends on:** nothing. **Read:** the Atlas sweep (Themes 5/2/1); ADR 0024 (packaging frames, the
drawing law); the PackagingView/preview-frame code.

### Launcher
```
Build the packaging-fit features from the Atlas sweep. Read CLAUDE.md, HANDOFF.md, NOW.md,
reference/atlas-sweep-youtube-2026-08-21.md, and ADR 0024 first (the packaging frames are static
drawings that SHOW how words will look - never a real image or file; keep that law). Build, each
its own ADR + gate-green commit: a thumbnail/title safe-area guide overlaying YouTube's real crop
zones - duration badge, progress bar, Shorts caption band, mobile-card crop - on the existing
preview frame (PRESS-004); an Arabic title/caption rendering check showing honest RTL/mixed-script
line-breaks on the frame, labeled not scored (ROOM-007); a story-spine trace following the Brief's
angle through title/description/thumbnail/Shorts/quote-cards, a plain traceability view with no
score (PUB-017). Verify the crop-zone geometry against YouTube's own current surfaces (corpus
first, then look). Keep the four tables green; EN+AR fresh-tab verify. Follow the Shared rules.
```

## Phase 7 — Timeline, rundown & delivery marks (adopted; Theme 4)

**Goal:** pre-shoot planning along the runtime. **Items:** **pre-shoot rundown view** (the video as a
running order: section · front-time · linked assets · status — LIVE-013; also your bottom-shelf top
pick) · **exposure-plan readiness grid** (a lane per voice/caption/asset; cell = ready / reusable-
hold / not-yet-made — ANIM-003) · **delivery/breath/cue marks over the script** for the teleprompter
read (PERF-028 + STAGE-001, extending the marks system). **Depends on:** nothing. **Read:** the Atlas
sweep (Theme 4); `bottom-shelf-candidates-2026-08-21.md`; ADR 0035 (marks), ADR 0051 (front-time);
the Shelf/Timeline code.

### Launcher
```
Build the timeline/rundown/delivery features from the Atlas sweep (Theme 4). Read CLAUDE.md,
HANDOFF.md, NOW.md, reference/atlas-sweep-youtube-2026-08-21.md, reference/bottom-shelf-candidates-
2026-08-21.md, ADR 0035, and ADR 0051 first. Build, each its own ADR + gate-green commit: a
pre-shoot rundown view showing the whole video as a running order - section, front-time duration
(reuse the shipped frontTimes primitive), linked assets, a plain per-section status - a planning
table, never a live desk (LIVE-013); an exposure-plan readiness grid, a Timeline lane per voice/
caption/asset with each cell ready / reusable-hold / not-yet-made, no real media (ANIM-003);
delivery/breath/emphasis/cue marks over the script for the teleprompter read, extending the marks
system (ADR 0035) with no capture/performance (PERF-028 + STAGE-001). Transcribe the rundown form
from a real broadcast rundown; keep the four tables green; EN+AR fresh-tab verify. Follow the
Shared rules.
```

## Phase 8 — Hand off completeness (adopted Theme 6 + F9 + Batch B) — do it once

**Goal:** make "end to end" literally true, folding the three overlapping sources into one Hand off
pass. **Items:** **readiness checklist** (present/missing per deliverable — CRAFT-014) · **pre-handoff
confirmation** of revision/language/destination (QUALITY-002) · **packet manifest** stating what
crossed and what was held back (CMP-072; meets B10/B11's honesty half) · **per-recipient turnover
packages** (FILM-009) · **F9's package fixes** (whatever Phase 2 confirms still open) · **Batch B
packet revision** (per-language caption files B10, shorts position column, per-row delivery column)
with one `PUBLISH_BUILDER_REVISION` bump. **Depends on:** Phase 2 (F9 remaining); ADR 0021 builder
contract. **Read:** Atlas sweep (Theme 6); OPEN-QUESTIONS B10/B11; ADR 0021/0027; the packet/publish
code.

### Launcher
```
Do the Hand off in one consolidated pass - the adopted Theme-6 items, F9's remaining package fixes,
and Batch B's packet revision all overlap, so build them together, once. Read CLAUDE.md, HANDOFF.md,
NOW.md, OPEN-QUESTIONS.md (B10/B11), ADR 0021 and ADR 0027, Phase 2's F9 reconciliation, and
reference/atlas-sweep-youtube-2026-08-21.md (Theme 6) first. Build, as a coherent set of gate-green
commits with their ADR(s): a Hand off readiness checklist with present/missing per deliverable
(CRAFT-014); a pre-handoff confirmation of exact revision/language(s)/destination, no silent
auto-fix (QUALITY-002); a packet manifest stating what crossed into files and what was held back
(CMP-072, which also closes B11's headed-empty-CSV and B10's honesty); per-recipient turnover
packages so editor/translator/captioner each get their materials (FILM-009); plus F9's genuinely-
remaining package fixes and Batch B's packet revision - per-language caption files (B10), the shorts
position column, the per-row delivery column - all under one PUBLISH_BUILDER_REVISION bump per ADR
0021's contract. Update the packet tests. Keep the four tables green; EN+AR fresh-tab verify + a
real zip on disk. Follow the Shared rules.
```

## Phase 9 — Batch A remainder

**Goal:** the originally-planned Batch A features not yet built. **Items:** **#7 seed structure** (the
seeded Hook/Context/CTA section roles as a starting template — `research/seeded-section-templates-
and-roles.md`; its empty-groups half already shipped with delivery-per-row) · ~~the pronunciation
re-grounding build~~ **✅ SHIPPED EARLY 2026-08-22 as ADR 0073** — the owner's 2026-08-21 decision
superseded the old "terms unanchored, prompter never reads them" framing: a term can now be
anchored to its first mention, the guide shows inline in the script AND in the teleprompter, and
LEX-027 folded in · **#8 the familiar highlight/text-colour palette**
(`research/toolbars-and-formatting-controls.md`, fourth pass). **Depends on:** nothing. **Read:** the
three named research entries; the formats/pack + Pronunciation + toolbar code.

### Launcher
```
Build the remaining Batch A features. Read CLAUDE.md, HANDOFF.md, NOW.md, and the three research
entries research/seeded-section-templates-and-roles.md, research/pronunciation-guides.md, and
research/toolbars-and-formatting-controls.md first. Build, each its own ADR + gate-green commit:
roadmap #7 seed structure - seed a starting section template (Hook/Context/CTA roles) instead of
imposing it, to the familiar standard the research found (its empty-groups half already shipped);
the pronunciation re-grounding to its confirmed entry form (terms unanchored, prompter never reads
them - open decisions are in the corpus entry); roadmap #8 the familiar highlight/text-colour
palette, transcribed from a real editor's palette (fourth toolbar-research pass). No inventing;
transcribe each form from a named precedent; keep the four tables green; EN+AR fresh-tab verify.
Follow the Shared rules.
```

## Phase 10 — Chrome debt & string honesty (Batch C + F7 + F8 + F10 + A1)

**Goal:** an F-style fix pass over the real chrome/string/scroll defects. **Items:** File menu can't
scroll past 720px (B7d) · unsourced `▸` separators, studio-wide (B7e) · two "where am I"
disagreements (B7h) · silent Open on an empty project (B7i) · the dead ⌘W with A2d's chosen key ·
two floating-menu positioners still separate (B5) · recovery banner over the toolbar (B7c) · **F7**
honest words/readouts (the reconciled-remaining set) · **F8** bidi-safe strings everywhere (one
isolation seam) · **F10** scroll/responsiveness triage · **A1** the Properties dock material + card
tone, one coupled pass. **Depends on:** Phase 2 (F7/F8/F10 remaining), Phase 1 (A2d key). **Read:**
OPEN-QUESTIONS §B; FIX-PHASES F7/F8/F10; ADR 0045 (panel depth) for A1.

### Launcher
```
Run a chrome/string/scroll fix pass - Batch C plus the reconciled-remaining F7, F8, F10, plus A1.
Read CLAUDE.md, HANDOFF.md, NOW.md, OPEN-QUESTIONS.md (Section B), reference/production-run-2026-08-
18-review/FIX-PHASES.md (F7/F8/F10), Phase 2's reconciliation, and ADR 0045 first. Fix each at the
ROOT, each its own gate-green commit: the File menu that can't scroll past a 720px viewport (B7d,
a MenuBar/portal max-block-size + focused-row reveal); the unsourced arrow separators studio-wide
(B7e, one label-only pass to the '>' spaced form + accessible label); the two where-am-I
disagreements (B7h); the silent Open on a zero-document project (B7i); the dead Cmd+W with A2d's
chosen key + a forbidden-key guard; the two floating-menu positioners (B5); the recovery banner
over the toolbar (B7c); F7's honest words/readouts remaining set; F8's one bidi-isolation seam for
every composed mixed-direction string (toasts, filenames, CSV lines); F10's scroll triage; and A1,
the Properties dock material + Inspector card tone as ONE coupled pass (ADR 0045 measured the ten
systems; the mockup exists). Keep the four tables green; fresh-tab verify each. Follow the Shared
rules.
```

## Phase 11 — De-personalization finish: empty the precedents exceptions table (Batch D)

**Goal:** systematically finish the de-personalization pass — every surface in the exceptions list
gets checked against a named real-world precedent and moved up or fixed. **Items:** the ~23 surfaces
in `precedents.test.ts`'s exceptions list, one at a time (look at the real product, transcribe or
fix, cite the corpus entry). The table counts down to "nothing in this studio is invented."
**Depends on:** nothing. **Read:** `precedents.test.ts`; the corpus; CLAUDE.md's precedents rule.

### Launcher
```
Empty the precedents exceptions table, surface by surface - the systematic finish of the de-
personalization pass (Batch D). Read CLAUDE.md, HANDOFF.md, NOW.md, apps/studio/src/app/precedents.
test.ts, and research/INDEX.md first. For each surface still in the exceptions list: LOOK at how a
real product does that surface (corpus first, then its published UI/screenshots), then either
confirm-and-cite (add the Precedent: head-comment citing a real corpus entry that checked the form
and move it out of exceptions) or fix the surface to match the precedent. If a string or control
isn't shipped or transcribed, it doesn't ship. Several sessions; parallel worktree builds where
files allow. Each surface its own gate-green commit; keep all four tables green; fresh-tab verify.
Follow the Shared rules. This is the pass that makes 'nothing in this studio is invented' true.
```

## Phase 12 — The bigger rows (owner go per item)

**Goal:** the larger, less-certain planned features — each needs the owner's explicit go before
building. **Items:** **DOCX round-trip** (the adoption wedge) + **cross-panel drag-to-link** (drag a
source onto a line, no mode switch) · **Read-aloud / "cold read" preview** (stranger-voice; + typeset
paperback/phone lenses) — note the record-a-read half is post-production-adjacent, scope it to
pre-production reading only · **the reclaimed craft/reference set** (piece-prep brief; title/hook +
thumbnail pack; sensitivity/voice-guide check against the writer's own list; motif/callback tracker;
light sourcing-status labels). **Depends on:** owner go per item. **Read:** roadmap Phase 3; ADR 0009.

### Launcher
```
Build a bigger Phase-3 row - but confirm WHICH with the owner first, and scope it against the
pre-production boundary. Read CLAUDE.md, HANDOFF.md, NOW.md, the roadmap's Phase 3, and ADR 0009
first. Candidates, each needing the owner's explicit go and its own ADR: DOCX round-trip + cross-
panel drag-to-link (the adoption wedge; drag a source onto a line with no mode switch); Read-aloud/
cold-read preview with typeset paperback/phone lenses (scope to pre-production READING only - the
record-a-read half needs the finished performance and is out of place); the reclaimed craft/
reference set (piece-prep brief, title/hook+thumbnail pack, sensitivity/voice check against the
writer's own banned-terms list, motif/callback tracker, light sourcing-status labels - all honest,
no verdict). Pick one with the owner, research the real pattern, transcribe not compose, keep the
four tables green, fresh-tab verify. Follow the Shared rules.
```

## Phase 13 — End-to-end acceptance run (Batch E + F11)

**Goal:** prove the whole YouTube pipeline idea→handoff, then close the ledger. **Items:** write one
real YouTube project start to Hand off, **EN and AR** content, every step fresh-browser verified; the
**human-only checks** (B3 Enter on Lock draft; B1 open-document lag on a real clock, on a big
project); F11's re-run tasks (fill every open C-number's disposition; exercise never-tested surfaces;
mine the testing agents' thinking — the 1/7 lesson); reconcile HANDOFF/NOW/roadmap. Whatever falls
out is the final fix list — then the goal is DONE. **Depends on:** the feature phases landed.
**Read:** roadmap Batch E; FIX-PHASES F11; HANDOFF constraint 7.

### Launcher
```
Run the end-to-end acceptance for the YouTube goal (Batch E + F11) and close the ledger. Read
CLAUDE.md, HANDOFF.md (esp. constraint 7's verification blindnesses), NOW.md, the roadmap's Batch
E, and reference/production-run-2026-08-18-review/FIX-PHASES.md (F11) first. Write one real YouTube
project from idea to Hand off, EN and AR content, every step verified in a fresh browser tab, ending
in a real zip on disk. Do the two human-only checks that can't be done in the harness (B3: Enter on
Lock draft on a real keyboard; B1: open-document lag on a real clock on a big project). Fill every
open C-number's disposition; exercise the surfaces the fix phases touched but never tested; mine the
testing subagents' thinking afterward (the 1/7 lesson). Whatever falls out is the final fix list.
Reconcile HANDOFF/NOW/roadmap. Then this goal is DONE. Follow the Shared rules; keep a positive
control beside every negative browser reading.
```

---

## Not phased here (stay in the roadmap's later bucket, schedule nothing)

The Atlas **take-later** items (glossary/term board, translation-memory reuse, form/lemma/root
inspector, what-if packaging sweep, structure-safe rename, cross-project reuse, the big compound
"rooms", etc.) and the existing later bucket (`FR-U184/185` names & terms, `FR-U272` invisible-char
inspector, `FR-U192/248/271` Arabic-depth, `FR-U011` idea inbox, other project types, the
copywriting pack) remain named and unsequenced. Pull one up only by an explicit owner decision.
