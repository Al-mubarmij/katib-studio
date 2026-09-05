# ADR 0203 — Both languages leave the studio, and a check that reads the pair

- **Status:** Accepted
- **Date:** 2026-09-05
- **Answers:** roadmap row **M11** ("The Arabic as its own write, both out", pain 11 in
  `reference/copywriting-studio/01-pains-and-answers.md`), and the first three quarters
  of seam 7 ("the two-language pair as two writes, both out, with the mechanical pair
  checks").
- **Extends:** ADR 0064–0070 (the Translations node), ADR 0071 (the translator's note),
  ADR 0072 (do-not-translate marks), ADR 0158 (the Campaign and its copy deck), ADR 0163,
  0171 and 0173 (the Arabic checks read Arabic). Nothing in those is reversed.
- **Authority:** the owner's decision rule, 2026-09-04, and the Charter's seventh law
  ("Arabic and English are equals: neither is the original, neither is the translation",
  the owner's law of 2026-08-28, ADR 0183).
- **Numbering:** 0203, claimed on the `adr-numbers` ledger before this ADR was written
  (ADR 0185), so no other branch can hold it.

## The three questions

**Does it augment the writer?** Yes, and it closes a hole rather than adding a feature.
A campaign's whole hand off is one markdown file per document
(`packages/packs/src/publishRecipes.ts`, `CAMPAIGN_PUBLISH_RECIPE`'s `copy` item, which
names `publish.script.master`). `toMarkdown` never read `translations`, so a writer who
wrote the Arabic beside the English handed over the English alone: the Arabic stayed
inside the app, reachable only as a caption file — a video artifact a campaign's recipe
does not include. A copywriter who is paid for two writes could deliver one. Beside that,
the writer now has somewhere to put WHY the Arabic says something else, and a check that
catches the one class of difference that is never a decision: a price, a date, a link or a
brand name that is in one language and in neither version of the other.

**Does it follow the studio's soul and purpose?** Yes, and the Charter's seventh law is
the reason the packet change is not optional. If only one of two equal languages leaves
the studio, that one is the original and the other is an extra, whatever a document says.
Nothing here scores or compares meaning (ADR 0004): the pair check reads only what cannot
legitimately differ between two versions of the same piece, and says what it noticed and
where. Availability is the real condition, never a project type (CLAUDE.md): all three
parts run when — and only when — the document carries a language with words in it, the
same gate `findArabicHygiene` states for itself.

**Is it verified and grounded?** Partly first-party, partly not, and the difference is
written down in the code and in the corpus rather than levelled. The corpus entry is
[`research/source-target-pair-checks.md`](../research/source-target-pair-checks.md),
checked 2026-09-05. In short: memoQ's number-consistency check is first-party from the
earlier pass; Weblate's `GlossaryCheck` was read from its own source and really does
verify that a marked span survived verbatim; the link check is named by Okapi CheckMate
and Xbench but only in search summaries, because every vendor domain was unreachable; and
**no tool anywhere, in either direction, was found to say how digit families are handled
in a number check** — Weblate, the one engine that could be read directly, carries no
number comparison at all. That last one is decided here from the Charter law and said so
plainly, not dressed up as a precedent.

## The change

**1. The transcreation note — one per section, per language.** `Translation` gains
`notes?: Record<string, string>` (`packages/core/src/translations.ts`), with
`setTranslationNote` / `translationNoteFor` beside it, residue-free like every other keyed
record here: a cleared note deletes its key, so a translation nobody annotated is
byte-identical to one written before the field existed (ADR 0008).

It is a SECOND record and not a widening of the translator's note, because the two are
about different things and the standards are clear about it. ADR 0071's note is guidance
about the SOURCE, read beside every language, and
`research/translator-notes-and-non-translatables.md` found none of XLIFF, gettext, Crowdin
or memoQ/Trados offering a per-language mode for it. The same pass recorded, under "Found
along the way", the narrower thing that IS real: "Trados and memoQ both also support
comments SCOPED to one target language specifically … an additional, optional layer on top
of the same segment-level note, not a replacement for it." This is that layer, and it is
where the transcreation decision goes — "White Friday, not Black Friday" — so that the
person reading the copy can read why.

On the surface it is drawn as the SAME revealed textarea the translator's note already
uses, directly beneath it in the section group, labelled "Note on the {language}" and
following the language switcher (the note above it does not). Its own reveal, so pressing
one button does not open two empty boxes.

**2. The pair check — a `translation` `CheckId`, "Both languages" to a writer.**
`findTranslationPairs` in `packages/core/src/checks.ts` reads three things across a section
and one language's text:

| What | Direction | Grounding |
|---|---|---|
| A figure in one and in neither version of the other | both ways | memoQ, first-party (number consistency); Xbench "Numeric Mismatch", search-summary |
| A link in one and not the other | both ways | Okapi CheckMate and Xbench, **search-summary only** |
| A phrase marked keep-as-is that did not survive | one way | Weblate `GlossaryCheck`, `glossary.py:24-90`, **read first-party** |

Figures fold through `numberKey` — the fold `findNumbers` already owns — so ٣٠٪ and 30%
are one figure. That is the studio's own call, as §"Is it verified" says. Both directions
for figures and links follows Weblate's `PlaceholderCheck`, which computes `missing` AND
`extra` over one pair (`placeholders.py:52-211`, read first-party); keep-as-is runs one way
because the mark itself is one-way. `findLinks` is the studio's only link matcher — core
had none, so there is no second implementation to drift from.

It never nags an untranslated section: a section a language has no words for produces
nothing, because "not written yet" is `translationCoverage`'s fact (LANG-009) and it is
already answered plainly in the Translations view.

**3. Both out.** `toMarkdown` now emits, under each section, each language that has words
for it: `### {language}`, the text, and the transcreation note as
`**Note on this language:** …`. `###` and not `##` because the studio's own markdown
reader splits sections on exactly two hashes (`backCatalogueImport.ts:91`), so a language
stays inside its section instead of becoming one. A document with no translated words is
byte-identical to before.

## The one thing this unit found and did not fix

**A Campaign cannot reach any of this yet, and that is bigger than M11.** The Campaign
project type declares no `deliverablesProfileId` (`packages/packs/src/projectTypes.ts`), so
it has no Deliverables view at all — the rail button is greyed with "This kind of project
has no deliverables to derive." ADR 0158 left it out on purpose and said why: the
designer's per-asset notes were the node it was waiting on, and "declaring the profile
before it exists would put a node in the tree with nothing behind it."

Everything above is gated on the document carrying a language, never on a project type, so
the pair check and the packet change are already true for a Message the moment it has one.
But a copywriter cannot WRITE that Arabic in a Campaign today, because the grid that writes
it lives behind a profile the type does not declare. Giving it one is not a line in this
unit: `DeliverablesProfile` requires shot columns, shorts columns, footage types and
caption norms, so a campaign profile means either copying the video's into it — which is
the assumption that type exists to break — or making those halves optional, a change to the
pack contract with its own design. It is named here, in NOW.md §3 and in the walkthrough,
and it is the copywriting road's own next unit rather than a footnote of this one.

The walkthrough is
[`reference/bilingual-pair-walkthrough-2026-09-05.md`](../reference/bilingual-pair-walkthrough-2026-09-05.md);
the repeatable form is `apps/studio/e2e/bilingualPair.spec.ts`, run in Chromium only.

## What this does NOT do, and why each is a decision

- **The bilingual deck page is not built.** Part 1 holds the Arabic-right/English-left
  convention back "until it is confirmed first-party, which it is not yet", and it still is
  not. The markdown carries both languages in document order and needs no such convention.
  The deck's own title page and per-asset notes are M12's.
- **The `.docx` and the print sheet do not carry the pair.** Both render through
  `manuscriptBlocks`, and `docxRoundTrip.test.ts` holds a contract that an import reads
  back exactly what the export wrote. Adding translated text there would make a round trip
  read the Arabic back as script body. Doing it properly is its own unit; recorded in
  OPEN-QUESTIONS §B13 item 4 rather than half-done here.
- **Nothing counts the pair against a cap.** "Each counted against the same cap in its own
  script" needs seam 6 (character-unit slots, grapheme counts), which the roadmap records
  as reserved and unwired. It is a different row's work.
- **"Original (the script)" still heads the grid's left column.** Under the seventh law
  that word is arguable, but the source-beside-target grid is the confirmed universal form
  (`research/transcripts-captions-and-translation.md`), and a rename needs
  broader-than-one-user evidence (D8). Named here so it is not mistaken for an oversight.
- **The plain-text export is unchanged.** Markdown can name a language unambiguously and
  `.txt` cannot; the packet's own file is the markdown one.

## The stated limit

The pair check is mechanical, and mechanical is all it claims. It cannot tell whether the
Arabic says what the brief asked for — no check in this studio can, and the trade's own
tooling reaches that ceiling too, which is why memoQ pairs its QA with a translation
memory the transcreation practice this studio serves says is the wrong instrument. A
writer who wants to know whether the two versions carry the same promise reads them.

**One line to overturn:** delete the `...pairs.filter(...)` line in `runChecks` and the
check is gone; delete the `pairs` entry in `markdownSectionBlock` and the packet is back to
one language.

## Addendum, 2026-09-05 — where the hand-off note sits, once ADR 0195 landed

This unit and ADR 0195 both write into `markdownSectionBlock`, and they met when this
branch merged `main`. ADR 0195's `sectionNote` is the note the writer wrote for the next
person; this unit's is the note about a language. Both print, and the order is a decision
rather than an accident of the merge: the hand-off note stays with the section's own copy,
directly under it, because that is what it annotates — and each language's note travels
inside that language's own block below, because that is what IT annotates. So one section
reads: the copy, its cues, the note for the next person, then `### Arabic` with the Arabic
and its own note. Guarded by `readAndRecord.test.ts`, "sits below the note the writer wrote
for the next person", which also holds the other half of ADR 0195's posture — a recipe that
does not declare the note prints the languages and no note.

## Addendum, 2026-09-05 — the pair check is UNIVERSAL, in M10's own seam

ADR 0191 landed while this branch was open and gave a Format the right to declare which
checks run over a document written in it (`Format.checkIds`), splitting the set in two:
DECLARABLE, for a check that belongs to some kinds of writing and not others, and
UNIVERSAL, for one whose real condition has nothing to do with the kind of writing. The
`translation` check is UNIVERSAL, and by that seam's own test rather than by exemption:
its condition is that the document carries another language with words in it, which it
reads for itself, and a figure that is in the English and in neither version of the Arabic
is exactly as much a difference in an advert as in a video script. It is therefore in
`UNIVERSAL_CHECKS` beside the two Arabic ones and asks `runs()` nothing. This is the same
answer this ADR gave before the seam existed — gated on the real condition, never on a
project type — now written in the vocabulary ADR 0191 created for it.
