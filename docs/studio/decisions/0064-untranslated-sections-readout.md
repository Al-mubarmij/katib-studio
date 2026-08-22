# ADR 0064 — Untranslated sections: a coverage readout on the Translations page (LANG-009)

- Status: accepted
- Date: 2026-08-21
- Phase: Phase 3 — Arabic & translation, wave 1 (Atlas **LANG-009**, first item)
- Supersedes / relates: extends ADR 0053 (translations by section) and ADR 0025 (captions
  derive from a language's text); follows ADR 0004 (honest labelled values, no scores) and
  ADR 0039 (one word, one thing — "Coverage" is reserved for the source-lineage lens).

## Context

The owner adopted the Atlas's Arabic/translation wave-1 set. The cheapest, most on-mission
item is a plain answer to "before I hand off, which sections still lack a translation — and
therefore captions — in each language?" Today the Translations page shows the per-language
editor but never says, at a glance, how much is done or what is missing.

The form is not invented. Every localization tool ships the same primitive — a **count
(translated / total) plus a list of the specific untranslated units**, never a quality score:
Weblate's `is:untranslated` filter and per-language progress, Crowdin's "Untranslated"
filter and progress bars, Lokalise/Phrase completion tables
(`research/transcripts-captions-and-translation.md`, "Translation coverage / progress
views"). The studio also already ships this exact honesty in its own code: the source-lineage
**Coverage lens** (`CoverageView.tsx`) is a count plus a muted row for what is absent —
"presence, not a verdict" (ADR 0004).

## Decision

Add an **untranslated-sections readout** at the top of the Translations page.

1. **A pure core reader, no new data.** `translationCoverage(sections, translations)` returns
   the languages, the sections that have prose (in document order) each tagged with the
   languages that carry its text, and a per-language translated count. It reads the existing
   residue-free store (`Translation.sections`, a missing/blank key = untranslated) — nothing
   is stored for coverage. Tested in `readAndRecord.test.ts`.

2. **Two honesty rules in the arithmetic.** The denominator is only sections **that have
   prose** — a section with no script text needs no translation, so it is never counted
   "untranslated". "Translated" is **non-blank stored text**, which is exactly the text a
   language's caption draft is built from — so "this section lacks a translation" and "this
   section lacks captions in that language" are the one fact, answered once.

3. **The form is lifted, and reuses shipped controls only.** A per-language count
   ("Arabic — 1 of 2") and a section×language grid: a plain tick for present, a **muted dash**
   for absent — the Coverage lens's own quiet-not-alarming treatment, never red, never a
   badge, never a percentage-as-grade (ADR 0004). It is drawn with the shot-list table
   (`.dl-table`); a section name is a `.dl-locator` button that scrolls its editor into view.

4. **It is not called "Coverage" to the writer.** That word already names the source-lineage
   lens (ADR 0039, "one word, one thing"); the surface reads **"untranslated sections"**. The
   readout is drawn only once there is at least one language (else the "Add a language" empty
   state already says what to do) and at least one section with prose.

## Consequences

- The writer can see, before Hand off, exactly which sections still need each language — and
  by the same fact, which sections will have no captions in that language.
- No new data model, no new control type, no machine translation, no score. The readout is a
  read over what is already stored.
- **Deferred, named (ADR 0008):** a click on an untranslated cell that both selects that
  language and scrolls to the section (v1 scrolls from the section name only, without
  switching the shown language); and surfacing the same count in the Hand off pre-flight
  report (a later Hand-off pass, Phase 8). Neither is required for the readout to be honest.

## Verification

Gate green (`pnpm -r typecheck`, `@katib/core` + `@katib/studio` tests, lint, build, Feature
Register, `studio:a11y`, `git diff --check`). Fresh-tab, EN + AR: with a script whose Hook and
Context carry prose and one language "Arabic", the readout read "Arabic 0 of 2" with both
sections muted; typing an Arabic translation of Hook flipped it live to "Arabic 1 of 2" with
Hook ticked and Context still dashed; the Arabic rendered right-to-left; the readout is hidden
with no languages; zero console errors. No `FR-U###` row moved (a read over shipped structure
is not a recovered capability); Atlas **LANG-009** adopted.

## Addendum (2026-08-22) — the readout UI was REMOVED on owner instruction

The owner tested the Translations surface and asked for this readout to go ("remove that
block from translation") — it read as clutter beside the language list and the pairing grid.
Removed the whole surface: the `.dl-tr-cov` table block and its caption, the `coverage`
memo, the orphaned `scrollToSection`/`gridRef`, and the `.dl-tr-cov*` CSS
(`DeliverablesView.tsx`, `deliverables.css`). **The core reader `translationCoverage`
(`packages/core/src/translations.ts`) and its tests are KEPT** — pure, tested, and unused by
the app now, so the logic survives a one-line reinstatement if the owner wants the readout
back (not a silent half-drop: this note is the record, ADR 0008). Nothing else depended on it;
which sections lack a translation is still visible directly in the pairing grid. Gate re-run
green. No `FR-U###` row moved.
