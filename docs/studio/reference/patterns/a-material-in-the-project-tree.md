# A material in the project tree

_A pattern record (ADR 0237), written from `TEMPLATE.md` on 2026-09-25 for the studio's right-click menu on a material row under the Navigator's Materials branch (`CONTEXT_MENUS['tree-material']`, `apps/studio/src/app/contextMenus.ts`; ADR 0040, second addendum). A click on the row opens the material's reading surface in the middle (`open-material`, `EditorPage.tsx`). Draft for the main session; nothing here is in the repository yet._

- **Pattern:** The menu that opens on a right-click over one reference file kept in a project (a research item, a source file): open it, open it beside the work, and remove it.
- **Sources:** all read on 2026-09-25. The rules of any context menu, and the document-item menus of Figma, VS Code, Google Drive and the Finder, are quoted in `a-document-in-the-project-tree.md`; this record uses them and adds Scrivener's Open submenu, which is the one source that lists, in order, the ways a binder item opens, among them opening it beside the text being written. **Order:** Figma (Open, Open in new tab, first) and VS Code (Open to the Side, Open With..., first) put the ways to open first and the delete last; Scrivener lists its Open submenu in the order below. The sources agree, and the record follows them. **Greyed or hidden, shortcuts:** as `a-document-in-the-project-tree.md`. The delete is one of Microsoft's "relevant standard context menu commands", so when it cannot act it stays in the menu, greyed with its reason.
  - Literature & Latte, "Scrivener 3 User Manual" (macOS), Appendix A.7, "Navigate Menu": https://www.literatureandlatte.com/docs/Scrivener_Manual-Mac.pdf. "The Open submenu provides a number of ways to open a selected item. … note that in most cases, a single click in the sidebar or double-click on the icon in the editor, will open a file more directly. This command is also available from the binder contextual menu." Its rows, in the manual's order: **In Current Editor** (⌥⌘O), **in Other Editor** (⇧⌘O; "Open the selected items in the inactive split, opening a new split if necessary"), **as Quick Reference** ("Opens the selected document in a Quick Reference panel"), **in Copyholder** ("Opens the selected document in the copyholder for the current split"), **in Quick Look**, **With Compilable Subdocuments**, **With All Subdocuments as Flat List ▸**, **in External Editor** (⌃⌘O). The same manual, §A.9: **Move to Trash** is "also available from the binder contextual menu"; §8 on linked files: "right-click on the item in the binder and select the “Reveal in the Finder” contextual menu command."
  - Figma's file browser menu (Open, Open in new tab, first; Rename, Move file..., Move to trash, last) and VS Code 1.108.0's Explorer menu (Open to the Side, Open With..., first; Rename..., Delete, last), with their URLs, in `a-document-in-the-project-tree.md`.
  - Microsoft Learn, "Windows 7 Menus": https://learn.microsoft.com/en-us/windows/win32/uxguide/cmd-menus (the standard context menu: Open … ⁄ Cut, Copy, Paste ⁄ Delete, Rename ⁄ Properties; "Exception: Disable menu items that don't apply if there is a reasonable expectation for them to be available: Always have the relevant standard context menu commands, such as Cut, Copy, Paste, Delete, and Rename."; "Menu items that are options may use bullets and checkmarks. Commands may not.").
  - Apple HIG, the research corpus on closing, and the two browser engines on the keyboard's point: as `a-document-in-the-project-tree.md`.
- **Date:** 2026-09-25

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | menu item | Open | Opens the item in the main view (Figma; Scrivener "In Current Editor"; Microsoft's default command, first). |
| 2 | menu item | in Other Editor · in Copyholder · as Quick Reference | Opens the item beside the work in progress (Scrivener's Open submenu). VS Code: **Open to the Side**. Figma: **Open in new tab**. |
| 3 | menu item | Rename | Renames the item (Figma; VS Code "Rename..."; Microsoft's standard row). |
| 4 | menu item | Move to Trash | Takes the item out of the project (Scrivener; Figma "Move to trash"; VS Code "Delete"; Microsoft "Delete"). Last. When it cannot act it shows greyed (Microsoft's standard commands). |
| 5 | menu item | Reveal in the Finder | Shows a linked file where it lives on disk (Scrivener, for a linked file). |
| 6 | other control | — | The right-click, Control-click, or long press on the row (Apple; Microsoft). |
| 7 | other control | — | From the keyboard, on the focused row: Shift+F10 or the Menu key (Microsoft; VS Code). |

## Steps

1. The person right-clicks a material's row (row 6), or focuses it and presses row 7's key.
2. The right-click picks that material first; the rows name it (VS Code moves the focus to the row).
3. The menu opens at the pointer and flips at the window's edge; from the keyboard it is anchored to the row.
4. It shows the ways to open (rows 1 and 2), then, after a separator, the removal (row 4). No title, no shortcuts. A row that cannot act is left out, except the removal, which shows greyed with its reason.
5. Every row is also in the menu bar.
6. It closes on a choice, on Escape and on a click outside it.

## The studio's rows against the precedents

_Today's rows, from `CONTEXT_MENUS['tree-material']`, with labels and homes from `commands.ts`. The right-click picks the material first (`setPickedMaterialId`, `EditorPage.tsx`)._

| Studio row today | Menu-bar home | When it cannot act, today | Precedent row | The record |
|---|---|---|---|---|
| Open "[title]" | Edit | never on a material row | 1 | first |
| Read "[title]" beside the [Script] (ticked while the pane shows it open) | View (and the View ▸ Read beside list, one row per material) | never on a material row | 2 | second |
| Remove "[title]" (needs the edit role) | Edit | always acts, linked or not (ADR 0244 §6); before it, a linked material showed the notice "Unlink this Material from every Section and passage before removing it." or "Remove the keywords on this Material’s passages before removing it." after the choice (`StudioProvider.tsx`, `removeMaterial`) | 4 | last, after a separator; always acting |

The record's menu: **Open "[title]" · Read "[title]" beside the [Script] ⁄ Remove "[title]"**. The rows and their order are today's. Remove used to refuse after it was chosen; since ADR 0244 §6 it always acts, and the writing's links to the material detach.

For a person whose role cannot edit, Remove stays greyed with the role's reason (ADR 0236 §2a).

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | Open "[title]" | The row names the material, which Microsoft allows for rows "based on object names". A click on the row does the same; Scrivener keeps its Open submenu in the binder's menu although "a single click in the sidebar … will open a file more directly" | ADR 0040, second addendum |
| 2 | Read "[title]" beside the [Script] | The studio's word for reading a source beside the writing. A studio instrument, kept; its precedent is Scrivener's "in Copyholder" and "in Other Editor", which open a binder item beside the text. The row carries a tick while the pane shows it; Microsoft says "Commands may not" carry checkmarks. The same row, with the same tick, is in the View menu | ADR 0031 (the reading surface); ADR 0040; **open point 4**, with the Short mark: rows that tick |
| 3 | not shown | A material's title is edited on its own reading surface; the registry has no rename command for it | none yet; **open point 5**, with the section's Rename |
| 4 | Remove "[title]" | The studio's word; the removal is undone with ⌘Z like any edit, so it asks nothing. It always acts: the writing's passage links to the material detach (Attached, Detached, Reattach, ADR 0020), its section links and marked passages go with it, and ⌘Z brings all of it back. No source refuses a delete because the text cites the item | ADR 0244 §6 (it replaces the greyed reason this row first proposed) |
| 5 | not shown | A material lives in the project, not as a file on the writer's disk | not found in the studio |
| Step 4 (shortcuts) | none printed | none of the three rows carries a key today | follows Apple and Microsoft |
