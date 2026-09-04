# Arabic writing tools — the plan, the seams, and what shipped

- **Date:** 2026-09-03
- **Authority:** owner statement, 2026-09-03: "there's no special Arabic tools and it wasn't
  researched or grounded. One example: remove/hide tashkeel. I MEAN ALL ARABIC TOOLS, anything
  that helps someone write better in Arabic." Tashkīl is one instance of the class, not the scope.
- **Decision record:** [`decisions/0163-the-arabic-writing-tools.md`](../decisions/0163-the-arabic-writing-tools.md)
- **Corpus this rests on** (all four written in the same commit, per the research-first rule):
  [`research/arabic-writing-software.md`](../research/arabic-writing-software.md),
  [`research/arabic-script-standards-and-typography.md`](../research/arabic-script-standards-and-typography.md),
  [`research/arabic-editorial-style-and-language-technology.md`](../research/arabic-editorial-style-and-language-technology.md),
  [`research/arabic-read-aloud-and-handoff.md`](../research/arabic-read-aloud-and-handoff.md).
  Reused rather than re-bought: [`research/rtl-and-localization.md`](../research/rtl-and-localization.md),
  [`research/mobile-text-editing-and-rtl.md`](../research/mobile-text-editing-and-rtl.md),
  [`research/rtl-chrome-hardening-and-logical-css.md`](../research/rtl-chrome-hardening-and-logical-css.md),
  [`research/register-and-language-variety.md`](../research/register-and-language-variety.md),
  [`research/transliteration-and-romanization.md`](../research/transliteration-and-romanization.md),
  [`research/pronunciation-guides.md`](../research/pronunciation-guides.md),
  [`research/transcripts-captions-and-translation.md`](../research/transcripts-captions-and-translation.md),
  [`research/teleprompter-apps-and-view-controls.md`](../research/teleprompter-apps-and-view-controls.md),
  [`research/docx-export-typography-standards.md`](../research/docx-export-typography-standards.md).

This file is the durable spec CLAUDE.md's grounding rule asks for: per capability, the real
source, the exact shipped control it reuses with a `file:line`, the data change, and the guard
obligations. The corpus entries hold the evidence; this file holds the mapping and the plan; the
ADR holds the decisions. None of the three repeats the others.

---

## 1. What the pass was asked, and how it was run

The open question was what actually helps someone write better in Arabic, across every surface
the studio already has: drafting on the canvas, reading back, the teleprompter, hand-off, and
translation. Per the discovery-research rule (CLAUDE.md, owner directive 2026-08-23), no
candidate list was written into the research briefs. Four discovery strands went wide and
independently — the software people write Arabic in, the script's own standards and typographic
craft, the editorial and language-technology side, and what happens to Arabic once it is read
aloud or handed off — plus one repo strand that mapped every Arabic-touching seam already in
the code. The four discovery strands became the four corpus entries above. The repo strand
became section 3 of this file.

## 2. The two gaps the shipped studio actually had

Both were verified by reading the code, not inferred.

**The writing checks are structurally blind to Arabic.** `packages/core/src/checks.ts:198`
normalises text with a fold that turns every character outside `[a-z0-9]` into a space. Five of
the eight checks — Filler, Echo, Cliché, Filter word, Weak opening — read English word lists over
that fold, so on an Arabic manuscript they return nothing and the panel says nothing about why.
The blindness is not a bug in any one check; it is what those checks are. What was missing was
the honest statement of it, and a check that does read Arabic.

**Arabic-Indic figures were invisible to the Numbers check.** `NUMBER_SRC` was built on `\d`,
which in JavaScript matches ASCII `0-9` only. A script written with ٠–٩ or ۰–۹ had no numbers as
far as the studio was concerned, so the Numbers check could not see a figure that a writer had
typed in the numeral family their audience reads.

Beyond those two, the search fold, the numeral map, the bidi isolation helpers, the
predominantly-Arabic threshold and the per-language deliverable options were all already correct
and already Arabic-aware. The gap was never "the studio ignores Arabic"; it was that everything
Arabic-aware sat below the surface and nothing on the surface was an Arabic writer's tool.

## 3. The dividing line this plan turns on

The single most useful finding of the research is that Arabic writing tools split cleanly in two,
and the split decides what a local-first studio can honestly ship.

