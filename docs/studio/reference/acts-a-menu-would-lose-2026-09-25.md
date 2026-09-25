# Acts the right-click menus would lose, and their other homes

_Written 2026-09-25 beside the records in this folder, from the code at HEAD `ec456386` (`apps/studio/src/app/commands.ts` for each command's menu-bar home; `apps/studio/src/app/contextMenus.ts` for the toolbar's rows, the "@" menu and the "/" menu). Every act a record takes out of a right-click menu is listed with every other place it can be reached. An act with no other home is marked **NO OTHER HOME**._

## 1. Acts that leave a menu

| Act (its words) | Leaves | Menu bar | Toolbar | "@" menu | "/" menu | Other |
|---|---|---|---|---|---|---|
| Add on-screen text | the deliverable row's menu | Insert | yes, a trailing button (the overflow's "More actions" when the bar is narrow) | yes | yes | the On-screen text page's own empty text says where it comes from |
| Add quote card | the deliverable row's menu | Insert | yes, the same | yes | yes | the Quote cards page |
| Add to shot list | the deliverable row's menu | Insert | yes, the same | yes | yes | the Shot list page (its empty text needs one fix: it still says "or right-click", `DeliverablesView.tsx` line 468) |

Each of the three is shown only where the kind of project has that deliverable (`visible: jobHasNode(…)`), in every home alike. None is left without a home.

**NO OTHER HOME: none.**

## 2. Acts that leave a menu only if an open point goes that way

| Act | Menu | Open point | Other homes |
|---|---|---|---|
| Newsletter · Thread · Article (make a new document of that Format from the open one; one row per Format the open document turns into) | the document row's menu | 9: the renderer draws no submenus; either the menu gains Apple's one titled level ("Add document from [Script] ▸") or the rows stay in the File menu alone | File ▸ Add document ▸ Add document from [Script] ▸ |

## 3. Keys no longer printed in a right-click menu

| Key | Row | Where the key still shows |
|---|---|---|
| ⌥⇧⌘K | Join with "[next]" (section menu) | Insert menu |
| ⌥⌘B | Show navigator (panel menu) | View menu |
| ⌥⌘I | Show properties (panel menu) | View menu |
| ⌘J | Show shelf (panel menu) | View menu |
| F2 | Rename… (the writer's own library card) | open point 11; the library has no menu bar (ADR 0138 §5), so if it stops printing here it shows nowhere in the library |

## 4. Rows left out when they cannot act (not lost: they return when they can act)

Section menu: Join with "[next]" on the last section; Add take on an empty section; Make this a Short document when the section is not marked or already has its document; Add Held Beat, the Short mark, and the promise rows in a Format that does not use them. Document menu: the three cull rows in a kind of project that hands off every document. Each stays in its menu-bar home, greyed with its reason there (Insert, Markers, File), and in the "/" menu where it is one of the "/" rows.

## 5. Every row of the other menus, and its other homes (for the rebuild)

| Row | Menu | Menu bar | Toolbar | "@" | "/" | Other |
|---|---|---|---|---|---|---|
| derive rows (Newsletter, Thread, Article) | document | File ▸ Add document ▸ Add document from [Script] ▸ | — | — | — | — |
| Use this one in the hand-off · Set aside · Bring back | document | File | — | — | — | — |
| Add section after "[title]" | section | Insert | — | — | yes | — |
| Remove "[title]" | section | Insert | — | — | yes | — |
| Join with "[next]" | section | Insert (⌥⇧⌘K) | — | — | yes | — |
| Add take to "[title]" | section | Insert | — | — | yes | the takes show in the Inspector's Takes group |
| Add Held Beat to "[title]" | section | Insert | — | — | yes | the Inspector's Held Beats group (`onRequestAddHeldBeat`) |
| Mark "[title]" as a Short | section | Markers | — | — | yes | — |
| Make this a Short document | section | Markers | — | — | yes | — |
| Mark "[title]" as a setup · Mark as the payoff for "[setup]" | section | Markers | — | — | yes | the Inspector's Promises group, where another setup is picked |
| Open "[title]" | material | Edit | — | — | — | a click on the row |
| Read "[title]" beside the [Script] | material | View (and View ▸ Read beside, one row per material) | — | — | — | the materials pane |
| Remove "[title]" | material | Edit | — | — | — | — |
| Show navigator · Show properties · Show shelf | panel | View (with their keys) | — | — | — | the status bar's toggle cluster (ADR 0033 §3 addendum); each header's own Hide button |
| Default layout · Hide panels | panel | View | — | — | — | — |
| Hand off… | deliverable | File | — | — | — | the project bar's trailing control |
| Open · Copy link · Share · Duplicate · Rename · Move to trash · Leave | shared library card | none in the library (ADR 0138 §5); with the project open: File ▸ Share…, and for the owner File ▸ Move to trash (S-12b) | — | — | — | the card's ⋯ button; Open is also a press on the card, Rename also the card's own name field |
| Rename… · Download a copy (.ktb)… · Delete… | the writer's own card | none in the library; with the project open: File ▸ Download a copy (.ktb)… | — | — | — | the card's ⋯ button (its only route today, since the own card has no right-click); Open is a press on the card |

Every row of the five editor menus has a menu-bar home (`contextMenus.test.ts` enforces it, ADR 0033 §2). The library's card acts have no menu bar, by the owner's ruling (ADR 0138 §5); their visible route is the card's ⋯ button, which the records keep.
