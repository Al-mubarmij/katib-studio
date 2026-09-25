# Pass A: the phone's shape, and moving around it

_The journey file of Pass A of the mobile grounding (brief: `scratchpad/mobile-grounding-brief-2026-09-25.md`). Written 2026-09-25 and 2026-09-26 by Opus 5.5, a subagent, read-only on the repository. Every source was read on 2026-09-25; each source's text was captured in the pass's scratchpad and is not filed; every quotation carries its address and date. The main session's walk of the built shell at 375 by 812 is cited as `reference/first-hand-phone-walk-2026-09-25.md`. Pass B's and Pass C's records are cited where they are filed, under `reference/patterns/` and `reference/`._

## 0. The point

The built phone shell is the desk's panels shown one at a time. Each keeps its desktop header, chevron, row height, menu and words. Phone apps that do this job (Pages, Notes, Docs, Drive, Notion, Obsidian, Scrivener) are built another way, and the two platforms say how:

1. **A phone moves through levels, not panels.** Library, then a project, then a document: each a full screen, with Back at the top leading corner and the system's back gesture doing the same (Material Lists: "Selecting a list item should open a page with the details"; Material List-detail: "Compact (0-599) | 1 pane"; Apple Split views: prefer them "in a regular — not a compact — environment").
2. **No bottom bar of panels.** ADR 0110 AC-2.2 asked for a bottom bar over the five containers. Material says a navigation bar "shouldn't be used for accessing single tasks" and must not share the bottom with a toolbar. Apple says "Use a tab bar to support navigation, not to provide actions." Every product read keeps its bar for app-level places, never for the panels of one open document. The studio has no app-level places that need one. So the phone has no tab bar (`patterns/the-tab-bar.md`). This conflicts with ADR 0110 and its acceptance criteria; §6 sets it out.
3. **Panels become sheets; commands go to the screen they act on.** The Inspector and the Shelf rise as nonmodal sheets over the page (Apple Sheets, Material Supporting pane; ADR 0110 §2 already decided this and the build did not follow it). Each screen gets one More menu holding its own commands. The desk's six menus are split by the screen each command acts on, never poured whole into one sheet.
4. **A tablet follows the window's width.** Under 600: the phone. 600 to 839: the project's list as a sidebar beside the page, panels as sheets. 840 and up: the desk exactly as it is, with touch affordances where the pointer is coarse (Apple Layout: "Determine layout based on size classes, not device type or orientation").
5. **Four things are the owner's to decide** (§9): whether ADR 0110's bar gives way to the stack; explicit save on a phone (ADR 0011 meets no phone precedent); what the wall (ADR 0150) becomes; and the one line about a home-screen app's separate storage.

## 1. Where the studio stands (2026-09-25)

From `reference/first-hand-phone-walk-2026-09-25.md` and the code:

