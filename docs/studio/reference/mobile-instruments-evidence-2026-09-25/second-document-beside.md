# A second document read beside the writing — phone and tablet

**Model:** claude-sonnet-5 (exact model ID `claude-sonnet-5`)
**Date:** 2026-09-25

**Questions this file answers** (from the prompt):
1. The platforms — Apple HIG (split views, multitasking/windows on iPad including iPadOS 26, sheets and the medium detent on iPhone, and anything on showing two documents on iPhone); Material 3 adaptive design — the canonical layouts "supporting pane" and "list-detail" at compact width (does the supporting pane go below, become a bottom sheet, or a separate screen?) and at medium/expanded; Android multi-window and split-screen (developer.android.com); Material 3 "panes" pages.
2. For each app — Scrivener for iOS, Ulysses, Obsidian mobile, Apple Pages on iPad, Microsoft Word on iPad/Android tablet, Notion (iPad), iA Writer (iPad), Apple Notes (iPad), Google Docs on Android tablet, Zotero for iOS, LiquidText — on iPhone, iPad and Android phone/tablet: how a writer reads a reference or second document while writing, steps, words, tap counts. For the phone especially: what happens when two things cannot sit side by side (switching, a bottom sheet with a height, PiP, floating window, tabs).
3. What an app does with the reading pane when the tablet window is resized across a size class (iPad Split View / Stage Manager, Android multi-window): does the pane close, go to a sheet, or become a separate screen?

Grounded against the studio's own desktop record first: `docs/studio/reference/patterns/the-reading-pane-beside-the-editor.md` (ADR 0237, the desktop companion pane, `ReadBesidePane`/`MaterialReader.tsx`) and `docs/studio/research/research-materials-and-reference-readers.md` (Pass C's predecessor materials research). Read only, not modified.

---

## Question 1 — the platforms

### Apple HIG — Split views
**Source:** Apple Human Interface Guidelines, "Split views" — https://developer.apple.com/design/human-interface-guidelines/split-views — read via r.jina.ai proxy (direct fetch returns only the SPA shell), 2026-09-25.

- iPhone: "Prefer using a split view in a regular — not a compact — environment." In iPhone portrait, showing multiple panes at once causes legibility problems: "it's difficult to display multiple panes without wrapping or truncating the content."
- iPad: supports fluid resizing; designers should "Account for narrow, compact, and intermediate window widths" and keep navigation between panes logical across sizes.
- Hiding/revealing panes: "Consider letting people hide a pane when it makes sense," restored via "multiple ways to reveal hidden panes" (toolbar button, menu command, keyboard shortcut).
- **Showing two documents on iPhone: not mentioned.** The page contains no guidance for showing two panes/documents at once on iPhone; the one iPhone-specific line actively discourages it in compact/portrait.
- 2025 changelog line on the page itself: "Added iOS and iPadOS platform considerations" (dated June 9, 2025).

### Apple HIG — Sheets
**Source:** Apple Human Interface Guidelines, "Sheets" — https://developer.apple.com/design/human-interface-guidelines/sheets — via r.jina.ai proxy, 2026-09-25.

- iPhone: sheets are resizable via detents (large and medium). The medium detent gives "progressive disclosure of the sheet's content" — "about half of the fully expanded height" — recommended unless "a sheet's content is more useful when it displays at full height."
- iPad: "Prefer using the page or form sheet presentation styles in an iPadOS app" — these center the sheet's content on a dimmed background at a default size, rather than using detents the way iPhone does.
- **Two documents via a sheet on iPhone: not mentioned.** The page frames sheets as single-task (request info, short workflow, then return to the parent view), not as a second-document reading surface.

### Apple HIG — Multitasking (iPad windows)
**Source:** Apple Human Interface Guidelines, "Multitasking" — https://developer.apple.com/design/human-interface-guidelines/multitasking — via r.jina.ai proxy, 2026-09-25.

- "people can view and interact with the windows of several different apps at the same time"; "an individual app can also support multiple open windows."
- iPad now has both modes: "people can use iPad with either full-screen or windowed apps." In windowed mode, "app windows are resizable, and people can arrange them to suit their needs."
- Window controls: "window controls for common tiling configurations, entering full screen, minimizing, and closing windows." The frontmost window is shown by "coloring its window controls."
- Video/calls: "can also play in a Picture in Picture overlay."
- Apps should "adapt gracefully to different screen sizes" in windowed mode.
- 2025 changelog line on the page: page was "reorganized" with "added guidance for multitasking with multiple windows in iPadOS" (June 9, 2025) — this is the HIG's own trace of the iPadOS 26 windowing rework.
- The fetched excerpt did not itself name "Split View," "Slide Over," or "Stage Manager" — those legacy iPadOS multitasking-mode names may have been superseded by the reorganized page's own "windowed apps" framing. Flagged rather than assumed; worth a direct re-check if an ADR needs the exact legacy-mode names.

