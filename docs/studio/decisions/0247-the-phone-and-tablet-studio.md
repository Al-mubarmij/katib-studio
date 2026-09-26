# ADR 0247 — The phone and tablet studio: the phone apps' shape, built in four units

- **Status:** Accepted (2026-09-26). Revises ADR 0110, whose bottom bar over the five areas (AC-2.2, §10.1, AC-8.1) and whose swipe between lenses (AC-2.6) are replaced here by the stack and the page's view options. Revises ADR 0011 for a phone: a writer's own project saves as it changes there. Ends ADR 0150's wall: the owner lifted it on 2026-09-26, before PH-2 and PH-3 were built, and an invitation's link is spent by the studio, never by the email's GET (PH-0).
- **Date:** 2026-09-26
- **Numbering:** 0247, claimed on the `adr-numbers` ledger before this ADR was written (ADR 0185).
- **Authority:** the owner, 2026-09-25: "i need expert phone ui ux on the best practices established and familiar to known software, like we have been doing to the studio but this time mobile version". The owner's four rulings of 2026-09-26 (LOG): saving on a phone "Save automatically"; the wall "When it's built", and meanwhile an invitation opened on a phone no longer uses up its link; a second device driving the prompter "Not now"; comments on a phone "Highlight only". The owner, 2026-09-26, on running it beside the Arabic and materials work: "can you paralelize the phone studio".
- **Builds on:** ADR 0110 (the phone shell and its acceptance criteria), ADR 0150 (the wall), ADR 0011 and ADR 0236 (saving), ADR 0013 (the five containers), ADR 0008 (nothing half-dropped), ADR 0237 (every surface copies a record), ADR 0246 (every unit proved on screen by its builder), ADR 0242 (sections), ADR 0244 (materials), ADR 0243 (an Arabic project).
- **Evidence:** three grounding passes, filed 2026-09-26 (`6820fe69`): Pass A, the shape (`reference/mobile-a-shape-journey-2026-09-25.md`, its audit `mobile-a-shape-audit-2026-09-25.md`); Pass B, the page (`mobile-page-journey-2026-09-25.md`, `mobile-page-audit-2026-09-25.md`); Pass C, the instruments (`mobile-instruments-journey-2026-09-25.md`, `mobile-instruments-audit-2026-09-25.md`, `mobile-instruments-evidence-2026-09-25/`). Their 13 phone pattern records and 30 journeys are in `reference/patterns/` (index `patterns/INDEX.md`). The main session's walk of the built shell at 375 by 812: `reference/first-hand-phone-walk-2026-09-25.md`.

## Context

The phone shell built under ADR 0110 scales the desk down. The walk at 375 by 812 found:
- three bars, 149px, above the page;
- a four-button bottom bar that stays up while typing;
- the desk's formatting toolbar at 28px under a thumb;
- 263px of text on a 375px screen;
- a Navigator in a 406px box with 32px rows;
- the Inspector and the Shelf as full-screen docks, with a sheet grabber that does nothing;
- one Menu sheet holding the desk's six menus, with desk shortcuts in the rows.

No phone app the passes read works this way. Pages, Notes, Docs, Drive, Notion, Obsidian, Scrivener and Ulysses all do the same four things:
- they move between a list and its item on a stack, with Back;
- they put editing on a bar above the keyboard;
- they show a panel as a sheet over the page;
- they give each screen its own More.

The acceptance criteria written in August assumed a bottom bar over the five areas. The passes found that wrong for a writing studio. Apple: "Use a tab bar to support navigation, not to provide actions". Material says a navigation bar "shouldn't be used for accessing single tasks" and should not show beside a toolbar.

The wall of ADR 0150 keeps the deployed app off phones. An invitee who taps "Open" in the email on a phone is signed in on the server, shown the wall, and the link is gone (`patterns/journeys/the-phone-wall.md`).

## Decision

1. **The phone is a stack of three screens** (Pass A §2.1, `patterns/the-navigation-stack.md`):
   - the Library;
   - a project, whose tree is the screen's own list;
   - a document, whose page is full width.

   Opening a project pushes both levels and shows the document last open, with Back to the project. Every push writes one browser history entry, so Safari's Back, Android's back gesture and predictive back each go back one screen. There is no bottom tab bar. `MobileTabBar` and the one Menu sheet (`MobileMenu`) go.
