# The tablet's way between screens, grounded (2026-10-16)

Evidence, never authority (ADR 0221 level 6). A grounding pass for ADR 0247 point 8 and the tablet design
(`reference/tablet-design-2026-10-09/tablet-design.md`). No app code changed.

*Provenance: written 2026-10-16 by a Sonnet 5.5 agent. Apple's pages read from their own data files
(`developer.apple.com/tutorials/data/design/human-interface-guidelines/<page>.json`) and from Apple Support
(`support.apple.com/guide/...`), the vendors' own help pages and release notes, and three earlier research notes
of 2026-10-09 (R1 `research/ipad-platform-rules-and-window-widths.md`, R2 `research/ipad-document-apps-real-screens.md`,
R3 `research/ipad-studio-apps-real-screens.md`). The walk is the studio's own build (`vite preview`, port 4377),
driven by Playwright in `tablet-webkit` (iPad Mini) and `tablet-chromium` (Galaxy Tab S4); the walk's code is
beside this file (`tablet-navigation-grounding-2026-10-16/tablet-walk.spec.ts.txt`), its pictures in `.../shots/`.*

## What this settles, in plain words

**The owner's words from a real iPad, 2026-10-16:** "there's no bottom bar is that normal? because it's very hard to
access the other screens this way".

1. **Is no bottom bar normal on an iPad? Yes.** Apple's guidance puts an iPad's tab bar at the top, and Apple's own apps
   moved theirs from the bottom to the top in iPadOS 18. Of thirteen iPad apps read, none reaches a document's screens
   through a bottom bar. The one bottom bar among them (Logic Pro) holds buttons for panels, not for places. Where a
   document has screens of its own, the apps use a sidebar (Part 2).
2. **The owner's second sentence is a fair finding all the same.** On the studio's tablet, the way to a project's
   twenty-odd screens is one sidebar, opened by one icon with no word beside it. In the walk (12 window sizes) the
   sidebar was shown when the project opened at every size, so what the owner met is not "no way". The walk found
   three things that make the way hard (Part 4): the Inspector pushes the sidebar out between 707 and 938 points
   wide, so a screen costs 2 taps and the Inspector is lost (744 to 834 upright), and once the writer has opened the
   Inspector, turning the iPad upright leaves no sidebar at all; Names and terms and Keywords sit under the fold
   in 11 of 12 windows and Materials in 9, so they need a scroll; and a window under 600 wide or 480 tall is the
   phone's stack, with no sidebar at all (2 taps to any screen, but nothing on screen says so).
3. **What the evidence favours (Part 5):** when room is short, let the sidebar float over the page for the moment the
   writer picks a screen, and keep the Inspector where it is. It is the Apple pattern for this exact squeeze (sidebars
   "can float above content"; Notes and Files do it upright, second-hand) and it removes the Inspector's loss. A bottom bar has no
   iPad precedent for this job.
4. **What the walk cannot tell:** which iPad, which window and which posture the owner held. Part 6 lists what
   only the device can settle.

## Part 1. What Apple's guidelines say, word for word

Read on 2026-10-16 from the pages' own data files, which Apple serves beside each page
(`https://developer.apple.com/tutorials/data/design/human-interface-guidelines/<page>.json`,
fetched with `curl` and the text taken out by script, so each sentence below is Apple's and not a
summary). The change-log date is the page's latest entry in that file.

### 1.1 Sidebars

Page: https://developer.apple.com/design/human-interface-guidelines/sidebars (change log: June 8, 2026).

- "A sidebar requires a large amount of vertical and horizontal space. When space is limited or you want to devote more of the screen to other information or functionality, a more compact control such as a tab bar may provide a better navigation experience. For many apps, you don't need to choose between a tab bar or sidebar for navigation; instead, you can adopt a style of tab bar that provides both."
- "In iOS, iPadOS, and macOS, as with other controls such as toolbars and tab bars, sidebars can float above content in the [Liquid Glass] layer."
- "Consider letting people hide the sidebar. People sometimes want to hide the sidebar to create more room for content details or to reduce distraction. When possible, let people hide and show the sidebar using the platform-specific interactions they already know. For example, in iPadOS, people expect to use the built-in edge swipe gesture; in macOS, you can include a show/hide button or add Show Sidebar and Hide Sidebar commands to your app's View menu. In visionOS, a window typically expands to accommodate a sidebar, so people rarely need to hide it. Avoid hiding the sidebar by default to ensure that it remains discoverable."
- "In general, show no more than two levels of hierarchy in a sidebar. When a data hierarchy is deeper than two levels, consider using a split view interface that includes a content list between the sidebar items and detail view."
- "Group hierarchy with disclosure controls if your app has a lot of content."
- iOS, iPadOS: "When you use the [sidebarAdaptable] style of tab view to present a sidebar, you choose whether to display a sidebar or a tab bar when your app opens. Both variations include a button that people can use to switch between them. This style also adapts its appearance depending on the platform, and responds automatically to rotation and window resizing, providing a version of the control that's appropriate to the width of the view."
- "To display a sidebar only, use [a navigation split view] to present a sidebar in the primary pane of a split view."
- "Consider using a tab bar first. A tab bar provides more space to feature content, and offers enough flexibility to navigate between many apps' main areas. If you need to expose more areas than fit in a tab bar, the tab bar's convertible sidebar-style appearance can provide access to content that people use less frequently."
- macOS block, Mail's own example: "Consider automatically hiding and revealing a sidebar when its container window resizes. For example, reducing the size of a Mail viewer window can automatically collapse its sidebar, making more room for message content."

### 1.2 Tab bars

Page: https://developer.apple.com/design/human-interface-guidelines/tab-bars (change log: June 8, 2026).

