# Stepping out of a mark

_A pattern record (ADR 0237), written from `TEMPLATE.md` on 2026-09-25 by the annotation-edges grounding pass (`annotation-edges-2026-09-25.md` §2 and §4.2; its source ids are used here). It covers how a writer, with the caret at the end of formatted words, makes the next letters plain, and why a record about words needs no such step. Beside `typing-at-the-edge-of-formatted-text.md` and `typing-at-the-edge-of-an-annotated-range.md`. Provenance: Opus 5.5 · subagent · 2026-09-25. Draft for the main session._

- **Pattern:** Formatting carries on at the end of a run until the writer stops it. They stop one kind by pressing its pressed button, or its key, before typing. They stop every kind at once with one key that clears text formatting. A colour comes off its words through a no-colour row in the colour's own menu. A link, in some tools, is left by one arrow press. A record about words (a comment and its kin) needs no step out, because text typed at its edge never joins it.
- **Sources:**
  - [MS1] Murray Sargent, "Text Insertion Point", read 2026-09-25: https://learn.microsoft.com/en-us/archive/blogs/murrays/text-insertion-point ("some other formatting chosen in part using toolbar format commands or hot keys like Ctrl+B").
  - [AP1] Apple Developer Archive, "Setting Text Attributes", read 2026-09-25: https://developer.apple.com/library/archive/documentation/Cocoa/Conceptual/TextUILayer/Tasks/SetTextAttributes.html ("The user can change the typing attributes by choosing menu commands and using utilities such as the Font panel").
  - [AP3] Apple, Pages on Mac, "Add bold, italic, underline, and strikethrough to text", read 2026-09-25: https://support.apple.com/guide/pages/bold-italic-underline-and-strikethrough-tanf69e05015/mac ("To remove a specific format, click that button again.", for selected text).
  - [PM8] ProseMirror reference, `storedMarks`, read 2026-09-25: https://prosemirror.net/docs/ref/ ("A set of marks to apply to the next input.")
  - [GD1] Google Docs Editors Help, "Keyboard shortcuts for Google Docs", read 2026-09-25: https://support.google.com/docs/answer/179738 ("Clear text formatting": PC "Ctrl + \" and "Ctrl + Space"; Mac "⌘ + \").
  - [WD1] Microsoft Support, "Keyboard shortcuts in Word" (Windows), read 2026-09-25: https://support.microsoft.com/en-us/office/keyboard-shortcuts-in-word-95ef89dd-7142-4b50-afb2-f762f663ceb2 ("Remove manual character formatting." Ctrl+Spacebar). Word for Mac's key: not found on that page.
  - [WD2] Microsoft Support, "Apply or remove highlighting", read 2026-09-25: https://support.microsoft.com/en-us/office/apply-or-remove-highlighting-1747d808-6db7-4d49-86ac-1f0c3cc87e2e ("Select No Color."; "To stop highlighting, select the arrow next to Text Highlight Color and select Stop Highlighting, or press Esc.")
  - [WD3] Microsoft Q&A, "How to end a hyperlink in word?", asked 2013-09-30, accepted answer by an MVP, read 2026-09-25: https://learn.microsoft.com/en-us/answers/questions/c06fc341-cafb-42dd-b180-55d8f5ab8908/how-to-end-a-hyperlink-in-word ("Press Ctrl+Spacebar to remove the Hyperlink character style.")
  - [CK1] CKEditor 5, `TwoStepCaretMovement`, and [CK2] "Typing around links", [CK3] Basic styles, read 2026-09-25: https://ckeditor.com/docs/ckeditor5/latest/api/module_typing_twostepcaretmovement-TwoStepCaretMovement.html · https://ckeditor.com/docs/ckeditor5/latest/features/link.html · https://ckeditor.com/docs/ckeditor5/latest/features/basic-styles.html ("To type before or after a link, move the caret to its boundary, then press the Arrow key (← or →) away from the link once. The link stops from being highlighted"; the same for inline code; the plugin "support[s] right–to–left (Arabic, Hebrew, etc.) content by mirroring its behavior").
  - [CK6] CKEditor 5, "Remove format", read 2026-09-25: https://ckeditor.com/docs/ckeditor5/latest/features/remove-format.html ("This feature does not remove block-level formatting (headings, images) or semantic data (links).")
  - [TT3] Tiptap source, `packages/core/src/Mark.ts` 176-201 and `ExtensionManager.ts` 129-135, read 2026-09-25: https://github.com/ueberdosis/tiptap (an `exitable` mark is left by ArrowRight at the end of the block, which removes the mark and inserts a space).
  - [SC1] Literature & Latte, "Use Annotations, Comments, & Footnotes in Your Scrivener Projects", 2022-11-23, read 2026-09-25: https://www.literatureandlatte.com/blog/use-annotations-comments-footnotes-in-your-scrivener-projects ("when you want to go back to typing normal text, press Command-Shift-A (Mac) or Alt+Shift+F2 (Windows) again.")
  - [PM3], [CK5], [LX1]: the record primitives that need no step out; see `typing-at-the-edge-of-an-annotated-range.md`.
  - **Where they differ.** The key that clears every kind: Docs' ⌘ + \ and Ctrl + \ (GD1), Word's Ctrl+Spacebar (WD1). This record follows Docs, because the studio's toolbar already follows Docs' arrangement (ADR 0048). A link: Word asks for Ctrl+Spacebar (WD3), CKEditor for one arrow press (CK2), Tiptap for ArrowRight at the block's end (TT3), and ProseMirror's basic schema and Lexical for nothing (PM5, LX1). The studio's "Link" is a record, so it follows the no-step rule of `typing-at-the-edge-of-an-annotated-range.md`. Whether Docs' colour menus have a none row: not found (GD3 names none); the record takes Word's "No Color" (WD2), and ADR 0048 already takes Word as the authority for the studio's colour split button.
