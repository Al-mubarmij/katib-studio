# The tablet studio: one design, from the writer's jobs and real iPad apps

**Provenance:** Opus 5.5 · subagent · 2026-10-09

The owner's order, 2026-10-09: "work on the iPad". This is the build spec for the tablet half
of ADR 0247 (roadmap row 44). It was written before any tablet code changed, from three
research files and from pictures of today's studio taken in WebKit at iPad sizes. Today's
layout was looked at to know what exists. It was not the starting point.

- Research: `research/ipad-platform-rules-and-window-widths.md` (cited below as **R1**),
  `research/ipad-document-apps-real-screens.md` (**R2**),
  `research/ipad-studio-apps-real-screens.md` (**R3**).
- Mocks: `mocks/`, 24 pictures, drawn by `mock-src/mock.cjs` from `mock-src/screens.cjs` with
  the studio's own fonts and Ink colours, one CSS pixel a point.
- The phone's spec, whose form this follows: `reference/phone-design-2026-09-26/phone-design.md`.

## Part 0. What the evidence is, and is not

1. No session held an iPad. Playwright's WebKit has no on-screen keyboard, no Safari bars, no
   Stage Manager and no real touch drag. Part 11 lists what only a device can show.
2. The research read Apple's Human Interface Guidelines, Apple's and the other makers' user
   guides, and WebKit's own notes, through a fetch tool that returns text. No screenshot of a
   real app was seen. Where a guide says where a control is, that is cited. Where it does not,
   this spec says so.
3. Final Draft's help centre refused the fetch (403). Nothing here rests on Final Draft's iPad
   layout. Apple Notes' own guide pages did not come through either; Notes is cited only where
   the HIG describes it.
4. Keyboard heights in mocks 05 and 06 (315 and 398 points) are drawn to look right. No source
   gives them. The build never uses a fixed number: it reads `visualViewport` (Part 7).

## Part 1. The writer's jobs on a tablet, ranked

A tablet is held for longer sittings than a phone and has room for two or three things at once.
It is the phone's jobs with the desk's room.

| Rank | Job | What it needs on screen |
|---|---|---|
| 1 | Write and revise the script | the page, as many lines as fit; formatting one tap away |
| 2 | Move around the project | the tree, without leaving the page |
| 3 | Work on what is selected | the Inspector beside the page: role, takes, keywords, sources |
| 4 | Read a source while writing | the material beside the page |
| 5 | Answer and leave comments | the comment beside its words |
| 6 | Review the whole | Findings, Rhythm, Timeline under the page; the project's views on the stage |
| 7 | Read it aloud, hand it off | the Teleprompter and Hand off, one tap from the page |
| 8 | Start, find and manage projects | the Library |

Jobs 2 to 6 are why a tablet is not a large phone: on a phone each is a screen or a sheet over
the page; on a tablet each sits beside the page while the page stays in view.

## Part 2. What is wrong today (measured 2026-10-09, WebKit)

| Window | Today | Cost to the writer |
|---|---|---|
| 600–839 wide | the phone's top bar, the tree beside the page, the Inspector and the Shelf as full-width sheets | the Inspector covers the page it describes, on a screen with room for both (834 portrait, 744 mini) |
| 840 and wider, on an iPad | the whole desk: menu bar 52 + project bar 55 + toolbar 42 + status bar 33 = 182 points of bars | at 1194×834 in Safari (764 points tall) the page gets 582. The menu bar's rows are 28-point mouse targets with hover-opened submenus |
| 840 and wider, typing | the desk does not follow the keyboard | the on-screen keyboard covers the caret and the foot of the page |
| Library, 600 and wider | no menu bar and no More | Preferences, Help, the tutorial and About cannot be reached by touch |

## Part 3. The arrangement, and where it changes

### 3.1 Three arrangements, two questions

The studio asks two things of the window, and each answers one part of the layout.

1. **How wide is it?** This decides what docks beside the page (Part 3.2).
2. **Is the first pointer a finger?** This decides the bars.

