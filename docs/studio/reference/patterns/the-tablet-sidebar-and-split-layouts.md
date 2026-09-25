# The tablet's sidebar and split layouts

_A pattern record (ADR 0237). Pass A of the mobile grounding, 2026-09-25. Provenance: Opus 5.5 · subagent · 2026-09-25._

- **Pattern:** the width of the window, not the device, sets the layout, and the layout changes as the window is resized. Narrow: one pane at a time, as on a phone. Middle: the project's list as a sidebar beside the page, and panels as sheets. Wide (840 and up): the desk exactly as it is. A panel or the sidebar hides and shows from a button in the top bar. Nothing the studio can do is lost at any width; only what is on screen at once changes.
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
  - Where they differ: at 600-839 Material recommends one pane; Apple sets the size class by the window ("The system sets size classes based on the device type, window configuration, and multitasking state", HIG Layout) and keeps a sidebar until the window is too narrow for it (the Sidebars page's Mail example). Where an iPad window of 600-839 falls in Apple's classes is shown in the HIG's table image, which this pass could not read; it is not found. This record follows Apple at 600-839 for the project's list (the page keeps a 40-60 character line beside a 280px sidebar when the window is 768 wide, a check to make in the look pass), and Material for the panels (a sheet until 840). From 840 up the desk is kept exactly as it is (the standing ruling; ADR 0110 AC-0.1): Material's 360px supporting pane at expanded is what the desk's right dock already is. Apple's iPad edge swipe for the sidebar is not followed: in Safari the leading-edge swipe belongs to the browser.
- **Date:** 2026-09-25

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | other control | — (the sidebar: the project's list, the tree, with the open document highlighted) | the Navigator, at every width from 600 |
| 2 | button | — (the sidebar button at the top bar's leading end; accessible names "Hide navigator" and "Show navigator") | hides or shows the sidebar |
| 3 | other control | — (the page, between the sidebar and any panel) | the manuscript |
| 4 | button | — (the Inspector button at the top bar's trailing end, under 840 only; accessible name "Show properties") | shows the Inspector as a sheet; from 840 the desk's right dock does this |
| 5 | other control | — (the divider between panes, where the desk has a resizer) | drag to resize, from 840 up, as on the desk |

## Steps

1. The person opens a project on an iPad mini or an 11-inch iPad, in any window between 600 and 839 wide (a portrait screen, half of a tiled screen). The sidebar shows the tree beside the page.
2. The person taps Hide navigator (2). The sidebar slides away and the page takes the width.
3. The person taps the Inspector button (4). The Inspector rises as a sheet over the page. From 840 wide the desk's right dock holds it, as today.
4. The person narrows the window below 600 (tiling, Slide Over, a resized window). The layout becomes the phone's: the page alone, Back to the project's list, the panels as sheets. Widening it restores the sidebar and what was open.

## Sizes, states and gestures

| Window width | Layout | Navigator | Inspector, Shelf | Menus |
|---|---|---|---|---|
| under 600 (M3 compact) | the phone's stack | its own screen | sheets | a More per screen |
| 600-839 (M3 medium) | sidebar and page | sidebar, shown by default, hides from its button | sheets | a More per screen |
| 840 and up (M3 expanded and larger) | the desk, exactly as today | the desk's left dock | the desk's right dock and Shelf | the desk's menu bar and status bar |

- The shape follows the width, live, as `useCompactShell.ts` already does for 600 (`(max-width: 37.5rem)`); a second query, for 600-839, is new.
- Touch affordances (44px targets, controls shown without hover, long-press menus) follow a coarse pointer at any width, as `mobile.css` does. How an iPad with a trackpad reports its pointer to a page was not found; verify on a device.
- With a hardware keyboard, the desk's shortcuts work where the browser passes them to the page. Which ones Safari on iPad keeps for itself was not found.
- The iPad's own menu bar, where it shows at all, is Safari's, not the studio's (iPad User Guide). The studio's own menu bar stays in the page from 840 up, as on the desk.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 2 | "Hide navigator" / "Show navigator" (`NavigatorDock.tsx:223`; `commands.ts:2185`) | the studio's words for the Navigator, where the platforms say Sidebar | ADR 0039 |
| 4 | "Show properties" (`commands.ts:2194`) | the studio's word for the Properties container | ADR 0039 |
| — | today every width from 600 up gets the full desk, three docks and the menu bar (`useCompactShell.ts`, one query) | roadmap row 44 plans the tablet; this record is its grounding | for the main session, with row 44 |
