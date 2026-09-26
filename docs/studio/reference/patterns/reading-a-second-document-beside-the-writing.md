# Reading a second document beside the writing, on a phone and a tablet

_A pattern record (ADR 0237), written from `TEMPLATE.md` on 2026-09-25 by Pass C of the mobile grounding (Opus 5.5, a subagent). It is the phone and tablet form of `docs/studio/reference/patterns/the-reading-pane-beside-the-editor.md` (the desk's record, cited below as "the desk's record") for the one-material reader of ADR 0244 point 3 (unit MB-1, planned; today `MaterialReader.tsx` 1466-1669, `materials.css` 732-764). The desk's pane is unchanged (ADR 0110, AC-0.1). Journey: `../journeys/reading-a-material-beside-the-writing-on-a-phone.md`. Draft for the main session._

- **Pattern:** Keeping one reference document in view while writing, when the screen is too narrow for two panes: the document in a sheet over part of the writing, whose height the person sets, with the writing still usable; at a tablet's regular width, the desk's pane beside the writing.
- **Sources:** all read on 2026-09-25. **No writing app documents a second document beside the writing on a phone** (Ulysses: its split view is iPad and Mac only; Obsidian mobile: one note at a time, switched from the tab counter; Notion: "There are no columns on mobile"; Scrivener for iOS: not found; Word, Google Docs, iA Writer, Zotero, LiquidText: not found; `../mobile-instruments-evidence-2026-09-25/second-document-beside.md`). The record is therefore built from the platforms' own layout guidance, which names this case: **Material 3's supporting pane is primary** (its definition is this record's: secondary content "only meaningful in relation to the primary content"), **Apple's nonmodal sheet** gives the phone form (its own example is Notes), and Ulysses and iPadOS give the tablet's windows. **Where they differ:** Material says the supporting pane at Compact "should appear below the focus pane" and that "A bottom sheet can be useful"; Apple says "Prefer using a split view in a regular — not a compact — environment" and offers the nonmodal sheet. The record follows both: below the writing, as a sheet.
  - Material Design 3, "Supporting pane": https://m3.material.io/foundations/layout/canonical-layouts/supporting-pane (as Pass A saved it, Pass A's capture `m3-supporting-pane.txt` (not filed)): "Use the supporting pane layout when the secondary content is only meaningful in relation to the primary content"; at Compact and Medium below the focus pane, flexible width; at Expanded, leading or trailing, "Fixed (360 dp)"; "The supporting pane should appear below the focus pane. A bottom sheet can be useful for keeping focus on the primary pane while providing access to supporting information."; use cases include "Document editing and commenting".
  - Material Design 3, "List-detail" (Pass A's `m3-list-detail.txt`): at Compact "Only one view is visible at a time, either list or detail"; the back button "Appears in detail view only for single-pane layouts".
  - Material Design 3, "Window size classes" (Pass A's `m3-window-size-classes.txt`): Compact under 600dp, Medium 600 to 839dp, Expanded 840dp and up.
  - Apple HIG, "Sheets": https://developer.apple.com/design/human-interface-guidelines/sheets ("In iOS and iPadOS, a sheet can be either modal or nonmodal. When a nonmodal sheet is onscreen, people use its functionality to affect the parent view without dismissing the sheet. For example, Notes on iPhone and iPad uses a nonmodal sheet"; the detents "large" and "medium … about half of the fully expanded height"; "Include a grabber in a resizable sheet"; people "can also tap it to cycle through the detents"; "People expect to swipe vertically to dismiss a sheet").
  - Apple HIG, "Split views": https://developer.apple.com/design/human-interface-guidelines/split-views ("Prefer using a split view in a regular — not a compact — environment. … In a compact environment, such as iPhone in portrait orientation, it's difficult to display multiple panes without wrapping or truncating the content").
  - Apple, "Multitask on iPad with iPadOS 26": https://support.apple.com/en-us/125309 (two apps side by side by dragging one "to the left or right edge of the screen"; "tap and hold the app icon, then tap New Window"; Slide Over "for maintaining quick access to reference content"); Apple, "Change the layout of windows on iPad": https://support.apple.com/guide/ipad/change-the-layout-of-windows-ipadfe7c65e9/ipados ("Drag the divider between two side-by-side windows to adjust their size at the same time").
  - Ulysses Help, "Split View": https://help.ulysses.app/en_US/dive-into-editing/split-view (iPad: "Touch and hold the sheet in the sheet list and select 'Open in New Window.'"; no iPhone section).
  - Obsidian Help, "Mobile": https://obsidian.md/help/mobile ("you can manage open tabs from the tab counter in the Navigation bar"; "On mobile and smaller tablets, the sidebars are collapsed by default").
  - Android Developers, "Activity embedding": https://developer.android.com/guide/topics/large-screens/activity-embedding (below the split width the secondary activities "are stacked on top of the activities in the primary pane"; `splitMinWidthDp="840"`).
- **Date:** 2026-09-25

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | other control | — | The sheet, below the writing, at the medium detent, "about half of the fully expanded height" (Apple); nonmodal: the writing above stays usable "without dismissing the sheet" (Apple; Material: "keeping focus on the primary pane"). |
| 2 | other control | — | The grabber at the sheet's top: drag it between the medium and large detents, or tap it "to cycle through the detents" (Apple). |
| 3 | heading | [the document's title] | The sheet's header, fixed while the body scrolls (the desk's record, row 1). |
| 4 | button | — (a close icon) | Closes the sheet; a vertical swipe down closes it too (Apple: "People expect to swipe vertically to dismiss a sheet"; the desk's record, row 2). |
| 5 | button | — (an icon: a square with an arrow) | Opens the same document in full, as its own screen with a back button (the desk's record, row 3; Material list-detail: the back button "Appears in detail view"). |
| 6 | text | [the document's body] | The document, one scroll inside the sheet (the desk's record, row 4). |
| 7 | other control | — | At Expanded width, 840dp and up: the pane beside the writing, "Fixed (360 dp)" by default, on the trailing side, with a divider (Material; the desk's record, row 5). |
| 8 | menu item | Open in New Window | On iPad: a second window of the app, beside the first (Ulysses; iPadOS "New Window"). |
| 9 | other control | — | On iPad and Android: the system's own side-by-side windows, resized by "the divider between two side-by-side windows" (Apple); Slide Over "for maintaining quick access to reference content". |

States: closed; open at the medium detent; open at the large detent; open in full. At Compact (under 600dp) the sheet; at Medium (600 to 839dp) below the writing, the same sheet docked; at Expanded (840dp and up) the pane beside. A window resized across a line keeps the document open and moves it between sheet and pane.

Not in the record, because no source has it: reading in the sheet while typing into the writing with the keyboard up (every writing app read switches documents instead); a second studio window on iPad from a home-screen web app (not found).

## Steps

1. The person asks for the document from the list's row menu or the page's More menu. The sheet rises to the medium detent with the document's title and body; the writing stays above it.
2. They scroll the document in the sheet; the writing does not move.
3. They drag the grabber up (or tap it). The sheet takes the large detent.
4. They tap into the writing. The sheet stays; the keyboard comes up and the sheet drops to its lowest height so the caret stays in view (the studio's rule; see Differences).
5. They tap the open-in-full icon. The document is its own screen with Back. Back returns to the writing with the sheet as it was.
6. They swipe the sheet down. It closes.

On a tablet at regular width: steps 1 and 2 happen in the pane beside the writing; the divider sizes it.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | the material's sheet; its way in: View ▸ "Materials beside the [Script]" and the row menu's "Read "[title]" beside the [Script]", reached on a phone from the document's More menu and the Materials row's long-press menu | The desk's words and doors; the phone's menus are Pass A's records | the desk's record; ADR 0244 point 3 |
| 3 | [the material's title] and the material's menu | ADR 0244: "the pane's header (the material's title and its menu) stays fixed" | ADR 0244 point 3 |
| 4 | the desk's close control, `aria-label="Close the materials pane"` | One close, the desk's; plus the swipe on a phone | the desk's record |
| 5 | Open in full | The desk's words | the desk's record, row 3 |
| 6 | the material read as a page; "Edit" as an act | ADR 0244: "Editing a material's text is an act ("Edit")" | ADR 0244 point 3 |
| 1 | the sheet drops to its lowest height while the keyboard is up | No source shows reading and typing at once on a phone; the rule follows from Apple's nonmodal sheet and the keyboard's height | open point for the owner |
| 7 | the desk's pane and its window splitter (`the-window-splitter.md`) at 840dp and up; the splitter moves Material's 360dp default | ADR 0244: "The divider is the APG window splitter" | ADR 0244 point 3 |
| 1, Medium | the sheet docked at the medium detent, not the fixed 60% stack | The stack the phone width keeps below 37.5rem until this sheet is built has no divider and a fixed height (`materials.css`); on a desk the pane no longer stacks, a side dock gives way (`the-reading-pane-beside-the-editor.md` row 8); the grabber gives the height the desk's splitter gives | ADR 0244 point 4 (one scroll per pane) |
| linked passage | the sheet opens at the words with one tap; the writing stays where it is | ADR 0244: "A passage linked from a material opens in the pane at its words with one click (Zotero's "Show on Page")" | ADR 0244 point 5 |
| which material | the one read last, per document | ADR 0244: "it stays with its document" | ADR 0244 point 3 |
| Arabic | the body keeps its paragraphs' direction; the sheet rises from the bottom in both; at Expanded an Arabic interface would put the pane on the left (trailing in right-to-left) | ADR 0175; Material: "leading or trailing"; the chrome stays English until D11 | CHARTER principle 7 |
