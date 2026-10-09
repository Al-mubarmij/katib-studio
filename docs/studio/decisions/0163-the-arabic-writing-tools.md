# ADR 0163 — The Arabic writing tools: what the script decides, the studio builds; what a word decides, it does not

- **Status:** Accepted. One premise here is superseded. **ADR 0173** (2026-09-04) checked this
  ADR's claim that no publishable Arabic lexicon exists, found it false, and built the
  word-level layer for the two spelling questions a licensed word list can answer. The
  determinism line stands for the two it cannot. The refusal is separately narrowed by
  ADR 0174 (2026-09-04); see the addendum at the foot of this file. **ADR 0251** (2026-10-09)
  narrows §1's refusal of an Arabic abbreviation list: two editing guides prescribe six forms.
  _(Supersession written back 2026-09-11, ADR 0221 rule 2.)_
- **Date:** 2026-09-03
- **Authority:** owner statement, 2026-09-03: "there's no special Arabic tools and it wasn't
  researched or grounded. One example: remove/hide tashkeel. I MEAN ALL ARABIC TOOLS, anything
  that helps someone write better in Arabic." Read as the owner asked it to be read: tashkīl is
  one instance of the class, not the scope. Decisions from discovery research and from reading
  the code at HEAD, open to owner override.
- **Grounding:** [`reference/arabic-writing-tools-plan-2026-09-03.md`](../reference/arabic-writing-tools-plan-2026-09-03.md)
  — the durable spec CLAUDE.md's grounding rule asks for, holding the seam map with a `file:line`
  per capability class, the per-tool build record, and the roadmap rows. This ADR records the
  decisions and does not repeat the seams.
- **Corpus (four entries, written in this commit):**
  [`research/arabic-writing-software.md`](../research/arabic-writing-software.md),
  [`research/arabic-script-standards-and-typography.md`](../research/arabic-script-standards-and-typography.md),
  [`research/arabic-editorial-style-and-language-technology.md`](../research/arabic-editorial-style-and-language-technology.md),
  [`research/arabic-read-aloud-and-handoff.md`](../research/arabic-read-aloud-and-handoff.md).
  A fifth landed 2026-09-04, after this ADR's claim that no publishable Arabic lexicon exists was
  checked and refuted:
  [`research/arabic-lexical-resources-and-licences.md`](../research/arabic-lexical-resources-and-licences.md).

## Context

The studio has been bilingual since the Charter, and its Arabic machinery was real but entirely
below the surface: one script detector, a numeral display map, bidi isolation helpers, a
predominantly-Arabic threshold, per-language deliverable options, a bidi hazards check. Nothing
on the surface was a tool an Arabic writer would recognise as theirs.

Two gaps were verified by reading the code rather than inferred. `packages/core/src/checks.ts:198`
normalises with a fold that turns every character outside `[a-z0-9]` into a space, so five of the
eight writing checks are structurally incapable of reading Arabic and say nothing about it. And
`NUMBER_SRC` was built on `\d`, which matches ASCII digits only, so a figure typed as ٥٠ was
invisible to the Numbers check.

The research had to answer a harder question than "fix those two": what actually helps someone
write better in Arabic. Four discovery strands went wide, with no candidate list written into
their briefs, across the software people write Arabic in, the script's own standards and
typographic craft, Arabic editorial practice and language technology, and what happens to Arabic
once it is read aloud or handed off.

## Decision

**1. The dividing line is determinism, and it decides what ships.** Character-level facts are
properties of the codepoints: a tatweel run, a presentation-form codepoint, a Latin comma inside
Arabic text, two numeral families in one paragraph, a combining Arabic mark. Independent
normalisation implementations and the published style authorities agree on all of them, and none
needs a dictionary. Word-level judgements are lexical: which hamza seat a word takes, whether a
final ى should be ي, whether a هـ should be ة, where a caption line may break between a function
word and what it governs. Those need a lexicon, and the studio already refuses to cross that line
on purpose in `captions.ts`, for part-of-speech line breaking, because no published source gives
the word list for Arabic. (Sentence abbreviations were refused here on the same ground until
ADR 0251 found six forms that two Arabic editing guides prescribe, and built the list from them.)
This ADR adopts that refusal as the general rule. **The studio builds what the script decides. It does not guess
at what a word decides.** A pattern-matched orthography corrector would be wrong on real text,
and being confidently wrong about a writer's own language is worse than being absent.

**2. Arabic hygiene is one new check, gated on having Arabic content, not on a project type.**
Six classes, each deterministic, each stated as what and where with no score and no verdict
(ADR 0004). It gates itself per paragraph on `arabicScriptShare(para) > PREDOMINANTLY_ARABIC_SHARE`,
copying `findBidiHazards`. CLAUDE.md's data-per-project-type rule asks that a capability belonging
to some project types be declared in pack data; it also asks that a genuinely universal capability
say so and gate on the real condition. Arabic hygiene over Arabic text is the second case, and
this ADR states it explicitly so a later session does not "fix" it into a pack field.