**Character-level facts are deterministic.** Whether a run of tatweel is present, whether a
string carries Arabic Presentation Forms-B codepoints, whether a Latin comma sits in Arabic text,
whether two numeral families are mixed in one paragraph, whether a mark is a combining Arabic
diacritic — each of these is a property of the codepoints. Four independent normalisation
implementations and the published style authorities agree on them, and no dictionary is needed to
decide one. These are buildable now, exactly, with no model and no guess.

**Word-level judgements are lexical.** Whether a particular هـ should be a ة, whether a final ى
should be a ي, which hamza seat a given word takes, where a line may break between a function
word and the word it governs — each of these needs to know the word, which means a lexicon. The
studio already refuses to cross this line once, on purpose: `packages/core/src/captions.ts:33-40`
records that Arabic caption line breaking is unimplemented precisely because there is no
per-language function-word list, and `packages/core/src/sentences.ts:26-32` records the same for
Arabic abbreviations. Guessing at these produces a tool that is wrong on real text, which is
worse than a tool that is absent, and it would be a score by another name (ADR 0004).

Everything below is sorted by that line. What is built is on the deterministic side. What is
deferred is on the lexical side, and each deferred row names the resource that would have to be
sourced before it can be built.

## 4. The seam map — every Arabic capability class against the code it plugs into

Verified by reading each file at HEAD. Line numbers are as of `990970d`.

| capability class | the seam it extends | kind of change |
|---|---|---|
| script detection, "is this text Arabic?" | `packages/core/src/searchNormalization.ts:169` `arabicScriptShare`, `:129` `arabicLetterCounts`, `:53` `ARABIC_SCRIPT` | reuse as is. Never add a second detector; `checks.ts` and `document.ts` both import this one |
| the "predominantly Arabic" threshold | `packages/core/src/document.ts:2453` `PREDOMINANTLY_ARABIC_SHARE = 0.5`, `:2467` `documentIsPredominantlyArabic` | reuse; the constant is the one named threshold |
| declared-language Arabic, a translation tagged `ar` | `packages/core/src/translations.ts:109` `isArabicCode`, `:92` `ARABIC_CODES` | reuse, choosing deliberately between declared and detected |
| a new Findings check | `checks.ts:30` `CheckId` union, a `find*(sectionId, sectionTitle, text)` function, one spread in `runChecks` `:819`, one label in `FindingsPanel.tsx:61` `CHECK_LABELS` | new check |
| gating a check on "this text is Arabic" | `checks.ts:317` `findBidiHazards`, per paragraph `arabicScriptShare(para) > PREDOMINANTLY_ARABIC_SHARE`, `PARAGRAPH_SPLIT` `:297` | copy the shipped self-gating shape |
| a per-range Arabic annotation, such as a stored tashkīl overlay | shaped like `DoNotTranslate` `documentDeliverables.ts:321`, stored on `StudioDocument` or `Deliverables`, with a `reanchor*` line in the one funnel `document.ts:1328-1345` | new core module plus the funnel line, plus Cut slice and restore, `.ktb` remint, integrity |
| a point-shaped annotation between letters | `packages/core/src/breathMarks.ts:28` `BreathMark`, `:36` `isValidBreathPosition`, `:78` `remapBreathMarks`, funnel line `document.ts:1345` | new core module on the plain-offset mechanism |
| drawing it inline on the canvas | not a new marks-ladder rung (`canvas/sectionTools.ts:150` and `:191` both record that the ladder is full, ADR 0091). A widget: `canvas/sectionTools.ts:158` `buildPronunciationMarker` is the template, mounted as a `Decoration.widget` in `chrome.ts` | new widget builder, a widget decoration, a CSS block |
| an Arabic-only option list shown only when Arabic | `packages/packs/src/deliverableSpecs.ts:102` `RegisterOption`, `:112` `NumeralSystemOption`, declared on `DeliverablesProfile` `:209`/`:214` | new pack field. This is the shipped precedent for data-per-project-type |
| a display transform over the text | `packages/core/src/numerals.ts:53` `toNumerals` — pure, display only, never touches `Section.body`; the contract is its head comment `:24-28` | new pure transform in the same shape |
| a display transform in the teleprompter | render-only in `Runs` (`TeleprompterLens.tsx:175-192`), or a new optional field on `AutocueLine` (`export.ts:180-198`) | new renderer, or a new core field plus renderer |
| a new teleprompter reading option | `teleprompterView.ts` named-step tables plus `*_OPTIONS`, component state in `TeleprompterLens.tsx`, the gear menu | new named-step table plus a `ChipRadioGroup` |
| an honest, cited, Arabic-aware value that is never a silent default | `packages/core/src/pace.ts:104` `ARABIC_SPEAKING_BAND`, `:105` `ARABIC_SPEAKING_SOURCE`, applied at `document.ts:2234` `speakingClockBasis` | copy the shape: state the band, label it an estimate, cite it, let the writer type their own |
| a new craft method such as ʿarūḍ | `packages/core/src/craft.ts:49` `CraftTemplateId`, `:59` `CRAFT_TEMPLATES` — its own comment at `:54` already invites the ʿarūḍ meter pack — plus a `MethodPanel` branch in `CraftTab.tsx` | new craft entry |
| making a craft method available per project type | **no seam exists.** `craft.ts` imports no pack; the nearest hooks are `Format.methodTags` (`types.ts:149`, declared and read by nothing) and the `<thing>ProfileId` pattern on `ProjectType` | new pack field. The one place CLAUDE.md's data-per-type rule has nothing to hang on |
| caption line breaking for Arabic | `packages/core/src/captions.ts:152` `captionsFromSections`; the gap is named at `:33-40`, the counting choice at `:42-44`; norms are pack data at `deliverableSpecs.ts:122` | new core logic plus a sourced norm set |
| sentence and clause boundaries for Arabic | `packages/core/src/sentences.ts:36` `TERMINATORS`, which already carries ؟ and ۔; the gap is the abbreviation list at `:26-32` | new core logic plus a sourced list |
| word counting for Arabic | `packages/core/src/runtime.ts:58-62` `computeWordCount`, a whitespace split | high blast radius: every clock, budget and estimate moves with it |
| bidi isolation in a new export | `packages/core/src/bidiIsolate.ts:44` `isolateAuto`, `:53` `isolateLtr`; DOM twin `packages/ui/src/bidi.tsx` | reuse; never inline the control characters |
| direction in a new export | `export.ts:653` `manuscriptBlocks` per-block `rtl`, `deliverableExports.ts:303`/`:950` `<html lang dir>` | reuse the per-block `dir` decision where direction is known |

