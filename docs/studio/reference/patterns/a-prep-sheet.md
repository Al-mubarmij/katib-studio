# A prep sheet

_A pattern record (ADR 0237), written from `TEMPLATE.md` for unit VD-20 of ADR 0257 (roadmap row P34-brief): the Prep sheet, on the desk and on a phone (`apps/studio/src/pages/editor/brief/PrepSheetView.tsx`, `PhonePrepSheet.tsx`), and its files (`packages/core/src/prepSheet.ts`). Provenance: Opus 5.6 · subagent · 2026-12-24._

- **Pattern:** everything a project already holds on its subject, on one page that is only read, to go over or print before the writing.
- **Sources:**
  - Zotero, "Reports", https://www.zotero.org/support/reports, and the page it makes, `chrome/content/zotero/xpcom/report.js` in github.com/zotero/zotero (both read first-hand 2026-12-24). A right click on a collection makes one page of its items: each item's title, its type first among its details, its notes and its tags. A field with nothing in it is left out, and so is a section. An address is a link where it starts with http. The page is made each time, and is printed or saved from its own window.
  - Obsidian Help, "Backlinks", https://obsidian.md/help/plugins/backlinks (read first-hand 2026-12-24). Unlinked mentions: where the other notes in the vault say this note's name, by note, with the words around it, each a way to its place.
  - Apple, iPhone User Guide, "Export or print notes", https://support.apple.com/guide/iphone/export-or-print-notes-iphdf551cfa2/ios (read first-hand 2026-12-24). A phone prints the open note from its menu.
  - The page's own shape, a heading, its acts, then groups of places, is a name's page (`a-names-own-page.md`), and its files are the script's own printed page and Word file.
  - **Where they differ:** Zotero gathers what it holds and never searches. Obsidian searches and never prints. The sheet does both, and looks only for the names and keywords the writer ticks, because most of them are common words in a writer's other projects.
  - **Not confirmed:** no product was found that gathers a brief, its materials and what the writer said before on one page. A search for one control that says both "print" and "save as PDF" found none; products have Print, and the browser's window saves the PDF.
- **Date:** 2026-12-24

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | heading | Prep sheet | The page's name. |
| 2 | button | Print | Opens the browser's print window, which also saves a PDF. |
| 3 | heading | [a part's name] | One for each part with something in it. |
| 4 | text | [a brief field's name and its answer] | The brief, as written. |
| 5 | button | [a material's title] | Goes to the material. |
| 6 | text | [its kind, and where it came from] | Its type first, as Zotero has it; a web address is a link. |
| 7 | button | “[marked words]” | Goes to the words in their material. |
| 8 | button | [a name or a keyword] | Goes to the name's page, or to Keywords. |
| 9 | checkbox | [a name or a keyword] | Looks for it in the writer's other projects. |
| 10 | text | [how many places, in how many documents] | The size of what was found. |
| 11 | button | [the words around a place] | Goes to the place. |
| 12 | text | [project · document · section] | Where the place is. |

## Steps

1. In the Brief the writer presses Prep sheet. The page is made then, from what the project holds.
2. They read it: the brief, each material with the words marked in it, the names and terms, the keywords.
3. They tick a name or a keyword. The places their other projects say it stand under it, the newest first.
4. They press an entry and are at its place. Back returns to the sheet, at that entry, with the ticks as they were.
5. They print it, save it as a PDF from the print window, or download the Word file. What is ticked is in the file, whole.

## Sizes, states and gestures

- The sheet is only read. A part with nothing in it is not there, and nothing says so.
- The parts' names are in the project's language where it has set one, and so are the files'. Each line reads from its own side.
- A name is looked for in every form it has, with Arabic's joined letters, as a whole word (`motifs.ts`).
- The first five places show, with the rest behind one row that counts them. A file has them all.
- Ticks last until the writer leaves the sheet for somewhere else. Nothing of the sheet is kept in the project.
- On a phone it is a screen pushed from the Brief, its entries rows; Print and Download Word are in More, and the names and keywords are ticked on a screen of their own.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 2 | Download Word | The script's own second file, beside Print. | ADR 0257 |
| 8 | ([its other forms]) | After the name, the forms the writer gave it. | ADR 0257 |
| 9 | Names and keywords | The group of ticks, and on a phone the screen they are on. | ADR 0247; ADR 0257 |
| 10 | Searching… | While a long library is read, the Library's own word. | ADR 0257 |
| 10 | “[word]” is not in any other project. | A tick that finds nothing has to answer. | ADR 0257 |
| 11 | Show [n] more | The rest of a long list, the Inspector's own control. | ADR 0257 |
| 11 | Show fewer | The same, open. | ADR 0257 |
| 4 | Nothing written yet. | The project holds none of it. | ADR 0257 |
