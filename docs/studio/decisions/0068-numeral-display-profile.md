# ADR 0068 — A numeral display profile per Arabic translation (LEX-015)

- Status: accepted; the script itself has the same choice, and By the words around, by ADR 0257 VD-19 (2026-12-24)
- Date: 2026-08-21
- Phase: Phase 3 — Arabic & translation, wave 1 (Atlas **LEX-015**)
- Supersedes / relates: folds into **ADR 0067 (LANG-011)** — same commit, same Arabic gate;
  follows ADR 0004 (a display choice is not a score) and ADR 0008 (nothing on disk is
  rewritten). Grounded in `research/rtl-and-localization.md`, "Numeral display / CLDR
  numbering systems".

## Context

An Arabic script may want its numbers shown in Arabic-Indic digits rather than Western ones.
This is a **display** choice — the same thing `Intl.NumberFormat`'s `numberingSystem` option
is — not a change to the words. Unicode CLDR (UTS #35 Part 3) names three families a script
written in Arabic reaches for, each a contiguous block of ten codepoints:

- `latn` — Western, U+0030–U+0039 (`0123456789`)
- `arab` — Arabic-Indic, U+0660–U+0669 (`٠١٢٣٤٥٦٧٨٩`)
- `arabext` — Extended (Eastern), U+06F0–U+06F9 (`۰۱۲۳۴۵۶۷۸۹`)

Because each family is contiguous, a digit maps to another family by a constant offset from
its base codepoint.

## Decision

1. **A core primitive, `toNumerals(text, system)`** (`packages/core/src/numerals.ts`), a
   `String.replace(/[0-9]/g, …)` over the ASCII digits — NOT `Intl.NumberFormat.format`,
   because the text is prose and caption lines with digits embedded among words, and a
   digit-map leaves every non-digit character (and any separator the writer typed) exactly as
   it was. `latn` is the identity map. Tested in both directions per family
   (`readAndRecord.test.ts`).

2. **The profile is per translation:** `Translation.numerals?: 'latn' | 'arab' | 'arabext'`,
   residue-free — the default `latn` (and any unknown value) stores no key.

3. **DISPLAY only.** It never touches `Section.body` or a stored translation string (ADR
   0008). It is applied where a language's captions are RENDERED — the caption cue lines on
   the Captions page, when that translation is shown — and beside the picker as a live
   preview of `0123456789` in the chosen family. The downloaded caption file is left
   canonical (Western digits); carrying the family into the handed-off file is a named,
   deferred packet-revision decision, not a display change.

4. **The control is a native `<select>` with a live preview**, mirroring the Captions
   language switcher, its options `DeliverablesProfile.numeralSystems` (data). It shows ONLY
   for an Arabic language — the SAME gate as the register tag (ADR 0067): Arabic-Indic digits
   are Arabic-specific, so a non-Arabic translation shows no numeral control.

## Consequences

- `provider.setTranslationNumerals` (residue-free) and `NumeralSystem` are exported from
  core. No existing consumer of a translation changed — this is additive and display-side.
- CSS can NOT do this: `font-variant`/`font-feature-settings` cannot remap a digit's
  codepoint to another family, so it has to be a render-time string map (recorded in the
  corpus so it is not re-litigated).

## Status of the guards

Vocabulary: "numerals" / "Arabic-Indic" carry one meaning nothing else claims — no reserved
row needed. Precedent line added to `DeliverablesView.tsx`'s head citing the corpus. Full
gate green with ADR 0067 (903 core + 1,395 Studio tests). No `FR-U###` row moved.
