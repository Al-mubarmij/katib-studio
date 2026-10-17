# The studio's other right-click menus: an audit, 2026-09-25

_Read from the code at HEAD `ec456386` (after C-4, `8e12227d`, and S-12b, `1bb7073e`) on 2026-09-25, against the records written beside this file. Read only; nothing in the repository was changed. The page's own menu (`manuscript`) is included for reference only; its record is `docs/studio/reference/patterns/the-text-context-menu.md` and C-4 rebuilt it from that record._

## 1. Every right-click listener

| Where | File | What it does |
|---|---|---|
| The whole editor, one delegated handler on `.ed-root` | `apps/studio/src/pages/editor/EditorPage.tsx`, `onEditorContextMenu` (about lines 4557 to 4706; mounted at 5291) | Fields (inputs, text areas, editable areas other than the page) keep the browser's menu. Then, in order: `.ed-manuscript` opens `manuscript` only over a selection, and only while Preferences › "Right-click in the writing" is set to it; `[data-tree-document-id]` opens `tree-document` only when that row is the open document; `[data-tree-section-id]` picks the section, then opens `tree-section`; `[data-tree-material-id]` picks the material, then opens `tree-material`; `.ed-dock-head, .ed-shelf-head` opens `panel`; `.dl-overview__row` opens `deliverable`. Anything else keeps the browser's menu. |
| A shared project's card in the library | `apps/studio/src/pages/library/SharedProjectCard.tsx`, the `<li onContextMenu>` (line 97) | Unless the name is being edited, opens the card's own menu at the pointer through `CardMenu.openAt`. If the event reports the point 0,0 it opens under the card's name instead. |
| The menu itself | `apps/studio/src/pages/editor/ContextMenu.tsx` (line 395) | A right-click on an open menu is swallowed, so the browser's menu never opens over the studio's. |

`packages/ui/src` has none. Nothing in `apps/studio/src` or `packages/ui/src` binds Shift+F10 or F10 of its own; a keyboard opening reaches these handlers only as the browser's own `contextmenu` event.

## 2. The renderer, for every menu

`ContextMenu.tsx`, read at HEAD:

- **Where it opens.** At the point it is handed. With `opensAtPointer` it flips on both axes when it does not fit after the point, and stays at least 8 px inside the window (`placeAlong`, `VIEWPORT_MARGIN`); without it, it only slides back inside the window. In right-to-left it opens leftward from the pointer. Every menu `EditorPage.tsx` opens passes `opensAtPointer`. The library's `CardMenu` never does, even when a right-click opens it.
- **How it closes.** On a choice, on Escape, on a mouse press outside it, on a window resize and on a scroll. Focus goes back to where it was, unless the chosen command moves it (ADR 0033 §2 addendum).
- **Focus.** The first row takes the focus when the menu opens, greyed rows included (they are `aria-disabled`, with their reason on hover).
- **Rows.** A tick for a checked row; the row's shortcut when the row carries one and the menu has no `record`; **no submenus**: a submenu row renders nothing ("NO SUBMENUS", citing Microsoft's "Avoid using submenus"), so `contextMenus.ts` flattens a menu-bar path into plain rows without their parent's name.
- **Hidden or greyed.** Only the `manuscript` menu carries a `record` (C-4): its rows that cannot act are left out, except Cut, Copy and Paste, and it prints no keys. The five other kinds carry no `record`: a row whose command is not `visible` for the project type is left out; every other row that cannot act shows greyed with its reason; every key prints.

## 3. The keyboard's menu key

The studio relies on the browser's `contextmenu` event for a keyboard opening. Checked in the two engines' source (one targeted check, not a browser run): with a focused element and no text selection, Chromium reports the point at the centre of the element's visible box, and Firefox at its left edge, below its first line; with a text selection, both report a point at the caret. Neither reports 0,0 for a focused element. Safari and the Mac's own Shift+F10 were not checked.

