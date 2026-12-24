# Who speaks a line

_A pattern record (ADR 0237), written from `TEMPLATE.md` for unit VD-13 of ADR 0257 (roadmap row P34-dub): the Speaker of a shot row, on the desk and on a phone (`apps/studio/src/pages/editor/deliverables/SpeakerField.tsx`, `phoneSpeaker.tsx`). Provenance: Opus 5.6 · subagent · 2026-12-24._

- **Pattern:** a line has the name of who speaks it. The name is picked from those already used, or typed when it is new. A name put right on one line is right on every line that has it.
- **Sources:**
  - Descript Help, "Speaker labels", https://help.descript.com/script-editing/speaker-labels.md, and "Speakers", https://help.descript.com/script-editing/speakers.md (read first-hand 2026-12-24). A label opens a list with the project's speakers at the top. "New speaker" takes a name. Renaming is a separate act, from any label with that name, and changes every one in the project.
  - Microsoft Learn, "Edit speakers in Azure AI Video Indexer", https://learn.microsoft.com/en-us/azure/azure-video-indexer/edit-speakers (read first-hand 2026-12-24). A list over each line. "Assign a new speaker" and a choice of another speaker change that line only; "Rename selected speaker" changes every line with the name. Names should be unique.
  - Final Draft, "Using Final Draft SmartType", https://www.finaldraft.com/blog/using-final-draft-smarttype-maximizing-efficiency-and-consistency-in-your-final-draft-workflow (read first-hand 2026-12-24). The list is made from the names the script has, and is offered while a name is typed.
  - W3C, ARIA Authoring Practices, "Combobox", https://www.w3.org/WAI/ARIA/apg/patterns/combobox/ (read first-hand 2026-12-24). Down opens the list and moves in it, Enter takes the row, Escape closes, and focus stays in the field. With no row picked, what was typed stands.
  - **Where they differ:** Descript and Video Indexer pick from a menu and type a new name in a second step. Final Draft types in place, with the names under the cursor. The desk follows Final Draft, since the shot list's other columns are typed in place; a phone follows Descript, since a row there opens a list. In both, a new name and a renamed one are two acts, as Descript and Video Indexer have them.
  - **Not confirmed:** Final Draft's own help on which key takes a name. Its site refuses automated reading. The keys are the W3C's.
- **Date:** 2026-12-24

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | field | Speaker | Who speaks this line. Opens the names already used. |
| 2 | menu item | — (a name) | Puts that name on this line. |
| 3 | menu item | New speaker | Puts a name nobody has yet on this line. |
| 4 | menu item | Rename selected speaker | Changes the name on every line that has it. |

## Steps

1. The writer opens the shot list. Each row has Speaker beside Delivery, empty until they fill it.
2. They click the field, or press Down. The names already on the rows show first, in the order of the script, then the speakers of the quote cards, then Names and terms.
3. They type. The list narrows. Down and Enter take a name; Enter or Tab alone keeps what was typed, on this row.
4. On a row that already has a speaker, a new name can mean another person or a name put right. The list has both: New speaker, and Rename. Rename changes every row and quote card with the old name, and one Undo takes it back.
5. They clear the field and leave it. The row has no speaker.
6. The CSV, the readable page and the hand-off have a Speaker column once a row has one.

## Sizes, states and gestures

- The list hangs under the field at its start edge, over it near the foot of the window, and moves with the table.
- No row is picked until an arrow picks it, so Enter never takes a name the writer did not choose.
- Escape closes the list and puts back the name the row had.
- On a phone Speaker is a choice row over Delivery. It opens the names, with New speaker and Rename under them, each one field with the keyboard up. Return or Back keeps the name. After a rename the notice has Undo.
- The table's fields are at least 8rem wide, so a name shows whole; past the panel's width the table scrolls in its box, and the page does not.
- Each name is in its own direction, whatever the page's. A row's number and times on a phone keep theirs beside an Arabic name.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | [Speaker] for this shot | The field's name read aloud, in the form the row's other fields have. | ADR 0058 |
| 3 | New speaker “[name]” | The name is already typed when the row shows. | ADR 0257 |
| 4 | Rename “[name]” to “[new name]” | Both names, since the row that had the old one is under the list. | ADR 0257 |
| 4 | Rename | On a phone, the act on the name that is ticked over it. | ADR 0247; ADR 0257 |
| 4 | Renamed “[name]” to “[new name]”. | The other rows are off the phone's screen. | ADR 0247 |
