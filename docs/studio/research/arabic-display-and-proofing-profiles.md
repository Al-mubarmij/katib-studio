# A face and size per script, digit shapes, Hijri dates, the proofing language of a passage, and a locked range

**Provenance:** Opus 5.5 · subagent · 2026-10-17

Grounds roadmap rows AR5, P34-digits, P34-dialect, P34-quote and P34-typing (`../reference/video-depth-phase-grounding-2026-10-17.md`). The corpus already holds ALReq's numeral terms and the Unicode digit blocks ([`arabic-script-standards-and-typography.md`](arabic-script-standards-and-typography.md) "Numerals"), digit families across a translation pair ([`source-target-pair-checks.md`](source-target-pair-checks.md) §1), BCP 47 variety subtags for Arabic ([`register-and-language-variety.md`](register-and-language-variety.md)), Autocue QMaster's Format ▸ Font and its refusal of complex scripts ([`arabic-read-aloud-and-handoff.md`](arabic-read-aloud-and-handoff.md)), and the prompter's controls ([`teleprompter-apps-and-view-controls.md`](teleprompter-apps-and-view-controls.md)).

## 1. A face and a size for each script

- **Word keeps two of each.** OOXML run properties carry a separate complex-script face (`w:rFonts w:cs`) and size (`w:szCs`) beside the Latin ones; the studio's own Word export already writes `sizeComplexScript` (`apps/studio/src/shared/exportDocx.ts`). Office's Font tab shows a "Complex scripts" group with its own font and size when a complex-script language is on, and renames the Latin row "Latin text" (Microsoft Support, "Text dialog box – Font tab", search summary, 2026-10-17; Microsoft Learn, `ComplexScriptSize`, search summary).
- **Firefox keeps one set per language group.** Settings ▸ Fonts ▸ Advanced: "Fonts for" picks a language group or script, then Proportional (serif or sans-serif) with its size, Serif, Sans-serif, Monospace, and a minimum font size (Mozilla Support, "Change the fonts and colors websites use", https://support.mozilla.org/en-US/kb/change-fonts-and-colors-websites-use, search summary, 2026-10-17; the page itself did not load this pass).
- **Pages' Presenter Mode** offers background colour, font size and line spacing, and no font choice (Apple, Pages for iPhone, "Use presenter mode", https://support.apple.com/guide/pages-iphone/use-presenter-mode-tan9564fba6b/ios, read 2026-10-17).

- **Read first-hand 2026-12-23 (Opus 5.6 · subagent, for VD-10):** Firefox's window from its own words (`fonts.ftl`: "Fonts for" Arabic, Latin and the rest, each with "Size"); Microsoft Learn's "Complex script font sizes are listed on the Font tab" and "the Complex scripts font list in the Font dialog box"; SoftMaker's and LibreOffice's help, each with a font and a size for the Western and for the complex script, and SoftMaker's rule that in a mixed text each script's letters take their own font. The addresses are in `../reference/patterns/a-face-and-a-size-for-each-language.md`. Microsoft's own page on the Font dialog does not name the complex-script rows.

Verdict: CONFIRMED that mature software holds a face and a size per script and per language group; no prompter found does so per language.

## 2. The shape of digits in Arabic text

Source: Microsoft Learn, "WdArabicNumeral enumeration (Word)", https://learn.microsoft.com/en-us/office/vba/api/word.wdarabicnumeral, read 2026-10-17.

| Name | Value | Description |
|---|---|---|
| wdNumeralArabic | 0 | Arabic shape is used for numerals. |
| wdNumeralHindi | 1 | Hindi shape is used for numerals. |
| wdNumeralContext | 2 | Numeral shape depends on text surrounding it. |
| wdNumeralSystem | 3 | Numeral shape is determined by system settings. |

Word names "Arabic" for 0-9 and "Hindi" for ٠-٩ (ALReq's own ruling on these names is in the corpus). User reports (Microsoft Q&A, ProZ, search summary 2026-10-17) say the setting is Word's display and does not travel with the file: the same document shows Latin digits on another machine. The studio's `toNumerals` is the same kind of thing, a display map over stored ASCII digits.

Added for VD-19. Source: the pages themselves, read 2026-12-24, except where said.

- What Context does with a number at the start of a line. DirectWrite's `DWRITE_NUMBER_SUBSTITUTION_METHOD_CONTEXTUAL` (https://learn.microsoft.com/en-us/windows/win32/api/dwrite/ne-dwrite-dwrite_number_substitution_method): by "the nearest preceding strong character or (if there is none) the reading direction of the paragraph". Uniscribe's `SCRIPT_DIGITSUBSTITUTE_CONTEXT` says the same of "the language of the prior letters", and `LOCALE_IDIGITSUBSTITUTION` 0 falls back on the locale with the reading order.
- Word has it at File ▸ Options ▸ Advanced ▸ Show document content ▸ Numeral (Microsoft Q&A answers).
- The order numbers are read in, from UAX #9 (https://www.unicode.org/reports/tr9/) and the character table: European digits after an Arabic letter count as Arabic ones (W2). A single `. , / :` between two numbers of one kind joins them (W4), and so does `+` or `-` between European ones alone. So 2020-2024 is one run left to right, and ٢٠٢٠-٢٠٢٤ is two, right to left.
- YouTube Help, "Video chapters" (https://support.google.com/youtube/answer/9884579): the first stamp is 00:00, at least three, in order, ten seconds or more each. No other digits are named.

## 3. Hijri dates

- Word's DATE field takes a `\h` switch, "use of the Hijri/Lunar calendar" (Microsoft Support, "Field codes: Date field", search summary, 2026-10-17). SoftMaker TextMaker shows the same choice as a Gregorian or Islamic calendar setting in its Date/Time dialog (help.softmaker.com, search summary).
- JavaScript's `Intl` names the calendars; MDN's `Intl.Locale.prototype.getCalendars()` example gives `ar-EG` as `["gregory", "coptic", "islamic", "islamic-civil", "islamic-tbla"]` (https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Locale/getCalendars, read 2026-10-17). Whether `islamic-umalqura` is supported in each engine is not verified; `Intl.supportedValuesOf('calendar')` answers it in one check.
- Asked 2026-12-24, for VD-19: Chromium 151, Firefox 153 and WebKit 26.5 all have `islamic-umalqura`, and all give 24 December 2026 as 15 Rajab 1448. `islamic-civil` gives the 14th. In Arabic WebKit alone puts «،» after the month, so a date is built from `formatToParts`.
- No newsroom's style guide was found for the two calendars together. «هـ الموافق» between the Hijri and the Gregorian day is the common written form (Arabic Wikisource's date template, search summary, 2026-12-24).

## 4. The proofing language of a passage

Source: Microsoft Support, "Turn spell check on or off in Word for the web" and "Set up or change the languages used to check spelling and grammar", search summary, 2026-10-17.

- Review ▸ Language ▸ Set Proofing Language (desk) or Review ▸ Editor ▸ Set Proofing Language (web) sets the language of the selected text or of the whole document.
- The same dialog has "Do not check spelling or grammar" for the selection.
- Office Watch (search summary) says Word's checkers do not tell dialects apart. Arabic varieties appear in Word's language list; that their proofing differs was not verified.

Added for VD-18. Source: the pages themselves, read 2026-12-24.

- Microsoft Support, "Set up or change the languages used to check spelling and grammar" (https://support.microsoft.com/en-us/word/set-up-or-change-the-languages-used-to-check-spelling-and-grammar): the path is Review ▸ Language ▸ Set Proofing Language, on the selected text; "Do not check spelling or grammar" leaves the selection unmarked; "Detect Language Automatically" is a box in the same window. The web app's path is Review ▸ Editor ▸ Set Proofing Language.
- LibreOffice Help, "Language" (https://help.libreoffice.org/latest/en-US/text/shared/01/06010500.html): Tools ▸ Language has For Selection, For Paragraph and For all Text, each a submenu of languages; "Choose None to exclude the current paragraph from spellchecking". The row's words are "None (Do not check spelling)", and "Reset to Default Language" takes it off (`framework/inc/strings.hrc` in its code).
- Word knows Arabic by country and not by dialect: Microsoft Learn's `WdLanguageID` lists Arabic for Egypt (3073), Syria, Lebanon, Jordan, Kuwait, the UAE, Bahrain, Qatar, Oman, Morocco and others, and "no proofing" (1024). In a `.docx` the language of right-to-left words is `w:lang`'s `w:bidi`.

## 5. A range whose words cannot be edited

Source: Microsoft Learn, `ContentControl.LockContents` and `LockContentControl`, and the Word JavaScript API's `lockContents` ("true means the user can't edit the contents"), search summary, 2026-10-17.

Word locks a range two ways: its contents cannot be edited, or the control cannot be deleted. The Word UI labels were not read first-hand this pass.

## 6. Selection in Arabic, per the W3C gap analysis

Source: W3C, "Arabic Script Gap Analysis", https://w3c.github.io/alreq/gap-analysis/, read 2026-10-17.

- Its section "Grapheme/word segmentation & selection" says word boundaries are white space and some punctuation, that ZWNJ (U+200C) stops letters joining, and that "All major desktop browsers select a whole word when you double-click on it."
- It has no section on caret movement or copy and paste; the priority colours did not come through.

So an Arabic typing check has no published test list to copy. The honest reference is the browser's own text field in the same engine: the page should do what a plain `<textarea>` does with the same keys.
</content>
</invoke>
