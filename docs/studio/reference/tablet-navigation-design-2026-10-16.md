# The tablet's sidebar over the page, designed (2026-10-16)

Evidence, never authority (ADR 0221 level 6). The design asked for by the grounding
`tablet-navigation-grounding-2026-10-16.md` (Part 5), for ADR 0247 point 8. It goes to the owner with
pictures before anything lands.

*Provenance: written 2026-10-16 by an Opus 5.5 agent from the brief written for another designer, who could
not run. Sources: the grounding and its walk; the tablet design (`tablet-design-2026-10-09/tablet-design.md`
Parts 3 and 4); Apple's UIKit split view pages, read from their own data files
(`developer.apple.com/tutorials/data/documentation/uikit/uisplitviewcontroller/...json`, 2026-10-16, text taken
out by script); the 2026-10-09 research notes R1 to R3 (`research/ipad-*.md`); Excalidraw's shipped tablet rule
(`rea-for-the-studio-2026-10-16.md`, pilot B). Pictures in `tablet-navigation-design-2026-10-16/shots/`, taken by
Playwright in WebKit's iPad profile from the build on the branch.*

## The decision

**Build option A, with one change and one companion.** Where the Inspector is open and the page cannot keep its
line beside both panels, the sidebar no longer gives way: its button opens it over the page, the page dims, and
choosing a screen closes it. The Inspector stays where it is. The change: the band is set by the room the page
keeps, not by the numbers 707 and 938, so it holds at every width and text size. The companion: the tree opens
with Deliverables closed, so Brief, Materials, Names and terms and Keywords are in view on an upright iPad.
Options E (tap the title) and F (Library from anywhere) are not built.

In one line for the writer: on an upright iPad with the Inspector open, the sidebar button now shows the
project's screens over the page instead of taking the Inspector away.

## 1. Is A right?

Yes, and it is Apple's own answer to this exact squeeze. UIKit's split view has a display mode for it,
`oneOverSecondary`: "One sidebar is layered on top of the secondary view controller, leaving the secondary view
controller partially visible. … The secondary view controller is dimmed out, preventing interaction with its view.
Touching the dimmed view dismisses the overlay" (Apple, UISplitViewController.DisplayMode.oneOverSecondary,
read 2026-10-16). The HIG says sidebars "can float above content" (Sidebars). Notes and Files do it upright
(grounding Part 2, second-hand). Obsidian on a tablet: an unpinned sidebar opens over the notes, and its 1.9.0
release made sure "the sidebar collapses after opening a file from the file explorer" (R3 §5). Excalidraw's
shipped code docks its sidebar only above 1229 wide and floats it over the canvas below that, on every upright
iPad and on an iPad Air on its side (rea pilot B).

Where the evidence pushed back on A as written:

- **A fixed band (707 to 938) is the wrong rule.** The tablet design already sets docking by the page's
  45-character floor, which moves with the writer's panel widths and text size (tablet design Part 3.2). The
  float follows the same floor: it happens exactly where the sidebar would have given way. At the default
  widths that is 707 to 938.
- **A does not save a tap.** A screen is still 2 taps from the page with the Inspector open (the button, the
  row). What it saves is the Inspector and the writer's place in it: today the same visit costs 3 taps to come
  back to the Inspector (grounding Table B2 notes), after A it costs 2 and the Inspector never closes.
- **A alone leaves the tree long.** Names and terms and Keywords sit under the fold in 11 of 12 windows
  (grounding G3). A floating sidebar that needs a scroll is still hard. So A ships with section 4.
- **Excalidraw floats more widely (up to 1229).** Its sidebar is a library beside an endless canvas. The
  studio's sidebar is the way between the project's screens, and Apple says "Avoid hiding the sidebar by
  default" (Sidebars). So the studio docks it wherever the page keeps its line, and floats it only where it
  would otherwise be pushed out.
- **The sidebar still opens docked when the project opens.** In the squeeze the Inspector the studio opened by
  itself waits, as today, and the sidebar docks; the float begins once the writer opens the Inspector. This
  keeps "Avoid hiding the sidebar by default".

Rejected again: B (the Inspector floating) covers 322 of a 512-point page while the writer works with it;
C (a top tab row) costs 44 points on every screen for places that live inside one project; D (a bottom bar)
has no iPad precedent (grounding Part 5).

## 2. How the sidebar opens and closes over the page