Guard obligations any of these incur: a new writer-facing surface file needs a census row and a
`Precedent:` head line citing a corpus entry that exists (`precedents.test.ts:51`); a new
writer-facing noun needs a collision check against `vocabulary.test.ts:98`; any interactive
control must come from the thirteen rows of `patterns.test.ts`; a Feature Register row may move
disposition but never change identity (`tools/check-studio-feature-register.mjs:105` pins 100
rows and a sha256 digest).

## 5. What shipped in this unit

Five things, each on the deterministic side of section 3's line.

### 5.1 Find and Replace stops being defeated by Arabic orthography

**Surface:** the Find bar, and every caller of the studio's one matcher.
**Seam:** `packages/core/src/searchNormalization.ts:198-200`, three lines inside the existing
`normalizeGrapheme` fold; `ARABIC_SCRIPT` at `:47` became an export so the new module could reuse
the one detector.
**What it does:** the fold now drops bidi control characters, Arabic combining marks, and tatweel
(U+0640) before comparing. Searching for مدرسة finds مـدرسـة; searching for كتاب finds كِتَاب.
**Grounding:** tatweel carries no lexical content; it is a justification and decoration
character, and Microsoft's own definition calls it "character elongation used in Arabic script
to increase the [length]" of a line. Word's Find can search strings with or without kashidas and
with or without diacritics, offered as search options
([`research/arabic-writing-software.md`](../research/arabic-writing-software.md), Find and
Replace). This studio folds both by default rather than making them options, because the studio
has one matcher and a writer looking for a word means the word. Word also offers Alef Hamza
matching as a search option, and this studio deliberately does not.
**Deliberately not folded:** ى against ي, and ة against ه. Those are different letters that
change meaning, and folding them is the destructive normalisation the standards entry warns
about. The head comment at `:62` says so in the file.
**Test:** `packages/core/src/searchNormalization.test.ts`, one case per fold.

### 5.2 The Numbers check can see Arabic-Indic figures