- **The library.** A 56px bar holding only "Menu"; a brand block of about 400px; the desk's three buttons stacked; the search field; the first project card about 535px down. Cards have ⋮ only: no long press, no swipe. Sign in was not on the screen (`LibraryPage.tsx:585` draws it in the header after the three buttons, when the accounts switch is on).
- **The Menu sheet.** The whole desk menu bar in one bottom sheet: File, Edit, Insert, Markers, View, Help. It has 118 rows, 108 of them greyed in the library, 25 desktop shortcuts, and submenus printed inline as indented groups (`MobileMenu.tsx:109-130`). Its grabber does nothing (`MobileMenu.tsx:185`).
- **A project.** Three bars (149px) before the page: Menu, the project bar ("← Library", the name, "Hand off"), and the desktop formatting toolbar. No bar above the keyboard (Pass B's). The page starts at y 326 when the recovery banner shows.
- **The bottom bar.** `nav` "Workspace areas": "Write", "Navigator", "Inspector", "Shelf" (`MobileTabBar.tsx:31-36`), 52px. It has no Deliverables; on the hand-off it keeps "Write" selected.
- **The Navigator.** It replaces the page, keeps the "NAVIGATOR" header and "Hide navigator" chevron, and scrolls the tree inside a 406px box (330px of 856px showing) with 32px rows. Nothing is pushed: tapping a document swaps the area back to "Write" (`EditorPage.tsx:5331-5335`).
- **The Inspector and the Shelf.** Each replaces the page at full height with its desktop header and chevron (`EditorPage.tsx:5763`, `:5839`), not a sheet.
- **The status bar is hidden** (`editor.css:506`): the save state, reading time, length and runtime target have no phone home. Save is only Menu ▸ File ▸ Save.
- **Accounts.** The editor's corner (role pill, faces, Share, the account menu) is not drawn on a phone (`AppShell.tsx:910-922`). Share is reachable only as Menu ▸ File ▸ Share….
- **Windows.** Every `StudioWindow` (Preferences, Help, Sign in, Share, Account, About and four more) is a centred desk card 24px from the edges (`studioWindow.css:16-28`), its rail squeezed beside its page.
- **Files.** Nothing uses the share sheet (`navigator.share` appears nowhere). "Download a copy (.ktb)…" and "Make the folder" download. "Add a Project Copy (.ktb)…" opens a phone menu offering the photo library and the camera (WebKit's file panel, Pass A's capture `wkfileupload.mm.txt` (not filed)).
- **Deployed.** app.katibstudio.com shows the wall on a phone (ADR 0150): one line, no path at all.

## 2. The shape

### 2.1 Three screens on one stack

| Level | Screen | Top bar, leading to trailing | Body | Bottom |
|---|---|---|---|---|
| 1 | **Library** (the root) | the title; Sign in, or the account's initial; More | the search field at the top of the list; the projects as full-width rows; "Shared with me" as today; the Trash as the list's last row | the New project button, floating at the bottom trailing corner |
| 2 | **A project** (pushed from a row) | Back ("Library"); the project's name, which opens the project's menu; Share; More | the project's tree as the screen's own list, edge to edge, 44px rows at least; groups disclose in place; documents, views and materials push | the Add document button, bottom trailing |
| 3 | **A document** (pushed from a tree row) | Back (the project's name); Undo; Save while unsaved; the Inspector button; More | the page, full width | the status readout when not typing; Pass B's bar above the keyboard when typing |

Opening a project from the library pushes both levels at once and shows the document last open, with Back to the project's list. The writer lands on the page, as ADR 0110 AC-2.1 asks, and one Back shows the project. The pattern: Material List-detail, where a collapsed pane shows the detail that is selected; Apple's split view collapses the same way on a phone. Records: `patterns/the-navigation-stack.md`, `patterns/a-document-menu-in-the-title.md`, `patterns/the-overflow-menu.md`, `patterns/a-create-button-and-its-menu.md`, `patterns/search-on-a-phone.md`, `patterns/a-status-readout.md`.

### 2.2 Where each of the five containers goes (ADR 0013)

| Container (desk) | Phone (under 600) | Tablet, 600-839 | Tablet, 840 and up | Evidence |
|---|---|---|---|---|
| Navigator: the tree, and the Cuts panel | level 2, the project's own screen; Cuts is a tree row that pushes the tray | a sidebar beside the page, shown by default | the desk's left dock | M3 Lists and List-detail; HIG Sidebars ("Avoid hiding the sidebar by default"); Notion's inline toggles on mobile |
| Manuscript and its Lenses | level 3, the page; the lenses switch from the document's More ▸ View (Pass C owns their bodies) | the page | the desk | ADR 0110 AC-2.6 (lenses stay the page's own switch) |
| Properties (Inspector, Comments, Craft) | a nonmodal sheet from the document's Inspector button, medium height first; the three tabs at its head | a sheet | the desk's right dock | HIG Sheets (Notes' nonmodal format sheet); M3 Supporting pane ("Document editing and commenting"; at compact "A bottom sheet can be useful"); ADR 0110 §2 |
| Shelf (Findings, Rhythm) | a nonmodal sheet from the document's More ("Show shelf") | a sheet | the desk's Shelf | the same; Pass C owns its content |
| Deliverables (a full view) | a screen pushed from the tree's Deliverables row, and from "Hand off…" in the project's menu | a screen in the page's place | the desk | HIG Toolbars (a document menu holds Export); Pass C owns the hand-off |

Nothing is dropped. Every container has a phone home, so ADR 0008 holds.

### 2.3 What the stack needs from the web

- **Back is the browser's.** Every push writes one history entry (`history.pushState`), so Safari's Back button (at the bottom in its compact layout, Pass A's capture `safari-iphone-browse.txt` (not filed)), Android's back gesture and Material's predictive back all go back one screen. Without it, Back leaves the studio.
- **The bottom edge is shared.** In Safari's compact layout the browser's own bar sits at the bottom ("the Back button, Page menu button, search field, Reload button, and More button"). A web app's floating button sits above it and above `env(safe-area-inset-bottom)`.
- **Pull-to-refresh reloads the app.** Safari: "Refresh the page: Pull down from the top of the page". `overscroll-behavior: contain` (`mobile.css`, coarse pointer) must stay on every scrolling screen (ADR 0110 AC-5.3, AC-5.4).
- **Edge swipes belong to the browser.** No studio gesture starts at the leading edge (AC-5.4); Apple's iPad sidebar edge swipe is not copied.
- **A home-screen app is a second place.** iOS keeps its storage apart from Safari's (WebKit, 2020; firt.dev, secondary). Projects made in Safari are not in the home-screen app's library, and an invitation link opens in Safari (no link capture on iOS). Android's installed app catches its own links (web.dev, WebAPKs).

### 2.4 Sizes and gestures, for every screen

- Targets: 44×44 pt is Apple's default ("iOS, iPadOS | 44x44 pt | 28x28 pt", HIG Accessibility); Material asks "a minimum 48x48dp target area" (M3 Toolbars). The studio's token is 44px (`mobile.css`, AC-5.1). A list row of 48px meets both; the built tree's 32px rows meet neither.
- Gestures, and only these: tap; touch and hold on a row for its menu (`patterns/a-long-press-menu-on-a-row.md`); swipe a row for its one act (`patterns/swipe-actions-on-a-row.md`); drag a sheet's grabber and swipe a sheet down (`patterns/a-sheet-and-its-heights.md`); the system back. No custom edge swipe, no pull-to-refresh, no swipe between screens (M3 Navigation bar: "Don't swipe between destinations").
- One hand, two hands: the top bar's buttons (Back, the project's menu, Share, the Inspector, More) sit at the top, where every precedent puts them, and on a large phone they need the second hand or a stretch. The acts a writer repeats most stay in one hand: rows are tapped in the middle of the screen, Back is also the system gesture, and New sits at the bottom. Apple: "it tends to be easier… to reach a control when it's located in the middle or bottom area of the display, so it's especially important let people swipe to navigate back or initiate actions in a list row" (HIG Designing for iOS).

## 3. The journeys

Each journey gives the precedents' phone and tablet paths with their counts (taps, screens, one hand or two), the studio's path today and proposed, and how it meets the desk. "Today" is the built compact shell of the local build (the wall off), from `reference/first-hand-phone-walk-2026-09-25.md` and the code; the deployed site shows the wall, which is no path at all. Each has its own journey record in `journeys/`.

### J1. First open on a phone, and Add to Home Screen (`journeys/first-open-and-the-home-screen.md`)

- **Precedents, phone.** Pages opens on a welcome screen with "Start Writing and Choose a Template at the top, with recent documents displayed at the bottom" (Pages, Get started): 1 tap to a page, one hand. Google Docs for Android: "In the bottom corner, tap New", then "Choose template" or a blank document: 2 taps, one hand.
- **Adding to the Home Screen.** iPhone, iOS 27: "Tap [Page Menu], then tap Share… Scroll down… tap Add to Home Screen… Turn on Open as Web App. Tap Add." (Apple Support, Open as Web App): 5 taps and 1 scroll, one hand. Android Chrome: "tap More Install and create shortcut Install" (Chrome Help, Use web apps): 3 taps. Neither can be drawn or shortened by a page on iOS ("Installation Prompt or Banner ❌", firt.dev, secondary).
- **Tablet.** The same install from the browser's Share menu on iPad (the iPad page was not fetched: not found). The first screen is the library at the window's width (see J11).
- **Studio today.** Deployed: the wall, "Katib Studio needs a bigger screen." (`SmallScreenGate.tsx`), with no path: 1 screen, 0 ways on. Local build: the library under a 56px Menu bar and a 400px brand block; an empty library says "No projects yet — make your first one above."; "New project" is in view: 1 tap to a project, whose page starts under three bars. From the Home Screen the app launches on a paper-coloured flash (`webManifest.ts:38-39`, `#F6F3EC`) before an Ink page (`index.html:11`); a library made in Safari is not there (WebKit: the home-screen app is "not part of Safari").
- **Proposed.** The library is the first screen, its list at the top; the empty state holds the one line and the tutorial ("Open the tutorial project"); New project floats at the bottom trailing corner. First project: New project (1) → the type (2) → the page. The install is the platform's, unchanged; the manifest's colours match the Ink page; an empty home-screen library says once that work made in the browser stays there until it is moved with a project copy (the wording is the owner's).
- **Counts.** First project: today 1 tap (local) or no path (deployed); proposed 2 taps; the desk 1 press; Docs 2, Pages 1. Install: 5 taps and a scroll (iOS), 3 taps (Android), before and after.
- **Meets the desk.** The same library, the same words: "New project", "Open the tutorial project", the type's label. Only the brand block goes.
- **Arabic.** The empty-state line and the wall's line are chrome and stay English until D11; a project title typed in Arabic shows right to left in its row.
- **Dead ends.** The deployed wall. The home-screen app's empty library, with nothing saying where the work is. "above" in the empty state once the button moves.

### J2. The library: find, open, rename, remove (`journeys/the-library-on-a-phone.md`)

- **Precedents, phone.** Pages: open, "Tap a thumbnail" (1); duplicate and delete, "Touch and hold the thumbnail… then tap Duplicate" / "Delete" (2); rename inside the document, More ▸ Document Options ▸ Rename (3 plus typing). Notes: delete, "swipe left on the note, then tap Delete. Or touch and hold the note, then tap Delete." (2); recover, Recently Deleted (1) → swipe → Move (2) → a folder (3). Drive for Android: "Next to the file's name, tap More" (1) → Rename (2) → type → OK (3); Trash, "In the upper left, tap Menu. Tap Trash." (2); "Delete forever" (3 with its confirm). Search: "At the top, tap Search in Drive." (1 plus typing). All one hand except typing.
- **Tablet.** Files on iPad: "touch and hold it, then tap Copy, Move, Share, or Delete." (2). Material Lists: "Information displayed in list items on mobile can change to cards on tablet and desktop."
- **Studio today.** Open: scroll past 535px (1 scroll) → tap a card (1 tap). Rename: ⋮ (1) → "Rename…" (2) → type → Return (3). Remove: ⋮ (1) → "Delete…" (2) → "Delete" (3). Trash: scroll to the list's end → the Trash card (1). Search: the field above the first card (1 plus typing). No long press, no swipe.
- **Proposed.** Open: tap a row in the first screen (1). Rename: touch and hold, or ⋮ (1) → "Rename…" (2) → type → Done (3). Move to trash: swipe → "Move to trash" (2), or a full swipe (1), or hold/⋮ → "Move to trash" (2); a passing notice offers Undo. Duplicate: hold/⋮ → "Duplicate" (2). Trash: its row at the list's end (1) → swipe → "Restore" (2); "Delete forever" (3 with its confirm). Search: the field at the top (1 plus typing).
- **Counts.** Open 1 scroll + 1 tap → 1 tap. Rename 3 → 3. Remove 3 → 2 (1 with a full swipe). Restore 2 → 2. Search 1 → 1, now in the first screen.
- **Tablet, 600 and up.** The desk's card grid (it already fills its width), with the same long press and ⋮.
- **Meets the desk.** The card menu's rows and words, including the rows the desk's own journey adds ("Duplicate", "Move to trash": `reference/patterns/journeys/the-library.md`, Differences rows 5 and 6). One set of words on both.
- **Arabic.** Titles show right to left inside their rows. An Arabic interface would reverse the swipe (the act revealed at the left) and put ⋮ at the left (HIG Right to left: "Flip controls that help people navigate or access items in a fixed order"); with English chrome both stay as in English.
- **Dead ends.** None once the proposal lands. Today, none either, but the first card is past the middle of the screen.

### J3. A new project, and bringing work in (`journeys/a-new-project-on-a-phone.md`)

- **Precedents, phone.** Docs for Android: New (1) → Choose template (2) → a template (3). Drive for Android: "At the bottom right, tap Add." (1) → "Folder" (2); upload: "Tap New Upload." (2) → the files (3). Notes: New Note (1). Pages: Choose a Template or Create Document (1) → a template (2).
- **Studio today.** New project (1, one type today). "Add a Project Copy (.ktb)…" (1) → the phone's menu: WebKit, finding no type it knows for ".ktb" (`ktbArchive.ts:405`, `input.accept = KTB_EXTENSION`), offers the photo library and the camera beside "Choose File" (Pass A's capture `wkfileupload.mm.txt` (not filed)) → "Choose File" (2) → Files, browse → the file (3 and more). "Import older writing (.txt, .md, .docx)…" (1) → the import window as a desk card (`BackCatalogueImport.tsx`) → its file control, whose accept names known types, so the phone offers only the file chooser → the files → Import.
- **Proposed.** New project (1) → a menu (`patterns/a-create-button-and-its-menu.md`): the type rows; "Add a Project Copy (.ktb)…"; "Import older writing (.txt, .md, .docx)…". New: 2 taps. A project copy: New (1) → the row (2) → Choose File (3) → the file (4). Older writing: New (1) → the row (2) → the import window as a full-height sheet → its file control → the files → Import. The chooser's words and menu are Pass C's (`reference/patterns/choosing-a-file-on-a-phone.md`).
- **Counts.** New 1 → 2 (Docs 2, Pages 2). Project copy 3+ → 4+. Older writing: +1 over today, for the New menu.
- **Meets the desk.** The desk's File-menu words, all three rows.
- **Dead ends.** The photo-library and camera rows in the project-copy menu, which can never hold a project; removing them needs an `accept` type the phone knows that still lets ".ktb" through, and whether one exists was not checked on a device (open point).

### J4. Moving around a project (`journeys/moving-around-a-project-on-a-phone.md`)

- **Precedents, phone.** Notes: folders → a folder's notes → a note, Back twice to the folders (Notes help, three levels). Pages: in a document, "tap [the Back button] in the top-left corner to go to the document manager" (1); inside the document, More ▸ View Options ▸ Navigator, then "Tap the page number at the bottom of the screen" → Table of Contents → a heading (3 once it is on). Notion: the Home tab's tree, "Tap on the toggle next to any page… to reveal pages nested in other pages", then a page (1-2); Back. Obsidian: the sidebar by "Swipe left or right" or the left expand icon (1) → a file (2). Material: predictive back on Android. One hand, except Pages' More at the top.
- **Tablet.** Apple Split views and Sidebars: the list beside the detail, the selection kept highlighted; Obsidian: "On mobile and smaller tablets, the sidebars are collapsed by default".
- **Studio today.** Another document: "Navigator" (1) → scroll inside a 406px box if the row is below "Packaging" → the row (2); the area flips back to "Write". A section: Navigator (1) → open the document's disclosure (2) → the section (3). The library: "← Library" (1). Deliverables: Navigator → scroll → the Deliverables row (2+), or "Hand off" (1), after which the bar still shows "Write".
- **Proposed.** Another document: Back or the system back (1) → the row (2). A section: Back (1) → the section's row under the open document, already disclosed (2). The library: Back twice (2), or the system back twice. Deliverables: the project's menu ▸ "Hand off…" (2), or Back → the Deliverables row (2). Brief, Packaging, Materials, Names and terms, Keywords: Back → the row (2). Cuts: Back → the Cuts row (2), the tray on its own screen (`reference/patterns/the-cuts-tray-on-a-phone.md`).
- **Counts.** Another document 2 → 2, with no nested scroll. A section 3 → 2. The library 1 → 2 (Notes: 2). Deliverables 2+ → 2, and the screen says where the writer is.
- **Tablet, 600-839.** Another document or a section: 1 tap in the sidebar.
- **Meets the desk.** The tree's words, unchanged: "Sections", "Shorts to cut", "Packaging", "Deliverables", "Cuts", "Versions", "Brief", "Documents", "Sequence", "Materials", "Names and terms", "Keywords" (`projectTreeModel.ts`). The desk's "← Library" becomes the chevron with the previous title (ADR 0147's one back control, drawn the phone's way).
- **Arabic.** An Arabic interface would point Back to the right, put it at the right, and push screens in from the left (HIG Right to left: "a back button must point to the right so the flow of screens matches the reading order"). With English chrome (D11) the stack stays left to right; the tree's Arabic titles show right to left inside their rows.
- **Dead ends.** Today: the 16 tree rows below "Packaging", reachable only by scrolling a half-height box; the hand-off, where the bar shows the wrong place.

### J5. A section's or document's properties (`journeys/properties-on-a-phone.md`)

- **Precedents, phone.** Notes: "a nonmodal sheet to let people format various text selections" (HIG Sheets), the page still live above it. Docs for Android: "On the toolbar, tap Format" (1), a panel at the bottom over the document. Pages: "tap [the Format button] in the toolbar to view your options" (1). Scrivener for iPhone keeps "the Binder, Editor, and Inspector" with its interface "compressed" (Literature & Latte blog, 2022-08-10); its phone path was not found.
- **Tablet.** Material Supporting pane: at expanded, a 360dp pane at the side; Material Bottom sheets: at expanded, "can be swapped for a side sheet".
- **Studio today.** "Inspector" (1) → the whole right dock replaces the page, with the desktop header "PROPERTIES", its chevron, and the tabs Inspector, Comments, Craft (39px); back by "Write" (1). A tree row's reveal act also flips to the full-screen Inspector (`EditorPage.tsx:5333`).
- **Proposed.** The Inspector button in the document's top bar (1) → a nonmodal sheet at medium height, the section still in view above; its three tabs at the sheet's head; drag up for the large height; swipe down to close (1). A document's own name: the document's More ▸ "Rename…". A project's: its title ▸ "Rename…".
- **Counts.** Open 1 → 1; close 1 → 1. The page stays in view, which today it does not.
- **Meets the desk.** The same container and tabs (ADR 0013 Properties ≤3 tabs), the same words. The content of each tab is Pass C's.
- **Dead ends.** None; today's cost is the lost page.

### J6. Every menu command (`journeys/every-command-on-a-phone.md`)

- **Precedents, phone.** Pages splits its commands by screen and task: the document manager's own controls; in a document, the toolbar (Undo, Format, Insert, Share) and More ▸ Document Options, View Options, Export. Drive for Android: "On the right, tap More options." Notion: the page's "••• menu contains additional options". Notes: "Note Actions" and "Folder Actions". None pours its desk menu bar into one sheet. Apple: "Avoid putting all of a view's actions in one pull-down button." (HIG Pull-down buttons).
- **Tablet.** From 840, the desk's menu bar in the page; the iPad's own menu bar is Safari's, and "only appears when Windowed Apps or Stage Manager is turned on" (iPad User Guide).
- **Studio today.** Menu (1) → scroll through up to 118 rows → the row (2). In the library 108 rows are greyed; 25 show desk shortcuts.
- **Proposed.** Each of the 103 command entries in `commands.ts` has one phone home, by the screen it acts on; the full table is in `journeys/every-command-on-a-phone.md`. In short: the library's More and New; the project's title menu and Add document; the document's top bar (Undo, Save, Inspector) and its More; the selection menu and the bar above the keyboard (Pass B); and a short list that has no meaning on a phone (dock layouts, editor width, Show navigator, Close) and is left to the desk and the tablet. The command palette ("Command palette", `commands.ts:2762`) is a row of the library's and the document's More: the net that reaches every command (ADR 0110 AC-3.4).
- **Counts.** A top-bar command 2+ → 1. A More command 2 plus scrolling → 2. A submenu command (Export, Marks, Text size) 2 plus scrolling → 3.
- **Meets the desk.** Every row keeps the desk's label from `commands.ts`; nothing is renamed. Only the place changes.
- **Dead ends.** Today: none is unreachable, but many are only reachable by scrolling a 118-row sheet.

### J7. Status facts, settings and help (`journeys/status-settings-and-help-on-a-phone.md`)

- **Precedents, phone.** Pages: More ▸ View Options ▸ Show Word Count (3, once); "The word count appears near the bottom of the screen"; "To see other statistics, tap the word counter." (1). Settings: iOS Settings is "a hierarchy of lists" (HIG Lists); Notion: "We've slimmed these down for mobile". Help: Scrivener's "Tutorial in the Help section of the main screen" (blog). Saving: Pages "automatically saves your document as you work"; the HIG: "avoid making people take an explicit action to save their work".
- **Studio today.** Save state, "Reading ≈ [minutes]", the length and the runtime target: hidden (`editor.css:506`); no path. Save: Menu ▸ File ▸ "Save" (2 plus scrolling), its row showing "Ctrl+S". Preferences: Menu ▸ File ▸ "Preferences…" (2 plus scrolling) → a desk card with its tab rail. Help: Menu ▸ Help ▸ "Studio help" (2 plus scrolling) → a desk card with its page rail.
- **Proposed.** The readout near the bottom of the page when the writer is not typing (0 taps to see the main figure); tap it (1) → a short sheet with every status fact in the desk's words (`patterns/a-status-readout.md`). Save: a "Save" button in the document's top bar while there are unsaved changes (1). Preferences: the library's More ▸ "Preferences…" (2) → a full-height sheet listing the categories → one (3) (`patterns/a-window-on-a-phone.md`). Help: More ▸ "Studio help" (2) → the list of pages → a page (3).
- **Counts.** Save state: no path → 0 (the Save button's presence) or 1 (the sheet). Save 2+ → 1. Preferences 2+ → 3, each screen readable. Help 2+ → 3.
- **Meets the desk.** The status bar's words, the Preferences categories and the help pages, unchanged.
- **Dead ends.** Today: the save state, reading time, length and runtime target on a phone.
- **For the owner.** ADR 0011's explicit save meets no phone precedent: every app read saves as the writer works. The studio's own answer to lost work, the recovery banner ("Unsaved changes from a previous session were found", `EditorPage.tsx:5211`), met the walk on the phone and took 129px above the page. §9.

### J8. Search across the library and a project (`journeys/searching-your-writing-on-a-phone.md`)

- **Precedents, phone.** Drive: "At the top, tap Search in Drive." (1). Notes: "Tap [the Search button], then enter what you're looking for." (1); in a note, "Tap [the Note Actions button], then tap Find in Note." (2). Where Docs and Pages put find in a document on a phone was not found in the pages read. Apple: "Aim to make your app's content searchable through a single location." (HIG Searching).
- **Tablet.** Material Search: "Docked layout on a tablet"; the HIG: on iPad with only the on-screen keyboard, leave the field unfocused.
- **Studio today.** The library's "Search all your writing…" above the first card (1 plus typing); results open the document at the match. In a document: Menu ▸ Edit ▸ "Find and replace" (2 plus scrolling) → Pass B's find bar. Across one project: no surface on the desk either; the library's search covers every project.
- **Proposed.** The library's field at the top of the list (1 plus typing), full screen while typing; a result pushes the document at the match; Back returns to the results. In a document: More ▸ "Find and replace" (2) → Pass B's bar. The palette, More ▸ "Command palette", searches commands.
- **Counts.** Library 1 → 1. In a document 2+ → 2.
- **Meets the desk.** The same field and words, the same find.
- **Dead ends.** None new; searching one project only is a desk gap as well, not a phone one.

### J9. Signing in, sharing, and opening an invitation on a phone (`journeys/signing-in-and-sharing-on-a-phone.md`)

- **Precedents, phone.** Apple: "Delay sign-in for as long as possible." (HIG Managing accounts); "Place the Share button in a convenient location, like a toolbar" (HIG Collaboration and sharing). Pages: "With the document open, tap [the Share button] in the toolbar." (1). Notion: "Tap the share icon… Share page link: Tap this button at the top to open your mobile device's share sheet." (2). An invitation link in a native app opens the app through a universal link (HIG: "include a universal link people can use to open the relevant view in your app"); a web app on iOS cannot catch its links ("Link Capturing ❌", firt.dev); on Android the installed app does (web.dev, WebAPKs).
- **Tablet.** The same; from 840 the desk's corner (role pill, faces, Share, the account).
- **Studio today.** Sign in: the library's "Sign in" in the header, after the three buttons (`LibraryPage.tsx:585`), not seen in the walk; inside a project none. Share: Menu ▸ File ▸ "Share…" (2 plus scrolling); signed out it opens the sign-in window, then the share window, both desk cards. The role pill, the faces and the account menu are not drawn (`AppShell.tsx:910-922`). An invitation, deployed: the link signs the invitee in on the server, the wall shows, and the link is used up: "2 steps, 1 email, 0 typed, and no project" (`reference/patterns/journeys/invited-by-email.md`). Local build: the project opens in the compact shell, with no sign of who else is there.
- **Proposed.** Sign in: the library's top bar, "Sign in" (1) → a full-height sheet ("Sign in to Katib Studio"; "Continue with Google", the email field, the code). Share: the Share button in the project's and the document's top bar (1); signed out, "Sign in to share" first (the desk's tldraw path), then the share window as a sheet, with a row that sends the link through the phone's share sheet (Notion's "Share page link"). Once shared, the people show as one button beside Share (HIG: the Collaboration button "works well to place it next to the Share button"). The account: the initial in the library's top bar → "Manage account", "Sign out". An invitation: "Open" in the email (1) → the project opens, signed in (the desk's count: 3 steps, 1 email, 0 typed).
- **Counts.** Share 2+ → 1. An invitation, deployed: no project → 3 steps and the project. Sign in 1 → 1, on the first screen.
- **The home-screen writer.** The link opens in Safari, not in the home-screen app, and the project opens there. In the home-screen app the writer signs in once and finds it under "Shared with me".
- **Meets the desk.** The same words for sign-in, share and the account (`SignInWindow.tsx`, `AccountCorner.tsx`, the share window), the same server, the same project.
- **Dead ends.** Today: the deployed invitation (the link used up behind the wall); no Share control and no people on a phone.
- **Not found.** Whether "Continue with Google" returns to a home-screen web app on iOS, or strands the writer in the in-app browser that out-of-scope links open in ("In-App Browser for out-of-scope links ✅", firt.dev). Verify on a device.

