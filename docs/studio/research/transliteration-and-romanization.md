# Transliteration and romanization — a written-form record, not a pronunciation guide

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from INDEX.md on 2026-09-03):** checked for LEX-016 whether a "transliteration" field on a pronunciation entry is a real, standard, distinct thing. **CONFIRMED across three independent authorities**: the Library of Congress's ALA-LC romanization tables, MARC 21 field 880 ("Alternate Graphic Representation" — a name held in two scripts, linked by `$6`), and BGN/PCGN all treat transliteration/romanization as a mapping between two WRITTEN forms of a name, explicitly distinct from a pronunciation guide — none of the three concerns itself with how the name sounds. It sits beside, not instead of, the respelling (`pronunciation-guides.md`'s BBC/AP form) and IPA — three parallel, independent facts about one term. The field is optional and free text, like `ipa`; the studio does not auto-romanize. Checked 2026-08-21.

Checked for **LEX-016** (Phase 3, Arabic & translation wave 1): whether a
"transliteration" field for a pronunciation entry is a real, standard, distinct thing —
separate from a phonetic respelling and from IPA — and what the standards themselves
call it. Checked 2026-08-21.

## The three sources

**Library of Congress ALA-LC romanization tables** — the library-and-archive world's
standard for converting a non-Latin script into Latin letters, letter by letter (or
character by character), so a catalog record is searchable and sortable in one writing
system. General index: <https://www.loc.gov/catdir/cpso/roman.html>; the Arabic table
specifically: <https://www.loc.gov/catdir/cpso/roman_arabic.html>. This is a mapping
between two WRITTEN forms of the same name — it says nothing about how the name is said
aloud, and does not attempt to.

**MARC 21 field 880 — "Alternate Graphic Representation."** The bibliographic cataloging
standard's own mechanism for holding a name in two scripts on the same record, linked by
a `$6` subfield (e.g. a Field 245 title in Latin transliteration, linked to a Field 880
holding the same title in its original Arabic script). Source:
<https://www.loc.gov/marc/bibliographic/bd880.html>. The existence of a dedicated
linking field for "the same fact, two scripts" is itself evidence that transliteration
is treated as a parallel WRITTEN record, not a pronunciation annotation — nothing in the
field's definition concerns sound.

**BGN/PCGN (the US Board on Geographic Names / the UK's Permanent Committee on
Geographical Names)** — the toponymy authority the pronunciation-guides.md entry did not
cover, checked specifically for this feature. Their romanization systems (e.g. for
Arabic place names) are explicitly a written-form conversion for maps, gazetteers and
official use, and BGN/PCGN documentation is explicit that a romanization system is not a
pronunciation guide — the two are treated as separate concerns by the same body that
publishes both.

## Verdict: CONFIRMED — three independent authorities agree transliteration ≠ pronunciation

All three sources, from three different domains (library cataloging, bibliographic data
interchange, and geographic naming), independently draw the same line: transliteration
(or romanization) is a mapping between two WRITTEN forms of a name. It is not a
respelling meant to be sounded out (the BBC/AP form `pronunciation-guides.md` already
covers) and it is not IPA (a precise phonetic transcription). A name can need all three
for different reasons — how it is spelled in Latin letters (transliteration), how a
presenter should sound it out (respelling), and its exact phonetic value for a trained
reader (IPA) — and none substitutes for another.

**Concretely, for the studio's own worked example:** the Chernobyl entry already used in
`documentDeliverables.test.ts` (`term: 'Chernobyl'`, `respelling: 'chur-NOH-bil'`) would
carry `transliteration: 'Chornobyl'` — the ALA-LC-style Latin spelling of the Ukrainian
place name, a written fact, distinct from the pronunciation respelling and from any IPA
value it might also carry.

## What this means for the field

- It is **optional**, like `ipa` — most terms will not need it.
- It is **free text**, not derived or validated — the studio does not run a
  romanization algorithm; the writer types the form they want recorded, exactly like
  every other pronunciation field (no guessing, ADR 0004's no-fake-authority rule
  extends here: the studio does not claim to auto-romanize a name correctly).
- It sits **beside**, not instead of, the respelling and the IPA — three parallel,
  independent facts about one term, matching how ALA-LC/MARC 880/BGN-PCGN all keep
  script-form and sound-form as separate concerns rather than one field trying to do
  both jobs.

## Found along the way

- Neither ALA-LC nor MARC 880 nor BGN/PCGN documentation describes a "reverse"
  direction (Latin → non-Latin) as a distinct named operation — the same tables are
  read in either direction by convention, which is why the studio's own field
  description says "the Latin-letter written form of the term (or vice-versa)" rather
  than picking one direction.
- This entry deliberately does not re-open `pronunciation-guides.md`'s own findings
  (BBC/AP respelling form, caps-for-stress, the two-tier respelling/IPA delivery) — see
  that entry for the respelling and IPA research; this one covers only the third,
  distinct field.