- "Tab bars help people understand the different types of information or functionality that an app provides. They also let people quickly switch between sections of the view while preserving the current navigation state within each section."
- "Use a tab bar to support navigation, not to provide actions."
- "Make sure the tab bar is visible when people navigate to different sections of your app. If you hide the tab bar, people can forget which area of the app they're in."
- "Where available, consider a sidebar or a tab bar that adapts to a sidebar as an alternative for an app with a complex information structure."
- "Avoid overflow tabs. Depending on device size and orientation, the number of visible tabs can be smaller than the total number of tabs. If horizontal space limits the number of visible tabs, the trailing tab becomes a More tab in iOS and iPadOS, revealing the remaining items in a separate list."
- iOS (the phone): "A tab bar floats above content at the bottom of the screen."
- iPadOS: "The system displays a tab bar near the top of the screen. You can choose to have the tab bar appear as a fixed element, or with a button that converts it to a sidebar."
- iPadOS: "Prefer a tab bar for navigation. A tab bar provides access to the sections of your app that people use most. If your app is more complex, you can provide the option to convert the tab bar to a sidebar so people can access a wider set of navigation options."
- iPadOS: "If you let people select their own tabs, aim for a default list of five or fewer to preserve continuity between compact and regular view sizes."

### 1.3 Split views

Page: https://developer.apple.com/design/human-interface-guidelines/split-views (change log: June 9, 2025).

- "Typically, you use a split view to show multiple levels of your app's hierarchy at once and support navigation between them. In this scenario, selecting an item in the view's primary pane displays the item's contents in the secondary pane."
- "Rarely, you might also use a split view to provide groups of functionality that supplement the primary view — for example, Keynote in macOS uses split view panes to present the slide navigator, the presenter notes, and the inspector pane in areas that surround the main slide canvas."
- "To support navigation, persistently highlight the current selection in each pane that leads to the detail view. The selected appearance clarifies the relationship between the content in various panes and helps people stay oriented."
- iPadOS: "In iPadOS, a split view can include either two vertical panes, like Mail, or three vertical panes, like Keynote."
- iPadOS: "Account for narrow, compact, and intermediate window widths. Since iPad windows are fluidly resizable, it's important to consider the design of a split view layout at multiple widths. In particular, ensure that it's possible to navigate between the various panes in a logical way."
- macOS block: "Consider letting people hide a pane when it makes sense. If your app includes an editing area, for example, consider letting people hide other panes to reduce distractions or allow more room for editing — in Keynote, people can hide the navigator and presenter notes panes when they want to edit slide content." and "Provide multiple ways to reveal hidden panes. For example, you might provide a toolbar button or a menu command — including a keyboard shortcut — that people can use to restore a hidden pane."

### 1.4 Apple's engineers and press on the move from a bottom bar to a top bar (iPadOS 18)

- WWDC24 session 10147, "Elevate your tab and sidebar experience in iPadOS", https://developer.apple.com/videos/play/wwdc2024/10147/ (transcript): "In iPadOS 18, tab bars are refreshed with a new compact look that reduces the amount of unused vertical and horizontal space, bringing more content to the forefront. The bar now sits at the top of the app, where it is closer to other navigation controls, making it easier to reach. It also shares a space with the top bar, allowing more of the app's content to be visible." "Toolbar items from the navigation bar will automatically move to overflow if there is not enough room to show alongside the tab bar." "When the sidebar is hidden, it animates back into the tab bar, bringing focus back to the content represented by the tab." "Tab bars show top-level sections of your app, and sidebars can optionally surface more sections of the same app hierarchy." "Avoid adding too many tabs."
- MacRumors, Tim Hardwick, 2024-06-13, https://www.macrumors.com/2024/06/13/ipados-18-tab-bar-apps (second-hand, press): "Previously in these apps, tabs sat at the bottom of the interface. When in portrait orientation however, tab bars now sit at the top of these apps to be closer to other navigation controls, while a customizable sidebar appears in landscape mode." The apps named: Podcasts, Apple TV, Apple Music.
- Apple Support, "Customize the layout in Music on iPad", https://support.apple.com/guide/ipad/customize-music-ipad5fc2cef3/ipados (read 2026-10-16): "Tap Edit at the top of the sidebar. If you don't see the sidebar, tap the Show Sidebar button in the tab bar at the top." "You can also touch and hold the tab bar."
- WWDC25 session 208 and the HIG's layout page are quoted in `research/ipad-platform-rules-and-window-widths.md` §1.5 and §2 ("When the iPad is rotated to portrait, a sidebar can respond by morphing back into a tab bar."). Not repeated.

### 1.5 Where the HIG puts the sidebar's button

Page: https://developer.apple.com/design/human-interface-guidelines/toolbars (change log: December 16, 2025; quoted in R1 section 3):

- "Elements that let people return to the previous document and show or hide a sidebar appear at the far leading edge, followed by the view title."
- "Items on the trailing edge remain visible at all window sizes." Trailing items include "buttons that open nearby inspectors".
- "Consider temporarily hiding toolbars for a distraction-free experience ... offer ways to reliably restore hidden interface elements."

The studio's bar already matches this: back, the sidebar button and the title lead; the Inspector button trails.

### 1.6 What the HIG does not say

- No width at which a sidebar becomes a tab bar or an overlay, and no size in points for either (`research/ipad-platform-rules-and-window-widths.md`, "Not found"). The size-class art is an image.
- The sidebar and tab bar pages disagree on which comes first ("Consider using a tab bar first", "Prefer a tab bar for navigation") against the sidebar page's "Avoid hiding the sidebar by default". They are written for different cases: the tab bar for an app's few top-level places, the sidebar for a deep hierarchy.
- Nothing in these three pages mentions a bottom bar on iPad. The only bottom bar the HIG puts on iPad is none; its tab bar guidance for iPad is the top.

## Part 2. How thirteen iPad apps let a person reach every screen

One row per app. A cell that says "not stated" was looked for in the vendor's own pages and not
found; it is not a guess. Second-hand sources are marked. A source marked "held" is quoted in full
in one of the three research notes of 2026-10-09: R1 `research/ipad-platform-rules-and-window-widths.md`,
R2 `research/ipad-document-apps-real-screens.md`, R3 `research/ipad-studio-apps-real-screens.md`.

