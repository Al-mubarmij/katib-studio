# A deliverable in the list

_A pattern record (ADR 0237), written from `TEMPLATE.md` on 2026-09-25 for the studio's right-click menu on a row of the Deliverables overview (`CONTEXT_MENUS.deliverable`, `apps/studio/src/app/contextMenus.ts`; opened on `.dl-overview__row`, `EditorPage.tsx`). Each row is a button that opens that deliverable's page (`DeliverablesView.tsx`, `Overview`): in a video project, Shot list, On-screen text, Quote cards, Captions, Translations, Pronunciation, Shorts export, Teaser post, Editor handoff (`packages/packs/src/deliverableSpecs.ts`). Draft for the main session; nothing here is in the repository yet._

- **Pattern:** The menu that opens on a right-click over one item in a list of a project's outputs: the acts on that item, then any act on the whole list.
- **Sources:** all read on 2026-09-25. No source read documents a menu on a list of outputs as such; searched for in the studio tools this pass read (Final Draft, Scrivener, Ulysses, Logic, Premiere Elements, Figma, VS Code): not found. The record is built from the general rules, which are clear on the one question this menu raises, what a row may act on, and from Final Draft's menus, which show where an act on the whole area goes. **Sources disagree** on acts that are not the clicked item's: Microsoft says a context menu's rows "should apply only to the selected (or clicked upon) object or window region, not the entire program"; Final Draft's Beat marker menu ends with two rows for the whole Outline Editor ("Change Target Script Length", "Hide Outline Editor"), and the same menu, less the Beat's own rows, opens on the empty area. The record follows both where they meet: the item's own acts first, then the area's acts after a separator, and nothing that acts on something else. **Greyed or hidden, shortcuts:** as `a-document-in-the-project-tree.md`.
  - Microsoft Learn, "Windows 7 Menus": https://learn.microsoft.com/en-us/windows/win32/uxguide/cmd-menus ("Use context menus only for contextual commands and options. The menu items should apply only to the selected (or clicked upon) object or window region, not the entire program."; "Display the default command using bold. When practical, also make it the first menu item."; "Remove rather than disable context menu items that don't apply to the current context."; "Don't make commands only available through context menus.").
  - Final Draft Knowledge Base, "How do I use the Outline Editor?": https://kb.finaldraft.com/hc/en-us/articles/27613546469652-How-do-I-use-the-Outline-Editor (the Beat marker menu, in order: New Beat, Show, Remove, a colour, Change Target Script Length, Hide Outline Editor; "Right-click anywhere in the Outline Editor to display the above menu but without the options to Show or Remove a Beat.").
  - Figma's file browser menu (Open, Open in new tab first) and VS Code 1.108.0's Explorer menu (Download... for a file, in the browser), with their URLs, in `a-document-in-the-project-tree.md`.
  - Apple HIG ("Hide unavailable menu items, don't dim them."; "Support context menus consistently throughout your app."), the research corpus on closing, and the two browser engines on the keyboard's point: as `a-document-in-the-project-tree.md`.
- **Date:** 2026-09-25

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | menu item | Open | Opens the item; the default command, first (Microsoft; Figma; Final Draft's **Show**, "identical to double-clicking"). |
| 2 | menu item | Download... | Saves the item as a file (VS Code, for a file in the browser; Google Drive "Download"). |
| 3 | menu item | [the area's own acts] | Acts on the whole list, after the item's rows (Final Draft: Change Target Script Length, Hide Outline Editor). |
| 4 | other control | — | The right-click, Control-click or long press on the row (Apple; Microsoft). |
| 5 | other control | — | From the keyboard, on the focused row: Shift+F10 or the Menu key (Microsoft; VS Code). |

## Steps

1. The person right-clicks a deliverable's row (row 4), or focuses it and presses row 5's key.
2. The menu acts on that deliverable, and after a separator on the whole list.
3. It opens at the pointer and flips at the window's edge; from the keyboard it is anchored to the row.
4. No title, no shortcuts; a row that cannot act is left out; nothing that acts on something other than the row or the list.
5. Every row is also in the menu bar.
6. It closes on a choice, on Escape and on a click outside it.

## The studio's rows against the precedents

_Today's rows, from `CONTEXT_MENUS.deliverable`, with labels and states from `commands.ts`. The menu is the same on every row: it does not know which row was right-clicked (`open('deliverable')` passes no id)._

| Studio row today | Menu-bar home | What it acts on | When it cannot act, today | Precedent row | The record |
|---|---|---|---|---|---|
| Hand off… | File (and the project bar's trailing control) | the whole project: a folder of every deliverable, for another person | greyed: "This kind of project has no hand-off folder to make." | 3 | kept, as the list's own act, after the row's own rows |
| Add on-screen text (only where the job has the node) | Insert (also the toolbar, "@" and "/") | the words selected in the script, which this view does not show | greyed: "Select the line of [Script] this belongs to first." | none | leaves this menu |
| Add quote card (the same) | Insert (also the toolbar, "@" and "/") | the same | greyed, with the same reason | none | leaves this menu |
| Add to shot list (the same) | Insert (also the toolbar, "@" and "/") | the same | greyed: "Select the passage in the [Script] this shot covers first." | none | leaves this menu |

The record's menu, on every deliverable row: **Hand off…**, alone, until a deliverable has an act of its own in the registry (row 1 and row 2 are open points). It is the list's act, so it is also the menu of the list's empty area, as in Final Draft.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 3 | Hand off… | The studio's word for making the folder of every deliverable for the next person; the Deliverables list is what that folder holds, so it is the list's own act, where Final Draft puts an area's rows | ADR 0021 (the hand-off folder); the File menu's command |
| 1 | not shown | A click on the row opens the deliverable's page, and the registry has no command that opens one deliverable (`view.deliverables` opens the list) | ADR 0033 §2 (never the only route); **open point 1**, with the document's and the section's |
| 2 | not shown | Each deliverable page has its own download buttons ("Download CSV", "Download a readable page", "Download the untimed draft"); none is a registry command with a menu-bar home | none yet; **open point 7**: whether each page's download becomes a command, and then this row's |
| Add on-screen text · Add quote card · Add to shot list | leave this menu | They act on words selected in the script, not on the row right-clicked (Microsoft: rows "should apply only to the selected (or clicked upon) object"). ADR 0033 put them here greyed so a writer "learns where quote cards come from"; each deliverable's own page already says that when it is empty (for the shot list: "Select the words in the [Script] a shot goes over, then add it"), so the teaching keeps a home. Their homes: the Insert menu, the toolbar, "@" and "/" | against ADR 0033's Consequences ("Every context-menu row is greyed, never hidden … including "Add quote card" on a deliverable row"); **open point 8**: the main session to rewrite that line when this menu is rebuilt |
| Step 4 (one menu for every row) | today the same four rows on every row | the record's menu acts on the row, so a later row of its own (row 1 or 2) needs the row's id passed to the menu | the audit's finding |
