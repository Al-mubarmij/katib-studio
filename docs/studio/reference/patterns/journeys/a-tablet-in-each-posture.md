# A tablet in each posture

_A journey record (ADR 0237), written from `TEMPLATE.md` by Pass A of the mobile grounding. Provenance: Opus 5.5 · subagent · 2026-09-26. The layouts are `../the-tablet-sidebar-and-split-layouts.md`. Rewritten 2026-10-09 to the tablet design (`../../tablet-design-2026-10-09/tablet-design.md`)._

- **Journey:** a writer works on a tablet: full screen in landscape and portrait, beside another app, in Slide Over, in a resized window, and with a keyboard and a trackpad attached.
- **Who walks it:** writers with an iPad or an Android tablet; roadmap row 44.
- **Primary product:** Apple's iPad apps as the HIG describes them (Mail's sidebar that collapses as its window narrows; Keynote's panes that hide), because the iPad's windowing is where widths change most.
- **Cross-checks:** Material's breakpoints, list-detail and supporting pane; Obsidian on smaller tablets.
- **Sources:**
  - Apple HIG, Layout: https://developer.apple.com/design/human-interface-guidelines/layout ("Keep functionality the same as size classes change"); Split views: https://developer.apple.com/design/human-interface-guidelines/split-views ("Account for narrow, compact, and intermediate window widths."); Sidebars: https://developer.apple.com/design/human-interface-guidelines/sidebars ("reducing the size of a Mail viewer window can automatically collapse its sidebar")
  - iPad User Guide, "Work with multiple windows": https://support.apple.com/guide/ipad/work-with-multiple-windows-at-the-same-time-ipad08c9970c/27/ipados/27 ("Resize a window: Drag the resize handle in the bottom-right corner of the window."); "Change the layout of windows": https://support.apple.com/guide/ipad/change-the-layout-of-windows-ipadfe7c65e9/27/ipados/27 (tiling, the divider, Slide Over); "Use the menu bar": https://support.apple.com/guide/ipad/use-the-menu-bar-ipadb4ede9db/27/ipados/27 ("The menu bar only appears when Windowed Apps or Stage Manager is turned on.")
  - Material 3, Breakpoints: https://m3.material.io/foundations/layout/applying-layout/window-size-classes; List-detail: https://m3.material.io/foundations/layout/canonical-layouts/list-detail; Supporting pane: https://m3.material.io/foundations/layout/canonical-layouts/supporting-pane
  - Obsidian Help, "Sidebar": https://help.obsidian.md/sidebar ("On desktop and larger tablets, the left sidebar includes the Ribbon.")
- **Date:** 2026-09-25

## The path

| # | Where | The person does | Meets | Record | Words |
|---|---|---|---|---|---|
| 1 | tablet | opens a project full screen in landscape | the tablet's workspace: one top bar and the toolbar, the sidebar, the page, and the Inspector beside it when opened | `../the-tablet-sidebar-and-split-layouts.md` | HIG: "Determine layout based on size classes, not device type or orientation." |
| 2 | tablet | turns to portrait, or tiles the studio beside another app | the same workspace; where the page cannot keep its line beside both, the Inspector the writer opened stays and the sidebar opens over the page from its button; under 707 the Inspector is a sheet | same record | HIG: "Account for narrow, compact, and intermediate window widths." |
| 3 | tablet | taps "Hide navigator" | the page takes the width | same record | HIG: "in Keynote, people can hide the navigator" |
| 4 | tablet | narrows the window below 600, or puts it in Slide Over | the phone's stack, with what was open still open | `../the-navigation-stack.md` | HIG: "reducing the size of a Mail viewer window can automatically collapse its sidebar" |
| 5 | tablet | widens it again | the sidebar from 600, then each panel beside the page as the room returns | same record | iPad: "Drag the resize handle" |
| 6 | tablet | attaches a keyboard and a trackpad | the same arrangement (an iPad's first pointer stays coarse); the desk's shortcuts where Safari passes them | same record | — |

**Counts:** no extra step at any width: the layout follows the window. Another document at 600-839: 1 tap in the sidebar; under 600: 2.

**Before (measured 2026-10-09):** 600 to 839, the sidebar with both panels as sheets; from 840 on an iPad the full desk, 182 points of bars, not following the keyboard.

## Variants

- **iPad menu bar:** where it shows (Windowed Apps or Stage Manager), it is Safari's; the studio draws no menu bar of its own on a tablet.
- **A trackpad on an iPad:** the first pointer stays coarse and hover stays none (`research/ipad-platform-rules-and-window-widths.md`); the touch sizes and the arrangement key on it.
- **Shortcuts Safari keeps for itself:** not found.
- **Android multi-window:** the same, by the window's width (Material).
- **In Arabic:** the sidebar would move to the right in an Arabic interface (HIG Right to left); with English chrome it stays at the left.

## Differences

| Step | Studio's step | Reason | Ruling |
|---|---|---|---|
| 2 | a sidebar at 600-839, where Material recommends one pane | Apple keeps a sidebar until the window is too narrow; the page keeps its line length beside it (a check for the look pass) | `../the-tablet-sidebar-and-split-layouts.md` |
| 1 | the desk unchanged from 840 with a mouse; a finger gets the tablet's bars at every width | the standing ruling keeps the desk as it is (ADR 0110 AC-0.1); an iPad on its side is 1024 to 1376 wide and is not a desk | ADR 0247 point 8 |
| 3 | no edge swipe for the sidebar | in a browser the leading-edge swipe belongs to the browser (ADR 0110 AC-5.4) | ADR 0110 AC-5.4 |