| Surface | What a keyboard opening does today |
|---|---|
| The page, over a selection | Opens `manuscript` at the selection's caret (both engines). |
| A tree row (roving focus, ADR 0023 §5) | The focused row is the event's target, so the same branch runs: a section or material row is picked and its menu opens at the row's centre (Chromium) or left edge (Firefox); a document row opens its menu only if it is the open document; any other row keeps the browser's menu. |
| A panel header | Only its buttons take the focus (the "Hide …" button; on the shelf, its tabs). The panel menu opens at the focused button. The Properties dock's tabs sit outside its header: the browser's menu. |
| A deliverable row | The row is a button; the menu opens at it. |
| A shared project's card | The focused control (the name's Open button or the ⋯ button) reports its own point, never 0,0, so the card's "keyboard" branch (`event.clientX === 0 && event.clientY === 0`, "opens under the card's name") does not run in Chromium or Firefox. The menu opens at the focused control's point instead, and, drawn without `opensAtPointer`, slides rather than flips. |
| The writer's own card | No right-click listener: the browser's menu. The ⋯ button (Enter or Space) is the keyboard's route. |

## 4. Each menu

### 4.1 `tree-document`, a document row (record: `a-document-in-the-project-tree.md`)

| | |
|---|---|
| **Opens on** | the open document's row only. A closed document's row keeps the browser's menu. The right-click does not pick the row; the menu acts on the open document. |
| **Rows today, in order** | the derive rows, flattened with no title: one per Format the open document turns into (in a video project: **Newsletter**, **Thread**, **Article**; greyed "A [Format] is not made into anything else", with "Nothing is made from a [Format].", where it turns into none) ⁄ **Use this one in the hand-off** · **Set aside** · **Bring back** (each greyed with its reason when it cannot act: "This kind of project hands off every document in it.", "Only a [format] goes in the hand-off.", "This one is already in the hand-off.", "The one in the hand-off cannot be set aside.", "This one is already set aside.", "This one is not set aside."). No keys. |
| **The record's rows** | **Add document from [Script] ▸** (one titled level: Newsletter · Thread · Article) ⁄ **Use this one in the hand-off · Set aside · Bring back**, the three left out where the project hands off every document, and the one of Set aside and Bring back that cannot act greyed beside the other (a related pair). Open, Rename…, Export ▸, Delete "[title]" and Properties are open points 1 and 2. |
| **Differences today → record** | (a) the derive rows lose their parent's name (renderer has no submenus): open point 9; (b) closed document rows have no menu: open point 3; (c) the cull rows are greyed in a project that hands off every document, instead of left out; (d) the help text says "or right-click that document in the project tree" (`pages/help/helpContent.ts` line 1280), true today only of the open document. |
| **Pointer and flip** | at the pointer; flips at the window's edge. |

### 4.2 `tree-section`, a section row (record: `a-section-in-the-project-tree.md`)

| | |
|---|---|
| **Opens on** | any section row (under the open document, and under "Shorts to cut"). The right-click picks the section first (`setPickedSectionId`), and the menu waits until the registry agrees (a 120 ms fallback). |
| **Rows today, in order** | **Add section after "[title]"** · **Remove "[title]"** · **Join with "[next]"** (prints ⌥⇧⌘K; greyed on the last section, "This is the last section — there is nothing after it to join.") ⁄ **Add take to "[title]"** (greyed on an empty section, "Write something in this section first — a take is an alternative to it.") · **Add Held Beat to "[title]"** (left out where the kind of project has no Format with Held Beats; greyed "This format does not use Held Beats." in a Format without them) ⁄ **Mark "[title]" as a Short** or **Remove Short mark from "[title]"** (left out where no Format can mark a Short) · **Make this a Short document: “[title]”** or **Already a Short document** (the same; greyed "Mark this section as a Short first." / "This Short already has its own document.") · **Mark "[title]" as a setup** (greyed "This format does not use promises.") · **Mark as the payoff for "[setup]"** (greyed "Mark a section as a Setup first — a payoff answers one." / "This format does not use promises."). |
| **The record's rows** | **Add section after "[title]" · Join with "[next]" · Add take to "[title]" · Add Held Beat to "[title]" ⁄ Mark "[title]" as a Short (or Remove Short mark from) · Make this a Short document: “[title]” · Mark "[title]" as a setup · Mark as the payoff for "[setup]" ⁄ Remove "[title]"**. A row that cannot act is left out; the payoff row stays greyed with its reason beside the setup row (a related pair); for a role that cannot edit, every row stays greyed with the role's reason (ADR 0236 §2a). |
| **Differences today → record** | (a) Remove moves from second to last, after its own separator; (b) Join, Add take and Held Beat move into the first group; (c) Join's ⌥⇧⌘K stops printing; (d) Join on the last section, Add take on an empty section, Promote when it cannot act, and every row in a Format that does not use it are left out instead of greyed; (e) the Short row's words change with its state, which Microsoft's rule would make one ticked row (open point 4). |
| **Pointer and flip** | at the pointer; flips. |