| App | Navigation container | Upright | Sideways | Opens and closes | Pushes or floats | When an inspector opens |
|---|---|---|---|---|---|---|
| **Pages** | A sidebar of page thumbnails, off until turned on | not stated | not stated | View Options, then Page Thumbnails; "To hide page thumbnails, swipe left across the thumbnails." | not stated | The Format button opens the format controls; the guide does not say where they sit (R2 §1.2, §1.8) |
| **Keynote** | The slide navigator, on the left of the canvas in slide view | not stated | not stated | A button showing the slide number, top left; swipe right from the left edge; pinch closed on the slide. Hide: pinch open. View Options, then Always Show Navigator | not stated | not stated |
| **Notes** (iPadOS 26) | Folders, notes list and note as a three-column view, sidebar toggled | "turn iPad to portrait orientation" shows the note full screen | "Turn iPad to landscape orientation, then tap Toggle Sidebar" to see accounts, notes list and note at once | Toggle Sidebar; the notes list's own buttons | Portrait: the lists "appear over the top of the note" until dismissed (second-hand, Paperlike). Landscape: attached on the left (same source) | not stated |
| **Files** (iPadOS 26 and 27) | A sidebar of locations (Downloads, Recents, Shared, iCloud Drive) | not stated | not stated | "Tap the Sidebar button at the top of the screen"; "If you don't see the Sidebar button, tap the Hide Sidebar button." The sidebar's own More button edits it | Portrait: tap outside it to hide it (second-hand, iDownloadBlog and an Apple Community thread) | not stated |
| **Freeform** | A sidebar of board lists; a board is one screen deeper | not stated | not stated | "If you don't see the sidebar: Tap the Show Sidebar button. If you're in a board: Tap the Back button in the top-left corner." | not stated | not stated |
| **Ulysses** | Three panes: library, sheet list, editor | the app's own words: "three panes, two panes, editor-only" | A big iPad Pro shows several at once (2017 release note) | Swipe horizontally with one finger; ⌘1, ⌘2, ⌘3 with a keyboard | Beside the editor on a large screen; over it, not stated | Attachments and the dashboard are panes in the same row (R3 §1) |
| **Scrivener for iPad** | One sidebar slot that swaps between Binder, Inspector and Quick Reference | not stated | not stated | An icon closes the binder (forum, a user); tap the document title to reveal it in the binder | Beside the editor; "Expanded" makes it "nearly half of the screen" | The same slot changes to the Inspector, so the Binder gives way (L&L blog, 2016; R3 §2.1) |
| **Google Docs** | No sidebar on iPad in any page found; the outline opens as a bottom panel | not stated | not stated | "Tap More ... Tap Document outline. The outline will open on the bottom." | A panel at the foot of the page | not stated |
| **Microsoft Word** | A ribbon of tabs; no sidebar found for iPad | not stated | not stated | "On your iPad you can show or hide the ribbon by tapping any tab (for example, tap Home)." | The ribbon opens under the tab | not stated |
| **Notion** | A sidebar | Closes by itself when the tablet is turned upright (2020 release note) | "Keep your sidebar open when you're working in landscape orientation." | A button at the top left (third-party); ⌘\ | not stated | not stated |
| **Craft** | One sidebar that holds the open tabs and the navigation | In a narrow split-screen window the menu is called Customize Home, as on the iPhone | Customize Sidebar | not stated | not stated | The Table of Contents opens "a panel containing tasks, attachments, and page info" |
| **Final Cut Pro for iPad** | The Edit screen: a browser under the viewer, a timeline under that; no screen list | not stated | not stated | Toolbar buttons turn the media and content browsers on and off; "tap Inspect in the lower-left corner of the screen to show or hide the inspector"; drag handles resize | Panels resize by drag; they do not float | The inspector is on the left; the browser stays (page: Customize the Edit screen) |
| **Logic Pro for iPad** | A "view control bar" along the bottom, whose buttons show and hide working areas (Browser, inspector, Fader, Editors, Plug-ins, Mixer, Play Surfaces) | "You can use Logic Pro in both landscape and portrait orientation" | same | The buttons; "double-tapping the view control bar" closes all but the Tracks area and opens them again | Areas dock and resize | "if the Browser is open and you tap the Inspector button, the Browser closes, and the inspector opens in the space previously occupied by the Browser" |
| **Apple Music** (the iPadOS 18 pattern, for contrast) | A tab bar at the top that converts to a sidebar | Tab bar at the top | Sidebar (MacRumors) | "tap the Show Sidebar button in the tab bar at the top"; touch and hold the tab bar | The HIG: sidebars "can float above content" | not applicable |

Sources for the table, each read 2026-10-16 unless held:

