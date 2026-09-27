# The navigation stack: going in, and coming back

_A pattern record (ADR 0237), written from the platforms' own pages and the products' own help. Pass A of the mobile grounding, 2026-09-25. Provenance: Opus 5.5 · subagent · 2026-09-25._

- **Pattern:** on a phone, a person taps a row in a list and the row's content fills the screen, with a Back control at the top leading corner. Back, or the system's own back gesture, returns to the list where it was left. Each level is one full screen: the library, then a project, then a document.
- **Sources:**
  - Material 3, Lists, https://m3.material.io/components/lists/guidelines: "Lists should extend edge-to-edge in compact windows. Selecting a list item should open a page with the details."
  - Material 3, List-detail, https://m3.material.io/foundations/layout/canonical-layouts/list-detail: "Compact (0-599) | 1 pane"; "Back button: Appears in detail view only for single-pane layouts"; "Selected state: Appears only in list view for two-pane layouts".
  - Material 3, Gestures, https://m3.material.io/foundations/interaction/gestures: "On Android, a person can swipe left or right on certain components as a way to navigate to a previous destination. This gesture is called predictive back." "Before completing the swipe, the person can decide to continue to the previous view or stay in the current view."
  - Apple HIG, Split views, https://developer.apple.com/design/human-interface-guidelines/split-views: "Prefer using a split view in a regular — not a compact — environment." "In a compact environment, such as iPhone in portrait orientation, it's difficult to display multiple panes without wrapping or truncating the content".
  - Apple HIG, Toolbars, https://developer.apple.com/design/human-interface-guidelines/toolbars: "Use the standard Back and Close buttons… don't use a text label that says Back or Close"; "keep the title under 15 characters".
  - Apple HIG, Designing for iOS, https://developer.apple.com/design/human-interface-guidelines/designing-for-ios: "it's especially important let people swipe to navigate back or initiate actions in a list row."
  - Apple HIG, Gestures, https://developer.apple.com/design/human-interface-guidelines/gestures: "people expect to find a Back button in a top toolbar… many apps also offer a shortcut gesture — such as swiping from the side".
  - Apple HIG, Lists and tables, https://developer.apple.com/design/human-interface-guidelines/lists-and-tables: "a table that helps people navigate through a hierarchy persistently highlights the selected row to clarify the path people are taking."
  - Pages for iPhone, "Create a document", https://support.apple.com/guide/pages-iphone/create-a-document-tan85812a11d/15.3/ios/1.0: "If a document is open, tap [the Back button] in the top-left corner to go to the document manager." "When you're finished, tap [the Back button] to close the document and return to the document manager."
  - Apple Notes for iPhone, "Delete and recover notes", https://support.apple.com/guide/iphone/delete-and-recover-notes-iph904eee369/27/ios/27: "In the folder list, tap Recently Deleted." (folders, then a folder's notes, then a note: three levels).
  - Safari for iPhone, "Browse the web", https://support.apple.com/guide/iphone/browse-the-web-iph1fbef4daa/27/ios/27: in the compact layout "At the bottom, from left to right, are the Back button, Page menu button, search field, Reload button, and More button."
  - Obsidian Help, "Mobile app", https://help.obsidian.md/mobile (source text: github.com/obsidianmd/obsidian-help, en/Getting started/Mobile app.md): the back and forward chevrons of the navigation bar are greyed when there is nowhere to go.
  - Where they differ: Material draws back as a system gesture and an arrow; Apple draws a chevron with the previous screen's title and a swipe from the leading edge. This record follows both at once, as a web app must: the studio's Back control is drawn at the top leading corner, and every push writes one browser history entry, so Safari's own Back button, Android's back gesture and predictive back all go back one screen.
- **Date:** 2026-09-25

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | button | — (a leading chevron; the previous screen's title beside it when it fits; accessible name "Back to [previous title]") | goes back one level, to the list scrolled where it was left |
| 2 | heading | [this screen's title: "Projects", the project's name, the document's name] | names where the person is; on a list screen it is a large title that shrinks into the bar on scroll (HIG Toolbars: "Use a large title to help people stay oriented") |
| 3 | other control | — (the list of rows, edge to edge) | each row pushes its content as the next screen |
| 4 | other control | — (a row's trailing chevron, on rows that push) | shows that the row opens a screen, not an action (HIG Lists: disclosure indicator) |
| 5 | other control | — (the selected row's highlight, kept on the list when the person comes back) | shows the path taken (HIG Lists) |
| 6 | other control | — (the system back: Android's back gesture and predictive back; Safari's Back button; a swipe from the leading edge where the browser gives it) | the same as 1 |

## Steps

1. The person taps a row. The row's screen slides in from the trailing edge and fills the screen, with Back (1) at the top leading corner and the row's title (2).
2. The person taps Back, or uses the system back. The screen slides out and the list shows again at the same scroll position, the row still highlighted.
3. On a document screen, Back returns to the project's list; on the project's list, Back returns to the library.

## Sizes, states and gestures

- Back and every row: at least 44×44 pt (HIG Accessibility table, "Default control size" for iOS and iPadOS); Material asks "a minimum 48x48dp target area" (M3 Toolbars). A row of 48px meets both.
- The bar holding Back and the title sits under the top safe area (`env(safe-area-inset-top)`); `viewport-fit=cover` is already set (`index.html:28`).
- Back is never greyed on a pushed screen; on the root (the library) it is absent.
- Gesture: the system back (M3 predictive back; Safari's Back). The studio adds no gesture of its own; a leading-edge swipe inside a browser belongs to the browser.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | "← Library" (the desktop's `BackControl`, a text label) on the document screen's parent only | the desktop control already names its target; on a phone the chevron carries the previous title the same way (HIG: no bare "Back" label) | ADR 0147 (the one back control); the chevron form is this record's |
| 3 | on the project's list the rows keep the desktop tree's inline disclosure for groups (Sections, Packaging, Deliverables, Cuts, Versions); only a document, a view or a material pushes | the tree is deeper than two levels; Notion keeps inline toggles on mobile ("Tap on the toggle next to any page in the 🏠 tab… to reveal pages nested in other pages", https://www.notion.com/help/workspaces-on-mobile) | this record, Pass A 2026-09-25 |
| 6 | every push is one browser history entry, and going back to one never moves the page | a web app's back is the browser's; without an entry, Safari's Back and Android's back gesture leave the studio. Left on, the browser's scroll restoration puts the page back where it stood when the entry was left, undoing a jump made from a sheet as the sheet closes | this record, Pass A 2026-09-25; the page, P2A 2026-09-28 |
| 3 | Trash | the library list's last row, which pushes the Trash as its own screen, as Notes keeps Recently Deleted last in its list of folders; the desk's word and its one fixed way in (`LibraryPage.tsx`) | ADR 0141 for the word and the one way in; this record for the row |
| 3 | Trash, [count] | the Trash row's accessible name: its word and the count the row shows | ADR 0141 |
| 1 | — (the chevron alone; accessible name "Back to [previous title]") | on a phone the bar holds the title, a standing icon, More and the screen's primary act in 48px; the previous title beside the chevron crowded the title out. The tablet keeps the title beside it until its own design | the phone design's §1.5 and §3.1 (ADR 0247) |
| 2 | [name], [count] | the bar's standing icon with a count (the document's open comments, only while there are any): its name and the count it shows, as the Trash row's is | the phone design's §1.5 (ADR 0247) |