### J10. Files in and out: the Files app and the share sheet (`journeys/files-in-and-out-on-a-phone.md`)

- **Precedents, phone.** Pages: Share ▸ "Send Copy" → AirDrop, "Messages, Mail, or another service", Notes (3); More ▸ Export → a format → a destination (3-4). Files on iPad: "touch and hold it, then tap Copy, Move, Share, or Delete." Where a download lands on iPhone: the Files app's Downloads folder, with Safari's Downloads button for status (Pass C, `mobile-instruments-evidence-2026-09-25/export-and-share.md`).
- **Studio today.** "Download a copy (.ktb)…": Menu ▸ File (2 plus scrolling), or the card's ⋮ (2) → a download; nothing opens the share sheet, and nothing says where the file went beyond the studio's one sentence. A `.ktb` received in Mail cannot be opened into the studio: a web app registers no file type on iOS, and iOS home-screen apps take no share target ("share_target ❌", firt.dev). The route is Save to Files → open the studio → "Add a Project Copy (.ktb)…".
- **Proposed.** "Download a copy (.ktb)…" (from the project's title menu or the card's menu: 2) → the phone's share sheet with the file → Save to Files, Mail, Messages or AirDrop (3). Where `canShare` says no, a download and the one sentence (`patterns/the-share-sheet.md`). Receiving a `.ktb`: the same route as today on iOS; on Android an installed app could register a share target (Chromium only, Pass C's evidence), an addition for the main session to weigh.
- **Counts.** Send a project copy 2 → 3, now with a choice of destination. Receive: Save to Files (2 in Mail) → open the studio (1) → New (1) → the row (1) → Choose File (1) → the file (1): 7 taps and a browse, before and after.
- **Meets the desk.** The same words and the same file.
- **Dead ends.** Opening a `.ktb` from the Files app or Mail directly: none possible for a web app on iOS (firt.dev); said honestly in help, not hidden.