### 4.3 `tree-material`, a material row (record: `a-material-in-the-project-tree.md`)

| | |
|---|---|
| **Opens on** | any material row; the right-click picks the material first (`setPickedMaterialId`). |
| **Rows today, in order** | **Open "[title]"** · **Read "[title]" beside the [Script]** (ticked while the pane shows it) ⁄ **Remove "[title]"**. No keys. |
| **The record's rows** | the same three, in the same order; Remove greyed, with its reason, while the material is linked. |
| **Differences today → record** | Remove is enabled on a linked material; choosing it shows an error notice, "Unlink this Material from every Section and passage before removing it." or "Remove the keywords on this Material’s passages before removing it." (`StudioProvider.tsx`, `removeMaterial`). The record greys it with that reason (open point 6). |
| **Pointer and flip** | at the pointer; flips. |

### 4.4 `panel`, a panel header (record: `a-panel-header.md`)

| | |
|---|---|
| **Opens on** | `.ed-dock-head` (the Navigator's and the Properties dock's title bars) and `.ed-shelf-head` (the shelf's bar, its tabs included). Not on the Properties dock's tabs (outside its header), nor on the Navigator's inner section headers (Cuts). |
| **Rows today, in order** | **Show navigator** ✓ (prints ⌥⌘B) · **Show properties** ✓ (⌥⌘I) · **Show shelf** ✓ (⌘J) ⁄ **Default layout** · **Hide panels**. |
| **The record's rows** | the same five, in the same order, with no keys printed, and the same menu on every panel's whole header strip, tabs included. |
| **Differences today → record** | (a) three printed keys; (b) the Properties dock's tabs keep the browser's menu while the shelf's tabs open this one. |
| **Pointer and flip** | at the pointer; flips. |

### 4.5 `deliverable`, a row of the Deliverables overview (record: `a-deliverable-in-the-list.md`)

| | |
|---|---|
| **Opens on** | any `.dl-overview__row`. The row is not passed to the menu, so every row gets the same menu. |
| **Rows today, in order** | **Hand off…** (greyed "This kind of project has no hand-off folder to make.") ⁄ **Add on-screen text** · **Add quote card** · **Add to shot list** (each left out where the job has no such deliverable; greyed unless words are selected in the script, which this view does not show: "Select the line of [Script] this belongs to first." / "Select the passage in the [Script] this shot covers first."). |
| **The record's rows** | **Hand off…**, alone, as the list's own act; the three add-acts leave (their homes: Insert, the toolbar, "@", "/"). A row's own Open and Download are open points 1 and 7. |
| **Differences today → record** | (a) three rows act on the script's selection, not the row (Microsoft); (b) ADR 0033's Consequences say "Every context-menu row is greyed, never hidden … including "Add quote card" on a deliverable row", which the record and C-4's page menu both contradict (open point 8); (c) the Shot list page's empty text still says "then add it — from the Insert menu or right-click." (`DeliverablesView.tsx` line 468), but no right-click menu holds Add to shot list for a selection since C-4. |
| **Pointer and flip** | at the pointer; flips. |

### 4.6 The library's cards (record: `a-shared-item-in-the-file-list.md`, extended)

| | |
|---|---|
| **Opens on** | a shared project's card: right-click, or its ⋯ button ("More actions"). The writer's own card: its ⋯ button only. Both kinds sit in one grid. |
| **Rows today, shared card** | **Open · Copy link · Share · Duplicate · Rename** (greyed for a viewer, "You can view this project but not change it.", or a commenter, "You can comment on this project but not change it.") ⁄ **Move to trash** (the owner; asks "Move project to trash") or **Leave** (anyone else; asks "Remove my access"). No keys. |
| **Rows today, own card** | **Rename…** (prints F2) · **Download a copy (.ktb)…** (with an icon) ⁄ **Delete…** (greyed with its reason when the project cannot go; asks "Delete “[title]”? [Delete] [Cancel]"). |
| **The record's rows** | shared card: **Open ⁄ Copy link · Share · Duplicate ⁄ Rename · Move to trash** (or **Leave**), Figma's groups; own card: its owner-ruled rows, with open points 10 and 11. |
| **Differences today → record** | (a) the shared card's two groups become Figma's three; (b) the own card has no right-click beside a card that has one (open point 10); (c) F2 printed on the own card only (open point 11); (d) the card menu does not flip at the window's edge, even on a right-click (`CardMenu` passes no `opensAtPointer`); (e) the keyboard branch described in §3 never runs. |
| **Pointer and flip** | shared card: at the pointer, slides but does not flip; ⋯ button: drops from the button, slides. |

### 4.7 `manuscript`, the page's menu (for reference; record `the-text-context-menu.md`)

Rows at HEAD: Bold · Italic · Underline · Cut · Copy · Paste ⁄ Undo · Select all ⁄ Add comment · Link source passage; rows that cannot act are left out, Cut, Copy and Paste stay greyed with their reason; no keys. Opens at the pointer, flips. It matches its record; nothing to add here.

## 5. Places with no studio menu

| Place | Today | What the records say |
|---|---|---|
| A closed document's row in the tree | the browser's menu | `a-document-in-the-project-tree.md`: the same menu on every document row (Apple's consistency rule); open point 3 |
| The tree's other rows: the Documents, Materials and other branch rows, empty notes, project views, deliverables in the tree, Cuts, Versions, comments, removed pieces | the browser's menu | not recorded in this pass; ADR 0033 §2 gave four surfaces a menu and "deliberately **no catch-all**". Named for the main session, not proposed |
| The Properties dock's tabs | the browser's menu | `a-panel-header.md`: they open the panel menu, as the shelf's tabs do |
| The Navigator's inner section headers (the tree, Cuts) | the browser's menu | VS Code gives each view header its own menu (Hide '{0}' and the ticked views); the studio's inner sections cannot be hidden one by one, so nothing is proposed |
| The writer's own library card | the browser's menu | open point 10 |
| The Trash page's cards, the library's search results | the browser's menu; the Trash card's acts are its own buttons (Restore, Delete forever) | not recorded in this pass; Figma's Trash menu (Restore, Duplicate to drafts, Permanently delete) is in the sources if the main session wants a record |

## 6. What the records change, in one list

1. No key printed in any right-click menu: Join (⌥⇧⌘K), Show navigator (⌥⌘B), Show properties (⌥⌘I), Show shelf (⌘J); Rename… F2 on the own card is open point 11.
2. A row that cannot act is left out, not greyed, except: Microsoft's standard rows (the delete, Rename), a row that completes a pair beside one that can act (Set aside and Bring back; setup and payoff), and a role's limits (ADR 0236 §2a).
3. The destructive row is last in every menu: Remove "[title]" moves to the end of the section menu.
4. The deliverable menu drops the three add-acts.
5. Remove on a linked material greys with its reason instead of refusing after it is chosen.
6. The Properties dock's tabs join the panel menu.
7. The library card's menu flips at the window's edge when a right-click opens it, and a keyboard opening is anchored to the focused control on purpose rather than by the dead 0,0 branch.