**3. The matcher folds tatweel, harakat and bidi controls, and folds nothing that changes
meaning.** Searching for a word finds it whether or not the writer typed it vocalised or
elongated. ى against ي, and ة against ه, stay unfolded: they are different letters. The reason is
written in `searchNormalization.ts` beside the fold, because the earlier grouping was unexamined
rather than decided.

**4. Reading aids are display transforms and never touch stored text.** The prompter's Diacritics
control is Show or Hide, session only, applied at the leaf of the renderer after the line has
already been cut, so no anchor moves. This is ADR 0008's law and ADR 0083's shape, and it is the
posture every future Arabic reading aid takes.

**5. A control that would do nothing does not appear.** The Diacritics row shows only when the
script on the prompter actually carries diacritics. The alternative, a permanently visible control
that is inert for most writers, is the surface noise the owner's test passes keep finding.

**6. When the studio cannot read a writer's language, it says so.** An empty Findings panel on an
Arabic manuscript reads as "your writing is clean", which is false. The panel now names the five
checks that read English word lists and the four that read both. Stating a limit is cheaper than
implying a capability, and it is the honest-absence convention the corpus already holds.

**7. Three plausible features are refused on evidence, and the reasons are written into the code
so they are not re-bought.** Colouring the diacritics separately from the letters is unsafe in a
browser: putting a mark in its own element breaks the cursive join in WebKit (W3C Arabic Script
Gap Analysis #222, open) and translucent highlights show dark patches at joins in Gecko and Blink
(#221). Kashida justification is real and shipped on the desktop, in Word's three levels and
InDesign's five, and the University of Reading's assessment grades every shipped implementation as
breaking Arabic's non-baseline joins; a browser cannot attempt it at all, because CSS gives
inter-word spacing and nothing else (#225). The studio therefore does not justify Arabic. Automatic diacritization is a model, not a
rule, and the work stays on the writer's machine.

**8. Italic on Arabic text renders UPRIGHT. Decided 2026-09-04, on evidence, not left open.**
This decision replaces the one first written here, which sent the question to the owner as
OPEN-QUESTIONS §A22 on the ground that W3C says nothing about what should stand in italic's
place. A second pass, briefed to settle it, found that the premise was too narrow: the question
is not "what replaces italic in Arabic" but "is what the studio renders today defensible", and it
is not.

**What the studio was rendering.** Neither Arabic family it ships declares an italic face, so the
browser SYNTHESISES one by shearing upright glyphs. CSS Fonts Module Level 4 says of synthesis:
*"The angle and direction of slant is unspecified"*, and *"it is always better to use an actual
oblique font rather than rely on a synthetic version"*. CSS's sign convention makes that shear
clockwise — a RIGHT lean — while every real Arabic slanted design leans LEFT: Adobe Arabic
Italic, 29LT Baseet Slanted, the Persian *Iranic* tradition, and Ishida's own specimen. So the
shipped behaviour was a slant of unspecified angle in the direction Arabic designers do not use.

**What the authorities say.** Saudi Aramco's دليل التحرير العربي: *"Do not use italics for
emphasis in Arabic; use quotation marks."* Unbabel's Arabic guidelines name bold. Typographica's
review of 29LT Baseet Slanted: 29LT declined to call their own slanted face an italic because
*"the stylistic concept of italics does not exist in Arabic"*, and slanting Arabic to match
italicised Latin is *"usually frowned upon by Arabic language experts"*. Richard Ishida's Arabic
orthography notes v32 — the document W3C's own hub points at for its two empty sections — names
exactly one Arabic emphasis mechanism, in one sentence: *"Emphasis can sometimes be expressed by
stretching the baseline of one or more words."* It never mentions italic or bold. The sources
disagree about the substitute (quotation marks, bold, baseline stretching) and agree about the
slant.

**The precedent.** BBC `simorgh` at HEAD `35da657`, cloned and read 2026-09-04: `reithQalam.ts`
declares only `regular` and `bold` where the Latin `reith.ts` declares italics;
`getSansRegularItalic` falls back to `regular`, writing `font-style: normal` onto the element and
defeating synthesis; the `<i>` element survives; and a committed snapshot for
`describe('with italic attributes in Farsi')` records `<i>` rendering upright. Five Arabic-script
services import it. This is a shipping, inspectable precedent for "keep the element, drop the
slant".

**What ships.** `packages/ui/src/fonts-arabic-upright.css` declares an ITALIC face for each
Arabic family whose source is that family's own UPRIGHT file, scoped by `unicode-range` to the
Arabic blocks. A browser asked for italic then matches a real face and does not synthesise — and
it decides PER CODEPOINT. **This is what ADR 0035 §3 said could not be done.** That ADR rested on
two premises the evidence breaks: "nobody solves this" (the BBC does) and "a mixed line would
have to guess twice" (a `unicode-range`-scoped face guesses nothing at all). Verified in
Chromium: with the face declared, italic Arabic is pixel-identical to upright Arabic; without it,
it is not; and on a mixed line, the Latin word still slants while the Arabic word stands upright.

**Nothing else changes.** The control stays, ⌘I stays, the button still reads pressed, the mark is
still stored, still serialises to `<em>`, still writes `w:i`/`w:iCs` to the .docx, and still
carries the ARIA emphasis role, which does not depend on the slope. Disabling the control on
Arabic was rejected: no product does it — Word ships Arabic-specific controls for kashida levels,
digit substitution and coloured diacritics and still leaves Italic alone — so disabling would be
invented behaviour where de-slanting is transcribed. Mapping Italic onto bold, the plurality
substitute, was rejected too: the writer would see bold with the Bold button unpressed, which
breaks one word, one thing (ADR 0039).

**The cost, stated rather than argued away.** A writer presses Italic on Arabic, watches the
button light up, and watches the words not move. The BBC never meets this because BBC readers do
not press the button. Three things blunt it and none removes it: the control reads pressed, the
mark shows itself in the .docx and the hand-off HTML, and this ADR says why. If a real writer
trips on it, the follow-up is a Findings line naming Italic-on-Arabic and what the authorities use
instead — not a return of the slant.

**One line to overturn:** delete the `@import './fonts-arabic-upright.css'` in
`packages/ui/src/base.css`. The single piece of evidence that would justify it is a named Arabic
typographic or editorial authority stating that a right-leaning slant is an accepted way to mark
emphasis in Arabic; none was found. **OPEN-QUESTIONS §A22 is withdrawn** — it was never added to
the file, and it is answered here instead.

**9. Everything the research settled but this unit did not build is a specified roadmap row, each
naming the resource it is blocked on.** They are listed in order in the grounding file. A row that
needs a lexicon says so; a row that needs a published norm set names the norm set.

## Consequences

- A new `packages/core/src/arabicText.ts` holds the character facts and imports the one script
  detector. There is still exactly one detector in the studio.
- The Findings panel has a ninth category, Arabic, and the same six classes run over the Packaging
  fields beside the bidi hazards already checked there.
- Find and Replace behaves differently on Arabic than it did: more matches, all of them real. A
  writer who relied on tatweel or harakat distinguishing two strings in search no longer can. That
  is the intended behaviour and matches Word.
- The Numbers check now reports figures it previously could not see, so an Arabic manuscript that
  showed no number findings may now show some. Nothing was wrong before; the check was blind.
- `pace.ts` states an Arabic speaking band from measurements that exist, each named with its
  study, and distinguishes a speaking rate from an articulation rate. The previous band was
  second-hand and one of its two figures was a Nepali male reading rate.
- No Feature Register disposition moved. `FR-U248` describes an overlay that *adds* tashkīl to
  text that lacks it; hiding marks a writer already typed is a different capability. Its evidence
  text is extended and its disposition is not.
- The five English-only checks are still English-only. The panel says so; row 2 of the plan fixes
  it when an Arabic word list can be sourced.
- Craft still has no per-project-type gate. Row 4 of the plan is the row that should add one,
  because ʿarūḍ is the first craft method that plainly does not belong to every project.

## Honest limits

- The six hygiene classes will not catch a misspelling, a wrong hamza seat, or a grammatical
  fault, and the check's label does not claim they will.
- The Diacritics control is display only and session only. It does not persist and it does not
  change the prompter's `.txt` export. No vendor or broadcaster publishes what an Arabic prompter
  does with diacritics, so its form is transcribed from Word's `ShowDiacritics`, Mishkal's "Strip
  Tashkeel" and Tanzil's "Simple Clean" text rather than from a prompter precedent.
- Nothing here was verified against a native Arabic writer using the studio. The character facts
  are verified against the standards; the usefulness of the six classes as a set is a judgement
  this ADR makes and the owner can overturn.

## Addendum, 2026-09-04 — the refusal is narrowed by ADR 0174

This ADR's `findArabicHygiene` header says *"Nothing here is ever corrected — the four tools
this list comes from normalise FOR MACHINES and destroy the distinction on purpose."* The owner
read the shipped result and asked why none of the Arabic work is a thing you can apply.

The sentence is right about SILENT correction and was over-read as covering a writer pressing a
button. Four of the six classes now have a command a writer runs on purpose, over their
selection or their script, undone by one ⌘Z — see [ADR 0174](0174-the-arabic-tools-a-writer-runs.md)
for the six, the rule for what may be one, and the three operations refused under it. The
detectors themselves are unchanged in kind: they still report and still correct nothing on their
own.

Two detectors changed in substance, because building the operations found them wrong. A Latin
comma with a digit on either side is a group separator inside a number, not a comma, and this
check was flagging `1,500` as bad Arabic punctuation. And a tatweel carrying a diacritic is the
teaching form `ـَ` this ADR's own text names as U+0640's legitimate use, so the operation that
removes tatweel leaves that one alone.
