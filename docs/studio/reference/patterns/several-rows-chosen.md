# Several rows chosen

_A pattern record (ADR 0237), written from `TEMPLATE.md` for the Notebook (ADR 0262 NB-3; drawing 10 in `../people-with-no-fixed-way-2026-12-27/`). Provenance: Opus 5.6 · subagent · 2026-12-28; what is from a search's text and not the page itself says so._

- **Pattern:** a person chooses several things in a list and does one thing with all of them.
- **Sources:**
  - Apple Notes, https://support.apple.com/en-al/118442 (search text): the list's More button has Select Notes; the ones marked are moved together.
  - Ulysses, https://help.ulysses.app/the-library/567894-sheets-groups : on a Mac Shift chooses sheets in the list and a right click has Merge Sheets; on an iPhone and an iPad the list's menu has Select Sheets, and the acts are at the foot.
  - Evernote, https://help.evernote.com/hc/en-us/articles/209004857-Merge-multiple-notes-into-a-single-note (search text): merging makes a new note, and the ones it was made from go to the Trash.
  - Drafts, https://forums.getdrafts.com/t/tip-merging-multiple-drafts-into-one/12360 (search text): drafts are merged in the order they were selected.
  - Apple's photo picker, https://developer.apple.com/documentation/photosui/phpickerconfigurationselection.md (search text): where the order matters, each one chosen has a badge with its number.
  - Scrivener, https://www.literatureandlatte.com/blog/merge-and-split-files-in-the-scrivener-binder (search text): it merges in the binder's order. A list by date has no order of the writer's own, so this is not followed.
- **Date:** 2026-12-28

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | button | More | The list's menu. |
| 2 | menu item | Select Notes | Gives every row a mark. |
| 3 | other control | [mark, with its number] | Chooses the row. |
| 4 | text | [how many] | In the title's place. |
| 5 | button | Cancel | Leaves the choosing. |
| 6 | button | Select All | Every row. |
| 7 | button | Merge | One new note of them, in the order they were chosen. |
| 8 | button | Move | Asks where to. |
| 9 | button | Delete | All of them to the Trash. |

## Steps

1. On a phone the person opens the list's menu and presses Select Notes. Each row has an empty mark. At a desk they hold Command or Shift and press rows.
2. They choose. The title says how many, and each mark has its number.
3. They press Merge. A new note opens with everything in it, and the ones it was made from are in the Trash.

## Sizes, states and gestures

- At a desk the row that is open is the first when Command adds another. Shift takes all between. A plain press opens, and ends it. Escape ends it.
- The menu of a row that is one of them has the same acts.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | More actions | The button's name on hover, as on a row; the page has a More of its own. | ADR 0237 |
| 1 | More actions for the Notebook | The same, read out. | WCAG 2.4.6 |
| 2 | Select notes | The studio's capitals. | ADR 0237 |
| 4 | 1 note | How many. | Drawing 10 |
| 4 | [n] notes | The same, for more than one. | Drawing 10 |
| 6 | All | One word fits beside the title on a phone. | Drawing 10 |
| 7 | Teleprompter | First in the same row of acts: it reads them one after another, in the order they were chosen. | Drawing 10 |
| 9 | Trash | The place they go, as the drawing has it. | Drawing 10 |
| 7 | Selected notes | What the acts are read out as together. | WCAG 2.4.6 |
| 7 | Select two notes or more. | Why Merge is greyed. | ADR 0237 |
| 7 | No note is selected. | Why all of them are. | ADR 0237 |
| 7 | Merged [n] notes | The notice, with Undo, which brings them back. | ADR 0262 point 6 |
| 7 | Sorry, the notes could not be merged. | The notice where it could not be kept. | ADR 0237 |
| 9 | Moved [n] notes to Trash | The notice, with Undo. | ADR 0237 |
| 8 | Moved [n] notes to [the project] | The notice in the project they went to. | ADR 0262 |
