# Pass A audit: every element of today's phone shell in Pass A's part

_Pass A of the mobile grounding. Provenance: Opus 5.5 · subagent · written 2026-09-26 from the code as read on 2026-09-25 (line numbers as read; another session's commits may move them) and from `reference/first-hand-phone-walk-2026-09-25.md`. **Kept**: stays as it is on a phone. **Changed**: stays, in the phone's form named. **Gone**: removed at phone width (the desk keeps it unless said). **New**: nothing today; the proposal adds it. Every change sits behind the compact width (under 600), the new 600-839 width, or a coarse pointer; the desk from 840 is untouched (ADR 0110 AC-0.1). The shape each row moves to is in `mobile-a-shape-journey-2026-09-25.md` §2 and the records in `patterns/`._

## 1. The gate and the page's frame

| Element | Where | Today | Verdict | To |
|---|---|---|---|---|
| The compact query, `(max-width: 37.5rem)`, live | `shared/useCompactShell.ts` | one width line, 600 | **kept** | plus a second query for 600-839 (new): `patterns/the-tablet-sidebar-and-split-layouts.md` |
| `isCompact` read by the shell | `app/AppShell.tsx:194` | branches the menu bar | **kept** | branches the stack's top bars |
| The phone wall | `app/SmallScreenGate.tsx:65`, `:89` | on when `VITE_SMALL_SCREEN_GATE=1`; one line in English or Arabic | **kept** until the whole shape lands | **changed** for an invitation: it must not use the link up (`journeys/the-phone-wall.md`); the owner's |
| `viewport-fit=cover` | `index.html:28` | set | **kept** | every bar and sheet pads by `env(safe-area-inset-*)` (AC-6.1) |
| `data-theme="ink"` on first paint | `index.html:11` | Ink | **kept** | — |
| Manifest name, short name, start URL, standalone, icons | `app/webManifest.ts:34-47` | "Katib Studio", "Katib", `/`, `standalone` | **kept** | — |
| Manifest `background_color`, `theme_color` | `app/webManifest.ts:38-39` | paper, `#F6F3EC`, while the page opens in Ink | **changed** | the Ink surface, so the launch matches the first screen (HIG Launching) |
| The touch-target token | `app/mobile.css` (`--w-touch-target: 44px`) | 44px | **kept** as the floor | rows at 48px meet Material too (open, journey file §9) |
| `overscroll-behavior: contain`, no tap highlight, on a coarse pointer | `app/mobile.css` | on | **kept** | guards Safari's "Pull down from the top of the page" reload |

## 2. The Menu bar and the Menu sheet

| Element | Where | Today | Verdict | To |
|---|---|---|---|---|
| The phone branch mounting `MobileMenu` instead of the menu bar | `app/AppShell.tsx:910-911` | on every screen, the library included | **gone** | each screen's top bar and More (`patterns/the-overflow-menu.md`) |
| The "Menu" button in its own 56px bar | `pages/editor/MobileMenu.tsx:147-157`; `mobileMenu.css:12` | above everything | **gone** | the screen's More at its top bar's trailing end |
| The scrim, "Close menu" | `MobileMenu.tsx:165` | closes the sheet | **changed** | the scrim of a modal sheet, where a menu is long (`patterns/a-sheet-and-its-heights.md`) |
| The sheet, `role="dialog"`, `aria-modal`, "Menu", its `h2` "Menu" | `MobileMenu.tsx:177`, `:186` | one sheet for the whole menu bar | **gone** | a More menu per screen |
| The close button, "Close menu" | `MobileMenu.tsx:191` | a glyph | **changed** | a sheet's close, where it has no Done |
| The grabber, "not yet wired" | `MobileMenu.tsx:185`; `mobileMenu.css:81` | drawn, does nothing | **changed** | wired: drag, tap to cycle, a button to a screen reader (AC-2.4) |
| The six desk headings (File, Edit, Insert, Markers, View, Help) | `MobileMenu.tsx:200` | `h3` group heads | **gone** | grouped by the screen and the task (`journeys/every-command-on-a-phone.md`) |
| Submenus printed inline, indented, under `h4` heads | `MobileMenu.tsx:125-130`; `mobileMenu.css` nested padding | indented groups | **changed** | a submenu row that opens in place (HIG: "Prefer using a submenu to indenting menu items") |
| Desk shortcuts in the rows ("Ctrl+S" and 24 more) | `MobileMenu.tsx:109-113` | printed | **gone** at phone width | the desk's menu bar keeps them |
| A greyed row's reason, as a hover tooltip | `MobileMenu.tsx:92` | unreachable by touch | **changed** | a touch form (open, journey file §9) |
| Checkable rows (`aria-pressed`, ✓) and `aria-disabled` rows | `MobileMenu.tsx:95-99` | kept semantics | **kept** | in the More menus |
| The focus trap, Escape, focus back to the opener | `MobileMenu.tsx:63-80` | on | **kept** | for every modal sheet |
| Row height 44px | `mobileMenu.css:98` | 44px | **kept** | — |
| The sheet's height, `85dvh` | `mobileMenu.css:56` | one height | **changed** | medium and large detents |
| The e2e test of the Menu sheet's focus trap | `e2e/mobile.spec.ts` | one test | **changed** | the same test on the More menu and the sheets |

## 3. The bottom bar

| Element | Where | Today | Verdict | To |
|---|---|---|---|---|
| `nav` "Workspace areas" | `pages/editor/MobileTabBar.tsx` | four buttons | **gone** | no tab bar (`patterns/the-tab-bar.md`) |
| "Write", "Navigator", "Inspector", "Shelf" | `MobileTabBar.tsx:31-36` | desk panel names; no Deliverables | **gone** | the stack's levels and the document's sheets |
| `aria-current="page"` on the selected area | `MobileTabBar.tsx` | "Write" stays selected on the hand-off | **gone** | the screen's own title says where the writer is |
| Its 52px height, fixed bottom, safe-area padding | `mobileTabBar.css:20-37` | on | **gone** | the create button and the readout take the bottom edge, above the safe area |
| Mounting the bar | `pages/editor/EditorPage.tsx:5961` | `{isCompact && <MobileTabBar …/>}` | **gone** | — |
| The body's bottom padding for it | `pages/editor/editor.css:480` | `var(--w-mobile-tabbar-h)` | **gone** | — |

## 4. The project's screens

| Element | Where | Today | Verdict | To |
|---|---|---|---|---|
| `mobileArea` state (stage, navigator, inspector, shelf) | `EditorPage.tsx:1513` | which one panel shows | **gone** | the stack's level and whether a sheet is up |
| Back to "stage" whenever a project view opens | `EditorPage.tsx:1575` | forces "Write" | **gone** | a project view is its own pushed screen |
| Acts that return to "stage" (a jump, a comment, a section) | `EditorPage.tsx:2709`, `:3295`, `:3325`, `:5798`, `:5817`, `:5864-5901` | swap the area | **changed** | close the sheet, or pop to the document |
| `data-mobile-area` on the body | `EditorPage.tsx:5308` | drives the CSS | **gone** | — |
| Hiding the page when another area shows | `editor.css:496-497` | `display: none` | **gone** | a sheet over the page; the project list is its own screen |
| Docks drawn full width | `editor.css:483-486` | the desk dock at 375px | **changed** | the project's list as a screen; the Inspector and Shelf as sheets |
| Resizers hidden | `editor.css:502-503` | hidden | **kept** | — |
| The promise strip and the type label hidden | `editor.css:518-519` | hidden | **kept** hidden in the top bar | the promise strip's place is Pass C's |
| The project bar, `header.ed-topbar` | `pages/editor/ProjectBar.tsx:200` | under the Menu bar | **changed** | the document screen's top bar (`patterns/the-navigation-stack.md`) |
| "← Library", the back control | `ProjectBar.tsx:204` | a text label | **changed** | the chevron with the previous screen's title: the project's name on a document, "Library" on the project |
| The project's name, renamed by double-click | `ProjectBar.tsx:221` | no touch path | **changed** | the project screen's title, which opens the project's menu with "Rename…" (`patterns/a-document-menu-in-the-title.md`) |
| "Hand off", the bar's trailing button | `ProjectBar.tsx` (`HANDOFF_LABEL`) | opens the hand-off; the bottom bar still says "Write" | **changed** | "Hand off…" in the project's menu, and the tree's Deliverables row; a pushed screen |
| The desk's formatting toolbar at the top of the page | `pages/editor/canvas/FormattingToolbar.tsx` | 37px, top | **changed** | Pass B: the bar above the keyboard |
| The recovery banner | `EditorPage.tsx:5211` | 129px above the page | **kept** | its place on a phone is for the main session with Pass B |

## 5. The Navigator

| Element | Where | Today | Verdict | To |
|---|---|---|---|---|
| `aside` "Navigator", shown as the area | `NavigatorDock.tsx:217`; `EditorPage.tsx:5310` | replaces the page | **changed** | the project's own screen, level 2; the sidebar at 600-839 |
| The dock's header, "NAVIGATOR" | `NavigatorDock.tsx:218` | desk header | **gone** at phone width | the screen's title is the project's name |
| "Hide navigator" | `NavigatorDock.tsx:223` | a chevron | **gone** at phone width | **kept** at 600-839 as the sidebar button |
| A section's "Close [label]" | `NavigatorDock.tsx:172` | the Cuts panel's close | **gone** at phone width | Cuts is a row that pushes the tray (`reference/patterns/the-cuts-tray-on-a-phone.md`) |
| The resizer, "Resize navigator" | `NavigatorDock.tsx:273` | hidden by CSS | **gone** at phone width | — |
| The tree in a 406px scroller, 330px of 856px showing | the walk | a nested scroller | **changed** | the screen's own list, edge to edge |
| Tree rows 32px | the walk | 32px | **changed** | 48px |
| Groups disclosed in place (Sections, Packaging, Deliverables, Cuts, Versions) | `projectTreeModel.ts` | disclosure | **kept** | Notion's inline toggles |
| A document row's activation on a phone: reveal → Inspector, else → "Write" | `EditorPage.tsx:5331-5335` | swaps the area | **changed** | pushes the document; a reveal opens the Inspector's sheet over it |
| The tree's words | `projectTreeModel.ts` (GROUP_LABELS, ROOT_LABELS) | "Sections", "Brief", "Materials"… | **kept** | — |

## 6. The Inspector and the Shelf

| Element | Where | Today | Verdict | To |
|---|---|---|---|---|
| The Properties panel as the "inspector" area | `EditorPage.tsx:5763` | full screen, the desk header "PROPERTIES" and its chevron | **changed** | a nonmodal sheet, medium height first (AC-2.3) |
| Its tabs Inspector, Comments, Craft (39px) | the walk | desk tabs | **kept** | at the sheet's head, 44px |
| `commentsTabShown` reading the area | `EditorPage.tsx:3285` | area = inspector | **changed** | the sheet is up on the Comments tab |
| The Shelf as the "shelf" area, only outside project views | `EditorPage.tsx:5839` | full screen, Findings and Rhythm, a chevron | **changed** | a nonmodal sheet from the document's More ("Show shelf") |
| The 28px black strip under the Shelf | the walk | a gap | **gone** | — |

## 7. The status bar

| Element | Where | Today | Verdict | To |
|---|---|---|---|---|
| The status bar, hidden at phone width | `editor.css:506` ("its readouts clip at this width") | no phone home | **changed** | the readout and its sheet (`patterns/a-status-readout.md`) |
| The Navigator toggle in the status bar | `EditorPage.tsx:6040-6053` | desk | **gone** at phone width | Back |
| The format label, "[Format]" | `EditorPage.tsx` (`formatLabel`, `:5150`) | desk | **changed** | the status sheet's first row |
| The save state: "Saving…", "Unsaved changes", "Saved [time]"; in a shared project "Saved", "Syncing", "Offline", "Saved to this device" | `EditorPage.tsx:5156-5165`; `SaveStatus.tsx:42-63` | desk | **changed** | the status sheet; while unsaved, a "Save" button in the document's top bar (ADR 0011; for the owner) |
| "Reading ≈ [minutes]", the length readout | `EditorPage.tsx` (`ed-statusbar-clocks`, `ed-statusbar-length`) | desk | **changed** | the readout's figure; the sheet |
| "Runtime target" | `EditorPage.tsx` (`BasisCard`) | desk | **changed** | a row of the status sheet |
| The view rail (lenses, Brief, Packaging, Deliverables, Materials, panel toggles) and "More actions" | `EditorPage.tsx`, status bar | desk | **changed** | lenses in the document's More ▸ View; Brief, Packaging, Deliverables, Materials as the project list's rows; panel toggles gone at phone width |

## 8. The library

| Element | Where | Today | Verdict | To |
|---|---|---|---|---|
| The header, `header.library__header` | `pages/library/LibraryPage.tsx:514` | the desk header, stacked | **changed** | the library's top bar: the title; Sign in or the initial; More |
| The brand block, "Katib Studio" and the mark | `LibraryPage.tsx:529-531` | about 400px | **gone** at phone width | the home-screen icon carries the name (HIG Launching) |
| "Add a Project Copy (.ktb)…" | `LibraryPage.tsx:552-553` | a word button | **changed** | a row of the New project menu |
| "Import older writing (.txt, .md, .docx)…" | `LibraryPage.tsx:557-560` | a word button | **changed** | a row of the New project menu |
| "New project" | `LibraryPage.tsx:564` | a word button, top | **changed** | the create button at the bottom trailing corner (`patterns/a-create-button-and-its-menu.md`) |
| The account corner, "Sign in" or the initial | `LibraryPage.tsx:585`; `AccountCorner.tsx` | after the three buttons; not seen in the walk | **changed** | the top bar's trailing end |
| The search field, "Search all your writing…", "Clear search" | `LibraryPage.tsx:604-633` | under the header | **changed** | the top of the list, pinned while searching (`patterns/search-on-a-phone.md`); words **kept** |
| Search results | `LibraryPage.tsx:647-659` | a section | **kept** | full screen while searching |
| "Projects" and the count | `LibraryPage.tsx:663-665` | a section label | **changed** | the screen's large title, "Projects" (HIG Toolbars: "Use a large title") |
| "Shared with me" | `LibraryPage.tsx:667-676` | a toggle | **kept** | — |
| "Loading your projects…" | `LibraryPage.tsx:682` | text | **kept** | — |
| "No projects yet — make your first one above." | `LibraryPage.tsx:687` | text | **changed** | without "above" (open, journey file §9); the tutorial beside it |
| The Trash card, "Trash, [N items / Empty]" | `LibraryPage.tsx:745-756` | a card at the list's end | **kept** as the list's last row | the Trash pushes as a screen |
| The card's ⋮, "More actions for [title]" | `ProjectRow.tsx:87` | the only way to the menu | **kept** | plus a long press (new) and a swipe (new) |
| The card's menu: "Rename…", "Download a copy (.ktb)…", "Delete…" | `ProjectRow.tsx:215`, `:225`, `:235` | three rows | **kept** words; **changed** per the desk's own journey ("Duplicate" added; "Move to trash" for "Delete…") | `reference/patterns/journeys/the-library.md` |
| The rename field, "Project name"; F2 | `ProjectRow.tsx:252-254`, `:26` | on the card | **kept** | Done on the keyboard keeps it |
| The inline confirm, "Delete [title]?" | `ProjectRow.tsx:282-291` (`ConfirmCorner`, "Delete [title]?") | a confirm | **changed** per the desk's journey | no confirm; a passing notice with Undo |
| A long press on a card | — | nothing | **new** | the card's menu (`patterns/a-long-press-menu-on-a-row.md`) |
| A swipe on a card | — | nothing | **new** | "Move to trash"; in the Trash, "Restore" and "Delete forever" (`patterns/swipe-actions-on-a-row.md`) |
| Cards stacked one column; hover actions shown; 44px on coarse | `library.css:902-945` | on | **kept** | — |

## 9. The windows

| Element | Where | Today | Verdict | To |
|---|---|---|---|---|
| The backdrop, centred, 24px padding | `shared/studioWindow.css:16-28` | a desk card at 375px | **changed** at phone width | a full-height sheet (`patterns/a-window-on-a-phone.md`) |
| The panel, its shadow and radius | `studioWindow.css:30-38` | desk | **changed** | the sheet's top radius |
| Preferences' size and tab rail, "Preference categories" | `studioWindow.css:41-43`; `PreferencesWindow.tsx:310-313` | rail beside page in ~327px | **changed** | the categories as the sheet's first list |
| Help's size and page rail, "Help pages" | `studioWindow.css:48-49`; `HelpWindow.tsx:139-150` | rail beside page | **changed** | the pages as the sheet's first list |
| Sign in, "Sign in to Katib Studio" | `pages/account/SignInWindow.tsx:208` | desk card | **changed** shape; words **kept** | the large sheet |
| Share, Account, About, Deleted documents, Move to trash, No access, Offline changes | `StudioWindow` variants | desk cards | **changed** shape; words **kept** | sheets |

## 10. Accounts and sharing inside a project

| Element | Where | Today | Verdict | To |
|---|---|---|---|---|
| The menu bar's corner: `RolePill`, `PeopleHere`, `ShareButton`, `AccountCorner` | `AppShell.tsx:913-922` | not drawn on a phone | **changed** | Share in the project's and the document's top bars; the people as one button beside it; the account in the library's top bar |
| File ▸ "Share…", hidden until accounts show | `commands.ts:857` | the only phone path | **kept** | also a row of the project's menu |

## 11. Files

| Element | Where | Today | Verdict | To |
|---|---|---|---|---|
| The `.ktb` chooser's `accept`, ".ktb" alone | `shared/persistence/ktbArchive.ts:405` | the phone offers the photo library and the camera | **changed** if a type exists that removes them and still lets a `.ktb` through (open; check on an iPhone) | `reference/patterns/choosing-a-file-on-a-phone.md` |
| Saving a `.ktb`: the file picker, else a download | `ktbArchive.ts:306-338` | a download on every phone (no picker on mobile browsers, Pass C) | **changed** | the share sheet when `canShare` says yes; the download otherwise (`patterns/the-share-sheet.md`) |
| `<a download>` and the one sentence | `shared/download.ts` (`save`, `handoffMessage`) | the only way out | **kept** as the fallback | — |
| The older-writing chooser's `accept` | `pages/library/BackCatalogueImport.tsx:78` | known types, so only the file chooser | **kept** | — |
| `navigator.share` | — | used nowhere | **new** | the share sheet |

## 12. The command registry

| Element | Where | Today | Verdict | To |
|---|---|---|---|---|
| Each command's `menu` path | `app/commands.ts` (103 entries) | the Menu sheet's grouping | **kept** for the desk | the phone places each by its scope (`NEEDS_PROJECT`, `needs`) and screen (`journeys/every-command-on-a-phone.md`) |
| Each command's `shortcut` | `commands.ts` | printed in the Menu sheet | **kept** for the desk | not shown at phone width |
| "Command palette" | `commands.ts:2762` | Help menu, ⌘K | **kept** | a row of the library's and the document's More (AC-3.4) |
