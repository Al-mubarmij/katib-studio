# Working with sections

_A journey record (ADR 0237), written from the precedents' own pages on 2026-09-25 for the sections grounding pass (`../sections-journey-2026-09-25.md`, which holds every file:line). Provenance: Fable 5.1 · subagent · 2026-09-25. Draft for the main session; nothing here is in the repository yet. Sources are named by the letters the journey document assigns them._

- **Journey:** a writer shapes a piece's sections while writing: adds one, names it, gives it a role, goes to one, sees which one they are in, moves one, removes one, gets it back.
- **Who walks it:** every writer, every session, in either language.
- **Primary product:** Word's Navigation pane [W1] with Scrivener's binder [S1, S2]: the outline beside the page is where the unit is listed and moved, and the page is where it is written, which is the studio's own shape (ADR 0014, ADR 0023).
- **Cross-checks:** Google Docs' outline [G1, G2], Obsidian's outline [O1], Fade In's Navigator [F1], WriterDuet's cards [F2], Ulysses' sheet list [U1], Notion's blocks [N1, N2, N3], Final Draft's Insert New Scene (the KB quotes `../patterns/a-section-in-the-project-tree.md` carries), the APG treeview [A1] and rearrangeable listbox [A2].
- **Sources:** as the journey document's "Sources, named once": [W1] https://support.microsoft.com/en-us/office/use-the-navigation-pane-in-word-394787be-bca7-459b-894e-3f8511515e55 · [S1] https://scrivener.tenderapp.com/help/kb/macos/keyboard-shortcuts · [S2] https://www.literatureandlatte.com/blog/5-ways-to-move-and-rearrange-files-and-folders-in-the-scrivener-binder · [G1] https://support.google.com/docs/answer/6367684 · [G2] https://support.google.com/docs/answer/116338 · [O1] https://obsidian.md/help/plugins/outline · [F1] https://www.fadeinpro.com/page.pl?content=features · [F2] https://www.writerduet.com/article/125-move-rearrange-scenes · [U1] https://help.ulysses.app/567894-sheets-groups · [N1] https://www.notion.com/help/writing-and-editing-basics · [N2] https://www.notion.com/help/keyboard-shortcuts · [N3] https://www.notion.com/help/change-your-language · [A1] https://www.w3.org/WAI/ARIA/apg/patterns/treeview/ · [A2] https://www.w3.org/WAI/ARIA/apg/patterns/listbox/examples/listbox-rearrangeable/ · Notion's Trash as J9 read it (`scratchpad/own-journeys/journeys/sections.md`, 2026-09-25).
- **Date:** 2026-09-25

## The path

| # | Where | The person does | Meets | Record | Words |
|---|---|---|---|---|---|
| 1 | app | adds a section: the "+ Add section" row under the last one, the "+" that shows on a section's heading, or the row's menu | the new section, its empty heading holding the caret, in view | `../patterns/a-section-heading-on-the-page.md` | Final Draft: "The new scene is inserted after the currently selected scene. If no scene is selected, the new scene is inserted at the end of the script."; Scrivener: "Project ▸ New Text ⌘N" |
| 2 | app | names it by typing in the heading | the heading; the row in the tree takes the same words | same; `../patterns/a-section-in-the-project-tree.md` | Docs: "The outline detects and lists headings from your text" |
| 3 | app | gives it a role, from the word beside the heading or the Inspector's Role row | the Inspector's Role select, focused | — (the Inspector's section card has no record yet; an open point) | Notion: "Turn into: Transforms the block into another type of block"; Word: "To change the heading's level or add a heading, right-click the heading" |
| 4 | app | clicks a section's row to go to it | the page scrolled to the section, the caret in its heading, the section pulsed once | `../patterns/a-section-in-the-project-tree.md` | Docs: "Click the heading you want to go to in the document. You'll move to that place in the document."; Obsidian: "click on the heading in the outline." |
| 5 | app | scrolls the page | the current section's row highlighted | same | Word: "If you scroll through your document, Word highlights the heading in the Navigation pane to show you where you are." |
| 6 | app | moves a section: drags its row, or presses Move up / Move down | a line between rows while dragging; then the section in its new place on the page, pulsed | `../patterns/reordering-sections-by-drag.md` | Scrivener: "you will see a horizontal line; move that line between the items where you want to situate the document"; Word: "select the heading and drag it to a new location."; WriterDuet: "The scene will move to its new location in the script, which you can see in Page view." |
| 7 | app | removes a section: the "×" on its heading, or the row's menu, or Insert ▸ Remove | the section gone; a passing notice with Undo | `../patterns/a-section-in-the-project-tree.md`; `notices-that-pass.md` (exists) | Ulysses: "right-click it in the sheet list and select Move to Trash."; Notion: "Delete: Deletes the block." |
| 8 | app | opens Cuts and presses Restore | the section back in its place, pulsed | `../patterns/the-cuts-tray.md` | Notion: "Restore page" (J9); Ulysses: "it will remain until you manually empty the folder." |

**Counts:** 8 steps · 0 emails · 1 typed field (the heading).

## Variants

- **An Arabic title:** same as the path; the heading line follows the title's direction (`../patterns/a-section-heading-on-the-page.md`, Differences), and the row keeps the title's beginning when it truncates.
- **A section titled as its role** (every seeded section): step 3 has no word beside the heading to press; the Inspector is the only way. Open point (journey document §2.5).
- **Keyboard only:** steps 4 and 5 by the tree's keys [A1]; step 6 by the Move pair, reached by Tab, or by its chord once it has one (open point); steps 1, 7 and 8 by their menu rows and the palette.
- **A shared project:** step 6 goes to the server first and comes back as its steps (ADR 0236 §4); nothing else changes.
- **The last section:** step 6's Move down is disabled; same otherwise.
- **On a phone:** the wall (ADR 0150).
- **Offline:** same as the path.

## Differences

| Step | Studio's step | Reason | Ruling |
|---|---|---|---|
| 1 | no key adds a section; a button and a menu row do | ⌘N is the browser's; the corpus found no shared chord (`splitting-and-joining-text-units.md` §11; J9) | none; open point |
| 1 | the empty heading shows the fallback word as a placeholder | Add and Split otherwise leave a blank line where a title goes (S4); every empty paragraph already says "Write…" (C-015) | the canvas's own C-015 idiom; no ADR yet |
| 3 | the role is set in the Inspector, reached from the word beside the heading, not from a row in a menu | one fact, one home | ADR 0013, ADR 0097; open point: the way in from a heading that shows no word |
| 6 | the Move pair has no chord today | Scrivener ⌃⌘↑/↓, Notion ⌘⇧↑/↓ and the APG's Alt+↑/↓ disagree on the glyphs | open point; ADR 0023 §4 keeps the pair |
| 6, 8 | the moved or restored section pulses on the page | the studio's one "look here"; today only a jump and an add do it | ADR 0023 (the pulse) |
| 8 | "Restore" for a section and for a take | one act, one word | ADR 0039 (J9's row 6) |

_Main session, 2026-09-26: the placeholder rows above were not built. No source shows a placeholder in an empty heading or paragraph, so SX-1 removed both and an empty line stays empty (ADR 0242 §2)._