| What | Rule | Source |
|---|---|---|
| The button | The bar's existing sidebar button, at the leading end. Its name stays "Show navigator" / "Hide navigator"; it reads expanded while the sidebar is over the page | HIG Toolbars: "show or hide a sidebar appear at the far leading edge" |
| The page behind | Dimmed with the studio's one scrim colour (`--w-surface-scrim`, the colour behind every window and sheet), over the page, the toolbar and the Inspector. The top bar stays live | UIKit `oneOverSecondary`: "The secondary view controller is dimmed out, preventing interaction with its view" |
| A tap on the dimmed page | Closes the sidebar. The tap does nothing else | UIKit: "Touching the dimmed view dismisses the overlay"; Files upright, tap outside (grounding Part 2, second-hand) |
| Picking a row | Opens that screen and closes the sidebar. Opening or closing a group (its chevron), a row's held menu, renaming, and opening Cuts in the sidebar do not close it | Obsidian 1.9.0: "the sidebar collapses after opening a file" (R3 §5); Notes upright, the list covers the note "until dismissed" (R2 §2.1) |
| The keyboard | Escape closes it. Option Command B (View, Show navigator, already the studio's) opens and closes it | HIG Split views: "Provide multiple ways to reveal hidden panes … a keyboard shortcut" |
| Where it comes from | It slides in from the leading edge: the left in a left-to-right frame, the right in a right-to-left one. 240 ms on the studio's drawer timing (`--w-motion-drawer`); no movement when the writer asks for reduced motion | UIKit `primaryEdge`: "The side on which the primary view controller sits", default leading |
| Its width | The sidebar's own width (232 at the default, or what the writer dragged it to). No divider while it floats: it is there for one pick | UIKit `.overlay` lays the same column over the page; the divider belongs to a tiled column (studio's choice, no source names it) |
| Its edge | The overlay shadow every floating surface uses (`--w-shadow-overlay`), and the sidebar's own head (the project's name and its More) | the frame treatment is the same on every surface (owner) |
| Focus, VoiceOver | Opening moves focus to the tree's current row. The page, toolbar and Inspector behind become inert, so VoiceOver and Tab stay in the sidebar and the bar. Escape or a tap on the dim gives focus back to the sidebar button. A pick leaves focus where the screen it opened puts it, and on the sidebar button when that screen puts it nowhere | UIKit: "preventing interaction"; APG Dialog: focus returns to the control that opened it; the studio's own sheet makes the page behind inert the same way (`shared/phone/Sheet.tsx`) |
| Turning the iPad | If the window grows past the point where both fit (939 at the defaults), the sidebar docks and the dim goes; it stays open, docked. If it narrows under the Inspector's floor (707), the Inspector becomes its sheet and the sidebar docks | UIKit split behaviour `.automatic`: "decides the most appropriate split behavior based on the device and the current app size"; Notion closes the sidebar on turning upright and keeps it sideways (grounding Part 2) |
| Turning upright with the Inspector open | The Inspector the writer opened stays; the sidebar waits behind its button, one tap away. An Inspector the studio opened by itself waits, and the sidebar docks (as today) | Notes: upright shows the note full, the lists over it on request (grounding Part 2) |
| A sidebar the writer hid | In the squeeze its button still opens it over the page; it never takes the Inspector's place | the class rule: the way to the screens is never taken by the Inspector (grounding G1) |

No new words. The scrim's accessible name is the button's own, "Hide navigator".

## 3. Which widths float the sidebar

The rule: the sidebar docks while the page keeps its 45-character line (385 points at the page's 18-point text)
beside every panel that stands; where the Inspector stands and the page cannot keep the line beside both, the
sidebar floats. At the default panel widths (sidebar 232, Inspector 322):

| Window width | iPad windows it covers (R1 §1) | Sidebar | Inspector | Changed? |
|---|---|---|---|---|
| under 600 (or under 480 tall) | 320, 375, 438, 507, 551, 592 | the phone's project screen | a sheet | no |
| 600–706 | 639, 678, 694 | docked | a sheet | no |
| 707–938, Inspector closed | 744, 768, 782, 820, 834, 864 | docked | closed | no |
| 707–938, Inspector open | the same | **over the page, from its button** | docked | **yes**: today the sidebar is pushed out |
| 939 and wider | 981, 1024, 1032, 1133, 1180, 1194, 1210, 1366, 1376 | docked | docked | no |
| any tablet width, a material read beside the writing | where the page, the material and the panels do not fit | **over the page** where it gave way before | docked or waits, as today | **yes**: the same rule |

The edges move with the writer's own widths and text size; the rule is the floor. From 939 nothing changes
except the material case. From 600 to 706 the Inspector is a sheet and the sidebar has room, so nothing floats;
the sheet still covers the sidebar's lower rows while it is up (grounding, "Smaller things"), a cost left as it is.

Excalidraw's rule (phone up to 599, tablet with a short side from 600 and a long side up to 1180, docked sidebar
above 1229) agrees at 600 and sets its other edges by device size. The studio keeps Apple's "Determine layout
based on size classes, not device type or orientation" (HIG Layout) and the room rule above.