- Pages: R2 §1.2 and §1.8.
- Keynote: Apple Support, "slide navigator", https://support.apple.com/guide/keynote-ipad/aside/tan6cf5538e9/ipados: "The slide navigator shows thumbnails of the slides that make up your presentation, and appears on the left side of the Keynote window in slide view." "Swipe right from the left edge of the screen." "Tap the button showing the slide number in the top-left corner of the slide." "To always see the slide navigator in Slide View, tap [View Options], then select Always Show Navigator." And "Change the working view in Keynote on iPad", https://support.apple.com/guide/keynote-ipad/tanf247343ec/ipados: "Show the slide navigator (if it's not visible): Tap the slide navigator button (shown below) in the top-left corner of the slide canvas, or pinch closed on the slide." "Hide the slide navigator: Pinch open on the current slide." Light table has its buttons at the bottom of the screen: "Quickly add, skip and unskip, duplicate, or delete slides: Select one or more slides, then tap a button at the bottom of the screen." These are actions on selected slides, not places.
- Notes: Apple Support, "Change the Notes view on iPad", https://support.apple.com/guide/ipad/change-the-notes-view-ipade2318ee3/26/ipados/26 (iPadOS 26): "View a note in full-screen: While viewing a note in landscape orientation, tap [Enter Full Screen] or turn iPad to portrait orientation." "See your accounts, notes list, and selected note all at once: Turn iPad to landscape orientation, then tap [Toggle Sidebar]." The iPadOS 27 page (https://support.apple.com/guide/ipad/change-the-notes-view-ipade2318ee3/ipados) drops the orientation words: "See your accounts, notes list, and selected note all at once: Tap [Toggle Sidebar]. You may need to tap [Close Full Screen] first." And "Organize your notes in folders on iPad", https://support.apple.com/guide/ipad/organize-in-folders-ipadc44c8c4a/ipados: "In the folders list (if necessary, tap [Toggle Sidebar] to show the folders list)". Second-hand, Paperlike, "Apple Notes review", https://paperlike.com/blogs/paperlikers-insights/apple-notes-review (held, R2 §2.1).
- Files: Apple Support, "Files basics", https://support.apple.com/guide/ipad/files-basics-ipad4aaf0d7f/ipados: "Tap [the Sidebar button] at the top of the screen, then tap Recents at the top of the sidebar." "Note: If you don't see [the Sidebar button], tap [the Hide Sidebar button]." The page's version selector offers iPadOS 27, 26 and 18; the text read is the page's default. "Modify files and folders in Files on iPad", https://support.apple.com/guide/ipad/modify-files-and-folders-ipad49b77901/27/ipados/27 (the More button at the top of the sidebar, Edit Sidebar, from a search result's quotation; not re-read).
- Freeform: Apple Support, "Create a Freeform board on iPad", https://support.apple.com/guide/ipad/create-a-freeform-board-ipade453ddaa/ipados.
- Ulysses: Ulysses Help, "First Steps - Library & Editor", https://help.ulysses.app/en_US/getting-started/first-steps-library-editor: "You can also switch views by swiping horizontally with one finger." and R3 §1.1 for the 2015 blog and the 2017 release.
- Scrivener: R3 §2.1 (L&L blog 2016, forum).
- Google Docs: Docs Editors Help, https://support.google.com/docs/answer/6367684?hl=en&co=GENIE.Platform%3DiOS (held, R2 §3.2); Google's own 2016 announcement of the outline on iOS puts it at the bottom of the page (a search result's summary of https://workspaceupdates.googleblog.com/2016/06/document-outline-now-available-in.html; not re-read).
- Word: Microsoft, "Show or hide the ribbon in Word for mobile devices", https://support.microsoft.com/en-us/office/show-or-hide-the-ribbon-in-word-for-mobile-devices-b8a5b4c3-a187-45b7-a945-718e0524bfe1: "On your iPad you can show or hide the ribbon by tapping any tab (for example, tap Home)." Headings navigation on iOS is "Document Headings" in a menu, from a search summary of an Office Insider post (https://insider.office.com/blog/document-headings-in-word-for-ios, not re-read).
- Notion: Notion release note, 2020-04-07, "Better iPad app", https://www.notion.com/release-notes (held, R3 §10): "Keep your sidebar open when you're working in landscape orientation. It'll close automatically when you rotate your tablet to portrait orientation." Today's page "Navigate with the sidebar", https://www.notion.com/help/navigate-with-the-sidebar, has no tablet text (read 2026-10-16).
- Craft: Craft Help, "Navigation", https://support.craft.do/en/introduction/navigation (read 2026-10-16; held, R3 §11).
- Final Cut Pro for iPad: Apple Support, "Customize the Edit screen in Final Cut Pro for iPad", https://support.apple.com/guide/final-cut-pro-ipad/customize-the-edit-screen-dev8b472bcb8/ipados: "You can hide the browser to make more room for the viewer." "When both browser buttons are deselected, the browser is hidden." "tap Inspect in the lower-left corner of the screen to show or hide the inspector."
- Logic Pro for iPad: Apple Support, "Control bar and view control bar", https://support.apple.com/guide/logicpro-ipad/control-bar-and-view-control-bar-devc8a6b875d/ipados: "The control bar runs across the top of the Logic Pro interface." "The view control bar runs across the bottom of the Logic Pro interface. It contains buttons to show and hide different working areas of Logic Pro, including the Browser, inspector, Fader, editors, Plug-ins area, Mixer, and Play Surfaces." And "Working areas in Logic Pro for iPad", https://support.apple.com/guide/logicpro-ipad/working-areas-lpip878dfe7e/ipados: "Certain combinations of working areas are not supported. For example, if the Browser is open and you tap the Inspector button, the Browser closes, and the inspector opens in the space previously occupied by the Browser." "You can use Logic Pro in both landscape and portrait orientation on your iPad."
- Apple Music: Part 1.4.

### 2.1 What the table shows

1. **No app in the table puts the way between a document's screens in a bottom bar.** One has a bottom bar of controls:
   Logic Pro for iPad's view control bar, whose buttons show and hide panels, not places. Keynote's light view has
   buttons at the bottom of the screen, but they act on selected slides. Apple's own media apps moved their tab bar from
   the bottom to the top in iPadOS 18, so on an iPad the tab bar is a top bar (Part 1.4).
2. **The navigator is a button at the top, on the leading side, wherever the page says where.** Keynote (top left of the
   canvas), Files ("at the top of the screen"), Freeform ("Show Sidebar"), Notes ("Toggle Sidebar"), Music (the tab bar's
   Show Sidebar button) and Notion (third-party, top left). Pages puts its page thumbnails behind View Options. The edge
   swipe is a second way in on Keynote, and the HIG names it for iPadOS. The studio has the button and the keyboard
   shortcut (Option Command B, `commands.ts`, `view.toggleSections`); it has no swipe, and the reason is held (in a
   Safari tab the leading-edge swipe belongs to the browser).
3. **Four apps change what they show with the posture or the width.** Notes shows three columns in landscape and one
   screen upright; Notion closes the sidebar on turning upright; Music turns its sidebar into a top tab bar upright;
   Craft renames a menu in a narrow window. Files and Keynote do not say. None of the pages quotes a width in points.
4. **Two apps have the studio's give-way.** Scrivener's one sidebar slot swaps Binder and Inspector; Logic closes the
   Browser when the Inspector opens. In both, the writer's own tap on the Inspector button is what swaps, and the way
   back to the other panel is that panel's own button, one tap. What neither source says is whether the panel that gave
   way comes back when the other closes, and neither describes a window where the swap hides the only way to the
   rest of the project: Scrivener's binder is the document list and Logic's Browser is a library, and both apps
   have other routes to the document in view.
