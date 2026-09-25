# Removing a material

_A journey record (ADR 0237), written from `journeys/TEMPLATE.md` on 2026-09-25. Draft for the main session; nothing here is in the repository yet._

- **Journey:** A writer takes a material out of the project, including one the writing still links to, and can get it back if they were wrong.
- **Who walks it:** the writer; rarely.
- **Primary product:** Scrivener. Its Trash is one of the three root folders, documented with the Research folder, and "Move to Trash" is in the binder's menu (`a-material-in-the-project-tree.md`).
- **Cross-checks:** Pinpoint (permanent delete, said plainly), Google Docs citations (Delete on the source's row), NotebookLM (a source deleted upstream), Windows and Figma (the delete row last, greyed when it cannot act; in `a-document-in-the-project-tree.md`).
- **Sources:** Literature & Latte KB, "The Three Root Folders", https://scrivener.tenderapp.com/help/kb/features-and-usage/the-three-root-folders (the Trash is "a folder containing documents that you no longer want to see in other parts of your Binder."; the three root folders "cannot be deleted (though you can rename them if you wish)"); Literature & Latte, "Scrivener 3 User Manual" §A.9, **Move to Trash** "also available from the binder contextual menu" (quoted in `../patterns/a-material-in-the-project-tree.md`); Pinpoint Help, https://support.google.com/pinpoint/answer/11955480 ("Documents are removed immediately and permanently, and cannot be recovered."; "The collection and all its documents will be deleted immediately. Deleted collections and documents can't be recovered."); Google Docs Editors Help, https://support.google.com/docs/answer/10090962 ("Click **Menu** … **Delete**."; what happens to the in-text citations: not found); Gemini Notebook Help, https://support.google.com/gemininotebook/answer/16215270 ("If a video is deleted or made private, sources are auto-deleted from your notebook within 30 days."); Zotero's word plugin, https://www.zotero.org/support/word_processor_plugin_usage ("Unlink Zotero citations in the document by removing the field codes.").
- **Date:** 2026-09-25

## The path

| # | Where | The person does | Meets | Record | Words |
|---|---|---|---|---|---|
| 1 | app | right-clicks the material in the research list | the row's menu: Open… ⁄ Move to Trash last | `../patterns/a-material-in-the-project-tree.md` | "Move to Trash" |
| 2 | app | chooses Move to Trash | the item moves to the Trash folder; the list no longer shows it | `../patterns/a-material-in-the-project-tree.md` | "a folder containing documents that you no longer want to see in other parts of your Binder." |
| 3 | app | if wrong, opens the Trash and drags the item back | the item in its place again | — | not found (the manual's Trash section was not read) |
| 4 | app | empties the Trash | gone for good | — | not found |

**Counts:** 2 steps · 0 emails · 0 typed fields · reversible until step 4. Pinpoint: 1 step, "immediately and permanently".

## Variants

- **The writing links to it** (a citation in the text; a passage taken from it): Docs' "Delete" on the source: what becomes of the citations: not found. Zotero's Unlink turns citations to plain text by the writer's choice. No source read refuses the delete because of a link.
- **A material with marks on it:** Zotero's annotations are the item's; deleting the item: not found.
- **Undo:** Scrivener's Trash; Pinpoint has none; the studio's ⌘Z (`applyEdit`).
- **On a phone:** not found.

## The studio's path today

| # | Where | The person does | Meets | Where in the code |
|---|---|---|---|---|
| 1 | app | right-clicks the material's tree row | Open "[title]" · Read "[title]" beside the [Script] ⁄ Remove "[title]"; Remove is shown enabled whatever the material's links | `contextMenus.ts` 263-266; `commands.ts` 1567-1591 |
| 2 | app | chooses Remove | if unlinked and unmarked: gone, undo with ⌘Z; if a section, a passage or a Cut links to it: the notice "Unlink this Material from every Section and passage before removing it."; if keyworded: "Remove the keywords on this Material’s passages before removing it." | `StudioProvider.tsx` 5268-5295 |
| 3 | app | to remove a linked one: opens the material's page, presses "Unlink X from Y" on each chip and "Unlink" on each passage link and "Remove keyword" on each keyword, then step 1 again | the page's chips and lists | `MaterialReader.tsx` 569-754, 1117-1269 |

**Counts today:** 2 steps for an unlinked material; for a linked one, 2 + one click per link and per keyword + 2. No Trash; ⌘Z is the way back. Dead end: the row promises Remove and refuses after the choice (`a-material-in-the-project-tree.md` fixes this: greyed with the reason).

## Differences

| Step | Studio's step | Reason | Ruling |
|---|---|---|---|
| 1 | Remove "[title]", greyed with its reason while linked or keyworded | `../patterns/a-material-in-the-project-tree.md`, open point 6 | Microsoft's standard delete greyed; ADR 0047 |
| 2 | gone with ⌘Z as the way back; no Trash | The studio's edits are one ledger with undo (ADR 0024); a Trash is a second store no other studio surface has. Scrivener's Trash is the precedent the studio does not copy | ADR 0024; **open point**: whether a removed material that the writing linked to should be allowed to go with its links unlinked in one act (Zotero's Unlink), instead of one click per link |
| 3 | one act on the material's page: "Unlink all" is not in any source; kept as today, one per link | No source has a bulk unlink on the item; Zotero's Unlink Citations is document-wide, not per item | ADR 0237 §2 |
