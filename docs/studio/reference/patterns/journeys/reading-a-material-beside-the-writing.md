# Reading a material beside the writing

_A journey record (ADR 0237), written from `journeys/TEMPLATE.md` on 2026-09-25. Draft for the main session; nothing here is in the repository yet._

- **Journey:** A writer, in the middle of writing, opens one research material beside the text to read it while writing, gives it more or less room, scrolls it, opens it in full when the pane is too small, and closes it.
- **Who walks it:** the writer; many times a session.
- **Primary product:** Scrivener. Its copyholder is the documented "read this beside what I write": a subordinate pane with a header bar, a close control, a position, and a way out to a window. The studio's ADR 0031 named it.
- **Cross-checks:** Obsidian (Split right; drag the edge), Notion (side peek), Word (View Side by Side), Final Draft (View > Split), VS Code (Open to the Side; the view pane's fixed header), Material 3 (side sheet), Apple HIG (split views), Baymard (nested scroll).
- **Sources:** as quoted in `../patterns/the-reading-pane-beside-the-editor.md` and `../patterns/the-window-splitter.md`: Literature & Latte, "Use Copyholders to Extend the Scrivener Editor", https://www.literatureandlatte.com/blog/use-copyholders-to-extend-the-scrivener-editor; "How to Use the Research Folder in Scrivener", https://www.literatureandlatte.com/blog/how-to-use-the-research-folder-in-scrivener; "Use Quick Reference Windows…", https://www.literatureandlatte.com/blog/use-quick-reference-windows-to-view-multiple-parts-of-scrivener-projects; Obsidian Help, "Tabs", https://obsidian.md/help/tabs; Notion Help, https://www.notion.com/help/views-filters-and-sorts; Microsoft Support, https://support.microsoft.com/en-us/word/view-and-compare-documents-side-by-side; Final Draft KB, https://kb.finaldraft.com/hc/en-us/articles/27613068964244; VS Code, `paneview.ts` and `viewPane.ts` at 1.108.0; Material 3, https://m3.material.io/components/side-sheets/guidelines; Apple HIG, https://developer.apple.com/design/human-interface-guidelines/split-views; W3C APG, https://www.w3.org/WAI/ARIA/apg/patterns/windowsplitter/; Baymard, https://baymard.com/blog/inline-scroll-areas.
- **Date:** 2026-09-25

## The path

| # | Where | The person does | Meets | Record | Words |
|---|---|---|---|---|---|
| 1 | app | is writing in the editor; the research list is in the sidebar | the editor and the Binder | — | — |
| 2 | app | selects the material in the list and chooses Navigate > Open > In Copyholder, or Option-drags it onto the editor's header bar | the pane opens beside the text with its header bar and the document | `../patterns/the-reading-pane-beside-the-editor.md` | "Choose Navigate > Open > In Copyholder." "Drag an item from the Binder … onto the header bar of the Editor while holding the Option key" |
| 3 | app | reads and scrolls the document; the header bar stays; the writing beside it stays | the pane's body | `../patterns/the-reading-pane-beside-the-editor.md` | "Side sheets can vertically scroll independent of the rest of the UI." (Material) |
| 4 | app | drags the divider to give the pane more or less room; or presses arrow keys on it | the divider | `../patterns/the-window-splitter.md` | "The edge becomes highlighted when it can be dragged to resize." (Obsidian); "Left Arrow: Moves a vertical splitter to the left." (APG) |
| 5 | app | wants more room: clicks the header's square-with-an-arrow icon; the material opens in its own window or in full | a Quick Reference window; the studio's full page | `../patterns/a-materials-own-page.md` | "click the small icon that displays a square with an arrow, near the right of the copyholder's header bar." |
| 6 | app | opens another material the same way; it takes the pane | the pane | `../patterns/the-reading-pane-beside-the-editor.md` | "can only show single documents" |
| 7 | app | closes the pane with the x on its header bar | the editor alone | `../patterns/the-reading-pane-beside-the-editor.md` | "just click the x at the right of the copyholder's header bar." |

**Counts:** 2 steps to read (choose, open) · 0 emails · 0 typed fields; 1 step to resize; 1 to open in full; 1 to close. Word: 1 step to open (View Side by Side), the same to close. Final Draft: View > Split, then choose the view in the panel: 2; Unsplit: 1.

## Variants

- **From the material's page** (already open in full): Scrivener's Option-drag from the Binder; the studio's tree row menu "Read "[title]" beside the [Script]": same counts.
- **The pane is already open on another material:** step 6; the new one replaces it (Scrivener). Obsidian and VS Code open a second tab or group instead; the studio holds one pane (ADR 0031).
- **A long material:** step 3; the body scrolls, the header does not (VS Code's 22px header; Material). Never a scroll inside a scroll (Baymard: "Scrolling within scrolling is simply not an easy concept to grasp.").
- **A narrow window** (a half screen, the owner's 1315 by 837): the pane stays beside the writing and a side dock gives way: the Navigator (Apple, Sidebars: "reducing the size of a Mail viewer window can automatically collapse its sidebar"), then Properties if the room is still short. Each comes back by itself when there is room, or from its own button (`../patterns/the-reading-pane-beside-the-editor.md` row 8). Below 37.5rem, a phone, the pane leaves the row: Material's modal sheet on compact, Apple's inspector "adapt to a sheet in a horizontally compact size class"; until the sheet is built the studio stacks it (`materials.css`).
- **On a phone:** one area at a time (the studio's `mobileArea`); the pane is the material's page. Sources: not found.
- **Two materials at once:** Scrivener, up to four with splits and copyholders; the studio: one pane (ADR 0031), the second opens in full.
- **Reopened next session:** the divider's position is remembered (Apple `autosaveName`; the studio's `localStorage`); whether the pane is open again: Scrivener, not found; the studio closes it on every document switch (`EditorPage.tsx` 4130-4145).
- **The pane and the two docks together:** Apple's Keynote example, "the slide navigator, the presenter notes, and the inspector pane" in one split view; VS Code's primary side bar, editor groups and secondary side bar, "always positioned opposite". The studio: Navigator (232px) · writing · pane · Properties (322px). At 1440px all four would leave the pane 342px, under the 45 characters a line needs, so the Navigator gives way while the pane is open: the writing keeps 702px and the pane its 416px default (measured, `apps/studio/e2e/materials.spec.ts`, 2026-09-26). Brought back from its button, the Navigator stays and the writing yields beside it (`../patterns/the-window-splitter.md` row 8).

## The studio's path today

| # | Where | The person does | Meets | Where in the code |
|---|---|---|---|---|
| 1 | app | presses the status bar's Materials button, or View ▸ Materials beside the [Script], or the tree's Materials root row, or a material row's right-click "Read "[title]" beside the [Script]", or View ▸ Read beside ▸ [material] | `aside.mr-pane`, "Materials", All · Used · Unused, `+`, the chevron; every material as a collapsed accordion section (the first expanded if none was) | `EditorPage.tsx` 4971, 1714-1730, 3135; `commands.ts` 2657-2730; `contextMenus.ts` 263-266 |
| 2 | app | expands a section (the chevron toggle named for the material) | its title row, "Used"/"Unused", the body `<textarea>` grown to its content, "+ keyword", "Insert into the writing", Sources, the lists, "Open in full" | `MaterialReader.tsx` 1305-1382, 1615-1664 |
| 3 | app | scrolls: the WHOLE pane scrolls, header included; the title row scrolls away; a 3885px body in a 770px pane | `.mr-pane { overflow-y: auto }` with the header inside | `materials.css` 423-456; the brief's observation |
| 4 | app | drags the divider: nothing visible above 342px (the writing's 34rem floor and the pane's 50% cap hold it); narrowing works to 288px; the divider is inside the scroller and moves with it | `Resizer edge="start"` | `EditorPage.tsx` 306-312, 2031; `editor.css` 583-589, 834-841 |
| 5 | app | clicks "Open in full" at the foot of the section | the material's page | `MaterialReader.tsx` 1657-1663; `EditorPage.tsx` 1748 |
| 6 | app | expands a second section; both stay open | two bodies in one scroll | 1406-1409 |
| 7 | app | clicks the chevron "Close the materials pane", or the status bar button again | the editor alone | 1569-1576 |

**Counts today:** 2 steps to read (open the pane, expand the section) when the material is not the first; 1 when it is · 0 typed fields; resize: the drag changes a number, not the width (dead end); close: 1. Five ways in for one pane.

## Differences

| Step | Studio's step | Reason | Ruling |
|---|---|---|---|
| 2 | the pane opens on the ONE material chosen in the Navigator, its title in the header, its body below; the Navigator's branch is the list | The record's pane shows one document; the list is the sidebar's. The pane's own list, filter and `+` go | ADR 0040 ("the tree branch the one list"); `../patterns/the-reading-pane-beside-the-editor.md` |
| 1 | the status bar's Materials button opens the pane on the last material read, or on the first if none; View ▸ Materials beside the [Script] the same; the tree row's "Read beside" on that material | Apple's "multiple ways to reveal"; the button toggles as Word's does. The tree ROOT row expands the branch as a folder does, and no longer opens the pane | `a-material-in-the-project-tree.md`; **open point**: what the button opens when nothing was read |
| 3 | the header is `flex: none` outside the one scrolling body; the body is the document, not a text field | VS Code's pane; Material's sheet; the studio's own docks (`.ed-dock-head` outside `.ed-ms-scroll`); Baymard | ADR 0040 §2 rewritten: "one scrolling pane" meant the body, not the header |
| 4 | the divider sets the pane's width within 288–640px and the writing takes the rest; the divider sits on the pane's edge outside the scroll; a double-click puts 416px back | `../patterns/the-window-splitter.md` | ADR 0044 §8 |
| 5 | "Open in full" as an icon on the header beside Close | Scrivener's square-with-an-arrow on the header bar | ADR 0031 |
| 6 | the second material replaces the first | Scrivener; ADR 0031's one pane | ADR 0031 |
| reopened | the pane's open state and its material are kept with the document | Scrivener's layout is per project; the session-only rule has no source | ADR 0031 (session-only) is the loser; **open point** |
