# Typing at the edge of formatted text

_A pattern record (ADR 0237), written from `TEMPLATE.md` on 2026-09-25 by the annotation-edges grounding pass (`annotation-edges-2026-09-25.md` §1-§4; its source ids are used here). It covers the seven formatting marks: Bold, Italic, Underline, Strikethrough, Emphasis mark, Highlight, Text colour (`packages/core/src/textMarks.ts:20-50`, `canvasSchema.ts:197-244`, ADR 0035, ADR 0091 piece 1). Provenance: Opus 5.5 · subagent · 2026-09-25. Draft for the main session._

- **Pattern:** The writer puts the caret next to formatted words and types. At the end of the run the new letters carry its formatting. At its start in mid-line they do not. At the very start of a paragraph they take the formatting of the paragraph's first letter. The toolbar shows the answer before a letter is typed: a button looks pressed when the next letter will carry its formatting, and one press changes that for the next letter only.
- **Sources:**
  - [PM1] ProseMirror, `MarkSpec.inclusive`, read 2026-09-25: https://github.com/ProseMirror/prosemirror-model/blob/master/src/schema.ts ("Whether this mark should be active when the cursor is positioned at its end (or at its start when that is also the start of the parent node). Defaults to true.")
  - [PM2] ProseMirror, `ResolvedPos.marks()`, read 2026-09-25: https://github.com/ProseMirror/prosemirror-model/blob/master/src/resolvedpos.ts (between two runs the one before leads; at a node's start, the one after).
  - [PM4] ProseMirror, `splitBlock` and `splitBlockKeepMarks`, read 2026-09-25: https://github.com/ProseMirror/prosemirror-commands/blob/master/src/commands.ts ("Acts like `splitBlock`, but without resetting the set of active marks at the cursor.")
  - [PM7] ProseMirror, plain-text paste, read 2026-09-25: https://github.com/ProseMirror/prosemirror-view/blob/master/src/clipboard.ts (the text is built with `$context.marks()`).
  - [PM8] ProseMirror reference, `storedMarks`, read 2026-09-25: https://prosemirror.net/docs/ref/ ("A set of marks to apply to the next input.")
  - [AP1] Apple Developer Archive, "Setting Text Attributes", read 2026-09-25: https://developer.apple.com/library/archive/documentation/Cocoa/Conceptual/TextUILayer/Tasks/SetTextAttributes.html ("the attributes of the first character immediately preceding the insertion point, of the first character of a paragraph if the insertion point is at the beginning of a paragraph"; "whether typed by the user or pasted as plain text"; "font, size, color, and so on").
  - [AP2] Apple, `NSTextView` `typingAttributes`, as `research/toolbars-and-formatting-controls.md` quoted it on 2026-08-20 (the page is script-rendered and did not load this pass): https://developer.apple.com/documentation/appkit/nstextview/typingattributes (typing attributes "are reset automatically whenever the selection changes").
  - [AP3] Apple, "Add bold, italic, underline, and strikethrough to text in Pages on Mac", read 2026-09-25: https://support.apple.com/guide/pages/bold-italic-underline-and-strikethrough-tanf69e05015/mac ("To remove a specific format, click that button again.")
  - [CK4] CKEditor 5, `ModelWriter#overrideSelectionGravity`, read 2026-09-25: https://ckeditor.com/docs/ckeditor5/latest/api/module_engine_model_writer-ModelWriter.html ("If it's the default left gravity, then the selection (after being moved by the user) inherits attributes from its left-hand side.")
  - [LX1] Lexical, `LexicalTextNode.ts` 986-1006, read 2026-09-25: https://github.com/facebook/lexical (`canInsertTextAfter` defaults to true).
  - [MS1] Murray Sargent, "Text Insertion Point", read 2026-09-25: https://learn.microsoft.com/en-us/archive/blogs/murrays/text-insertion-point ("Will the next character you type be bold or not? The answer depends on whether the IP has the formatting of the preceding text run, the formatting of the following text run or some other formatting chosen in part using toolbar format commands or hot keys like Ctrl+B.")
  - [GD1] Google Docs Editors Help, "Keyboard shortcuts for Google Docs", read 2026-09-25: https://support.google.com/docs/answer/179738 (the Text formatting table, PC and Mac).
  - [GD3] Google Docs Editors Help, "Change the color of text, objects, and backgrounds", read 2026-09-25: https://support.google.com/docs/answer/13267978 ("in the toolbar, click Text color"; "click Highlight color"; "Choose a preset color or create a custom color.")
  - [WD4] Microsoft Q&A (community, MVP answers), "How do I stop Word 365 from creating a hyperlink on a new line…", asked 2019-04-22, read 2026-09-25: https://learn.microsoft.com/en-us/answers/questions/075fefcc-66c6-4fb1-806d-f29491fc516a/how-do-i-stop-word-365-from-creating-a-hyperlink ("a character style can "infect" a paragraph mark and be carried over to the next paragraph").
  - **Where they differ.** After Enter at the end of a run: ProseMirror's `splitBlock` starts the new paragraph plain (PM4); Word carries a character style over the break, and WD4 is its users asking how to stop. This record follows ProseMirror, the studio's engine, whose Enter already does this (`shared/canvas/keymap.ts:286`). No Docs, Word or Pages end-user page says a run continues at its end; the engines and Apple's text system do (the corpus's 2026-08-20 negative result, confirmed this pass for highlight and colour too). The record follows the engines, since nothing contradicts them. RichEdit says the answer "depends" (MS1); the record takes the preceding run, as PM2, AP1 and CK4 do.