2. **Each screen's top bar holds that screen's acts, and its own More** (Pass A §2.1; `the-overflow-menu.md`, `a-document-menu-in-the-title.md`). The More menus hold the commands grouped by screen and task, as Pages groups them.
   - The command registry stays the one source. The phone reads each command's scope (`NEEDS_PROJECT`, `needs`), not its desk `menu`.
   - Desk shortcuts are not printed at phone width.
   - The palette is a row of the Library's and the document's More.
   - A menu opens as its record says: More below its button, as tall as its rows, and as a sheet from the bottom only when long; a row's menu beside the row on a long press; the create button's menu as a sheet from the bottom. A dimmed row's reason is the row's second line.
   - These commands stay on the desk and the tablet, each on purpose (ADR 0008): Show navigator (on a phone the project screen is the navigator), the editor widths Standard, Wide and Full (shown from 600), Default layout, Hide panels, Save current layout, Restore saved layout, Close, and Back (the top bar has its own).
   - There is one menu implementation, `ContextMenu.tsx`, for the desk and the phone (ADR 0046). On a phone it has 48px rows and no shortcuts, and a group opens in place with a "Back to [title]" row.
3. **A panel is a sheet** (`a-sheet-and-its-heights.md`). The Inspector (Inspector, Comments, Craft) and the Shelf open over the page as nonmodal sheets, medium height first, with a working grabber: drag it, tap it to cycle heights, or reach it as a button with a screen reader. Preferences, Help, Sign in, Share and the studio's other windows open as full-height sheets (`a-window-on-a-phone.md`).
   Each sheet's close is the desk's word for the same act: "Hide properties", "Hide shelf"; a window's and the status sheet's "Close"; a menu's "Close menu". The grabber is "Drag handle", Material's own name. In the project's list, Sections, Packaging and Deliverables disclose in place; the Cuts tray and version history push their own lists.
4. **The Library on a phone** (`journeys/the-library-on-a-phone.md`):
   - The top bar holds the title "Library" (the studio's name for the place, and what Back from a project reads), Sign in or the account's initial, and More. "Projects" and its count stay the list's section heading.
   - Search sits at the top of the list.
   - Projects are full-width rows, and the Trash is the list's last row.
   - New project is a button at the bottom trailing corner. Its menu also holds "Add a Project Copy (.ktb)…" and "Import older writing (.txt, .md, .docx)…" (`a-create-button-and-its-menu.md`).
   - A row opens its menu from ⋮ or a long press (`a-long-press-menu-on-a-row.md`). A swipe moves it to the Trash, and in the Trash restores it or deletes it for good (`swipe-actions-on-a-row.md`).
   - The brand block goes at phone width; the home-screen icon carries the name.
   - The empty state loses its "above".
   - A row's menu holds the desk journey's rows (`the-library.md` rows 5 and 6): "Duplicate", whose copy is named "[name] (Copy)" as Descript names one, and "Move to trash" with an Undo notice in place of "Delete…" and its confirm. They land on the desk's library in the same unit, since one fact has one home.
5. **Writing on the page** (Pass B; `the-bar-above-the-keyboard.md`, `the-edit-menu-on-a-selection.md`, `find-on-a-phone.md`, `a-section-heading-on-a-phone.md`, `a-comment-on-a-phone.md`, `jumping-through-a-long-document.md`):
   - **The frame.** It follows the visual viewport, so nothing sits behind the keyboard.
   - **The bar above the keyboard.** It holds bold, italic, Add comment, undo and redo, a "+" for the studio's acts, and "Aa" for the Format sheet. The Format sheet holds the desk toolbar's controls in the desk's order and words, the direction pair included. It is the desk toolbar's pattern and command rows, rendered for the phone. The bar replaces the desk toolbar at phone width. On a tablet the desk toolbar stays above the page, at 44px under a coarse pointer.
   - **The page.** It starts with the writing: the document's name is not a line of the page at any width (the owner, 2026-09-26), and it shows in the top bar, where it is renamed. The column pads 16px on every side (Material's 16dp). A comment is a highlight only, as Docs shows it: no icon lane, the thread in a sheet, the new-comment box docked on the keyboard.
   - **Find** docks above the keyboard, with a search keyboard and one "Find options" control.
   - **Sections.** A section's tools move into its section sheet, opened from one control that the caret reveals. Hover reveals sit behind `(hover: hover)`.
   - **The document's sections** are in an outline sheet, opened from a position control at the page's foot. Reordering there is by touch, with a hold and a handle.
   - **Selecting.** The system's edit menu and handles stay the system's. The studio's own menu over a selection opens from a mouse or trackpad secondary click only, never from a touch.
   - **Views.** The lenses switch from the document's More ▸ View options. There is no swipe between lenses.
