# The standards and the craft of Arabic text itself — what a text tool can actually act on

**Provenance:** claude-opus-5 · subagent · 2026-09-03

**Index summary** (moved here verbatim from `INDEX.md` on 2026-09-05, the index's own one-line-per-entry rule, ADR 0154: the row had grown to a paragraph and the index has a byte budget it was about to fail; the shorter row now in the index points here): a DISCOVERY pass on what a text tool can act on: W3C ALReq enumerated; the six justification mechanisms and why kashida is not tatweel; shaping and joining, and why one letter is one codepoint; ALReq's numeral terminology ruling; the character inventories and Arabic punctuation codepoints; OpenType's Arabic features and the four a user could touch; where normalisation becomes destructive; the Arabic Script Gap Analysis with every gap number and per-engine status (#222 inline spans break cursive shaping and still fail in WebKit; #221 translucent highlights show dark patches at joins in Gecko and Blink; #220 text-stroke cuts joins apart; #225 CSS cannot do Arabic justification; #218 some schools slant italic LEFT and CSS has no control); UAX #14; quotation conventions; whether Arabic needs a larger size; fonts and fallback; and a closing table of every lever a text tool has, sorted by reach.
**Index summary (moved from `INDEX.md` 2026-09-04, ADR 0154's one-line-per-entry rule; text unchanged):** A 2026-09-04 addendum answers this entry's own open question on Arabic emphasis (Ishida: baseline stretching, one sentence), records that CSS Fonts 4 has grown `font-style: left`/`right` so gap #218 is no longer flatly ONGOING, and lays out the left-slant consensus with Hosny's forward-slanted counter-example kept. Checked 2026-09-03, addendum 2026-09-04

_The 2026-09-04 addendum below was written in the main session, same model._

**Date checked: 2026-09-03.** Discovery research (WebSearch/WebFetch, primary standards
fetched directly and dated as checked). This is a DISCOVERY pass reported whole: it
enumerates what correct, well-set Arabic requires and what levers a text tool has over
it, and it is not a proposal and not a mapping onto this studio's own code. That mapping
is written separately by the orchestrator. Per the discovery-research rule (CLAUDE.md,
Working rules, owner directive 2026-08-23), this file was not briefed with an expected
answer list; it reports the landscape including the parts nobody asked about, and it says
plainly what it could not confirm.

## The question

What does correct, well-set Arabic actually require, at the level of the standards and
the typographic craft, and which of those requirements can a text tool act on? The scope
is encoding, layout and typography: the script's own rules, the character inventories,
the shaping and joining model, justification, punctuation, normalisation, line breaking,
type anatomy and size, and what browsers get wrong today. Arabic language QUALITY
checking (readability, grammar, style, diacritization products) is deliberately out of
scope and covered elsewhere in the corpus.

## Method note

Corpus-first, per the research-first rule. Read before any web search, and cited rather
than re-bought:

- [`rtl-and-localization.md`](rtl-and-localization.md) (checked 2026-08-20, extended
  through 2026-08-27) supplied UAX #9's twelve `Bidi_Control` characters in full (ALM
  `U+061C`; LRM/RLM `U+200E`/`U+200F`; LRE/RLE/PDF/LRO/RLO `U+202A`–`U+202E`; the
  isolates LRI/RLI/FSI/PDI `U+2066`–`U+2069`), the two bidi hazard classes, FSI…PDI as
  the plain-text `<bdi>`, the three CLDR numbering systems (`latn` `U+0030`–`U+0039`,
  `arab` `U+0660`–`U+0669`, `arabext` `U+06F0`–`U+06F9`) and the finding that
  `font-feature-settings` cannot remap a digit family, keyboard-decided caret direction,
  UI mirroring following the display language, which glyphs mirror, `dir="rtl"` not
  reliably reversing table columns, and `calendar: 'gregory'` needing to be pinned.
- [`rtl-chrome-hardening-and-logical-css.md`](rtl-chrome-hardening-and-logical-css.md)
  (2026-08-26) supplied CSS logical properties plus the Stylelint
  `property-layout-mappings` rule, the absence of any RTL-specific axe-core rule, and the
  split of RTL correctness into a lint gate plus real-browser screenshots.
- [`docx-export-typography-standards.md`](docx-export-typography-standards.md)
  (2026-08-28) supplied `w:bidi` versus `w:rtl` as two distinct OOXML properties, Word's
  backwards-named Numerals setting, the conventional Word Arabic body faces (Sakkal
  Majalla, Traditional Arabic, Simplified Arabic/Yakout), and the moderate-confidence
  claim about Arabic reading smaller than Latin that this pass was asked to re-check.
- [`script-export-pdf-word.md`](script-export-pdf-word.md) (2026-08-27 second pass)
  supplied the `docx` package's `bidirectional` and `rightToLeft` API (its
  advice on alignment was wrong: ADR 0143 §4).
- [`font-license-compliance.md`](font-license-compliance.md) (2026-08-26) supplied the
  OFL 1.1 self-hosting obligations and the shipped families' licence texts.
- [`copywriting-studio-features.md`](copywriting-studio-features.md) (2026-09-03)
  supplied the Arabic CHECKING half (OSMAN, Qalam.ai, Mishkal/Harakat), which this pass
  therefore does not repeat.
- [`mobile-text-editing-and-rtl.md`](mobile-text-editing-and-rtl.md) supplied the mobile
  keyboard-accessory-bar convention; no Arabic-typography content was taken from it.

The gap this pass had to buy, and did: ALReq and the W3C Arabic gap analysis; the Unicode
Standard's Arabic chapter; UAX #14 line breaking; UAX #15 normalisation as it bears on
Arabic; OpenType Arabic shaping; justification and kashida; Arabic punctuation
conventions; the tashkeel codepoints and their behaviour; the orthographic normalisation
folds; font fallback; and the evidence for or against the Arabic type-size claim.

Every claim below carries its source, its document title, its revision date where the
document states one, and a full URL. Where a source is a practitioner opinion or a
community proposal rather than a standard, the entry says so in the same sentence.

## What ALReq is, and every requirement area it names

**Verdict: CONFIRMED — the W3C publishes a current, maintained layout-requirements
document for the Arabic script, and its section list is the honest enumeration of what a
text tool has any lever over at all.**

