# A piece started from something found

_A pattern record (ADR 0237), written from `TEMPLATE.md` for Write from it (roadmap row CY, `../two-instruments-design-2026-12-27.md`). Provenance: Opus 5.6 · subagent · 2026-12-28._

- **Pattern:** what the person has in front of them becomes the start of a new piece, or is put at the end of one they have. They choose the kind of piece in the window that makes any project, and it opens with their words in it. What those words rest on is kept with the piece as it stood that day, beside the page.
- **Sources:**
  - Pages' template chooser and Xcode's new project window, as `a-create-button-and-its-menu.md` records them: the kinds as one list with the first picked, a Language pop-up at the leading corner, Cancel and Create at the other.
  - The phone's sheet, `a-window-on-a-phone.md`: Cancel and the act in its top bar, a choice as a row that pushes its list.
  - Google Drive Help, "Copy a file", https://support.google.com/drive/answer/2375091 (seen 2026-12-28): a copy is made in the place somebody chooses, and the file it was made from stays where it was.
  - Literature & Latte's forum, "Append selection to document", https://forum.literatureandlatte.com/t/append-selection-to-document/19844 (seen 2026-12-28): Scrivener puts what is selected at the end of a document picked from a list of the project's own.
  - The studio's own link between words and their source, `reading-a-second-document-beside-the-writing.md` and `an-exact-quote-against-its-source.md` (ADR 0244): a press on the words opens the source at its words.
  - **Where they differ:** Scrivener sends the words from a menu and the writer stays where they are. The record opens the page they went to, because the person is about to write there.
- **Date:** 2026-12-28

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | button | — | Opens the window. |
| 2 | radio group | [each kind that can be made] | The kind of piece. Where the project holds writing already, its documents, the one the words go into. |
| 3 | pop-up menu | Language | The language the piece is written in. |
| 4 | button | Add to a project | The person's other projects, for a copy of what was found. |
| 5 | button | Cancel | Closes the window and makes nothing. |
| 6 | button | Create | Makes the piece and opens it. |
| 7 | button | Add | Puts the words in the document, or the copy in the project, and opens it. |
| 8 | button | Back | From the projects to the kinds. |
| 9 | text | [what was found, as it stood that day] | Beside the page, to read. The number the words stand on is marked. |

## Steps

1. The person presses 1. The window opens with the first kind picked and the language the count is in.
2. They press Create. The window closes and the project is one of that kind. It opens at its writing, with the sentence in its first part. On a desk or a tablet what it rests on stands beside it.
3. They press the sentence, as any words linked to a source are pressed, and what it rests on opens at its number.
4. In a project that holds writing already, step 1 lists its documents. They press Add. The sentence goes after what the first part of that document says, and one Undo takes it back.
5. They press 4, pick a project and press Add. A copy of what was found opens there. The one they started from stays.

## Sizes, states and gestures

- The window is the New project window, to the pixel: 30rem at most on a desk, a sheet on a phone with its rows and its tick.
- With no other project, 4 is greyed and says why.
- The number is drawn as large as on its own page, with the examples under it in their own words, each on a line. Nothing there can be typed in. It keeps its links, its keywords and its place among the materials like any other.
- In the folder that is handed off it is a page of its own, in the script's folder.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | Write from it | The approved drawing's words, on the button and over the window. | ADR 0261 |
| 1 | ابدأ الكتابة | The same in Arabic, on the button. The window keeps the studio's own language, as every window does. | ADR 0261 |
| 2 | Project type | The group's name for a screen reader, as in New project. | ADR 0023, ADR 0039 |
| 2 | Document | The same, where the choices are the project's documents. | ADR 0039 |
| 2 | Untitled | A document with no name yet, as the tree has it. | ADR 0039 |
| 4 | Add to a project… | The approved design's words. The dots say it asks for more. | ADR 0261 |
| 4 | Project | The projects' name for a screen reader. | ADR 0039 |
| 4 | No other project yet. | Why it is greyed. | ADR 0046 |
| 7 | Sorry, that could not be changed. | In a notice, when the document could not be opened to put the words in; the words every such refusal has. | ADR 0261 |
| 9 | [number] of [number], [day] | The material's name. | ADR 0261 |
| 9 | Yes | Over the examples answered so; then No, and Out where there are any, in the count's own words: «نعم», «لا», «استبعاد». The drawing has none, and a list with no name over it does not say which answer it had. | ADR 0261 |
| — | Count | The row in Hand off, «العدّ», with "What was counted and when, with every example and its answer." | ADR 0261 |
