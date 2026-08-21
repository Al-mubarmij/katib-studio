# ADR 0069 — Source-change staleness flag on a translated section (LEX-035)

- Status: accepted
- Date: 2026-08-21
- Phase: Phase 3 — Arabic & translation, wave 1 (Atlas **LEX-035**, sixth item)
- Supersedes / relates: extends ADR 0053 (translations aligned by section) and ADR 0064
  (LANG-009's untranslated-sections readout, the same page); follows ADR 0004 (honest
  labelled values, no scores) and ADR 0008 (nothing on disk is rewritten under the writer;
  a missing value is read tolerantly, never invented).

## Context

The owner adopted the Atlas's Arabic/translation wave-1 set, in a stated build order:
COMIC-010 → LANG-011 → **LEX-035** → LEX-038. Today, when the writer edits a section's
English AFTER it has already been translated, nothing says so — the translation sits there
looking current, and the writer has no way to know it needs a second look.

The trade's canonical answer is decades old: gettext PO's **`fuzzy`** flag. `msgmerge` sets
it when the source string changed; the old translated text is kept, never overwritten or
re-translated; a fuzzy entry is treated as untranslated for shipping; and only a human
clears it. Weblate ("Needs editing") and Poedit ("Needs Work") are the same mechanism under
plainer names. This is explicitly **not** a translation-memory "fuzzy match %" — that is a
similarity score, and ADR 0004 already refuses scores
(`research/transcripts-captions-and-translation.md`, "Source-change staleness").

## Decision

Add a **source-change staleness flag**, per section per language, on the Translations page.

1. **Grain: WHOLE SECTION (owner decision).** The fingerprint is stored per section, not
   per paragraph — the model carries no per-paragraph identity, matching the translator's
   note's own grain (LEX-036, queued). An edit anywhere in a section's source flags the
   whole section, never a specific paragraph inside it. This is a stated, honest limit, not
   an attempt at finer alignment.

2. **The mechanism mirrors gettext exactly, at core level.** A new optional field,
   `Translation.reviewedSource?: Record<sectionId, string>`, stores the EXACT source
   `section.body` at the moment that section's translation was last captured — the same
   "store the exact string, compare verbatim" idea the studio's own `RangeAnchor`/
   `ScreenNote` detachment already uses, just applied at section grain instead of a quoted
   passage. A pure reader, `translationStaleness(section, translation)` in
   `packages/core/src/translations.ts`, compares the live `section.body` against the stored
   fingerprint; a mismatch means the flag is on. Residue-free, the same shape as
   `Packaging.chapterLabels` (`packaging.ts`): a section with no translated text carries no
   fingerprint key, and an emptied map is dropped rather than stored as `{}`.

3. **When the fingerprint is captured — two moments, both meaning "confirmed against the
   current source".**
   - **(a) When the writer edits or sets that section's translation text** — they have just
     translated against whatever the source reads right now, so `setTranslationSection`
     accepts the section's current `sourceBody` and captures it alongside the text. This
     keeps a writer who is actively translating from ever seeing their own fresh work
     marked stale a moment after they typed it.
   - **(b) When the writer clicks "Mark reviewed"** — the explicit human confirmation
     gettext's flag requires, via a new `markTranslationSectionReviewed(list, id,
     sectionId, sourceBody)`. It re-captures the fingerprint without touching the
     translated text at all, so a reviewer who reads the current source and the existing
     translation and judges it still correct can clear the flag without retyping anything.

4. **A missing fingerprint is NOT stale — tolerant migration (ADR 0008).** A translation
   authored before this feature existed carries text but no `reviewedSource` entry;
   `translationStaleness` reads that as "not stale" rather than raising a false alarm on
   every pre-existing translation the moment this feature ships. This composes cleanly with
   residue-free writes: an untranslated section never carries a fingerprint either (blanking
   the text deletes both keys together), so the function only ever needs to ask "is there a
   stored fingerprint, and if so does it still match" — no separate "was this ever
   reviewed" check.

5. **The form reuses shipped controls only — no new control.** The shot list's DETACHED
   warning, verbatim: `<span className="w-note w-note--loud dl-warn dl-warn--inline">`
   reading **"Source changed — re-check."** — plain reading ink, no colour verdict, no
   badge, no dot (ADR 0004) — beside a plain `.dl-btn.dl-btn--quiet` **"Mark reviewed"**
   button, the same shape Remove already uses on this page. Both sit in the section's own
   group-header row in the translations grid (`.dl-tr-group`, now a flex row), shown only
   for the currently selected language and only when that section's translation is stale.
   The gettext/Weblate/Poedit JARGON ("fuzzy", "Needs editing", "Needs Work") is
   deliberately never surfaced to the writer.

## Consequences

- The writer can trust that an untouched-since-edit translation is genuinely current, and
  is told plainly, per section, when it might not be — without the studio ever guessing,
  scoring, or silently patching the translated text.
- No machine translation, no re-translation, no colour or numeric verdict. The translated
  text is NEVER overwritten by this feature; only a human's own "Mark reviewed" click, or
  their own edit, ever moves the fingerprint.
- A pre-existing translation (written before this shipped) opens with no flag raised —
  nothing is retroactively marked stale on upgrade.
- **Deferred, named (ADR 0008):** paragraph-grain staleness (would need the same kind of
  per-paragraph identity the translator's note (LEX-036) and marks-survive (LEX-038) items
  are weighing) — a materially bigger step, not attempted here; and surfacing the flag in
  the Hand off pre-flight report alongside LANG-009's coverage count (a later Hand-off pass,
  same deferral LANG-009 already named).

## Verification

Gate green (`pnpm -r typecheck`, `@katib/core` + `@katib/studio` tests, lint, build, Feature
Register, `studio:a11y`, `git diff --check`). Core: `translationStaleness` proved in both
directions (unchanged source → not stale; changed source → stale); a missing fingerprint
does not alarm; `reviewedSource` is residue-free (set on translating, cleared when text is
blanked, untouched when a caller omits `sourceBody`); "Mark reviewed" re-captures and clears
the flag without touching the translated text, and is a no-op with nothing translated yet.
Studio: the warning renders for a section whose source changed and not for one that is
unchanged (a positive control beside the negative reading on the same page); clicking "Mark
reviewed" calls through with the language, section and current source; the warning carries
no colour class and never the source tools' own jargon. No `FR-U###` row moved (Atlas
**LEX-035** adopted, not a recovered capability).