**Surface:** the Findings panel, Numbers check.
**Seam:** `packages/core/src/checks.ts:176-183` — `DIGIT`, `GROUPING`, `DECIMAL_POINT` and the
rebuilt `NUMBER_SRC`; `foldDigitsToWestern` from `packages/core/src/numerals.ts:98` is applied
inside `numberUnit`, `numberKey` and `isRoundFigure` so ٥٠٪ and 50% are the same figure to the
check that compares them.
**What it does:** ٠–٩ and ۰–۹ are digits; the Arabic thousands separator U+066C, the Arabic
decimal separator U+066B and the Arabic percent sign U+066A are recognised alongside their Latin
counterparts.
**Grounding:** the CLDR numbering systems `latn`, `arab` and `arabext`, and ALReq's own
terminology ruling on what each family is called. Recorded in the standards entry.
**Test:** four cases in `packages/core/src/checks.test.ts`.

### 5.3 A new Arabic check, over six classes of Arabic text hygiene

**Surface:** the Findings panel, a new category labelled Arabic.
**Seam:** `CheckId` gains `'arabic'` at `checks.ts:39`; `findArabicHygiene` at `:447`;
`findPackagingArabicHygiene` at `:534`; one spread in `runChecks` at `:833`; the label row in
`FindingsPanel.tsx` `CHECK_LABELS`. The character facts live in a new module,
`packages/core/src/arabicText.ts`, which imports the one detector rather than adding a second.
**Gating:** per paragraph, on `arabicScriptShare(para) > PREDOMINANTLY_ARABIC_SHARE`, copying
`findBidiHazards` exactly. It is gated on the real condition, having Arabic content, not on a
project type — which is what CLAUDE.md's data-per-type rule asks for when a capability is
genuinely universal.
The Latin-punctuation class has direct support in the standards entry, which states that a check
reading "an ASCII `,`, `;` or `?` inside Arabic prose is probably wrong" is well founded.

**The six classes, and why each is decidable without a dictionary:**

| class | what it finds | why it is a fact, not a judgement |
|---|---|---|
| presentation forms | runs of U+FE70–U+FEFC | those codepoints are compatibility shapes for legacy systems; a shaping engine produces the shapes from the base letters, and text carrying them is text that will break search, spell-check and line breaking |
| tatweel | runs of U+0640 in the body | tatweel carries no lexical content; it is a justification and decoration character that a writer usually pasted in without meaning to |
| Latin punctuation in Arabic text | `,` `;` `?` inside a predominantly Arabic paragraph, naming the Arabic counterpart ، ؛ ؟ | the Arabic marks are separate codepoints with mirrored shapes; the substitution is one to one and the style authorities agree |
| a space before a closing mark | whitespace directly before ، ؛ ؟ ! , ; ? | the mark attaches to the word it follows. Netflix's Arabic Timed Text Style Guide states it as a rule: no space before commas, interrogation marks or exclamation marks |
| a detached واو | a standalone و followed by space at a word boundary | the conjunction is written joined to the word it introduces, which is a spelling rule, not a preference |
| two numeral families in one paragraph | Western beside Arabic-Indic beside Extended Arabic-Indic, naming both families found | mixing families within one text is a consistency fault every style authority names |

**Posture:** each finding says what and where, in the panel's existing shape. No score, no colour
verdict, no total (ADR 0004). Nothing is auto-corrected; the writer decides.
**Also wired into Packaging:** `findPackagingArabicHygiene` runs the same six classes over the
packaging fields, beside the bidi hazards already checked there. One field list now serves both
checks (`packagingTextFields`).
**Tests:** `packages/core/src/arabicText.test.ts`, sixteen cases on real Arabic strings; ten more
in `checks.test.ts` for the check itself and its packaging twin.

### 5.4 The teleprompter can hide the diacritics

