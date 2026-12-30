# ADR 0243 — An Arabic project reads as Arabic: its language is known, remembered and shown, and its page starts from Arabic's own structure

- **Status:** Accepted (2026-09-25); point 2 rewritten 2026-09-26 to the structure the owner chose; point 1 rewritten the same day, the language chosen when the project is made (the owner: "language should be chosen when the project is created"); point 2 widened 2026-12-28 to every document a Campaign or a video project holds (C9-13). The chrome stays English (ruling D11, CHARTER principle 7). This ADR covers what a writer's project holds and shows, not the interface. The variety chosen in point 1 also says which Arabic the script is in, to the checks, the files and Read Aloud, by ADR 0257 VD-18 (2026-12-24). Point 6 added 2026-12-30, and points 5, 7 to 10 and What holds it the same day.
- **Date:** 2026-09-25
- **Numbering:** 0243, claimed on the `adr-numbers` ledger before this ADR was written (ADR 0185), so no other branch can hold it.
- **Builds on:** ADR 0183 (the two languages are equals), ADR 0125 (logical CSS), ADR 0240 §5 (each passage marked with its language), ADR 0219 (a delivery's section titles in the delivery's language), ADR 0203 (a project in both languages), ADR 0002 (packs are data), ADR 0242 (the section heading's own direction), ADR 0246 (proved on screen).
- **Evidence:**
  - `reference/arabic-project-journey-2026-09-25.md` and its audit `reference/arabic-audit-2026-09-25.md`;
  - the records `patterns/a-documents-language-and-direction.md` and `patterns/find-in-arabic-text.md`;
  - the journeys `patterns/journeys/writing-a-project-in-arabic.md` and `a-project-in-both-languages.md`;
  - the main session's browser walk `reference/first-hand-arabic-walk-2026-09-25.md`;
  - two word passes of 2026-09-26: `research/arabic-video-script-structure.md` (how Arabic video creators divide a script) and `research/arabic-on-page-words-first-pass.md` (the first pass, whose translated words the owner turned down).

## Context

The owner, 2026-09-25: "the project section are highly english only [...] arabic section title has a padding on the right and looks very bad [...] you need to make full end to end solutions".

The project stores no language (`document.ts:3452`). It reads language at three levels:
- each passage, drawn as `lang`;
- each document, with the Arabic share gating the pace caution and the hand-off's default delivery language;
- the page as a whole, fixed at `lang="en" dir="ltr"`.

Nothing is remembered, so the hand-off's "Delivery language" control (`PublishView.tsx:764-777`) computes the language afresh and forgets it on reload. Every seed is English. An Arabic writer therefore takes six more steps and types six more fields than an English one: four headings, the document title and a pace. Every file of an Arabic-titled document is named `untitled.*` (`export.ts:1093-1101`). The pass found 14 places where Arabic breaks the layout. Six of them are the section heading's and the tree's, which ADR 0242 fixes.

Pages chooses a document's language in its New Document window, from a Language pop-up beside the templates, before the document exists; Xcode and Android Studio do the same for a project's language. Docs and Obsidian read it, Word detects it, and each gives one control to change it later and remembers the choice.

The first word pass translated the studio's English role names. The owner turned that down on 2026-09-26: "don't translate, think in arabic, what are these like in arabic, they need to be an integrated solution and ignore my last choice because it's just patching and translating". On classical rhetoric, the khutba and Arabic journalism as sources: "no not these you mentioned theyre not applicable". The second pass read how Arabic video creators divide their own scripts. Thmanyah's 28 feeds hold 13,736 chapters. «البداية» appears 690 times, 686 of them first. The middle parts are titled by their content. «ما بعد الحلقة» sits at the end. The hook is the opening's first line, and the call to act sits inside the close. Context and Payoff are not named parts.

## Decision

1. **A project has a language, read and remembered.**
   - It is chosen when the project is made (the owner, 2026-09-26): New project opens a window with the project types, those that begin with the writer's own material in a group under Start from material (ADR 0261), and a Language dropdown, then Create (Pages' New Document window, Xcode, Android Studio, Final Cut's New Project). On a phone the window is a full-height sheet, Cancel and Create in its top bar, Language one row that opens its list. The dropdown starts on the last language chosen, or before any on the device's own language (Arabic when the device's first language is Arabic, else English). Automatic stays one of its rows.
   - The writer can set it once to Arabic (optionally with its variety, the four the register entry settles), English, or both.
   - The setting is remembered with the project and sent with it in a `.ktb` and a shared project.
   - After that it changes in one place, File ▸ Language (Docs' home). The status bar shows it, and pressing it opens the same choice (Obsidian's indicator that is the control).
   - The hand-off's "Delivery language" defaults to it.
2. **An Arabic project starts from Arabic's own structure, not a translation of the English one.** A Format declares it as data (`Format.structureIn`, ADR 0002). The owner chose both on 2026-09-26:
   - **The long video:** «المقدمة», then the episode's points, each titled by its content and seeded empty, then «الخاتمة».
   - **The Short:** «مقدمة», «فكرة», «ختام». A Short promoted from a video opens on «مقدمة».

   The rest were found from Arabic writers' own practice (`research/arabic-campaign-document-parts.md`, C9-13; a thread's from ADR 0258), and wait for a native copywriter's reading (A12). What a document starts with, in its order; an empty heading is the writer's to name:
   - **Newsletter:** سطر الموضوع، نص المعاينة، الافتتاحية، (empty)، الخاتمة; الملاحظة الختامية is offered. **Article:** عنوان المقال، المقدمة، (empty)، الخاتمة. **Thread:** الخطاف، (empty)، الخاتمة.
   - **Message:** الرسالة الرئيسية، ركيزة. It offers دليل and نبذة عن الشركة.
   - **Google and Microsoft search ads:** العنوان، الوصف; مسار العرض is offered. **Meta ad:** النص الأساسي، العنوان; الوصف and الدعوة لاتخاذ إجراء are offered. These are the products' own Arabic field names.
   - **Naming sheet:** الاسم، الشعار اللفظي. **Line sheet:** العبارة; الكابشن، تموضع العلامة التجارية and النبذة التعريفية are offered.
   - **Landing page:** العنوان الرئيسي، العنوان الفرعي، الدعوة لاتخاذ إجراء، الفوائد، آراء العملاء، الأسئلة الشائعة، دعوة ختامية لاتخاذ الإجراء; المشكلة is offered. The questions are where an Arabic page answers a doubt, so they are there from the start.
   - **Web page:** القسم الرئيسي، من نحن، المميزات; الباقات and الأسئلة الشائعة are offered.
   - **Sales page:** العنوان الرئيسي، المشكلة، الحل، ما بداخله، آراء العملاء، السعر، الأسئلة الشائعة، زر الشراء; العنوان الفرعي، القصة، الفوائد، الضمان، الاستعجال and الملاحظة الختامية are offered.
   - **Strings sheet:** العنوان، تسمية الحقل، الزر، رسالة المساعدة، رسالة الخطأ، الحالة الفارغة، النص البديل.

   Only a page with no named part declares none: a podcast's ideas and its questions, and a count.

   Also:
   - The document's seeded title is «النص» (the owner's word for Script), and it is re-worded only while it is still the seed's own word.
   - Setting the language re-seeds only what is still the seed's own, and one ⌘Z takes back the language and the document together. A title the writer typed is never touched.
   - The role's word beside a heading shows from the first letter the writer types, in the project's language, on every page. A part with an empty title shows the word it is given («القسم», «منشور»), and none where it is given none (a video's point).
   - Context, Payoff beat and Sponsor read have no Arabic part. On an Arabic page they show no word, and they stay in the Inspector's English Role choice. The documents of C9-13 list their roles in the project's language (`Format.partsInLanguage`), a heading the studio started shows no second word in the outline, and an article's Dek alone has no Arabic word to list.
   - A part's heading may be narrower than its job: a sales page's opening is titled «المشكلة» and its job is «الافتتاحية». Setting the language knows both (`withStructureIn`), and the word beside a writer's own heading is the job's.
   - The pack's `SectionSlot.labels` stay the delivery's words (ADR 0219). They no longer seed, and no longer name a role on the page. In a document of C9-13 they are the page's own words, and a guard keeps them so.
   - The deliverables' column heads, the file names, the brief's field names and set answers, and every list's own download follow the project's language, or with none set the one its writing is in, by the one rule the folder has (`deliveredIn`, `exportLabels.ts`).
   - The studio writes no Arabic word of its own. Every Arabic word is the owner's or a named source's.
3. **Arabic keeps its letters joined and its lines whole.**
   - One rule, `:lang(ar)` in `base.css`, takes the letter spacing and the capitals off Arabic, over whatever a class says. The fixed-width face stands on times, counts and keys only, and every family names an Arabic face.
   - Every element that truncates or clamps writer text takes `dir` from its text (`autoDir`), so the ellipsis falls at the logical end: the Promise strip's halves, the short frames' titles, the Trash titles, the packaging preview's title and snippet, and the preview's quote. One line is cut at its end only (`overflow-x: clip`), and so many lines by one class, `.w-cut`, whose Arabic line is as tall as its letters with their marks (`--w-leading-cut`).
   - **A name or a number of the other language is cut whole.** A line that is cut loses the edge where such a run begins, so «Wad Madani» was left as "ad Madani…". `<Words>`, `<Bidi>` and `whole(…)` draw each run in a box of its own (`.w-run`), and every rule with `text-overflow: ellipsis` says `--w-run: inline-block`, so a run is shown whole or goes whole. The words around it go first. A run too long for the line has half of it, or what room there is, and is cut at its own end; one that is too long by a few letters only can go whole, with the words before it left. What is copied and searched is the same text; the name a screen reader is given has a space at each side of such a run. A sentence of the studio's that names something goes to a second line and is not cut. A box cut at two lines or more (`.w-cut`) keeps its runs as they were, since Safari draws a second "…" there, so its last line can still lose the start of one.
   - Words cut by counting, in a menu and a list's first line, count whole letters with their marks and stop at the end of a word (`cutAtWord`).
   - A heading is never narrower than its longest word: where the labels beside it leave it no room, they go to a line of their own.
   - Arabic body text takes 0.1 more leading than Latin (Material's figure; the UAE's guide sets none, and the pass records both).
4. **One rule for digits in the chrome:** Western digits, `en-US`, wherever the chrome counts: the Inspector, the status bar, the prompter and version history. The writer's own outputs follow the hand-off's Numerals choice, as today. The chrome's dates are in English too, whatever the browser's language, in the reader's own country's form where the browser is in English (`shared/when.ts`).
5. **An Arabic title stays Arabic in its file names, and every name opens everywhere.** The zip already writes the UTF-8 flag (the production-naming entry, Part 2), so `untitled.*` goes. Help says what the file names now are. An Arabic letter takes two bytes, most systems stop a name at 255 bytes, and Windows stops a path at 260 characters. So a name stops at 120 bytes and a path in a folder at 200 characters, cut between words, with its number and its ending kept, and no two the same (`fileNames.ts`). The project's long name is once on the outer folder, and each file begins with its first words.
6. **Words that are shown run the way they are mostly written.** `passageLanguage.ts` in core decides it, for direction and language with one count.
   - It counts words, each by its first letter. The more numerous side wins, and as many on each side is settled by the first word. What stands in quotation marks or is already set apart, and an address, a file's name or a handle, are not counted unless there is nothing else. A text that opens with a direction mark keeps it.
   - A text that holds both scripts has its direction said (`dir="ltr"`, `dir="rtl"`). One that holds one script, or none, keeps `dir="auto"`, which gives the same.
   - Words, and not letters: a Latin name is long and an Arabic word is short, so «في Katib Studio يوم 12» has more Latin letters and is Arabic. Of 425 lines in two scripts in this repository, letters and words disagreed on about 68, and words were right in nearly all of them. The Closure Library counts words too (`research/rtl-and-localization.md`, 2026-12-30).
   - **Where they stand** is point 8's.
   - **Several texts joined in one line** are each set apart (`<Facts>`, or `isolateAuto` in a string), so a number stays with its own words. The line is told its direction outright, since `dir="auto"` does not look inside a `<bdi>`.
   - It holds wherever the writer's words are shown: `autoDir` and `<Bidi>`, `<Lines>` for a text of several lines, each read by itself, `isolateAuto` inside a sentence, and `autoDirAttrs`, `sheetWords`, `linesToHtml` and `blockDirection` in the files, the pages on a link, Word and the emails.
   - **A field keeps `dir="auto"`** (`fieldDir`). Its first letter settles it, so the line does not turn over under the writer's hands at the word that makes the other language the longer. A guard fails on a field that takes the other helper (`languageOfParts.test.ts`).
   - **The page is a field.** Its paragraphs and headings go by their first letter still, and Paragraph direction (ADR 0175) is there for the one that reads wrongly. So a paragraph that opens with the other language's word can stand one way on the page and the other in its files.
7. **What leaves the studio is in one language, in its own marks.** This is for the files, the pages on a link and the emails; `packages/core` says it in one place each.
   - The writer's words in a sentence of the studio's are set apart where the sentence is made (`beside`), and in quotes where it quotes them: « » round Arabic, “ ” round English (`inQuotes`, `nameInQuotes`).
   - A list has its language's comma and semicolon (`listComma`, `listSemicolon`). A count asks `Intl.PluralRules` for its noun (`counted`): «من مستندين», «٣ مستندات».
   - Two times are said «من … إلى …», each apart. A time or a number stands on its column's side.
   - A fixed-width face names an Arabic one after it (`MONO`).
   - A page's or an export's few words are in the language of its writing. Chapters and a description, which are published, keep a part's Arabic name only where the work itself is in Arabic.
   - An Arabic email says what came and from whom («مشاركة جديدة من مها»), since a verb would have to know whether she is a woman. In either language each block of a person's words runs its own way and keeps its lines.
   - In Word a paragraph has its way and no side (ADR 0143).
8. **On screen the side belongs to the box, and a card, a row and a column each have one.**
   - A line, a paragraph, a title or a wording of the writer's is `<Words>`: its box has its direction and language, so Arabic stands at the right and is cut at the end of its words. `<Bidi>` is for a run inside a line.
   - A card or a row of a list takes the side of the words in it, and the studio's small line goes with them (`base.css`). In a table a column and its head have the side of most of what stands in it (`sideOf`).
   - A name keeps to what it stands beside: its icon in the Navigator and in a menu, its checkbox, its stamp in a list of places, the heading over it. A sheet made for somebody has the sheet's side throughout. In the Navigator the small words beside a name go before the name is cut.
   - One thing said in both languages on a wide list stands level, English at the left and Arabic at the right. Said in one, it has the whole width.
   - A sentence of the studio's that quotes the writer is drawn with each quote apart (`quotesApart`), and names in a row through `apart`.
   - The bar that flashes on a section stands where its words begin, and the arrows of an Arabic month go the way its days run.
9. **The writer's words are found and put in order one way.** Every list with a search field, and @, asks what Find asks (`holdsTyped`, `findSearchSpans`): without the marks, whichever hamza, in either figures. An alphabetical order is the language's own (`alphabetical`).
10. **A box for a number takes ٢٥.** There is one, `NumberField`: a text field with the number pad that turns ٠-٩ and ۰-۹ into 0-9, with the limits and the arrow keys' step of the browser's own (GOV.UK Design System's whole numbers; the ARIA spin button). A box for a sentence grows with it (`SentenceField`).

## What holds it

The owner, 2026-12-30: "not only fix the arabic but ensure they never happen again". Each of these failed when its old fault was put back once. An exception is written beside its rule with a reason, and the list only gets shorter.

- **Every file:** `everyFileInArabic.test.ts` makes each item of each project type's folder, each list and Export format on its own, the Word files and the pages on a link, from Arabic writing and from Latin, and reads them back: no English but the writer's, no Latin marks, no bare name, the side of each block, the length of each name. A new item, maker or download fails until it is made there.
- **Every email:** `apps/share/src/everyEmailInArabic.test.ts` does the same for each function that builds one.
- **The source of what leaves:** `arabicFilesGuard.test.ts` fails on a side given to a Word paragraph, a Word file made elsewhere, a bare quote, a comma or a count by hand, a hand-made file name, times round an arrow, a cell that runs from the left, and a fixed-width face alone, and says what to use.
- **The source of the screens:** `arabicLaws.test.ts` fails on a box that holds one `<Bidi>`, a number box of the browser's, a search or an order made by hand, a name bare in a row, in quotation marks or in a sentence, here or made in one place and drawn in another, a finding drawn without its quotes apart, an empty box that forgets its example or takes it for words typed, a field with no way of its own, words cut inside a letter or a word, and a tanween after its alef. `saidApart.test.tsx` draws the parts that say a name, and `arabicSides.test.tsx` the flashing bar, a month's arrows, and the boxes that hold a name with the studio's words about it. `PublishView.test.tsx` makes the folder and reads Hand off's list against it.
- **The stylesheets:** `arabicStyles.test.ts` fails on a cut that takes the tops and feet of letters or the start of a name in the other language, a second rule for lines cut, spacing put back on Arabic, a family with no Arabic face, fixed width on words, a heading narrower than its longest word, a lit word whose tanween falls outside its colour, a mark's line that runs past its words in Firefox, and an Arabic box put at its own end where the right is meant.
- **Every screen, drawn:** `e2e/arabicEverywhere.spec.ts`, with the phone's and the tablet's, writes Arabic in every field of a project of each type and a page of each Format, opens each row, window, sheet and pane, and measures what is drawn: the side and the direction, first words, a name's or a number's beginning, or the ink of letters cut, a word broken on two lines, letters spaced or in capitals, a name not set apart, the language said, the face, a box that does not turn, and words drawn over their neighbour. It names the screen and the words, and leaves a picture. What stands as it does on purpose is one list in `arabicMeasure.ts`; a row nothing needs any more fails too.
- **A new screen:** `arabicScreens.test.ts` fails by name on a file that draws a screen, a project type or a Format that no part of the walk comes to, and a part of the walk fails when one of its own screens never comes up.

## Units

| # | Unit | State |
|---|---|---|
| AR-1 | Points 1 to 5, on SX-1, proved on screen (`e2e/arabic-project.spec.ts`: 36 checks in Chromium, Firefox and WebKit, three sizes, English and Arabic) | landed 2026-09-26 |
| AR-2 | An Arabic structure for the written formats (newsletter, thread, article and the rest), found from Arabic writers' own practice as the video's was | landed 2026-12-28 as C9-13; the words wait for a native reading (A12) |

## Stated limits

- The chrome (menus, buttons, labels) stays English until the owner's word on D11. This includes the tree's role note and "Untitled section" in Skim, Reels and the tree. The audit's §C lists what an Arabic interface would need, for that day.
- Only the video's Script has an Arabic name of its own. A Campaign's and a podcast's documents are still named in English in the Navigator ("Message", "Newsletter").
- Setting the language changes the document that is open. The project's other documents keep the parts they started with.
- Between about 600 and 1080 px wide, the status bar's four readouts (format, language, clocks, length) share the room and each ends in an ellipsis. On the desk sizes (1280 and up) every readout is whole. No record names which readout gives way first. The phone and tablet shape (ADR 0247) replaces the bar below 840.
- The shot list's field names are built as "[column head] for this shot", so an Arabic head gives a name in two languages, such as «الإلقاء» for this shot (`DeliverablesView.tsx:554`). These are names for a screen reader, not visible text, and they are queued.
- A Translation still does not show its source beside the target (ADR 0203's own limit). That is a separate row.

## Consequences

- An Arabic writer's project is Arabic wherever its content is: the parts they didn't type, the title, the files and the hand-off.
- Its layout keeps Arabic letters joined and its lines whole.
- Of the six extra steps, only setting a pace is left.