### J11. A tablet in each posture (`journeys/a-tablet-in-each-posture.md`)

The layout follows the window's width, live (`patterns/the-tablet-sidebar-and-split-layouts.md`):

| Posture | Window width | Layout |
|---|---|---|
| iPad or Android tablet, full screen, landscape | 840 and up | the desk exactly as it is; 44px targets, controls shown without hover, long-press menus on a coarse pointer |
| iPad or Android tablet, full screen, portrait | 600-839 or 840 and up, by model | the sidebar layout, or the desk |
| Two apps tiled side by side; Android split screen | under 600 or 600-839 | the phone, or the sidebar layout |
| Slide Over | under 600 | the phone |
| A Stage Manager or windowed-app window, resized | any, changing | the layout changes at 600 and 840 as the window is dragged; what was open stays open; nothing is lost (HIG Layout: "Keep functionality the same as size classes change") |
| A hardware keyboard | any | the desk's shortcuts where the browser passes them (which ones Safari keeps: not found); the phone's rows show no shortcuts; from 840 the desk's menu bar shows them |
| A trackpad or mouse | any | hover works where the browser reports it; how an iPad with a trackpad reports its pointer: not found |

- **Precedents.** iPad windows: "Resize a window: Drag the resize handle in the bottom-right corner of the window."; tiling, dividers and Slide Over (iPad User Guide, Change the layout of windows). Apple Split views: "Account for narrow, compact, and intermediate window widths." Apple Sidebars: "reducing the size of a Mail viewer window can automatically collapse its sidebar".
- **Studio today.** Under 600: the phone shell. 600 and up: the full desk, three docks and the menu bar, at every width (`useCompactShell.ts`, one query), with touch sizes on a coarse pointer (`mobile.css`, `library.css:929-945`).
- **Proposed.** A second breakpoint at 840 (M3 expanded); the sidebar layout between.
- **Meets the desk.** From 840 it is the desk.
- **Dead ends.** None; today's cost is a full desk squeezed into 600-839 (roadmap row 44).

