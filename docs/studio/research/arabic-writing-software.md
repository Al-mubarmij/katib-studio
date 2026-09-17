# The software people actually write Arabic in — what it ships for an Arabic writer

**Provenance:** claude-opus-5 · subagent · 2026-09-03

**Index summary (moved from `INDEX.md` 2026-09-17, ADR 0154's one-line-per-entry rule; text unchanged):** a DISCOVERY pass on what shipping software gives an Arabic writer: Word’s RTL set and Arabic proofing, Google Docs’ near-absence, InDesign’s 23 controls and Reading’s verdict on kashida, Shamela and Turath, keyboards and diacritization, and what Scrivener and Obsidian get wrong. Its full summary sits inside the entry. Checked 2026-09-03.
**Index summary (moved from `INDEX.md` 2026-09-04, ADR 0154's one-line-per-entry rule; text unchanged):** A 2026-09-04 addendum adds the BBC `simorgh` precedent — the one shipping product that keeps the italic element and drops the slant on Arabic, with a committed snapshot — and the negative finding that nobody disables the control. Checked 2026-09-03, addendum 2026-09-04

**Index summary (moved from `INDEX.md` 2026-09-05, ADR 0154's one-line-per-entry rule; text unchanged):** a DISCOVERY pass on what shipping software gives an Arabic writer: Word's RTL set, three kashida levels and three-strictness Arabic proofing, and a Find that can search with or without kashidas, hamza carriers and diacritics; Google Docs' near-absence of Arabic controls; LibreOffice CTL; InDesign's 23 Arabic controls, and the University of Reading's assessment that every shipped kashida implementation breaks Arabic's non-baseline joins (Photoshop's does nothing at all); Shamela and Turath, where the deepest Arabic tooling lives; Ghalatawi, AyaSpell, Adawat, Qalam.ai, Sahehly; Mellel and Nisus; what Scrivener and Obsidian get wrong; keyboards and Arabizi transliteration input; Mishkal diacritization; the bolt-on RTL extension market as an ecosystem signal; ʿarūḍ analysis software; Immersive Reader's Arabic coverage.

_The 2026-09-04 addendum below was written in the main session, same model._

**Date checked: 2026-09-03.** Discovery research (WebFetch/WebSearch against first-party
vendor and project documentation wherever it could be retrieved; aggregated, encyclopaedic
and practitioner sources are labelled as such). This is a DISCOVERY pass reported whole: it
records what real, shipping software gives an Arabic writer, including product families and
features nobody asked about. It is not a proposal and not a mapping onto this studio's code;
that mapping is written separately, after this file. Per the discovery-research rule
(CLAUDE.md, owner directive 2026-08-23), the pass carried no expected-answer list, and where
a source could not be retrieved the gap is named rather than guessed at.

## The question

What Arabic-specific features do the products people actually write Arabic in ship? The
scope taken was wide: the general word processors (Word, Google Docs, Pages, LibreOffice),
the layout tools (InDesign, Illustrator), the Islamic and classical-text software where
Arabic tooling is oldest, the Arabic spelling and grammar market, the dedicated multilingual
word processors (Mellel, Nisus), the writing apps Arabic authors reach for and how those
fail them, keyboards and input methods, diacritization as software, the market in bolt-on
RTL fixes, Arabic poetry analysis, and read-aloud tooling. The question asked for the
inventory and the shape of each control, not for a recommendation.

## Method note

Corpus-first, per the research rule. The entries read before any search, and cited here
rather than re-bought:

- [`docx-export-typography-standards.md`](docx-export-typography-standards.md) — Word's
  Numerals setting and its inverted labels; the `w:bidi` paragraph property against the
  `w:rtl` run property; the Windows Arabic font roles; Arabic reading visually smaller than
  Latin at the same point size.
- [`rtl-and-localization.md`](rtl-and-localization.md) — the CLDR numbering systems `latn`,
  `arab` (U+0660–U+0669) and `arabext` (U+06F0–U+06F9), each a contiguous ten-codepoint
  block; the two mechanically checkable bidi hazard classes (UAX #9's twelve `Bidi_Control`
  characters, and the un-isolated strong-LTR run inside RTL-dominant text); the rule that UI
  mirrors on the display language and never on the content's direction.
- [`register-and-language-variety.md`](register-and-language-variety.md) — the BCP 47 Arabic
  variety subtags `ar`, `arz`, `apc`, `afb`, `ary`.
- [`copywriting-studio-features.md`](copywriting-studio-features.md) — the OSMAN Arabic
  readability metric; Qalam.ai as a shipped Arabic checker; Mishkal, Farasa and Shakkala as
  the named diacritizers; memoQ and Trados QA checks being language-agnostic.
- [`transliteration-and-romanization.md`](transliteration-and-romanization.md) —
  transliteration is not pronunciation.
- [`mobile-text-editing-and-rtl.md`](mobile-text-editing-and-rtl.md) — the keyboard accessory
  bar as the converged mobile formatting pattern; the keyboard's own language switcher
  deciding the caret in practice.
- [`toolbars-and-formatting-controls.md`](toolbars-and-formatting-controls.md) — the
  formatting-toolbar order the studio follows is Google Docs' order, not an industry core.

What the corpus lacked, and this pass went after: the per-product Arabic feature inventories.
Which items Word and Docs add when an RTL language is enabled, LibreOffice's Complex Text
Layout stack, InDesign's Middle Eastern control set, the dedicated Arabic word processors,
the Islamic-text software, the spellchecker landscape, the input methods, and how the
writing apps behave in Arabic.

Two corpus claims came back with discrepancies, flagged below rather than resolved: Word's
numerals setting is "Numerals" in the corpus and "Digit substitution" in Microsoft's own
archived blog, and Qalam.ai's red/blue/yellow colour code, recorded in the corpus from a
search summary, was not stated on the site as fetched this pass.

## Microsoft Word

**Verdict: CONFIRMED — the deepest Arabic feature set of any general word processor, and the
only one that ships named Arabic orthographic conventions as proofing options.**

### The RTL set Microsoft documents

Source: [Using right-to-left languages in Office](https://support.microsoft.com/en-us/office/languages/using-right-to-left-languages-in-office),
first-party, fetched 2026-09-03.

File ▸ Options ▸ Language carries an **Add a Language** button and a **Choose Editing
Languages** table, and Microsoft's own word for what you add is *dialect*: Office's list is
per-country Arabic (Arabic (Egypt), Arabic (Saudi Arabia)), never one undifferentiated
Arabic. Keyboard-layout switching sits with the OS, through the Windows language bar and
Alt+Shift.

Two ribbon buttons, **Left-to-right** and **Right-to-left**, sit in **Home ▸ Paragraph**
beside the alignment controls; in OneNote the pair hides under the Paragraph Alignment arrow.
Access and Excel expose a **Context** direction value that resolves from the first
character's language, which is the first-strong-character rule of HTML `dir="auto"` shipped
as a named user-facing option value.

The substantive item is Find and Replace. Microsoft states Find can search RTL strings, and
**characters with or without kashidas**, **Alef Hamzas**, and **diacritics**. A search that
normalizes away tatweel, hamza-carrier variation and tashkeel is the Arabic
search-normalization problem, and Word ships it as search options rather than as a transform
applied to the text.

### Kashida justification: three named levels, not a slider

Sources: [Microsoft Globalization — Text justification](https://learn.microsoft.com/en-us/globalization/input/text-justification)
(first-party) and [Word 2003 documentation — Specify kashida length in Arabic text](https://documentation.help/MS-Office-Word-2003/wdhowbidiSpecifyKashidaLength.htm)
(mirrored first-party help, lower tier), both fetched 2026-09-03.

Microsoft defines kashida as "character elongation used in Arabic script to increase the
length of the line connecting characters. It doesn't affect the sound or the meaning of the
word, just the appearance." The character is ARABIC TATWEEL U+0640.

The three levels sit **in the Alignment dropdown of the Paragraph dialog** (Format ▸
Paragraph ▸ Indents and Spacing ▸ Alignment), alongside Left, Centered, Right and Justified,
not in a separate Arabic panel. **Justify Low** "lengthens kashidas slightly" and is what the
toolbar Justify button applies; **Justify Medium** sits between; **Justify High** "uses wider
kashidas than Justify Low" in Microsoft's wording. Manual kashida entry is **Shift+J** between
two Arabic characters on an Arabic keyboard.

Justification in Arabic is a stretching problem rather than a spacing problem, and the
shipped form is an enumeration of three named values rather than a continuous control.

### The full bidirectional inventory

Source: [Bidirectional Features in Microsoft Word](https://learn.microsoft.com/en-us/archive/blogs/office_global_experience/bidirectional-features-in-microsoft-word),
first-party archived Microsoft blog, fetched 2026-09-03. Confirmed, with the caveat that the
ribbon paths are 2007-era wording; the features persist, the paths have drifted.

**Word Options ▸ Advanced ▸ "Show document content"** holds three bidi items. **Digit
substitution** specifies the type of digits in a document, and is the setting the corpus
recorded as "Numerals". **Colored diacritics** is a checkbox plus a "Use this color for
diacritics" picker, so Word renders Arabic tashkeel in a colour different from the letters. **Document view** overrides the whole
document to RTL or LTR.

**Section direction** (Page Layout ▸ Page Setup ▸ Layout) changes text flow, column flow and
line-numbering direction, and appears again as a checkbox in Page Setup ▸ Columns ▸ More
Columns. **Gutter
position** (Page Layout ▸ Page Setup ▸ Margins) sets the binding edge, because an Arabic book
binds on the right. **Table direction**, a field in Table Properties, reverses the flow of
cells, which the corpus otherwise treats as inherited CSS behaviour.

The **Font dialog's Complex scripts section** (Home ▸ Font ▸ dialog launcher) carries a
second, parallel font, size and style triple for complex-script text, so Word models a run as
having two fonts and a bilingual paragraph gets the right face for each script.

**Insert ▸ Symbol ▸ More Symbols** offers ZERO WIDTH NON-JOINER (U+200C) and ZERO WIDTH
JOINER (U+200D) as insertable characters, with **Ctrl+Shift+2** and **Ctrl+Shift+1** on an
Arabic keyboard; joining behaviour is overridable by hand. Two macros, **RtlRun** and
**LtrRun**, mark a run's direction.

### Arabic proofing: three named strictness rules, orthographic rather than lexical

Sources: [Options.StrictInitialAlefHamza (Word VBA)](https://learn.microsoft.com/en-us/office/vba/api/word.options.strictinitialalefhamza)
and the [Word Options object property index](https://learn.microsoft.com/en-us/office/vba/api/word.options),
first-party, fetched 2026-09-03; the checkbox labels and dialog location from a mirror of the
Office Online help topic
["Check spelling using Arabic strict spelling rules"](https://promisestoread.blogspot.com/2018/03/check-spelling-using-arabic-strict.html),
lower tier. The existence of the three settings is first-party confirmed, since
`StrictInitialAlefHamza`, `StrictFinalYaa` and `StrictTaaMarboota` all appear in Microsoft's
own Options index. **Mixed confidence on the exact checkbox wording and the defaults**, which
come from the mirror only.

File ▸ Options ▸ Proofing carries three Arabic-only checkboxes:

1. **"Arabic: Strict initial alef hamza"** — flags a word beginning with a bare alef that
   should carry a hamza (أ or إ against ا). Off by default per the mirror. Microsoft's VBA
   text: "True if the spelling checker uses spelling rules regarding Arabic words beginning
   with an alef hamza."
2. **"Arabic: Strict final yaa"** — flags a word ending in alef maqsura (ى) where yaa (ي) is
   correct. On by default per the mirror.
3. **"Arabic: Strict taa marboota"** — flags a word ending in haa (ه) where taa marbuta (ة)
   is correct. On by default per the mirror.

These are not dictionary lookups. They are named, toggleable orthographic conventions where
Arabic writing genuinely varies and where the "error" is a convention choice. Word neither
corrects them silently nor merges them into one "Arabic spelling" switch, and it ships two on
and one off.

Further Arabic and bidi settings in Microsoft's first-party Options index:

| Property | What it governs |
| --- | --- |
| `ArabicMode` | Mode of the Arabic spelling checker (`WdAraSpeller`; `wdInitialAlef` ignores the alef-hamza rule). |
| `ArabicNumeral` | Numeral style for an Arabic-language document (`WdArabicNumeral`; Microsoft's printed example value is `wdNumeralHindi`). Corroborates the Digit substitution finding with a first-party enum name. |
| `ShowDiacritics` | Whether diacritics render at all. |
| `UseDiffDiacColor`, `DiacriticColorVal` | The coloured-diacritics pair: a boolean and the colour value. |
| `DocumentViewDirection` | Whole-document RTL or LTR view. |
| `CursorMovement` | Visual against logical caret movement through bidirectional text. `wdCursorMovementVisual` means "the insertion point progresses to the next *visually* adjacent character." |
| `IgnoreMixedDigits` | Proofing behaviour over runs mixing digit families. |
| `AddBiDirectionalMarksWhenSavingTextFile` | On save-as-plain-text, insert the Unicode bidi marks so the file re-reads correctly. |
| `AddHebDoubleQuote`, `StrictRussianE`, `SpanishMode` | Non-Arabic siblings, showing the per-language strictness rule is a general Word idiom rather than an Arabic special case. |

`AddBiDirectionalMarksWhenSavingTextFile` answers the corpus's open question about what
isolates a mixed-direction run in a plain-text file with no markup: Word writes the control
characters in for you, behind an option.

### Microsoft Editor in Arabic

Source: [Editor's spelling, grammar, and refinement availability by language](https://support.microsoft.com/en-us/office/editor-s-spelling-grammar-and-refinement-availability-by-language-ecd60e9f-6b2e-4070-b30c-42efa6cff55a),
first-party, fetched 2026-09-03.

Arabic carries all three Editor tiers, spelling, grammar and writing refinements, and is one
of the languages marked for context-sensitive spell checking. The page does not enumerate
which refinements Arabic gets, stating only that "Not all languages have the same sets of
refinements" and linking a per-language downloadable Word document that was not retrieved.
Against the corpus's finding that no Arabic headline scorer or cliché detector exists in the
copywriting-tool market, Arabic does get refinement-tier suggestions inside Word.

## Google Docs, Sheets and Slides

**Verdict: CONFIRMED, and the finding is the thinness — Google ships direction and nothing
Arabic-typographic at all.**

Source: [Edit & view text from right to left](https://support.google.com/docs/answer/65166?hl=en&co=GENIE.Platform%3DDesktop),
Google Docs Editors Help, first-party, fetched 2026-09-03.

The complete list: an **"Always show right-to-left controls"** checkbox in account-level
Settings, applying across Docs, Sheets and Slides at once; a **Paragraph direction** toolbar
button, labelled exactly that, in the Docs toolbar and the Slides format toolbar; **Column
order**, right-to-left or left-to-right, at Format ▸ Table ▸ Table properties, doing the same
job as Word's Table direction; a whole-sheet **Direction** button and a separate **Cell
direction** button in Sheets; and automatic switching on typing in Sheets, which "will
automatically change the text direction to right-to-left… It will switch back if you start to
type in a left-to-right language."

The RTL controls are hidden by default and surface automatically when a document contains RTL
text or the user types in an RTL language, with the preference existing to pin them on. What
Google does not ship: kashida control, diacritic colouring, digit substitution, Arabic
strictness rules, a complex-script font pair, a visual-or-logical caret setting, or any
documented direction shortcut. The shipped set is direction at paragraph, cell, sheet and
table-column scope.

## Apple Pages

**Verdict: CONFIRMED — thinner still than Google's, with two conditional-availability rules
worth keeping.**

Sources: [Use bidirectional text in Pages on Mac](https://support.apple.com/guide/pages/use-bidirectional-text-tan297cf5754/mac)
and [Format tables for bidirectional text in Pages on Mac](https://support.apple.com/guide/pages/format-tables-for-bidirectional-text-tan3ac4e1b94/mac),
first-party, fetched 2026-09-03.

The **Paragraph Direction** button sits in the Format sidebar under Text ▸ Style, inside the
**Alignment** section, so Apple treats direction as a kind of alignment. Apple's own
description: "The insertion point moves to the other side of the document or object, and the
paragraph direction changes." With a mixed selection, "the paragraphs are formatted to match
the first paragraph in the selection." Direction carries to the next paragraph on Return.

A **Table Direction** button sits at the bottom of the Format sidebar's Table tab and
reverses "header rows, column order, and elements", with **Format ▸ Table ▸ Reverse Table
Direction** as the menu equivalent. Apple's documentation states there is no keyboard
shortcut for either.

Apple states two conditional rules: the Paragraph Direction button appears only if an RTL
language is in the device's preferred-language list, and "the default direction of text in
table cells is based on the current keyboard." The second corroborates the corpus's mobile
finding that the keyboard rather than the text decides direction, here as a documented
desktop behaviour.

## LibreOffice Writer and Complex Text Layout

**Verdict: CONFIRMED — one master switch gates everything, and LibreOffice is the only
product in this pass with input-time sequence checking and with documented direction
shortcuts.**

Sources: [Languages Using Complex Text Layout — LibreOffice Help](https://help.libreoffice.org/latest/he/text/shared/guide/ctl.html)
and [Getting Started Guide 26.2, Chapter 12 — Configuring LibreOffice](https://books.libreoffice.org/en/GS262/GS26212-ConfiguringLO.html),
first-party project docs, fetched 2026-09-03. The dedicated CTL options help page at
`help.libreoffice.org/6.1/he/.../01150300.html` is blocked by robots.txt; the Getting Started
Guide carries the same option table.

Everything is gated behind **Tools ▸ Options ▸ Languages and Locales ▸ General ▸ "Complex
text layout (CTL)"**, and the CTL languages named are Hindi, Thai, Hebrew and Arabic. With it
enabled a Languages and Locales ▸ Complex Text Layout page appears.

**Sequence checking** carries three options: **Use sequence checking** ("Enables sequence
input checking for languages"), **Restricted** ("Prevents the use and the printing of illegal
character combinations") and **Type and replace** ("allows typing and replacing of
characters"). This is an input-time validity check on character sequences, a rule that some orderings of
base letter plus combining marks are not legal and that the editor can refuse or repair at the
keystroke. No other product in this pass has anything named like it; its documented origin is
Thai, but it operates over the CTL class that includes Arabic.

**Cursor control** is a labelled radio pair: **Logical** ("Using the Right Arrow key moves the
text cursor towards the end of the current text") and **Visual** ("Using the Right Arrow key
moves the text cursor in the right-hand direction").

**General options ▸ Numerals** carries **Arabic** ("all numbers are shown using Arabic
numerals. This is the default"), **Hindi** ("all numbers are shown using Hindi numerals") and
**System**. LibreOffice uses the identical inverted naming Word uses, so "Arabic" means the Western
shapes 0 1 2 3 and "Hindi" means the Arabic-Indic shapes ٠ ١ ٢ ٣. The corpus had flagged this
for Word; two independent vendors with the same labels makes it a shared industry convention
rather than a Microsoft quirk. LibreOffice omits `arabext`, the Persian and Urdu shapes.

**Direction shortcuts** are documented here and nowhere else in the pass. Ctrl+Shift+D, or
Ctrl+Right Shift, sets a right-to-left paragraph; Ctrl+Shift+A, or Ctrl+Left Shift, sets
left-to-right. "The modifier-only key combinations only work when CTL support is enabled."
The Ctrl-plus-side-of-keyboard pairing maps the physical side of the keyboard to the text's
direction.

Documented behaviours rather than controls: embedded Western runs stay LTR inside RTL flow;
arrow-key meaning reverses with direction, so Right Arrow moves toward the text end; and
multi-column layouts reverse column order, making the first column the rightmost.

The same page documents two Thai behaviours worth carrying. Justified Thai paragraphs
**stretch characters rather than word spaces**, which is the kashida mechanism appearing in a
second script. Delete, Backspace and the arrow keys operate on **whole composite characters**
rather than codepoints, which is the grapheme-cluster principle shipped as caret behaviour
rather than as counting.

## Adobe InDesign

**Verdict: CONFIRMED — the deepest Arabic tooling in mainstream software by a wide margin,
and independently graded as still not solving Arabic justification.**

### The control inventory

Source: [Arabic and Hebrew features in InDesign](https://helpx.adobe.com/uk/indesign/using/arabic-hebrew.html),
first-party, fetched 2026-09-03. Adobe's own taxonomy is seven headings; the shipped control
list is far longer.

| # | Feature | Path | Values and notes |
| --- | --- | --- | --- |
| 1 | Adobe World-Ready Paragraph Composer | Window ▸ Paragraph ▸ panel menu | A separate line-breaking engine. Arabic shaping is a composer you switch the paragraph to, not a font setting. |
| 2 | Paragraph direction | Paragraph panel | Paragraph scope. |
| 3 | Character Direction | Character panel menu | Default / Left-to-Right / Right-to-Left. Direction as a character-level attribute, a scope no word processor in this pass offers. |
| 4 | Story Direction | Window ▸ Type & Tables ▸ Story panel | Whole-story flow, "positioning the first column on the right for RTL." |
| 5 | Insert Kashida | Paragraph panel dropdown | None / Short / Medium / Long / Stylistic. Five values against Word's three. |
| 6 | Kashidas | Character panel menu | Kashida on or off for a selected run. |
| 7 | Justification Alternates | Window ▸ Paragraph ▸ panel menu ▸ Justification | Fills the line using alternate glyph forms rather than stretching. |
| 8 | Justification Alternate | Window ▸ Character ▸ panel menu | Per-character opt-in to the same. |
| 9 | Ligatures | Character panel menu; Character ▸ OpenType ▸ Discretionary Ligatures | Standard against decorative. |
| 10 | Adjust Horizontal / Vertical Diacritic Position | Character panel, two numeric fields | The position of a tashkeel mark relative to its base letter as a user-adjustable numeric offset. Nothing else in this pass exposes it. |
| 11 | Change Arabic Diacritic Color | Edit ▸ Find/Change ▸ Query list | Recolours diacritics as a saved find/change query rather than a preference. |
| 12 | Digits | Character panel (Ctrl+T) | Arabic / Hindi / Farsi. The same inverted naming as Word and LibreOffice, plus Farsi for the `arabext` shapes the other two omit. |
| 13 | Use Native Digits when typing in Arabic Scripts | Edit ▸ Preferences ▸ Advanced Type | An input-time behaviour, separate from the display setting. |
| 14 | Transliteration tab in Find/Change | Edit ▸ Find/Change | Converts digits between the Arabic, Hindi and Farsi systems as a find-and-replace operation. Bulk numeral-family conversion, distinct from display. |
| 15 | Hyphenation Settings | Paragraph panel menu | Letter minimums, hyphenation zone. |
| 16 | Insert Special ME Character | Character panel menu | A dedicated Middle-Eastern character inserter (Hebrew apostrophes, Maqaf and others). |
| 17 | Table Direction | Table ▸ Insert Table dialog ▸ Direction; Table panel (Shift+F9) LTR/RTL icons for existing tables | Direction chosen at table creation, not only afterwards. |
| 18 | Preferences ▸ Right to Left | Edit ▸ Preferences | A whole preferences page for RTL. Two named settings: force neutral character direction per keyboard input, and Cursor Control (Visual or Logical). |
| 19 | Page-numbering styles | Layout ▸ Numbering & Section Options ▸ Style | Arabic Abjad, Alef-Ba-Tah, Hebrew Biblical Standard, Hebrew Non-Standard Decimal. Abjad numerals, letters used as numbers, are a genuine Arabic numbering tradition shipped as a list style. |
| 20 | Indicate Writing Direction | Edit ▸ Preferences ▸ Story Editor Display | Renders the cursor as a direction-indicating arrow while composing. |
| 21 | Binding direction | Document setup | RTL documents bind on the right edge. |
| 22 | Glyphs panel | Window ▸ Type & Tables ▸ Glyphs | Not Arabic-specific, but load-bearing for a script with many contextual and swash forms. |
| 23 | Copy/paste from Microsoft Word | — | Adobe documents this as its own topic, so Word-to-InDesign Arabic paste is a known-hazardous path with its own guidance. |

Item 20 is the cheapest answer found anywhere to "which way will my next character go", which
the corpus's caret entry names as the hard bidi problem.

### How well any of it works: an independent academic assessment

Source: [On Arabic justification, part 2 — software implementations](https://research.reading.ac.uk/typoarabic/on-arabic-justification-part-2-software-implementations/),
University of Reading TypoArabic research project, fetched 2026-09-03. An expert secondary
source and a scholarly critique, not vendor documentation. It grades implementations rather
than listing them, which makes it the most valuable single source in the pass.

**InDesign 15** carries the five documented kashida widths plus four the article names as
undocumented: Arabic (Legacy), Justification Alternates (Naskh), Stylistic Flat Kashidas and
Flat Kashidas. Its verdict is that Justification Alternates (Naskh) is the most functional
method, selectively activating glyph variants based on the space left on the line. Even so,
all the methods "break the text when glyphs join anywhere else but along the flat baseline",
so kashida insertion severs the diagonal and stacked joins Arabic actually uses and leaves
straight bars.

**Illustrator 24** offers the same five paragraph-palette choices, lacks Justification
Alternates, and shows the identical contextual-alternate breakage. **Photoshop's** kashida
options "produce no change at all" and its justification is whitespace-only; its Justification
Alternates checkbox activates all alternates in a font regardless of line length, which
defeats the purpose. **Microsoft Word for Mac 16.32** inserts tatweel for Justify Low, Medium
and High, is "acceptable for full-width columns", "quickly reaches the limits" in narrow
columns, and breaks non-baseline joins as InDesign does.

**Apple Pages** with OpenType fonts mixes whitespace and tatweel, breaks contextual
alternates, and leaves "white gaps between glyphs that should appear to have continuous
connections". With AAT fonts (Farisi, Waseem) it "comes close to achieving satisfactory Arabic
text justification" using glyph variants, though tanwīn marks break the shaping. The older Apple
font technology does the Arabic job better than the modern cross-platform one.

**LibreOffice 6.3.3.2** has no user-selectable justification options at all: tatweel insertion
with OpenType fonts, whitespace-only with Graphite fonts such as Scheherazade and Awami
Nastaliq, and with AAT fonts "shaping only works in ragged-left setting".

**Web browsers**: "only justification through the variation of white spaces is consistently
available." CSS activation of Justification Alternates fails because all alternates are always
on rather than selectively used. For any browser-based writing tool this is the load-bearing
finding, and it says correct Arabic justification is not achievable in a browser today.

The article names alternatives outside the mainstream: **ArabTeX** (Klaus Lagally, since the
early 1990s), **SILE** (Simon Cozens), and SIL's **Graphite** font format, credited with "more
powerful shaping capabilities" and a built-in collision-avoidance algorithm. Its best-practice
exemplar is DecoType's **Mushaf Muscat**, combining kashida, alternates, swash variants and
whitespace variation.

### Adobe Illustrator

**Verdict: NOT VERIFIED independently.** The Illustrator help body would not render to a
fetcher on any locale path tried, including `/uk/` and the default. What is confirmed comes
from the TypoArabic assessment above: Illustrator ships the same five kashida values in the
paragraph palette and lacks Justification Alternates. Adobe's own page title confirms a
dedicated topic exists at
["Justify text using Kashida and hyphenation"](https://helpx.adobe.com/illustrator/desktop/design-with-text/fonts-and-scripts/justify-text-using-kashida-and-hyphenation.html),
of which only the title and meta description were retrievable. Recorded as a gap.

## Islamic and classical Arabic text software

**Verdict: CONFIRMED — the deepest Arabic-native ideas in this pass sit here, in citation
provenance and in parallel orthographic forms, rather than in the Western writing tools.**

### Al-Maktaba al-Shamela (المكتبة الشاملة)

Sources: [Wikipedia — Al-Maktaba al-Shamela](https://en.wikipedia.org/wiki/Al-Maktaba_al-Shamela)
(encyclopaedic, lower tier) and the product's own [advanced search page](https://shamela.ws/search)
(first-party), both fetched 2026-09-03. Confirmed for the search operators, mixed for the rest.

The operators documented on the product's own search page: `"…"` for an exact phrase (its
example, `"الضرورات تبيح المحظورات"`), `+` for a required term (`+شرح +قاعدة`), `-` for an
excluded term, and `( )` for grouping (`+(شرح الشرح معنى) +قاعدة`).

Filters cover category (Islamic creed, Quranic studies, hadith sciences, the four
jurisprudence schools, language sciences, literature, history, biographies, medicine,
general), author as a multi-select, book as a multi-select, and **century filtered by Hijri
centuries**, pre-Islamic through the 15th AH. The Hijri-century filter is the substantive
one: a date facet expressed in the Islamic calendar as a native primary axis rather than a
converted Gregorian one.

A genuine negative result: the advanced-search page does **not** expose diacritic-insensitivity,
hamza-form normalization, or root-based search as user options. Whether normalization is
applied silently instead of offered as a toggle is **unknown** and untested; recorded as an
open question rather than an assumption.

Also confirmed: a per-book **page-fidelity indicator**, an explicit flag stating whether the
digital page numbering matches the printed hardcopy edition, with a middle state for "pages in
correct order but not aligned the same way as the printed version". That is a
scholarly-citation integrity signal shipped as document metadata. Also per-book author,
publisher, place and year metadata; web, Android and iOS clients; excerpt copying.

### Turath (تراث, by Nuqayah)

Sources (first-party): [nuqayah.com/projects/turath](https://nuqayah.com/projects/turath) and
[janan.tech/projects/turath](https://janan.tech/projects/turath), fetched 2026-09-03.
Confirmed for what is stated.

An instant search engine (محرك بحث فوري) runs full-text across the corpus and narrows to one
book or author, with filters and advanced sorting. Over 7,500 books, drawn from the Shamela
collection. It operates offline (يعمل من غير شبكة), on web, iPhone and Android, positioned on
speed and light weight. **Books are linked to scanned manuscript images**, so the digital text
sits beside the photographed original page. Export runs to PDF and to Word with "phrase
control" (تحكم بالعبارة), with page-based citation. Semantic search using "a custom-trained
embedding model" for Arabic is stated as planned. Diacritics handling, fonts and typography
options are not documented and **could not be verified**.

The transferable idea is the citation-and-provenance pairing: the text, the scan of the printed
page it came from, and a page-accurate citation, in one reader. That is stronger than anything
the Western writing tools in this pass ship.

### Quran text software and the parallel-text-form pattern

Source: [Tanzil — Quran Text Types](https://tanzil.net/docs/quran_text_types), first-party
project documentation, fetched 2026-09-03.

Tanzil publishes the same text in six distinct orthographic forms and states the reason each
exists. The **Uthmani** script is "an old-fashion script used by the third Caliph, Uthman, to
produce the first standard quran manuscript", shipped as *Uthmani* (matching the Medina Mushaf)
and *Uthmani Minimal* (reduced diacritical marks). The **Simple / Imla'ei** script is "the
modern Arabic writing style which is currently in use", shipped as *Simple*, *Simple Plain*
(dropping the special phonetic notation for Ikhfa' and Idgham), *Simple Minimal* ("minimal
number of diacritics and symbols. Suitable for embedding in other texts") and *Simple Clean*
("without any diacritics or symbols. Suitable for easy search").

This is the cleanest statement of a general Arabic problem found in the pass. The same words
need different orthographic renderings for different jobs: display fidelity, embedding into
surrounding prose, searching. Tanzil ships them as separate named parallel texts rather than
computing one from another at read time.

Al-Mohaddith, Sakhr's Quran products and the qira'at-variant readers were not covered.

## Arabic spelling, grammar and correction tools

**Verdict: CONFIRMED — the Arabic error taxonomy is small and independently rediscovered, and
diacritization ships as a graded setting rather than a switch.**

### Ghalatawi: the error taxonomy from a real autocorrect library

Source: [github.com/linuxscout/ghalatawi](https://github.com/linuxscout/ghalatawi) (Taha
Zerrouki, tahadz.com), first-party repository, fetched 2026-09-03.

Ghalatawi corrects the errors Arabic writers actually make, and its own categorisation is the
useful part: **hamza forms** (أ / إ / ا); **missing dots**, on yeh (ي / ى) and on teh marbuta
(ة / ه); **letter confusion**, such as dad (ض) against dha (ظ); **punctuation spacing**; and
**typos**, including missing spaces. The repository's worked example is `اذا رحت الى الادارة
فى الضهيرة` corrected to `إذا رحت إلى الإدارة في الظهيرة`. Its mechanism is four approaches:
regex rules, incorrect-to-correct word lists, punctuation rules, typo handling. It began as an
autocorrect word list for LibreOffice and OpenOffice before becoming a Python library.

Ghalatawi's first two categories are exactly Word's three Arabic strictness rules: alef hamza,
final yaa, taa marbuta. An open-source Algerian NLP project and Microsoft's proofing team
arrived separately at the same short list.

### AyaSpell: the Hunspell Arabic dictionary

Source: [github.com/linuxscout/ayaspell](https://github.com/linuxscout/ayaspell) and its
[README](https://github.com/linuxscout/ayaspell/blob/master/README.md), first-party, fetched
2026-09-03. Confirmed for what is stated; **size and coverage could not be verified**, since
the README gives none.

This is the Arabic dictionary used by OpenOffice and LibreOffice, Firefox, Thunderbird,
AbiWord and gedit, which makes it the Arabic spellchecker essentially all free software runs
on. Built from Hunspell-format text sources via a Makefile into per-application bundles;
tri-licensed GPL, LGPL and MPL. The README names Arabic's morphological problem directly:
handling "infixes and circumfixes in the spellcheckers". Arabic words are built by inserting
patterns into roots, which a prefix-and-suffix affix engine like Hunspell's models awkwardly.

### Adawat: the Arabic text-operation catalogue

Source: [github.com/linuxscout/adawat](https://github.com/linuxscout/adawat) and its
[project page](https://adawat.sourceforge.net/index.php?content=english), first-party, fetched
2026-09-03. The closest thing found to an exhaustive inventory of operations you can perform
on Arabic text, transcribed whole:

- **Tashkeel (vocalization)**: vocalize text; suggest alternative vocalizations per word; strip
  unnecessary tashkeel from vocalized text; remove all harakat and shadda; compare manual
  against automatic vocalization.
- **Transformation**: romanize (Arabic script to Latin); arabize (transliterated Latin to
  Arabic script); reverse text direction; convert numerical values to word form; normalize
  letters; unshape Arabic letters.
- **Analysis**: morphological analysis; split into words and punctuation; classify words as
  nouns, verbs or stopwords; generate all word forms by affixation.
- **Extraction**: collocations; detect Arabic and Latin clauses in text; named entities;
  numbered clauses.
- **Other**: format poetry texts into columns; generate random text.

Four of those were not anticipated. Suggesting alternative vocalizations per word treats
diacritization as a set of candidates rather than one answer; comparing manual against
automatic vocalization is a diff between what the writer typed and what the machine would have
produced; detecting Arabic and Latin clauses names mixed-script segmentation as an operation;
and formatting poetry into columns serves Arabic verse, which sets in hemistich columns, a
layout convention with no Latin analogue. Unshaping reduces contextual presentation forms to
base letters.

Sibling projects on the same page: **Qutrub** (verb conjugation and inflection), **Radif**
(thesaurus and synonyms), **Tashaphyne** (light stemmer and morphological analysis) and
**PyArabic** (general Arabic text library).

### Qalam.ai

Source: [qalam.ai](https://qalam.ai/), first-party, fetched 2026-09-03. Feature list confirmed.
The red/blue/yellow colour code the corpus recorded **could not be verified**: the site as
fetched did not state it. Discrepancy flagged, not resolved.

Features as the product names them: **التدقيق اللغوي والنحوي** (spelling and grammar checking,
Arabic and English), **التشكيل** (automatic diacritization), **تحسين صياغة المصطلحات**
(terminology rephrasing for clarity), **ضبط الأسلوب** (style standardization), **التفقيط**
(*tafqit*, number-to-written-Arabic-words conversion for formal documents), **مكتبة النماذج**
(a customizable template library), **الترجمة** (Arabic–English translation), **مولّد العبارات
الذكي** (phrase generator), **ماسح النصوص** (OCR), **كاشف الاقتباسات** (plagiarism and
quotation detection), **تحليل الشعور** (sentiment analysis). Integrations named: Chrome,
Firefox, Safari and Edge extensions, plus Word, Outlook, Google Docs, Slides, Gmail, Slack,
LinkedIn, Twitter, Facebook and WordPress.

### Sahehly (صححلي), and the finding that diacritization is graded

Source: [sahehly.com/en](https://sahehly.com/en), first-party, fetched 2026-09-03. Confirmed.
Not on the brief's starter list; found while checking the landscape.

Its correction side covers spelling, grammar, punctuation, and **error explanation**, which
tells the writer why rather than only what. Worth noting against ADR 0004's stance: an
explanation is not a score.

Its diacritization side ships six named modes, and that is the substantive finding. **Full
Diacritic** adds "complete tashkeel to your Arabic text in one click". **Partial Diacritic**
adds essential marks such as tanween and shadda. **Case Ending Diacritic** marks word endings
only, which is *i'rab*, the grammatical case endings, and is exactly the part a reader-aloud
needs and a silent reader does not. **Mandatory Diacritic** adds essential marks "where clarity
matters", meaning only where the word would otherwise be ambiguous. **Fathatan / Selected
Shadda** is a narrower selection again. **Remove Diacritics** strips them.

Tashkeel is not a switch: it ships as how much and which marks. This extends the corpus's
[`pronunciation-guides.md`](pronunciation-guides.md) work, since the Arabic equivalent of a
pronunciation respelling is a selectively diacritized word, and the shipped convention for
choosing how much is a small named enumeration.

Sahehly's other Arabic-specific tools: a **Quranic Assistant** (search a word, see every
Quranic verse containing it), which is a quotation-verification tool inside a general writing
assistant; **Tafqit**; Arabic-to-English translation; an OCR image reader. Pricing, as a fact
rather than an endorsement: free at 1,500 characters a day; Premium at $8.99 a month for
100,000 words a month; Business custom, with sub-accounts, file upload and an API.

Tafqit is its own category. Two independent Arabic products, Qalam and Sahehly, ship "convert a
numeral into written-out Arabic words" as a headline feature, because Arabic number-words are
grammatically hard (gender polarity, case, agreement) and because contracts and formal
documents require the written form. No Latin-script writing tool in this pass has an
equivalent.

## Mellel and Nisus Writer

**Verdict: CONFIRMED for Nisus, which has the richest per-language model found; thin for
Mellel, where only marketing claims were retrievable.**

### Nisus Writer Pro

Source: [Nisus Writer Pro User Guide — Write in Multiple Languages](https://www.nisus.com/pro/help/Write-in-Multiple-Languages.html),
first-party, fetched 2026-09-03. The [Right-To-Left tips page](https://nisus.com/NisusWriter/Support/Tips/Right2Left.php)
timed out and was not retrieved.

The RTL languages Nisus names: Arabic, Aramaic, Hebrew, Ladino, Persian, Syriac, Yiddish,
Pashtun, Urdu.

Language can be set by four independent first-class routes: the Language palette in the Palette
Dock, a Language button on the Toolbar, a Language tag in the Status Bar, and language as an
attribute of a Character or Paragraph Style. Language here is a text attribute you style with,
not a document-wide mode.

**Insert ▸ Directionality Marker ▸ Reverse Direction Marker** and **▸ Left to Right Marker**
expose the Unicode bidi control characters as user-insertable menu commands. Nisus is the only
product in this pass that does this. Read beside the corpus's Trojan Source finding, where
invisible bidi controls are suspicious in prose, Word's save-time mark insertion and Nisus's
menu command name the legitimate uses a naive "flag every bidi control" check would
false-positive on: text out of Word or Nisus may carry deliberate, correct bidi marks.

The per-language settings are the most interesting part. **Keyboard switching** on entering a
language takes three named values: "Do not change", "Switch to last used", "Switch to chosen",
which lets the app drive the OS keyboard from the text's language. **Font switching** on
language change comes with an optional size adjustment, which is the shipped form of the
corpus's finding that Arabic reads smaller than Latin at the same point size. A **secondary
font as fallback** completes the set.

Also documented: a document-level direction dialog when a new RTL document is created;
paragraph direction preserved when mixing scripts; table direction via the Paragraph palette;
and the ruler itself flipping to match document direction. No ligature or diacritic controls
were found. Nisus's depth is in language attribution and font-and-keyboard automation rather
than typography.

### Mellel

Source: [mellel.com/mellel](https://www.mellel.com/mellel/), first-party, fetched 2026-09-03.
Confirmed but thin: the marketing page is the only source retrieved. Two claims, verbatim: "Use
multiple languages, script systems and writing directions within the same document, paragraph
or sentence", and "The best right-to-left support for Arabic, Hebrew and Syriac". The Syriac
mention is meaningful given Mellel's reputation with scholars of Semitic languages. No specific
control names **could be verified**; the granular feature documentation was not retrieved.

## The writing apps Arabic authors use, and what they get wrong

**Verdict: CONFIRMED — the minimum bar is a direction button in the formatting bar, and
several widely used tools miss it.**

### Scrivener

Source: [Literature & Latte forums — "As an RtL language writer I wish"](https://forum.literatureandlatte.com/t/as-an-rtl-language-writer-i-wish/50790),
fetched 2026-09-03. A user report with no official response in the thread, so it is a complaint
rather than a vendor statement, and lower tier.

An Arabic-writing user asked for two things, verbatim: "The option to flip the direction of the
program menus and views to show from right to left like in MS Word", and "The option to show the
direction format short cut on the format bar, like in MS Word and Google Docs". Posted
2020-07-19, no developer reply. The second ask is the one control Word, Docs, Pages and Slides
all ship and Scrivener does not.

### The general assessment

Source: [The Digital Orientalist — "Writing from right-to-left in a left-to-right digital world"](https://digitalorientalist.com/2022/06/24/writing-from-right-to-left-in-a-left-to-right-digital-world/),
fetched 2026-09-03. An expert-practitioner blog from a specialist digital-humanities
publication, lower tier than vendor documentation.

Visual Studio Code is named as failing: "fully RTL-lines, lined out to the right" is
unsupported, "periods are rendered at the wrong end of sentences, and brackets show up wrong",
cursor placement is unpredictable in mixed RTL and LTR text, and requests have been open since
2016 with no progress. **OpenITI**, the Open Islamicate Texts Initiative, built its own markup
system, **mARkdown**, specifically to route around RTL and LTR problems, so a whole scholarly
community concluded the fix was to invent a plain-text markup that does not mix directions
rather than wait for editors to improve. TEI users' workaround is to put English tags and RTL
text on separate lines. Transkribus and Voyant Tools are named as working. The article's thesis
names the root: RTL problems stem from tools being "thoroughly anglophone and
latin-script-based", not from encoding.

### Obsidian

Source: [github.com/esm7/obsidian-rtl](https://github.com/esm7/obsidian-rtl), first-party
repository, fetched 2026-09-03.

Obsidian core does per-line automatic direction detection; the plugin exists to override it.
Its settings: **Default Text Direction** (Auto, LTR, RTL) for files with no explicit setting;
**Remember Text Direction Per File**, which persists a per-note choice and can be turned off so
every note uses the default; **front matter direction**, written as `direction: rtl`, `ltr` or
`auto` in the note's YAML, which overrides everything else and survives reloads; a **Switch Text
Direction** command bindable to a hotkey; and a **status-bar direction indicator that is
clickable to toggle**. Canvas cards inherit their linked note's direction; standalone cards use
the default.

Front-matter direction makes direction a declared, portable property of the document rather
than app state, and the status-bar indicator makes the current direction visible and the
indicator itself the control.

Its stated limitations name the residual hard parts: PDF export of mixed LTR and RTL notes
sometimes renders incorrectly; the Properties section of an RTL note is right-aligned
inappropriately, which is app chrome wrongly following content direction, the exact error the
corpus's RTL entry warns about; and canvas cards cannot have direction set independently.

Ulysses and iA Writer were not covered.

## Arabic keyboards and input methods

**Verdict: MIXED confidence — the four-way split of the landscape is confirmed, but no
vendor-primary source was retrieved for most of the individual products.**

Sources: [Arabic for Nerds — "The Best Arabic Keyboards for Every Use"](https://arabic-for-nerds.com/tools/what-is-the-best-arabic-keyboard/)
(practitioner blog, lower tier) and [Wikipedia — Yamli](https://en.wikipedia.org/wiki/Yamli)
(encyclopaedic), both fetched 2026-09-03.

The landscape splits four ways, and the split is itself the finding.

**Native layouts** are Arabic 101, 102 and their relatives: letters in their own positions, with
the writer expected to know the layout. Physical variants exist as QWERTY English–Arabic and
QWERTZ German–Arabic dual-legend keyboards.

**Phonetic and transliteration input** means typing Latin and getting Arabic, and it is a large
mature category. **Yamli** is "an Arabic transliteration and smart search engine that enables
users to type Arabic words phonetically using Latin characters", started in 2006 by Habib Haddad
and Imad Jureidini with a commercial launch in November 2007; typing `Mohammed` yields محمد. Its
three stated design goals are the whole problem in three words: flexible ("accept many different
input spellings for the same output word"), accurate ("type quickly without the need for
constant corrections"), adaptive ("learn from the input patterns and dialects"). Wikipedia
credits Yamli with pioneering adaptive statistical modelling for transliteration, predicting the
most likely Arabic word from ambiguous Latin input, ahead of Google Input Tools. Also in the
category: **Google Ta3reeb** and **Google Input Tools** (three methods, including Latin-to-Arabic
and handwriting recognition), **Taereeb** (formerly Hameem's Arabic Keyboard), Omar al-Zabir's
phonetic keyboard for Windows, macOS and Linux, **Lexilogos**, **Arabic Keyboard Online**, and
**Noon Keyboard** on Android, which is Yamli-based.

**Mobile keyboards** reach tashkeel in different places: **SwiftKey** puts the diacritic marks
behind the ظ key, **Gboard** puts them behind the period key. Two different long-press hosts for
the same job. On a phone, tashkeel is a hidden second layer with no agreed convention for where
it hides.

**Arabizi** is Latin letters plus digits standing in for Arabic sounds, with 3 for ع and 7 for ح.
It is an input practice rather than a tool, and it matters because text arriving from real users
may be written in it.

For a large share of Arabic writers the input method is not the OS keyboard but a
transliteration engine that guesses, which means an Arabic writing surface can receive text that
was never typed in Arabic script.

## Sakhr and the historical Arabic-computing line

**Verdict: NOT VERIFIED — the product detail this pass wanted was not retrievable.**

Source: [Wikipedia — Sakhr Software Company](https://en.wikipedia.org/wiki/Sakhr_Software_Company),
fetched 2026-09-03.

The article confirms that Sakhr "pioneered the first Arabic-language operating system in the
1980s", provides Arabic localization to Middle East governments, and shipped a Spoken Arabic
Translation mobile app in 2009 after acquiring Dial Directions, along with "Arabic Language
Buddy". Sakhr's well-known Arabic OCR, morphological analysis, diacritization and machine
translation work is not enumerated there, and no first-party Sakhr product page was retrieved.

Kalimat, Al-Mohaddith and the 1980s and 1990s Arabic word-processor generation are not covered;
no adequate primary source was found in the time available. Leads for a later pass: Mohammed
Al-Sharekh and Nabil Ali, both key figures in early Arabic computing with Wikipedia articles, and
the Gulf News item "Sakhr demonstrates Arabic OCR".

## Diacritization as software: Mishkal

**Verdict: CONFIRMED — automatic diacritization is not one operation, and it needs morphology,
syntax and semantics to place a single vowel.**

Source: [github.com/linuxscout/mishkal — README](https://github.com/linuxscout/mishkal/blob/master/README.md),
first-party, fetched 2026-09-03. The corpus already names Mishkal; this adds its option set,
which the corpus did not have.

Interfaces: a desktop GUI (`MishkalGui.exe` on Windows), a local web server on
`http://127.0.0.1:8080`, a command-line console with file input and output, a Python library, and
a JSON/AJAX API for embedding in websites.

Processing options: **Reduced Tashkeel** (minimal marks, comparable to Sahehly's Mandatory
Diacritic), **Strip Tashkeel**, **syntax analysis** on or off, **semantic analysis** on or off,
**Statistical Tashkeel** (probability-based selection), a **training mode**, and **line limiting**
to vocalize only part of the text.

Built on Qalsadi (morphological analyzer), ArAnaSyn (syntax analyzer), Asmai (semantic analyzer),
Arramooz (morphological dictionary) and CodernityDB (cache). Naming those matters: correct Arabic
diacritization requires morphology and syntax and semantics together, which is why it is hard and
why the output is a judgement rather than a fact.

Read beside Sahehly and Adawat, three independent implementations agree that every serious
diacritizer offers *how much* as a setting, and at least two offer candidates per word rather
than one answer.

## The bolt-on RTL market

**Verdict: CONFIRMED as an ecosystem signal — a small market exists whose entire product is
adding RTL to software that shipped without it.**

Sources: the Chrome Web Store listing for
[Arabic Right — RTL & Font Changer for AI Chatbots](https://chromewebstore.google.com/detail/arabic-right-%E2%80%94-rtl-font-c/ibfimioeiimjccfkalakhcmfihhhecog),
fetched 2026-09-03, plus "RTL Fix — Arabic Text Fixer" and "Add Arabic Text RTL support",
surfaced in the same search and not fetched. Store listings are vendor marketing tier.

"Arabic Right", 1,000-plus users at v1.1.0, exists to fix ChatGPT, Claude and Gemini for Arabic.
Its own problem statement: "Most AI platforms are not optimized for Arabic by default, often
resulting in unreadable fonts and poor text alignment." What it does: RTL alignment for Arabic
messages; substituting Noto Sans Arabic or Noto Kufi Arabic for Arabic text only; auto-detecting
typing direction; a global on/off plus per-platform toggles.

This is evidence rather than a feature source, and the corpus already recorded "RTL Subtitle
Fixer" in the subtitles domain. It names the minimum acceptable behaviour: detect direction per
message, align accordingly, use an Arabic-appropriate font for the Arabic runs only.

Also noted from the same search, unverified beyond their existence: a React
`arabic-rich-text-editor` component library, and several Arabic online editors, being Khatarabic's
"Advanced Arabic Editor (RTL Rich Text)", arabic-keyboard.info's "Arabic smart editor", and
Lipikaar. Not examined.

## Arabic poetry analysis software

**Verdict: CONFIRMED — a whole software category nobody asked about, carrying the strongest
native precedent for a second written form of the same text.**

Source: [github.com/ARBML/qawafi](https://github.com/ARBML/qawafi), first-party repository,
fetched 2026-09-03. Siblings surfaced in the same search and not individually fetched:
[linuxscout/aruudy](https://github.com/linuxscout/aruudy),
[kariminf/aruudy](https://github.com/kariminf/aruudy),
[cnemri/pyarud](https://github.com/cnemri/pyarud) ("all 16 poetic meters"),
[al-faraheedy-python](https://github.com/muktarsayedsaleh/al-faraheedy-python), "Sulaf" on
Android, and [Wikipedia — Arabic prosody](https://en.wikipedia.org/wiki/Arabic_prosody).

Qawafi analyses a line of Arabic verse and returns the **meter** (البحر) by deep-learning
classification, using Transformer models on the MetRecV2 dataset; the **rhyme** (القافية); the
**metrical feet** (التفعيلات); the **Arudi style** (الكتابة العروضية), which is the prosodic
re-spelling of a line, written as it is pronounced rather than as it is spelled; **era
classification** and **theme classification** using bidirectional GRUs; **diacritization** using a
CBHG model trained on Tashkeela and finetuned on Ashaar; and **closest verse retrieval** by
embedding similarity. It also ships an iOS app and training notebooks.

The reason to keep this beyond poetry is الكتابة العروضية. Writing a line the way it sounds
rather than the way it is spelled is a native, centuries-old Arabic notion of a second phonetic
rendering of the same text, with at least five independent open-source implementations. It is
the same idea as Tanzil's parallel text forms and as diacritization for reading aloud: Arabic
has a stronger tradition than English of the text having more than one written form.

One consequence for the corpus: rhythm analysis is a solved, tooled problem in the Arabic poetic
register, whereas [`sentence-rhythm-visualization.md`](sentence-rhythm-visualization.md) found no
real shipped precedent for rhythm visualization in English writing tools. The Arabic side of that
question has more prior art than the English side.

## Read-aloud and Immersive Reader

**Verdict: CONFIRMED — Arabic gets everything that is presentation and speech, and nothing that
requires decomposing the written word.**

Source: [Languages and products supported by Immersive Reader](https://support.microsoft.com/en-us/education/learning-accelerators/languages-and-products-supported-by-immersive-reader),
first-party, fetched 2026-09-03.

For Arabic (Egypt) and Arabic (Saudi Arabia) in Microsoft Edge:

| Capability | Arabic |
| --- | --- |
| Web Read Aloud | Yes |
| PDF Read Aloud | Yes |
| Line Spacing | Yes |
| Page Colors | Yes |
| Line Focus | Yes |
| Picture Dictionary | Yes |
| Translate | Yes |
| Syllables | No |
| Parts of Speech | No |

In Flipgrid the Arabic list expands to 17 regional variants, including Algeria, Egypt, Iraq,
Israel, Jordan, Kuwait, Lebanon, Libya, Morocco, Palestine, Qatar, Syria, Tunisia, the UAE and
Yemen, and the same pattern holds: Yes for Read Aloud and Translate, No for Syllables and Parts
of Speech.

Arabic gets presentation and speech: read the text aloud, focus a line, space it out, translate
it, show a picture for a word. Arabic gets nothing requiring linguistic decomposition of the
written word. That is the difficulty AyaSpell names, because Arabic words are built by
non-concatenative morphology and syllabification depends on diacritics that usually are not
written.

## Found along the way

Citable things this pass surfaced that fall outside "what Arabic features does this product ship",
and are not already stated in a product section above.

- **InDesign's page-numbering styles include "Arabic Abjad" and "Alef-Ba-Tah".** Abjad numerals,
  Arabic letters used as numbers, are a live list-numbering option in a mainstream product. Worth
  knowing that 1, 2, 3 is not the only ordered-list rendering an Arabic reader expects.
- **`kbdlayout.info` publishes machine-readable layouts for every Windows keyboard**, including
  Arabic 101 (`KBDA1`). A primary source for which characters sit on which key and shift state.
- **The Taha Zerrouki / linuxscout ecosystem is a single coherent open-source Arabic NLP stack** —
  Ghalatawi, AyaSpell, Adawat, Mishkal, Qutrub, Radif, Arramooz, Tashaphyne, PyArabic — mostly
  GPL, and it is what nearly every free Arabic tool in this pass is built on.
- **SIL's Graphite font format, SILE and ArabTeX** are the named typesetting systems that handle
  Arabic properly outside the mainstream; Graphite has a built-in collision-avoidance algorithm,
  and its named Arabic faces are Scheherazade and Awami Nastaliq. DecoType's **Mushaf Muscat** is
  the University of Reading's best-practice exemplar of Arabic justification.
  [TypoArabic](https://research.reading.ac.uk/typoarabic/on-arabic-justification-part-2-software-implementations/),
  2026-09-03.
- **Adobe helpx pages generally do not render their article body to a fetcher; the legacy
  `/uk/…/using/…` paths do.** A research-mechanics note, recorded so the next pass does not lose
  the same twenty minutes on it.
- **Two Chrome-extension markets, one signal.** Extensions whose entire product is bolting RTL
  onto ChatGPT, Claude and Gemini, alongside the "RTL Subtitle Fixer" the corpus recorded in the
  subtitles domain: two unrelated domains where the fix is sold as an add-on.

## What this pass could not verify

**Verified negatives**, recorded as findings rather than gaps:

- Shamela's advanced search offers no diacritic-insensitivity, hamza-normalization or root-search
  toggle. Whether it normalizes silently is unknown and untested.
- Google Docs ships no Arabic typographic control at all: no kashida, no diacritics, no digits, no
  complex-script font.
- LibreOffice has no user-selectable Arabic justification options, per TypoArabic.
- Immersive Reader has no Arabic syllabification and no part-of-speech tagging.
- Scrivener has no direction button and no RTL UI mirroring; the 2020 request drew no developer
  reply in the thread.

**Could not verify or not retrieved:**

- Adobe Illustrator's own Arabic panel inventory. Adobe's help bodies render via JavaScript, and
  only the legacy `/uk/indesign/using/arabic-hebrew.html` path served full text; Illustrator's
  equivalent did not.
- Mellel's specific control names. Only marketing-page claims were retrieved.
- Nisus Writer's dedicated Right2Left tips page, which timed out.
- Microsoft Editor's Arabic refinement list. Microsoft links a downloadable per-language Word
  document that was not retrieved.
- Qalam.ai's red/blue/yellow colour code, which the corpus records from a search summary. The site
  as fetched this pass did not state it. Discrepancy flagged, not resolved.
- Word's "Numerals" against "Digit substitution" naming. The corpus says one, Microsoft's archived
  blog says the other, and both may be version-dependent.
- AyaSpell's dictionary size and coverage. The README gives none.
- Turath's diacritics handling, fonts and typography options, which are not documented.

**Out of time rather than out of scope**, named so a later pass has leads:

- Al-Mohaddith, Sakhr's Arabic OCR, morphology and MT product line, Kalimat, and the 1980s and
  1990s Arabic word-processor generation. Leads: Mohammed Al-Sharekh, Nabil Ali.
- Ulysses and iA Writer in Arabic.
- Arabic-first web editors: Khatarabic's "Advanced Arabic Editor", arabic-keyboard.info's "Arabic
  smart editor", Lipikaar, and the `arabic-rich-text-editor` React component.
- Qira'at-variant Quran readers and the classical-variant-reading software family.
- Arabic hyphenation, which appears as an InDesign setting and was never examined as a linguistic
  problem.

**Deliberately out of scope for this pass:** what makes Arabic writing good, which is a different
question; machine translation quality; Arabic OCR; Arabic text-to-speech voice quality.

## What the landscape says

Twelve patterns recurred across independent products. Each is backed by at least two
implementations, with the confidence stated.

1. **Direction has four scopes, and real tools ship several.** Character (InDesign), paragraph
   (everyone), story or section (InDesign, Word), table (Word, Docs, Pages, InDesign), document
   (Word, the Obsidian plugin). The universal minimum, present in every general-purpose tool
   checked, is a paragraph-direction control in the main formatting bar; Scrivener's absence of it
   is the named complaint. Confirmed across five products.
2. **Arabic-specific controls appear only when Arabic is present.** Google hides the RTL controls
   until the document has RTL text, with a preference to pin them on; Apple hides the Paragraph
   Direction button unless an RTL language is in the system language list; LibreOffice gates the
   whole CTL page behind a master enable. Confirmed across three vendors independently.
3. **The visual-against-logical caret is a settled user setting rather than a designer's call.**
   Word (`CursorMovement`), LibreOffice (Cursor control), InDesign (Preferences ▸ Right to Left ▸
   Cursor Control). Confirmed across three vendors, every one of which refused to decide it for
   the user.
4. **The numeral-family picker is universal and its labels are universally wrong.** Word,
   LibreOffice and InDesign all call the Western digits "Arabic" and the Arabic-Indic digits
   "Hindi"; InDesign adds "Farsi" for the Persian shapes the other two omit. Confirmed across
   three vendors. Unicode and CLDR's names are `latn`, `arab`, `arabext`, so anyone building this
   control picks a side.
5. **Arabic justification is unsolved in shipping software and impossible in a browser.** Kashida
   stretching breaks the non-baseline joins Arabic uses; the correct mechanism is alternate-glyph
   substitution, which only InDesign implements well and which CSS cannot drive selectively.
   Confirmed by an independent academic assessment covering seven products. For a browser-based
   writing tool the honest position is to leave kashida justification alone and set ragged-left.
6. **The Arabic error taxonomy is small, stable and independently rediscovered.** Alef-hamza form,
   final yaa against alef maqsura, taa marbuta against haa: Microsoft's three Proofing checkboxes
   and Ghalatawi's first two categories, arrived at separately. Ghalatawi's full list adds ض/ظ
   confusion and punctuation spacing. Confirmed across two independent implementations.
7. **Diacritization is graded rather than binary, and the grades are named.** Sahehly ships six
   modes; Mishkal ships Reduced Tashkeel, Strip Tashkeel and statistical, syntactic and semantic
   toggles; Adawat ships "suggest alternative vocalizations per word" and "compare manual versus
   automatic vocalization"; Tanzil ships six pre-rendered orthographic forms, one "suitable for
   embedding in other texts" and one "suitable for easy search". Confirmed across four independent
   implementations. The two grades that matter for text meant to be read aloud are
   case-endings-only and only-where-ambiguous.
8. **Arabic text needs parallel forms for different jobs**: display, embedding, search, prosody.
   Tanzil states it outright; Adawat's normalize, unshape and strip operations are the
   general-purpose version; الكتابة العروضية is the classical version. Confirmed across three
   independent traditions. A tool that stores one canonical Arabic string and derives the others
   at read time is following the grain of the language.
9. **Two vendors independently ship "colour the diacritics differently".** Word (Advanced ▸
   Colored diacritics, with its own colour picker) and InDesign (Find/Change ▸ Change Arabic
   Diacritic Color). Confirmed across two vendors. Nothing in Latin typography corresponds; it
   exists because vocalized Arabic is dense and the marks compete with the letters.
10. **Per-language font and size is a shipped mechanism rather than a stylesheet hack.** Word
    models a run as having a Latin font and a complex-script font. Nisus switches font and
    optionally size on language change, with a secondary fallback. Confirmed across two vendors,
    and it is the shipped answer to the corpus's finding that Arabic reads smaller than Latin at
    the same point size.
11. **Anything that decomposes an Arabic word is hard; anything that reads, spaces or speaks it is
    easy.** Immersive Reader says yes to read-aloud, line focus, picture dictionary and translate,
    and no to syllables and parts of speech. AyaSpell names infixes and circumfixes as the
    spellchecker problem. Mishkal needs morphology, syntax and semantics to place a vowel.
    Confirmed.
12. **A large fraction of Arabic writers do not type in Arabic script.** Transliteration input
    (Yamli, Google Input Tools, Ta3reeb and others) is a mature category with adaptive statistical
    models behind it, and Arabizi is a widespread informal practice. Confirmed, though the sources
    for the scale of it are practitioner-tier.

---

## Addendum, checked 2026-09-04 — the BBC keeps the element and drops the slant, in shipping code

This entry's survey found no product that changes what italic does on Arabic. One does, and it is
inspectable: **`bbc/simorgh`**, the React application behind the BBC's World Service sites, cloned
at HEAD `35da657` and read on 2026-09-04.

- `src/app/legacy/psammead/psammead-styles/src/fontVariants/reithQalam.ts` — the Arabic-script
  font variant — declares only `regular` and `bold`, where the Latin `reith.ts` beside it declares
  `regularItalic` and `boldItalic`.
- `getSansRegularItalic` returns `regularItalic || regular`, so on Arabic it writes
  `font-style: normal` onto the element, which defeats the browser's synthesis.
- The `<i>` element itself survives — it is still emitted by `Fragment/index.jsx`.
- A **committed snapshot** for `describe('with italic attributes in Farsi')` records `<i>`
  rendering with `font-style: normal`. The behaviour is tested, not incidental.
- Five Arabic-script services import the variant.

**Why it matters here.** It is the first named, shipping, inspectable precedent for "keep the
element, drop the slant on Arabic", and it is the citation ADR 0163 §8 rests on. The BBC's route
is a CSS property on a run whose language the CMS already knows; the studio's route is a
`unicode-range`-scoped italic `@font-face` sourced from the family's own upright file, which
reaches the same result per codepoint and therefore works on a line mixing Arabic and Latin.
Verified in Chromium 2026-09-04: with the face declared, italic Arabic is pixel-identical to
upright Arabic; without it, it is not; and on a mixed line the Latin word still slants while the
Arabic word stands upright.

**The negative finding, which is the other half of the evidence:** nobody disables, hides or
relabels the Italic control on Arabic. Microsoft Word ships Arabic-specific controls for kashida
justification levels, digit substitution and diacritic colour, and still leaves Italic alone. So
removing the control would be invented behaviour where removing the slant is transcribed.
