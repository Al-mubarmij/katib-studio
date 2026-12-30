# A document's language and direction

_A pattern record (ADR 0237). Drafted 2026-09-25 by the Arabic grounding pass from the
corpus's first-party pages; not yet indexed in `../INDEX.md` (read-only pass). Every word
below is quoted from the source named; an element no source gives is left out._

- **Pattern:** the writer's document runs in the direction of what they type; one control
  overrides it per paragraph; a language or direction is declared, if at all, once and
  remembered; the interface itself follows the display language, never the content
- **Sources:** Google Docs Editors Help, "Edit & view text from right to left",
  https://support.google.com/docs/answer/65166?hl=en&co=GENIE.Platform%3DDesktop (the record
  follows Docs for the toolbar control and the account setting); Microsoft, "Using
  right-to-left languages in Office",
  https://support.microsoft.com/en-us/office/languages/using-right-to-left-languages-in-office
  (the editing-languages table and the two paragraph buttons); Apple, "Use bidirectional
  text in Pages on Mac", https://support.apple.com/guide/pages/use-bidirectional-text-tan297cf5754/mac
  (the conditional button; cells follow the keyboard); the Obsidian rtl plugin,
  https://github.com/esm7/obsidian-rtl (a remembered per-file declaration and a status-bar
  indicator). Where they differ — Docs shows the control only when RTL text exists, Pages
  only when an RTL language is installed, Word always — this record follows Docs, because it
  reads the document rather than the machine. All as fetched in
  `docs/studio/research/arabic-writing-software.md`.
- **Date:** 2026-09-03 (the corpus's fetch); re-read 2026-09-25

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | button | Paragraph direction | sets the direction of the paragraph the caret is in (Docs toolbar) |
| 2 | button | Right-to-left | sets the paragraph right to left (Word, Home ▸ Paragraph, beside alignment) |
| 3 | button | Left-to-right | sets the paragraph left to right (Word) |
| 4 | button | Paragraph Direction | the same, in Pages' Format sidebar under Text ▸ Style ▸ Alignment; "appears only if an RTL language is in the device's preferred-language list" |
| 5 | toggle | Always show right-to-left controls | keeps the controls visible in Docs, Sheets and Slides; otherwise they "surface automatically when a document contains RTL text or the user types in an RTL language" (account Settings) |
| 6 | button | Add a Language | adds an editing language to Word's list, per dialect: "Arabic (Egypt)", "Arabic (Saudi Arabia)" (File ▸ Options ▸ Language) |
| 7 | other control | Choose Editing Languages | the table of the languages added (Word) |
| 8 | other control | Context | a direction value that "resolves from the first character's language" (Access and Excel) |
| 9 | other control | Column order | right-to-left or left-to-right for a table (Docs, Format ▸ Table ▸ Table properties) |
| 10 | button | Table Direction | reverses "header rows, column order, and elements" (Pages); menu: Reverse Table Direction |
| 11 | menu item | Default Text Direction | Auto, LTR, RTL for files with no setting of their own (Obsidian) |
| 12 | toggle | Remember Text Direction Per File | keeps each file's own choice (Obsidian) |
| 13 | menu item | Switch Text Direction | a command, bindable to a hotkey (Obsidian) |
| 14 | other control | — | "a status-bar direction indicator that is clickable to toggle" (Obsidian) |
| 15 | text | `direction: rtl` | front matter that "overrides everything else and survives reloads" (Obsidian) |

## Steps

1. The writer opens a document. Nothing asks its language; the page is in the interface's
   direction.
2. The writer types Arabic. The paragraph runs right to left; in Docs the direction controls
   appear; in Sheets the cell switches "automatically… It will switch back if you start to
   type in a left-to-right language"; in Pages a table cell takes "the current keyboard".
3. The writer presses Return. Direction "carries to the next paragraph" (Pages).
4. The writer presses element 1, 2, 3 or 4 on a paragraph that resolved wrongly (an Arabic
   line that opens with a Latin name). That paragraph flips; with a mixed selection "the
   paragraphs are formatted to match the first paragraph in the selection" (Pages).
5. The writer who wants the controls always on turns element 5 on, once, at the account.
6. The writer who wants the machine to know their variety adds it once (elements 6, 7).
7. The writer who wants the document to remember its direction sets element 12 or writes
   element 15; element 14 shows what is in force and toggles it.
8. The interface never mirrors for any of this: Microsoft's RTL features "use the display
   language to determine the screen layout direction".

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1–4 | the direction pair in the formatting toolbar, per paragraph | the same control; the studio's own words are the pair's | ADR 0175 |
| 5 | (none; the pair is always shown) | one pattern, one implementation; nothing to surface | ADR 0046 |
| 6, 7 | (none) | the studio declares no application language; chrome is English | FR-U216, D11 |
| 8 | `dir="auto"` on every paragraph and heading of the page and on every field; words that are only shown run the way they are mostly written, and `languageOfText` gives `lang` by the same count | the same first-strong rule where somebody types, as the default not an option; where nobody types, the Closure Library's count of words. The box that holds the words has the direction, so they stand and are cut on their own side; a column of a table has one side, as in Sheets | ADR 0164, ADR 0240 §5, ADR 0243 §6 and §8 |
| 9, 10 | (none on the page; the hand-off reverses table columns in code for an Arabic delivery) | tables are not on the page; the delivery's tables follow the delivery language | ADR 0104 |
| 11, 12 | File ▸ Language: Automatic, Arabic, Arabic (Egyptian), Arabic (Levantine), Arabic (Gulf), Arabic (Moroccan / Maghrebi), English, Arabic and English | the project declares a language, not a direction, once, and remembers it; Automatic is element 11's Auto and stores nothing; direction still follows each paragraph (element 8); the menu's home is Docs' | ADR 0243 §1 |
| 13 | (none) | the choice is set once per project, not switched while writing | ADR 0243 §1 |
| 14 | the status bar names the choice in force (Automatic included); pressing it opens File ▸ Language's rows | the indicator that is the control; the hand-off's "Delivery language" starts on the same choice | ADR 0243 §1 |
| 15 | (none) | the choice lives with the project and travels in a `.ktb` and a shared project; the writing carries no front matter | ADR 0243 §1 |