## 4. The tree's default groups

| Group | At a project's first open | Why |
|---|---|---|
| Documents | open | it holds the document being written |
| The open document | open | the path to what is on the page |
| Its Sections | open | the outline, the tree's most used rows |
| Deliverables | **closed** (was open) | eight rows that pushed the project's own screens under the fold |
| Shorts to cut, Materials, other documents | closed | as today |

Source: the HIG, "Group hierarchy with disclosure controls if your app has a lot of content" and "show no more
than two levels of hierarchy" (Sidebars); VS Code's Explorer and Scrivener's binder open the path to the open
item and leave its siblings closed (the studio's own `defaultExpanded` already follows this for Sections; the
reason Deliverables was opened in 2026-08 was an agent's, from a different case, not the owner's).

What the writer opens or closes stays so while the project is open: through the sidebar floating and docking,
through turning the iPad, and when another screen is picked. Opening a deliverable from the page (a shot row, a
pronunciation guide) opens the Deliverables group, as it does today. The rule applies to the one tree on every
device; on the desk it brings the same three rows up.

Result at the default script (four sections), 16 rows of 48 points: Keywords ends above the fold on every upright
iPad (744, 768, 820, 834) and at 1024×1366. Sideways at 768 to 834 tall it is the last row and may sit at the
edge. A script of more than about nine sections pushes it under the fold again at 744 upright; the writer then
closes Sections, and it stays closed.

Not built: keeping the open groups across a reload. The tree has never kept them, on any device; VS Code and
Scrivener keep them per project. It is a small storage change with no server cost, left for its own unit.

## 5. Options E and F

- **E, tap the title to open the sidebar: no.** On iPad the title's tap belongs to the document menu: "Next to
  the title, the toolbar can include a document menu that contains standard and app-specific commands that
  affect the document as a whole, such as Duplicate, Rename, Move, and Export" (HIG Toolbars, R1 §3). Pages,
  Keynote and Numbers use it so. Scrivener's title-to-binder is the one source for E. Once the sidebar opens over
  the page with one tap, a second hidden way to the same place earns nothing.
- **F, the bar's first button always Library: no.** On a project view the first button reads "Back to Script",
  one level up, as the desk's project bar does (`backTarget`, the same object on both). With the sidebar over the
  page, going back to the page from Brief is 1 tap with it and 2 without. The Library is 2 taps either way. Pages'
  one-tap Back is to its document list from the page, which the studio already does from the script.

## 6. The checks a builder writes

All in WebKit's iPad profile and Chromium's tablet profile, each with English and with Arabic content, touch taps
only:

1. **The squeeze, at 744×1133, 820×1180 and 834×1194 upright**: the project opens with the sidebar docked and the
   Inspector closed; the writer opens the Inspector; it docks and the sidebar is not in the layout; the page keeps
   its line; the sidebar button opens the sidebar over the page at the leading edge, at its own width, with the
   dim over the page and the Inspector; the Inspector stays docked and its box does not move; focus is in the
   tree; the page and the Inspector are inert. Picking Keywords shows Keywords, closes the sidebar, and leaves the
   Inspector open. A second open, then a tap on the dim, closes it with nothing else changed and focus back on the
   button. Escape does the same. Opening a group's chevron does not close it.
2. **Every width line**: at 706 nothing floats (Inspector a sheet); at 707 and 938 the sidebar floats with the
   Inspector open; at 939 both dock. With a narrower sidebar dragged by the writer the float starts later (the
   unit test for the rule).
3. **Rotation**: 1180×820 with the Inspector opened by a tap, turned to 820×1180: Inspector docked, sidebar behind
   its button; the sidebar opened over the page, turned back to 1180×820: docked, no dim, still shown.
4. **Mirrored**: with `dir="rtl"` forced on the frame, the sidebar floats at the right edge and the Inspector is
   at the left.