- **Date:** 2026-09-25

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | toggle | Bold | Looks pressed when the next letter typed at the caret will be bold. A press at a caret changes only the next letters, not the words already there (PM8; MS1 "toolbar format commands or hot keys"). Docs' key: ⌘ + b on a Mac, Ctrl + b on a PC (GD1). |
| 2 | toggle | Italicize | The same, for italic. ⌘ + i, Ctrl + i (GD1). |
| 3 | toggle | Underline | The same, for underline. ⌘ + u, Ctrl + u (GD1). |
| 4 | toggle | Strikethrough | The same, for strikethrough. ⌘ + Shift + x on a Mac, Alt + Shift + 5 on a PC (GD1). |
| 5 | button | Highlight color | Shows and applies a highlight; "Choose a preset color or create a custom color." (GD3) Continues at a run's end like bold (AP1 names colour; CK4's gravity covers every attribute). |
| 6 | button | Text color | The same, for the colour of the letters (GD3; AP1). |
| 7 | other control | — | The caret. The next letter takes "the attributes of the first character immediately preceding the insertion point, of the first character of a paragraph if the insertion point is at the beginning of a paragraph" (AP1; PM1, PM2). |
| 8 | menu item | Paste without formatting | ⌘ + Shift + v, Ctrl + Shift + v (GD1). Plain text takes the formatting at the caret: "whether typed by the user or pasted as plain text" (AP1; PM7). |

## Caret states

| Where the caret is | The next letter | What shows it | Source |
|---|---|---|---|
| Just after the last letter of a run, in mid-line | carries the run's formatting | the run's buttons look pressed | PM1, PM2, AP1, CK4, LX1 |
| Just before the first letter of a run, in mid-line | takes the formatting of the letter before (often none) | the buttons show the letter before | PM2, AP1, CK4 |
| At the very start of a paragraph that opens with a run | carries the run's formatting | the run's buttons look pressed | PM1, AP1 |
| After a space that follows a run | takes the space's formatting | the buttons show the space's formatting | PM2, AP1 |
| On a new paragraph made by Enter at the end of a run | plain | no button pressed | PM4 |
| After the writer pressed a button at the caret | the pressed state they chose, until the caret moves | that button's state | PM8; AP2 via the corpus: typing attributes "are reset automatically whenever the selection changes" |

## Steps

1. The writer clicks at the end of a bold run. The Bold button looks pressed.
2. They type. The new letters are bold.
3. To go on in plain letters instead, they press Bold (or ⌘ + b) before typing. The button lets go; the next letters are plain. `stepping-out-of-a-mark.md` holds the other ways out.
4. They click just before a highlighted word in mid-line and type. The new letters are plain, and the Highlight button showed that before they typed.
5. They click at the very start of a paragraph whose first word is highlighted. The Highlight button looks pressed; a press lets it go before typing.
6. They press Enter at the end of a run. The new paragraph starts plain.
7. They paste plain text at the caret. It takes the formatting the buttons show.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 2 | Italic | The studio's toolbar and Edit menu name the mark, as its other buttons do; "Italicize" is the verb in Docs' shortcut table | ADR 0035; `apps/studio/src/shared/commandFacts.ts:202` |
| 4 | Strikethrough, ⌘⇧X on a Mac and Ctrl+Shift+X elsewhere | The owner chose one chord for every platform (A2b, 2026-08-21); Docs' PC chord Alt + Shift + 5 is not used | ADR 0062, as `commandFacts.ts:214-231` records |
| 5 | Highlight | One word, like the studio's other mark names; the ▾ half is "Choose a highlight colour" | ADR 0035 §2; `FormatMarkControls.tsx:92` |
| 6 | Text colour | The studio's spelling of colour, used in every label | ADR 0035; `commandFacts.ts:211` |
| 5, 6 | the wide half shows a small bar in the colour a press will apply | A caret has no letters to show the colour on; the bar is the answer before typing | ADR 0048 addendum; `FormatMarkControls.tsx:254-266` |
| — | Emphasis mark | A mark for stress in a spoken read, drawn as an overline; it follows the same rule as bold at an edge; no chord | ADR 0091 piece 1; `commandFacts.ts:209, 224-226` |
| 8 | not shown | The studio's canvas pastes plain text with the caret's formatting already (PM7); a separate command is not part of this pattern's unit | open point for the Edit menu record |