### J12. What the phone wall becomes (`journeys/the-phone-wall.md`)

- **Precedents.** A tool that cannot yet do its job on a phone says so plainly, and a tool that can does it: ADR 0110 AC-8.2 cites Figma's view-only mobile and Descript's absent mobile editor. The HIG: "Don't change your app's functionality based on the space it occupies."
- **Studio today.** Deployed, `VITE_SMALL_SCREEN_GATE=1`: one line, "Katib Studio needs a bigger screen.", with an Arabic switch (`SmallScreenGate.tsx:89`). Under it an invitation's link is used up (J9).
- **Proposed.** The wall stays while the phone shape is not built: it is the honest signal of ADR 0008 and AC-8.2. It goes when the shape lands, all of it, not screen by screen: a phone that can open the library but not write would be the half-dropped feature the owner forbids. Until then, the wall must not use up an invitation: the one-time sign-in the email carries should wait for a screen that can use it, or the wall should say the project is shared and opens on a larger screen. Which of the two is the owner's (§9).
- **Meets the desk.** Nothing of the desk changes.
- **Dead ends.** The wall itself; the used-up invitation.

## 4. Every place the built shell rescales the desk

Each is a desk surface drawn smaller or shown alone, where phone apps do the job another way. File and line are in the audit (`mobile-a-shape-audit-2026-09-25.md`).

