# The tablet's sidebar and split layouts

_A pattern record (ADR 0237). Pass A of the mobile grounding, 2026-09-25. Provenance: Opus 5.5 · subagent · 2026-09-25. Rewritten 2026-10-09 to the tablet design (`../tablet-design-2026-10-09/tablet-design.md`, ADR 0247 point 8): a touch window keeps the tablet arrangement at every width from 600, and the panels dock by the room the page keeps._

- **Pattern:** the width of the window, not the device, sets the layout, and the layout changes as the window is resized. Narrow: one pane at a time, as on a phone. From 600: the project's list as a sidebar beside the page, and each panel docked beside or under the page when the page keeps a 45-character line, a sheet when it does not. The bars follow the first pointer: a finger gets the tablet's top bar and the desk's toolbar at every width from 600, a mouse from 840 gets the desk exactly as it is. A panel or the sidebar hides and shows from a button in the top bar. Nothing the studio can do is lost at any width; only what is on screen at once changes.
- **Sources:**
  - Apple HIG, Layout, https://developer.apple.com/design/human-interface-guidelines/layout (change log September 9, 2026): "Determine layout based on size classes, not device type or orientation."; "Don't change your app's functionality based on the space it occupies. However, you can change the amount of functionality that's visible onscreen… switch from a tab bar to a sidebar".
  - Apple HIG, Split views, https://developer.apple.com/design/human-interface-guidelines/split-views: "Account for narrow, compact, and intermediate window widths. Since iPad windows are fluidly resizable…"; "persistently highlight the current selection in each pane"; "Consider letting people hide a pane… in Keynote, people can hide the navigator and presenter notes panes".
  - Apple HIG, Sidebars, https://developer.apple.com/design/human-interface-guidelines/sidebars: "In general, show no more than two levels of hierarchy in a sidebar."; "in iPadOS, people expect to use the built-in edge swipe gesture"; "Avoid hiding the sidebar by default"; "Consider automatically hiding and revealing a sidebar when its container window resizes. For example, reducing the size of a Mail viewer window can automatically collapse its sidebar".
  - Apple HIG, Designing for iPadOS, https://developer.apple.com/design/human-interface-guidelines/designing-for-ipados: "minimizing modal interfaces and full-screen transitions"; people combine touch, keyboard, pointer and Pencil.
  - Apple HIG, The menu bar, https://developer.apple.com/design/human-interface-guidelines/the-menu-bar (iPadOS): "Hidden until revealed"; "ensure that people can access all of your app's functions through its UI".
  - iPad User Guide, "Use the menu bar on iPad", https://support.apple.com/guide/ipad/use-the-menu-bar-ipadb4ede9db/27/ipados/27: "The menu bar only appears when Windowed Apps or Stage Manager is turned on."; "Change the layout of windows on iPad", https://support.apple.com/guide/ipad/change-the-layout-of-windows-ipadfe7c65e9/27/ipados/27: tiling, dividers, Slide Over; "Work with multiple windows", https://support.apple.com/guide/ipad/work-with-multiple-windows-at-the-same-time-ipad08c9970c/27/ipados/27: "Resize a window: Drag the resize handle in the bottom-right corner".
  - Material 3, Breakpoints, https://m3.material.io/foundations/layout/applying-layout/window-size-classes: compact under 600dp, medium 600-839, expanded 840-1199, large 1200-1599, extra-large 1600 and up; "keep text between 40–60 characters per line".
  - Material 3, List-detail, https://m3.material.io/foundations/layout/canonical-layouts/list-detail: medium "1 (recommended) or 2" panes; expanded and up, 2.
  - Material 3, Supporting pane, https://m3.material.io/foundations/layout/canonical-layouts/supporting-pane: at compact and medium, below the main pane or as a bottom sheet; at expanded, "leading/trailing fixed 360dp".
  - Material 3, Bottom sheets, https://m3.material.io/components/bottom-sheets/guidelines: at expanded, "a bottom sheet can be swapped for a side sheet".
  - Obsidian Help, "Sidebar", https://help.obsidian.md/sidebar (source text: github.com/obsidianmd/obsidian-help, en/User interface/Sidebar.md): "On mobile and smaller tablets, the sidebars are collapsed by default".
  - The 2026-10-09 grounding, three files: `research/ipad-platform-rules-and-window-widths.md` (on an iPad `pointer` stays coarse with a trackpad attached; SwiftUI's inspector is a "trailing column in a horizontally regular size class" and a sheet in a compact one; the HIG's toolbar zones), `research/ipad-document-apps-real-screens.md` and `research/ipad-studio-apps-real-screens.md` (Logic Pro for iPad: "If the Browser is open and you tap the Inspector button, the Browser closes, and the inspector opens in the space"; Final Cut Pro for iPad's timeline handle; Files' "More button at the top of the sidebar").
  - Where they differ: at 600-839 Material recommends one pane; Apple sets the size class by the window ("The system sets size classes based on the device type, window configuration, and multitasking state", HIG Layout) and keeps a sidebar until the window is too narrow for it (the Sidebars page's Mail example). Where an iPad window of 600-839 falls in Apple's classes is shown in the HIG's table image, which this pass could not read; it is not found. This record follows Apple at 600-839 for the project's list (the page keeps a 40-60 character line beside a 280px sidebar when the window is 768 wide, a check to make in the look pass), and, since 2026-10-09, Apple for the panels too: the Inspector is a trailing column while the page keeps its line, where Material would hold it as a sheet until 840. With a mouse the desk from 840 is kept exactly as it is (the standing ruling; ADR 0110 AC-0.1): Material's 360px supporting pane at expanded is what the desk's right dock already is. Apple's iPad edge swipe for the sidebar is not followed: in Safari the leading-edge swipe belongs to the browser.
- **Date:** 2026-09-25

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | other control | — (the sidebar: the project's list, the tree, with the open document highlighted) | the Navigator, at every width from 600 |
| 2 | button | — (the sidebar button at the top bar's leading end; accessible names "Hide navigator" and "Show navigator") | hides or shows the sidebar |
| 3 | other control | — (the page, between the sidebar and any panel) | the manuscript |
| 4 | button | — (the Inspector button at the top bar's trailing end, in the tablet arrangement; accessible name "Show properties", marked expanded while the Inspector is open) | shows or hides the Inspector: a column beside the page when the page keeps its line, a sheet when it does not |
| 5 | other control | — (the divider between panes, where the desk has a resizer) | drag to resize, from 600 up, as on the desk |
| 6 | other control | — (the sidebar's head: the project's name, and a More button, accessible name "More") | the project's own menu, where the desk has the project bar |
| 7 | button | Hand off | the top bar's one primary act, after More |

## Steps

1. The person opens a project on an iPad mini or an 11-inch iPad, in any window between 600 and 839 wide (a portrait screen, half of a tiled screen). The sidebar shows the tree beside the page.
2. The person taps Hide navigator (2). The sidebar slides away and the page takes the width.
3. The person taps the Inspector button (4). On an upright 11-inch iPad (834 wide) the Inspector opens as a column at the trailing edge and stays; the sidebar's button then lays the sidebar over the page with a dim, and a pick, a tap on the dim or Escape closes it. On its side (1194 wide) both stay. In half of a 13-inch screen (678 wide) the Inspector rises as a sheet over the page.
4. The person narrows the window below 600 (tiling, Slide Over, a resized window). The layout becomes the phone's: the page alone, Back to the project's list, the panels as sheets. Widening it restores the sidebar and what was open.

## Sizes, states and gestures

| Window width | Layout | Navigator | Inspector, Shelf | Menus |
|---|---|---|---|---|
| under 600 (M3 compact) | the phone's stack | its own screen | sheets | a More per screen |
| 600-706 | sidebar and page | sidebar, shown by default, hides from its button | the Inspector a sheet; the Shelf docked under the page | the top bar's More; the project's More in the sidebar's head |
| 707-938 | sidebar or Inspector beside the page | over the page from its button while the Inspector is open | docked; the Shelf under the page | the same |
| 939 and up, a finger first | sidebar, page and Inspector | docked | docked | the same |
| 840 and up, a mouse first | the desk, exactly as today | the desk's left dock | the desk's right dock and Shelf | the desk's menu bar and status bar |

The widths 707 and 939 are the default panel widths (232 and 322) and the page's 45-character floor (385 at 18px, `besideWidth.ts`); they move with the writer's own widths and text size.

- The shape follows the width, live, through `useCompactShell.ts`'s window class and its arrangement (phone, tablet, desk).
- Touch affordances (44px targets, controls shown without hover, long-press menus) follow a coarse pointer at any width, as `mobile.css` does. An iPad with a trackpad still reports a coarse first pointer and no hover (`research/ipad-platform-rules-and-window-widths.md`), so it keeps the tablet arrangement.
- With a hardware keyboard, the desk's shortcuts work where the browser passes them to the page. Which ones Safari on iPad keeps for itself was not found.
- The iPad's own menu bar, where it shows at all, is Safari's, not the studio's (iPad User Guide). The studio's own menu bar is in the page only on the desk (840 up, a mouse first).

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 2 | "Hide navigator" / "Show navigator" (`NavigatorDock.tsx:223`; `commands.ts:2185`) | the studio's words for the Navigator, where the platforms say Sidebar | ADR 0039 |
| 4 | "Show properties" (`commands.ts:2194`) | the studio's word for the Properties container | ADR 0039 |
| 7 | "Hand off" on the bar | the HIG gives a toolbar one primary action at its trailing end; the desk's project bar gives Hand off its one filled button, and the phone's bars end in their screen's act (ADR 0247 point 2) | ADR 0247 point 8 |
| — | the Shelf is not drawn while the on-screen keyboard is up | no grounded app has a text keyboard and a bottom panel at once; the page would keep three lines | ADR 0247 point 8 |