6. **The instruments** (Pass C; `the-prompter-on-a-phone-and-a-tablet.md`, `previewing-and-exporting-on-a-phone.md`, `choosing-a-file-on-a-phone.md`, `the-share-sheet.md`, `version-history-on-a-phone.md`, `the-cuts-tray-on-a-phone.md`, `a-table-or-grid-on-a-phone.md`):
   - **The prompter** takes the whole screen. It keeps the screen awake while open, and a tap plays, pauses and shows its controls. It has Done, its settings as a sheet, and a vertical mirror beside the horizontal one.
   - **Hand off** is a pushed screen from the project's title menu, with "Make the folder" in its top bar. A file goes out through the phone's share sheet where the browser can share that file type, and through the download otherwise, as today.
   - **A material** reads in a sheet below the writing (ADR 0244's reader). The sheet drops to its lowest height while the keyboard is up. "+" adds from a file, a web address or a paste. The file chooser lists no types, so Photos and the camera are offered.
   - **The brief** is a grouped list. A choice is a pop-up button whose menu checks the chosen answer.
   - **Version history** and the Cuts tray are pushed lists, and a version opens as its own screen.
   - **Wide desk tables.** The shot list and the pronunciation list become lists whose rows open a record with Previous and Next. The desk gets the same record, since one fact has one home.
   - **The email sequence** stacks its gap over its reason.
7. **Saving on a phone.** On a phone (the compact width, under 600px), a writer's own project saves as it changes, as a shared project already does (ADR 0236). The owner, 2026-09-26: "Save automatically". It writes 2 seconds after a pause, on leaving a document, and when the page is hidden. It keeps a version at most once in ten minutes of change, and when the writer leaves the document or the page is hidden. That is the shared project's rule, held in one place (`historyCadence.ts`), so the cap of 50 versions a document keeps real history. The desk and the tablet keep explicit Save, a version at each Save, and the crash backup (ADR 0011). The status readout shows the save state.
8. **The tablet.**
   - Material's window size classes: compact under 600px, medium from 600 to 839, expanded from 840. `useCompactShell` and the wall move from `(max-width: 37.5rem)` to `(width < 37.5rem)`, one pixel, so 600 is medium as Material has it.
   - From 600 to 839px (Material's medium class): the project's tree is a sidebar beside the page, shown by default ("Avoid hiding the sidebar by default", HIG Sidebars), and the Inspector and the Shelf are sheets.
   - From 840px: the desk.
   - A coarse pointer sizes every target to 44px on every width.
   - One width source, `windowClass`, answers compact, medium or expanded, and `useCompactShell` reads it.
9. **Sizes and gestures.**
   - List rows are 48px, which meets Apple's 44pt and Material's 48dp.
   - Text is at Apple's default sizes (HIG, Typography), set once for every surface by a phone's type scale in `warraq.css` (Body 17, Subheadline 15, Title 3 20; Caption, Footnote, Title 2 and Title 1 are the desk's own 12, 13, 22 and 28): rows, menu rows and the top bar at 17px, a row's second line at 15px, the readout at 13px. On the page, the text is 17px (19 and 21 at the larger text sizes, Apple's next steps), a section's title 22px (Title 2 over Body, where the desk's 16/11 is Word's printed ratio), and the column pads 16px. The desk keeps its own sizes (the owner, 2026-09-26, found the first sizes off).
   - The only gestures are: tap; touch and hold for a row's menu; swipe a row for its one act; a sheet's grabber and swipe-down; the system back.
   - No studio gesture starts at a screen edge, and nothing pulls to refresh (`overscroll-behavior: contain` stays).
   - Bars and sheets pad by the safe-area insets.
   - The web manifest's colours become Ink's, to match the first screen.
10. **The wall is lifted** (ADR 0150). The owner first ruled it would stay "When it's built", then on 2026-09-26, asked when it should come down, answered "Now". The deployed app runs on a phone as it stands, and PH-2 and PH-3 land into it. An invitation opened on a phone lands in the project; its link is spent once by the studio's own request, never by the email's GET, so a mail scanner leaves it whole (PH-0).
11. **Not now:** a second device driving the prompter (the owner, "Not now"); receiving a share from another app (Web Share Target is Android-only and installed-only, so it is not offered); Fixed Scrolling; an Arabic interface (D11 stays undecided, and the chrome stays English; Pass A §7 and Pass B §8.4 hold the mirror list for that day).

## Units

Each unit is proved on screen by its builder (ADR 0246). The checks are written from the unit's journeys before any code. They run at 375×812 and 430×932 as phones, in WebKit's iPhone profile and Chromium's Pixel profile (Playwright gives Firefox no mobile emulation). The tablet runs at 744×1133 and 1024×1366. Every check runs with English and with Arabic content. The desk's own suite stays green in its three engines.

| Unit | What | When |
|---|---|---|
| PH-0 | An invitation opened on a phone keeps its link. The email's Open no longer signs anyone in on a GET (a GET is a safe method, RFC 9110 §9.2.1): the share server sends it on to the project's link with its token, and the app spends the token with a request of its own once it is past the wall. A phone never spends it, and neither does a mail scanner's fetch (`journeys/the-phone-wall.md`, `invited-by-email.md` variant 4; `e2e/invitationOnAPhone.spec.ts`, 24 checks in three engines, English and Arabic) | landed 2026-09-26 |
| PH-1 | The shape: points 1–4, 7, 8 and 9. The stack and its history; each screen's top bar and More; the sheet with its heights; the Inspector and the Shelf as sheets; the windows as sheets; the Library screen; the status readout; saving as it changes on a phone; the tablet's sidebar; `MobileTabBar` and `MobileMenu` gone. Also: Duplicate and Move to trash at every width; a shared project's own phone row; the screens clip, so nothing slides sideways; until PH-2's bar, the desk toolbar fits a phone through its own ⋮ (ADR 0136). Under 840 the first-time name prompt is not shown and Hand off is in the project's More, until PH-3. Proved on screen by its builder: `e2e/phone-library`, `phone-project`, `phone-windows`, `phone-frames` and `tablet-shape` specs, 530 checks passed in seven browser projects, and walked by the main session at 375, 744 and 1315 | landed 2026-09-26 |
| PH-2 | The page: point 5 | building: the column at 16px on every side, the comment lane gone and the title's spacing landed 2026-09-26; the bar above the keyboard next |
| PH-3 | The instruments: point 6 | after PH-2; the material sheet after MB-1 |

## Stated limits

- **No session can hold a real phone.** Playwright's device profiles have no on-screen keyboard, no real touch and no Safari chrome. The device checks the passes list (Pass B K1–K13, Pass C open point 6, Pass A open point 12) are what the builds cannot see. Examples: whether the bar stands on the keyboard in Safari, whether the iOS edit menu's bold survives, whether a tap on the status bar scrolls the page, the wake lock in a home-screen app, a Bluetooth remote. Before the wall lifts, the main session gives the owner the list for one walk on their own phone.
- **A home-screen app on iOS keeps its own storage apart from Safari's.** Projects made in Safari are not in the home-screen app's library, and an invitation link opens in Safari. The line that would say so on the home-screen app's empty library (`a-phones-first-run.md` row 5) waits on the owner's wording, and on whether the studio says it at all (A30).
- **An invitation's link** is still spent by a scanner that runs a whole browser at a desk's width and runs the page's scripts. Only a press by the person would stop that, and the job asks for nothing typed. A spent token stays in the address bar, where it opens nothing.
- **The `.ktb` chooser** may offer Photos and the camera on an iPhone. Which `accept` value removes them and still lets a `.ktb` through needs a device, and is open.
- **Desk changes asked for by the phone records** (the prompter's vertical mirror, a finger drag that pauses it on a touch desk, "What's ready" rows that open their deliverable, a shot's and a term's record) land in PH-3 on every width, since one fact has one home.
- The acceptance criteria file (`reference/mobile-ux-acceptance-criteria-2026-08-25.md`) stays as evidence. Where it disagrees with this ADR (AC-2.2, AC-2.6, AC-3.2, AC-3.3, AC-4.1's "coarse pointers", AC-4.4's fixed line, AC-4.5's explicit autocorrect, AC-8.1, §10.1, §10.2), this ADR holds, with the passes' evidence (Pass A §6, Pass B Part 11).

## Consequences

- ADR 0110's Status points here for the shape; its acceptance file's banner points here.
- ADR 0011's Status names the phone's save rule; ADR 0150's names PH-0 and the lift.
- Roadmap rows 43 and 44 point to the four units.
- The phone's words are the desk's words, checked by `vocabulary.test.ts`. New words ("Find options", "View options", "Send a copy") go through its check before they land (ADR 0039).