- **Date:** 2026-09-25

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | toggle | Bold | Pressed at the caret when the next letter will be bold. One press, or ⌘ + b, before typing, and the next letters are plain (MS1; PM8; AP3 "click that button again"). The same for each formatting button. |
| 2 | menu item | Clear text formatting | Takes every formatting kind off the selection, or off the next letters at a caret. ⌘ + \ on a Mac; Ctrl + \ or Ctrl + Space on a PC (GD1). Leaves links alone: CKEditor's remove format "does not remove ... semantic data (links)" (CK6). |
| 3 | menu item | Remove manual character formatting. | Word's same command, Ctrl+Spacebar on Windows (WD1). |
| 4 | menu item | No Color | In the highlight menu: removes the highlight from the selected words (WD2). |
| 5 | menu item | Stop Highlighting | Ends Word's highlighter pen; "or press Esc" (WD2). |
| 6 | other control | — | At a link's or inline code's edge, one press of → or ← away from it: the caret stays, "The link stops from being highlighted", and the next letters are outside (CK2, CK3). Mirrored in right-to-left text (CK1). |
| 7 | other control | — | Tiptap: → at the end of a block, for a mark set `exitable`, removes the mark and types a space (TT3). |
| 8 | other control | — | Scrivener's inline annotation: its own key pressed again (SC1). |

## Caret states

| Before the step | After the step | What shows it | Source |
|---|---|---|---|
| At the end of a bold run; Bold pressed | the next letters plain; Bold not pressed | the button's pressed state | MS1, PM8, AP3 |
| At the end of a highlighted run; Highlight pressed | the next letters plain; Highlight not pressed | the button's colour and pressed state | WD2 (the menu); PM8 |
| At the end of a run with several kinds | all plain after Clear text formatting | every button lets go | GD1 |
| At a link's edge, inside (CKEditor) | outside after one arrow press | the link's own highlight turns off | CK2 |
| At the edge of a comment or any record about words | no step: typed text is already outside | the record's drawing does not reach the new letters | PM3, CK5, LX1 |

## Steps

1. The writer is at the end of a bold run; Bold looks pressed.
2. They press Bold, or ⌘ + b. Bold lets go. They type plain words.
3. At the end of words that are bold, italic and highlighted, they press ⌘ + \. Every button lets go. They type plain words.
4. To take a highlight off words already written, they select them, open the Highlight menu and choose the no-colour row.
5. At the end of a commented phrase or a source link they simply type; nothing to press.

## The studio today against the pattern (HEAD `3ea9ac0b`)

| Element | Today | The record |
|---|---|---|
| 1 | built: a press at a caret writes or removes the stored mark (`apps/studio/src/pages/editor/canvas/useProseCanvas.ts:1373-1379`), shown as `aria-pressed` (`FormatMarkControls.tsx:241`), read from the same expression the engine inserts with (`useProseCanvas.ts:1433-1446`) | kept |
| 2 | none: no clear-formatting command in `commands.ts`, `contextMenus.ts` or any pattern record (grepped) | changed: added, for a new ADR |
| 4 | none: the Highlight and Text colour menus hold only swatches (`FormatMarkControls.tsx:301-323`); pressing the pressed wide half again is the only way off at a caret (`swatches.ts:53-66`) | changed: a no-colour row in both menus, for the same ADR |
| 6, 7 | not built | not adopted (Differences) |
| record edges | none needed by the record, but today text typed at a record's end joins it, so there is no way out at all (`packages/core/src/textRange.ts:316-337`) | changed: see `typing-at-the-edge-of-an-annotated-range.md` |

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | Bold · Italic · Underline · Strikethrough · Emphasis mark · Highlight · Text colour | The studio's seven mark names, one per button | ADR 0035; ADR 0091; `apps/studio/src/shared/commandFacts.ts:199-211` |
| 2 | Clear text formatting, ⌘\ on a Mac and Ctrl+\ elsewhere; it never touches a comment, a source link or any other record | Docs' key, because the studio's toolbar follows Docs (ADR 0048); records are not formatting (CK6) | open point: a new ADR (`annotation-edges-2026-09-25.md` §4.6, point 2) |
| 3 | not shown | Word's command for the same act; the studio takes Docs' | ADR 0048 (the toolbar follows Docs) |
| 4 | No colour, in both the Highlight and the Text colour menus | The studio spells colour as its "Text colour" does; the one row serves both menus; Word is already the colour control's authority | ADR 0035 (the spelling); ADR 0048 (Word for the split button); open point: the same new ADR |
| 5 | not shown | The studio has no highlighter pen; Highlight applies to a selection or at the caret | ADR 0035 §2 |
| 6 | not shown | Documented for links and inline code only (CK2, CK3); it asks for an extra arrow press; the studio's own browser suite records that arrow keys at a right-to-left mark's edge are unreliable in all three engines (`apps/studio/e2e/marks.spec.ts:94-96`); the studio's records need no step out | `annotation-edges-2026-09-25.md` §4.2; the owner's choice (b) in §4.6 would bring it back for records |
| 7 | not shown | Right arrow only, at the end of a block only, and it types a space the writer did not type (TT3) | `annotation-edges-2026-09-25.md` §4.2 |
| 8 | not shown | The studio has no inline annotation; its comment is a record about words | ADR 0019 |