### iPadOS 26 windowing and menu bar — what changed in 2025 (secondary sources, Apple's own iPadOS 26 pages not yet fetched)
**Sources (secondary — tech press, since Apple's own iPadOS 26 feature page was not independently fetched this pass):** AppleInsider, "iPadOS 26 is here with 'Liquid Glass' and Mac-like multitasking" — https://appleinsider.com/articles/25/09/15/ipados-26-arrives-with-controversial-liquid-glass-and-mac-like-multitasking; OSXDaily, "iPadOS 26 with Multitasking Improvements, Menubar, & New Liquid Glass UI" — https://osxdaily.com/2025/06/09/ipados-26-with-multitasking-improvements-menubar-new-liquid-glass-ui/. Read 2026-09-25.

- Design language: "Liquid Glass" shipped across iOS 26, iPadOS 26 and macOS Tahoe at WWDC 2025 — described as the biggest design overhaul since iOS 7 (secondary characterization).
- Menu bar: transparent, auto-hides; brings iPad functions previously reachable only by holding the Command key on a keyboard into a visible (if auto-hiding) bar at the top.
- Windowing: a reworked system "rebuilt from scratch" rather than reusing the old iPadOS 16 Stage Manager engine, built around window-prioritization that optimizes rendering by user activity; three window controls (close, minimize, resize); full-screen apps hide the traffic-light controls in the menu bar, tiled apps show them at the window's top right, and tapping the green control expands to full screen.
- **Not yet checked against Apple's own first-party iPadOS 26 page or the current HIG "Windows" page by exact name** — flagged below under Not found for a follow-up fetch if the studio needs Apple's own wording rather than press paraphrase.

### Material 3 — canonical layouts: "Supporting pane"
**Source:** Material Design 3, "Supporting pane" canonical example — https://m3.material.io/m3/pages/canonical-examples/supporting-pane/ — via r.jina.ai proxy, 2026-09-25. (The newer `/foundations/adaptive-design/canonical-layouts` overview page links out to this same content but renders only its shadow-DOM shell on a bare fetch; this `/m3/pages/canonical-examples/...` URL returned the full breakpoint text.)

- **Compact:** the supporting pane becomes **a bottom sheet**, not a separate screen and not simply "below" in the page flow: "A bottom sheet can be useful for keeping focus on the primary pane while providing access to supporting information."
- **Medium:** "The supporting pane should appear below the focus pane" — rendered as horizontal cards across the bottom of the screen (not a sheet — a fixed part of the page layout).
- **Expanded:** "The supporting pane should appear on the leading or trailing side of the focus pane" — a fixed 360dp pane beside the main content.
- So Material 3's own answer to "does the supporting pane go below, become a bottom sheet, or a separate screen at compact width" is: **a bottom sheet** at compact, **below** (inline, not a sheet) at medium, **beside** at expanded — three different shapes, not one shape scaled down.

### Material 3 — canonical layouts: "List-detail"
**Source:** Material Design 3, "List-detail" canonical example — https://m3.material.io/m3/pages/canonical-examples/list-detail/ — via r.jina.ai proxy, 2026-09-25.

- **Compact (0–599dp):** "a single-pane layout" where "only one view is visible at a time, either list or detail" — the detail pane **replaces** the list (a full navigation, not a sheet or an inline reveal); a back button returns to the list.
- **Medium (600–839dp):** either a single pane ("for information-dense content") or "a two-pane layout to browse collections and switch between items quickly" — the designer's choice, not fixed.
- **Expanded/Large/XL (840dp+):** "use a two-pane layout" — list and detail both on screen at once; the list shows a selected-state indicator instead of navigating away.
- So list-detail's compact answer is different in kind from supporting-pane's: **a separate screen/replacement** (list-detail) vs **a bottom sheet** (supporting-pane) — the two canonical layouts give two different compact-width answers for what looks like the same "show something extra beside the main content" problem, because they model different relationships (list-detail: the detail IS the content, of equal rank; supporting pane: the second thing is secondary to a primary pane).

### Material 3 — "Panes" (the underlying concept)
**Source:** Material Design 3, panes overview (fetched at `/foundations/layout/understanding-layout/panes`, redirected/rendered content) — via r.jina.ai proxy, 2026-09-25.

- A pane is "a layout container that houses other components and elements within a single app"; "a pane can be fixed, flexible, floating, or semi-permanent."
- A layout can hold 1–3 panes; "layouts typically transition from a single pane to two or three panes as window size increases" (per the WebSearch-surfaced summary of the same foundations material, corroborating the canonical-layout pages above).
- The fetched excerpt did not give pane-level breakpoint specifics beyond what the two canonical-layout pages already state — those two pages are the load-bearing source for the actual compact-width behavior, not this overview page.

### Android — multi-window and split-screen
**Source:** Android Developers, "Multitasking and multi-instance" and related large-screen pages — https://developer.android.com/guide/topics/large-screens/multitasking-and-multi-instance, https://developer.android.com/guide/topics/large-screens/multi-window-mode-and-multi-resume, https://developer.android.com/develop/adaptive-apps/guides/support-multi-window-mode — surfaced via WebSearch summary, not yet individually deep-fetched. Read 2026-09-25.

- Multi-window mode lets apps "share the same screen for multitasking" in three shapes: **split-screen**, **picture-in-picture**, or **free-form windowing**.
- Android 12+: all apps can enter multi-window mode regardless of whether they declare themselves resizable.
- Large screens (smallest width ≥ 600dp, i.e. medium/expanded window size class): for apps targeting API 31+, multi-window support is mandatory, and the system **ignores** manifest/runtime restrictions on orientation, aspect ratio and resizability — an app cannot opt out of being resized on a large screen the way it could opt out on a phone.
- `resizeableActivity="true"` lets an activity be launched into split-screen and desktop/free-form windowing; `"false"` opts the whole activity out of multi-window.
- **Activity embedding** is Android's own first-party mechanism for exactly this studio's shape: "enables apps composed of multiple activities to split activities within the same app task, such as for a list-detail layout on large screens, using configuration rules that determine whether activities are displayed side by side or stacked." This is Android's direct analogue to Material 3's list-detail canonical layout — implemented via activity/window rules rather than in-app panes.
- Not yet individually fetched: the exact split-screen entry gesture wording (drag from Recents / long-press app icon) and the phone-specific "can this run split-screen at all" cutoff — flagged below.
- **Apple's own first-party page**, "Multitask on iPad with iPadOS 26" — https://support.apple.com/en-us/125309 — fetched directly, 2026-09-25:
  - Windowed Apps is a feature you turn on: "Open the Settings app. Scroll down and tap Multitasking & Gestures. Select Windowed Apps."
  - Opening a second window of the same app: "tap and hold the app icon, then tap New Window" (for apps that support multiple windows, e.g. Safari, Notes).
  - Switching windows: "swipe up from the bottom of the screen, pause in the center of the screen and lift your finger, then tap a window."
  - Resizing: drag a corner, or "the handle in the bottom right corner of the window." Moving: "drag the top edge of the window to a new location."
  - **Side-by-side, the direct answer to "show two documents beside each other" on iPad**: "drag another app from the Dock, App Library, or Spotlight to the left or right edge of the screen to use them side by side" — a system-level drag gesture, not an in-app control; the divider between them is draggable to adjust proportions.
  - **Slide Over returns in iPadOS 26.2+** as a floating window: tap-and-hold the window controls, then "Enter Slide Over" — "this persistent window can be moved off-screen and recalled via edge swipes," explicitly useful "for maintaining quick access to reference content" (this is Apple's own closest built-in analogue to a companion reading pane, but it is an OS-level window, not an in-app pane, and it is a 2025-26-era addition on top of the windowing rework, not the original iPadOS 26 launch shape).
  - Menu bar: "Swipe down from the middle of the top of the iPad screen" reveals it.
- **Android — Activity embedding** (the closest Android analogue to Material 3's list-detail canonical layout, implemented at the window-management layer): "enables apps composed of multiple activities to split activities within the same app task, such as for a list-detail layout on large screens, using configuration rules that determine whether activities are displayed side by side or stacked" (from the developer.android.com Adaptive Apps guide, surfaced via search summary — not yet independently re-fetched in full; treat as provisional until a direct fetch confirms the exact wording).
- **Android multitasking page, direct fetch** — https://developer.android.com/guide/topics/large-screens/multitasking-and-multi-instance — 2026-09-25: "Apps can run side by side in split-screen mode or in separate, movable, resizable windows in desktop windowing." PiP: "play videos in interactive picture-in-picture mode with custom controls." The page does not state the exact user gesture to enter split-screen, nor does it state a phone/tablet availability cutoff — both **not found** on this page (see Not found, below).

---

## Question 2 — the apps

**Note on method:** this session's WebSearch budget was exhausted early in this pass (a shared per-session cap, reported by the tool itself after ~7 calls). Every finding below Question 1 was found by WebFetch alone — sitemaps, App Store/iTunes lookups, and guessed help-site URLs confirmed by fetching them, never invented. Where a guess did not resolve, it is logged under Not found rather than silently dropped.

### Scrivener — iOS (iPhone and iPad)
**Sources:** Scrivener's own iOS knowledge base index — https://scrivener.tenderapp.com/help/kb/ios — fetched 2026-09-25 (full article list, 14 titles); Apple's iTunes Search API (first-party, Apple's own app-metadata service) for the exact App Store listing — https://itunes.apple.com/search?term=scrivener&entity=software — 2026-09-25.

- **The iOS knowledge base (14 articles) has no article about split screen, Quick Reference, or viewing research/reference documents beside the manuscript on iPhone or iPad.** Its 14 titles are all sync, formatting, fonts, shortcuts, compile, lists/tables, known issues, and crash reporting — nothing about a reading-beside surface. One article title is itself telling: "Will All Desktop Features Be Added to Scrivener for iOS?" (content not fetched, but the question implies gaps against the Mac app persist).
- App identity confirmed: Scrivener, bundle id `com.literatureandlatte.scrivener.ios`, App Store track id `972387337`.
- **Verdict: not found** — Scrivener's own first-party iOS documentation does not describe a Copyholder, split-screen, or Quick Reference equivalent on iOS at all. The Mac app's Copyholder/split-editor mechanism (already recorded in the desktop pattern file) has no documented iOS counterpart in Scrivener's own KB. This is a real gap in Scrivener's own iOS docs, not a research miss — logged with the exact KB list as evidence.

### Ulysses — iPad, iPhone, Mac
**Source:** Ulysses Help, "Split View" — https://help.ulysses.app/en_US/dive-into-editing/split-view — fetched 2026-09-25 (found via the help site's own sitemap.xml, not a guess).

- **Platform support stated directly by the page: Split View works on iPad and Mac only.** The page contains no iPhone section and no iPhone instructions at all — Ulysses' own docs simply do not offer a split/beside view on iPhone.
- **iPad, showing Ulysses beside another app** (system-level, iPadOS's own Split View, not an in-app Ulysses feature): "Drag upwards from the bottom edge to show the Dock," then "Drag the icon of another app from the Dock to the left or right edge," and drop to activate side-by-side. Steps: 3 (reveal Dock, drag icon, drop) — reach not stated.
- **iPad, two Ulysses windows at once** (Ulysses' own multi-window support, requires the OS feature "Windowed Apps" on in Settings › Multitasking & Gestures first): either "Touch and hold the window controls and select your preferred option," or, from a specific sheet, "Touch and hold the sheet in the sheet list and select 'Open in New Window.'" This is the closest Ulysses analogue to "read a second sheet beside the one I'm writing" — it opens the SECOND sheet as its own full window, positioned by the OS's own windowing (not an in-app companion pane).
- **Mac, for comparison** (not this question's platform, but on the same page): "Right-click a sheet and select 'Open in Second Editor'" (or option-click) opens a genuine in-app split editor, with a small "rings" icon controlling Close/Swap Editors, Arrange (Left/Right or Top/Bottom), and Dim Second Editor; keyboard `⌘⌥→`/`⌘⌥←` switches focus between the two editors. Full-screen split: hold the green full-screen button, choose "Left of Screen" or "Right of Screen." **This in-app split-editor mechanism is Mac-only** — iPad gets the OS-level Split View / multi-window route instead, not an equivalent in-app split.
- **Verdict:** Ulysses' own answer for "two things at once" is platform-stratified by name: Mac has a real in-app split editor; iPad has multi-window (an OS-level feature Ulysses opts into); iPhone has neither, per the page's own silence.

### Obsidian — mobile vs desktop
**Sources:** Obsidian Help — Mobile (https://obsidian.md/help/mobile), Tabs (https://obsidian.md/help/tabs), iOS (https://obsidian.md/help/ios), Android (https://obsidian.md/help/android), Sidebar (https://obsidian.md/help/sidebar) — all fetched directly 2026-09-25 (found via `obsidian.md/help/sitemap.xml`, not guessed).

- **Splitting a tab group into two (Split right / Split down), Obsidian's own in-app "beside" mechanism, is documented ONLY on the desktop Tabs page** — "Right-click a tab and select Split right or Split down to create a new tab group with that tab," or drag a tab to an edge; resize by hovering "an edge of the tab group." **Neither the Mobile, iOS, nor Android help pages mention split at all** — not "not supported," simply absent from all three mobile-specific pages, across three separate fetches.
- **Mobile's own multi-note mechanism is tabs, not splits**: "you can manage open tabs from the tab counter in the Navigation bar" — a tab-switcher, not a second pane. The Mobile page's own framing: "Obsidian works similarly on mobile as it does on desktop, but has a few unique features such as widgets, toolbar, and quick action" (splits are conspicuously not named as one of the differences, nor confirmed as present).
- **The one place Obsidian's own docs draw a size-class line explicitly names "smaller tablets" as mobile-like**, not iPad-vs-iPhone or Android-phone-vs-tablet: the Sidebar page states "On mobile and smaller tablets, the sidebars are collapsed by default," revealed by "Swipe left or right," the left expand icon, or the Command palette's Toggle left/right. **"Desktop and larger tablets"** get the expand-icon-visible, drag-and-drop-into-sidebar treatment instead: "On desktop, you can drag a note from the File explorer or from an editor tab into the sidebar to open it there." So Obsidian's own line is not phone vs tablet vs desktop as three tiers, but a two-way split at a screen-size threshold that puts some tablets with phones and some with desktop — the documented wording never gives the exact dp/inch cutoff.
- **The iOS and Android platform pages themselves (widgets, Shortcuts, Share Sheet, Siri, Spotlight / Quick Settings tiles, app shortcuts) contain no mention of tabs, splits, or viewing two notes at once at all** — confirmed by direct fetch of both.
- **Verdict: not found** — Obsidian mobile (phone or tablet) has no documented in-app split/companion-pane for reading a second note beside the one being edited; the only multi-note mechanism documented on mobile is switching tabs one at a time via the Navigation bar's tab counter.

### Apple's own multi-window guide (applies to any iPad app that supports it, incl. Notes/Pages/Files)
**Source:** Apple Support, "Change the layout of windows on iPad" — https://support.apple.com/guide/ipad/change-the-layout-of-windows-ipadfe7c65e9/ipados — via r.jina.ai proxy, 2026-09-25.

- Open an app in a window: "Drag the app icon to the center of the screen."
- Split screen between two apps: "Drag an app icon to the right or left on top of a full-screen app."
- Replace one side: "Drag an app icon from the Dock or Home Screen on top of a window that's touching the right or left edge."
- Tile two windows side-by-side (from two already-open windows): "Drag one of the app windows from the top, hold it briefly, then swipe it quickly to one side."
- **The divider, confirmed in Apple's own words:** "Drag the divider between two side-by-side windows to adjust their size at the same time." Dragging the divider fully to one edge "make[s] one of the windows full screen" — i.e., dragging the divider to its limit is how a side-by-side pair collapses back to one app filling the screen; the page does not use the words "size class" but this is the resize-to-collapse behavior a Split View pair goes through.
- Preset tiling: tap a window to front it, then "Touch and hold the Window Controls button in the top-left corner to see a menu of layout options," then choose a preset; more options live under the Window menu's "Move & Resize."

**Source:** Apple Support, "Open multiple windows of an app" — https://support.apple.com/guide/ipad/open-multiple-windows-of-an-app-ipad8dfdf86b/ipados — via r.jina.ai proxy, 2026-09-25; Pages for iPad manual table of contents — https://support.apple.com/guide/pages-ipad/welcome/ipados — via r.jina.ai proxy, 2026-09-25.

- **Opening a second window of the same app** (this is how Notes gets "two notes side by side" — Notes has no dedicated split feature of its own; it rides this general iPadOS mechanism, and the Notes-specific guide pages found in the iPad manual's TOC — get-started, create-and-format, search — do not add a separate split feature on top of it): "Touch and hold the app icon for an app that supports multiple windows" (Mail, Notes, Safari, Files are named explicitly), then "Select 'New Window'" from the menu. Steps: 2 (touch-and-hold, tap New Window).
- Alternative routes: drag the app icon from the Dock onto an existing window of the same app, or "drag content out" (e.g. a Note) to a screen edge to open it in a new window.
- Seeing all open windows of one app: swipe up to the Dock or Home Screen, touch and hold the app, tap "Show All Windows," or use the "pill-shaped button" that appears when switching between an app's hidden windows.
- **Pages for iPad has its own "View pages side by side" (called "Two Pages View" in the UI), but it is NOT a second-document feature** — confirmed by direct fetch of https://support.apple.com/guide/pages-ipad/view-pages-side-by-side-tan85bb6afd9/ipados: "You can use Two Pages View to show two pages side by side as you work" — two pages of the SAME open document, reached via "the View Options button," then "Two Pages View." Steps: 2 (tap View Options, tap Two Pages View). To read a genuinely SEPARATE document beside a Pages document on iPad, a writer falls back to the general iPadOS multi-window/Split View mechanism above (opening a second Pages window, or another app's window) — Pages' own manual has no in-app companion-pane or reference-reading feature.
- **Verdict for Apple Notes and Apple Pages: not found as a dedicated feature** — neither app documents its own companion-reading pane; both fall back to the OS-level multi-window/Split View mechanism common to any iPadOS app.

### iA Writer — iPad
**Sources:** iA Writer Support, "Features" comparison table — https://ia.net/writer/support/basics/features — fetched 2026-09-25; iA Writer Support homepage — https://ia.net/writer/support — fetched 2026-09-25.

- The Features page holds "detailed feature tables for iPhone, iPad, Mac, and Windows across various categories (Editor, Language Support, Connectivity, Preview, Import/Export, Blogging, and Miscellaneous)" — **none of these categories or rows mention split-screen or simultaneous multi-document viewing**, per direct fetch.
- No dedicated article about split view or a second-document reading pane was found in the support site's listed articles (Library Navigation, Outline/"navigate-big-documents", Cloud Storage were the closest adjacent titles, none of which describe a companion pane).
- **Verdict: not found.** iA Writer's own support site does not document any in-app way to read a second document beside the one being written, on iPad or otherwise; a writer using iA Writer for this would rely on iPadOS's own Split View (system-level, same mechanism as above), not an iA Writer feature.

### Notion — iPad and mobile generally
**Sources:** Notion Help sitemap — https://www.notion.com/help/sitemap.xml — fetched 2026-09-25; Notion Help, "Notion for mobile" — https://www.notion.com/help/notion-for-mobile — fetched 2026-09-25.

- **The sitemap itself contains no URL mentioning "ipad," "tablet," "peek," or "split"** — Notion's help center has no page dedicated to any of these terms by name (checked directly against the full sitemap, not a guess).
- The "Notion for mobile" page's one relevant line: "There are no columns on mobile. Any column structure that you created on desktop will be collapsed to a single column" — the opposite of a companion pane: multi-pane layouts are explicitly flattened on mobile, not adapted into a sheet or a second screen.
- Side peek / Center peek / Full page (documented for desktop in the studio's own prior research pass, `research-materials-and-reference-readers.md` §2, sourced from third-party how-to guides since Notion's own help center doesn't cover the control by name even on desktop) is **not documented for mobile at all** — neither confirmed present nor confirmed absent by any first-party Notion page found this pass.
- **Verdict: not found**, for both the iPad-specific behavior of side peek and any mobile equivalent. Notion's own help center simply does not address this surface on mobile.

### Zotero — iOS (iPhone and iPad)
**Source:** Zotero's own iOS app documentation (zotero.org/support/ios path) — fetched 2026-09-25.

- The PDF reader is confirmed as a first-party feature: "Read PDFs and add highlight, note, image, and ink annotations," with annotations made on mobile syncing back to the desktop app's notes.
- **No sidebar is mentioned for the iOS app** — the fetched documentation does not describe a library sidebar, item pane, or any split layout inside the PDF reader.
- **iPad vs iPhone: the page does not distinguish them.** It refers to "iPad or iPhone" interchangeably across the features it lists (sync, item editing, collections, citation styles, notes, barcode/DOI camera scanning, Dark Mode) — no feature is called out as iPad-only or as behaving differently by device.
- **Verdict: not found**, specifically for "the PDF reader and its sidebar on iPad vs iPhone" as asked — Zotero iOS's own documentation neither confirms a sidebar exists nor draws any iPad/iPhone distinction; whatever reading-layout difference exists between the phone and tablet builds is not documented in Zotero's own materials found this pass.

### LiquidText — iPhone and iPad
**Source:** Apple's iTunes Search / Lookup API (first-party for what the App Store listing claims) for LiquidText, bundle id `--.LiquidText-PDF`, track id `922765270` — fetched 2026-09-25 (full description). LiquidText's own marketing site, https://www.liquidtext.net/ — fetched 2026-09-25 (nav only; a "How it works"/"Deeper Dive" guess 404'd, logged under Not found).

- **LiquidText is built explicitly around reading multiple documents connected to each other — this is its named category, not an edge case.** The App Store's own opening line: "a fast, natural way to review, gather, and organize information across all your documents and webpages." It was "Named 'Most Invovative iPad App of the Year' by Apple App Store" [sic Apple's own capitalization "Most Innovative"] — the product's own self-description centers iPad, though the App Store listing carries both `screenshotUrls` (iPhone, 8 images) and `ipadScreenshotUrls` (iPad, 8 images), confirming the app is shipped and screenshotted for both.
- **The core multi-document mechanism, in the app's own words:**
  - "Create a workspace and import all the documents and web pages you need" — a project is a workspace holding many source documents, not one document with one reference attached.
  - "Import unlimited number of documents into a project, view up to **3 at once**" (a paid-tier feature, marked `*`) — the only EXACT concurrent-document count found anywhere in this pass, across every app researched.
  - "Pinch a document to compare different distant pages side by side" — the signature LiquidText gesture: pinching the document brings two distant points in the SAME document together for reading, extended to cross-document comparison.
  - "Collapse text to see annotated parts side-by-side" and "Collapse text to view search result(s) side-by-side" — two more named ways of bringing two views into one screen by collapsing what's between them, rather than opening a second pane.
  - "Draw a line to connect ideas in different documents" and "Connect anything — draw live 'ink links' that span pages, documents, notes, and more" (paid) — the cross-document connection is a drawn line/ink-link, not a pane-opening action.
  - "Pull excerpts from all the documents in your project into the Workspace area" — a third area, distinct from "the document" and "the reading pane" binary the studio's desktop record uses: LiquidText's workspace is itself a persistent canvas of pulled excerpts and notes, always present alongside whichever source document is open.
  - Multi-device, cross-platform: "Use your tablet for freehand inking while viewing and keyboarding on your desktop" — LiquidText's own answer to "what if I need a bigger reading surface" is to treat a SECOND DEVICE as the second pane, not a mobile split/sheet mechanism.
- **No iPhone-specific behavior is stated anywhere in the fetched description** — the feature list makes no device distinction; the "view up to 3 at once" figure is not tied to iPad vs iPhone in the text found. **Verdict: not found**, specifically for what LiquidText does differently on iPhone vs iPad — the App Store listing (the only first-party source reached this pass) does not draw that line.

### Microsoft Word — iPad and Android tablet
**Sources attempted (all failed to resolve a dedicated page):** https://support.microsoft.com/en-us/office/use-split-view-or-multiple-windows-in-word-for-ipad-... (guessed slug, 404), https://support.microsoft.com/en-us/office/word-for-ipad-help-2b56bc70-... (guessed, 404), https://support.microsoft.com/en-us/office/word-for-ipad-and-word-for-iphone-quickstart-9520432e-fb59-476c-a2a9-93250906b0a9 (guessed, 404). Google Play Store listing for Word (`com.microsoft.office.word`) via r.jina.ai proxy — fetched successfully 2026-09-25.
- The Play Store description's only cross-device line: "Keep your documents looking great on any device" — **no claim of tablet-specific split-view, multi-window, or side-by-side document viewing anywhere in the listing.**
- **Verdict: not found.** Word's own iPad-specific help page could not be located this pass (WebSearch was unavailable for this app; every guessed Microsoft Support URL 404'd), and the Play Store listing itself — first-party for what the app claims — does not claim a second-document reading feature on tablet. The desktop "View Side by Side" feature (recorded in the studio's own `the-reading-pane-beside-the-editor.md`, sourced from Microsoft's own desktop support page) was not confirmed to exist, or not to exist, on iPad or Android tablet by any source reached this pass.

### Google Docs — Android tablet
**Sources attempted (all failed to resolve a dedicated page):** https://support.google.com/docs/answer/6363736 (guessed, 404), https://support.google.com/docs/answer/9316611 (guessed, 404), a fetch of the Google Docs Editors Help Center homepage and its sitemap.xml (no android/tablet/split/window URLs found in the sitemap at all). Google Play Store listing for Google Docs (`com.google.android.apps.docs.editors.docs`) via r.jina.ai proxy — fetched successfully 2026-09-25.
- The Play Store description's only tablet line: "Create, edit, and collaborate with others on documents from your Android phone or tablet with the Google Docs app" — confirms the app runs on tablets, states **no** tablet-specific split-screen or multi-window feature.
- **Verdict: not found.** Google's own Docs Editors Help Center has no page indexed under "android," "tablet," "split," or "window" in its sitemap; the Play Store listing does not claim a second-document reading feature. No first-party source reached this pass documents how a writer using Google Docs on an Android tablet reads a second document beside the one being edited — the reasonable inference (untested, not asserted as fact) is that this falls entirely to Android's own OS-level split-screen/multi-window feature (Question 1, above), the same way Apple Notes and Pages fall to iPadOS's Split View, but no Google-authored source confirms this for Docs specifically.

---

## Question 3 — resizing across a size class

### Apple — the HIG leaves this to the app, explicitly
**Sources:** Apple HIG, "Layout" — https://developer.apple.com/design/human-interface-guidelines/layout — via r.jina.ai proxy, 2026-09-25; Apple Support, "Organize windows with Stage Manager" — https://support.apple.com/guide/ipad/organize-windows-with-stage-manager-ipad1240f36f/ipados — via r.jina.ai proxy, 2026-09-25.

- Apple's own size-class model: "Each dimension — horizontal and vertical — is represented by one of two size classes: compact or regular," and layout should be driven by these, not device type: "Determine layout based on size classes, not device type or orientation."
- The HIG's own general adaptivity principle: "you can change the amount of functionality that's visible onscreen as the amount of space changes," suggesting an app might "switch from a tab bar to a sidebar or expose functionality that might otherwise be grouped into an overflow menu" as space changes — a general pattern (more chrome revealed as space grows), not a specific rule for a companion reading pane.
- Overall rule: "Keep functionality the same as size classes change, and keep layout changes recognizable and familiar to the platform."
- **The HIG does NOT prescribe whether a secondary pane closes, becomes a sheet, or becomes a separate screen when the window narrows — this is confirmed as a genuine, explicit gap, not a missed fetch**: the page discusses adapting "the amount of functionality visible," never a specific transform rule for a split/companion pane the way Material 3 does for its canonical layouts. The choice is left to the app.
- Stage Manager's own support page (window grouping, drag-to-recents, minimize-removes-the-window-from-its-group) says nothing about what happens inside an app's own UI when Stage Manager resizes its window smaller — again, left to the app.
- **This is itself a finding, not a null result**: Apple's platform guidance for "what happens to a pane on resize" is a general principle (adapt visible functionality, stay recognizable) rather than a specific mechanism — unlike Material 3 and Android's activity embedding (below), which both name an exact threshold and an exact resulting shape.

### Material 3 — the exact compact-width shape, already sourced in Question 1
Restating the load-bearing finding from Question 1 because it is this question's most direct answer: Material 3's two canonical layouts give **two different, both fully specified, answers**, because they model different relationships between the panes:
- **Supporting pane** (a secondary/subordinate relationship, closer to the studio's Materials companion pane): at compact width, the pane **becomes a bottom sheet** — "A bottom sheet can be useful for keeping focus on the primary pane while providing access to supporting information." Source: https://m3.material.io/m3/pages/canonical-examples/supporting-pane/.
- **List-detail** (a co-equal relationship): at compact width, the detail **becomes a separate, navigated-to screen that replaces the list**, with a back button to return — "only one view is visible at a time, either list or detail." Source: https://m3.material.io/m3/pages/canonical-examples/list-detail/.
- Material 3 gives no third option ("the pane closes outright, with no way back except reopening it") in either canonical layout — compact width always gets SOME route back to the hidden content (a sheet, or a back button), never a silent disappearance.

### Android — Activity Embedding: an exact, numeric threshold, and "stack" is the literal word used
**Source:** Android Developers, "Activity embedding" — https://developer.android.com/guide/topics/large-screens/activity-embedding — fetched directly, 2026-09-25.

- **The exact behavior on narrowing, in Android's own words**: "When device configuration changes reduce the task window width so that it is not large enough for a multi-pane layout... the non-placeholder activities in the secondary pane of the task window are stacked on top of the activities in the primary pane." **"Stacked" here means the secondary pane becomes the one full-screen activity on top — i.e., a separate screen, reached by (implicitly) navigating back to return to the primary pane** — the same shape as Material 3's list-detail compact behavior, not a bottom sheet.
- **The exact numeric threshold is documented, not left to guess-work**: `splitMinWidthDp="840"` is Android's own standard minimum width for a side-by-side split (matching Material 3's expanded breakpoint, 840dp, exactly — the two systems' numbers agree). A second, narrower-dimension threshold also exists: `setMinSmallestWidthDp(600)` — "the minimum value (in dp) that the smaller of the two display dimensions must have to enable a split regardless of the device orientation."
- Plain-language confirmation, same page: "activities are stacked one on top of the other. On large screens, activities are displayed side by side" — a binary, threshold-driven switch, not a gradual reflow.
- Configuration-change handling: "When the user puts an app into multi-window mode, the system notifies the activity of a configuration change" (`onConfigurationChanged()`), which is how an app becomes aware a resize crossed the threshold and should redraw.

### The three platforms' answers, side by side
| Platform / system | What happens to the secondary pane below the threshold | Exact threshold stated? |
|---|---|---|
| Apple HIG | Not prescribed — left to the app; general principle only ("adapt visible functionality, stay recognizable") | No — HIG names size classes (compact/regular) but no dp number for this specific case |
| Material 3, supporting pane | Becomes a bottom sheet | Compact breakpoint (0–599dp, per the breakpoints page cited in the studio's own desktop record) |
| Material 3, list-detail | Becomes a separate screen (detail replaces list; back button returns) | Compact breakpoint (0–599dp) |
| Android, Activity Embedding | Stacks — the secondary pane's activity becomes the one full-screen activity on top of the primary | `840dp` (`splitMinWidthDp`), or `600dp` smallest-width variant |

---

## Not found

A methodological note first: **this session's WebSearch tool was exhausted after roughly 7 calls** ("this session has used its web search budget (200 of 200 WebSearch calls)" — a shared cap across whatever else was running concurrently, not something this pass could control), so most of Question 2's app-by-app research had to proceed by WebFetch alone: sitemaps, the iTunes Search/Lookup API, Google Play listing fetches via the r.jina.ai proxy, and educated URL guesses confirmed (or refuted, by a 404) with a direct fetch. Two attempts at using a search engine's own results PAGE as a fetch target (Bing, DuckDuckGo) were tried as a workaround; Bing's proxy result came back generic/irrelevant (not the actual query results — likely blocked or geo-redirected) and DuckDuckGo returned a CAPTCHA challenge, which per this pass's own rules was not attempted to be solved or bypassed. Every "not found" below reflects a genuine gap in first-party sources reachable this way, not a skipped search.

- **Apple's own first-party iPadOS 26 feature/marketing page** (as opposed to the Support how-to guide, which WAS reached at support.apple.com/en-us/125309): `apple.com/ipados/ipados-26/` 404'd. Searches tried: direct URL guess, one WebSearch (before the budget ran out) that surfaced `apple.com/newsroom/2025/06/ipados-26-introduces-powerful-new-features-that-push-ipad-even-further/` and `support.apple.com/en-us/123074` as candidates — neither was fetched this pass. If Apple's own marketing-page wording (as opposed to the Support page's task-based wording) is needed for an ADR, fetch those two next.
- **Apple HIG's current page for iPad windows by name** — the fetched "Multitasking" page's excerpt did not itself use the words "Split View," "Slide Over," or "Stage Manager" (Apple Support's own task pages did use these names; only the HIG's own current wording is unconfirmed). Searches tried: one fetch of `developer.apple.com/design/human-interface-guidelines/multitasking` via the r.jina.ai proxy; a second, more targeted fetch (e.g. of a possible `.../windows` HIG page) was not attempted.
- **Scrivener for iOS: any first-party documentation of a Copyholder, split-screen, or Quick Reference equivalent.** Searches tried: the full 14-article iOS knowledge base index (fetched and listed in full above), the App Store listing via iTunes lookup (description not separately re-fetched beyond the search-result snippet). **This is very likely a true absence, not a research gap** — the KB's own title "Will All Desktop Features Be Added to Scrivener for iOS?" implies the gap is real and known even inside Literature & Latte's own docs.
- **Notion on iPad or mobile generally: side peek, center peek, or any companion-pane behavior.** Searches tried: the full Notion Help sitemap.xml (no ipad/tablet/peek/split URLs at all), the "Notion for mobile" page (one relevant line, quoted above, about columns collapsing). No page describing mobile peek behavior was found.
- **Zotero iOS: any sidebar in the PDF reader, and any documented iPad/iPhone difference.** Searches tried: the iOS app documentation page (fetched, quoted above). The page treats "iPad or iPhone" as interchangeable throughout and never shows a sidebar screenshot or describes one in words.
- **Microsoft Word on iPad and Android tablet: any dedicated help page for split view, multiple windows, or a reference-reading pane.** Searches tried (all 404): `support.microsoft.com/en-us/office/use-split-view-or-multiple-windows-in-word-for-ipad-b7fb3e79-e87d-4f8e-8b1a-8e12eb7c67b9`, `support.microsoft.com/en-us/office/word-for-ipad-help-2b56bc70-b48d-4c1c-9df9-4b7492bde36e`, `support.microsoft.com/en-us/office/word-for-ipad-and-word-for-iphone-quickstart-9520432e-fb59-476c-a2a9-93250906b0a9`. The Play Store listing (fetched) makes no tablet-specific claim.
- **Google Docs on Android tablet: any dedicated help page.** Searches tried (all 404): `support.google.com/docs/answer/6363736`, `support.google.com/docs/answer/9316611`; the Docs Editors Help Center's own sitemap.xml (fetched, no android/tablet/split/window URLs at all). The Play Store listing (fetched) makes no tablet-specific claim beyond confirming the app runs on tablets.
- **LiquidText: any iPhone-specific behavior distinct from iPad**, and its own "How it works" support/manual pages (`liquidtext.net/how-it-works` and `liquidtext.net/deeper-dive` both 404'd; only the homepage nav and the App Store description were reached). The App Store description (fetched in full) makes no iPhone/iPad distinction anywhere in its text.
- **Android: the exact user gesture to enter split-screen mode**, and any explicit phone-vs-tablet availability cutoff for split-screen itself (as opposed to the large-screen/Activity-Embedding guidance, which is tablet-focused by design). Searches tried: the Multitasking and multi-instance page (fetched, states split-screen/PiP/desktop-windowing exist but not the entry gesture or a phone cutoff) and one WebSearch before the budget ran out. `support.google.com/android/answer/9080996` (guessed) 404'd.
- **iA Writer: any split-view or companion-pane feature on iPad at all.** Searches tried: the Features comparison table (fetched, confirmed no such row across any category) and the Support homepage's article list (fetched, no matching article title).
- **Apple's own exact wording for what happens to an app's internal UI/panes when Stage Manager resizes its window smaller.** Searches tried: the Stage Manager support page (fetched in full via the proxy) — it covers grouping, dragging, and minimizing, not internal-pane behavior; this matches the HIG Layout page's own explicit silence on the same question (recorded as a finding, not a gap, in Question 3).

---

## Found along the way

- **The 840dp number appears twice, independently, and agrees**: Material 3's own breakpoint table (cited in the studio's desktop pattern record) puts "expanded" at 840dp+; Android's Activity Embedding names `splitMinWidthDp="840"` as its own standard default for when a split-pair layout is allowed. Two different Google-owned systems converge on the same number for "wide enough to show two things side by side" — worth citing together if a future ADR needs one canonical minimum width for the studio's own tablet companion pane.
- **Slide Over is back, in iPadOS 26.2, explicitly framed by Apple as a way to keep reference content visible**: Apple's own support page says the persistent floating window it re-introduced is useful "for maintaining quick access to reference content" — Apple's own language, unprompted, for exactly this pass's subject (a second document kept nearby while working on a first). This is a 2026-era addition on top of the original iPadOS 26 windowing launch (2025), not present at launch — worth flagging as the most current Apple-native precedent if the studio ever considers an OS-level (rather than in-app) companion surface.
- **LiquidText's "view up to 3 at once" is the single most concrete concurrent-document number found in this entire pass**, across every app and platform researched — no other source (Apple, Material 3, Android, or any other app) states a specific maximum count of documents visible together; everyone else describes a binary (one pane or two) or leaves it to the developer.
- **Obsidian's own docs split screen-size behavior along a line that does not match "phone vs tablet vs desktop" as three neat tiers** — its Sidebar page's "mobile and smaller tablets" vs "desktop and larger tablets" wording puts SOME tablets in each bucket, by an unstated exact threshold. This is a real precedent for the studio's own question of where its phone/tablet break should fall, and a caution against assuming "tablet" is a single, uniform bucket even in a tool the owner already checked against on desktop.
- **Ulysses is the one app in this whole pass whose own docs state, in so many words, that its in-app split feature is platform-exclusive** ("Split View functions on iPad and Mac only") — most other apps' gaps had to be inferred from absence; Ulysses says it outright.
- **Material 3's two canonical layouts (list-detail, supporting-pane) give two DIFFERENT, both fully specified, compact-width answers to what looks like the same problem** — this is the single most load-bearing finding for Question 3, and for the studio's own choice: whether the Materials pane is modeled as "supporting" (secondary, bottom-sheet on compact) or "list-detail" (co-equal, full-screen-replace on compact) is a real fork with real, named precedent on each side, not a detail to default without deciding.
- **Apple's own HIG explicitly declines to prescribe pane-resize behavior**, in contrast to Material 3 and Android, which both name an exact mechanism and (for Android) an exact number. If the studio wants an Apple-flavored precedent for what happens to its own companion pane at a narrow width, none exists to cite — the studio would be setting its own precedent, not following one.
