# What can go wrong with Arabic text

**Provenance:** Claude Opus 5.6 · subagent · 2026-12-30

The list the check of 30 December 2026 went by ([what it found](../reference/arabic-check-2026-12-30.md)). Use it before a new surface or file is drawn, and after, with Arabic in it.

Each item: what is seen · how to tell it from a correct one · how serious · source.
**Weight:** A = the meaning is lost or wrong, or the writer's work is damaged. B = an Arabic reader sees at once that it is wrong. C = polish.
**Sources in our own records** are named by file (`docs/studio/research/…`) or ADR. Web pages were read 2026-12-30 unless a file says otherwise.

Short names: UAX9 = Unicode's bidi rules (unicode.org/reports/tr9). ALReq = W3C Arabic layout requirements (w3.org/TR/alreq). GAP = W3C Arabic gap analysis, the 8 September 2026 text (w3.org/TR/alreq-gap). INLINE = W3C, inline bidi markup (w3.org/International/articles/inline-bidi-markup). HIG = Apple, Right to left (developer.apple.com/design/human-interface-guidelines/right-to-left.md). MAT = Material, Bidirectionality (m1.material.io/usability/bidirectionality.html). STD = `arabic-script-standards-and-typography.md`. RTL = `rtl-and-localization.md`. SW = `arabic-writing-software.md`. MOB = `mobile-text-editing-and-rtl.md`. READ = `arabic-read-aloud-and-handoff.md`.

## A. The side it stands on, and the order it runs in

