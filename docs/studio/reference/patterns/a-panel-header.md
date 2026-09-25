# A panel header

_A pattern record (ADR 0237), written from `TEMPLATE.md` on 2026-09-25 for the studio's right-click menu on a dock's or the shelf's header (`CONTEXT_MENUS.panel`, `apps/studio/src/app/contextMenus.ts`; opened on `.ed-dock-head` and `.ed-shelf-head`, `EditorPage.tsx`). Draft for the main session; nothing here is in the repository yet._

- **Pattern:** The menu that opens on a right-click over the title bar of a panel docked beside the work: which panels are shown, each ticked, then putting the layout back, then hiding.
- **Sources:** all read on 2026-09-25. VS Code is the one source that ships this menu whole, in two shapes, both read in its source at tag 1.108.0: the menu on a view's header inside a side bar, and the menu on the bottom panel's title bar. Logic Pro and Final Draft each document a menu on a part of their window that shows or hides parts of it. Apple's HIG and Microsoft's menu guide give the general rules, as quoted in `a-document-in-the-project-tree.md`. **Order:** VS Code's view header puts Hide '{0}' first, then the ticked rows; its panel title bar puts the ticked rows first and Hide Panel last. The studio's panels are one set shown and hidden together from the View menu, which is the panel title bar's case, so the record follows the panel title bar's order. **Shortcuts:** VS Code prints each row's key (`contextMenuHandler.ts`); Apple and Microsoft print none. The record follows Apple and Microsoft, as the studio's other menus do. **Ticks:** VS Code ticks each shown panel; Microsoft: "Use a checkmark to toggle an independent setting on or off." The sources agree.
  - VS Code, `src/vs/workbench/browser/parts/panel/panelPart.ts`, `compositeBar.ts` and `paneCompositeBar.ts`: https://raw.githubusercontent.com/microsoft/vscode/1.108.0/src/vs/workbench/browser/parts/panel/panelPart.ts (and the same prefix, `src/vs/workbench/browser/parts/compositeBar.ts`, `src/vs/workbench/browser/parts/paneCompositeBar.ts`). The bottom panel's title bar menu, opened at the pointer (`getAnchor: () => event`), in order: **one row per panel, named as the panel is, ticked when it is shown** (`checked: isPinned`; the last one shown cannot be unticked, `enabled: … (!isPinned || this.getPinnedCompositeIds().length > 1)`); a separator and **Views ▸** (when the tabs sit in the title); a separator; **Panel Position ▸**; **Align Panel ▸**; **Show Labels** or **Show Icons** (the words change with the setting); **Hide Panel**.
  - VS Code, `src/vs/workbench/services/views/browser/viewDescriptorService.ts` and `viewsService.ts`: https://raw.githubusercontent.com/microsoft/vscode/1.108.0/src/vs/workbench/services/views/browser/viewDescriptorService.ts. A view's header menu inside a side bar (`MenuId.ViewTitleContext`), in order: group `1_hide`: **Hide '{0}'** (the view's name; `order: 1`) and **Reset Location** (`order: 2`, only when the view has been moved from its default place); group `2_toggleVisibility`: **one row per view in the same container, named as the view is, ticked when it is shown** (`toggled`), the last shown one greyed (`precondition`).
  - VS Code, `src/vs/workbench/browser/parts/compositeBarActions.ts`: https://raw.githubusercontent.com/microsoft/vscode/1.108.0/src/vs/workbench/browser/parts/compositeBarActions.ts. A panel's own tab has its own menu, opened below the tab's centre (`x: … elementPosition.left + (elementPosition.width / 2)`, `y: elementPosition.top + elementPosition.height`): **Hide '{0}'** or **Keep '{0}'**, **Hide Badge** or **Show Badge**, **Move To ▸**, **Reset Location**, then a separator and the title bar's rows above.
  - VS Code docs, "Custom Layout": https://code.visualstudio.com/docs/configure/custom-layout ("you can reset a view and panel back to its default location with the Reset Location context menu item or all views and panels with the general View: Reset View Locations command"; Panel Position is "in the menu under View > Appearance > Panel Position, or via the Panel title bar context menu").
  - Apple, Logic Pro User Guide: "Use menu commands and key commands" https://support.apple.com/guide/logicpro/use-menu-commands-and-key-commands-lgcp79a90fbe/11.0/mac/14.0 ("Shortcut menus: Control-clicking on specific areas of the Logic Pro interface displays a shortcut menu (also called a contextual menu) containing menu commands specific to that area."); "Track header overview" https://support.apple.com/guide/logicpro/track-header-overview-lgcpe53c68af/10.7/mac/11.0 ("Control-click the track header." "Choose Track Header Components from the shortcut menu, then select or deselect items from the submenu. Selected items are indicated with a checkmark."; "Control-click any track header, then choose Configure Track Header from the shortcut menu."); "Hide tracks" https://support.apple.com/guide/logicpro/hide-tracks-lgcpf27451ae/mac ("Control-click the track header, then choose Hide Selected Tracks from the shortcut menu."; "Control-click any track, then choose Toggle Hide View from the shortcut menu."; "Control-click any track header, then choose Unhide All Tracks from the shortcut menu."; each is also a Track menu command). The order of the track header's shortcut menu: not found.
  - Final Draft Knowledge Base, "How do I use the Outline Editor?": https://kb.finaldraft.com/hc/en-us/articles/27613546469652-How-do-I-use-the-Outline-Editor (the menu's last row: "Hide Outline Editor -- removes the Outline Editor from the application display. To show the Outline Editor, go to View > Show Outline Editor.").
  - Microsoft Learn, "Windows 7 Menus": https://learn.microsoft.com/en-us/windows/win32/uxguide/cmd-menus ("Use a checkmark to toggle an independent setting on or off."; "Context menus don't show shortcut keys."; "Menu items that are options may use bullets and checkmarks. Commands may not.").
  - Apple HIG, the research corpus on closing, and the two browser engines on the keyboard's point: as `a-document-in-the-project-tree.md`.