5. **A sidebar that floats over the page is the platform's own.** The HIG says sidebars "can float above content".
   Notes and Files do it upright (second-hand). No first-party page in the table says which of the thirteen push the
   page and which float; the pages are written for what to tap.
6. **Where a document has screens of its own, the app puts them in the sidebar** (Freeform's boards, Keynote's slides,
   Pages' pages, Ulysses' groups and sheets, Craft's sidebar of tabs and navigation), **not in a tab row.** The tab bar of
   Apple's media apps holds an app's top-level places. A project's Brief, Materials and Deliverables are inside one
   project, so they sit with the sidebar family.

## Part 3. The walk of our tablet

### 3.1 What was walked, and what was not

- **The build:** this worktree at `2f64d256` plus no code change, built and served by `vite preview` on port 4377.
  Playwright, `E2E_BASE_URL=http://localhost:4377`, touch taps only (`.tap()`), no hardware keyboard, no pointer.
- **The windows (12):** 744×1133, 768×1024, 820×1180, 834×1194 (upright), 1024×768, 1133×744, 1180×820, 1194×834,
  1366×1024 (sideways), 1024×1366 (the 12.9-inch upright), and the two sizes ADR 0247's T1 walks for a 13-inch in Split
  View: 678×1024 (half) and 981×1024 (two thirds). The nine widths asked for are all in; 1024 is walked both ways.
- **Full walk:** WebKit (iPad Mini profile), English: every window, all twelve targets, from two start states
  (the page, and the Inspector open).
- **Light walk:** WebKit Arabic, Chromium English and Chromium Arabic: every window, five targets (Brief, Keywords,
  Hand off, Comments, Library) from the same two start states, plus the start and Inspector-open snapshots. Not walked
  in Arabic or Chromium: Materials, Names and terms, Packaging, Deliverables, a deliverable, Versions, Version history.
  Between the four runs of the five light targets and the snapshots there were **0 differences** in tap counts,
  sidebar shown or hidden, Inspector docked or sheet, and page width.
- **How taps are counted:** each press of a control is 1. `+1s` is one scroll of the sidebar's own list to bring the row
  into view (not counted as a tap; it is a swipe on the list). `*` is a tap spent closing the Inspector sheet because it
  covered the row. `sheet` is a panel that opened as a sheet over the page (see the note under Table B).
- **The start of each run:** a fresh project, saved once, reloaded to the project; the writer's panel choices cleared
  between runs. Returning writers are covered in 3.4.
- **The tree:** 24 rows at the start (Brief; Documents with Script, its four Sections, Shorts to cut, Packaging,
  Deliverables expanded with its eight deliverables, Cuts, Versions; then Materials, Names and terms, Keywords). Rows are 48
  points high; the sidebar is 232 wide.
- **Pictures:** `tablet-navigation-grounding-2026-10-16/shots/en-<width>x<height>-start.png` and `-inspector.png`, all 24 of
  WebKit English; Arabic for 744, 834, 1024×768 and 1366. Chromium took no pictures.

### 3.2 Table A. At the start, and what opening the Inspector does to the sidebar (WebKit, English)

| Window | Sidebar at start | Inspector at start | Page width, Inspector closed | With the Inspector open: sidebar | The Inspector is | Page width, Inspector open |
|---|---|---|---|---|---|---|
| 678×1024 upright (half of a 13-inch) | shown | closed | 446 | shown | a sheet over the page | 446 |
| 744×1133 upright (iPad mini) | shown | closed | 512 | **hidden** | a docked column | 422 |
| 768×1024 upright | shown | closed | 536 | **hidden** | a docked column | 446 |
| 820×1180 upright | shown | closed | 588 | **hidden** | a docked column | 498 |
| 834×1194 upright (11-inch) | shown | closed | 602 | **hidden** | a docked column | 512 |
| 981×1024 (two thirds of a 13-inch) | shown | open | 749 | shown | a docked column | 427 |
| 1024×768 sideways | shown | open | 792 | shown | a docked column | 470 |
| 1024×1366 upright (12.9-inch) | shown | open | 792 | shown | a docked column | 470 |
| 1133×744 sideways (iPad mini) | shown | open | 901 | shown | a docked column | 579 |
| 1180×820 sideways | shown | open | 948 | shown | a docked column | 626 |
| 1194×834 sideways (11-inch) | shown | open | 962 | shown | a docked column | 640 |
| 1366×1024 sideways (12.9-inch) | shown | open | 1134 | shown | a docked column | 812 |

At 939 and wider the Inspector is open when the project opens, so for those rows "Page width, Inspector closed" is
the width after the writer closed it.

What the Table says in words:

- **The sidebar is on screen when the project opens, at every window walked.** Its button is on the bar at every window:
  a 44×48 icon at 94 points from the leading edge, named "Hide navigator" (or "Show navigator"), with a tooltip for a
  pointer and a keyboard shortcut. It has no word beside it, as in Apple's own apps.
- **From 744 to 834 upright, opening the Inspector takes the sidebar away.** The page gets narrower (512 to 422 at 744),
  not wider, because the Inspector column (322) is wider than the sidebar (232). The way back to the screens is the
  sidebar button; tapping it closes the Inspector and brings the sidebar back (checked in the walk's "after" states).
- **At 678 the Inspector is a sheet.** The sidebar stays under it; the sheet covers the lower rows.
- **From 981 up, nothing is hidden.** Both docked; the page is 427 at 981, 470 at 1024, 579 at 1133, 626 at 1180, 640 at
  1194 and 812 at 1366. The floor is 385.

### 3.3 Table B. Taps to reach each screen (WebKit, English)

**B1. The Inspector closed** (the page as it opens at 678 to 834; the writer closes the Inspector first at 981 and up):

| Window | Brief | Materials | Names and terms | Keywords | Packaging | Deliverables | A deliverable (Shot list) | Versions (tree row) | Hand off | Comments | Version history (More) | Library |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 678×1024 | 1 | 1+1s | 1+1s | 1+1s | 1 | 1 | 1 | sheet+1s | 1 | 2 | 2 | 1 |
| 744×1133 | 1 | 1+1s | 1+1s | 1+1s | 1 | 1 | 1 | 1 | 1 | 2 | 2 | 1 |
| 768×1024 | 1 | 1+1s | 1+1s | 1+1s | 1 | 1 | 1 | 1+1s | 1 | 2 | 2 | 1 |
| 820×1180 | 1 | 1 | 1+1s | 1+1s | 1 | 1 | 1 | 1 | 1 | 2 | 2 | 1 |
| 834×1194 | 1 | 1 | 1+1s | 1+1s | 1 | 1 | 1 | 1 | 1 | 2 | 2 | 1 |
| 981×1024 | 1 | 1+1s | 1+1s | 1+1s | 1 | 1 | 1 | 1+1s | 1 | 2 | 2 | 1 |
| 1024×768 | 1 | 1+1s | 1+1s | 1+1s | 1 | 1 | 1 | 1+1s | 1 | 2 | 2 | 1 |
| 1024×1366 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 2 | 2 | 1 |
| 1133×744 | 1 | 1+1s | 1+1s | 1+1s | 1 | 1 | 1 | 1+1s | 1 | 2 | 2 | 1 |
| 1180×820 | 1 | 1+1s | 1+1s | 1+1s | 1 | 1 | 1 | 1+1s | 1 | 2 | 2 | 1 |
| 1194×834 | 1 | 1+1s | 1+1s | 1+1s | 1 | 1 | 1 | 1+1s | 1 | 2 | 2 | 1 |
| 1366×1024 | 1 | 1+1s | 1+1s | 1+1s | 1 | 1 | 1 | 1+1s | 1 | 2 | 2 | 1 |

**B2. The Inspector open:**

| Window | Brief | Materials | Names and terms | Keywords | Packaging | Deliverables | A deliverable (Shot list) | Versions (tree row) | Hand off | Comments | Version history (More) | Library |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 678×1024 | 1 | 2+1s* | 2+1s* | 2+1s* | 2* | 2* | 2* | sheet+1s | 1 | 1 | 2 | 1 |
| 744×1133 | **2** | **2**+1s | **2**+1s | **2**+1s | **2** | **2** | **2** | **2** | 1 | 1 | 2 | 1 |
| 768×1024 | **2** | **2**+1s | **2**+1s | **2**+1s | **2** | **2** | **2** | **2**+1s | 1 | 1 | 2 | 1 |
| 820×1180 | **2** | **2** | **2**+1s | **2**+1s | **2** | **2** | **2** | **2** | 1 | 1 | 2 | 1 |
| 834×1194 | **2** | **2** | **2**+1s | **2**+1s | **2** | **2** | **2** | **2** | 1 | 1 | 2 | 1 |
| 981×1024 | 1 | 1+1s | 1+1s | 1+1s | 1 | 1 | 1 | 1+1s | 1 | 1 | 2 | 1 |
| 1024×768 | 1 | 1+1s | 1+1s | 1+1s | 1 | 1 | 1 | 1+1s | 1 | 1 | 2 | 1 |
| 1024×1366 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 2 | 1 |
| 1133×744 | 1 | 1+1s | 1+1s | 1+1s | 1 | 1 | 1 | 1+1s | 1 | 1 | 2 | 1 |
| 1180×820 | 1 | 1+1s | 1+1s | 1+1s | 1 | 1 | 1 | 1+1s | 1 | 1 | 2 | 1 |
| 1194×834 | 1 | 1+1s | 1+1s | 1+1s | 1 | 1 | 1 | 1+1s | 1 | 1 | 2 | 1 |
| 1366×1024 | 1 | 1+1s | 1+1s | 1+1s | 1 | 1 | 1 | 1+1s | 1 | 1 | 2 | 1 |

(At 981 and up the Inspector-open row is the writer who has not closed it; both panels stay docked and every tree row costs 1.)

Notes under Table B:

- **Version history through the sidebar's Versions row opens a sheet at 678**, not a docked panel. The walk's check looked
  for a docked panel and logged "panel did not open"; a separate run (WebKit, 678×1024) confirmed that a sheet opens.
  So `sheet` means it opened, and nothing failed.
- **Those 2-tap cells at 744 to 834 are not 2 taps and done.** After the second tap the Inspector is closed and the sidebar
  is shown. To carry on in the Inspector the writer taps its button again: 3 taps for a visit and a return to the same
  panel, against 1 tap (the row) at 981 and up.
- **Comments** is 2 taps from the page (the Inspector button, then its Comments tab) and 1 with the Inspector open.
  **Hand off** is 1 everywhere (a button on the bar). **Version history** through More is 2 everywhere.
- **Library** is 1 tap from the script page ("Back to the Library") and, in the "a project view" walk (Brief on the page),
  2 taps at every window: the bar's first button reads "Back to “Script”" there, one level up, then the Library.
- **Under the fold:** Names and terms and Keywords need a scroll of the sidebar in 11 of 12 windows (not at 1024×1366);
  Materials in 9 of 12 (not at 820, 834 and 1024×1366). The cause is the list's own length: Deliverables is open at the
  start and its eight rows push the three screens to the bottom. A scroll is a swipe, not a tap, and is not counted above.
- **Taps are not the only cost.** A "tap" that closes the Inspector also throws away the panel and its place; Table B
  counts the way there only.

### 3.4 What turning the iPad does (WebKit, English; one run of four turns, not repeated in the other profiles)

The windows are set in turn within one open project; no reload between them.

| Start | Turn to | Sidebar | Inspector | Page width |
|---|---|---|---|---|
| 1024×768, Inspector open as it opens (never touched) | 744×1133 | shown | closed | 512 |
| the same, turned back | 1024×768 | shown | docked | 470 |
| 1024×768, the writer closed the Inspector, then **opened it by a tap** | 744×1133 | **hidden** | docked | 422 |
| 744×1133, the writer opened the Inspector by a tap (sidebar goes) | 1133×744 | shown | docked | 579 |
| the same, turned back | 744×1133 | **hidden** | docked | 422 |
| 1024×768, the writer closed the Inspector by a tap | 744×1133 | shown | closed | 512 |

- **The Inspector the studio opens by itself is dropped on turning upright; the one the writer opened by a tap is kept,
  and it takes the sidebar's place.** A writer who has used the Inspector sideways and turns the iPad upright finds the
  page, the Inspector and no tree. The way back is the one icon.
- Opening the project again at 744 upright showed the sidebar and no Inspector in the two reloads tried (after a sideways
  session with the Inspector as it opened). Whether a tap-opened Inspector survives a reload was not walked.

### 3.5 What the compact class does on an iPad (WebKit, English; looked at, not counted in the tables)

Under 600 points wide, or under 480 tall, the window is the phone's compact class whatever the device (`useCompactShell.ts`;
an iPad in Slide Over or a narrow tile is compact). At 599×1024 and below, and at 1133×479:

- there is **no sidebar and no sidebar button**; the bar's first button reads "Back to “YouTube video”";
- the bottom of the screen carries the **formatting row** (Aa, Bold, Italic, comment, Insert, Undo, Redo); that is the
  phone's keyboard row, not a way between screens;
- one tap on Back shows the project's own screen with every place in a list (Script; Packaging, Deliverables, Shorts to cut,
  Cuts; Brief, Materials, Names and terms, Keywords), so any screen is **2 taps** from the page, and 1 to come back.

