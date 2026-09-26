# A section in the project tree

_A pattern record (ADR 0237), rewritten from `TEMPLATE.md` on 2026-09-25 for the whole of a section's row in the Navigator's tree (`ProjectTree.tsx:280-480`, `projectTreeModel.ts:616-656`, `projectTree.css`), not only its right-click menu. The existing record of the same name covers the menu; its Sources, Elements 1–9, Steps and Differences for the menu stand and are folded in below by reference, unchanged, as "the menu record". The evidence for the rewrite: the row itself is the surface the owner met (S7), and the earlier record had no row in it. Draft for the main session._

- **Pattern:** One unit of a piece in the outline beside the page: its title, cut short when the column is narrow; a click that goes to it; a highlight that follows the reader's place; a drag that moves it with a line showing where it will land; a keyboard pair that moves it without a mouse; and a menu on it.
- **Sources:** all read 2026-09-25 unless noted.
  - Microsoft Support, "Use the Navigation pane in Word": https://support.microsoft.com/en-us/office/use-the-navigation-pane-in-word-394787be-bca7-459b-894e-3f8511515e55 ("To move part of the document, select the heading and drag it to a new location."; "To change the heading's level or add a heading, right-click the heading, and then choose the action you want."; "To show or hide the subheadings under a heading, click the arrow next to the heading."; "If you scroll through your document, Word highlights the heading in the Navigation pane to show you where you are.").
  - Google Docs Editors Help, "See the document outline": https://support.google.com/docs/answer/6367684 ("The outline detects and lists headings from your text to help organize your document."; "Click the heading you want to go to in the document. You'll move to that place in the document."; "Remove from outline"; "Add to document outline").
  - Obsidian Help, "Outline": https://obsidian.md/help/plugins/outline ("lists the headings in the active note."; "To navigate to that section in the note, click on the heading in the outline."; "To rearrange sections in the note, click and drag the heading within the outline.").
  - Literature & Latte blog, "5 Ways to Move and Rearrange Files and Folders in the Scrivener Binder": https://www.literatureandlatte.com/blog/5-ways-to-move-and-rearrange-files-and-folders-in-the-scrivener-binder ("Click an item, drag it, and you will see a horizontal line; move that line between the items where you want to situate the document or folder you're dragging, then release the mouse button."; "If you drag an item onto another item, Scrivener places the first item inside the second item."; "When an item is selected, you can move it by pressing" Control-Command arrow keys; "If you drag an item into the wrong location, you can always undo the drag by pressing Command-Z"). Scrivener shortcuts, https://scrivener.tenderapp.com/help/kb/macos/keyboard-shortcuts (Edit ▸ Move ▸ Move Up ⌃⌘↑, Move Down ⌃⌘↓).
  - Ulysses Help, "Sheets & Groups": https://help.ulysses.app/567894-sheets-groups ("On Mac, simply drag and drop the group, subgroup or sheet from the current position to the desired position."; "you can only rearrange the sheets within a group if the sort setting is set to Manually.").
  - Fade In, "Features": https://www.fadeinpro.com/page.pl?content=features ("Use the Navigator to quickly move around your script, reorder scenes, and create nested sequences.").
  - W3C WAI-ARIA APG, "Tree View Pattern": https://www.w3.org/WAI/ARIA/apg/patterns/treeview/ (Down/Up Arrow move focus; Right/Left open, close or move; Home, End; Enter activates; type-ahead; drag and drop is not mentioned in the pattern). "Example Listboxes with Rearrangeable Options": https://www.w3.org/WAI/ARIA/apg/patterns/listbox/examples/listbox-rearrangeable/ ("Up" and "Down" buttons with Alt+Up Arrow and Alt+Down Arrow; "Live regions provide confirmation of completed actions").
  - The menu record's sources (Final Draft's three menus, Scrivener's manual, Ulysses, Premiere Elements, VS Code, Figma, Microsoft's menu guide, Apple's HIG), as it lists them.
  - **A full title on hover:** not on any page read; not found. **A count or a role beside the title:** not on any page read (Highland's "synopses and notes" only); not found. **Where they differ:** Scrivener and Notion give the keyboard move a chord; the APG gives its buttons one too; the glyphs differ (⌃⌘, ⌘⇧, Alt). The record keeps the pair and leaves the chord open. Word and Docs go to the section on a single click; Scrivener selects on a click (a binder item opens in the editor). The record follows Word and Docs: the row is a locator (ADR 0023 §5).
- **Date:** 2026-09-25

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | text | [title] | The unit's heading as written on the page (Docs: "lists headings from your text"). |
| 2 | other control | — | The row: a click goes to the unit (Docs: "You'll move to that place in the document."; Obsidian). |
| 3 | other control | — | The current unit's row, highlighted as the page scrolls (Word: "highlights the heading in the Navigation pane to show you where you are"). |
| 4 | other control | — | The drag: press the row, move it, "you will see a horizontal line" between rows, release (Scrivener; Word: "select the heading and drag it to a new location."; Obsidian; Ulysses; Fade In). ⌘Z undoes it (Scrivener). |
| 5 | button | Up | Moves the unit one place up (APG; Scrivener: Move Up ⌃⌘↑). |
| 6 | button | Down | Moves it one place down (APG; Scrivener: Move Down ⌃⌘↓). |
| 7 | other control | — | The arrow that shows or hides what is under a heading (Word). |
| 8 | menu | — | The right-click menu on the row: the menu record's rows 1–9. |
| 9 | other control | — | The keys: Down/Up move focus, Enter goes, Home/End, type-ahead (APG). |

## Steps

1. The person reads the outline: one row per unit, in the piece's order, the current one highlighted (3).
2. They click a row (2), or focus it and press Enter (9). The page goes to that unit.
3. They press a row and drag it (4). A line moves between the rows as the pointer moves; they release; the unit is in its new place. ⌘Z puts it back.
4. Or they press Up or Down (5, 6), or their chord, and the unit moves one place.
5. They right-click the row (8). The menu record's steps follow.

## The studio's row against the pattern

_Today, from `ProjectTree.tsx` and `projectTree.css`._

| Studio today | Element | The record |
|---|---|---|
| `.pt-label` > `<bdi>` with the title, or "Untitled section"; `text-overflow: ellipsis` on the label box, which has no `dir`, so an Arabic title loses its beginning (S7) | 1 | the truncating box carries the title's direction (`autoDir`), so the title keeps its beginning; the whole title on hover, as `projectTree.css:170-171` already promises and no row keeps |
| `.pt-note`: the role's English label when the title differs | 1 | kept as the studio's own (ADR 0097); the tree is chrome, so the note stays English in an Arabic project too (D11; ADR 0243 limits, 2026-09-26) |
| click → `locateSection`: lens off, smooth scroll, caret, pulse | 2 | kept |
| `.is-current` (scroll-spy), a physical left bar | 3 | kept; the bar's side is the Arabic pass's note (chrome is LTR by ruling) |
| the whole row `draggable`, `cursor: grab`; `.is-dragging` at half opacity; `.drop-before`/`.drop-after` a 2 px inset line; drop → `reorderSections`; nothing after | 4 | kept; after the drop the moved unit pulses on the page (ADR 0023) and the row keeps focus; undo from the stack |
| `.pt-move`: "Move [title] up" / "Move [title] down", icon buttons, overlaid on the label on hover or focus (S7); no chord | 5, 6 | kept, named for the row (Microsoft's object-name exception, in the menu record); they make room instead of covering; a chord, open |
| an end node: no twisty | 7 | left out: a section has nothing under it |
| `CONTEXT_MENUS['tree-section']` | 8 | the menu record |
| APG keys | 9 | kept |

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | "Untitled section" for a section with no title | The studio's one fallback word, at 34 sites | ADR 0039; its language is the Arabic pass's |
| 1 | the role's label after the title, as a note | A studio fact no outline read shows; a plain qualifier, not a verdict | ADR 0004, ADR 0097 |
| 1 | a title cut with an ellipsis at its logical end, whole on hover | The corpus's own risk (`rtl-chrome-hardening-and-logical-css.md` §49), live today; the stylesheet's own promise of a `title` | ADR 0125; open point for the hover mechanism |
| 4 | the row is the handle; no grip | A grip was weighed and refused as new furniture on a shipped surface | ADR 0146 |
| 4 | the moved section pulses on the page | The studio's one "look here"; WriterDuet: "which you can see in Page view" | ADR 0023 |
| 5, 6 | "Move [title] up", "Move [title] down" | The buttons name the row they move, for a screen reader | ADR 0039; the menu record's Microsoft exception |
| 5, 6 | a chord (which one is open) | Scrivener, Notion and the APG each give one; the canvas's refusal of Alt-Arrow is about the base keymap's join and lift, not a studio chord | open point; ADR 0023 §4 |
| 8 | as the menu record | — | as the menu record |
