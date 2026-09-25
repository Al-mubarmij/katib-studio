# Reordering sections by drag

_A pattern record (ADR 0237), written from `TEMPLATE.md` on 2026-09-25 for moving one section by dragging its row in the tree, with the line that shows where it will land, and the keyboard's way (`ProjectTree.tsx:280-320, 445-471`, `projectTree.css:325-395`, `StudioProvider.tsx:4591-4607`, `document.ts:1140-1150`). Draft for the main session._

- **Pattern:** Moving one unit of a list to another place by dragging it: the unit lifts, a line moves between the others to show where it will land, the unit lands there on release, and the move can be undone. A keyboard pair moves it one place at a time.
- **Sources:** all read 2026-09-25.
  - Literature & Latte blog, "5 Ways to Move and Rearrange Files and Folders in the Scrivener Binder": https://www.literatureandlatte.com/blog/5-ways-to-move-and-rearrange-files-and-folders-in-the-scrivener-binder ("Click an item, drag it, and you will see a horizontal line; move that line between the items where you want to situate the document or folder you're dragging, then release the mouse button."; "If you drag an item into the wrong location, you can always undo the drag by pressing Command-Z (Mac) or Ctrl-Z (Windows)."; the Edit ▸ Move submenu; "When an item is selected, you can move it by pressing" Control-Command arrow keys).
  - Notion Help, "Writing & editing basics": https://www.notion.com/help/writing-and-editing-basics ("Hover over any block and use the ⋮⋮ icon that appears as a handle to drag it around."; "Blue guides will appear to show you where it will go."). "Keyboard shortcuts": https://www.notion.com/help/keyboard-shortcuts ("Hold cmd/ctrl + shift + arrow keys to move a selected block around.").
  - Microsoft Support, "Use the Navigation pane in Word": https://support.microsoft.com/en-us/office/use-the-navigation-pane-in-word-394787be-bca7-459b-894e-3f8511515e55 ("To move part of the document, select the heading and drag it to a new location.").
  - Obsidian Help, "Outline": https://obsidian.md/help/plugins/outline ("To rearrange sections in the note, click and drag the heading within the outline.").
  - WriterDuet Knowledgebase, "Move & Rearrange Scenes": https://www.writerduet.com/article/125-move-rearrange-scenes ("Click and hold the card (scene) you would like to move"; "Drag the card (scene) into the desired location."; "Drop the card (scene) in the desired location."; "The scene will move to its new location in the script, which you can see in Page view."; "Cards cannot be edited or rearranged in the mobile app or on mobile/tablet device web browsers.").
  - Ulysses Help, "Sheets & Groups": https://help.ulysses.app/567894-sheets-groups ("simply drag and drop the group, subgroup or sheet from the current position to the desired position."; "you can only rearrange the sheets within a group if the sort setting is set to Manually.").
  - Microsoft Learn, "Drag and drop" (Windows apps): https://learn.microsoft.com/en-us/windows/apps/develop/data/drag-and-drop ("ListViews support drag-based reordering out of the box … At minimum, you add the AllowDrop and CanReorderItems properties."; "During drag and drop, the drag UI provides a visual indication of the type of drag-and-drop operation that's taking place."; "If a user presses and holds an item and begins dragging it within 500 milliseconds, the item is dragged and the context menu is not shown."). "ListView and GridView": https://learn.microsoft.com/en-us/windows/apps/design/controls/listview-and-gridview ("ListView and GridView controls support dragging and dropping items within their own controls").
  - W3C WAI-ARIA APG, "Example Listboxes with Rearrangeable Options": https://www.w3.org/WAI/ARIA/apg/patterns/listbox/examples/listbox-rearrangeable/ ("Up" and "Down" buttons; Alt+Up Arrow, Alt+Down Arrow; "Live regions provide confirmation of completed actions"). "Tree View Pattern": https://www.w3.org/WAI/ARIA/apg/patterns/treeview/ (no drag and drop in the pattern).
  - Apple HIG "Drag and drop" and Material 3 "Lists": not read (the bodies did not render). An animation of the landing: on no page read; not found.
  - **Where they differ:** the handle. Notion's is a ⋮⋮ icon in the margin; Scrivener, Word, Obsidian, Ulysses, WriterDuet drag the row or card itself. The record follows the row (the manuscript tools; ADR 0146). The line: Scrivener's "horizontal line", Notion's "Blue guides"; one signal. The chord: ⌃⌘ (Scrivener), ⌘⇧ (Notion), Alt (APG); the record keeps the pair and leaves the chord open.
- **Date:** 2026-09-25

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | other control | — | The row, pressed and held, lifts (Scrivener: "Click an item, drag it"; WriterDuet: "Click and hold"). |
| 2 | other control | — | The line between rows that follows the pointer: "you will see a horizontal line; move that line between the items" (Scrivener); "Blue guides will appear to show you where it will go." (Notion). |
| 3 | other control | — | The release: the unit lands where the line was; the page shows it there ("which you can see in Page view", WriterDuet). |
| 4 | other control | — | ⌘Z: "you can always undo the drag" (Scrivener). |
| 5 | button | Up | Moves the unit one place up (APG; Scrivener's Move Up). |
| 6 | button | Down | Moves it one place down (APG; Scrivener's Move Down). |
| 7 | other control | — | The chord for 5 and 6: ⌃⌘↑/↓ (Scrivener), ⌘⇧↑/↓ (Notion), Alt+↑/↓ (APG). |
| 8 | text | — | A live region says the move happened (APG: "Live regions provide confirmation of completed actions"). |

## Steps

1. The person presses a row and moves the pointer (1). The row lifts; a line appears between two rows (2) and moves with the pointer.
2. They release (3). The unit is in the line's place, in the list and on the page.
3. If it is wrong, ⌘Z (4).
4. Without a mouse: focus the row, press Up or Down (5, 6) or the chord (7); the unit moves one place; a live region confirms (8).

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | the row itself, `cursor: grab`; no grip | A grip was weighed and refused as new furniture on a shipped surface; the cursor states the fact | ADR 0146 |
| 2 | a 2 px accent line inset at the target row's top or bottom (`.drop-before`, `.drop-after`), chosen so it matches where the row will land | Scrivener's line, drawn with the row's own edge | ADR 0023 §4 |
| 3 | the moved section pulses on the page, once, in its new place; the page does not scroll | Today nothing happens after a drop; the pulse is the studio's one "look here" | ADR 0023; open point for the main session (pulse without a scroll, or `locateSection` whole) |
| 4 | Edit ▸ Undo | The studio's stack holds the move; whether ⌘Z on the page reaches it was not traced | ADR 0014 stage 3; open point to verify |
| 5, 6 | "Move [title] up", "Move [title] down"; overlaid on the row's end on hover or focus | The pair names its row for a screen reader; today the overlay covers the title (S7): the record makes it take room from the truncating label instead | ADR 0039; ADR 0023 §4 |
| 7 | none today | Three precedents, three chords; the canvas refuses Alt-Arrow for the base keymap's join and lift, which is a different act | open point |
| 8 | none today | The APG's example confirms a keyboard move aloud | open point; WCAG 4.1.3 |
| — | no handle on the page | Notion's page handle is the block editor's; the manuscript tools move the unit in the outline | ADR 0014; studio-lens row 156 |
| — | mouse only for the drag | Native HTML5 drag; the pair is the keyboard's way (WCAG 2.1.1) | ADR 0146 (a platform ceiling) |