- **Date:** 2026-09-25

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | menu item | [each panel's name], ticked when shown | One row per panel; choosing it shows or hides that panel (VS Code, panel title bar and view header). Logic's Track Header Components and Final Draft's Summary View / Script View carry the same tick. |
| 2 | menu item | Reset Location | Puts the view back where it was by default (VS Code; "View: Reset View Locations" for all of them). |
| 3 | menu item | Panel Position ▸ · Align Panel ▸ · Show Labels | Moves the panel or changes how its tabs read (VS Code, panel title bar). |
| 4 | menu item | Hide Panel | Hides the panel; last (VS Code, panel title bar; Final Draft "Hide Outline Editor", last). VS Code's view header puts **Hide '{0}'** first instead. |
| 5 | other control | — | The right-click, Control-click or long press on the header or its tabs (Apple; Microsoft; Logic's "Control-click the track header"). A tab in VS Code also has a menu of its own, which ends with the bar's rows. |
| 6 | other control | — | From the keyboard, on the focused header control: Shift+F10 or the Menu key (Microsoft; VS Code). |

## Steps

1. The person right-clicks a panel's header (row 5), its tabs included, or focuses a control in it and presses row 6's key.
2. Nothing is picked: the menu is about the layout, not an item.
3. The menu opens at the pointer and flips at the window's edge (VS Code's panel title bar, `getAnchor: () => event`; `contextview.ts`). From the keyboard it is anchored to the focused control.
4. It shows one ticked row per panel (row 1), then after a separator the rows that put the layout back and hide it (rows 2 and 4). No title and no shortcuts (Apple, Microsoft).
5. Every row is also in the View menu (VS Code: "View > Appearance"; Final Draft: "View > Show Outline Editor"; Logic: the Track menu).
6. It closes on a choice, on Escape and on a click outside it.

## The studio's rows against the precedents

_Today's rows, from `CONTEXT_MENUS.panel`, with labels, keys and homes from `commands.ts`._

| Studio row today | Menu-bar home | Shortcut printed today | Precedent row | The record |
|---|---|---|---|---|
| Show navigator, ticked when shown | View | ⌥⌘B | 1 | first; no shortcut |
| Show properties, ticked when shown | View | ⌥⌘I | 1 | second; no shortcut |
| Show shelf, ticked when shown | View | ⌘J | 1 | third; no shortcut |
| Default layout | View | none | 2 | fourth, after a separator |
| Hide panels | View | none | 4 | last |

The record's menu: **Show navigator ✓ · Show properties ✓ · Show shelf ✓ ⁄ Default layout · Hide panels.** The rows and their order are today's; the change is that no row prints its key, and that the same menu opens on every panel's whole header strip, its tabs included (today the Properties dock's tabs sit under its header, outside `.ed-dock-head`, and keep the browser's menu, while the shelf's tabs sit inside its header and open this menu).

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | Show navigator · Show properties · Show shelf, each ticked | The View menu's words for the same three commands; VS Code names the panel alone. A ticked "Show …" reads as Microsoft's checkmark setting | ADR 0039 (one command, one name); ADR 0033 §3 addendum (the docks join the toggle cluster) |
| 2 | Default layout | The studio's word for putting every panel back as it came; VS Code's Reset Location acts on one moved view, and "View: Reset View Locations" on all | the View menu's command (`view.defaultLayout`) |
| 3 | not shown | The studio's docks have fixed places and a fixed tab style (ADR 0013's containers); there is nothing to move or align | ADR 0013 |
| 4 | Hide panels | The studio's row hides every panel at once, which is VS Code's Hide Panel for the studio's one set of panels. Hiding one panel alone is its row 1 unticked, or the header's own button ("Hide navigator", "Hide properties", "Hide shelf"), which VS Code's view header gives as Hide '{0}' | the View menu's command (`view.hidePanels`, "Named for what it does to the LAYOUT") |
| Save current layout · Restore saved layout | not shown | Both stay in the View menu; VS Code's panel menu has neither | the View menu's commands |
| 5 | the whole header strip, tabs included | One panel menu on every header, as Apple asks ("Support context menus consistently"). VS Code also gives each tab a menu of its own (Hide '{0}', Move To ▸); the studio's tabs cannot be hidden or moved, so a tab gets the header's menu | ADR 0013 (a container's tabs are fixed); the Properties dock's tabs join its header's menu — the audit's finding |
| Step 4 (shortcuts) | none printed | VS Code prints them; Apple and Microsoft do not. The keys stay in the View menu | follows the page's menu, `the-text-context-menu.md` |