Source: **Arabic & Persian Layout Requirements (ALReq)**, W3C Group Draft Note published
**2 October 2025**, [https://www.w3.org/TR/alreq/](https://www.w3.org/TR/alreq/).
Editors' draft: [https://w3c.github.io/alreq/](https://w3c.github.io/alreq/). Repository:
[https://github.com/w3c/alreq](https://github.com/w3c/alreq). Fetched 2026-09-03.
Confidence: confirmed, primary source fetched directly.

Its abstract, verbatim: *"This document describes requirements for the layout and
presentation of text in languages that use the Arabic script when they are used by Web
standards and technologies, such as HTML, CSS, Mobile Web, Digital Publications, and
Unicode."* The title covers Arabic and Persian together, and the same repository carries
a sibling **Uighur Layout Requirements** at
[https://w3c.github.io/alreq/arab-ug/](https://w3c.github.io/alreq/arab-ug/).

The complete section list, transcribed from the document's own table of contents:

```
1. Contributors
2. Introduction
   2.1 About this document
   2.2 Gap analysis
   2.3 Other related resources
   2.4 Language scope
       2.4.1 Standard Arabic language
       2.4.2 Persian language
3. Text direction
   3.1 Writing mode
       3.1.1 Vertical text
             3.1.1.1 Arabic embedded in vertically orientated text
             3.1.1.2 Upright vertical Arabic text
   3.2 Bidirectional text
       3.2.1 The Unicode Bidirectional Algorithm
4. Glyph shaping & positioning
   4.1 Fonts & font styles
       4.1.1 The Islamic manuscript tradition
             4.1.1.1 Origins
             4.1.1.2 Writing Styles
   4.2 Context-based shaping & positioning
       4.2.1 Multi-level baselines
       4.2.2 Multi-context joining
       4.2.3 Words as groups of letters
       4.2.4 Vertical joining
       4.2.5 The so-called teeth letters
       4.2.6 Ligatures
       4.2.7 Diacritics
       4.2.8 Positioning diacritics relative to base characters
   4.3 Cursive text
       4.3.1 Joining Forms
       4.3.2 Joining Categories
       4.3.3 Joining Rules
       4.3.4 Joining Control
             4.3.4.1 Disjoining Enforcement
             4.3.4.2 Joining Enforcement
             4.3.4.3 Joining-Disjoining Enforcement
             4.3.4.4 Context-Based Joining
       4.3.5 Joining Segments
             4.3.5.1 Closed Joining Segments
             4.3.5.2 Open Joining Segments
       4.3.6 Non-Joining Characters
       4.3.7 Special requirements when dealing with cursive glyphs
             4.3.7.1 Joining and Intra-Word Spaces
             4.3.7.2 Transparency
             4.3.7.3 Text border
             4.3.7.4 Styling individual letters
5. Typographic units
   5.1 Characters & encoding
   5.2 Grapheme/word segmentation & selection
6. Punctuation & inline features
   6.1 Data formats & numbers
       6.1.1 Preferred Terminology
       6.1.2 Families of Numerals
       6.1.3 Formatting of Numerals
       6.1.4 Arabic number in other uses
7. Line & paragraph layout
   7.1 Line breaking & hyphenation
   7.2 Text alignment & justification
       7.2.1 Adjusting Inter-Word Spaces
       7.2.2 Adjusting Intra-Word Spaces
       7.2.3 Alternative Shapes
       7.2.4 Ligatures
       7.2.5 Kashida
       7.2.6 Tatweel
       7.2.7 Combination of the Mechanisms
   7.3 Text spacing
   7.4 Baselines, line height, etc.
   7.5 Lists, counters, etc.
A. Characters
   A.1 Alphabetical characters
   A.2 Diacritics
   A.3 Numeral characters
   A.4 Punctuation and symbols
   A.5 Control characters
B. Glossary
C. References
```

Three things follow from the shape of that list before reading a word of the body. First,
§7.2 gives seven numbered justification subsections, and **kashida (§7.2.5) and tatweel
(§7.2.6) are separate sections**, so the standard itself treats them as two different
things where English-language writing routinely conflates them. Second, **§4.3.7.4
"Styling individual letters" is a named special requirement**, meaning that applying a
mark or a colour to part of an Arabic word is a standards-level hard problem rather than
an incidental. Third, **§5.2 "Grapheme/word segmentation & selection" is its own
requirement area**, so what a double-click selects and what Backspace deletes are
standards-level questions in Arabic.

## Justification in Arabic — six mechanisms, and kashida is not tatweel

**Verdict: CONFIRMED — Arabic justification uses six distinct mechanisms, of which CSS
gives a web app exactly one; and kashida and tatweel are two different things that the
standard keeps in separate sections.**

Source: ALReq §7.1–§7.4, fetched from the editors' draft
[https://w3c.github.io/alreq/](https://w3c.github.io/alreq/) on 2026-09-03. Confidence:
confirmed, primary and quoted.

The baseline the standard states: *"Lines of Arabic script text are normally right
aligned within the page."* On line breaking (§7.1): *"When Arabic text doesn't fit within
the available line width, the text is wrapped to the next line between words."* Arabic
wraps at word boundaries the way Latin does; normal running text has no intra-word
breaking.

The six mechanisms of §7.2, with the standard's own wording:

| § | Mechanism | ALReq's own words | Lever a text tool has |
| --- | --- | --- | --- |
| 7.2.1 | Adjusting inter-word spaces | *"widens or narrows spaces between words to change line width"*; minimum widths guard legibility, maximum widths are a soft limit before other mechanisms start | CSS `text-align: justify` gives only this |
| 7.2.2 | Adjusting intra-word spaces | *"alters space between letters within each word"*, with the Arabic-specific constraint that *"gaps between characters only exist for those letters that join only to the right, such as dal and reh"* | none in CSS; a renderer and font job |
| 7.2.3 | Alternative shapes | *"each Arabic letter can come with different shapes while preserving its joining form"* | OpenType feature (`jalt`/`cswh`), font-dependent |
| 7.2.4 | Ligatures | *"special shapes when joining certain letters"*, which reduce word width, with the warning that *"a font may provide some ligatures for creating artistic style, which would be unsuitable for texts requiring optimum legibility"* | `font-variant-ligatures`, `liga`/`dlig` |
| 7.2.5 | Kashida | *"Kashida refers to extending the horizontal connection between joined letters."* No predefined width. *"Excessive use of kashida results in uneven color"*; some fonts *"may require curvilinear kashidas"*; typographers often want it *"at certain joins"* rather than *"between every joined pair of letters"* | a renderer job, not something to type |
| 7.2.6 | Tatweel | *"Tatweel is a dual-joining character that can be inserted between two joined letters to widen their connection"*, `U+0640 ARABIC TATWEEL` (ـ). *"It extends letter connections in a fashion similar to kashida, but in a much more limited way. It is a character that has to be in the text or inserted like other characters. It has a predefined width."* | a real character in the string |
| 7.2.7 | Combination | *"Each of the above six mechanisms have their own limitations and side effects. Utilizing only one for justifying paragraphs can create undesirable results."* Several are used together *"to work around their limitations and minimize their side effects."* | — |

The distinction that matters. **Kashida is the typographic act**: a flexible, width-free
extension of the joining stroke, performed by the renderer or font at layout time, adding
nothing to the text. **Tatweel `U+0640` is a character in the string** with a predefined
width. Typing tatweel is the crude, text-polluting way to fake kashida.

The consequence for a text tool: a `U+0640` inside stored prose is usually noise rather
than content. It is a manual stretching hack that breaks search and matching, breaks
re-flow at a different width, and is exactly what a paste from Word or InDesign carries
in. That makes it a mechanical, checkable text-hygiene finding of the same family as the
bidi-control check the studio already ships, and unlike kashida, which a web app cannot
control, tatweel is within a text tool's reach. Two qualifications follow later: `U+0640`
has a legitimate use as a carrier for displaying an isolated diacritic (writing "ـَ" to
show a fatha in teaching material), and ALReq §7.3 documents deliberate elongation for
emphasis. Both mean the honest action is "look here", never an automatic strip.

On line height, ALReq §7.4 states in its own words: *"Arabic ascenders and descenders
extend much further than those of the Latin script, and care must be taken to correctly
align text in the different scripts when they appear together."* This is the standard
saying that mixed Arabic and Latin lines need deliberate vertical handling. It is the
closest primary-source anchor for the type-size question below, and note that it is about
**extenders**, not about x-height or point size.

## Shaping, joining, and why one letter is one codepoint

**Verdict: CONFIRMED — Arabic is encoded semantically, the four contextual shapes are a
rendering fact, and the Presentation Forms blocks that encode those shapes are deprecated
for interchange.**

Source: ALReq §4.2, §4.3, §5.1, §5.2,
[https://w3c.github.io/alreq/](https://w3c.github.io/alreq/), fetched 2026-09-03.
Confidence: confirmed, primary and quoted.

### §5.1 — the encoding rule and the deprecated Presentation Forms

ALReq's sentence: *"Arabic script is encoded in the Unicode standard **semantically**,
meaning that every letter receives only a single Unicode character, no matter how many
different contextual shapes it may exhibit."*

The four shapes a letter takes (isolated, final, medial, initial) are produced by the
shaping engine from the font's OpenType tables and are not stored in the text. Unicode
does encode the shapes, in **Arabic Presentation Forms-A (`U+FB50`–`U+FDFF`)** and
**Arabic Presentation Forms-B (`U+FE70`–`U+FEFF`)**, but ALReq states these are deprecated
non-semantic presentation forms that *"should not be used in general interchange"*. They
exist for round-tripping legacy pre-Unicode data.

This is a live hazard rather than trivia. Presentation-form codepoints arrive in real text
from old PDFs, poor OCR, legacy codepage conversions and some copy-paste paths. Text
carrying them looks right on screen and is broken for every operation that matters: it
will not match a search for the same word typed normally, will not shape correctly at a
different width or font, and will not sort, wrap or line-break properly. A plain
codepoint-range test against those two blocks detects it. Presentation Forms-B also holds
the ligature and tatweel-joined forms, and Presentation Forms-A holds `U+FDFD ARABIC
LIGATURE BISMILLAH…`, the widest character in Unicode and a line-layout hazard on its
own.

ALReq also notes that control characters *"should be preserved when storing and displaying
texts"*, so a naive "strip all invisible characters" cleanup would be wrong. Some of them
are load-bearing.

### §4.3 — joining, and the two control characters that steer it

ALReq gives joining eight subsections: Joining Forms, Joining Categories, Joining Rules,
Joining Control, Joining Segments, Non-Joining Characters, and the special requirements
section. The named Joining Control cases are **Disjoining Enforcement**, **Joining
Enforcement**, **Joining-Disjoining Enforcement** and **Context-Based Joining**. The two
characters that do this work are **ZWNJ `U+200C`**, which breaks a join that would
otherwise occur, and **ZWJ `U+200D`**, which forces a joining form. §5.2 flags "misused
spaces replacing ZWNJ" as a real word-segmentation problem: writers type a space where a
ZWNJ belongs, which breaks word boundaries.

### §4.2.6 — the lam-alef ligature is mandatory

*"Almost all the writing styles of the Arabic script use a special shape when the letters
lam and alef are joined."* Ignoring it *"produces incorrectly rendered text."* The
combination is `U+0644 ARABIC LETTER LAM` plus `U+0627 ARABIC LETTER ALEF`, and the same
rule applies with the alef-with-mark variants `U+0622` (آ) and `U+0623` (أ). A font or
renderer that skips it is wrong. This is a different decision from ALReq §7.2.4's warning
about artistic ligatures being *"unsuitable for texts requiring optimum legibility"*;
Arabic has both kinds.

### §4.2.7–4.2.8 — diacritic stacking and positioning

*"More than one diacritic can occur after a single base character and all of them should
be visually attached to the same character."* Combinations change each other's position.
The standard's own example: *"Combining `U+0651 ARABIC SHADDA` and `U+0650 ARABIC KASRA`
changes their positions"*, and in some fonts the kasra sits below the base letter, in
others above, under the shadda. Diacritic rendering is font-dependent, so a preview that
looks right in one face can look wrong in another.

### §4.3.7 — the four things that break when you style cursive text

This is the section a rich-text editor should read most carefully. All four consequences
follow from Arabic being joined.

1. **§4.3.7.1 Intra-word spaces.** *"The only spaces inside Arabic words are created near
   characters that are not dual-joining."* Letter-spacing Arabic is therefore mostly
   meaningless, because *"moving two joined characters closer to or further from each
   other creates undesirable results."* CSS `letter-spacing` on Arabic text is a defect
   rather than a style.
2. **§4.3.7.2 Transparency.** *"Arabic fonts achieve joining by overlapping letters"*, so
   making letters transparent *"can expose these overlapping joinings, which should be
   avoided."* A translucent highlight or selection wash over Arabic text can reveal seams
   at every join. The corpus already has a translucent-highlight entry
   ([`highlight-colors-in-dark-mode.md`](highlight-colors-in-dark-mode.md)) written for a
   different reason; this is a second, script-specific reason for care with
   `color-mix(… transparent)` over Arabic.
3. **§4.3.7.3 Text border.** *"Simply adding a border to each letter shape fails to
   produce the proper result for the Arabic script."* Per-letter borders, outlines and
   text strokes break the visual connection. That bears on any on-screen-text or caption
   preview using a stroke, which is a near-universal caption convention.
4. **§4.3.7.4 Styling individual letters.** Users legitimately want to style one letter
   for teaching or emphasis, but *"this should not break the letter's joining with its
   neighbors."* In a DOM editor, wrapping a single letter in a `<span>` is exactly what
   breaks the join in some engines. This is the standards-level statement of the
   inline-marks-over-Arabic problem, and the browser-level confirmation of it appears in
   the gap analysis below.

### §5.2 — word segmentation is not solved by whitespace

*"Word-boundaries in Arabic script can be distinguished by white space and a specific
subset of punctuation marks"*, and the standard immediately lists the exceptions where the
convention fails: the conjunction **و** (wa-, written attached), **ل** before a non-Arabic
noun (*"ل‍ W3C"*), **ب** before a number (*"ب‍ 42"*), and spaces misused in place of ZWNJ.
It points at **UAX #29 (Unicode Text Segmentation)** for the script-independent rules and
**CLDR** for the locale-specific boundaries and suppression cases.

Any word count, any "select the word", any per-word check and any readability metric over
Arabic inherits this: a naive `split(/\s+/)` word count is approximately right and wrong
at exactly these attached-particle cases. ALReq gives the historical reason the situation
is messy: word-spacing was adopted into Arabic texts only gradually, over the **16th to
18th centuries**.

## Numerals — ALReq's own terminology ruling

**Verdict: CONFIRMED — the standard rules on what to call each numeral family, and the
family is regional within the Arab world rather than a single Arabic default.**

Source: ALReq §6.1, [https://w3c.github.io/alreq/](https://w3c.github.io/alreq/), fetched
2026-09-03. Confidence: confirmed.

The corpus already carries the three CLDR numbering systems and their codepoint blocks.
What ALReq adds is **§6.1.1 "Preferred Terminology"**, where the standard rules on the
names because the common ones are ambiguous:

| ALReq's preferred name | Digits | Block | Where used, per ALReq |
| --- | --- | --- | --- |
| European Numerals | 0 1 2 3 4 5 6 7 8 9 | `U+0030`–`U+0039` | Western Arab countries: **Algeria, Morocco** |
| Arabic-Indic Numerals | ٠ ١ ٢ ٣ ٤ ٥ ٦ ٧ ٨ ٩ | `U+0660`–`U+0669` | Eastern Arab countries: **Egypt, Saudi Arabia, Iraq** |
| Eastern Arabic-Indic Numerals | ۰ ۱ ۲ ۳ ۴ ۵ ۶ ۷ ۸ ۹ | `U+06F0`–`U+06F9` | **Iran, Afghanistan** |

ALReq says the term "Eastern Arabic Numerals" should be avoided for ambiguity, and that
"Indic Numerals" is equally problematic for either Arabic-Indic system. It notes that
European numerals are also called Western Arabic or ASCII numerals.

Four things here that the corpus's CLDR entry did not have:

1. **The numeral family is regional within the Arab world.** Morocco and Algeria use
   European digits; Egypt, Saudi Arabia and Iraq use Arabic-Indic. "Arabic means
   Arabic-Indic digits" is a wrong default for a Maghrebi audience. A per-project or
   per-deliverable choice is the honest shape, not a language-triggered switch.
2. **Arabic-Indic numerals have their own separator characters**: `U+066B ARABIC DECIMAL
   SEPARATOR` and `U+066C ARABIC THOUSANDS SEPARATOR`, where European numerals use comma
   and period with the regional `1.234,5` versus `1,234.5` split. A digit-family map that
   swaps only the ten digits and leaves an ASCII `,` or `.` in place is incomplete. This
   is a small, real gap against the corpus's own LEX-015 finding, which described the
   transform as a ten-digit `String.replace`. Recorded as a finding; whether to close it
   is a decision.
3. **`U+066A ARABIC PERCENT SIGN` (٪)** is a distinct character, and ALReq says it
   typically appears to the left of the number without spacing in Middle Eastern contexts.
4. **All three families display left to right**, regardless of the script's direction,
   which is the root of the digit-run spillover hazard the studio already checks for.

## The character inventories, transcribed

**Verdict: CONFIRMED for the diacritics and control-character tables; ALReq's punctuation
table could not be fetched in full and was verified separately against the Unicode chart.**

Source: ALReq Appendix A, fetched 2026-09-03. Confidence: confirmed for A.2 and A.5.
**A.4 is incomplete in this pass**: the fetch returned only the ASCII portion of the
punctuation table, stopping at `U+005B`, and the Arabic-specific punctuation rows were cut
off. Those are verified against the Unicode code chart in the next section rather than
guessed here.

### A.2 Diacritics — the twelve ALReq lists

| Codepoint | Name |
| --- | --- |
| `U+064B` | ARABIC FATHATAN |
| `U+064C` | ARABIC DAMMATAN |
| `U+064D` | ARABIC KASRATAN |
| `U+064E` | ARABIC FATHA |
| `U+064F` | ARABIC DAMMA |
| `U+0650` | ARABIC KASRA |
| `U+0651` | ARABIC SHADDA |
| `U+0652` | ARABIC SUKUN |
| `U+0653` | ARABIC MADDAH ABOVE |
| `U+0654` | ARABIC HAMZA ABOVE |
| `U+0655` | ARABIC HAMZA BELOW |
| `U+0670` | ARABIC LETTER SUPERSCRIPT ALEF |

`U+064B`–`U+0652` is the contiguous run of the eight core tashkeel marks: the three
tanween, the three short vowels, shadda and sukun. `U+0653`–`U+0655` and `U+0670` sit
outside it. This is not the full set of Arabic combining marks in Unicode; the Quranic
annotation marks are a much larger separate set, enumerated below.

### A.5 Control characters — the nineteen ALReq lists

| Codepoint | Name |
| --- | --- |
| `U+000A` / `U+000D` | control (LF / CR) |
| `U+200C` | ZERO WIDTH NON-JOINER (ZWNJ) |
| `U+200D` | ZERO WIDTH JOINER (ZWJ) |
| `U+200E` | LEFT-TO-RIGHT MARK |
| `U+200F` | RIGHT-TO-LEFT MARK |
| `U+2028` | LINE SEPARATOR |
| `U+2029` | PARAGRAPH SEPARATOR |
| `U+202A`–`U+202E` | LRE / RLE / PDF / LRO / RLO |
| `U+2060` | WORD JOINER |
| `U+2066`–`U+2069` | LRI / RLI / FSI / PDI |
| `U+FEFF` | ZERO WIDTH NO-BREAK SPACE (BOM) |

ALReq's control inventory is wider than the `Bidi_Control` set the corpus already carries.
It includes **ZWNJ `U+200C` and ZWJ `U+200D`**, which are joining controls rather than
bidi controls and which ALReq §5.1 says should be preserved because they carry meaning in
Arabic-script text, Persian especially. It also includes `U+2060 WORD JOINER` and
`U+FEFF`. A hygiene check built on `\p{Bidi_Control}` alone therefore does not see ZWNJ or
ZWJ at all, which is arguably correct since they are legitimate, but it means an
"invisible character audit" and a "bidi hazard audit" are two different checks with two
different verdicts: bidi controls in prose are suspicious, ZWNJ and ZWJ are meaningful,
and `U+FEFF` mid-text is a paste artifact. ALReq does not list `U+061C ARABIC LETTER MARK`
in A.5 although UAX #9 does. Flagged as an apparent gap in ALReq's table, not a
contradiction.

## Arabic punctuation and signs — the actual codepoints

**Verdict: CONFIRMED — Arabic has its own comma, semicolon and question mark, and borrows
the ASCII full stop, colon and exclamation mark; the block contains no Arabic-specific
quotation marks.**

Source: the Unicode code chart for the Arabic block, **`U+0600`–`U+06FF`**,
[https://www.unicode.org/charts/PDF/U0600.pdf](https://www.unicode.org/charts/PDF/U0600.pdf),
fetched 2026-09-03. This is the primary chart and it fills the gap ALReq's A.4 table left.
Confidence: confirmed.

### Punctuation that is genuinely Arabic-specific

| Codepoint | Name | Glyph | Why it matters |
| --- | --- | --- | --- |
| `U+060C` | ARABIC COMMA | ، | The comma in Arabic is a different character from `,`. Typing an ASCII comma in Arabic prose is a common visible error. |
| `U+061B` | ARABIC SEMICOLON | ؛ | The same for `;`. |
| `U+061F` | ARABIC QUESTION MARK | ؟ | Mirrored relative to `?`; typing `?` in Arabic is the most conspicuous of these errors. |
| `U+06D4` | ARABIC FULL STOP | ۔ | Used in Urdu and Persian orthography. Arabic itself normally uses the ASCII `.`, so do not "correct" one to the other blindly. |
| `U+061E` | ARABIC TRIPLE DOT PUNCTUATION MARK | ؞ | |
| `U+061D` | ARABIC END OF TEXT MARK | | |
| `U+060D` | ARABIC DATE SEPARATOR | | |
| `U+066A` | ARABIC PERCENT SIGN | ٪ | Distinct from `%`. |
| `U+066B` | ARABIC DECIMAL SEPARATOR | ٫ | |
| `U+066C` | ARABIC THOUSANDS SEPARATOR | ٬ | |
| `U+066D` | ARABIC FIVE POINTED STAR | ٭ | |
| `U+060E` | ARABIC POETIC VERSE SIGN | | |
| `U+060F` | ARABIC SIGN MISRA | | Poetry hemistich mark. |

### The subtending marks, `U+0600`–`U+0605`

An unusual class of format characters that draw a mark spanning the digits that follow:
`U+0600` ARABIC NUMBER SIGN, `U+0601` ARABIC SIGN SANAH (year), `U+0602` ARABIC FOOTNOTE
MARKER, `U+0603` ARABIC SIGN SAFHA (page), `U+0604` ARABIC SIGN SAMVAT, `U+0605` ARABIC
NUMBER MARK ABOVE. They are a real rendering hazard: near-invisible format characters
whose visual effect depends on the digits after them.

### Radix and measure symbols, `U+0606`–`U+060B`

`U+0606` ARABIC-INDIC CUBE ROOT, `U+0607` ARABIC-INDIC FOURTH ROOT, `U+0608` ARABIC RAY,
`U+0609` ARABIC-INDIC PER MILLE SIGN, `U+060A` ARABIC-INDIC PER TEN THOUSAND SIGN,
`U+060B` AFGHANI SIGN.

### Quranic annotation marks, `U+06D6`–`U+06ED`

A separate, larger set of combining marks beyond the twelve tashkeel in ALReq's A.2. The
chart groups `U+06D6`–`U+06DC` and `U+06DE`–`U+06ED` as Quranic annotation signs: small
high seen, the stop marks (sala, qala, waqf), rub-el-hizb `U+06DE`, and the small high and
low letter marks. **Honest limit:** the fetch summarised this range as 13 characters
without enumerating each name, so treat only the RANGE as confirmed from this source, not
a per-character list. The OpenType section below completes the enumeration from a second
source. What matters for a tool is the shape of the fact: "Arabic diacritics" is not one
set of eight to twelve marks, Quranic text carries a much larger annotation apparatus, and
a check or a strip-diacritics transform must decide explicitly whether it covers them.
Stripping Quranic annotation from a Quranic quotation is destructive in a way that
stripping ordinary tashkeel is not.

### The quotation-mark question, which the chart does not answer

The Arabic block contains **no Arabic-specific quotation marks**. Stated as a negative
finding: modern Arabic uses either the angle quotes «…» (`U+00AB`/`U+00BB`) or the curly
double quotes, and which is preferred is a house-style question rather than an encoding
one. No standards-body ruling on it was found in this pass. The practitioner evidence
appears further below.

## The Unicode Standard's Arabic chapter — joining as a formal property

**Verdict: CONFIRMED — joining behaviour is a formal character property, and combining
marks are transparent to it, which is why adding or removing tashkeel can never change
how letters join.**

Source: The Unicode Standard, **Version 17.0.0, Chapter 9 (Middle Eastern Scripts I)**,
[http://unicode.org/versions/Unicode17.0.0/core-spec/chapter-9/](http://unicode.org/versions/Unicode17.0.0/core-spec/chapter-9/),
fetched 2026-09-03. Confidence: confirmed, primary and quoted.

The Arabic sections are 9.2.1 Arabic `U+0600`–`U+06FF`, 9.2.2 Arabic Cursive Joining,
9.2.3 Arabic Ligatures, 9.2.4 Arabic Joining Groups, 9.2.5 Combining Hamza, 9.2.6 Other
Letters for Extended Arabic, 9.2.7 Arabic Supplement `U+0750`–`U+077F`, and 9.2.8 Arabic
Extended-A `U+08A0`–`U+08FF`.

### Joining_Type — the property behind the four shapes

*"Each Arabic letter must be depicted by one of a number of possible contextual glyph
forms"*, selected by the character property **`Joining_Type`**:

| Value | Meaning | Forms | Examples |
| --- | --- | --- | --- |
| Dual_Joining (D) | joins on both sides | four (isolated, final, medial, initial) | beh, teh |
| Right_Joining (R) | joins only to the right | two (isolated, final) | alef, dal, reh, waw, zain |
| Non_Joining (U) | does not join | one | spacing characters, `U+200C` ZWNJ |
| Transparent (T) | invisible to joining | — | *"All nonspacing marks (General Category Mn or Me) and most format control characters"* |
| Join_Causing (C) | causes joining without changing shape | — | `U+0640` TATWEEL, `U+200D` ZWJ |

`Joining_Type = Transparent` is the most useful single fact here for a text tool. Because
all combining marks are transparent to joining, **inserting or removing tashkeel never
changes how the letters join**, so diacritics can be added or stripped without touching
shaping. That is the mechanical reason a show/hide-diacritics view or a
diacritic-insensitive search is safe in Arabic where the equivalent operation in some
other scripts would not be.

It also explains ALReq §7.2.2's constraint precisely: intra-word gaps exist only around
Right_Joining letters (alef, dal, reh, waw, zain), because those letters do not connect
leftwards, and that is where the whitespace inside an Arabic word physically sits.

### ZWJ and ZWNJ — what the standard says they are for

Both are described as *"user-selectable formatting codes."* **`U+200D` ZWJ** permits *"a
letter to form a cursive connection without a visible neighbor"*, which is what a teaching
or type-specimen surface needs. **`U+200C` ZWNJ** *"prevent[s] those letters from forming
a cursive connection with each other when rendered"*, and the standard names the real
orthographic cases: the Persian plural suffix, some Persian proper names, and Ottoman
Turkish vowels. ZWNJ is orthography in Persian, not formatting, and stripping it corrupts
words.

### Presentation Forms, in the standard's own words

Of `U+FB50`–`U+FDFF` and `U+FE70`–`U+FEFE`: *"included for compatibility purposes"*, but
*"these forms should **not** be used in general interchange. Moreover, it is not expected
that every Arabic font will contain all of these forms."* That last clause is the sharp
end. Text stored in presentation forms may simply fail to render in a font that lacks
them.

### Tatweel, from the standard rather than from ALReq

`U+0640` is `Join_Causing`, and the standard's justification note reads: *"Basic
stretching can be done by inserting tatweel between characters shaped by rules R2, R4, R5,
R6, L2, and L3."* Tatweel-as-justification is acknowledged by Unicode as a real mechanism,
which sharpens the finding above rather than reversing it. It is legitimate as a
rendering-time insertion by a justification engine, and it is noise when baked into stored
authored prose.

## OpenType shaping for Arabic — every feature, and the four a user could touch

**Verdict: CONFIRMED — the shaping features are fixed and required, and the vendor spec
itself identifies only four features as user-togglable.**

Source: Microsoft's script development specification for Arabic,
[https://learn.microsoft.com/en-us/typography/script-development/arabic](https://learn.microsoft.com/en-us/typography/script-development/arabic),
fetched 2026-09-03. Confidence: confirmed, primary vendor spec.

Three stages: analyse characters for contextual shape, substitute glyphs (GSUB), position
glyphs (GPOS).

### Language-based forms, always applied, in this order

| Tag | Name | What it does |
| --- | --- | --- |
| `ccmp` | Character composition/decomposition | pre-process glyphs needing composition or decomposition |
| `isol` | Isolated form | map to isolated shape |
| `fina` | Final form | map to final shape |
| `medi` | Medial form | map to medial shape |
| `init` | Initial form | map to initial shape |
| `rlig` | Required ligatures | mandatory, for example lam-alef |
| `rclt` | Required contextual alternates | required context substitutions |
| `calt` | Contextual alternates | optional context alternates for better joining |

The order the spec gives is `isol` → `fina` → `medi` → `init`, which is neither
alphabetical nor the order an engineer would guess.

### Typographic forms, optional

| Tag | Name | Default |
| --- | --- | --- |
| `liga` | Standard ligatures | ON |
| `dlig` | Discretionary ligatures | OFF |
| `cswh` | Contextual swashes | OFF |
| `mset` | Mark positioning via substitution (legacy) | always applied |

### Positioning features (GPOS)

| Tag | Name |
| --- | --- |
| `curs` | Cursive positioning, connecting glyphs by matching exit and entry points |
| `kern` | Pair kerning |
| `mark` | Mark-to-base positioning, a diacritic onto a letter |
| `mkmk` | Mark-to-mark positioning, a diacritic onto another diacritic |

`mark` and `mkmk` are what makes tashkeel land in the right place, and `mkmk` specifically
is what stacks a vowel above a shadda. A font lacking these tables renders diacritics in
the wrong position, which is a common Arabic web-font defect.

### The levers a writer-facing control could honestly expose

Microsoft's spec identifies only four features as user-togglable: `liga`, `dlig`, `cswh`,
`calt`. Everything else is required for correct shaping, so it is not a style choice and
exposing it would only be a way to break the text. That is a useful boundary: an "Arabic
typography" panel offering more than those four would be inventing controls. In CSS the
four reach through `font-variant-ligatures: none | common-ligatures |
discretionary-ligatures`, `font-feature-settings: "cswh" 1`, and
`font-variant-alternates`/`font-feature-settings` for `calt`.

### Diacritic validity — the eight mark classes and the dotted circle

The spec defines eight combining-mark classes the shaping engine validates against:

| Class | Meaning | Codepoints |
| --- | --- | --- |
| DIAC1 | Arabic above diacritics | `U+064B`, `U+064C`, `U+064E`, `U+064F`, `U+0652`, `U+0657`, `U+0658`, `U+06E1` |
| DIAC2 | Arabic below diacritics | `U+064D`, `U+0650`, `U+0656` |
| DIAC3 | Shadda (seat mark) | `U+0651` |
| DIAC4 | Qur'anic marks above | `U+0610`–`U+0614`, `U+0659`, `U+06D6`–`U+06DC`, `U+06DF`, `U+06E0`, `U+06E2`, `U+06E4`, `U+06E7`, `U+06E8`, `U+06EB`, `U+06EC` |
| DIAC5 | Qur'anic marks below | `U+06E3`, `U+06EA`, `U+06ED` |
| DIAC6 | Superscript alef | `U+0670` |
| DIAC7 | Madda | `U+0653` |
| DIAC8 | Madda variants | `U+0654`, `U+0655` |

The rules: only one mark per class on the same base, and DIAC1 and DIAC2 cannot both apply
to the same base. An invalid combination renders on a **dotted circle `U+25CC`**, which is
the visible symptom a writer sees and a checkable one.

This gives a mechanical check the corpus did not previously record: Arabic text carrying
two marks of the same class on one base, or an above-mark plus a below-mark on one base,
is malformed. DIAC4 and DIAC5 together also complete the Quranic-mark enumeration the
Unicode chart fetch left open.

**Cross-check limit.** This class table is Microsoft's and Uniscribe's model. HarfBuzz,
the engine behind Chrome, Firefox and Android, has its own Arabic shaper, and HarfBuzz's
own shaper documentation could not be fetched this pass:
`harfbuzz.github.io/shaping-complex-scripts.html` returned 404, and the manual index is
[https://harfbuzz.github.io/](https://harfbuzz.github.io/). Treat the FEATURE LIST as
cross-vendor standard, since those are the OpenType registry's own tags, and treat the
**DIAC class validation as Microsoft-specific until independently confirmed in HarfBuzz**.
Honest confidence: mixed on whether a browser shows the dotted circle for the same cases.
HarfBuzz is known to implement a `stch` (stretching) feature, but the only evidence found
was a commit implementing it for **Syriac** abbreviation marks
([https://github.com/harfbuzz/harfbuzz/commit/6e6f82b6f3dde0fc6c3c7d991d9ec6cfff57823d](https://github.com/harfbuzz/harfbuzz/commit/6e6f82b6f3dde0fc6c3c7d991d9ec6cfff57823d)),
not Arabic. No Arabic `stch` behaviour could be verified.

## Normalisation, and exactly where it becomes destructive

**Verdict: MIXED — Unicode normalisation is well specified and NFC is safe for storage,
but the Arabic-specific orthographic folds are not part of any standard, and every one of
them erases a distinction some writer meant.**

### The Unicode-standard half: NFC/NFD versus NFKC/NFKD

Source: **UAX #15, Unicode Normalization Forms**,
[https://unicode.org/reports/tr15/](https://unicode.org/reports/tr15/), fetched
2026-09-03. Confidence: confirmed, primary and quoted.

Canonical normalisation (NFC/NFD) normalises characters that *"represent the same abstract
character"* with identical *"visual appearance and behavior."* Compatibility normalisation
(NFKC/NFKD) normalises characters with *"distinct visual appearances or behaviors"* that
stand for the same abstract character. UAX #15's own warning, verbatim: *"Normalization
Forms KC and KD must **not** be blindly applied to arbitrary text. Because they erase many
formatting distinctions, they will prevent round-trip conversion to and from many legacy
character sets."* And they *"may remove distinctions that are important to the semantics
of the text"*; UAX #15 compares them to case-mapping, *"useful in certain contexts for
identifying core meanings, but also performing modifications to the text that may not
always be appropriate."*

Normalisation is required to be idempotent, so `toNFC(toNFC(x))` equals `toNFC(x)`, and it
is stable across Unicode versions for already-assigned characters, with the composition
version fixed at Unicode 3.1.0.

**Honest negative result:** UAX #15 contains no specific discussion of Arabic presentation
forms. The "NFKC folds presentation forms back to base letters" behaviour is real but
follows from the general compatibility-decomposition machinery in UnicodeData rather than
from a statement in UAX #15, so UAX #15 should not be cited for it. It was **not verified**
this pass whether NFKC fully round-trips every Arabic presentation form to its base
letter; a build should test that against real data rather than assume it.

The practical shape: for stored Arabic prose, **NFC is the right normalisation**, since it
is what the web platform and most systems expect and it is non-destructive. **NFKC is a
search-index transform, not a storage transform**; applying it to an author's stored text
is exactly the "blindly applied" case the standard warns against.

### The Arabic-specific half: the letter-variant folds

Source, lower tier and labelled as such: a 2025 feature proposal on Discourse Meta,
"Arabic Search Normalization: Missing Support for Hamza Variants, Ya/Kaf Forms, and
Orthographic Equivalence",
[https://meta.discourse.org/t/arabic-search-normalization-missing-support-for-hamza-variants-ya-kaf-forms-and-orthographic-equivalence/384253](https://meta.discourse.org/t/arabic-search-normalization-missing-support-for-hamza-variants-ya-kaf-forms-and-orthographic-equivalence/384253),
fetched 2026-09-03. This is a community proposal, not a standard. Corroborating
implementations at the same tier: Tashaphyne's `normalize.py`
([https://github.com/MTG/ArabicTransliterator/blob/master/tashaphyne/normalize.py](https://github.com/MTG/ArabicTransliterator/blob/master/tashaphyne/normalize.py)),
QCRI's Arabic Normalizer
([https://alt.qcri.org/tools/arabic-normalizer/](https://alt.qcri.org/tools/arabic-normalizer/)),
and a live Nominatim issue reporting teh-marbuta folding failing in production
([https://github.com/osm-search/Nominatim/issues/3718](https://github.com/osm-search/Nominatim/issues/3718)).
Confidence: mixed. The existence and shape of these folds is well corroborated across
independent implementations; the specific target of each fold varies by implementation and
by whether the target language is Arabic or Persian.

Every codepoint below was re-verified directly against the Unicode chart
([https://www.unicode.org/charts/PDF/U0600.pdf](https://www.unicode.org/charts/PDF/U0600.pdf),
fetched 2026-09-03) rather than taken from the proposal, **and one error was caught doing
so**: the Discourse proposal's table lists alef wasla as `U+0661`, which is wrong, since
`U+0661` is ARABIC-INDIC DIGIT ONE. The correct codepoint is **`U+0671` ARABIC LETTER ALEF
WASLA**. Recorded as a caught error and not propagated.

| Variant | Verified codepoint and official name | Common fold target | Destructive? |
| --- | --- | --- | --- |
| أ | `U+0623` ARABIC LETTER ALEF WITH HAMZA ABOVE | `U+0627` alef | Usually safe for search, since writers routinely omit the hamza. Destructive for storage: it is a real orthographic distinction. |
| إ | `U+0625` ARABIC LETTER ALEF WITH HAMZA BELOW | `U+0627` alef | Same. |
| آ | `U+0622` ARABIC LETTER ALEF WITH MADDA ABOVE | `U+0627` alef | Same. |
| ٱ | `U+0671` ARABIC LETTER ALEF WASLA | `U+0627` alef | Quranic and liturgical orthography; folding it in stored text is destructive. |
| ا | `U+0627` ARABIC LETTER ALEF | (target) | — |
| ؤ | `U+0624` ARABIC LETTER WAW WITH HAMZA ABOVE | `U+0648` waw | Destructive in storage. |
| ئ | `U+0626` ARABIC LETTER YEH WITH HAMZA ABOVE | `U+064A` yeh (Arabic) or `U+06CC` (Persian) | Destructive in storage. |
| ء | `U+0621` ARABIC LETTER HAMZA | remove, or keep; the proposal makes this configurable | |
| ى | `U+0649` ARABIC LETTER ALEF MAKSURA | `U+064A` yeh (Arabic) or `U+06CC` (Persian) | A genuine spelling distinction in Arabic between final ya and alef maqsura. Folding is a search convenience and an error in storage. |
| ي | `U+064A` ARABIC LETTER YEH | (target) | — |
| ة | `U+0629` ARABIC LETTER TEH MARBUTA | `U+0647` heh | The most semantically loaded fold: teh marbuta marks feminine gender. The proposal itself flags it. |
| ه | `U+0647` ARABIC LETTER HEH | (target) | — |
| ك | `U+0643` ARABIC LETTER KAF | `U+06A9` Persian keheh | A Persian fold, irrelevant to Arabic-only text. |
| ـ | `U+0640` ARABIC TATWEEL | remove | Safe to remove for search, and a legitimate cleanup candidate for storage. |
| harakat | `U+064B`–`U+0652` | remove | Safe for search, since marks are `Joining_Type = Transparent`. Destructive for storage where diacritics were deliberately authored. |
| ZWNJ | `U+200C` | "preserve in storage, remove in search" | The proposal's own wording, matching Unicode's account of ZWNJ as orthography. |

The proposal's cautionary sentence, verbatim: *"Avoid forced mappings of semantically
sensitive characters (e.g., Hamza, Taa Marbuta) unless explicitly configured."* Its
architectural recommendation is **two profiles rather than one**: a conservative profile
for storage that preserves meaning, and a permissive profile for search only. It also
states plainly that NFKC alone *"is not sufficient"* for Arabic and Persian, because
Unicode's normalisation does not cover any of these orthographic folds. They are not
canonical or compatibility equivalences; they are language-level spelling tolerances.

Stated plainly: normalisation is right when it is applied to a **derived index** for
search, matching, deduplication or comparison, and never written back. It becomes
destructive the moment it touches the **stored authored text**, because every one of these
folds erases a distinction some writer meant. The arguable exception is tatweel `U+0640`,
which carries no meaning in running prose, and even there the honest move is to flag
rather than strip, because it has a legitimate use as a diacritic carrier and, as the
text-spacing finding below shows, as authored emphasis.

## The W3C Arabic Script Gap Analysis — what is broken on the web today

**Verdict: CONFIRMED — the W3C maintains a numbered list of Arabic support gaps with
per-engine status, and several of them land directly on a browser-based rich-text editor.**

Source: **Arabic Script Gap Analysis**, W3C Group Note Draft, **30 March 2026**,
[https://www.w3.org/TR/alreq-gap/](https://www.w3.org/TR/alreq-gap/). Editors' draft:
[https://w3c.github.io/alreq/gap-analysis/](https://w3c.github.io/alreq/gap-analysis/).
Fetched 2026-09-03. Confidence: confirmed, primary.

Abstract: *"This document describes and prioritises gaps for the support of the Arabic
script on the Web and in eBooks. In particular, it is concerned with text layout."*
Twenty issues are listed: 7 resolved, 13 ongoing or partial.

### Text direction

| # | Gap | Priority | Status |
| --- | --- | --- | --- |
| 242 | CSS writing-modes `sideways` values not implemented (book spines, table headings) | Advanced | FIXED |
| 256 | `:dir()` pseudo-class lacks wide support | Basic | FIXED |
| 244 | Isolating formatting characters (RLI/LRI/PDI/FSI) unsupported in HTML attributes | — | FIXED |
| 217 | Logical CSS keyword support needed; `margin-inline-start` and friends incomplete, **shorthands unsupported** | Basic | ONGOING |
| 216 | `dirname` attribute support, relaying direction metadata from form fields | Basic | FIXED |

Gap **#217** is a current caveat on the corpus's own logical-properties entry: the
standards body's own view as of March 2026 is that logical **shorthands** are still not
fully supported. Gap **#216** names an HTML attribute most apps never use: `dirname`
submits the user's actual typing direction alongside a form field's value.

### Glyph shaping and positioning, including the three cursive-styling bugs

| # | Gap | Priority | Status |
| --- | --- | --- | --- |
| 287 | Small circles should only appear below initial and medial KASHMIRI YEH | Basic | RESOLVED (Unicode updated, Noto fixed) |
| 279 | Wrong glyph digit shapes for extended Arabic-Indic digits (Persian, Urdu, Sindhi) | Advanced | ONGOING |
| 276 | Font fallback cannot select a Nastaliq font; CSS Fonts 4 drafted, browsers not implementing | High | ONGOING |
| 249 | Font coverage gaps for Kashmiri force wrong-character substitution | Basic | PARTIAL |
| 219 | Controls needed to adjust diacritic positioning | — | ONGOING |
| 218 | Controls needed for italic slant direction; *"Text in these styles need to slant to the LEFT"* in some Arabic typography schools | — | ONGOING |
| 222 | Inline elements and styling break cursive shaping | Basic | PARTIAL: Gecko and Blink support some cases; **WebKit fails** |
| 221 | Text opacity shows glyph overlap | — | INCONSISTENT: Gecko and Blink show dark patches; WebKit and legacy Edge do not |
| 220 | Text stroke cuts joining glyphs apart (`-webkit-text-stroke`) | Advanced | ONGOING |

Gaps **#222, #221 and #220** are the browser-reality confirmation of ALReq §4.3.7, and
they are the findings in this pass that bear hardest on a browser-based editor.

**#222 is the inline-mark problem, named and per-engine.** Wrapping part of an Arabic word
in a `<span>`, which is what every rich-text editor does for bold, a highlight, a comment
anchor, a search hit or a tracked change, breaks the cursive join, and it is still broken
in WebKit (Safari, and every iOS browser) as of the March 2026 gap analysis. Any editor
that puts marks on Arabic text sits inside this bug by construction; verify per engine
rather than assuming it works because it looks right in Chrome.

**#221 is the transparency problem, and it is engine-split.** Translucent highlights over
Arabic show dark patches at every join in Gecko and Blink, and not in WebKit. The correct
behaviour is the minority behaviour, and any `color-mix(… transparent)` highlight is
exposed to the defect in Chrome and Firefox.

**#220 is the text-stroke problem.** `-webkit-text-stroke`, the standard way to make
caption and on-screen text legible over video, cuts Arabic letters apart at the joins.
Anything drawing a caption or lower-third preview with a stroke will render Arabic
wrongly.

**#218 is worth carrying for how surprising it is.** Arabic italic slants LEFT in some
typographic schools, and CSS has no control for it. A naive `font-style: italic` on Arabic
may be slanting the wrong way, on top of the usual problem of synthetically obliquing a
cursive script.

### Punctuation and inline features

| # | Gap | Status |
| --- | --- | --- |
| 224 | The `<q>` element produces the wrong quotation marks when the language changes: *"Quotation marks used around that quotation… should be the Arabic or Persian ones"* | ONGOING |
| 223 | Underlines too close to the text in Arabic; more distance from the baseline needed | FIXED |

Gap **#224** is the standards body confirming that language-appropriate Arabic quotation
marks exist and that browsers get them wrong. It does not name which glyphs; the
practitioner source below does.

### Line and paragraph layout

| # | Gap | Priority | Status |
| --- | --- | --- | --- |
| 225 | Better control of cursive justification mechanisms needed; justification needs kashida, swash forms and micro-spacing, and CSS lacks controls | Basic | ONGOING |
| 226 | Control of baseline stretching for stretch-to-fit needed: *"No mechanisms for managing this process effectively, and automatically in HTML/CSS"* | Basic | ONGOING |
| 227 | Customisable counter-styles (localized list counters, prefix and suffix) | Basic | FIXED |

Gap **#225 settles the practical question the justification section raised**: the six
ALReq mechanisms are not available to a web app, because CSS gives inter-word spacing and
nothing else. The honest position for a browser-based Arabic text tool is therefore to
avoid justifying Arabic and use `text-align: start`, which resolves to right for RTL. CSS
justification of Arabic can only stretch word spaces, the mechanism ALReq §7.2.7 says
produces *"undesirable results"* when used alone.

## UAX #14 — Arabic line breaking

**Verdict: CONFIRMED — Arabic is a space-delimited script and breaks between words; a few
Arabic punctuation characters carry non-obvious line-break classes.**

Source: **UAX #14, Unicode Line Breaking Algorithm**,
[http://www.unicode.org/reports/tr14/](http://www.unicode.org/reports/tr14/), fetched
2026-09-03. Confidence: confirmed, primary, but a targeted read; the pass searched the
Arabic mentions rather than transcribing the whole algorithm.

Arabic uses the ordinary word-boundary breaking model rather than the dictionary-based
model UAX #14 describes for Thai. Arabic letters are class **AL** (Alphabetic):
*"Ordinary characters require other characters to provide break opportunities; otherwise,
no line breaks are allowed between pairs of them."*

The Arabic-specific class assignments worth knowing:

| Codepoint(s) | Name | Line break class | Consequence |
| --- | --- | --- | --- |
| `U+0600`–`U+0604` | ARABIC NUMBER SIGN … ARABIC SIGN SAMVAT | AL | UAX #14 notes these format characters *"occur in the middle or at the beginning of words"*, so they are classed as ordinary letters and nothing breaks around them |
| `U+06DD` | ARABIC END OF AYAH | AL | Same treatment |
| `U+060C` | ARABIC COMMA | IS (infix numeric separator) | Not an ordinary punctuation break class; it behaves like the Latin `,` inside numbers |
| `U+060D` | ARABIC DATE SEPARATOR | IS | |
| `U+066B`, `U+066C` | ARABIC DECIMAL / THOUSANDS SEPARATOR | NU (numeric) | Binds to digits |
| `U+061B`, `U+061E`, `U+061F` | ARABIC SEMICOLON, TRIPLE DOT, QUESTION MARK | EX (exclamation/interrogation) | No break before them, so `؟` will not be orphaned onto the next line |

**Honest gap:** no explicit UAX #14 statement about `U+0640 TATWEEL`, `U+061C`, ZWJ or
ZWNJ was found in this fetch. Their line-break classes could **not be verified** from the
primary source this pass.

On hyphenation: ALReq §7.1's answer is that Arabic wraps between words, and hyphenating
Arabic is not a normal convention the way it is for German or English. UAX #14 gives no
Arabic hyphenation machinery. The practical consequence is that `hyphens: auto` is
meaningless at best for Arabic, and `overflow-wrap: break-word` would break inside a
joined word, which is worse. Leave both off for Arabic runs.

## Arabic punctuation and quotation-mark conventions in practice

**Verdict: MIXED — the mechanics are confirmed, and the question of which quotation style
is preferred has no normative ruling; the source presents angle quotes as primary and
curly quotes as an alternative.**

Source: **Richard Ishida's Arabic orthography notes**,
[https://r12a.github.io/scripts/arab/arb.html](https://r12a.github.io/scripts/arab/arb.html),
fetched 2026-09-03. Ishida is the long-time W3C i18n Activity Lead and an ALReq
contributor, and these notes are the working reference behind the W3C script pages. Treat
them as primary-adjacent and high tier, but not a W3C Recommendation. Confidence:
confirmed for the mechanics, mixed on which quote style is preferred.

### Quotation marks

Two styles are in use. The primary style is the angle quotes, **«** `U+00AB` LEFT-POINTING
DOUBLE ANGLE QUOTATION MARK and **»** `U+00BB` RIGHT-POINTING DOUBLE ANGLE QUOTATION MARK,
with single angle quotes **‹** `U+2039` and **›** `U+203A` for nesting. The alternative
style is the curly quotes `U+201C`, `U+201D`, `U+2018`, `U+2019`.

The load-bearing detail: the curly quotes are **not mirrored** during display, while the
angle quotes **are** `Bidi_Mirrored`. A `«` typed at the start of an Arabic quotation
renders correctly pointing into the text; a curly `"` does not flip and can look wrong at
the far end of a quotation. Parentheses `(` and `)` (`U+0028`/`U+0029`) mirror
automatically under UAX #9, so a writer types the ordinary keyboard parenthesis and the
bidi algorithm handles it. That matches the corpus's already-verified finding that `>`
mirrors for free, recorded in
[`rtl-path-separator-conventions.md`](rtl-path-separator-conventions.md).

The concrete lever: a tool that inserts smart quotes needs to know the run's language.
Inserting `U+201C`/`U+201D` around an Arabic quotation gives the alternative style and
loses mirroring; the more conventional insertion is `«`/`»`. Gap #224 above confirms
browsers get the language-conditional case wrong via `<q>`. **Honest limit:** no normative
ruling was found that angle quotes are correct and curly quotes wrong. Ishida presents
them as primary and alternative, so "which one" is a house-style choice rather than a
correctness check.

### Punctuation boundaries, as Ishida lists them

Phrase-level: ، (`U+060C`), ؛ (`U+061B`), and the ordinary colon `:`. Sentence-level: the
ordinary full stop `.`, ؟ (`U+061F`), and the ordinary `!`.

Stated precisely, because the asymmetry is easy to get wrong: Arabic borrows the ASCII
full stop, colon and exclamation mark, and has its own comma, semicolon and question mark.
So a check reading "an ASCII `,`, `;` or `?` inside Arabic prose is probably wrong" is well
founded, and the parallel check for `.`, `:` and `!` is not, because those are correct as
they stand. An over-eager "fix Arabic punctuation" feature would break exactly that.

### Diacritics — when they are used

Ishida's wording: *"combining mark diacritics are not normally used"* in standard Arabic
text. Arabic relies on *matres lectionis*, consonant letters standing in for long vowels,
instead. Diacritics *"can be written where needed, and are regularly used for Qur'anic
texts, dictionaries, educational materials."*

The consequence for a writing tool: unvocalised text is the norm rather than a deficiency.
A feature that adds the missing tashkeel solves a problem most Arabic prose does not have
and would be wrong for ordinary body copy. Where diacritics earn their place in a
video-script context is narrow: disambiguating a word a presenter could misread aloud,
which is a pronunciation-guide use rather than a body-text use.

The marks Ishida names: fatha `U+064E` /a/, damma `U+064F` /u/, kasra `U+0650` /i/; the
tanwīn (nunation) marks `U+064B`, `U+064C`, `U+064D`; and sukun `U+0652` for the absence
of a vowel. This is consistent with ALReq's A.2 table above.

### ZWNJ carries meaning — the example that proves it

Ishida gives a minimal pair: **تن‌ها** with a ZWNJ is the plural of "body", whereas
**تنها** without one is the adjective "alone". Removing a ZWNJ changes the word. That is
the sharpest available argument against any "strip invisible characters" cleanup. The
example is Persian and the mechanism is the same across the script. ZWJ `U+200D` *"permits
a letter to form a cursive connection without a visible neighbour"* and is used, for
example, in hijri date markers.

Ishida also confirms ALReq §5.2's segmentation problem from the other side: small
conjunctions such as **و** *"attach to the following word with no intervening space."*

## What Arabic typographers themselves say

### Kashida, from a typographer who has argued about it

**Verdict: CONFIRMED as an accurate reading of the article, which is a practitioner
opinion piece from 2007 whose software criticisms are stale and whose typographic argument
is not.**

Source: Edo Smitshuijzen, **"The Big Kashida Secret"**, Khatt Foundation,
[https://www.khtt.net/en/page/1821/the-big-kashida-secret](https://www.khtt.net/en/page/1821/the-big-kashida-secret),
dated **19 August 2007**, fetched 2026-09-03.

Kashida exists because Arabic cannot be hyphenated, so elongation is the tool that
substitutes for hyphenation in justification. That independently corroborates ALReq §7.1
and §7.2. Historically kashida was ornamental and rule-governed: *"The calligraphers had
elaborate rules for using specific letters in specific positions."* It is not a uniform
stretch.

Smitshuijzen records that **Microsoft published a priority scheme for kashida placement**,
organised by character type and word position, with **seven hierarchical levels**
determining where an elongation goes, and he praises it. That independently confirms ALReq
§7.2.5's *"typographers… want it at certain joins"*: there is a real, published ordering
rather than taste.

His criticisms, aimed at Adobe's 2007 implementation: kashida placement *"seems to be
mysterious or random"*; optical word-spacing breaks letter connections; word-spacing cannot
be adjusted independently of letter-spacing; and the "Arabic" versus "Naskh" composer
distinction is unclear. The practices he calls incorrect are optical word-spacing, using
letter-spacing variation to justify, and word spaces so wide they create **"white rivers"**.
The practice he calls correct is measured word-spacing variation combined with strategic
kashida placement following the hierarchical priority rules.

For a tool that cannot do any of this, which per gap #225 is every browser app, the
takeaway is that CSS-justified Arabic looks bad for precisely the reason he names: word
spaces stretched alone produce white rivers, because the elongation mechanism that should
absorb the slack is missing. That is the argument against justifying Arabic in a web app,
stated by a typographer rather than inferred.

### Arabic type anatomy — why x-height does not exist

**Verdict: CONFIRMED — Arabic has no single x-height, and its vertical extent is larger
than Latin's at the same em size while its letter bodies are smaller.**

Source: Pascal Zoghbi, founder of 29LT, **"Arabic Type Anatomy & Typographic Terms"**,
[https://blog.29lt.com/2015/07/30/arabic-type-anatomy-typographic-terms/](https://blog.29lt.com/2015/07/30/arabic-type-anatomy-typographic-terms/),
30 July 2015, updated 28 April 2022. Fetched 2026-09-03. Confidence: confirmed, a working
type foundry's own published terminology.

> *"Latin type conventionally sits on a baseline, with five main vertical levels of
> reference: baseline, x-height, ascender, descender, and caps-height. By contrast, Arabic
> type is less constrained, with more invisible typographic levels."*

The Arabic terms he defines:

| Term | What it is |
| --- | --- |
| Baseline | the foundational line, shared with Latin |
| Tooth-height | a mean-line, one of several that replace the single x-height |
| Loop-height | another mean-line |
| Eye-height | another mean-line |
| Sky | *"equivalent to two ascenders in Latin type"* |
| Earth | *"equivalent to two or three descenders in Latin type"* |

Humanistic Naskh faces may use up to **twelve** imaginary typographic levels; geometric
Kufic-based designs need only **four or five**. *"Type designers decide on the number of
levels needed for the typeface they are designing, and according to the calligraphic
style."*

This is the load-bearing finding for the type-size question. "Sky" is two Latin ascenders
tall and "Earth" is two to three Latin descenders deep, so **Arabic's vertical extent is
larger than Latin's at the same em size while its letter bodies are smaller**, which is
mechanically why Arabic reads smaller and needs more leading at the same time. It also
means there is no single x-height to match Latin against: size-matching two fonts by their
x-heights has no Arabic equivalent, because Arabic has three or more competing mean-lines.
And it explains ALReq §7.4's sentence about ascenders and descenders extending much
further, from the type designer's side.

### What a foundry says an ideal Arabic typography UI would offer

**Verdict: CONFIRMED as a reading of the article, which is explicitly a proposal for a UI
that does not exist rather than a survey of shipped software.**

Source: Pascal Zoghbi, **"Advancing Arabic Fonts and the Ideal UI for Arabic Typography"**,
[https://blog.29lt.com/2025/12/09/advancing-arabic-fonts-and-the-ideal-ui-for-arabic-typography/](https://blog.29lt.com/2025/12/09/advancing-arabic-fonts-and-the-ideal-ui-for-arabic-typography/),
**9 December 2025**. Fetched 2026-09-03.

His argument is that applications should be built for Arabic script complexity rather than
adapted from Latin-first software. He proposes five panels:

1. **Typeface controls**, exposing variable-font axes: *"weight, width, contrast,
   extension, baseline thickness, and so on."* Note **extension** as an axis, which is a
   variable-font route to kashida-like elongation without inserting tatweel characters.
2. **Diacritics**, with independent control of the marks: *"changes the color and shape of
   the dots (circles, squares, or diamonds), and the size, width, angle, and colour of the
   accents"*, plus the ability to *"reveal or hide"* accents depending on audience. *"All
   elements can change independently of the basic letters, simply by a click."*
3. **Stylistic sets**, shown visually so a user can *"easily identify and activate or
   deactivate"* them.
4. **Justification**: *"balanced distribution of kashidas and swashes within a given text,
   ultimately leading to a more compelling justification text color"*, explicitly moving
   beyond kashida alone.
5. **Figures**: *"different forms for figures and numerals."*

One item on that list is within reach of an ordinary text tool today: **reveal or hide
diacritics as a view toggle**. It needs no font technology, because marks are
`Joining_Type = Transparent` and hiding them cannot break shaping; it is what an Arabic
typographer independently asks for; and it maps onto a real editorial need, which is to
write vocalised for a presenter to read aloud and show unvocalised for ordinary reading.
The other four need variable fonts, a shaping-level API, or both.

Note also what this article does not contain: no font-size recommendation relative to
Latin, no line-height or leading numbers, and no kashida parameters. Recorded as an honest
absence, since it was the obvious place to look for them.

## Does Arabic need a larger size than Latin at the same point size?

**Verdict: MIXED — there is a citable numeric rule on one side and a citable practice of
applying no adjustment at all on the other. The line-height half of the claim is well
supported from every direction; the font-size half is contested and face-dependent.**

### The affirmative: Google's Material Design publishes an explicit numeric rule

Source: **Material Design (m1), Style → Typography**,
[https://m1.material.io/style/typography.html](https://m1.material.io/style/typography.html),
fetched 2026-09-03. Confidence: confirmed, first-party vendor guidance, quoted.

Material's "Language categorization" classifies scripts into groups, and **Arabic is a
"Tall" script**, defined verbatim as:

> *"Tall: Language scripts that require extra line height to accommodate larger glyphs,
> including South and Southeast Asian and Middle Eastern languages, like Arabic, Hindi,
> Telugu, Thai, Vietnamese."*

The adjustments it prescribes for Tall scripts:

- **Font size:** *"For Title through Caption styles, font size is **1px larger** than that
  specified for English."*
- **Line height:** *"For all styles, line height is **0.1em larger** than the English-like
  languages."*
- **Weight:** *"Use Regular weight, as Medium weight is unavailable in Noto."*

This is the primary source that
[`docx-export-typography-standards.md`](docx-export-typography-standards.md) lacked. That
entry carried the claim at moderate confidence from practitioner blogs, and Material's
rule confirms both the claim and the corpus's "modest, not dramatic" reading: +1px, not +2
or +4. It also separates the two adjustments, which the practitioner sources ran together.
Size +1px applies only to Title-through-Caption styles; line height +0.1em applies to all
styles. The line-height adjustment is the larger and more universal of the two, which is
what the type-anatomy finding (Sky and Earth) and ALReq §7.4 both predict.

**Scope caveat, stated honestly:** Material's rule is about scripts with larger glyphs
needing room, and it lumps Arabic with Hindi, Thai and Vietnamese. It is a UI-typography
rule from a design system rather than a reading-science finding, and it is calibrated for
Noto specifically. Different Arabic faces have very different proportions, so the right
adjustment is face-dependent.

### The negative: two Arabic-first government design systems apply no adjustment at all

Sources: **UAE Design System 2.0, Typography**,
[https://designsystem.gov.ae/guidelines/typography](https://designsystem.gov.ae/guidelines/typography),
and **Dubai Design System, Typography**,
[https://designsystem.dubai.ae/foundations/typography](https://designsystem.dubai.ae/foundations/typography),
both fetched 2026-09-03. Confidence: confirmed as an accurate reading. These are official
government design systems built for bilingual Arabic and English use, so they are strong
evidence of real practice.

The **UAE Design System 2.0** ships Noto Kufi Arabic for body across five weights and
Alexandria for headings across four, and a **12-size type scale that applies to both
languages**: H1 Display 76px, H1 62px, H2 48px, H3 40px, H4 32px, H5 26px, H6 20px, with
content sizes from 30px down to 12px. It documents a general minimum 1.5 line-height for
body content, with no script differentiation. There is no separate Arabic scale and no
size adjustment stated.

The **Dubai Design System** goes further: *"we recommend using the Dubai font for both the
Arabic and English languages"*, one typeface, one scale, four responsive breakpoints, and
identical numbers for both scripts (Desktop: Display 68/80, H1 48/56, Body 16/24).

The split resolves in a useful way.

1. **The line-height half is well supported from every direction.** Material's +0.1em,
   ALReq §7.4's *"ascenders and descenders extend much further"*, 29LT's Sky and Earth,
   and the UAE system's 1.5 floor all point the same way. Give Arabic more leading; that
   is the safe, evidenced move.
2. **The font-size half is contested.** Material says +1px for a subset of styles, and two
   Arabic-first government systems say nothing at all. The reconciling explanation,
   consistent with 29LT, is that it depends on the face, because Arabic has no x-height to
   match against. Dubai solved it by commissioning a typeface designed as one bilingual
   family, so no adjustment is needed. A tool that lets the writer pick the face cannot
   bake in a number; a tool that ships one Arabic face beside one Latin face should
   size-match them by eye once, in the face pair it actually ships, and should not expose
   a "+1px for Arabic" setting.
3. **The mechanism is now properly understood, and it is not what the practitioner blogs
   said.** They said Arabic letters have a smaller body relative to the extenders. The
   type-anatomy source makes it precise: Arabic has no single x-height but three or more
   mean-lines, and a much taller total extent. "Arabic looks smaller" and "Arabic needs
   more line height" are the same fact seen twice, rather than two independent
   adjustments.

**What could not be verified:** any reading-science or legibility study establishing a
minimum Arabic size or an Arabic-to-Latin equivalence ratio. Studies exist in the
literature, for example "The Optimum Font Size and Type for Students Aged 9-12 Reading
Arabic Characters on Screen", IOP Conf. Series,
[https://iopscience.iop.org/article/10.1088/1742-6596/364/1/012115](https://iopscience.iop.org/article/10.1088/1742-6596/364/1/012115),
but they were located and not read, so no numeric legibility claim from research is
recorded here. This is the one real remaining gap on the question.

## Writing styles, text spacing and lists

**Verdict: CONFIRMED — ALReq names eight writing styles and says plainly which one is for
continuous reading, and it documents stretching for emphasis as a real Arabic convention.**

Source: ALReq §3.1, §4.1, §7.3, §7.5,
[https://w3c.github.io/alreq/](https://w3c.github.io/alreq/), fetched 2026-09-03.
Confidence: confirmed, primary and quoted.

### §3.1 Writing mode

*"When the main script is Arabic, the layout and structure of pages and documents are also
set from right to left."* Numbers run left to right within it. Vertical text exists in
specialised contexts with letters rotating along the line, and the direction of rotation
differs by regional convention, francophone versus anglophone, which is an unexpected
fork.

### §4.1.1.2 — the eight named writing styles, and which one is for reading

| Style | Origin | ALReq's characterisation |
| --- | --- | --- |
| Kūfī | 7th century, umbrella term for angular variants | *"angular forms, with pronounced emphasis of horizontal strokes, very small or closed counter shapes"* |
| Maghribī | 8th century, North Africa and Iberia, from 'Abbassīd | *"used for writing the Qur'ān as well as other scientific, legal and religious manuscripts"* |
| Thuluth | late 10th century, one of the first rounded styles | *"mainly used for large, decorative applications such as titles, chapters headers, or monumental inscriptions"* |
| Naskh | end of the 10th century | *"Naskh means 'copying', and it is the bookhand par excellence of the Arabic manuscript tradition."* *"When typography was adopted in the Arabic script world, Naskh formed the basis for most types intended for continuous reading."* Today it *"has become the default form of Arabic in most contexts, notably as a model for typography."* |
| Taʻlīq | Persian chancery | *"gives the impression of being suspended from above"* |
| Nastaʻlīq | definitive form late 14th century | *"the archetypal writing style of the Persianate world"*; *"In Iran and Pakistan Nastaʻlīq remains the preferred style for Persian and Urdu respectively"* |
| Dīwānī | Ottoman chancery, late 15th century | *"used at the Ottoman court (Dīwān) for official documents"* |
| Ruqʻah | 18th century, from Dīwānī | *"still commonly used in the region of the fertile crescent as the preferred hand for everyday use"*; compact proportions give *"a dark appearance"* |

The practical rule: **body text is Naskh**. Kufi is display and angular; Thuluth is titles
and monuments. That is a standards-cited basis for a font choice, and it bears on the UAE
Design System finding above, which puts Noto Kufi Arabic on body content. That is
arguably against ALReq's own account of what Kufi is for. Recorded as an observed tension
rather than a verdict: a Kufi-derived sans is a legitimate modern UI face, and "Kufi" in a
font name does not always mean the manuscript style. It is worth a second look before
copying that pairing.

### §7.3 Text spacing — stretching for emphasis is a real Arabic convention

> *"There are situations where Arabic text is stretched for reasons other than
> justification. Common instances include: In a heading, or a word on a street sign to
> make it more visible. Alongside a transcription, to make Arabic text the same width.
> **To mimic voiced emphasis or drawn out sounds.**"*

And the constraint: *"These instances do not correspond to letter-spacing in non-cursive
scripts, however."* Stretching *"is not usually equidistant between all characters."*

This is directly relevant to a tool for spoken scripts. Arabic's native way of writing
"sooooo", a drawn-out delivery or a stretched word for emphasis, is elongation of the
joining strokes, and the only in-text way to write it is repeated tatweel `U+0640`. The
tatweel finding above therefore needs qualifying: a run of tatweel in authored prose is
not always a formatting artifact, and in a script it may be the writer notating delivery.
A check should distinguish one or two tatweel scattered through a paragraph, which is a
paste artifact, from a run of several inside one word, which is deliberate emphasis. In
either case the honest action is "look here", never strip.

### §7.5 Lists and counters

*"Arabic script text may use special counter styles for lists, numbering headings, pages,
etc., based on Arabic script characters."* Gap #227 above confirms CSS `@counter-style`
now supports this and marks it FIXED in browsers, so localized list counters (abjad
numbering, Arabic-Indic digit counters) are available today via `list-style-type:
arabic-indic` and its siblings.

## The W3C Arabic Script Resources hub

**Verdict: CONFIRMED as a hub document whose topic list is wider than ALReq's; two of its
topics that a text tool would most want are empty of content, which is itself the finding.**

Source: **Arabic Script Resources**, W3C Group Note Draft, **19 March 2026**, editor
Richard Ishida, [https://www.w3.org/TR/arab-lreq/](https://www.w3.org/TR/arab-lreq/).
Editors' draft: [https://w3c.github.io/alreq/arab/](https://w3c.github.io/alreq/arab/).
Fetched 2026-09-03. Confidence: confirmed.

This is a hub rather than a spec: per topic it links requirements, GitHub discussions, test
results and CSS/HTML specs. Its topic list is wider than ALReq's, which makes it the best
available enumeration of everything Arabic text has requirements about.

- **§4** adds **4.4 Letterform slopes, weights, & italics** and **4.5 Case & character
  transforms**, neither of which appears in ALReq's table of contents.
- **§6 expands from ALReq's one subsection to seven**: 6.1 Phrase & section boundaries,
  6.2 Quotations & citations, 6.3 Emphasis & highlighting, 6.4 Abbreviation, ellipsis &
  repetition, 6.5 Inline notes & annotations, 6.6 Text decoration & inline features, 6.7
  Data formats & numbers.
- **§7 adds 7.6 Styling initials**, meaning drop caps.
- **§8 is an area ALReq does not cover at all, Page & Book Layout**: 8.1 General page
  layout & progression, 8.2 Grids & tables, 8.3 Footnotes, endnotes, 8.4 Page headers,
  footers, 8.5 Forms & user interaction.

**§4.5 Case & character transforms is marked "Not applicable."** That is a flat, useful
negative: Arabic has no case, so `text-transform: uppercase`, `lowercase` and `capitalize`
are meaningless on Arabic runs. Any tool that uppercases a label, a heading or a button
will do nothing to Arabic at best and mangle mixed content at worst. It is a real,
checkable UI rule.

**Honest limit, and it is significant.** §6.3 Emphasis & highlighting and §4.4 slopes,
weights and italics contain no substantive text in the hub; they only link out to Ishida's
per-language orthography notes. So this pass could **not verify from a W3C source how
emphasis is conventionally shown in Arabic**, meaning whether bold is idiomatic and
whether italic is ever right. Gap #218 above, which records that some schools slant left,
is at least a strong hint that Latin-style italic is wrong. The same absence applies to
§6.4 ellipsis and abbreviation conventions. These are real, named, open gaps, flagged
rather than guessed. Anyone building emphasis controls for Arabic should treat "does
bold or italic mean anything here" as an open question needing a native-typographer
answer.

### Per-language documents the hub points to

Arabic script is not one layout problem. The hub links per-language orthography notes for
Modern Standard Arabic, Persian, Fula, Hausa, Wolof, Sorani Kurdish, Sindhi, Kashmiri,
Urdu and Uighur, plus separate layout-requirement documents: **Urdu Layout Requirements**,
[https://w3c.github.io/alreq/arab-ur/](https://w3c.github.io/alreq/arab-ur/), and
**Uighur Layout Requirements**,
[https://w3c.github.io/alreq/arab-ug/](https://w3c.github.io/alreq/arab-ug/).

### Other resources it names

- Additional Requirements for Bidi in HTML & CSS,
  [https://www.w3.org/TR/html-bidi/](https://www.w3.org/TR/html-bidi/)
- Language Enablement Index, the cross-script index,
  [https://w3c.github.io/typography/](https://w3c.github.io/typography/)
- W3C type samples, [https://github.com/w3c/type-samples/](https://github.com/w3c/type-samples/),
  and r12a type samples,
  [https://github.com/r12a/typesamples/](https://github.com/r12a/typesamples/), which are
  real test corpora, usable for screenshot-diff testing of Arabic rendering
- System fonts list for the Arabic script,
  [https://r12a.github.io/scripts/fontlist/index.html?script=arab](https://r12a.github.io/scripts/fontlist/index.html?script=arab),
  which records which Arabic fonts are actually present on each OS
- W3C's own articles "Approaches to line-breaking" and "Approaches to full justification"
- A note that generic font families for Arabic styles (nastaliq, ruqa, kano, kufi) are
  under discussion, which is the CSS-level version of gap #276

## Fonts, fallback, and what breaks in browser rendering

**Verdict: MIXED — the standards-side gaps are confirmed; one widely repeated explanation
of why subset Arabic fonts break is disputed and was not verified either way.**

### The confirmed part

- **Gap #276: CSS cannot express "fall back to a Nastaliq font."** CSS Fonts 4 drafted a
  mechanism and browsers have not implemented it. Priority High, ONGOING. Urdu and Persian
  Nastaliq rendering on the web is therefore at the mercy of what the OS happens to
  install.
- **Gap #279: extended Arabic-Indic digit glyphs render wrongly** by default for Persian,
  Urdu and Sindhi. ONGOING.
- Ishida's system fonts list,
  [https://r12a.github.io/scripts/fontlist/index.html?script=arab](https://r12a.github.io/scripts/fontlist/index.html?script=arab),
  is the actual per-OS inventory, which is the honest way to pick a fallback stack.
- ALReq's own font-role finding above: body text is Naskh, and Kufi and Thuluth are
  display.
- The corpus already carries the Word-side font roles (Sakkal Majalla, Traditional Arabic,
  Simplified Arabic) in
  [`docx-export-typography-standards.md`](docx-export-typography-standards.md), not
  repeated here.

### The part flagged rather than asserted

A subsetting guide, "Font Subsetting by Language" at
[https://font-converters.com/guides/font-subsetting-by-language](https://font-converters.com/guides/font-subsetting-by-language),
fetched 2026-09-03 and lower tier as a commercial content site rather than a primary
source, states that an Arabic subset must retain `U+0600`–`U+06FF`, `U+0750`–`U+077F`,
`U+08A0`–`U+08FF`, **and** `U+FB50`–`U+FDFF` / `U+FE70`–`U+FEFF`, because *"Arabic letters
change shape based on position: isolated, initial, medial, final. These live in
`U+FB50-FDFF` and `U+FE70-FEFF`. A subset that excludes these will render Arabic text in
disconnected isolated forms."*

**The stated mechanism appears to be wrong, and this entry records that rather than
repeating the claim.** It contradicts the Unicode Standard's own account above: positional
forms are selected by GSUB lookups on glyph IDs, not by presentation-form codepoints, and
the standard says presentation forms *"should not be used in general interchange"* and
that *"it is not expected that every Arabic font will contain all of these forms."* The
symptom the guide describes, a badly subset Arabic font rendering disconnected isolated
letters, is real and well known. The likelier explanation is that the subsetter dropped
GSUB-reachable glyphs and layout features, which is why `pyftsubset` has an explicit
`--layout-features` option
([https://fonttools.readthedocs.io/en/latest/subset/](https://fonttools.readthedocs.io/en/latest/subset/);
see also fontTools issue #43 on aggressive versus conservative OTL removal,
[https://github.com/fonttools/fonttools/issues/43](https://github.com/fonttools/fonttools/issues/43)).
Confidence: the symptom is confirmed; the mechanism as that source states it is disputed
here and was not independently verified either way this pass. A build that subsets an
Arabic webfont should verify against real rendered text and keep layout features rather
than chase presentation-form ranges.

### Also unverified

- Whether the `unicode-range` split across multiple `@font-face` rules, the standard
  Google-Fonts-style optimisation, breaks Arabic shaping when a word's characters resolve
  to different font files. Mechanically it should, since shaping cannot cross a font
  boundary, but only forum-tier discussion was found and it could **not be verified**
  against a primary source. Flagged as a real risk to test, since it is a default of most
  webfont pipelines.
- Whether browsers actually show the `U+25CC` dotted circle for the invalid diacritic
  combinations Microsoft's spec defines. Microsoft-specific until confirmed in HarfBuzz.

## Found along the way

Citable things this pass turned up that sit outside its own question.

1. **W3C ships per-script layout-requirements documents for many scripts, and an index of
   them**: the Language Enablement Index,
   [https://w3c.github.io/typography/](https://w3c.github.io/typography/). If the studio
   ever adds a third content language, that index is the place to start rather than a web
   search. There are dedicated documents for Urdu and Uighur within the Arabic family
   alone.
2. **Real curated multilingual test corpora exist and are public**: W3C type samples,
   [https://github.com/w3c/type-samples/](https://github.com/w3c/type-samples/), and r12a
   typesamples, [https://github.com/r12a/typesamples/](https://github.com/r12a/typesamples/).
   These are honest fixtures for a screenshot-diff RTL suite, better than hand-written
   test strings, and directly usable by the Playwright `desktop-ar` project that
   [`rtl-chrome-hardening-and-logical-css.md`](rtl-chrome-hardening-and-logical-css.md)
   already names.
3. **Ishida's per-OS system font list**,
   [https://r12a.github.io/scripts/fontlist/index.html?script=arab](https://r12a.github.io/scripts/fontlist/index.html?script=arab),
   answers which Arabic font is actually installed on a Mac, Windows or Android device.
   It is the real basis for a fallback stack, for any script.
4. **HTML's `dirname` attribute exists** (W3C gap #216, now FIXED in browsers). It submits
   the user's actual typing direction alongside a form field's value, it is almost
   certainly unused in most apps, and it is the standards-blessed way to know which
   direction a user typed something in.
5. **CSS `@counter-style` for localized list counters is done** (gap #227 FIXED). A small,
   real capability most apps never use.
6. **UAX #15 guarantees normalisation stability across Unicode versions** for
   already-assigned characters, with the composition version fixed at Unicode 3.1.0. An
   NFC-normalised string stored today will normalise identically forever, which is useful
   for any content-hash or deduplication scheme.
7. **`U+FDFD ARABIC LIGATURE BISMILLAH…` is the widest character in Unicode** and lives in
   Presentation Forms-A. A single-character line-overflow hazard.
8. **Microsoft published a seven-level priority scheme for kashida placement** (per
   Smitshuijzen). Evidence that "where to elongate" is a solved, published ordering rather
   than taste. Worth locating the primary document if elongation ever matters.
9. **Arabic script word-spacing is historically recent.** ALReq dates its adoption in
   Arabic texts to the 16th to 18th centuries, which is context for why segmentation is
   imperfect.
10. **Material Design's script categorisation** ("Tall" scripts: Arabic, Hindi, Telugu,
    Thai, Vietnamese, at +1px and +0.1em) is a reusable first-party rule for any of those
    scripts, not only Arabic.
11. **The Dubai Design System commissioned a single typeface, "Dubai", that serves both
    Arabic and Latin at identical metrics.** A named precedent for solving bilingual type
    by font design rather than by per-script CSS overrides.
12. **ALReq notes a francophone versus anglophone regional split in which way rotated
    vertical Arabic runs.** A reminder that even one script has regional layout forks.

## What this pass could not verify / out of scope

- **Arabic language QUALITY checking** (readability, grammar, style, diacritization
  products) belongs to
  [`copywriting-studio-features.md`](copywriting-studio-features.md), which already
  records OSMAN, Qalam.ai and Mishkal. This pass deliberately covers encoding, layout and
  typography only.
- **Persian, Urdu and Uighur-specific layout.** Flagged as existing, with separate W3C
  documents named above, and not researched.
- **Vertical Arabic** (ALReq §3.1.1). Noted, not pursued.
- **Page and book layout** (arab-lreq §8: grids, footnotes, running heads, forms).
  Enumerated above, not researched in depth.
- **Quranic annotation marks.** The range and the DIAC4/DIAC5 codepoint lists are
  recorded, and each character's name was not individually transcribed.
- **UAX #14's line-break classes for `U+0640`, `U+061C`, ZWJ and ZWNJ.** Could not verify.
- **Reading-science evidence for an Arabic minimum size.** The studies exist and were
  located, and were not read.
- **Emphasis and abbreviation/ellipsis conventions in Arabic.** The W3C hub has the topics
  and no content; genuinely open.
- **HarfBuzz's own Arabic shaper documentation.** The shaping-complex-scripts page 404s,
  so the Microsoft spec stood in for it and browser-engine-specific behaviour is
  uncorroborated.
- **Whether NFKC fully round-trips every Arabic presentation form to its base letter.**
  Not tested.
- **Whether `unicode-range` font splitting breaks Arabic shaping.** No primary source
  found.

## Every lever a text tool has over Arabic, sorted by reach

Not a recommendation set: an inventory of what is within reach, derived from the findings
above. The levers split sharply into three tiers.

### Tier 1 — fully within a text tool's reach today (text-level, mechanical, verifiable)

| Lever | Basis |
| --- | --- |
| **Flag Arabic Presentation Forms** (`U+FB50`–`U+FDFF`, `U+FE70`–`U+FEFF`) in stored text | Unicode ch. 9 plus ALReq §5.1. A plain range test. The text looks right and is broken for search, wrapping and re-shaping. |
| **Flag tatweel `U+0640`** in stored prose, distinguishing a scattered artifact from a deliberate elongation-for-emphasis run | ALReq §7.2.6 plus §7.3 |
| **Flag ASCII `,` `;` `?` inside Arabic prose** (they should be `U+060C`, `U+061B`, `U+061F`), and do NOT flag `.` `:` `!`, which Arabic legitimately borrows | Ishida's orthography notes |
| **Flag invalid diacritic stacks**: two marks of one class on one base, or an above-mark plus a below-mark on one base | Microsoft Arabic script spec, DIAC1–DIAC8; confidence mixed on the browser symptom |
| **Show/hide diacritics as a view toggle** | 29LT's own ask; safe because marks are `Joining_Type = Transparent` |
| **Separate storage normalisation from search normalisation**: NFC for storage, and the orthographic folds (alef, hamza, yeh, teh marbuta, tatweel, harakat) for the search index only, never written back | UAX #15's *"must not be blindly applied"* plus the two-profile recommendation |
| **Insert `«` `»` rather than curly quotes for Arabic quotations**, because the angle quotes are `Bidi_Mirrored` and the curly ones are not | Ishida; gap #224 |
| **Digit family per project or deliverable rather than per language** (Morocco and Algeria use European digits), and swap `U+066B`/`U+066C` separators alongside the digits | ALReq §6.1 |
| **Never `text-transform` on Arabic**, since the script has no case | arab-lreq §4.5, *"Not applicable"* |
| **Preserve ZWNJ `U+200C` and ZWJ `U+200D`**, which are orthography rather than formatting: `تن‌ها` differs from `تنها` | Unicode ch. 9 plus Ishida |
| **Treat word counts and per-word features as approximate in Arabic**, since attached particles (و, ل, ب) break the whitespace assumption; UAX #29 and CLDR hold the real rules | ALReq §5.2 |

### Tier 2 — CSS-level, within reach but constrained by real browser gaps

| Lever | Constraint |
| --- | --- |
| **Do not justify Arabic**; use `text-align: start`. CSS can only stretch word spaces, which alone produces white rivers, and the five other ALReq mechanisms are unavailable | gap #225; Smitshuijzen |
| **More line height for Arabic.** Material's +0.1em is the citable figure; the size bump is contested | confirmed from several directions |
| **Never `letter-spacing` on Arabic**, since intra-word gaps exist only around right-joining letters | ALReq §4.3.7.1 |
| **Beware translucent highlights over Arabic**: dark patches at every join in Gecko and Blink | gap #221; ALReq §4.3.7.2 |
| **Beware `-webkit-text-stroke`** on Arabic captions and on-screen text, which cuts letters apart at the joins | gap #220; ALReq §4.3.7.3 |
| **Test inline marks per engine.** A `<span>` around part of a word breaks cursive shaping, and it is still failing in WebKit as of March 2026 | gap #222; ALReq §4.3.7.4 |
| **No `hyphens: auto` and no `overflow-wrap: break-word`** for Arabic | ALReq §7.1; UAX #14 |
| **`font-style: italic` is questionable on Arabic**, since some schools slant left and CSS has no control | gap #218 |
| **Body face should be Naskh-derived**; Kufi and Thuluth are display styles | ALReq §4.1.1.2 |
| Only four OpenType features are honest user controls: `liga`, `dlig`, `cswh`, `calt` | Microsoft script spec |
| Localized list counters are available (`@counter-style`, gap #227 FIXED) | gap analysis; ALReq §7.5 |

### Tier 3 — genuinely out of reach in a browser, and worth saying so plainly

Kashida justification with priority placement. Swash-based justification. Baseline
stretching. Diacritic position adjustment. Nastaliq font fallback. Arabic italic slant
direction. Independent styling of dots and accents. Each is a named W3C gap or a 29LT
proposal. A tool claiming any of these in a browser is claiming something the standards
body says does not exist yet.

---

## Addendum, checked 2026-09-04 — emphasis, slant direction, and the control CSS grew

This pass was sent to settle one question — what to do about Italic on Arabic text — and it
closes an open question this entry itself flagged. Sources were read by `git clone`, not by
fetching: every external host except GitHub refuses this environment's egress, so the specs and
the shipping code below are source, not summaries.

### The open question this entry flagged is answered, and the answer is one sentence long

This entry recorded that it *"could not verify from a W3C source how emphasis is conventionally
shown in Arabic"*, because the W3C Arabic Script Resources hub's §6.3 Emphasis & highlighting and
§4.4 letterform slopes carry no substantive text. The document that hub points at does have an
answer.

**Richard Ishida, "Arabic orthography notes" v32** (`r12a/scripts`, gh-pages branch, updated
26 April 2026, cloned and read 2026-09-04):

- §Emphasis, in full: *"Emphasis can sometimes be expressed by stretching the baseline of one or
  more words."* It names no other mechanism, and it never mentions italic or bold.
- §Italics & oblique: *"Arabic text does use slanting letters. In some cases the letters may be
  slanted to the left."*

So the only W3C-adjacent answer for Arabic emphasis is **baseline stretching** — which the studio
has already refused for a different and still-good reason (gap #225: CSS cannot do Arabic
justification, and Reading grades every shipped desktop kashida implementation as breaking
non-baseline joins).

### Gap #218 is no longer flatly ONGOING — CSS Fonts 4 grew the control

This entry records gap #218, *"Controls needed for italic slant direction"*, as ONGOING with no
control in CSS. The **CSS Fonts Module Level 4 Editor's Draft** (`w3c/csswg-drafts`, read
2026-09-04) now defines two `font-style` keywords, verbatim:

> **left** — Matches against a font that is labeled as an italic face, with a positive
> (clockwise) slant; or an oblique face with positive slant, if one does not exist.
>
> **right** — Matches against a font that is labeled as an italic face, with a negative
> (counter-clockwise) slant; or an oblique face with negative slant, if one does not exist.

The changelog confirms both as recent: *"Add left and right to font-style descriptor (Issue
9392)"* and the matching property entry.

**Two caveats, both load-bearing.** The keyword names describe the *writing direction the slant
serves*, not which way the glyph leans — `left` is the *clockwise*, right-leaning one, which
reads backwards until you notice it is named for LTR text. And these keywords **match** an
existing face; they do not request a synthesised slant in a chosen direction, so with no Arabic
italic face installed they change nothing. Browser support was not verified.

The spec also warns that the OpenType axis disagrees with CSS's sign: *"the OpenType `slnt` axis
is defined with a positive angle meaning a counter-clockwise slant, the opposite direction to
CSS."*

### What CSS says about synthesis, which is what the studio was actually shipping

Same source, on `font-style: italic`: *"The angle and direction of slant is unspecified."* On
synthesis: *"It is always better to use an actual oblique font rather than rely on a synthetic
version"*, with a note that *"fonts that support a mixture of scripts will sometimes omit specific
scripts, such as Arabic, from the set of glyphs supported in the italic face."*

### The left-slant consensus, and the counter-example kept

Designed Arabic slanted faces lean **left**: Adobe Arabic Italic, 29LT Baseet Slanted, and the
Persian tradition, where the term is *Iranic* rather than italic (Roozbeh Pournader; also in
Ishida's specimen). Typographica's review of **29LT Baseet Slanted** (Pascal Zoghbi / 29Letters
with Ben Wittner and Swiss Typefaces, 2016) records that 29LT declined to call it an italic
because *"the stylistic concept of italics does not exist in Arabic"*, that it is *"drawn with the
pen inclined to the left"*, that *"usually, the Arabic equivalent to italics is bolded or
underlined"*, and that slanting Arabic to match italicised Latin is *"a practice … usually frowned
upon by Arabic language experts"*.

**Kept because it disagrees:** Khaled Hosny's Al-Ahram specimen is *forward*-slanted. It is a
printing-history observation about a display face, not a rule about emphasis, and it is the
nearest thing found to a case for the right lean.

### Found along the way

- **ALReq's glossary gives Arabic's own word for italics: مَائِل** *(mā'il)*, "leaning".
- **The Amman rebrand used a ruq'ah family *as* an italic face** — the only concrete instance
  found of the "a different writing style instead of a slope" answer, and the shape any future
  Arabic emphasis face in this studio would take.
- **W3C's unwritten ALReq section lists "Misuse of generic font styles" as a problem in its own
  right**, which is the category the studio's synthetic oblique fell into.

### Honest limits of this addendum

`curl` is egress-blocked here for every host except GitHub, and `api.github.com` is intercepted,
so the gap #218 issue thread itself is unreadable and the 29LT foundry's own page (`blog.29lt.com`)
returned 403. The Typographica quotations are a fetch summariser's reading of the review, not a
byte-level transcription, and the review is a critic writing about a foundry rather than the
foundry itself — **this is the one citation here that should be re-verified against the original
before it is quoted anywhere load-bearing.** The specs, Ishida's notes and the BBC code below were
read as source.
