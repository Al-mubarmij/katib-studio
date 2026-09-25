# The Cuts tray

_A pattern record (ADR 0237), written from `TEMPLATE.md` on 2026-09-25 for the place a removed section waits and comes back from (`CutsTab.tsx`, `cutsStore.ts`, `StudioProvider.tsx:4692-4826, 5996`). J9 proposed this record (`scratchpad/own-journeys/journeys/sections.md`); this is its first draft. Draft for the main session._

- **Pattern:** The place removed units go instead of being deleted: a list of them by their words, a search, and a way to put one back where it was.
- **Sources:**
  - Ulysses Help, "Sheets & Groups", read 2026-09-25: https://help.ulysses.app/567894-sheets-groups ("To delete a sheet or group on Mac, right-click it in the sheet list and select Move to Trash. The sheet will be moved to your trash folder, where it will remain until you manually empty the folder.").
  - Literature & Latte, Scrivener keyboard shortcuts (macOS), read 2026-09-25: https://scrivener.tenderapp.com/help/kb/macos/keyboard-shortcuts (Documents ▸ Move to Trash ⌘⌫).
  - Notion Help, "Duplicate, delete & restore content", https://www.notion.com/help/duplicate-delete-and-restore-content, as J9 read it on 2026-09-25 ("Search for a specific page"; "Restore page"). Not re-read this pass; where a restored page lands is not found.
  - **Where they differ:** Ulysses and Scrivener call it the Trash and empty it by hand; Notion's Trash restores by a button. The record follows Notion for the restore and both for the rule that nothing is deleted by the act itself.
- **Date:** 2026-09-25

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | menu item | Move to Trash | Takes the unit out of the piece and into the tray (Ulysses; Scrivener ⌘⌫). |
| 2 | field | Search for a specific page | Finds a removed unit by its words (Notion). |
| 3 | text | [title] | The removed unit, by its words (Notion; Ulysses' trash folder). |
| 4 | button | Restore page | Puts the unit back (Notion). |
| 5 | text | — | The tray keeps the unit "until you manually empty the folder" (Ulysses). |

## Steps

1. The person removes a unit (1). It is in the tray, not gone.
2. They open the tray; the removed units are listed by their words (3), searchable (2).
3. They press Restore (4). The unit is back in the piece.

## The studio's tray against the pattern

| Studio today (`CutsTab.tsx`) | Element | The record |
|---|---|---|
| Insert ▸ Remove "[title]", the "×", the row's menu; the notice "Section and its attached records moved to Cuts." with Undo | 1 | kept |
| "Search cuts" | 2 | kept |
| the title (`autoDir`), a preview, "Cut [when]"; "No cuts yet. Removed sections are kept here so nothing is lost."; "No cuts match your search." | 3, 5 | kept |
| "Restore" on a section; "Put back" on a removed take; the notice "Section and its attached records restored from Cuts."; the section back at its old index; nothing revealed | 4 | one word, "Restore"; the restored section pulses in its place, in view |

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | Cuts, not Trash | The studio's word for removed material, from the cutting room; the removal carries the section's records with it | ADR 0039; J9's open point ("Cuts" against "Trash") stands for the main session |
| 2 | Search cuts | The studio names the field for its list | ADR 0039 |
| 4 | Restore, for a section and for a take | One act, one word; today a take says "Put back" | ADR 0039 (J9 row 6) |
| 4 | the restored section revealed: pulsed, in view | Today nothing shows it; Add and Split reveal, and the studio's own reason for that reveal (QA 11) applies | ADR 0023; open point |
| 3 | "Cut [when]" | A plain fact of time on the row | ADR 0004 |
| 5 | the tray is never emptied by hand | Nothing is lost (the Charter); Ulysses' manual emptying is not carried | the Charter |