1. **One Menu button for the whole menu bar**, in a bar of its own (56px), on every screen, the library included. Phone apps give each screen its own More.
2. **The Menu sheet is the menu bar laid flat**: six desk headings, 118 rows, 108 greyed in the library, 25 desk shortcuts, submenus as indented groups (HIG: "Prefer using a submenu to indenting menu items"), a grabber that does not drag.
3. **The bottom bar names desk panels** ("Write", "Navigator", "Inspector", "Shelf"). A phone's bar names places, and the studio has none that need one.
4. **The Navigator is the desk dock at full width**: its "NAVIGATOR" header, "Hide navigator" chevron, "PROJECT" section toggle, a 406px scroller inside the screen, and 32px rows. A phone's list is the screen itself, edge to edge, with 44pt rows, and pushes what it opens.
5. **The Inspector and the Shelf are the desk docks at full width**, with their headers and chevrons, replacing the page. A phone raises a sheet and keeps the page.
6. **The project bar is the desk's**: "← Library", the name (renamed by double-click only) and "Hand off", under the Menu bar. A phone's top bar holds Back, a title that opens the document menu, and two or three glyph buttons.
7. **The desk's formatting toolbar sits at the top of the page** (37px). A phone's sits above the keyboard (Pass B).
8. **The library keeps the desk's header**: the brand block and three word buttons with file extensions, stacked. A phone's library starts with its list and has one create button.
9. **Every window is the desk card**, 24px from the edges, with its rail squeezed beside its page. A phone shows a full-height sheet, the rail as its first list.
10. **The status bar is simply hidden.** A phone shows one counter and a sheet of the rest.
11. **Hover-era controls drawn on touch**: the section tool row (+ ×) beside a heading (Pass B's), the card actions revealed by `(pointer: coarse)` rather than a long press.
12. **Files leave by download**, as on the desk. A phone offers the share sheet.

## 5. Every dead end

| # | Where | What happens | Journey |
|---|---|---|---|
| 1 | the deployed site on a phone | the wall; nothing can be done | J1, J12 |
| 2 | an invitation opened on a phone (deployed) | the link signs in, the wall shows, the link is used up; no project | J9, J12 |
| 3 | a home-screen app's library | empty when the work was made in Safari, with nothing saying where it is | J1 |
| 4 | the save state, reading time, length and runtime target | hidden on a phone; no path | J7 |
| 5 | sharing and the people in a shared project, inside a project | no Share control, no faces, no role, no account on a phone; Share only through Menu ▸ File | J9 |
| 6 | the tree's lower rows (Deliverables to Keywords) | reachable only by scrolling a half-height box inside the screen | J4 |
| 7 | the hand-off | the bottom bar keeps "Write" selected; the screen does not say where the writer is | J4 |
| 8 | renaming a project from inside it | double-click only; no touch path | J2, J6 |
| 9 | a `.ktb` received in Mail or found in Files | cannot be opened into the studio directly; a web app registers no file type on iOS | J10 |
| 10 | "Add a Project Copy (.ktb)…" on an iPhone | the phone's menu offers the photo library and the camera, which cannot hold a project | J3 |
| 11 | a dimmed row's reason | a hover tooltip, unreachable by touch | J6 |

## 6. Conflicts with ADR 0110 and its acceptance criteria

The criteria carry the banner "do not build to this yet" (ADR 0221 §4); this pass replaces them where it disagrees, with the evidence.

| Criterion | It says | This pass finds | Evidence |
|---|---|---|---|
| AC-2.2 | a persistent bottom bar over the five areas; they "fit inside the 3–5 ceiling Apple and Material independently converge on", so "no More/overflow tab is needed" | **wrong for the studio.** No bottom bar; the stack. The five areas are panels of one project, which both platforms keep out of a bar. Apple's "three and five" is gone from the page. The precedent it names, Notion's bar, holds app places (Home, Search, Inbox, New page), not a page's panels | HIG Tab bars (change log June 8, 2026): "Use a tab bar to support navigation, not to provide actions."; M3 Navigation bar: "shouldn't be used for accessing single tasks"; M3 Toolbars: navigation bar and toolbar "should not be shown at the same time"; Notion Help |
| 10.1 | bottom nav over swipe-between-panes | both options leave out the stack, which is what Notes, Pages, Drive, Docs and Notion do | M3 Lists: "Selecting a list item should open a page with the details" |
| AC-8.1 | "native" means "a different navigation affordance (bottom nav)" | agrees that the shape must change; the change is the stack, not a bar | as above |
| AC-2.1 | the writer lands on the manuscript | agrees: opening a project shows its document, with Back to the project | M3 List-detail |
| AC-2.3, AC-2.4 | Inspector and Shelf as nonmodal sheets with the sheet contract | agrees; the build did not follow it (full-screen docks, a grabber that does nothing) | HIG Sheets; M3 Bottom sheets |
| AC-3.2 | "ONE More/overflow entry point" for everything else | **changed.** One More per screen, holding that screen's commands | HIG Pull-down buttons: "Avoid putting all of a view's actions in one pull-down button."; HIG Layout; Pages' More ▸ Document Options, View Options |
| AC-3.3, 10.2 | inside the overflow, commands grouped by the desk's menus (File, Edit, …) | **changed.** Grouped by the screen and the task, as Pages groups them ("Document Options", "View Options"); the registry stays one source, and the phone reads each command's scope (`NEEDS_PROJECT`, `needs: 'edit'` in `commands.ts`) rather than its `menu` | Pages for iPhone; Docs for Android's More; the walk's 108 greyed rows |
| AC-3.4 | the palette supplementary, with a visible entry | agrees: a row of the library's and the document's More | — |
| AC-5.1 | 44×44 CSS px on a coarse pointer | agrees as the floor; rows at 48px meet Material too | HIG Accessibility; M3 Toolbars |
| AC-5.3 | long press for contextual acts; swipe on a sheet or row; no pull-to-refresh | agrees | HIG Context menus; M3 Lists |
| AC-2.6 | lenses switch inside the page, perhaps by horizontal swipe | not this pass's (Pass C); a horizontal swipe must not meet a row's swipe or the browser's edge | M3 Navigation bar: "Don't swipe between destinations" |
| AC-7.1 | bottom-nav order, back and swipe mirror in an RTL interface | stands, for when D11 is decided; there is no bottom nav to mirror | HIG Right to left |

## 7. What an Arabic interface would mirror (D11 undecided; the chrome stays English)

Content already runs right to left where it is Arabic: titles in the library's rows and the tree, the page. The chrome keeps its left-to-right order until the owner decides D11. If the interface were Arabic, the HIG's rules would move these, and nothing else:

- Back to the top right, pointing right, and pushes arriving from the left ("a back button must point to the right so the flow of screens matches the reading order of the RTL language").
- The top bar's order reversed: the title's menu and Back at the right, Share, Inspector and More at the left.
- The create button to the bottom left; a row's swipe reversed, its act revealed at the left.
- A row's disclosure chevron and ⋮ to the left; the sheet's grabber and the readout stay centred.
- Not flipped: the Share glyph, the checkmark and clocks ("Don't flip logos or universal signs and marks"; "clocks work the same everywhere").
- To check on a real Arabic run, not trust to the browser (AC-7.3).

## 8. Where this pass meets Pass B and Pass C

- **Pass B.** The bar above the keyboard and the formatting it holds; the text's own selection menu, which takes Edit's clipboard rows and the Insert and Markers menus; the find bar; the section heading's controls (ADR 0242). This pass leaves the bottom of the document screen to Pass B while the keyboard is up, and puts nothing of its own there.
- **Pass C.** The Inspector's, Shelf's, Deliverables' and lenses' contents; the hand-off and its files (`reference/patterns/previewing-and-exporting-on-a-phone.md`); choosing a file (`choosing-a-file-on-a-phone.md`); the Cuts tray (`the-cuts-tray-on-a-phone.md`); version history (`version-history-on-a-phone.md`). This pass gives each of them its place on the stack or its sheet.

## 9. For the main session, and what the owner must decide

**The owner decides:**

1. **ADR 0110's bottom bar or the stack.** The evidence in §6 says the bar over the five containers is wrong and the stack is what phone apps do. The owner's call between ADR 0110 and ADR 0150 (NOW §, ADR 0221 §4) is open; this is the shape the phone would take if 0110's road is taken.
2. **Saving on a phone.** ADR 0011 keeps saving explicit in a writer's own project. No phone app read does, and the HIG says "avoid making people take an explicit action to save". This pass puts a "Save" button in the document's top bar while there are unsaved changes, under the rule as it stands; the owner may rather rule that a phone saves as it changes, as a shared project already does (ADR 0236).
3. **The wall until then.** Keep it until the whole phone shape lands (this pass's advice), and choose how it treats an invitation: keep the link's sign-in for a screen that can use it, or say the project is shared and opens on a larger screen.
4. **The home-screen line.** Whether an empty home-screen library says that work made in the browser stays there, and in what words.

**Open for the main session:**

5. A second width breakpoint (840) for the tablet's middle layout (roadmap row 44).
6. Rows at 48px rather than the 44px token, to meet Material as well as Apple.
7. The empty state's "above" (`LibraryPage.tsx:687`), which the moved button makes wrong.
8. The manifest's paper colours against the Ink page (`webManifest.ts:38-39`).
9. The `.ktb` chooser's photo and camera rows: which `accept` value, if any, removes them and still lets a `.ktb` through, checked on an iPhone.
10. A touch form for a dimmed row's reason.
11. The commands that have no meaning on a phone (dock layouts, editor width, Show navigator, Close): left to the desk and tablet, recorded in the unit's ADR so the cut is on purpose (ADR 0008).
12. Two things to check on devices: "Continue with Google" inside an iOS home-screen app, and how an iPad with a trackpad reports its pointer.

## 10. Not found

- Apple's iPad Pages guide pages for these jobs (not fetched; the iPhone guide is cited).
- Scrivener for iOS's own manual: no address answered (`literatureandlatte.com/docs/…`, `scrivener.s3.amazonaws.com/…` refused).
- Ulysses, iA Writer, Final Draft Mobile, Bear, Craft, Drafts on a phone: not fetched (the session's search budget was spent); Pass C's evidence covers Ulysses for files and export.
- Which shortcuts Safari on iPad keeps for itself; how a trackpad-equipped iPad reports `pointer`; whether "Continue with Google" returns to an iOS home-screen web app.
- Material's Menus page returned only its navigation (1,490 bytes); the corpus's quote stands.
- Where a 600-839 iPad window falls in Apple's size classes: the HIG's table is an image.
- How long Safari keeps a tap's user activation for `navigator.share`.


---

## The pass's report to the main session, verbatim (2026-09-26)

Opus 5.5

Pass A is finished. The shell we built is the desk's panels shown one at a time, each with its desk header, row height and words. The phone apps I read (Pages, Notes, Docs, Drive, Notion, Obsidian, Scrivener) move through levels instead: library, then a project, then a document. Each level is one full screen, with Back and the system back gesture. Both Apple and Google rule out a bottom bar that switches between panels of one open document. So ADR 0110's bottom bar over the five containers is wrong for the studio.

## The proposed phone shape

- **Three screens:**
  - **Library:** search at the top of the list; one New project button at the bottom corner, which also holds the two imports.
  - **Project:** the tree as the screen's own list, with 48px rows. Tapping the project's name opens its menu: Rename, Share, Download a copy, Hand off, Move to trash.
  - **Document:** the page, with Undo, Save while unsaved, an Inspector button and a More menu.
- **Panels:** the Inspector and the Shelf rise as sheets over the page. This is what ADR 0110 §2 already decided; the build didn't follow it.
- **Menus:** each screen gets its own More menu holding only its own commands. All 103 command entries are placed.
- **Tablet, by window width:**
  - under 600: the phone;
  - 600 to 839: the project's list as a sidebar beside the page, panels as sheets;
  - 840 and up: the desk exactly as it is today.

## Steps per journey, before → after

| Journey | Before | After |
|---|---|---|
| First project | 1 tap, or no path on the live site (the wall) | 2 taps |
| Add to Home Screen | 5 taps + 1 scroll (iPhone), 3 (Android) | same (the phone owns this) |
| Open a project | 1 scroll + 1 tap | 1 tap |
| Rename a project | 3 | 3 |
| Remove a project | 3 | 2, or 1 full swipe |
| Restore from Trash | 2 | 2 |
| Open a project copy (.ktb) | 3 + browsing | 4 + browsing |
| Import older writing | 1 tap to the import window | 2 taps to the import window |
| Another document | 2 + a scroll inside a half-height box | 2 |
| Go to a section | 3 | 2 |
| Back to the library | 1 | 2 (Notes also takes 2) |
| Inspector | 1, and the page disappears | 1, page stays in view |
| A menu command | 2 + scrolling a 118-row list | 1 to 3 |
| Save state, length, reading time | no path | 0 to see, 1 for all |
| Save | 2 + scroll | 1 |
| Preferences, Help | 2 + scroll | 3 |
| Share | 2 + scroll | 1 |
| Invitation on the live site | no project | 3 steps, same as desk |
| Send a project copy | 2 (a download) | 3 (the phone's share sheet) |
| Receive a project copy | 6 | 7 |

## Where the shell scales the desk down

1. One Menu button in its own 56px bar, on every screen.
2. The Menu sheet: 118 rows, 108 greyed in the library, 25 desk shortcuts, submenus as indented groups, a grab handle that does nothing.
3. The bottom bar uses desk panel names and has no Deliverables.
4. The Navigator keeps its desk header, scrolls inside a 406px box, and has 32px rows.
5. The Inspector and the Shelf replace the page at full screen.
6. The desk's project bar: "← Library", a name you can only rename by double-click, and "Hand off".
7. The formatting toolbar sits at the top of the page.
8. The library keeps a 400px brand block and three stacked buttons.
9. Every window (Preferences, Help, Sign in, Share and others) is a desk card with its side rail squeezed into about 327px.
10. The status bar is simply hidden.
11. Hover-style controls are drawn on a touch screen.
12. Every file leaves by download; nothing opens the phone's share sheet.

## Dead ends

- The live site shows only the wall.
- An invitation opened on a phone uses up its link behind the wall, and no project opens.
- A home-screen copy of the studio opens an empty library: iOS keeps its storage apart from Safari's, and nothing says where the work is.
- Save state, length, reading time and runtime target can't be seen on a phone.
- Inside a project there is no Share button, no people, no role and no account.
- The lower tree rows (Deliverables to Keywords) are reachable only by scrolling a half-height box.
- On the hand-off, the bottom bar still shows "Write".
- A project can't be renamed from inside it by touch.
- A .ktb file in Mail or Files can't be opened straight into the studio. A web app on iOS can't register file types, so this can't be fixed.
- "Add a Project Copy" on an iPhone offers the photo library and the camera. WebKit's own source shows why: it knows no type for ".ktb".
- A greyed row's reason is a hover tooltip, which touch can't reach.

## Conflicts with ADR 0110 and its acceptance criteria

- **AC-2.2 (bottom bar), fork 10.1 and AC-8.1:** wrong. Apple's tab-bar page no longer says "three to five tabs on iPhone". Notion's bar, which the criteria cite, holds app-level places (Home, Search, Inbox, New page), not a page's panels.
- **AC-3.2 (one overflow menu), AC-3.3 and fork 10.2 (grouped by desk menu):** changed to one More per screen, grouped by task, as Pages groups them.
- **Agreed:** AC-2.1, 2.3, 2.4, 3.4, 5.1, 5.3.

## What the owner must decide

1. Whether ADR 0110's bar gives way to the stack.
2. **Saving on a phone.** ADR 0011 keeps saving explicit, but no phone app I read does, and Apple's guidance says not to make people save by hand. I placed a Save button that shows while there are unsaved changes, under the rule as it stands.
3. **The wall.** I advise keeping it until the whole phone shape lands. Separately: either stop it using up an invitation, or have it say the project is shared and opens on a larger screen.
4. Whether an empty home-screen library says, once, where work made in the browser is, and in what words.

## Open for you

- A second width breakpoint at 840 (roadmap row 44).
- 48px rows rather than the 44px token.
- The empty-library line ends "above", which is wrong once New moves to the bottom.
- The manifest's paper colours flash before the Ink page on launch.
- A file-type setting that removes the photo and camera rows but still accepts .ktb, to check on an iPhone.
- A touch form for greyed rows' reasons.
- Record in an ADR the desk-only commands with no meaning on a phone: dock layouts, editor width, Show navigator, Close.
- Two things only a real device can answer: does "Continue with Google" return to a home-screen app on iOS, and what does an iPad with a trackpad report as its pointer.
- The recovery banner takes 129px on a phone; placing it is for you with Pass B.

Where Pass A meets the others: Pass B owns the bar above the keyboard, the selection menu, the find bar and section controls (ADR 0242). Pass C owns what's inside the Inspector, Shelf, lenses and Deliverables, plus the hand-off files, the file chooser, the Cuts tray and version history; I cite their records by filename.

Before reporting I caught and fixed two wrong source credits: one Google quote was Drive's, not Docs', and where Docs and Pages put find-in-document on a phone was not found. No search budget was left, so I read nothing for Ulysses, iA Writer, Final Draft, Bear, Craft or Drafts, and Scrivener's iOS manual didn't load.

Files are in `/private/tmp/claude-501/-Users-monzirbashir-Downloads-deewan-local/0857b7be-7b95-499a-b331-0e27622cc31d/scratchpad/mobile/a-shape/`:
- mobile-a-shape-journey-2026-09-25.md
- mobile-a-shape-audit-2026-09-25.md
- progress.md
- `patterns/` (14 records): the-navigation-stack, the-tab-bar, a-sheet-and-its-heights, the-overflow-menu, a-document-menu-in-the-title, a-long-press-menu-on-a-row, swipe-actions-on-a-row, search-on-a-phone, the-tablet-sidebar-and-split-layouts, the-share-sheet, a-phones-first-run, a-create-button-and-its-menu, a-status-readout, a-window-on-a-phone
- `journeys/` (12 records): first-open-and-the-home-screen, the-library-on-a-phone, a-new-project-on-a-phone, moving-around-a-project-on-a-phone, properties-on-a-phone, every-command-on-a-phone, status-settings-and-help-on-a-phone, searching-your-writing-on-a-phone, signing-in-and-sharing-on-a-phone, files-in-and-out-on-a-phone, a-tablet-in-each-posture, the-phone-wall
- `sources/`: the source text I captured, one file per page, each headed with its address

_Main session, 2026-09-26: kept verbatim with the pass. Filed with passes B and C and the first-hand walk in one records commit; the mobile ADR takes the plan in after the owner sees it._
