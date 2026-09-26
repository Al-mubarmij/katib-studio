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
| 2 | app | chooses Remove | gone, undo with ⌘Z; since ADR 0244 §6 whatever links to it: the writing's passage links (a Cut's too) detach, its section links and marked passages go, and ⌘Z brings them back. Before it, a linked material showed the notice "Unlink this Material from every Section and passage before removing it." and a keyworded one "Remove the keywords on this Material’s passages before removing it." | `StudioProvider.tsx`, `removeMaterial` |
| 3 | app | before ADR 0244 §6, to remove a linked one: opened the material's page, pressed "Unlink X from Y" on each chip and "Unlink" on each passage link and "Remove keyword" on each keyword, then step 1 again; no longer needed | the page's chips and lists | `MaterialReader.tsx` |

**Counts today:** 2 steps for any material, linked or not (ADR 0244 §6). Before it, a linked one took 2 + one click per link and per keyword + 2, and the row promised Remove and refused after the choice. No Trash; ⌘Z is the way back.

## Differences

| Step | Studio's step | Reason | Ruling |
|---|---|---|---|
| 1 | Remove "[title]", always acting: the writing's passage links to it detach, its section links and marked passages go, and ⌘Z brings the material back with all of them | No source read refuses a delete because of a link; the studio's refusal after the choice was the dead end (`../patterns/a-material-in-the-project-tree.md`, Differences row 4) | ADR 0244 §6 |
| 2 | gone with ⌘Z as the way back; no Trash | The studio's edits are one ledger with undo (ADR 0024); a Trash is a second store no other studio surface has. Scrivener's Trash is the precedent the studio does not copy | ADR 0024; ADR 0244 §6 settled the open point this row carried: a material the writing links to goes in one act, its links detached |
| 3 | one act on the material's page: "Unlink all" is not in any source; kept as today, one per link | No source has a bulk unlink on the item; Zotero's Unlink Citations is document-wide, not per item | ADR 0237 §2 |