5. **The tree's start**: at 744×1133, 820×1180 and 834×1194, Brief, Materials, Names and terms and Keywords are
   inside the sidebar's visible box without a scroll; Deliverables is closed, Sections open; Deliverables opened
   by the writer stays open while the sidebar floats and docks. (768×1024 holds by the same arithmetic: 16 rows
   end at about 880.)
6. `tablet-docks.spec.ts` changes its 707–938 case from "the sidebar gives way" to the float, and its width walk
   holds unchanged (it never opens the Inspector by hand).

## 7. Files a builder changes

- `apps/studio/src/pages/editor/EditorPage.tsx`: the float's state, where it is shown, the dim, inert, focus,
  closing on a pick.
- `apps/studio/src/pages/editor/NavigatorDock.tsx`: a floating form of the same sidebar (no divider, Escape).
- `apps/studio/src/pages/editor/editor.css`: the floating sidebar, the dim, the slide.
- `apps/studio/src/pages/editor/materials/besideWidth.ts` and its test: the rule's words; the float cases.
- `apps/studio/src/pages/editor/projectTreeModel.ts` and its test: Deliverables closed at the start.
- `apps/studio/src/pages/editor/EditorPage.tsx` finds the bar's sidebar button by its name to give focus back, so the
  phone's screens (`pages/phone/editorScreens.tsx`) carry no new bytes: an id imported there put the "Phone studio,
  all on-demand chunks" row 67 B over its 128 kB limit.
- The desk's tests that reached a deliverable's row without opening its group: `src/app/AppShell.test.tsx`,
  `src/app/wayBackAndMarking.integration.test.tsx`, `e2e/arabic-project.spec.ts`.
- `apps/studio/e2e/tablet-sidebar-over-page.spec.ts` (new; its last block takes the pictures when
  `TABLET_NAV_SHOTS` names a folder), `tablet-docks.spec.ts`, `tabletHelpers.ts`.
- Records once the owner says go: ADR 0247 point 8; the tablet design's Part 3.2 table and its "One panel gives
  way" bullet and T2 row; `patterns/the-tablet-sidebar-and-split-layouts.md`; `patterns/journeys/a-tablet-in-each-posture.md`.

## 8. Pictures for the owner

`tablet-navigation-design-2026-10-16/shots/` (after) and `.../shots/before/` (the same steps on the build at
`b83fa605`), WebKit's iPad profile at one pixel per point, English and Arabic content, at 744×1133, 820×1180 and
834×1194 upright and 1180×820 sideways:

- `<lang>-<size>-1-inspector.png`: the script with the Inspector open by a tap (the sidebar out of the layout);
- `<lang>-<size>-2-sidebar-tapped.png`: the sidebar button tapped. After: the sidebar over the page, the Inspector
  still there. Before: the Inspector gone, the sidebar back;
- `<lang>-<size>-3-keywords.png`: after picking Keywords. After: the Inspector still open beside Keywords;
- `<lang>-<size>-4-new-project.png`: a new project as it opens, the tree's default groups. After: Deliverables
  closed, Keywords in view.

At 1180×820 both panels dock in both builds, so there is no picture 2 there; pictures 1, 3 and 4 show the tree's
change only. One more: `rtl-forced-820x1180-2-sidebar-tapped.png`, the frame forced right to left (the check of
section 6, item 4): the sidebar over the page at the right, the Inspector at the left.

## 9. What only a real iPad can settle

1. Whether the dim and the slide read as calm or as a flash at the iPad's refresh rate, and whether 240 ms feels
   right under a finger.
2. Whether, in a Safari tab, the browser's own edge swipe fights a swipe made on the floating sidebar (the
   studio adds no swipe; a writer may try one).
3. Whether VoiceOver on iPadOS reads the inert page as gone, and lands on the tree's current row, as WebKit's
   desktop engine does in the checks.
4. In a windowed Home Screen app on iPadOS 26, whether the window controls cover the sidebar button
   (tablet design Part 11; Obsidian had the same report).
5. Which window and posture the owner held on 2026-10-16 (grounding 6.5): this design answers the upright
   Inspector case and the long tree; under 600 wide the iPad is the phone's stack, which this does not change.

## 10. Words no source held

None on screen. In this file: "float" and "dock" as the tablet design uses them. The no-divider rule while
floating and the scrim over the Inspector as well as the page are the studio's own reading of UIKit's overlay.
