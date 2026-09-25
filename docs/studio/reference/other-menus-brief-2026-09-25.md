# The studio's other right-click menus: records first, the pinned brief

Written 2026-09-25 by the main session under ADR 0237's C-3 (records before a rebuild). The owner, that day, on the page's right-click menu: "the right click menu looks and behaves like highly invented". That menu has its record and is being rebuilt (C-4b). The studio has more right-click menus, and none of them has a record. This pass writes their records and an audit, so the rebuild copies an established pattern instead of patching.

## The menus (read each in code first)

- `apps/studio/src/app/contextMenus.ts`: `tree-document` (a document row in the project tree), `tree-section` (a section row), `tree-material` (a material row), `panel` (a panel header), `deliverable` (a deliverable row). Their rows are resolved from `apps/studio/src/app/commands.ts`, so read each row's label, greyed reason and menu-bar home there.
- `apps/studio/src/pages/editor/EditorPage.tsx` around 4640-4700: where each opens and what a right-click picks first.
- `apps/studio/src/pages/library/SharedProjectCard.tsx` (and the library's own project card beside it): the library card's menu.
- `apps/studio/src/pages/editor/ContextMenu.tsx`: the renderer, where it opens and how it closes.
- Search `apps/studio/src` and `packages/ui/src` for any other `onContextMenu` or `contextmenu` listener, and list each.

## Read before any web search

- `docs/studio/research/INDEX.md`, then the files it lists on menus: `menu-ordering-and-command-names.md`, `keyboard-and-popover-contracts.md`, `rename-on-a-single-click-opens-surface.md`, `splitting-and-joining-text-units.md`, and the menus terminology research it points to.
- `docs/studio/decisions/0237-surfaces-copy-an-established-pattern.md`, whole, and `docs/studio/reference/patterns/TEMPLATE.md`.
- The records already written that these menus touch: `patterns/the-text-context-menu.md` (the page's menu; its "where the studio's other acts go" section), `a-shared-item-in-the-file-list.md`, `deleting-a-shared-item.md`, `leaving-a-shared-item.md`, `the-edit-menu.md`.
- `docs/studio/reference/research-2026-09-25-studio-lens.md`. The owner's rule is that this is a studio, not a text editor (memory: the studio's own acts, such as takes, held beats, reels, Shorts and the Promise, are instruments, and they keep their places). A record must say where such an act lives. Look at how studio tools with a binder or a timeline do it: Scrivener's binder, Final Draft's Navigator, Logic's or Premiere's track and clip menus, Figma's layers panel. Do not strip the acts out because a text editor would not carry them.

## What to write, into `/private/tmp/claude-501/-Users-monzirbashir-Downloads-deewan-local/0857b7be-7b95-499a-b331-0e27622cc31d/scratchpad/patterns-menus/`

1. **One pattern record per menu**, from the template, and only where no existing record already covers it. The library card may already be covered by `a-shared-item-in-the-file-list.md`; if so, extend that record instead. Each record needs: the precedents, with their published rows word for word and in order (Apple HIG context menus, Microsoft's Windows app guidance on context menus, VS Code's Explorer and panel-title menus, Google Drive's item menu, the Finder, Scrivener's binder, and whichever studio tools the sources actually document); where the menu opens and how it closes; whether a right-click picks the row first; greyed rows and hidden rows; shortcuts or none; the studio's rows mapped to the precedent's; and a Differences table for every studio row with no precedent row, each with its reason. The studio's own instruments go in Differences with the precedent from a studio tool, never dropped.
2. **The audit**, `other-menus-audit-2026-09-25.md`: for each menu, today's rows in order (from code), the record's rows, every difference, and whether the menu opens at the pointer and flips at the window's edge. The same for the keyboard's menu key.
3. **A list of every act a menu would lose** and its other home in the menu bar, the toolbar, or the "@" and "/" menus. Mark any act that has no other home.

## Rules

- Every row and word in a record is quoted from a named source, with its URL and the date read, or marked "not found". Nothing is invented. If sources disagree, give both and say which the record follows and why.
- Write to disk as you go (`progress.md` beside the files), so nothing is lost if you are cut off.
- Read only. Change nothing in the repository. No browser, no dev server, no commit.
- Your report: the first line is the exact model name your system prompt gives you. Then the files written; per menu, the rows now and after; the acts with no other home; the open points for the main session.