**Surface:** the Teleprompter lens, settings gear, a new Diacritics row.
**Seam:** the named-step table `DIACRITICS` at `teleprompterView.ts:156` with its
`DIACRITICS_OPTIONS` at `:168`, exactly the shape ADR 0083 and ADR 0084 set for every other view
option; the `ChipRadioGroup` in `TeleprompterLens.tsx`; the strip applied at the leaf of `Runs`,
after `breathLineSegments` has already cut the line, so no anchor moves.
**What it does:** Show or Hide, session only, display only. `stripArabicDiacritics`
(`arabicText.ts:254`) normalises to NFC and drops Arabic combining marks. The stored text is
never touched, which is ADR 0008's law.
**The appearance gate:** the row appears only when the script on the prompter actually carries
diacritics, decided by `blocksCarryDiacritics` (`TeleprompterLens.tsx:177`). A writer working in
English never sees a control that would do nothing.
**Grounding:** the same switch is shipped by three unrelated products, so it is a transcribed
form rather than an invented one: Word's `ShowDiacritics`, Mishkal's "Strip Tashkeel", and
Tanzil's published "Simple Clean" text "without any diacritics or symbols", each so the same
words can do a different job
([`research/arabic-writing-software.md`](../research/arabic-writing-software.md)). Netflix's
Arabic Timed Text Style Guide takes the same position from the other side: diacritics are
"required if their absence changes the meaning of the word", disambiguation only, never full
vocalisation
([`research/arabic-read-aloud-and-handoff.md`](../research/arabic-read-aloud-and-handoff.md)).
**The hedge, carried:** that same pass could not verify whether a broadcast Arabic prompter shows
diacritics or strips them. It searched in Arabic and in English and found no published answer from
any vendor or broadcaster, which is unsurprising given that Autocue's own documentation says its
software "does not support Complex Languages". So the control's form comes from the general
show-and-hide precedent, not from a prompter precedent, and there is no prompter precedent to be
had.
**Test:** `apps/studio/src/pages/editor/teleprompterDiacritics.test.ts`, seven cases, including
that إ survives the strip because it is a precomposed letter and not a mark.

### 5.5 The Findings panel says what it cannot read

**Surface:** the Findings panel, one line above the list, shown only on a predominantly Arabic
manuscript.
**Seam:** `FindingsPanel.tsx` `ENGLISH_ONLY_CHECKS` and `ENGLISH_ONLY_NOTE`, a new
`arabicManuscript` prop threaded from `EditorPage.tsx` through `Shelf.tsx`, computed with the
shipped `documentIsPredominantlyArabic`.
**What it says:** that Filler, Echo, Cliché, Filter word and Weak opening read English word
lists and so find nothing here, and that Numbers, Coverage, Bidi and Arabic read both.
**Why a line and not a silence:** an empty panel on an Arabic manuscript reads as "your writing
is clean", which is false. The honest-absence convention is
[`research/empty-states-and-honest-absence.md`](../research/empty-states-and-honest-absence.md),
now cited in the file's `Precedent:` head line.
**Test:** `apps/studio/src/pages/editor/FindingsPanel.arabic.test.tsx`, three cases.

### 5.6 The Arabic speaking figures now name a measurement

Not a tool, a correction found while grounding the prompter. `packages/core/src/pace.ts:104`
carried "about 110–130 words a minute" with a second-hand source, and the 141.8 figure it leaned
on turned out to be a male Nepali reading rate. The band is now stated from the measurements that
exist, each named with its study, and the file states the difference between a speaking rate,
which counts pauses, and an articulation rate, which does not. The shape is unchanged: a stated
band, labelled an estimate, cited, with the writer free to type their own.

## 6. What this pass refuses to build, and why

Each of these looked plausible and was dropped on evidence. They are recorded so the next session
does not re-buy the same conclusion.

**Colouring the diacritics separately from the letters.** The obvious next step after Show and
Hide is a third step that dims or tints the marks. It cannot be done safely in a browser today.
Wrapping a diacritic in its own element breaks the cursive join at that point in WebKit, which is
the W3C Arabic Script Gap Analysis's gap #222, still open; and translucent highlights show dark
patches where glyphs overlap at joins in Gecko and Blink, gap #221. The result would be visibly
broken Arabic on a surface a presenter reads live. The reason is written into
`teleprompterView.ts` beside the two steps that did ship, so the question is not reopened blind.

**Kashida justification.** Arabic's own justification mechanisms are not word spacing, and desktop
software does ship them: Word offers three kashida levels, InDesign five plus four undocumented.
Two things rule it out here. The University of Reading's TypoArabic assessment grades every one of
those shipped implementations as breaking the text, because they "break the text when glyphs join
anywhere else but along the flat baseline", severing the diagonal and stacked joins Arabic
actually uses; Photoshop's kashida options produce no change at all. And a browser cannot attempt
it regardless: gap #225 records that CSS gives inter-word spacing and nothing else, so all six of
ALReq's mechanisms are unavailable to a web app, and ALReq §7.2.7 says stretching word spaces
alone produces "undesirable results" — white rivers, in Smitshuijzen's word. The honest position
for this studio is not to justify Arabic at all, and to use `text-align: start`.