1. **Arabic standing on the left.** A line of Arabic whose ink starts at the left edge of its box. Tell: the box's resolved `direction` is rtl or the text is mostly Arabic, and the gap on the right of the ink is larger than on the left. B. ALReq §7.2 ("normally right aligned"), HIG.
2. **Right words, wrong base direction.** Arabic set in an ltr box: each word is right, but the full stop, the question mark, a leading number and any English words sit at the wrong ends. Tell: `direction: ltr` on the nearest block of a text that is mostly Arabic, with a neutral or Latin at an end. A. UAX9 P2–P3, INLINE.
3. **English set right to left**, the reverse, inside an Arabic project. Tell: as 2, turned over; the full stop stands at the left. B. INLINE.
4. **A line that opens with a Latin name, a number or a bracket turns over.** «Katib هو…» goes left to right because the first strong letter decides. Tell: majority Arabic, resolved ltr. A. UAX9, HTML standard ("very crude"), RTL §"Which way does a line run".
5. **A list whose lines stand on different sides.** Apple asks for one side for every item of a list, whatever its script; a paragraph of three lines or more goes by its own language. Tell: x of the first letter differs between siblings. B. HIG, "Use a consistent alignment for all text items in a list".
6. **Two scripts in one line without a wall between them.** An Arabic name set into an English sentence, or two names side by side, change places («A, B» shown «B, A»); the comma goes with the wrong one. Tell: the name is not in its own `bdi`/isolate. A. INLINE cases 1, 4.
7. **A number after Arabic is pulled into it.** «الدوحة 3» beside "of 5", a count after a name, "· 2 min". The number appears on the far side of the name. Tell: read the picture; compare the x order of the runs with the reading order. A. INLINE case 3 ("spillover").
8. **Numbers that turn round.** 2020-2024 and ٢٠٢٠-٢٠٢٤ do not run the same way; a range, a score, a fraction, a ratio 9:16, a phone number with spaces or a +, a date 30/12/2026. Tell: read each. A. UAX9 W2–W7, `arabic-display-and-proofing-profiles.md` §2.
9. **Percent, currency and minus at the wrong side** of the number: «50%» shown «%50» by accident, -5 shown 5-, $ and ر.س. ٪ (U+066A) is Arabic's own sign. A. ALReq §6.1, STD.
10. **Addresses, handles, hashtags, file names and code** broken by the line's direction: `@name` with the @ on the other end, `#وسم_طويل` split, `file.docx` shown `docx.file`, `https://…/` with its slash moved. B. INLINE case 5 (C++), UAX9.
11. **Brackets.** They mirror by themselves; they go wrong when a pair is split between two boxes, when one half is drawn by CSS, or when a tool "mirrors" them again. Tell: both open towards their content. B. UAX9 N0 (bracket pairs), Okapi issue 1127.
12. **Quotation marks.** « » mirror; “ ” do not. An Arabic quotation in “ ” added by the interface looks turned round, and `<q>` gives the page's language marks, not Arabic's. B. STD "The quotation-mark question", GAP #224.
13. **The mark at the end.** ؟ . ! … ، stand at the right of the line and not the left. Tell: x of the last mark is the least of the line. B. UAX9.
14. **Bullets, numbers and tick boxes of a list** left on the left of right-to-left text, or list numbers "1." showing ".1". B. MAT ("list padding"), complaints about Notion and Obsidian (notion.canny.io RTL request; Mozilla's "Better Notion RTL" reviews ask for tables, to-do boxes, bullets, toggles).
15. **Arrows and slashes drawn in the text.** «البداية → النهاية»: → does not turn over and points against the reading; `/` in a path. Tell: arrow against reading order. B. RTL §icons, `rtl-path-separator-conventions.md`.
16. **Hanging things on the wrong side:** quote bar, indent, first-line indent, a margin note, a drag handle, a checkbox, a × laid over the text. Tell: the thing overlaps ink, or `left`/`right` in the CSS where `start`/`end` is meant. B. `rtl-chrome-hardening-and-logical-css.md`.
17. **Two paragraphs, two scripts, one box.** One `dir` for the whole box makes one of them wrong; only `<textarea>`, `<pre>` and `unicode-bidi: plaintext` go paragraph by paragraph. B. HTML standard, RTL.
18. **Text aligned by `left` or `right` by name.** The words run rightly but sit at the wrong edge. Tell: `text-align: left` computed on rtl. B. STD, MDN logical properties.
19. **The placeholder and the text differ.** An English placeholder stands left, the first Arabic letter moves the caret to the other side; or an Arabic placeholder on the left. Tell: placeholder side against text side. C. SW (Docs, Notion), HTML `dir=auto`.
20. **Hidden direction marks** pasted from Word, WhatsApp or the web (U+200E, 200F, 202A–E, 2066–9, FEFF) make a line behave oddly, break Find, and count as letters. A when kept unseen in a file name, address or search. RTL §hazards, Adobe forum reports.
21. **Isolates of our own that leak out.** The studio puts invisible marks into a string for the screen, and they go to the clipboard, a file, or a field. Tell: look at the code points of what leaves. B. RTL §"what isolates a run in plain text".

## B. Cutting

22. **The wrong end cut.** An Arabic line cut at its start: the first word is missing and the last is there. Tell: the box is ltr and `scrollWidth > clientWidth`. A. WebKit bug 25135; CSSWG minutes, January 2026.
23. **The three dots on the wrong side**, or on the right side with the wrong end cut (Safari, WebKit bug 164999). A.
24. **The cut in the middle of a joined group**, so that the last letter shown has a shape that promises another; or a mark cut from its letter. C. ALReq §4.3.
25. **A cut made by counting characters** (`slice(0, 40)`) that splits a letter from its mark, an isolate from its end, or a surrogate pair. B. UAX29; Mozilla bug 1800437.
26. **A clamp of two or three lines** whose dots follow the box and not the paragraph. B. CSSWG 2026.
27. **The whole text not reachable** after a cut: no title, no tooltip, no way to open it. B. WCAG 1.4.10; our own bar.
28. **A fade at the edge** (a gradient) laid at the right, where Arabic begins. B. Same class as 16.

## C. The letters

29. **Letters pulled apart by letter-spacing.** Tell: computed `letter-spacing` not 0 on Arabic. A (reads as broken). ALReq §4.3.7.1.
30. **Letters broken by a tag inside the word** — bold, a colour, a comment, a found word, a different size. GAP #222 as of September 2026: plain markup joins everywhere; weight, slant and size still break it in Firefox and Safari. A.
31. **Dark patches at the joins** under half-transparent colour (Chrome, Firefox). C. GAP #221. Outline strokes that cut the joins. B. GAP #220.
32. **Capitals.** `text-transform` does nothing to Arabic, but the design counted on it, so an Arabic label among capitals looks small and weak. C. HIG (+2 points beside capitals).
33. **Slant.** Arabic has no italic; browsers lean it by force, to the right, against the reading. Tell: computed `font-style: italic` on Arabic. B. GAP #218, STD addendum.
34. **The wrong face.** A Latin face first in the list with no Arabic in it, so the system picks: Geeza Pro on a Mac, Segoe on Windows, another in a file. Tell: ask the browser which font drew the run. B. STD "Fonts, fallback".
35. **Two faces in one word**: a mark, a tatweel, ﷼ or a Persian letter absent from the face. Tell: more than one face for one word. B.
36. **Marks cut or colliding.** شدّة with a vowel, a kasra below in a tight line, the top of «آ», the tail of «ج». Tell: the ink of the glyphs is taller than the clipping box. A when cut. ALReq §4.2.7, §7.4.
37. **Too little room between lines.** Arabic wants about 0.1 em more than Latin. Tell: line-height/size under about 1.5 for body. B. Material "Tall", STD.
38. **Smaller to the eye beside Latin.** Tell: by eye, or the height of «ا» beside a Latin capital. C. Material (+1 px), contested by two government systems (STD).
39. **Weight.** A bold not in the family is smeared by the browser; a thin weight at small size fills in or vanishes. Tell: weight asked for against faces loaded. B.
40. **Tatweel** as decoration left in text: breaks search and counting. C. STD.
41. **Lam-alef** must join; a broken «لا» is a fault of face or tag. A. ALReq §4.2.6.
42. **Presentation forms** (ﻻ ﺍ) pasted from an old PDF: looks right, not found, not sorted. A. STD.
43. **Justified Arabic** opens white rivers, since the browser can stretch only the spaces. B. GAP #225.
44. **Digits of two kinds in one text or one table.** B. ALReq §6.1; Netflix; HIG.
45. **A thousands comma that is ، and a decimal that is ,** ٫ ٬ are the Arabic ones. C. STD.
46. **Underline through the dots and tails.** C. GAP #223 (mended).
47. **Breaking a word at a line's end**: `break-all`/`anywhere` cuts a joined word; Arabic is not hyphenated. A. ALReq §7.1.
48. **A one-letter word (و) left alone at a line's end**, since some writers put a space after it. C. ALReq §5.2.

## D. Typing

49. **The caret at the seam of two scripts** appears in one of two places; the next letter goes in elsewhere. Depends on the keyboard. B. RTL §caret (Sargent). WebKit 280950 (iOS, mended October 2024).
50. **Arrows.** Left must go left on the screen in Chrome and Safari; in an app that handles arrows itself (a list, a tree, tabs, a slider) Left and Right may be turned over. B. WordPress Trac 47180; Obsidian forum 118833; Mozilla 1521589.
51. **Home, End, ⌘← ⌘→** go to the wrong end of an rtl line. B. Mozilla 1521589.
52. **Backspace over a mark** takes the mark first, and Delete takes the whole letter group; over «لا» one letter at a time. Tell: compare with a plain `<textarea>` in the same browser. B. `arabic-display-and-proofing-profiles.md` §6.
53. **Selecting**: double click takes the word and not its marks or «و»; triple click the line; a drag over the seam shows two pieces. B. GAP §5.2; WebKit 59435.
54. **Dictation and composition** (Android, Firefox by input method) lose or scatter letters under a page that writes back. A. `arabic-typing-firefox-late-echo.md`; MOB Q5.
55. **Shortcuts on an Arabic keyboard.** ⌘B sends key «لا» or «ﻻ» and code KeyB; ⌘/ ⌘[ single letters (J, K, ?) die. Tell: send the key with an Arabic `key` and the Latin `code`. A (a keyboard that does nothing). Trello-310, Obsidian 90790, Mozilla 1782660.
56. **A typed trigger that does not exist on the Arabic keyboard**: `/`, `@`, `#`, `[[`, `*`; Arabic `،` for a separator in a field of tags. B. SW keyboards.
57. **Paste from Word and the web**: `dir`, face, size, `<span>` per letter group, nbsp, hidden marks, right alignment. B. SW; Word adds marks to the clipboard.
58. **Smart quotes and dashes.** " becomes “ in Arabic where « is meant; three dots; -- . C. STD.
59. **Autocorrect and spelling.** No `lang`, so the browser underlines every Arabic word in red with an English dictionary. B. HTML `spellcheck`/`lang`; Word proofing.
60. **A field that turns over while it is typed in**, or a field for an address, a phone or a number forced to rtl. B. RTL, HTML.
61. **Digits typed as ٠-٩ in a number field.** `type=number` refuses them and `Number('٥')` is NaN: the value vanishes. A. Known browser behaviour; to be measured.
62. **Dates, times and prices typed in Arabic** («٣٠/١٢», «٥٠ ريال») not understood. B.
63. **Undo** after an Arabic word: by letters, by word, or everything. C.
64. **Enter while composing** sends the comment or closes the box. B. MOB (`isComposing`).

## E. Finding, sorting, counting

65. **أ إ آ ا** not found for one another. B. STD folds; Google and Word both fold.
66. **ة/ه and ى/ي** likewise (ADR 0163 keeps them apart on purpose). C.
67. **Marks and tatweel** stop a match. B. ADR 0163.
68. **٢٠٢٦ and 2026** not found for one another. B.
69. **و ف ب ك ل ال joined to the word.** «الدوحة» not found in «للدوحة»; "whole word" refuses «والقهوة»; a replace writes «ولالتحميصة». A for a replace. ADR 0171 §3.
70. **Latin capitals** folded and Arabic treated as punctuation: `\w`, `\b`, `[a-z]` rules drop all Arabic. A: a name becomes empty. ADR 0171 §2.
71. **Sorting by code, or in English's order.** Measured in Node 22: with `en` or no locale, «احمد» stands after «إيمان»; with `ar`, أ and ا are one letter and Arabic comes before Latin. C. CLDR `ar`.
72. **«ال» in sorting**: Arabic indexes pass over it; no browser does. C.
73. **«مصر ١٠» before «مصر ٢»** without `numeric`. C.
74. **What is a word**: «و» joined is one word with its noun; 5.5% ; a line of « – ». B when a limit or a pace hangs on it. ALReq §5.2, UAX29.
75. **What is a letter**: marks counted as letters against a limit of 60. B. UAX29 grapheme.
76. **What is a sentence**: ؟ and ؛ and «د.»; an abbreviation's stop. C. ADR 0251.
77. **Pace**: Arabic words are longer and fewer; one words-a-minute for both misleads the clock. B. READ §"How fast".
78. **Text messages**: Arabic makes a message 70 and not 160. A for a price. `how-a-phone-message-is-charged.md`.
79. **Initials and first letters** in a round face: «ال» for every name; two Arabic letters join into a word. C.
80. **The same name twice** by a composed and a decomposed form: «أ» as one code or two (a Mac's file name). B. UAX15; Cocoa-dev list.

## F. The studio's own words round the writer's

81. **An English sentence round an Arabic name**: the full stop, a count or a quotation mark goes to the wrong side of the name. A. INLINE.
82. **English quotation marks round Arabic**, or none, so that a title melts into the sentence. C.
83. **Counts and plurals** when the words are Arabic: six forms (0, 1, 2, 3–10, 11–99, 100). «5 صفحة» is wrong. B. CLDR plural rules.
84. **Dates**: Arabic months or English beside Arabic, Hijri or not, order of day and month; «الأحد 30 ديسمبر» in an ltr box. B. RTL §calendar.
85. **Notices, tooltips, a browser's own dialog and a tab's name** take plain text only: no `dir`, no `bdi`. B. INLINE ("where markup isn't possible": FSI…PDI).
86. **A screen reader reads Arabic with an English voice** (silence, or letters spelled) without `lang="ar"`. A for that reader. WCAG 3.1.2; WebAIM.
87. **A name built of two languages** in one `aria-label`, which can carry no language. B. WCAG 3.1.2.
88. **English words left in an Arabic page or file** that goes to a client. B. ADR 0243.
89. **A language guess** that is wrong for a short text («OK», «12», a title of one Latin name in an Arabic project). B. ADR 0243 §6.

## G. What leaves

90. **Word**: paragraph without `w:bidi`, runs without `w:rtl`, so the stop and brackets move; `w:jc="right"` in a bidi paragraph means LEFT in Word; `w:szCs`/`w:bCs` missing so bold and size do nothing to Arabic; `w:lang w:bidi`; a table without `w:bidiVisual`; list numbers; the comments and the header; core.xml title. Seen 2026-12-30: LibreOffice reads the side as Word does, and the Mac's Quick Look reads it as the page's own side, so a paragraph that says nothing stands on the left there. A. `docx-export-typography-standards.md`; okapi 1127; ECMA-376.
91. **PDF and print**: face embedded, order right, text can be copied and found; `dir` on the page; table order; the page's own title. B. PDFBOX-4531, pdfium 1618.
92. **Plain text** has no direction: a line that begins with Latin or a number turns over in Notepad and WhatsApp. B. READ.
93. **CSV in Excel** without a byte-order mark becomes Ø§Ù„; ; for , ; a cell beginning with = + - @; the sheet opens left to right. A. READ; many reports.
94. **JSON** with `\u` escapes or isolates in values. C.
95. **HTML pages**: `<html lang dir>`, title, tables, lists. B. W3C qa-html-dir.
96. **Zip and file names**: Arabic dropped or made `untitled`, UTF-8 flag, composed form, an over-long name (Arabic is 2 bytes a letter, 255 bytes the limit), the extension shown on the left. A. ADR 0107; `rtl-path-separator-conventions.md`.
97. **Captions**: SRT has no direction; the stop at the wrong side; two lines, the longer below; 42 letters. A. READ; ADR 0255; KDE 492042.
98. **The clipboard**: text without its direction, HTML without `dir`, isolates left in. B.
99. **Links and previews**: %D8%A7 in an address; the Open Graph title; a slug that drops Arabic and leaves `-`. B.
100. **Emails**: `dir` taken off `td` in some mail programs (caniemail), a subject of two scripts, the preview line, "Name shared «title» with you". B. caniemail.com/features/html-dir.
101. **Fonts in the file**: a face named that the other machine lacks. B. `docx-export-typography-standards.md`.

## H. Narrow and touch

102. **Two columns that a phone narrows** so that Arabic wraps to one word a line. B.
103. **Handles and the magnifier** on the wrong end. B. WebKit 280950, 59435.
104. **The keyboard over the field**, and a bar above it whose order does not follow. B. MOB Q2.
105. **Swipe and drag**: to delete, to go back, to turn a page; a carousel of Arabic that begins at the left. B. HIG ("reverse the positions of images when their order is meaningful"), MOB Q3.
106. **Icons that mean forward** (back, indent, list, send, undo) not turned in an Arabic interface; ones turned that should not be (play, clock, tick). B only in an Arabic interface. HIG, MAT.
107. **Target sizes** of a × at the end of an Arabic line. B.
108. **Text at 200%** or a larger system size: Arabic is cut before Latin. B. WCAG 1.4.4.

## I. Looking for in particular, because browsers differ

109. **Safari: a list item** with `dir="auto"` or plaintext keeps a fixed left edge (measured before, ADR 0255 §8). B.
110. **`dir="auto"` skips `<bdi>`, `<textarea>`, `<script>`, and any child with its own `dir`**: a heading whose only text is in a `bdi` has no strong letter and becomes ltr. A cause to look for behind 1. HTML standard.
111. **`dir="auto"` in flex and grid**: the box is as narrow as its words, so it sits at the left whatever its direction. A cause to look for behind 1.
112. **An `<input>` cut**: when not in use it shows its beginning; Safari and Chrome may show the end of an rtl value after typing. B.
113. **`<select>` and `<option>`** take their direction from the page; an Arabic choice in an English menu. B.
114. **`title=` tooltips and `placeholder`** take the element's direction. C.
115. **`text-indent`, `background-position`, `transform`, `box-shadow`, scroll positions** know no start and end. C.
