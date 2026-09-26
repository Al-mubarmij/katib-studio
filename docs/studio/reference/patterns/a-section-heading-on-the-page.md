# A section heading on the page

_A pattern record (ADR 0237), written from `TEMPLATE.md` on 2026-09-25 for the heading line of one section on the studio's page (`h2.pc-heading`, `packages/core/src/canvasSchema.ts:126-143`; its tool row, `apps/studio/src/pages/editor/canvas/sectionTools.ts:398-454`; its CSS, `canvas.css:61-141, 249-257`, `editor.css:1300-1350`). Draft for the main session; nothing here is in the repository yet. The journey document (`../sections-journey-2026-09-25.md` §3.1) holds the walk in both directions._

- **Pattern:** The line on the page where one unit of a piece begins: its title, written in place; a control that shows beside it when the pointer is near, outside the words; a menu on that control; and the unit's direction, taken from its own text.
- **Sources:** all read 2026-09-25.
  - Google Docs Editors Help, "Add a title, heading, or table of contents in a document": https://support.google.com/docs/answer/116338 ("Select the text you want to change. Click Format, then Paragraph styles. Click a text style… Heading 1-6."; "If your document is in pageless mode, you can expand and collapse your titles and headings"; "Hover over the heading you want to expand or collapse. To the left of the heading, click Expand heading or Collapse heading."; "Right click a heading. Click Expand all headings of the same style or Collapse all headings of the same style.").
  - Microsoft Support, "Collapse or expand parts of a document": https://support.microsoft.com/en-us/office/collapse-or-expand-parts-of-a-document-701786e0-95e2-40bf-bfe5-f0233cd3520c ("After applying the heading style, you'll see a small triangle when you move your cursor over the heading."; "Select the triangle to collapse the body text and subheadings below it"; "If you're working on a touch device, tap to place your cursor in the heading to see the triangle."; "right-click the heading and select Expand/Collapse > Expand All Headings or Collapse All Headings.").
  - Notion Help, "Writing & editing basics": https://www.notion.com/help/writing-and-editing-basics ("This appears in the left margin whenever you hover over a new line or content block. Click and drag to move a block."; "Hover over any block and use the ⋮⋮ icon that appears as a handle to drag it around."; "Turn into: Transforms the block into another type of block … or into a page."; "Duplicate: Makes an exact copy of the content block."; "Delete: Deletes the block."; "press Esc to select the entire block.").
  - Notion Help, "Change your language": https://www.notion.com/help/change-your-language ("Notion supports auto-detection of language direction in most text-based blocks, except for simple tables."; "You can manually set text direction at the block level. To do this, hover over a block, then select ⋮⋮. In the menu that appears, hover over Text direction and select your desired direction."; "The Notion interface will be mirrored for those languages in your desktop and mobile app.").
  - Apple Support, "Cut clips in two in Final Cut Pro for Mac": https://support.apple.com/guide/final-cut-pro/cut-clips-in-two-ver4e30479/mac ("An edit point appears as a dotted line where you clicked, and the clip is divided into two clips.") — for where a cut is shown.
  - **Where they differ:** Docs and Word put the hover control at the heading's start, outside the text ("To the left of the heading"; "a small triangle when you move your cursor over the heading"); Notion puts it "in the left margin". None reserves space inside the line. The record follows all three on the one point they share: the control is beside the words, never over them, and shows on hover. **Direction:** only Notion documents it; the record follows Notion: the block's direction is read from its own text, and the writer can set it. **Right-to-left headings in Docs and Word:** not on the pages read; not found.
- **Date:** 2026-09-25

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | heading | [title] | The unit's name, typed in place; the outline lists it (Docs: "The outline detects and lists headings from your text", in `a-section-in-the-project-tree.md`). |
| 2 | other control | — | Shows beside the heading when the pointer is over it (Word: "a small triangle when you move your cursor over the heading"; Docs: "Hover over the heading … To the left of the heading"; Notion: "in the left margin whenever you hover"). On touch, placing the caret in the heading shows it (Word). |
| 3 | menu item | Turn into | Changes what kind of unit this is (Notion). |
| 4 | menu item | Duplicate | "Makes an exact copy of the content block." (Notion) |
| 5 | menu item | Delete | "Deletes the block." (Notion) |
| 6 | menu item | Text direction | Sets the block's direction by hand; otherwise it is detected from the text (Notion). |
| 7 | button | Expand heading · Collapse heading | Folds what follows the heading (Docs; Word's triangle). |
| 8 | other control | — | Where a cut was made, a mark at the place (Final Cut: "a dotted line where you clicked"). |

## Steps

1. The person moves the pointer over the heading (or, on touch, puts the caret in it). Element 2 appears beside it, outside the words; the words do not move.
2. They press it. Its menu opens (3 to 6), or the fold happens (7).
3. They type in the heading. The words are the unit's name everywhere it is listed.
4. The heading reads in the direction of its own text (Notion); the control stays beside its start.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 2 | the tool row: "Short", "[n] sources", "[n] takes", "+" (Add section after [title]), "×" (Remove [title]) | The studio's per-section instruments and the two acts, revealed on hover or when the caret is in the section, as the precedents reveal their control; today it is pinned to the section's inline-end corner behind a 160 px gutter reserved on every heading (`canvas.css:83`, `editor.css:1300-1320`), which puts it beside or over an Arabic title's first word (S3) and takes the title's width in both directions. The record: the row is the last item of the heading line, in flow, in the heading's own direction; the gutter goes | ADR 0014 (the widget); ADR 0013, ADR 0030 (the chips); the placement is an open point for the main session, with this record's reading |
| 3 | the role's word ("HOOK"), a button before the title, shown when the title differs from the role's label; it opens the Inspector's Role select | The studio's role is set in one home (ADR 0013); the marker is the way in. A heading whose title is its role shows no marker and so has no way in from the page | ADR 0097, ADR 0013; open point (journey §2.5) |
| 4 | not shown | The studio has no Duplicate; a take is its second copy of a section | ADR 0013; open point (journey §2.12) |
| 5 | "×", Remove [title] | The studio's removal goes to Cuts with Undo; it asks nothing | the Insert menu's own command; `notices-that-pass.md` |
| 6 | not shown for a heading; the toolbar's two direction buttons act on a paragraph | ADR 0175 stores a set direction as spans over the body, so a title cannot carry one; the heading's direction must come from its text | ADR 0175; open point: extend the pair to the heading |
| 7 | not shown | The studio folds the whole page in the Skim lens, not one section in place | ADR 0014 (one continuous page); open point (journey §2.13) |
| 8 | not shown | A split's new heading is the mark; nothing else is drawn | ADR 0166 |
| 1 | nothing in an empty heading, and nothing in an empty paragraph | No source shows a placeholder in either; Docs and Word leave an empty line empty. The studio's "Write…" (C-015) and a fallback word went on 2026-09-26, and the role's English word no longer stands where the title goes (S4) | ADR 0242 §2 |
| 1 | a 20 px rule before every heading, accent-coloured when the section has a role | The studio's structural mark (N10, `canvas.css:84-96`); no source read shows one. It stays a flex item so it follows the heading's direction | no ADR; open point: keep as the studio's own or drop |
| all | the whole line takes the title's direction | Today the `h2` has no `dir`, so its rule, marker, padding and tool row are laid out left to right under a right-to-left title (S1, S2, S3, S6) | ADR 0125 (logical CSS resolves against the element's own direction); Notion's rule; the fallback for an empty title is the Arabic pass's |
