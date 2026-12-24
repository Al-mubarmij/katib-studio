# Dragging a source onto the page

_A pattern record (ADR 0237), written from `TEMPLATE.md` for unit VD-21 of ADR 0257 (roadmap row P34-docx, ADR 0239's I-11): words dragged out of the material's reader onto the page, and a material's row dragged from the project tree onto a section (`apps/studio/src/pages/editor/sourceDrag.ts`, `ProjectTree.tsx`, `MaterialReader.tsx`). Provenance: Opus 5.6 · subagent · 2026-12-24._

- **Pattern:** the writer selects words in what they are reading and drags them into what they are writing. A line shows where they will land, and they keep the way back to their source.
- **Sources:**
  - Zotero, "Zotero PDF Reader and Note Editor", https://www.zotero.org/support/pdf_reader (read first-hand 2026-12-24): "Simply select text in the PDF and drag it to an open Zotero note." "Annotations added to notes will automatically include links back to the PDF page".
  - Zotero's own code (read first-hand 2026-12-24). `zotero/reader`, `src/dom/common/dom-view.tsx`: a drag of selected text is given to the note as an annotation, not as text alone, and the drag's picture is the text. `zotero/note-editor`, `src/core/plugins/drop-paste.js`: the note reads the annotation at the drop, asks the editor which place is under the pointer, and puts the words in there. `src/core/editor-core.js`: the note shows the place with ProseMirror's drop cursor, as it comes.
  - ProseMirror, `prosemirror-dropcursor`, `src/dropcursor.ts` (read first-hand 2026-12-24): a thin line at the place, laid over the page and moving with the pointer, gone when the drag leaves the page, ends or drops; not shown where the page cannot be edited.
  - SortableJS, `plugins/AutoScroll/README.md` (read first-hand 2026-12-24): the list scrolls while the pointer is within 30px of its edge, 10px at a step.
  - MDN, "Drag operations", https://developer.mozilla.org/en-US/docs/Web/API/HTML_Drag_and_Drop_API/Drag_operations (read first-hand 2026-12-24): a place that takes no drop says so with the effect `none`, and "a 'cannot drop here' icon will appear"; Escape gives the drag up.
  - The studio's own: the tree's drag, its 2px line and its outline round the row a dropped file will land in (ADR 0023, ADR 0244 §2); the cursor on what can be lifted (ADR 0146).
  - **Where they differ:** Zotero's note takes a drop on any of its lines. The studio's page has headings, which hold no quoted words, and refuses it there.
  - **Not confirmed:** what Scrivener and Premiere do when a source is dragged onto a part of the piece (ADR 0239 names both). No page was read that shows the part marked as the target; the outline is the tree's own.
- **Date:** 2026-12-24

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | other control | — | The selected words, pressed and moved, are in the hand. |
| 2 | other control | — | The line at the place in the note where they will land. |
| 3 | other control | — | The release: the words are in the note, with a link back. |
| 4 | other control | — | The sign on the pointer where a drop does nothing. |
| 5 | other control | — | The page scrolls while the pointer is near its edge. |

## Steps

1. The writer selects words in the source beside the writing, presses on them and moves. The words follow the pointer.
2. Over the writing, a line stands where the words will land. Near the page's top or foot the page scrolls.
3. They release. The words are there, underlined as a link to their source, with the caret after them. One Undo takes back the words and the link.
4. Or they press Escape, or release where the pointer says no, and nothing changes.
5. A material's row in the project tree is dragged the same way. The section under it is outlined, on the page or in the tree, and the release links the two.

## Sizes, states and gestures

- The line is 2px, as high as the letters beside it. In an empty paragraph it stands where the first letter will, at the right for Arabic words.
- Where Arabic meets English, one place in the text is at two places on the line. The line stands at the edge the words will touch, by the language of the words.
- The outline is the tree's, 2px, set 8px out at the section's sides so it is clear of the letters.
- Words are copied: the source keeps them. A row makes a link, and the pointer says link.
- A heading, a page the writer may only read or comment on, and everything beside the page take no words.
- With no mouse: Insert into the writing, and Edit ▸ Link to source. A phone has those, and no drag.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 2 | — | The line is the studio's own and not `prosemirror-dropcursor`. Where Arabic meets English that one always takes the same edge, whichever words are coming: before «ميناء» in an English line it stands 68px from where English words land. It also shows for every drag, and cannot say no over a heading. | ADR 0257 |
| 3 | Inserted into [section], linked to [material]. | The notice Insert into the writing gives. | ADR 0230 |
| 5 | — | Sortable's two numbers. Chromium scrolls the page by itself nearer the edge, and there the studio adds nothing. | ADR 0257 |
