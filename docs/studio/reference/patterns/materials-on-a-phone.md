# Materials on a phone

_A pattern record (ADR 0237), for the phone design's §6.15 and §7.14 (`../phone-design-2026-09-26/phone-design.md`, mocks 29, 61 to 64) and unit P2G of ADR 0247. It holds the words the phone's materials show that the desk's records do not: the list, a material's page, its Sources and passages sheet, and a material read beside the writing (`apps/studio/src/pages/editor/materials/PhoneMaterials.tsx`). Every other word is the desk's, in `a-materials-own-page.md`, `adding-a-material.md`, `acting-on-words-selected-in-a-source.md`, `linking-a-passage-to-the-writing.md`, `the-reading-pane-beside-the-editor.md` and `reading-a-second-document-beside-the-writing.md`. The journeys are `journeys/adding-a-material-on-a-phone.md` and `journeys/reading-a-material-beside-the-writing-on-a-phone.md`. Provenance: Opus 5.5 · the P2G builder · 2026-09-28. No page was fetched for this record: its sources are the ones Pass B and Pass C read and quoted, named below with their read dates._

- **Pattern:** a phone keeps its research as a list of items; a tap opens one as a page to read, its name in the bar. Words selected in it bring the acts on them to a bar at the screen's foot. Its marks, links and citations sit behind one icon at the top, in a sheet. Added material comes from the phone's own picker (files, photos, the camera), a web address or pasted text. Read beside the writing, it is a sheet over the lower half of the page, the writing live above it.
- **Sources:**
  - Ulysses Help, "Images and Sketches", https://help.ulysses.app/en_US/dive-into-editing/images-and-sketches (read 2026-09-25 by Pass C, `journeys/adding-a-material-on-a-phone.md`): on iPhone the dashboard icon, then "Attach an image…"; "an existing photo library/Files image or take a photo with the camera".
  - WebKit, `WKFileUploadPanel.mm`, github.com/WebKit/WebKit (read 2026-09-25 by Pass C): a web page's file control opens the phone's own menu, "Photo Library", "Take Photo or Video", "Choose File", when it names no accepted types.
  - Apple HIG, "Sheets", https://developer.apple.com/design/human-interface-guidelines/sheets (read 2026-09-25 by Pass C, `reading-a-second-document-beside-the-writing.md`): "When a nonmodal sheet is onscreen, people use its functionality to affect the parent view without dismissing the sheet. For example, Notes on iPhone and iPad uses a nonmodal sheet"; the medium detent "about half of the fully expanded height"; "People expect to swipe vertically to dismiss a sheet".
  - Material Design 3, "Supporting pane", https://m3.material.io/foundations/layout/canonical-layouts/supporting-pane (same pass): "A bottom sheet can be useful for keeping focus on the primary pane while providing access to supporting information."
  - Material Design 3, "Toolbars", https://m3.material.io/components/toolbars/guidelines (read 2026-09-25 by Pass C): "Show the navigation bar on primary pages, and toolbars on subsequent pages with actions".
  - Apple HIG, "Lists and tables", https://developer.apple.com/design/human-interface-guidelines/lists-and-tables (as quoted by Pass B, `../phone-design-2026-09-26/phone-plan-B-the-project-views.md` §3.14, read 2026-09-26): "People appreciate being able to reorder a list"; "In iOS and iPadOS, people must enter an edit mode before they can select table items".
  - Kindle on iPhone, as TechWiser describes it (a secondary source, read 2026-09-26 by Pass B, the same §3.14): "tap on the 'Notes' icon at the top. You'll see all the highlights… Tap on a highlight to go to that page".
  - Where they differ: Ulysses attaches into a sheet, the studio keeps each item on its own; Kindle's notes open as a screen, the studio's as a sheet at the large height over the page (Apple's sheet). No writing app shows a second document beside the writing on a phone (`reading-a-second-document-beside-the-writing.md`), so that part follows Apple's nonmodal sheet and Material's supporting pane.
- **Date:** 2026-09-28

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | other control | — | The list of items, a row each; a tap opens the item as a page (Notes' list of notes; Kindle's library). |
| 2 | menu item | Attach an image… | Ulysses on iPhone: the way in for a picture, then the phone's own picker or the camera. |
| 3 | menu item | Photo Library · Take Photo or Video · Choose File | The phone's own menu for a web page's file control (WebKit); the page draws none of it. |
| 4 | button | — (the notes icon at the top) | Kindle: every highlight of the book in one list; a tap on one goes to its page. |
| 5 | other control | — | The toolbar at the foot of a page with its actions (Material Toolbars): here, the acts on the words selected. |
| 6 | other control | — | A nonmodal sheet at the medium detent, the parent view usable above it; a swipe down dismisses it (Apple; Material's supporting pane). |
| 7 | other control | — | A list's edit mode, in which its rows are reordered (Apple HIG Lists and tables). |

## Steps

1. The writer opens the project's Materials row. The list shows each material, its name and where it came from.
2. They tap "Add a material", then "From a file…". The phone's own menu offers the photo library, the camera and Files; the chosen file becomes a material and its page opens.
3. They read the page, hold a finger on a sentence and drag the handles. The toolbar at the foot offers "Keyword" and "Insert into the writing".
4. They tap ▤. The Sources and passages sheet lists its sources, its marked passages, its links and its sections; a tap on a passage shows its words on the page.
5. On the document, they choose Read beside ▸ the material. The sheet rises over the lower half; the writing stays live above it.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | Materials | The list's title: the Navigator branch's own word, the project screen's row that pushes it | ADR 0039; the phone design §7.14 (ADR 0247) |
| 1 | Used | A row's second line while a section cites the material: the tree row's own note | the phone design §7.14 (ADR 0247) |
| 1 | Used · [where it came from] | The same, then the web address's host, or a kept file's kind and size ("Used · PNG image · 240 KB"): the name is the row's title, so line 2 never says it again. Those alone when no section cites it; a pasted material shows "Used" alone, or nothing | the phone design §7.14 (ADR 0247) |
| 1 | · | The dot between a row's facts, as the Library's rows part theirs | the phone design Part 0 (ADR 0247) |
| 1 | Add a material | The create button's name and its sheet's title, the project screen's Add menu's own row (`phoneMenus.ts`); the desk's "+" is "Add material" | the phone design §7.14 and Part 5 (ADR 0247) |
| 1 | Remove | A row's swipe, which removes it at once; the notice offers Undo | `swipe-actions-on-a-row.md`; the phone design §7.14 (ADR 0247) |
| 1 | Read beside the [script] | A row's menu and the page's More: the desk's "Read "[title]" beside the [Script]", in the row's own place, so without the name | the phone design §7.14 (ADR 0247) |
| 1 | Remove "[the material's name]" | A row's menu and the page's More, last and red: the tree row's own (`a-material-in-the-project-tree.md` row 4) | ADR 0244 §6 |
| 1 | Removed "[the material's name]". | The notice after a removal, with Undo, said only once the material has gone; the instruments' "Removed [the record's name]." with the material's name in quotes as the menu row has it | the phone design Part 9 ("Moved to Trash" with Undo; ADR 0247) |
| 2 | From a file… · From a web address… · Paste text | The desk's three ways in (`adding-a-material.md`), each with its glyph: a page, a globe, a clipboard (mock 62). The file control names no accepted types, so the phone offers Photos and the camera (element 3) | ADR 0244 §1 and §2 |
| 4 | Sources and passages | The page's one standing icon (▤), named on hover and to a screen reader, and the sheet's title | the phone design Part 11 (ADR 0247) |
| 4 | Rename… | The page's More's first row: the name becomes a field in the bar, as a document's does (`a-document-menu-in-the-title.md` row 2) | the phone design §7.14 (ADR 0247) |
| 4 | Open "[the material's name]" | A kept file's row: it opens in the phone's own viewer (`an-attached-file-in-a-list.md` row 6) | ADR 0244 §1 |
| 4 | Download | A kept file's row: the file as it came (`an-attached-file-in-a-list.md` row 8) | ADR 0244 §1 |
| 4 | Replace with a new version | A kept file's row: a new file in its place, the old one kept as a material of its own (`an-attached-file-in-a-list.md` row 9) | ADR 0244 §1 |
| 4, a web address | [the address], a link under the bar | The desk's "Open in new tab" is the tap on the address, which opens it the same way; it is a field while the material is edited, empty, or not an address a browser opens | the phone design §7.14 (ADR 0247) |
| 5 | Keyword | The toolbar's first act and the sheet it opens: the words in quotes, their keywords as chips with their ×, and the desk's field standing open with the keywords in hand as its suggestions | the phone design Part 11 (ADR 0247) |
| 5 | Done | The Keyword sheet's act, which keeps what is typed; and the end of the sources' order mode | the phone design §7.14 (ADR 0247); `a-sheet-and-its-heights.md` |
| 5, linking | Cancel · Linking from the [script] · “[the words]” · Link selection | The desk's banner as a bar of 88 at the foot: Cancel leading, Link selection trailing and dimmed until words are selected, the writing's words on one line under them | the phone design §7.14 (ADR 0247) |
| 5 | Select the words in this source that those words rest on, then link them. | A dimmed act says why when tapped, as the notice: here the desk banner's sentence. Every dimmed act on a phone's bars does the same with the desk's tooltip or the menu row's second line ("Insert into the writing" while nothing can take the words, the keyboard bar's Add comment at a caret) | ADR 0247 P2G |
| 5 | Insert into the writing | From the material's own page the writing is out of sight, so a selection in it is not written over: the words go after it. Beside the writing, the selection is in view and is replaced (ADR 0230 §3 rule 1) | ADR 0230 §3; ADR 0247 P2G |
| 6, 4 | — (the source's linked words underlined) | A link is marked in the source as in the writing (mock 29), in the sheet beside and on the page; a tap on them goes to the writing's words, selected there, as "Go to the script" does | ADR 0247 P2G |
| 6 | Link recorded; source not checked. | The desk's notice after a link; it goes by itself after ten seconds, as the phone's other notices do (§3.11) | ADR 0228; the phone design §3.11 |
| 7 | Edit | The Sources and passages sheet's act, with two sources or more: the list's order mode, in which each source has its remove and its handle | the phone design §7.14 (ADR 0247) |
| 7 | Move source [N of M] | A source's handle in the order mode: a drag moves it a row at a time, and the arrow keys move it for a keyboard; the desk's "Move source up" and "down" as one control | the phone design §7.14 (ADR 0247); ADR 0170 |
| 4, the sheet | More actions for “[the words]” | A marked passage's or a link's ⋯, named by the words it holds: "Insert into the writing" and "Remove keyword" on a marked passage, "Unlink" and, while its source end is detached, "Reattach source" on a link | the phone design §7.14 (ADR 0247); ADR 0136 |
| 4, the sheet | These words are not in the source any more. | The reason "Insert into the writing" is dimmed on a detached passage, the desk's own | ADR 0228 |
| 6 | Close the materials pane | The sheet's close glyph: the desk pane's own name for it | ADR 0244 §3 |
| 6 | Open in full | The sheet's More's first row, which pushes the material's page; then every material by its title and kind, the one shown ticked | ADR 0244 §3 |
| 6 | — | With the keyboard up the sheet drops to its bar, so the caret above stays in view; it rises again as the keyboard goes | ADR 0247 point 6 |