This is the phone's design (ADR 0247 points 1 and 2). It is named here because a writer on an iPad with a narrow window
sees an app with a bar at the bottom that is not a bar of places, and no sidebar.

## Part 4. The gaps

The class: **a writer who wants another screen has one route, and the route can be gone, buried or dear.** Four
instances, each with its measure. The first three are on the tablet arrangement; the fourth is the compact window an
iPad can be in.

| # | Gap | Measured | Where the precedents stand |
|---|---|---|---|
| G1 | **The Inspector pushes the sidebar out between 707 and 938 points, and the writer's own tap keeps it out.** 744 to 834 upright: 2 taps to any tree screen instead of 1; the Inspector closes on the way; 3 taps to visit a screen and go back to the same panel. After the writer has opened the Inspector once, turning the iPad upright leaves the page, the Inspector and no tree (3.4). | Tables A and B2; 3.4 | The swap is Scrivener's and Logic's. Neither source describes a window where the swap hides the only way to the rest of the project (2.1 item 4). Apple's sidebar page: "Avoid hiding the sidebar by default to ensure that it remains discoverable." |
| G2 | **The way back is one icon.** 44×48, no word, 94 points in, at the leading edge. Pointer tooltip and Option Command B exist; neither helps a finger. | 3.2, first bullet; `pages/editor/NavigatorDock.tsx`, `pages/phone/editorScreens.tsx`, `app/commands.ts` | Apple's own sidebar buttons are icons at the same place (HIG toolbars: "show or hide a sidebar appear at the far leading edge"). The difference is the second way in: Apple has the edge swipe ("in iPadOS, people expect to use the built-in edge swipe gesture") and a title or menu; the studio, in a Safari tab, has neither. |
| G3 | **The project-level screens sit under the fold.** Names and terms and Keywords need a sidebar scroll in 11 of 12 windows; Materials in 9 of 12. Deliverables is open at the start, and its eight rows push them down. | Table B1 | The HIG: "Group hierarchy with disclosure controls if your app has a lot of content." and "show no more than two levels of hierarchy in a sidebar". The studio's tree is four levels at its deepest (Documents, Script, Sections, a section). |
| G4 | **A compact window is the phone's stack, and the screen does not say so.** Under 600 wide or 480 tall: no sidebar, no button; Back puts all screens in a list (2 taps to any, 1 back). The bottom of the screen carries the formatting row, which reads like an app bar but holds no places. | 3.5 | Phone apps (Notes, Files, Settings) use the same stack. The HIG's split-view page: "ensure that it's possible to navigate between the various panes in a logical way" at narrow and intermediate widths. |

