# The tab bar: moving between an app's top-level places

_A pattern record (ADR 0237). Pass A of the mobile grounding, 2026-09-25. Provenance: Opus 5.5 · subagent · 2026-09-25._

**Where the studio stands.** This record writes the pattern down so the studio can say why it does not use it. The built shell draws a bottom bar of four buttons over the containers of one open project: "Write", "Navigator", "Inspector" and "Shelf" (`MobileTabBar.tsx:31-36`). ADR 0110 AC-2.2 asked for five. The rules below rule that bar out, and they give the studio no other top-level section that needs one. The phone's shape is the navigation stack (`the-navigation-stack.md`). A tab bar returns only if the studio gains three or more top-level places a writer moves between (Material: "three to five destinations").

- **Pattern:** a bar at the bottom of the screen holds one button per top-level section of the app. Tapping one shows that section as it was left. The bar stays on every screen of every section.
- **Sources:**
  - Apple HIG, Tab bars, https://developer.apple.com/design/human-interface-guidelines/tab-bars (change log: June 8, 2026; December 16, 2025; July 28, 2025): "Use a tab bar to support navigation, not to provide actions."; "Make sure the tab bar is visible when people navigate to different sections of your app."; "Use the appropriate number of tabs required"; "Avoid overflow tabs."; "Don't disable or hide tab bar buttons, even when their content is unavailable."; "Include tab labels… Use single words whenever possible."; iOS: "A tab bar floats above content at the bottom of the screen."; it "can include a dedicated search tab at the trailing end".
  - Material 3, Navigation bar, https://m3.material.io/components/navigation-bar/guidelines: "three to five destinations"; "Navigation bars shouldn't be used for accessing single tasks, such as viewing one email."; labels "1-2 words"; "Don't swipe between destinations"; "Only use navigation bars for compact… and medium… breakpoints."
  - Material 3, Toolbars, https://m3.material.io/components/toolbars/guidelines: "The toolbar and navigation bar are both placed at the bottom of the window, so should not be shown at the same time. Show the navigation bar on primary pages, and toolbars on subsequent pages with actions."
  - Pages for iPhone, "Find a document", https://support.apple.com/guide/pages-iphone/find-a-document-tan4d7be9bf0/15.3/ios/1.0: the document manager has "Recents, Shared, and Browse" at the bottom; an open document has no bar.
  - Notion Help, "Notion workspaces on mobile", https://www.notion.com/help/workspaces-on-mobile: "a navigation bar that is always present": Home, Search, Inbox and a new-page button; while editing, "a toolbar appears above your keyboard".
  - Obsidian Help, "Mobile app" https://help.obsidian.md/mobile (source text: github.com/obsidianmd/obsidian-help, en/Getting started/Mobile app.md): "The navigation bar shows up when you're not editing"; its buttons are back, forward, the quick switcher, the tab count and "Open menu".
  - Where they differ: Notion keeps its bar on every page; Obsidian and Material take it away while a document is being worked on; Pages shows it only in the document manager. All three put app-level places in it (home, search, inbox, recents, shared), never the panels of one open document. This record follows that common ground.
- **Date:** 2026-09-25

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | other control | — (the bar, floating over content at the bottom, above the home indicator) | holds the section buttons |
| 2 | button | [one word per section: Pages "Recents", "Shared", "Browse"] | shows that section as it was left |
| 3 | other control | — (the selected section's filled icon and tinted label) | says which section is showing |
| 4 | button | — (search, at the trailing end, iOS only) | opens search across the app |

## Steps

1. The person taps a section's button. The section shows as it was left, and its button takes the selected state.
2. The person taps the selected button again. The section returns to its top (Material: reselecting scrolls to top).

## Sizes, states and gestures

- Each button's hit region is at least 44×44 pt (HIG) or 48×48dp (M3). The built bar is 52px tall (`--w-mobile-tabbar-h: 3.25rem`, `mobileTabBar.css`), with `env(safe-area-inset-bottom)` padding (`mobileTabBar.css:25`).
- No button is greyed or hidden while the bar shows (HIG).
- No swipe between sections (M3).

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | no tab bar in the phone shape | the studio's places are levels of one hierarchy (library, project, document), which the navigation stack serves; the built bar's buttons are panels of one project, which Material rules out ("single tasks") and Apple rules out ("not to provide actions": the Inspector and the Shelf act on the open page); Material forbids a navigation bar and a toolbar at the bottom together, and Pass B's bar above the keyboard is that toolbar | this record; conflicts with ADR 0110 AC-2.2 and AC-10.1, for the main session to rule |
| 2 | "Write", "Navigator", "Inspector", "Shelf" (built, `MobileTabBar.tsx:32-35`) | these are the desktop's panel names; none is a place a writer goes; "Deliverables" is missing, and on the hand-off the bar keeps "Write" selected (`reference/first-hand-phone-walk-2026-09-25.md`) | gone with element 1 |