**Turning off Italic for Arabic.** Gap #218 records that some Arabic typographic schools slant
text to the LEFT and that CSS has no control for slant direction, so a plain `font-style: italic`
on Arabic may be sloping the wrong way, on top of synthetically obliquing a cursive script. That
argues for removing the control on Arabic text. Against it, the W3C Arabic Script Resources hub's
§6.3 Emphasis & highlighting and §4.4 slopes, weights and italics carry no substantive text, so
the pass could not verify from a W3C source how emphasis is conventionally shown in Arabic, or
what should stand in italic's place. Removing a control a writer has today, with nothing to put
in its place, is worse than leaving it. This goes to the owner as a question (section 8).

**Automatic diacritization.** Adding tashkīl to unvocalised text is a real, shipped capability in
Arabic language technology, and it is a model, not a rule. It needs either a bundled model or a
network call, and the studio's law is that the work stays on the writer's machine. It is a
roadmap row with its cost stated, not a build.

**Folding ى to ي, ة to ه, or normalising hamza seats in search.** Some Arabic search stacks do
fold these. They are different letters that change meaning, and a Find that silently equates them
would report matches a writer did not ask for. Left unfolded, deliberately, with the reason in
the file.

## 7. Specified but unbuilt — the roadmap rows, in order

Each row names what would have to be sourced before it can be built. The order is by what a
writer feels first.

1. **Arabic caption norms as pack data.** `captions.ts:33-40` names the gap in the file, and the
   norm set is now sourced: Netflix's Arabic Timed Text Style Guide is a published, partner-facing,
   first-party spec, fetched and transcribed in
   [`research/arabic-read-aloud-and-handoff.md`](../research/arabic-read-aloud-and-handoff.md).
   Lands as `deliverableSpecs.ts` `CaptionNorms` data plus the breaking logic. Buildable now, and
   blocked on nothing.
2. **Arabic word lists for the five English-only checks.** The note shipped in 5.5 states the
   absence honestly; the fix is a per-language word list behind each check, declared as data the
   way the register and numeral options already are. Needs a sourced Arabic filler and cliché
   list, which the editorial entry says exists in style authorities but not as a machine-readable
   corpus. Largest single win for an Arabic writer, and the largest sourcing cost.
3. **The Arabic sentence abbreviation list.** `sentences.ts:26-32` names the gap. Smaller than
   row 2 and the same shape.
4. **ʿarūḍ as a craft method.** `craft.ts:54` already invites it by name. The meters are a fixed,
   published, deterministic system, so this is buildable without a lexicon. It also forces the
   missing seam in the table above: craft has no per-project-type gate, and this is the row that
   should add one rather than shipping ʿarūḍ to every project.
5. **A reading face and size for the prompter, per language.** The lens already carries one
   tracked font follow-up, the accessibility reading face at `TeleprompterLens.tsx:108`; the
   Arabic one is separate and is not yet tracked anywhere. The standards entry's finding on
   Arabic optical size makes it a real need rather than a preference, and the named-step table
   shape is already there.
6. **Lexical orthography help: hamza seats, final ى against ي, ة against ه.** Blocked on a
   lexicon. Recorded here so it is never attempted by pattern-matching.
7. **Automatic diacritization.** Blocked on the local-first law until a bundled model is
   acceptable to the owner.
8. **Arabic UI chrome.** `FR-U216`, an owner decision, unchanged by this pass.

## 8. Owner questions this pass raises

- **Italic on Arabic text.** Section 6 states the evidence on both sides. The question is whether
  the studio should remove Italic on predominantly Arabic text, replace it with something, or
  leave it as it is. Left as it is until the owner rules.

## 9. Honest limits

- The five deferred rows in section 7 are specified, not built. An Arabic writer still gets
  nothing from Filler, Echo, Cliché, Filter word or Weak opening; the panel now says so instead
  of implying the writing is clean.
- The six hygiene classes are the deterministic subset. They will not catch a misspelling, a
  wrong hamza seat, or a grammatical fault, and the check's label does not claim they will.
- The diacritics control is session only and display only, like every other prompter view option.
  It does not persist, by ADR 0083's design, and it does not change the `.txt` prompter export.
  No published source says what a broadcast Arabic prompter does with diacritics, so the control's
  form is transcribed from Word, Mishkal and Tanzil rather than from a prompter.
- No Feature Register disposition moved. `FR-U248` describes an overlay that *adds* tashkīl to
  text that lacks it; what shipped hides marks the writer already typed, which is a different
  capability. Its evidence text is extended, its disposition is not.