Smaller things seen, not a gap of the same class:

- **Library from a project view is 2 taps** (Back to “Script”, then Back to the Library) at every window; from the script
  page it is 1. Pages' Back button returns to the document list in one tap: "tap [the Back button] in the top-left corner to see all your documents" (R2, Pages, "Open a document").
- **At 678 the Inspector sheet covers the lower sidebar rows**; 5 of the screens cost an extra tap to close it (starred).
- **Page width with the Inspector open** is 422 at 744, 427 at 981: the floor is 385, so there is no room to float the
  Inspector over the page and still see the writing.
- **Nothing differs between WebKit and Chromium, or English and Arabic**, in what was walked.

## Part 5. Options, named by what the writer does

The costs below are in points, taps and lines of writing. None of them has a storage, server or sync cost; all are
client code (a monthly cost of nothing).

| Option | The writer's operation | What it does | Cost | Where the evidence stands |
|---|---|---|---|---|
| **A. Pick a screen over the page** | Opens the sidebar to choose a screen while the Inspector stays | Between 707 and 938 (and wherever the sidebar and the Inspector together would take the page under 385), the sidebar button opens the sidebar **over the page**'s leading edge, as a floating sidebar. Choosing a row closes it. The Inspector is not touched. | 2 taps to any screen, no more than today, and the Inspector survives. The sidebar covers 232 points of a 422-point page (190 of the writing still visible) for as long as it is open. One new thing on the tablet: an overlay, which the design avoided on the desk. Needs a way to close it by tapping the page. Replaces the swap in ADR 0247 point 8 and `tablet-docks`. | **Favoured.** The HIG: sidebars "can float above content". Notes and Files do it upright (second-hand). It spends the narrow window's room where it is wanted: the sidebar is a short visit, the Inspector sits with the writing. The owner's rule is that nothing floats over the writing unless a precedent does it for the same job; here a precedent does. |
| **B. Pick a screen with the Inspector floating** | Reads the Inspector over the page and keeps the tree | The Inspector becomes a sheet or a floating panel between 707 and 938, the sidebar stays docked. | Covers 322 of the page's 512 and leaves 190 for the writing, while the Inspector is the panel that acts on what is selected on the page. Reverses the tablet design's own choice (Inspector docks from 707). | Not favoured. The Inspector is the panel used with the page in view; the sidebar is the one used and left. The HIG's "avoid hiding the sidebar by default" speaks for B, but only against hiding, which A also avoids. |
| **C. Switch place from a top row** | Taps a place in a row of tabs along the top of the page | A tab row for the project's top-level places (Documents, Brief, Materials, Names and terms, Keywords) under the bar, turning into the sidebar sideways: Apple's tab bar that converts to a sidebar. | One more row on every tablet screen, about 44 points of the page; a decision of which five places make the row (the HIG: "aim for a default list of five or fewer"); two routes to the same places; the deliverables still need the tree. | Possible, not favoured. The convertible tab bar is Apple's iPadOS 18 pattern for an app's top-level sections. The studio's app has one top level (the Library); a project's screens are inside a project and the thirteen apps put those in a sidebar (2.1 item 6). |
| **D. Switch place from a bottom bar** | Taps a place at the foot of the screen | A bar of places along the bottom. | About 49 points of height on every screen, and the tablet design's own T1 removed the phone's bar for the page. | Not supported. No iPad app in Part 2 does it; the HIG's iPad tab bar is "near the top of the screen"; Apple moved its own from the bottom to the top in iPadOS 18. It answers the owner's words and not what the owner needs, which is a way that is always in view. |
| **E. A second way in to the sidebar** | Taps the title to show where the document is in the project | Tapping the bar's title opens the sidebar on the current screen. | Takes the title's tap (what the title does today on the tablet was not checked); one more thing to learn. | Companion to A, thin evidence. Scrivener's "tap the document title in the editor navigation bar to reveal the document in the binder" (R3 §2.1). Not found in the other twelve. |
| **F. Close the project from anywhere** | Returns to the Library from a project view | The bar's first button always reads Library on the tablet. | Loses "back one level" on a project view (Brief to Script). | Thin. Pages' Back button is a one-tap exit to the document list (R2); the studio's own phone stack gives back one level. Left to the owner's look. |