| Arrangement | When | Bars |
|---|---|---|
| Phone | under 600 wide, or under 480 tall (unchanged, ADR 0247 point 8) | the phone's |
| Tablet | not a phone, and under 840 wide **or** the first pointer is coarse | the phone's top bar and the desk's toolbar |
| Desk | 840 and wider with a fine first pointer | the desk's menu bar, project bar, toolbar and status bar |

The change from today is one line: a touch window 840 and wider is a tablet, not a desk.

Why the pointer and not the width alone:

- An iPad's window is 1024 to 1376 wide on its side (R1 §1). Width cannot tell it from a
  laptop.
- On an iPad `pointer` stays `coarse` and `hover` stays `none` even with a trackpad attached;
  only `any-pointer: fine` turns true (R1, WebKit's pointer notes). So the question has one
  steady answer on an iPad, and a laptop with a touch screen still answers `fine`.
- Safari on iPad sends a Mac's user agent (R1). The studio never reads the user agent.
- The HIG puts an app's commands in the toolbar and its More on iPad, and treats the menu bar
  as a keyboard-and-pointer extra: everything must be reachable without it (R1, HIG "The menu
  bar", "Toolbars").

A narrow desk window with a mouse (600–839) keeps the tablet arrangement, as it has since PH-1.

### 3.2 What docks, by the room the page keeps

No fixed breakpoints past 600. A panel docks beside the page when the page keeps a 45-character
line, the floor the studio already uses for text read beside the writing
(`materials/besideWidth.ts`, `readingFloorPx`: 385 points at the page's 18-point text). With the
default widths (tree 232, Inspector 322):

| Window width | iPad windows this covers (R1 §1) | Tree | Inspector | Shelf |
|---|---|---|---|---|
| under 600 | 320, 375, 438, 507, 551, 592 | phone | phone | phone |
| 600–706 | 639, 678 (13-inch half), 694 | docked | bottom sheet | docked under the page |
| 707–938 | 744, 768, 782, 820, 834, 864 | docked; over the page from its button while the Inspector is open (T5) | docked | docked |
| 939 and wider | 981, 1024, 1032, 1133, 1180, 1194, 1210, 1366, 1376 | docked | docked, both at once | docked |

- The numbers move with the writer's own panel widths and with View ▸ Text size. The rule is
  the floor; the table is the floor at the defaults.
- **One panel gave way to the other (T2; replaced by T5, 2026-10-17: the Inspector stays and the sidebar opens over the page, `../tablet-navigation-design-2026-10-16.md`).** Between 707 and 938 the page cannot keep its line with
  both, so one side panel shows at a time: the sidebar until the writer opens the Inspector,
  then the Inspector, and the sidebar again when the Inspector closes or the window grows.
  Hiding the sidebar gives the page the width; it never opens the Inspector (built so in T2). Logic Pro for iPad: "If the Browser is open and you tap the Inspector
  button, the Browser closes, and the inspector opens in the space" (R3). Scrivener for iPad
  swaps Binder, Inspector and Quick Reference through one sidebar slot (R3). Ulysses shows "as
  many panes as will comfortably fit" (R3).
- **Under the floor the Inspector is a sheet**, today's `PanelSheet`. SwiftUI's inspector is a
  "trailing column in a horizontally regular size class" and adapts "to a sheet in a
  horizontally compact size class" (R1).
- iPadOS 26 and 27 windows resize freely (R1 §1), so every width between these must hold. The
  checks walk the width across each line (Part 10).
- From 600 to 616 the tree leaves the page 17 points under the floor. It has since PH-1, no
  classic iPad window is that wide, and the tree is one tap from hidden. It stays.

### 3.3 The map

The tablet has the desk's map, not the phone's stack: one workspace where the tree, the page and
the panels are together, and the Library before it.

```
Library ──▶ Workspace ─┬─ the page (a document)        ─┬─ Find bar
   ▲            │      ├─ a project view on the stage   ├─ a material beside the page
   └── ‹ Library┘      │   (Brief, Materials, Packaging,├─ a studio window (centred card)
                       │    Deliverables, Hand off …)   └─ a menu (popover under its button)
                       └─ full window: Teleprompter, Preview, Side by side
```

Pages, Keynote and Final Cut on iPad each have this map: a document or project browser, then
one workspace with a navigator at the leading edge and an inspector at the trailing edge (R2,
R3).

## Part 4. The workspace

Mocks: `01` (landscape, English and Arabic), `02` (with the Shelf), `03` (portrait), `04`
(portrait, Inspector open), `07` and `07b` (half of a 13-inch), `14` (13-inch, everything open).

### 4.1 The top bar, 48 points

One bar replaces the desk's menu bar, project bar and status bar. It is the phone's `TopBar`
part with the tablet's contents, in the HIG's toolbar zones (R1, HIG "Toolbars": leading holds
back, the sidebar button and the title; trailing holds inspector buttons, More and one primary
action, and stays visible at every size).

| Place | Control | Does | From |
|---|---|---|---|
| Leading | ‹ Library | back to the Library | phone bar (landed) |
| Leading | sidebar button | shows or hides the tree | phone bar on a tablet (landed); Keynote's navigator button, top left (R2) |
| Leading | the document's title; a second line only for "Unsaved changes" or "Offline" | names the page | phone bar (landed) |
| Trailing | Undo, Redo | the desk's. Redo has its own button from 707 wide, as Docs and Word on iPad show both; under it Redo is More's first row and the held press on Undo (Pages) | phone bar acts (landed) |
| Trailing | Save | shown only while there are unsaved changes (mock `15`); a tablet keeps explicit Save (ADR 0247 point 7) | phone bar acts (landed) |
| Trailing | inspector button | shows or hides the Inspector; drawn in the accent while it is open | phone bar acts (landed); Pages' Format button, Final Cut's inspector button (R2, R3) |
| Trailing | More | the workspace's menu (Part 4.6) | phone bar (landed) |
| Trailing | **Hand off** | opens Hand off on the stage. New on the bar: the one primary act, in the accent, as the HIG's trailing "primary action". Today it is a row inside More | the desk's project bar button |

Under 707 wide the bar keeps Undo, the inspector button, More and Hand off; Redo is in More
("Account for narrow, compact, and intermediate window widths", HIG, R1).

Measure: 48 + 44 = 92 points of bars against today's 182. At 1194×834 in Safari the page gets
672 points where it had 582: 90 more, about three lines of writing.

### 4.2 The toolbar, 44 points

The desk's toolbar, in the desk's order, with 44-point targets under a coarse pointer and its
own ⋮ for what does not fit (ADR 0136; ADR 0247 point 5, landed). It stays docked above the
page with a hardware keyboard and with the on-screen one. Pages and Word on iPad keep their
formatting row at the top in both cases (R2).

### 4.3 The sidebar

The desk's Navigator tree (`ProjectTree`), 232 points wide by default, shown by default ("Avoid
hiding the sidebar by default", HIG, R1), resized by dragging its edge (the desk's `Resizer`;
Obsidian and Ulysses on iPad resize their side panes by dragging, R3).

New: **a head, 48 points**, holding the project's name and the project's More, since a tablet
has no project bar. The Files app puts "the More button at the top of the sidebar" (R2). The
menu is the phone's project table, already data in `phoneMenus.ts`: Share…, Rename…,
Language ▸, Download a copy, Show deleted documents, Studio help, Move to trash.

Rows are 44 points. Touch and hold opens a row's menu (the desk's context menu, as the phone's
rows do). Order is by drag, as on the desk (Part 8 states the limit).

### 4.4 The Inspector

The desk's `PropertiesPanel`, whole: Inspector, Comments, Craft, with the desk's close button.
322 points by default, resized by its edge. It acts on whatever is selected, as on the desk.
Where it docks and when it is a sheet: Part 3.2. As a sheet it is today's bottom sheet at its
half height, the page scrolling behind it (mock `07b`).

### 4.5 The Shelf

The desk's Shelf (Findings, Rhythm, Timeline), docked under the page from 600, with its resize
handle on its top edge. Final Cut Pro for iPad docks its timeline under the viewer with a
handle on the top edge (R3). It opens from More ▸ View, as today.

While the on-screen keyboard is up the Shelf is not drawn, and returns when the keyboard goes.
No source was found for this: no grounded app has a text keyboard and a bottom panel at once.
It is the studio's own mechanism (principle 7), for one reason: at 1194×834 the keyboard leaves
about 270 points, and a Shelf at its smallest would leave three lines of page.

### 4.6 More

One menu, a popover under its button, 280 points wide with 48-point rows and one level of
submenus that open in place (the phone's `Menu` part; HIG: popovers for wide windows, R1). It
is today's tablet table (`SIDEBAR_AND_PAGE` in `phoneMenus.ts`), with these changes:

- **Hand off** leaves it for the bar. **Redo** joins it under 707.
- The nested **Project** group leaves it for the sidebar's head (Part 4.3). When the sidebar is
  hidden the group stays in More, so nothing is out of reach (principle 17).
- **Show word count** stays a View option that the writer turns on, and the counter is then a
  small pill at the page's foot. Pages on iPad: word count is off until View Options turns it
  on, then "a counter near the bottom" (R2). Today the tablet shows the pill always; a control
  the writer did not ask for costs a line of the page.

Shortcuts are not printed in these rows. The studio cannot know a keyboard is attached, and
iPadOS shows an app's shortcuts itself when ⌘ is held (R1); a web page cannot add to that list.

### 4.7 The page

The desk's page and column, with the desk's comment lane when the room is there, and the
phone's rule under it (highlight only; the thread opens in the Comments tab). View ▸ Standard,
Wide and Full stay from 600 (ADR 0247 point 2).

## Part 5. Everything that opens from the workspace

| Thing | On a tablet | From | Mock |
|---|---|---|---|
| A menu | popover under its button | phone `Menu`, desk position | `08`, `10b` |
| A studio window (Preferences, Share, Version history, New project, About) | the desk's centred card, at the desk's widths; under 600 it is the phone's sheet. HIG: a sheet on iPad is a centred card (R1) | desk `Dialog` | `12` |
| Word count | the phone's sheet, from More ▸ Word count. Docs on iPad shows it as a dialog (R2); a centred card for it would be a new part, so the sheet stays (built so in T1) | phone | — |
| Find and Replace | the desk's bar above the page; it rides above the keyboard with the frame (Part 7) | desk | — |
| A material beside the writing | the desk's pane at the trailing edge, with the desk's giving way: the tree first, then the Inspector | desk `ReadBesidePane` | `11` |
| A project view (Brief, Materials, Packaging, Deliverables, Cuts, Versions, Names and terms, Keywords, Hand off) | on the stage, in the page's place, the tree still beside it | desk stage | `09` |
| Teleprompter, Preview, Side by side | the whole window, with their own bar | desk and phone (landed, `the-prompter-on-a-phone-and-a-tablet.md`) | `13` |
| A comment | the desk's margin mark and the Comments tab | desk | — |
| A row's or a section's own menu | touch and hold, or its ⋯; a popover at the place | phone long press, desk menu | — |

## Part 6. The Library

Mocks: `10` (landscape, English; portrait, Arabic), `10b`.

The desk's Library as it is: the mark, New project, the account button, the two import
buttons, search, the projects, Trash. It already fits every tablet width.

New: **a More button in its head**, beside the account button, at tablet windows only. The
desk reaches these by the keyboard and the palette; a tablet has neither by default. Its rows
are the phone Library's table: Sign in… (signed out only), Preferences…, Open the tutorial
project, Command palette, About Katib Studio, Studio help.

A project's row keeps its ⋯ and gains touch and hold for the same menu.

## Part 7. Typing: the keyboard, the pointer, the hardware keyboard

Mocks: `05` (mini, portrait, English and Arabic), `06` (landscape).

- **The frame follows the visual viewport.** In Safari the layout viewport does not shrink for
  the on-screen keyboard and `visualViewport` is the only value that follows it (R1). The phone
  already holds its frame to it (`shared/phone/visualViewportFrame.ts`); the tablet uses the
  same part. The top bar and toolbar stay at the top, the page ends at the keyboard, the caret
  scrolls into view.
- **No bar on the keyboard.** The phone's bar exists because a phone has no room for a toolbar.
  A tablet keeps the toolbar at the top, as Pages and Word do (R2).
- **With the keyboard up**, a docked Inspector stays if the page keeps its floor, and the Shelf
  steps down (Part 4.5).
- **A hardware keyboard** gets the desk's shortcuts, unchanged: ⌘S, ⌘Z, ⌘F, ⌘K, ⌘B and the
  rest are bound by key, not by arrangement. Which of them Safari on iPad keeps for itself is
  not known without a device (Part 11).
- **A trackpad or mouse.** Hover reveals stay behind `(hover: hover)`, which an iPad never
  answers, so nothing depends on hover. Targets stay 44 points. The desk's context menus open
  on a secondary click as they do on a desk.
- **Apple Pencil** is another unit's (roadmap row 46). This design changes nothing inside
  `pages/editor/canvas/`.

## Part 8. Arabic

- The studio's own words stay English and the frame stays left to right, on every device (ADR
  0247 point 11; D11 is the owner's and is undecided). So on a tablet the tree is at the left
  and the Inspector at the right in an Arabic project too, as on the desk and the phone today.
- Everything the writer wrote is in its own direction: the page, the title in the bar, a row in
  the tree, a field in the Inspector, a material beside the page (mocks `01-ar`, `03-ar`,
  `04-ar`, `05-ar`, `10-ar`, `13-ar`, `14-ar`). A title is isolated, so an Arabic title stays at
  the bar's leading place and does not reorder the buttons.
- The tablet's layout is written with logical properties (inline start and end), as the desk's
  and the phone's are. One check forces `dir="rtl"` on the frame and proves the tree goes to the
  right, the Inspector to the left and the bar's zones swap, so the day the owner decides D11
  nothing here is redone.

The order that launched this work asked for "right to left mirrored". The record says the
interface is not Arabic yet. This spec follows the record and proves the mirror works; the
owner's ruling on D11 is what turns it on.

## Part 9. What comes from where

One pattern, one implementation (ADR 0046). The tablet adds an arrangement, not parts.

| Part | Source | Tablet change |
|---|---|---|
| Top bar | phone `shared/phone/TopBar` | Hand off as its primary act; Redo folds under 707 |
| Menus and More | phone `Menu`, `phoneMenus.ts` tables | one table edited; the Library's table reused |
| Toolbar | desk `EditorToolbar` | none |
| Tree | desk `ProjectTree` | a head with the project's name and More |
| Inspector, Comments, Craft | desk `PropertiesPanel` | none; docked or in `PanelSheet` by the floor |
| Shelf | desk Shelf | none; docked from 600 |
| Resizing | desk `Resizer` | none |
| Material beside | desk `ReadBesidePane`, `docksGivingWay` | none |
| Giving way between tree and Inspector | desk `besideWidth.ts` | one function added beside `docksGivingWay` |
| Sheet under the floor | phone `Sheet` through `PanelSheet` | none |
| Keyboard frame | phone `visualViewportFrame` | used from 600 too |
| Windows | desk `Dialog` | none |
| Library | desk Library | a More button |
| Long press | phone `useLongPress` | used on tree and Library rows |

Nothing new is named. No new word reaches the writer: every row and button above already
exists on the desk or the phone.

**Size.** The desk writer's code is at 344.92 of 345 kB. The arrangement switch is a few lines
in shared code; the tablet's menus already load on demand with the phone's. Each unit measures
`size` before and after. If shared code must grow, the unit re-measures and writes an ADR 0129
addendum by its ten-per-cent method.

## Part 10. The units, and how each is proved

Each is one commit, with checks written first, run in WebKit's iPad profile (and Chromium's
tablet profile), with English and Arabic content, and with pictures taken by Playwright and put
beside the mocks.

Sizes every unit runs at:

| Name | Size | What it is |
|---|---|---|
| landscape 11 | 1194×834 | iPad Pro 11-inch on its side |
| portrait 11 | 834×1194 | upright |
| mini portrait | 744×1133 | iPad mini upright |
| landscape 13 | 1366×1024 | iPad Pro 13-inch on its side |
| half of 13 | 678×1024 | Split View, half |
| two thirds of 13 | 981×1024 | Split View, two thirds |
| a third of 11 | 375×834 | Split View, a third: must be the phone |

| Unit | What | Proved by |
|---|---|---|
| T1 | The arrangement and the bars: a touch window from 840 is a tablet; Hand off on the bar; Redo folds; the sidebar's head and the project's More; the counter by choice; the Library's More | `e2e/tablet-arrangement.spec.ts`: bars' heights, every control's place and 44-point target, each menu's rows, no desk menu bar on touch at any size, the desk untouched with a mouse at 1315 |
| T2 | The docks: the Inspector and the Shelf docked by the floor; one panel gives way (T5 since: the sidebar over the page); the sheet under the floor; resizing by touch; the material beside | `e2e/tablet-docks.spec.ts`: at each size which panels are columns; the page's width never under the floor with a panel docked; a walk of the width from 600 to 1400 in steps |
| T3 | Typing: the frame follows the visual viewport from 600; the Shelf steps down; the caret stays in view; the desk's shortcuts with a hardware keyboard | `e2e/tablet-typing.spec.ts`: a visual viewport shortened by script, the bars at the top, the page's foot at the viewport's, ⌘S and ⌘F by key |
| T4 | Touch on the tree: touch and hold for a row's menu; order by drag with a finger | `e2e/tablet-tree.spec.ts` |

## Part 11. Limits, and what only a device shows

- **Order by drag with a finger.** The desk's tree uses the browser's own drag, which Safari on
  iPad starts after a long press and which Playwright cannot drive by touch. T4 checks what it
  can and names the rest for the device walk.
- **iPadOS 26 window controls** sit at the top leading corner of a windowed Home Screen app and
  may cover ‹ Library. In a Safari tab Safari's own bar is above the studio and nothing is
  covered. Whether a web app can read that inset is not documented (R1, not found).
- **The on-screen keyboard**: its height, the shortcut bar above it, the floating and split
  keyboards, and whether the caret stays in view while typing at the foot of a long page.
- **Shortcuts Safari keeps** with a hardware keyboard (⌘F, ⌘K, ⌘S are the ones to try).
- **Stage Manager and Slide Over**: the studio is checked at their widths; the gestures and the
  window's own chrome are not.
- **Rotation** with a sheet open and with the keyboard up.

The device walk for the owner is these six lines, with the pictures the checks took.

## Part 12. Record lines this changes

| Record | Line | Now |
|---|---|---|
| ADR 0247 point 8 | "From 840px: the desk" and "the Inspector and the Shelf are sheets" from 600 to 839 | rewritten: Parts 3.1 and 3.2 |
| ADR 0247 Units | "The tablet runs at 744×1133 and 1024×1366" | the seven sizes of Part 10 |
| `patterns/the-tablet-sidebar-and-split-layouts.md` | its widths and its sheets | rewritten to this |
| `patterns/journeys/a-tablet-in-each-posture.md` | its postures' outcomes | rewritten to this |
| HANDOFF constraint 7 | "layout behind a width breakpoint" | the docks follow width; the bars follow the first pointer |
| ADR 0110 AC-1.1 (evidence file) | the desk from 840 | ADR 0247 holds, as its Stated limits already say for the other criteria |

## Part 13. Words no source held

- Nothing in the bar: "Hand off" as the bar's last item, as text, after More, is the phone's
  own rule for a screen's primary act (ADR 0247 point 2), and the desk gives Hand off its only
  filled button.
- The Shelf stepping down for the keyboard (Part 4.5).
- The keyboard heights drawn in mocks `05` and `06`.
- The 45-character floor as the test for docking: the number is the studio's own (ADR 0244's
  reading pane); using it for the tablet's panels is this design's.
