# ADR 0065 — A transliteration field on the pronunciation entry (LEX-016)

- Status: accepted
- Date: 2026-08-21
- Phase: Phase 3 — Arabic & translation, wave 1 (Atlas **LEX-016**)
- Relates: extends ADR 0025 (Deliverables — pronunciation is words, never a design) and the
  pronunciation corpus audit (`research/pronunciation-guides.md`); follows ADR 0002 (packs/
  fields are data) and the no-invent / one-shipped-control discipline.

## Context

The owner adopted the Arabic/translation wave. A bidi English↔Arabic studio has a real,
recurring need the pronunciation entry did not carry: the **written** form of a name in the
other script — an Arabic name's Latin spelling (خالد → "Khalid"), or a Latin name's Arabic
spelling. This is a distinct thing from the entry's two existing fields: `respelling` ("Say it
like") is a say-it-aloud pronouncer, and `ipa` is a phonetic reference. A transliteration is
neither — it is a script-to-script mapping of the writing itself.

That distinction is not the studio's invention. Three independent authorities confirm
transliteration is a real, standard, written-form record kept parallel to (never instead of) a
pronunciation guide: the Library of Congress **ALA-LC romanization tables**, **MARC 21 field
880** ("Alternate Graphic Representation" — the catalog model of one name held in two scripts),
and **BGN/PCGN**, whose own rule states romanization "should neither be a guide to pronunciation
nor a language treatise" (`research/transliteration-and-romanization.md`, 2026-08-21).

## Decision

Add an optional `transliteration` field to the pronunciation entry.

1. **Model:** `PronunciationTerm` gains `transliteration?: string`, residue-free exactly like
   `ipa?` (absent when blank; `setPronunciationField` extends its field union with the same
   delete-when-blank branch; `readTerms` reads it tolerantly; `isBlankTerm` counts it). No other
   record shape changes.

2. **One shipped control, zero new UI.** The field is one more plain `<input class="ed-input
   ed-input--well dl-input" dir="auto">` in the pronunciation row — identical to the "Say it
   like" input beside it — placed between "Say it like" and IPA (a name's written form sits with
   the pronouncer). `dir="auto"` renders an Arabic term right-to-left and its Latin
   transliteration left-to-right in the same row. The only structural change is CSS: `.dl-term`'s
   grid widens from three flexible columns to four; the existing `@container (max-width: 40rem)`
   single-column collapse already covers narrow panes.

3. **Exports:** `pronunciationTable` gains a "Transliteration" column (Term · Say it like ·
   Transliteration · IPA), so both the CSV and the readable HTML — the one deriver — carry it.

## Consequences

- A creator can record how an Arabic name is spelled for a Latin-script audience (and the
  reverse) without abusing the pronouncer field for it.
- No new control, no machine transliteration, no AI — the writer types it, like every other
  pronunciation field (the model's own "nothing is generated" rule holds).
- The stale "three fields only" line in the pronunciation corpus audit was corrected in the same
  commit (it now records the fourth field and why it is distinct).

## Verification

Gate green (`pnpm -r typecheck`; **891 core** + **1390 studio** tests; ESLint + Stylelint;
build; Feature Register, digest unchanged; `studio:a11y`; `git diff --check`). Fresh-tab, EN +
AR: a pronunciation term with the Arabic name خالد and the transliteration "Khalid" stored both
in their own fields (Arabic right-to-left, Latin left-to-right); the wide pane showed the clean
four-column row (Term · Say it like · Transliteration · IPA · Remove) with the new field
identical to its neighbours, and the narrow pane collapsed to one column; zero console errors.
No `FR-U###` row moved (a new optional field is not a recovered capability); Atlas **LEX-016**
adopted.