**What the evidence favours: A, with E as an option to try beside it.** A answers G1 (the route is never taken from
the writer and the Inspector survives) and half of G2 (the route is the same icon, but it no longer costs the panel the
writer was in). It does not answer G3 or G4; those are a different class (the sidebar's length, and a window the
phone's design handles):

- **G3, the tree's length.** The tree already has disclosure controls, and Deliverables is open when a project opens.
  By arithmetic (eight rows at 48 points is 384 points), starting with it closed would bring Materials, Names and terms
  and Keywords into view in every window walked. That is not measured and no app in Part 2 says what its sidebar shows at
  the start; it is the next look, and it changes the numbers in Table B1.
- **G4, the compact window.** The phone's design is its own unit; the walk only notes it.

No option here needs the bottom bar the owner named. The owner's words came from a real iPad; the walk's windows are a
plain browser's. Part 6 lists what the device alone can say.

## Part 6. The rest

### 6.1 Words no source held

None added to the studio's screens by this pass. The words "navigator" ("Hide navigator", "Show navigator") and "properties"
are the studio's own, already on the bar. The options use "float" and "dock" in the sense the tablet design already uses.

### 6.2 Record lines this would change if A is built

- ADR 0247 point 8: "Between those the panel just opened stays and the other gives way, and returns when there is room."
  would read: between 707 and 938 the sidebar opens over the page and the Inspector stays docked.
- `reference/tablet-design-2026-10-09/tablet-design.md`, Part 3 table (line 101, "docked; gives way while the Inspector is
  open") and the bullet "One panel gives way to the other" (lines 106 to 111), and its T2 check row (line 347).
- `e2e/tablet-docks.spec.ts` (T2's check of the give-way).
- `roadmap.md` row 44's state line is unchanged until the owner chooses.

Nothing in the record was edited by this pass beyond the two index rows (this file's, and the research INDEX row for the
reading).

### 6.3 What was set aside

- Edge swipe on the web: held (Safari owns it); not re-researched.
- Keyboard shortcuts on iPad: not walked (touch only).
- The phone's stack under 600: only looked at (3.5).
- Chromium and Arabic for the seven heavy targets: not walked (the light set showed zero differences).
- Whether Safari's own tab bar on iPadOS 26 and 27 changes the layout viewport: R1's "not found".

### 6.4 Not found

- A width, in points, at which any app's sidebar floats instead of docks (no page of the thirteen states one).
- Pages' and Keynote's behaviour when their inspector (Format) opens beside the page navigator, in portrait. Apple's
  guides do not say.
- Notion's current iPad behaviour (the 2020 note is the only source; today's page has no tablet text).
- Craft's sidebar when a window is narrow, past the menu's name.
- Google Docs' and Word's iPad navigation to a document's screens beyond the outline and the ribbon.

### 6.5 What only the iPad can settle

1. **Which iPad, which posture, which mode.** The report reads "there's no bottom bar ... hard to access the other
   screens". The walk reproduces three states in which the owner would meet that: the Inspector open upright (sidebar
   gone, G1); a window under 600 wide or 480 tall (the phone's stack, G4); and a long tree. It cannot tell which.
2. **Whether the studio ran full screen in a Safari tab, an installed web app, or a window** in iPadOS 26 or 27. R1 §6.2
   holds one 2025 report that the window controls cover the leading edge of a web app: the studio's Back and sidebar
   buttons are in that edge.
3. **Whether the sidebar button reads as navigation to a first-time writer.** Apple's apps use the same icon, but the owner's
   eye is on the screen, not on this file.

The owner's own words on the screen, or a picture of the iPad as it was, would settle 1 and 2.
