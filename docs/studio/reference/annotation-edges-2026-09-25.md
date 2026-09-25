# Typing at the edge of annotated and formatted text

**Provenance:** Opus 5.5 (claude-opus-5-5) · subagent · 2026-09-25. A read-only grounding pass from the pinned brief `../annotation-edges-brief-2026-09-25.md`. Nothing in the repository was changed; no browser, no dev server, no commit. Code read at HEAD `3ea9ac0b`.

**The finding in one paragraph.** The studio treats two different things with one rule. Formatting (bold, highlight, colour) is a property of the letters, and every engine read, with Apple's text system, carries it on to the next letter typed at its end (the word processors' own help pages do not say so either way, the corpus's 2026-08-20 negative result); the way out is the pressed button or a clear-formatting key. A comment, a source link, on-screen text, a shot passage or a "keep as-is" passage is a record about specific words, and every engine that has a primitive for such a record keeps typed text out of it at both edges: ProseMirror's inline decorations, CKEditor's markers (its home for comments), Lexical's MarkNode (its comments). ADR 0139 gave the records the formatting rule, citing `MarkSpec.inclusive`, which is the formatting-mark setting. Because the canvas writes the document on every keystroke, each letter typed at a record's end is a fresh "insertion at the end", so the record swallows the whole sentence, the paragraph break after Enter, and the next paragraph. That is the owner's "it just keeps appending". The fix is one rule for each family: formatting continues and is left by its own button; an anchored record never takes text typed at its edge (a vowel sign or accent that joins its last letter is the one exception) and follows its words only when the writer edits inside them.

---

## 0. What the owner said, both times

- **2026-09-25** (the brief): "it's hard to stop let's say i want to something around the annotated text that's not annotated i can't seem to do that, it just keeps appending [...] there needs to be a solution not patching, something that makes the whole things useful and smooth".
- **2026-08-27**, the message behind ADR 0139, recovered this pass from the session transcript "Teleprompter UI/UX review" (session `local_cf5a78ae…`, last active 2026-08-27T09:43Z) by chained transcript search, verbatim: "also we need to find a way with dealing with annotated text, in it's current form it's not editable, and you can't click around it without opening it and should be editable and not vanish when edited as long it's directly appended to it, it should be a part of it. and it should be edited normally just by clicking at it, and only become a button when you press shift or option with it, do you get me."

**This corrects the brief.** The brief says "The owner's G9 ruling was about clicks (a plain click places the caret), not about growth." The owner's own words did ask for growth: "as long it's directly appended to it, it should be a part of it". The record paraphrased it (`reference/owner-feedback-2026-08-27.md` row 29 says "paraphrased"), and ADR 0139 built it as "text typed at a range's END joins it". So the two owner statements pull against each other, and ADR 0222 §2 says ask once with the evidence. Section 4.6 sets out the choice.

What the 2026-08-27 words most plainly asked for is that an annotation should "not vanish when edited". That part is the interior remap (ADR 0139 addendum), and the model below keeps it.

---

## 1. What the tools do, kind by kind and place by place

### 1.1 Sources

All read 2026-09-25 unless a date is given. Engine sources were downloaded raw from each project's main branch; the files are kept in `src/` beside this document.

| Id | Source | Address |
|---|---|---|
| PM1 | ProseMirror, `prosemirror-model` `src/schema.ts`, `MarkSpec.inclusive` (same words in the studio's installed 1.25.11, `dist/index.d.ts:1059`) | https://github.com/ProseMirror/prosemirror-model/blob/master/src/schema.ts |
| PM2 | ProseMirror, `src/resolvedpos.ts`, `ResolvedPos.marks()` (lines 126-152) | https://github.com/ProseMirror/prosemirror-model/blob/master/src/resolvedpos.ts |
| PM3 | ProseMirror, `prosemirror-view` `src/decoration.ts`, `Decoration.inline` `inclusiveStart`/`inclusiveEnd` (205-218) and its mapping (58-62) | https://github.com/ProseMirror/prosemirror-view/blob/master/src/decoration.ts |
| PM4 | ProseMirror, `prosemirror-commands` `src/commands.ts`, `splitBlock` and `splitBlockKeepMarks` (407-416) | https://github.com/ProseMirror/prosemirror-commands/blob/master/src/commands.ts |
| PM5 | ProseMirror, `prosemirror-schema-basic`, the `link` mark (113-118) | https://github.com/ProseMirror/prosemirror-schema-basic/blob/master/src/schema-basic.ts |
| PM6 | ProseMirror, `prosemirror-history`, `newGroupDelay` (378-381) | https://github.com/ProseMirror/prosemirror-history/blob/master/src/history.ts |
| PM7 | ProseMirror, `prosemirror-view` `src/clipboard.ts`, plain-text paste (59-65) | https://github.com/ProseMirror/prosemirror-view/blob/master/src/clipboard.ts |
| PM8 | ProseMirror reference, `EditorState.storedMarks` | https://prosemirror.net/docs/ref/ |
| TT1 | Tiptap docs, "Schema" (the mark settings) | https://tiptap.dev/docs/editor/core-concepts/schema |
| TT2 | Tiptap docs, "Mark API" | https://tiptap.dev/docs/editor/extensions/custom-extensions/create-new/mark |
| TT3 | Tiptap source: `packages/core/src/Mark.ts` (176-201), `packages/core/src/ExtensionManager.ts` (129-135), `packages/extension-link/src/link.ts` (224-252), `packages/extension-code/src/code.ts` (125) | https://github.com/ueberdosis/tiptap |
| TT4 | Tiptap issue #2572, "Impossible to place the cursor after a mark (bold, code, etc.)", opened 2022-02-23, closed | https://github.com/ueberdosis/tiptap/issues/2572 |
| CK1 | CKEditor 5 API, `TwoStepCaretMovement` | https://ckeditor.com/docs/ckeditor5/latest/api/module_typing_twostepcaretmovement-TwoStepCaretMovement.html |
| CK2 | CKEditor 5, Link feature, "Typing around links" | https://ckeditor.com/docs/ckeditor5/latest/features/link.html |
| CK3 | CKEditor 5, Basic styles (inline code) | https://ckeditor.com/docs/ckeditor5/latest/features/basic-styles.html |
| CK4 | CKEditor 5 API, `ModelWriter#overrideSelectionGravity` | https://ckeditor.com/docs/ckeditor5/latest/api/module_engine_model_writer-ModelWriter.html |
| CK5 | CKEditor 5 engine source: `model/range.ts` (59-62), `model/position.ts` (763-777, 1068-1093), `model/markercollection.ts` (286-324) | https://github.com/ckeditor/ckeditor5 |
| CK6 | CKEditor 5, "Remove format" | https://ckeditor.com/docs/ckeditor5/latest/features/remove-format.html |
| LX1 | Lexical source: `packages/lexical-mark/src/MarkNode.ts` (154-160), `packages/lexical-link/src/LexicalLinkNode.ts` (284-290, 518-521), `packages/lexical/src/nodes/LexicalTextNode.ts` (986-1006); the playground's `CommentPlugin` builds comments from `MarkNode` | https://github.com/facebook/lexical |
| MS1 | Murray Sargent (RichEdit), "Text Insertion Point", Microsoft Learn archive | https://learn.microsoft.com/en-us/archive/blogs/murrays/text-insertion-point |
| MS2 | Microsoft Learn, `ITextRange2::GetGravity` | https://learn.microsoft.com/en-us/windows/win32/api/tom/nf-tom-itextrange2-getgravity |
| AP1 | Apple Developer Archive, "Setting Text Attributes" | https://developer.apple.com/library/archive/documentation/Cocoa/Conceptual/TextUILayer/Tasks/SetTextAttributes.html |
| AP2 | Apple `NSTextView`/`UITextView` `typingAttributes`, as quoted in `research/toolbars-and-formatting-controls.md` (read 2026-08-20; Apple's pages are script-rendered and did not load this pass) | https://developer.apple.com/documentation/appkit/nstextview/typingattributes |
| AP3 | Apple, "Add bold, italic, underline, and strikethrough to text in Pages on Mac" | https://support.apple.com/guide/pages/bold-italic-underline-and-strikethrough-tanf69e05015/mac |
| AP4 | Apple, "Link to a webpage, email, phone number, or page in Pages on Mac" | https://support.apple.com/guide/pages/add-links-tand51db403/mac |
| WD1 | Microsoft Support, "Keyboard shortcuts in Word" | https://support.microsoft.com/en-us/office/keyboard-shortcuts-in-word-95ef89dd-7142-4b50-afb2-f762f663ceb2 |
| WD2 | Microsoft Support, "Apply or remove highlighting" | https://support.microsoft.com/en-us/office/apply-or-remove-highlighting-1747d808-6db7-4d49-86ac-1f0c3cc87e2e |
| WD3 | Microsoft Q&A (community; accepted answer by an MVP moderator), "How to end a hyperlink in word?", asked 2013-09-30 | https://learn.microsoft.com/en-us/answers/questions/c06fc341-cafb-42dd-b180-55d8f5ab8908/how-to-end-a-hyperlink-in-word |
| WD4 | Microsoft Q&A (community; MVP answers), "How do I stop Word 365 from creating a hyperlink on a new line just because the previous line had a hyperlink?", asked 2019-04-22 | https://learn.microsoft.com/en-us/answers/questions/075fefcc-66c6-4fb1-806d-f29491fc516a/how-do-i-stop-word-365-from-creating-a-hyperlink |
| WD5 | DataNumen blog (third party), "3 Useful Ways to Change a Commented Text in Your Word Document", 2025-09-28 | https://www.datanumen.com/blogs/3-useful-ways-change-commented-text-word-document/ |
| GD1 | Google Docs Editors Help, "Keyboard shortcuts for Google Docs" | https://support.google.com/docs/answer/179738 |
| GD2 | Google Docs Editors Help, "Work with links & bookmarks" | https://support.google.com/docs/answer/45893 |
| GD3 | Google Docs Editors Help, "Change the color of text, objects, and backgrounds" | https://support.google.com/docs/answer/13267978 |
| GD4 | Google Docs Editors Help, "Suggest edits in Google Docs", as quoted in `reference/patterns/suggesting-edits.md` | https://support.google.com/docs/answer/6033474 |
| SC1 | Literature & Latte blog, "Use Annotations, Comments, & Footnotes in Your Scrivener Projects", 2022-11-23 | https://www.literatureandlatte.com/blog/use-annotations-comments-footnotes-in-your-scrivener-projects |
| UL1 | Ulysses Help, "Comments, Notes, Annotations" | https://help.ulysses.app/en_US/dive-into-editing/comments-notes-annotations |
| FD1 | Final Draft, "Rewriting Your Script" (the KB's ScriptNotes pages returned 403) | https://www.finaldraft.com/learn/rewriting-your-script/ |
| NO1 | Notion Help, "Intro to writing & editing in Notion" | https://www.notion.com/help/writing-and-editing-basics |

Searched and **not found** this pass, recorded so nobody buys them again: a Google Docs or Word page on what typing at a comment's edge does (confirms the corpus's 2026-08-27 negative result); a Google Docs page on typing at a link's end; a Google Docs community thread on changing a comment's words (the thread exists, 15722662, but is script-rendered and gave no text); Word for Mac's remove-character-formatting key (not on WD1's Mac table); anything first-party on typing after a footnote mark in Word or Docs; Notion's exit from a link or inline code; Pages on typing after a link or a comment; Ulysses on typing at an annotation's edge; Final Draft on editing text a ScriptNote covers.

### 1.2 The key sentences

**ProseMirror.**
- PM1: "Whether this mark should be active when the cursor is positioned at its end (or at its start when that is also the start of the parent node). Defaults to true."
- PM2: "Get the marks at this position, factoring in the surrounding marks' `inclusive` property. If the position is at the start of a non-empty node, the marks of the node after it (if any) are returned." In the code, between two text nodes the node BEFORE is the main reference.
- PM3, for inline decorations, the thing ProseMirror offers for highlighting a range without making it part of the text: "Determines how the left side of the decoration is mapped when content is inserted directly at that position. By default, the decoration won't include the new content, but you can set this to `true` to make it inclusive." The right side is the same (`inclusiveEnd`).
- PM4: `splitBlockKeepMarks` "Acts like `splitBlock`, but without resetting the set of active marks at the cursor." So plain `splitBlock`, the one the studio's Enter uses, resets them.
- PM5: the basic schema's `link` carries `inclusive: false`; `em`, `strong` and `code` take the default.
- PM6: history groups changes "Defaults to 500 (milliseconds). Note that when changes aren't adjacent, a new group is always started."
- PM7: a plain-text paste builds its text with `$context.marks()`, so it takes the marks at the caret.
- PM8: `storedMarks`: "A set of marks to apply to the next input. Will be null when no explicit marks have been set."

**Tiptap.**
- TT1, Inclusive: "If you don't want the mark to be active when the cursor is at its end, set inclusive to `false`. For example, that's how it's configured for Link marks". Exitable: "By default a mark will "trap" the cursor, meaning the cursor can't get out of the mark except by moving the cursor left to right into text without a mark. If this is set to true, the mark will be exitable when the mark is at the end of a node. This is handy for example using code marks."
- TT2 says something else for the same setting: "By default, marks are not exitable, meaning they cannot be removed by pressing backspace at the start of the mark." The source (TT3) agrees with TT1, so this record follows TT1.
- TT3, the mechanism: `exitable` binds **ArrowRight** (`ExtensionManager.ts:134`) to `Mark.handleExit`, which acts only when `currentPos.pos === currentPos.end()` (the end of the whole block), removes the stored mark and **inserts a space** (`Mark.ts:176-201`). No left-arrow or right-to-left case appears in the code read. Link: `exitable: true`, `keepOnSplit: false`, and `inclusive()` returns `this.options.autolink` (default true). Code: `exitable: true`.
- TT4, a user's report: "When a mark, such as block, code, etc, is at the end of a paragraph, it's impossible to place the cursor after said mark." and "One should always be able to type anything after a mark, even if it's the last mark on a paragraph."

**CKEditor 5.**
- CK1: "This plugin enables the two-step caret (phantom) movement behavior for registered attributes on arrow right (→) and left (←) key press." "Thanks to this (phantom) caret movement the user is able to type before/after as well as at the beginning/end of an attribute." "Note: This plugin support right–to–left (Arabic, Hebrew, etc.) content by mirroring its behavior". Leaving, enabled: `<$text a="true">bar{}</$text>baz` then → gives `<$text a="true">bar</$text>{}baz` (the caret does not move; its attributes change). A click: `_enableClickingAfterNode` "puts the selection before/after a 2-step node if clicked at the beginning/ending of the 2-step node. The purpose of this action is to allow typing around the 2-step node directly after a click." After a paste: `_enableInsertContentSelectionAttributesFixer`: "the user is no longer "trapped" by the two-step attribute of the selection, and they can type a "clean" (linkHref–less) text right away."
- CK2: "To type inside a link, move the caret to its (start or end) boundary. As long as the link remains highlighted (by default: blue), typing and applying formatting happens within its boundaries". "To type before or after a link, move the caret to its boundary, then press the Arrow key (← or →) away from the link once. The link stops from being highlighted, and whatever text you type or formatting apply will not be inside the link".
- CK3, inline code, the same shape: "To type before or after a code element, move the caret to its boundary, then press the Arrow key (→ or ←) once. The code is no longer highlighted and whatever text you type or formatting you apply will not be enclosed by the code element".
- CK4, every other attribute (bold, colour, highlight): "The gravity defines from which direction the selection inherits its attributes. If it's the default left gravity, then the selection (after being moved by the user) inherits attributes from its left-hand side."
- CK5, ranges and markers: a non-collapsed range's boundaries "stick to the "inside" of the range" (`range.ts:59-62`: start `toNext`, end `toPrevious`), and a position with `toPrevious` is not pushed by an insertion at its own offset (`position.ts:773`). So text inserted at either edge of a range stays outside it. Markers, which the source names as the home for "comments, highlights", are ranges kept by this live-range mechanism (`markercollection.ts:286-324`).
- CK6: remove format "does not remove block-level formatting (headings, images) or semantic data (links)."

**Lexical.**
- LX1: `MarkNode`, the node the playground's comments are made of: `canInsertTextBefore()` and `canInsertTextAfter()` both return `false`. `LinkNode`: the same. `TextNode`'s own doc: "If true, Lexical will attempt to insert text into this node. If false, it will insert the text in a new sibling node." (default true, so formatting continues). `AutoLinkNode` overrides this, per its comment, to "allow typing within the link".

**RichEdit (the Windows rich-text control; MS1's author is its architect).**
- MS1: "Consider an IP that immediately follows the word bold in "**bold**text". Will the next character you type be bold or not? The answer depends on whether the IP has the formatting of the preceding text run, the formatting of the following text run or some other formatting chosen in part using toolbar format commands or hot keys like Ctrl+B." A position between two runs is "an "ambiguous cp"". Programs change "the character format inheritance by changing the Gravity property".
- MS2 lists the gravity values `tomGravityUI`, `tomGravityBack`, `tomGravityFore`, `tomGravityIn`, `tomGravityOut` and describes none of them. What each does: not found.

**Apple text system.**
- AP1: "It automatically sets the typing attributes to the attributes of the first character immediately preceding the insertion point, of the first character of a paragraph if the insertion point is at the beginning of a paragraph, or of the first character of a selection." "An NSTextView maintains a set of typing attributes (font, size, color, and so on) that it applies to newly entered text, whether typed by the user or pasted as plain text." "The user can change the typing attributes by choosing menu commands and using utilities such as the Font panel".
- AP2 (via the corpus): typing attributes "are reset automatically whenever the selection changes".

**Word.**
- WD1 (Windows): "Remove manual character formatting." Ctrl+Spacebar.
- WD2: "To stop highlighting, select the arrow next to Text Highlight Color and select Stop Highlighting, or press Esc." (the highlighter pen); to remove it: "Select No Color."
- WD3, the owner's complaint in Word, from a user in 2013: "Once the cursor is at the end of the link that's made, if i press enter to start a new paragraph, or i press shift +enter to start a new line after the link in the same paragraph. Word keeps making the next line more of the same link from the previous line, no matter how many times i press enter." and "i just want to know how to tell word, Ok i'm all done with that link". Accepted answer (Suzanne S Barnhill, MVP): "Press Ctrl+Spacebar to remove the Hyperlink character style."
- WD4, 2019, the same trap after Enter; answers: "After pressing ENTER, BEFORE typing anything else, press CTRL+SPACE." and "the hyperlink character style has been attached to the paragraph mark at the end of the paragraph." Stefan Blom (MVP): "a character style can "infect" a paragraph mark and be carried over to the next paragraph".
- WD5 (third party): "there is no built-in way to change the commented text while keeping the comment contents the same." Its Draft-view method widens a comment by placing the cursor after the first or before the last letter of the commented text and typing there, that is, inside it. What typing just after the last letter does: the post does not say. That the workaround types inside suggests the edge does not extend the comment, but that is an inference, not a documented behaviour.

**Google Docs.**
- GD1: "Clear text formatting": PC "Ctrl + \" and "Ctrl + Space"; Mac "⌘ + \".
- GD2: a link is made from a dialog with a "Text" field: "Under "Text," enter the text you want to be linked." Removing: "click Remove".
- GD3: highlight and text colour are chosen from "a preset color or create a custom color"; the page names no "None" row. Whether Docs' menu has one: not found this pass.
- GD4: in Suggesting, "You'll see your change in a new color." The mode decides what is a suggestion, not the edge.

**Scrivener.** SC1, inline annotations: "when you start typing, the text will be red with a red border" and "when you want to go back to typing normal text, press Command-Shift-A (Mac) or Alt+Shift+F2 (Windows) again." Comments: "You can add comments by either inserting your cursor in your text where you want a comment to reside, or by selecting some text." Typing at a comment's edge: not found.

**Ulysses.** UL1: "Put curly braces { } around the text you want to annotate"; "The annotated text gets highlighted"; "To delete an annotation, place the cursor behind it and press or tap backspace twice." Typing at an annotation's edge: not found.

**Final Draft.** FD1: "ScriptNotes are notes you can attach to a particular script paragraph." "A block of text may be associated with a ScriptNote by selecting that text and then inserting a ScriptNote." "When the ScriptNote is opened, the text that was selected at the time the ScriptNote was created will again be highlighted." The words are lit only while the note is open, so there is no standing mark to type beside. Editing the covered words: not found.

**Notion.** NO1: "Type `**` on both sides of your text to bold." (and the same for italic, code and strikethrough). No exit gesture: not found.

**Pages.** AP3: "To remove a specific format, click that button again." (for selected text). AP4: a link's text is set in its "Display" field; "When you remove a link, the link text is retained but the link formatting is removed". Typing at a link's edge: not found.

### 1.3 Kind by kind

"Grows" means text typed at that place joins the kind. "Two states" means the caret can be on either side and a key picks which. "nf" means not found. The places are: the end of the kind; its start in mid-line; its start when it opens the paragraph; after a space that follows it; after Enter at its end; a paste at its end.

**1. A comment's range** (a note about specific words)

| Source | End | Start mid-line | Start of paragraph | After a space | After Enter | Paste at end | Way out |
|---|---|---|---|---|---|---|---|
| ProseMirror inline decoration (PM3) | does not grow (default) | does not grow | does not grow | outside | outside (the split is an insertion at the edge) | outside | none needed; each edge can opt in with `inclusiveStart`/`inclusiveEnd` |
| CKEditor marker (CK5) | does not grow | does not grow | does not grow | outside | nf (the split transform "is done in a way to not break the range"; the edge case was not read) | does not grow (an insertion) | none needed |
| Lexical MarkNode (LX1) | does not grow ("a new sibling node") | does not grow | does not grow | outside | nf | nf | none needed |
| Word | nf (WD5 widens a comment only by typing inside it) | nf | nf | nf | nf | nf | nf |
| Google Docs | nf | nf | nf | nf | nf | nf | nf |
| Scrivener comments, Notion, Pages | nf | nf | nf | nf | nf | nf | nf |
| Final Draft ScriptNote (FD1) | no standing mark; the words light only while the note is open | same | same | same | same | same | n/a |

Edits INSIDE a comment: Word and Docs keep the comment and widen or narrow it, per the corpus's 2026-08-27 G22 section (search-aggregated, no vendor page), and WD5's method relies on it.

**2. A link** (words that point somewhere else)

| Source | End | Start mid-line | Start of paragraph | After a space | After Enter | Paste at end | Way out |
|---|---|---|---|---|---|---|---|
| ProseMirror basic schema (PM1, PM2, PM5) | does not grow (`inclusive: false`) | does not grow (the node before leads) | does not grow (not inclusive) | outside | does not carry (`splitBlock` resets, PM4) | outside (plain paste takes the caret's marks, PM7) | none needed |
| Tiptap Link (TT1, TT3) | grows while `autolink` is on (the default), since `inclusive()` returns it | nf | nf | nf | does not carry (`keepOnSplit: false`) | nf | → at the end of the block inserts a space and leaves (`exitable`) |
| CKEditor Link (CK1, CK2) | two states; a click at the edge lands outside | two states | two states | outside | nf | outside after the paste (the fixer) | one arrow press away from the link; the link's highlight goes off |
| Lexical LinkNode (LX1) | does not grow | does not grow | does not grow | outside | nf | nf | none needed |
| Word (WD3, WD4; community answers) | grows (the Hyperlink character style) | nf | nf | nf | carries into the next paragraph ("attached to the paragraph mark") | nf | Ctrl+Spacebar |
| Google Docs, Pages, Notion | nf | nf | nf | nf | nf | nf | nf |

**3. A highlight, 4. a text colour, 5. bold and italic** (properties of the letters)

| Source | End | Start mid-line | Start of paragraph | After a space | After Enter | Paste at end | Way out |
|---|---|---|---|---|---|---|---|
| ProseMirror default mark (PM1, PM2) | grows | does not grow (the node before leads) | grows (PM1: "or at its start when that is also the start of the parent node") | grows only if the space itself carries the mark | does not carry (`splitBlock`, PM4) | a plain paste takes it (PM7) | the pressed button or its key (`storedMarks`, PM8) |
| Apple text system (AP1, AP2) | grows ("the first character immediately preceding the insertion point"; "font, size, color, and so on") | does not grow | grows ("the first character of a paragraph if the insertion point is at the beginning of a paragraph") | as the space | nf | "or pasted as plain text": takes the typing attributes | "menu commands and ... the Font panel"; resets when the selection changes |
| CKEditor (CK4) | grows (left gravity) | does not grow | nf | as the space | nf | nf | the button; Remove format (CK6) |
| Lexical TextNode (LX1) | grows (default true) | nf | nf | nf | nf | nf | nf |
| RichEdit (MS1) | "depends": the preceding run, the following run, or "toolbar format commands or hot keys like Ctrl+B" | same | same | nf | nf | nf | Ctrl+B; Gravity for programs |
| Word | nf (WD3/WD4 show a character style carrying on and over Enter) | nf | nf | nf | carries (WD4, for a character style) | nf | Ctrl+Spacebar (WD1); highlight "No Color" (WD2) |
| Google Docs | nf | nf | nf | nf | nf | nf | "Clear text formatting" ⌘\ or Ctrl+\ (GD1) |
| Pages | nf | nf | nf | nf | nf | nf | "click that button again" (AP3, for a selection) |

The corpus's own negative result (2026-08-20) stands: no Word, Docs or Pages end-user page says bold continues at a run's end; the engines and Apple's text system do. This pass found the same for highlight and colour: nothing end-user, and the engines treat them like bold (AP1 names colour; CK4's gravity covers every attribute not registered for two steps).

**6. An inline-code span** — ProseMirror basic `code`: default, grows (PM5). Tiptap `code`: `exitable` (TT3). CKEditor: two states, one arrow press out (CK3). Notion: backticks "on both sides" (NO1). The studio has no code mark.

**7. A suggestion (tracked change)** — Docs: the mode decides: in Suggesting, "You'll see your change in a new color" (GD4), wherever the caret is. Leaving is switching the mode, not moving the caret. Word: not read this pass. The studio has no suggestions yet (ADR 0236 unit S-17, queued).

**8. A footnote or annotation anchor** — Word and Docs footnote marks: nf. Scrivener's inline annotation is a toggle, like bold: it continues until "press Command-Shift-A (Mac) or Alt+Shift+F2 (Windows) again" (SC1). Ulysses: nf. Final Draft: attached to a paragraph (FD1). The studio's point-shaped marks: a breath mark stays before text typed at its point (`breathMarks.ts:104`); a pronunciation guide is drawn after its word and its word does not grow (section 3).

### 1.4 What the sources settle, and what they do not

- **Settled, engine level, three engines agreeing:** a range that is a record about words (ProseMirror's inline decoration, CKEditor's marker, Lexical's MarkNode) does not take text typed at either edge. Each engine offers a way to opt in; none turns it on by default.
- **Settled, engine level:** formatting continues at the end of a run in ProseMirror, CKEditor, Lexical and Apple's text system, and continues at the start only when the run opens its paragraph (ProseMirror, Apple).
- **Settled, engine level:** a link does not continue in ProseMirror's basic schema or Lexical; CKEditor gives two caret states with outside after a click or a paste. Tiptap ties it to autolink. Word continues it and users ask how to stop (WD3, WD4).
- **Mixed:** after Enter, ProseMirror's `splitBlock` drops the formatting and Word carries a character style over (WD4). The studio already follows ProseMirror.
- **Not settled by any source:** what Docs, Word or Pages do when a writer types at a comment's edge. The corpus found no page on 2026-08-27 and this pass found none.

---

## 2. How the writer steps out

| Kind | The familiar gesture | What shows which side the caret is on | Sources |
|---|---|---|---|
| Bold, italic, underline, strikethrough | Press the pressed button, or its key (⌘B, ⌘I, ⌘U), before typing; the next letter is plain | The toolbar button's pressed state at the caret | MS1 ("toolbar format commands or hot keys like Ctrl+B"); PM8; AP1 ("menu commands"); AP3 ("click that button again"); the corpus's toggleMark rule, `storedMarks \|\| $cursor.marks()` |
| Every formatting mark at once | "Clear text formatting": ⌘\ on a Mac, Ctrl+\ (or Ctrl+Space) on Windows, in Docs; "Remove manual character formatting", Ctrl+Spacebar, in Word for Windows | none named | GD1, WD1 |
| Highlight | The pressed button; to remove it from words, "No Color" (Word) | the button's colour | WD2; GD3 names no "None" row (nf) |
| Link | One arrow press away from the link (CKEditor); Ctrl+Spacebar (Word, community); → at the end of the block (Tiptap); none needed (ProseMirror basic schema, Lexical) | CKEditor: the link's highlight is on while inside and off outside | CK1, CK2, WD3, WD4, TT3, PM5, LX1 |
| Inline code | One arrow press (CKEditor); → at the end of the block (Tiptap) | CKEditor: the code's highlight | CK3, TT3 |
| Comment (a record about words) | None: in the three engines with a primitive for it, typed text never joins at an edge | the range's own tint stops where the words stop | PM3, CK5, LX1 |
| Scrivener inline annotation (formatting-like) | Press ⌘⇧A (Alt+Shift+F2) again | the red text and border | SC1 |
| Suggestion | Switch the mode from Suggesting to Editing | the mode | GD4 |

**Right to left.** CKEditor says its two-step caret "support[s] right–to–left (Arabic, Hebrew, etc.) content by mirroring its behavior" (CK1). Tiptap's exit is bound to ArrowRight only, and the code read has no right-to-left case (TT3). The studio's own real-browser suite records that at an RTL mark's logical end "ArrowLeft holds still and ArrowRight jumps past the paragraph start into the previous block — observed in all three engines", and that macOS arrows move visually (`apps/studio/e2e/marks.spec.ts:18-21, 38-41, 94-96`). RichEdit's architect: in bidi text "you can't intuit desired behavior 100% of the time", and the caret's tick mark shows the keyboard's direction (MS1). So an arrow-key way out is the least reliable in Arabic, while a toggle (⌘B) and a rule that nothing joins at an edge behave the same in both directions.

---

## 3. The studio's inventory (code at HEAD `3ea9ac0b`)

Every file:line here is HEAD's. During this pass another session's uncommitted work was on disk in `chrome.ts`, `ProseCanvas.tsx`, `FormattingToolbar.tsx` and the comment components (mtime 23:54, `git status`), so a working-tree read shifts some lines. That work adds `commentAtCaret` to `chrome.ts`, which treats a caret as on a comment only when it is strictly inside its drawn words (`words.from < pos && pos < words.to`): the same edge-is-outside reading the model below takes. It is not this pass's, and nothing here depends on it.

### 3.1 How an edit reaches the records

Every canvas transaction that changes the document calls `onChange` (`useProseCanvas.ts:901-929`), which calls `editSection` for each changed section with `record: false` (`ProseCanvas.tsx:466-510`), which runs `updateSection` (`StudioProvider.tsx:3931`). So **every keystroke is its own body write**. `updateSection` (`packages/core/src/document.ts:1920-2004`) remaps formatting spans (`remapTextMarks` when the canvas sends none; the canvas always sends its own, 1951-1958), then hands the old and new body to five range families (1980-1994): comments, source-passage links, screen notes, shot rows, do-not-translate. Each goes through `reanchorDurableTextRangeAfterEdit` (`textRange.ts:418-433`): end growth first (`growDurableTextRangeAtEnd`, 316-337), then the interior remap (`growOrRemapDurableTextRangeInterior`, 370-406), then the plain quote re-match (249-288). Pronunciation terms re-match without growth (`document.ts:1995-1998`); breath marks remap by offset (2003, `breathMarks.ts:78-106`).

Checked this pass with the real core functions (scratchpad `check/grow.ts`, `check/grow2.ts`, run with the repo's own `jiti`; nothing in the repo touched), one call per keystroke as the canvas makes them, comment on "dives" in "The falcon dives":

| Case | Quote afterwards | State |
|---|---|---|
| type " toward the river. Then" at the end | "dives toward the river. Then" | attached |
| type " very" at the end, mid-line | "dives very" | attached |
| Enter at the end, then "New line" | "dives\n\nNew line" | attached |
| Enter at the section's end, then "Next" | "dives\n\nNext" | attached |
| type "swiftly " at the start | "dives" | attached |
| Arabic: comment on "ينقض", type " على الفريسة" at the end | "ينقض على الفريسة" | attached |
| paste " Pasted sentence here." at the end | "dives Pasted sentence here." | attached |
| undo of " down" in one step | "dives" | attached |
| the interior remap alone, "x" inserted at the end | "divesx" | (it grows too) |
| caret after the following space, type "very " key by key | "dives" | attached |
| paste "very " after the following space, one step | "dives very" | attached (the diff cannot see the caret) |
| Backspace the last letter | "dive" | attached |
| delete the whole word | "dives" | detached |
| Enter inside ("div\|es") | "div\n\nes" | attached |
| paste "plunges" over "dives" | "plunges" | attached (shared end letters "es" read as an interior edit) |
| paste over "dives fa" (crosses the end) | "dives" | detached |
| paste over "on div" (crosses the start) | "dives" | detached |
| a paragraph follows ("dives\n\nNext para."): Enter at the start of that next paragraph | "dives\n\n" | attached (the break is read as typed at the end, because the new break repeats the old one; typing in the new empty paragraph then grows it further) |
| the join workaround: click at the next paragraph's start, type " It lands.", Enter, click back at the start of " It lands.", Backspace | "dives" | attached (the one path to plain text after a commented phrase that ends its paragraph; `check/grow3.ts`) |

### 3.2 Every mark and every anchored family

| Family | What it is for | How it is drawn | End | Start | Enter at end | Paste at end | Inside | Delete across | Undo |
|---|---|---|---|---|---|---|---|---|---|
| Bold, italic, underline, strikethrough (ADR 0035 and addendum) | the writer's own emphasis | `marks.css:327, 330, 348, 363`; real ProseMirror marks, `canvasSchema.ts:219-244` | continues (`inclusive` default, `canvasSchema.ts:197-217`) | mid-line: plain; at the paragraph's start: continues (PM1) | new paragraph plain (`baseKeymap` `splitBlock`, `shared/canvas/keymap.ts:286`; PM4) | plain paste takes it (PM7) | continues | the span goes with its letters; a write without canvas marks is clipped by prefix/suffix (`textMarks.ts:355-406`, ADR 0035 §5) | one step with the typing, canvas history (ADR 0035 Consequences) |
| Emphasis (ADR 0091 piece 1) | stress on a spoken read | overline, `marks.css:384`; `canvasSchema.ts:241` | continues | as bold | as bold | as bold | as bold | as bold | as bold |
| Highlight, text colour (ADR 0035 §2) | the writer's colour | washes `marks.css:418-450`, ink `453` on; `canvasSchema.ts:242-243` | continues | as bold | as bold | as bold | as bold | as bold | as bold |
| Comment (ADR 0019, ADR 0237 C-4) | a note on words | wash `.pc-comment`, `marks.css:62`; open ones only, `chrome.ts:311-332` | **grows on every keystroke** (3.1) | stays outside (`textRange.ts:397-399`) | **grows over the break and the next line** | **grows** | remaps (ADR 0139 addendum) | crossing an edge: detaches (`textRange.ts:394-396`); the whole run: detaches, kept in the Comments tab (ADR 0019 §5) | typed text leaves on undo and the next write shrinks the range back (3.1); a comment's own add and delete use the provider's undo (ADR 0019 §6) |
| Source-passage link, manuscript end (ADR 0020); the toolbar's "Link" (`FormattingToolbar.tsx:64-66`) | where the words came from | solid 1px `--w-chart-2`, `marks.css:80-85`; `chrome.ts:333-340` | **grows** | outside | **grows** | **grows** | remaps | as comment; "Reattach manuscript" shows only once detached (`InspectorTab.tsx:452-459`) | as comment |
| Screen note: on-screen text and quote card (ADR 0025) | a graphic's words | dotted `--w-chart-6`, `marks.css:98-103`; `chrome.ts:341-348` | **grows** | outside | **grows** | **grows** | remaps | as comment | as comment |
| Shot passage (ADR 0025 addendum, ADR 0054) | a shot-list row's words | dashed `--w-chart-3`, `marks.css:119-124`; its delivery marker at the start, `chrome.ts:543-550` | **grows** | outside | **grows** | **grows** | remaps | as comment | as comment |
| Do-not-translate (ADR 0072) | a passage kept as-is | dashed 2px `--w-chart-4`, `marks.css:143-148`; `chrome.ts:357-364` | **grows** | outside | **grows** | **grows** | remaps | as comment | as comment |
| Pronunciation first mention (ADR 0073) | how a word is said | a widget after the word, `side: 1`, `chrome.ts:563-586` | does not grow (`document.ts:1995-1998`); letters typed onto the word land after the guide (inferred from the widget's place; not seen) | outside | outside | outside | the quote must survive exactly, or it detaches (`documentDeliverables.ts:859`) | detaches, keeps the term | follows the body |
| Breath mark (ADR 0091 piece 2) | a pause between words | a `/` widget, `side: 1`, `chrome.ts:603-610` | a point: stays before text typed at it (`breathMarks.ts:104`) | same | same | same | dropped if its point is inside a changed middle (`breathMarks.ts:106`) | dropped | follows the body |
| Paragraph direction (ADR 0175) | a paragraph's direction | the paragraph's `dir` | paragraph-level, not a run; carried by ProseMirror through a split (`canvasSchema.ts:146-152`); Enter at the end not checked this pass | | | | | | |

### 3.3 What the writer sees at a boundary today

- **Formatting:** the toolbar's pressed state is the caret's answer: `readActiveMarks` returns `state.storedMarks ?? $cursor.marks()` at a caret (`useProseCanvas.ts:1433-1446`), drawn as `aria-pressed` (`FormatMarkControls.tsx:241`). A press at a caret writes or removes a stored mark (`useProseCanvas.ts:1373-1379`). The highlight and colour menus have no row that removes the colour (`FormatMarkControls.tsx:301-323`); the only way off at a caret is the pressed wide half, which re-applies the active swatch and so toggles it off (`swatches.ts:53-66`). No "Clear formatting" command exists (none in `commands.ts`, `contextMenus.ts` or any pattern record, grepped).
- **Anchored records:** nothing. The caret is the browser's; no toolbar control reflects a record at the caret. The mark's tooltip reads "⌘-click to open" or "Ctrl+click to open" (`chrome.ts:305`). A plain click on a comment lights its card (`chrome.ts:465-492`).
- **In a shared project** the typist's device runs the same funnel, and comments leave as record changes computed from that device's document (`packages/core/src/sharedProject/read.ts:407-450`). So a collaborator typing at the end of someone else's comment grows it for everyone. Inferred from the code; not walked.

---

## 4. One model for the whole studio

### 4.1 Two families, one rule each

**Formatting: bold, italic, underline, strikethrough, emphasis, highlight, text colour.** These are properties of the letters (ADR 0035 §1: a mark "IS a property of the text"). The rule is the engines' rule, and the studio already has it:

- Text typed at the end of a run continues it (PM1, PM2, AP1, CK4, LX1).
- Text typed at a run's start in mid-line does not (PM2: the character before leads; AP1).
- Text typed at the very start of a paragraph takes the paragraph's first character's formatting (PM1, AP1).
- Enter at the end starts the new paragraph plain (PM4; the studio's `splitBlock`). Word carries a character style over the break, and WD3/WD4 are its users asking how to stop; the studio keeps ProseMirror's answer.
- A plain-text paste takes the formatting at the caret (PM7; AP1 "or pasted as plain text").
- The way out is the button that shows pressed, or its key, pressed once before typing (section 2). Kept.

**Anchored records: comment, source-passage link, on-screen text, quote card, shot passage, do-not-translate passage, pronunciation first mention.** These are records about specific words, with their own identity (ADR 0019 §1, ADR 0035 §1's own contrast). The rule is the one the three engines give their record primitives (PM3, CK5, LX1):

- **Text typed at either edge never joins the record**: at its end, at its start, after Enter at its end, and in a paste at its end. The caret at an edge is always outside for new text.
- **One exception at the end: a combining mark.** A mark typed at the end that joins the last letter (an Arabic vowel sign, as the tanwin in مرحباً, or an accent, as in café) is part of that letter, so it joins the record. The studio stores a range only on letter boundaries (`captureDurableTextRange`, `textRange.ts:213-223`), and its own test shows that leaving such a mark outside would detach the record (`packages/core/src/textRange.test.ts:73-91`). This matters most in Arabic, where vowel signs are often added after the word is written. No engine page read covers it: not found; the rule comes from the studio's own letter-boundary rule.
- **An edit strictly inside the record's words follows them**: typing, deleting or replacing inside widens or narrows the range and keeps it attached (the Word/Docs standard the corpus records in G22; ADR 0139 addendum). Kept.
- **Enter inside** keeps the record whole across the two paragraphs (kept; CK5's split transform: "Always one range is returned. The transformation is done in a way to not break the range.", `range.ts:619-623`).
- **Destroying the whole run** detaches it, and the record stays findable (ADR 0019 §3 and §5). Kept.
- **An edit that crosses an edge** detaches, as today (ADR 0139's named limit). No source settles this case; recorded as open, not changed.

Stated as the core needs it: an insertion (an edit that replaces nothing) landing exactly at `start` or exactly at `end` stays outside, unless it only extends the last letter (the combining-mark case above); any other edit whose replaced text lies within `[start, end]` remaps the range. That is CKEditor's stickiness, start `toNext` and end `toPrevious` (CK5). In the studio's code it means end growth leaves the chain, and the interior remap refuses an insertion exactly at `end` as it already refuses one exactly at `start` (`textRange.ts:397-399`). Where that lives is the build brief's business; this pass only names the seam.

**Why the studio's "Link" follows the record rule and not Word's.** The toolbar's "Link" is a source-passage record (`FormattingToolbar.tsx:64-66`), drawn as a solid underline like a hyperlink. For hyperlinks, ProseMirror's basic schema (PM5), Lexical (LX1) and CKEditor after a click or a paste (CK1, CK2) all keep typed text out; Word keeps it in, and its users ask how to stop (WD3, WD4). The record rule and the majority hyperlink rule agree.

**What the diff limit becomes.** ADR 0139 says a string diff cannot see the caret, and chose the inside reading when typed text repeats what follows the edge. Under the model the outside reading is taken, which is what the engines do when the caret sits at the edge. The one case it can misread is a letter typed just before a record's last letter that repeats that letter ("sa|t" + "t"): it reads as an edge insertion and stays outside. The writer sees the tint stop and can type it inside again. Named, not hidden. The same outside reading also settles the case found in 3.1, where Enter at the start of the next paragraph repeats the break after a record and is read today as typed at its end.

**Deliberately making a record cover new words.** No source gives a gesture for it. Word: "there is no built-in way to change the commented text while keeping the comment contents the same" (WD5, third party); its workaround types inside the comment. Docs: nf. The studio's own "Reattach manuscript" exists only for a detached source link (`InspectorTab.tsx:452-459`). Under the model the writer types the new words inside the record's words, or makes a new one. A dedicated "extend" control would be invented; this pass does not propose one.

### 4.2 The one way out, the same for every kind

- **Anchored records need none.** The writer clicks at the edge, or arrives there by arrow keys, and types; the text is plain, exactly as beside any other words. Nothing to learn, nothing to press, and it behaves the same in Arabic because the rule is logical, not visual.
- **Formatting: the pressed button, or its key.** It is already built (`useProseCanvas.ts:1373-1379`, `FormatMarkControls.tsx:241`) and it is what RichEdit's architect, Apple, Pages and Scrivener name (section 2).
- **One key for every formatting mark at once: "Clear text formatting", ⌘\ on a Mac, Ctrl+\ on Windows** (GD1). The studio follows Docs' toolbar order (the corpus's `toolbars-and-formatting-controls.md`), so Docs' key is the consistent choice; Word's Ctrl+Spacebar (WD1) is the other one. It clears formatting and never an anchored record: CKEditor's remove format "does not remove ... semantic data (links)" (CK6). It does not exist in the studio today and needs its own ADR (ADR 0035's set of commands).
- **A "No Color" row in the Highlight and Text colour menus** (WD2's word; the studio spells it "No colour" under its own "Text colour"). Today the only way to take a colour off at a caret is to press the pressed half again (`swatches.ts:53-66`). Docs' "None": nf. Needs the same ADR.
- **Not adopted: CKEditor's two-step caret.** It is documented for links and inline code only (CK2, CK3), not for comments or bold; it asks the writer to learn an extra arrow press; and the studio's own suite records that arrow keys at an RTL mark's edge are unreliable across the three engines (`marks.spec.ts:94-96`). Tiptap's `exitable` is narrower still: ArrowRight at the end of a block, and it types a space (TT3). A precedent for either as the familiar way out of bold or a comment: nf.

### 4.3 What the caret and the toolbar show at a boundary

- **Formatting:** the toolbar's pressed state is the answer for the next letter, read from the same expression the engine inserts with (kept). The Highlight and Text colour halves show the swatch about to apply (`FormatMarkControls.tsx:255-265`). No source gives a caret shape for formatting; RichEdit's tick mark shows only the keyboard's direction (MS1), and the browser draws it.
- **Anchored records:** nothing at the edge, because nothing joins there. Inside, the record's own tint or underline (kept), and a plain click on a comment lights its card (kept, ADR 0237 C-4). If the owner chose two states (4.6, option b), CKEditor's cue would come with it: the record's own drawing turns on while the caret is inside and off outside (CK2).
- **Arabic:** no special case. The end of an RTL record is its visual left edge (`marks.spec.ts:76-80`), and nothing grows there either.

### 4.4 Enter, paste and undo

| Act | Formatting | Anchored record |
|---|---|---|
| Enter at the end | new paragraph plain (kept) | outside (changed: today it joins the break and the next line) |
| Enter inside | the letters keep their marks (kept) | one record across both paragraphs (kept) |
| Paste at the end | plain paste takes the caret's formatting (kept); a rich paste brings its own | outside (changed: today it joins) |
| Paste over part of it | the pasted text's own marks | inside: remaps (kept); across an edge: detaches (kept, open) |
| Paste over all of it | the pasted text's own marks | detaches (kept); the shared-letters artefact (3.1) named |
| Undo of typing at the edge | one step removes the letters and their formatting (kept) | nothing to restore; the record never moved (changed: today the next write shrinks it back) |
| Undo of an edit inside | one step (kept) | the next write remaps the range back (kept, 3.1) |
| Undo of adding or removing the record | not a record | the provider's undo (ADR 0019 §6, kept) |

### 4.5 What it overturns

| Record | Point | Verdict | Why |
|---|---|---|---|
| ADR 0139 §2 | "text typed at a range's END joins it", for all five range families | **overturned** | The cited evidence, `MarkSpec.inclusive`, is the formatting-mark setting. The engines' primitives for records (PM3, CK5, LX1) keep edge text out by default. The per-keystroke funnel makes the growth unbounded (3.1). The owner, 2026-09-25. |
| ADR 0139 §2 | "No source checked … gives a mark BACKWARD growth" | **refuted as a statement about marks** | PM1 names the start of the parent; AP1 names "the beginning of a paragraph". Moot for records under the model. |
| ADR 0139 §2 | the edge reading of an ambiguous insertion ("what `inclusive: true` gives") | **replaced** | the outside reading (CK5) |
| ADR 0139 addendum | the interior remap | **kept, narrowed** | an insertion exactly at `end` is an edge (`textRange.ts:396-405` lets it through today) |
| ADR 0139 Consequences | `e2e/marks.spec.ts` pins growth at the end, English and Arabic (`:130-136`, `:179-185`) | **the pins invert** | |
| ADR 0139 tests | `packages/core/src/textRange.test.ts:49-71` (growth at the end, English and Arabic) and `:242-249` (the edge insertion takes the growth path) | **invert** | the model |
| ADR 0139 tests | `textRange.test.ts:73-91` (a combining mark typed at the end joins) | **kept** | the letter-boundary exception above |
| ADR 0139 tests | `packages/core/src/rangeComments.test.ts:203-221` (a comment's end joins, through `updateSection`) and `documentDeliverables.test.ts:1097-1113` (a screen note, a shot row and a do-not-translate mark grow) | **invert** | the model; the full list is `annotation-edges-audit-2026-09-25.md` §3 |
| `reference/owner-feedback-2026-08-27.md` row 29 | "text typed at a range's END joins the range" | **reversed if the owner agrees** (4.6) | |
| `research/annotated-text-interaction.md` G9 (ii) | "the evidenced scope is END-boundary growth only" | **needs a dated extension** | it read the formatting setting as the record rule; this pass's sources are the correction |
| `canvasSchema.ts:197-217` comment | formatting stays `inclusive: true` | **kept** | PM1, AP1, CK4, LX1 |
| ADR 0035 | the seven marks, their remap, their undo | **kept**; Clear text formatting and No colour are additions for a new ADR | GD1, WD1, WD2, CK6 |
| ADR 0019 §3 | conservative re-anchoring | **kept, and restored** | ADR 0139 had loosened it at the edge |
| ADR 0091, ADR 0175, ADR 0237 | emphasis, breath marks, paragraph direction, pattern records | nothing overturned | |
| ADR 0240 | a version on the wire | nothing overturned; see 4.6 point 4 | |

### 4.6 What the owner must decide

1. **The two statements.** 2026-08-27: "as long it's directly appended to it, it should be a part of it". 2026-09-25: "it just keeps appending". The choices, with their evidence:
   - (a) **Never at the edge; inside follows** (the model). Three engines' record primitives (PM3, CK5, LX1). Words become part of a comment when typed inside it, which is also how Word's own workaround works (WD5).
   - (b) **Two caret states at a record's edge** (CKEditor's link model, CK1, CK2): outside after a click or a paste, one arrow press to go inside and type into the record. Evidence for links and inline code; for comments, nf; in Arabic the arrow keys are the least reliable part (`marks.spec.ts:94-96`).
   - (c) **Grow until a space, punctuation or Enter.** No source found; it would be invented.

   This pass recommends (a).
2. **Clear text formatting (⌘\) and a No colour row.** New commands for a new ADR; Docs' key rather than Word's Ctrl+Spacebar, because the studio follows Docs' toolbar.
3. **A formatting run that opens a paragraph continues backward** when the writer types at the paragraph's very start (PM1, AP1). The model keeps it; the pressed button shows it before a letter is typed.
4. **Every open device must change together.** In a shared project the typist's device reanchors everyone's comments and sends them (3.3). A tab still on the old rule would keep growing comments for everybody. ADR 0240's protocol number is the existing tool for that; whether to use it is the main session's call.

---

## 5. The journeys, counted before and after

A step is one press, click or key chord; typing the intended words is one step. "Before" is HEAD `3ea9ac0b` as the code and the core check (3.1) show it; nothing here was walked in a browser. The full path, step by step, is `journeys/writing-around-annotated-words.md`.

| # | Journey | Before: steps, result | Before: shortest right result | After |
|---|---|---|---|---|
| 1 | Type a new sentence after a commented phrase that ends its paragraph | 2 (click at the end, type): **wrong**, the comment takes the sentence | 5 if a paragraph follows (click at its start, type, Enter, click back at the typed line's start, Backspace to join; `check/grow3.ts`); otherwise 8 (click the phrase so its card lights, More, Delete, type, select the words, Add comment, retype the note, Comment), losing the note's time and replies | **2**, plain |
| 1b | The same phrase in mid-line, a space after it | 2 from after the space: right; 2 from the phrase's end: wrong | 2 (click after the space) | **2** from either place |
| 1c | Press Enter after a commented phrase and type on the new line | 2 (Enter, type): **wrong**, the comment takes the break and the line; pressing Enter at the start of the next paragraph instead does the same (3.1) | as 1 | **2**, plain |
| 2 | Add a word before a highlighted word, mid-line | 2: right (the character before leads) | 2 | **2** (kept) |
| 2b | Add a word before a highlighted word that opens its paragraph | 2: highlighted (PM1) | 3 (click, press the pressed Highlight half, type) | **3** (kept); or click, ⌘\, type |
| 2c | Add a word before a commented word | 2: right (the start never grew) | 2 | **2** (kept) |
| 3 | Continue a bold run on purpose | 2 (click at its end, type): right, B shows pressed | 2 | **2** (kept) |
| 3b | Start bold at a caret, then stop | 3 (⌘B, type, ⌘B) | 3 | **3** (kept) |
| 4 | Write past a source link at a paragraph's end | 2: **wrong**, the link takes the words | 5 if a paragraph follows (the join); otherwise 8 (⌘-click, Unlink, type, then the 5 steps of linking again, `journeys/linking-a-passage-and-the-way-back.md` counts) | **2**, plain |
| 5 | Journeys 1 and 4 in an Arabic paragraph (the end is the visual left edge) | 2: **wrong** (`e2e/marks.spec.ts:179-185` pins the growth in Arabic) | as 1 and 4 | **2**, plain |
| 6 | Undo each | 1: ⌘Z (one per typing group, PM6) takes the words back and the next write shrinks the record back (3.1) | 1 | **1**: ⌘Z takes the words back; the record never moved |

Every "after" count equals the count for typing beside plain words, which is the owner's bar: "Typing plain text beside an annotation must be as easy as typing anywhere else."


---

## The pass's report to the main session, verbatim (2026-09-25)

Opus 5.5

All files are in `/private/tmp/claude-501/-Users-monzirbashir-Downloads-deewan-local/0857b7be-7b95-499a-b331-0e27622cc31d/scratchpad/annotation-edges/`. Nothing in the repository was changed, and there was no browser, dev server or commit.

**Files written**
- `annotation-edges-2026-09-25.md`: the main document. It covers what the tools do for each kind and place, with sources; the ways out; the studio's inventory at HEAD `3ea9ac0b`; the model; and the journeys with step counts.
- `typing-at-the-edge-of-formatted-text.md`, `typing-at-the-edge-of-an-annotated-range.md` and `stepping-out-of-a-mark.md`: the three pattern records, each with Elements, Caret states, Steps and a Differences table where every row has all four cells.
- `journeys/writing-around-annotated-words.md`: the journey record.
- `annotation-edges-audit-2026-09-25.md`: every kind and edge marked kept, changed or gone, with HEAD file:line, and every test that pins growth today.
- `progress.md`, plus `check/grow.ts`, `grow2.ts` and `grow3.ts`. These run the real core functions on each case; they only read.
- `src/`: the raw sources that were fetched.

**The model**
- **Formatting stays as it is.** That covers bold, italic, underline, strikethrough, emphasis, highlight and colour.
  - Typing at the end of a run continues it.
  - Typing at its start mid-line gives plain text.
  - At the very start of a paragraph, the paragraph's first letter's formatting carries on.
  - Enter starts the new paragraph plain, and a plain paste takes the formatting at the caret.
  - The way out is the pressed button or its key.
  - Two things would be added: Clear text formatting (⌘\ on a Mac, Ctrl+\ elsewhere) and a "No colour" row in both colour menus.
- **Anchored records never take text typed at either edge.** These are comments, source links, on-screen text and quote cards, shots, and "keep as-is" passages.
  - That holds for typing, Enter and paste.
  - Edits inside the words still move the record with them. Enter inside keeps one record. Deleting all the words detaches it, and it is kept.
  - The one exception is a vowel sign or accent typed at the end: it joins the last letter, so it joins the record. Left outside, it would split the letter and detach the record (`textRange.test.ts:73-91`). This matters for Arabic.
  - The evidence is three engines agreeing: ProseMirror's inline decorations, CKEditor's markers and Lexical's MarkNode. Docs, Word and Pages publish nothing on it.
- CKEditor's two-step caret is not adopted. It is documented only for links and inline code, and the studio's own browser tests found arrow keys unreliable at a right-to-left edge.

**ADR points it overturns**
- ADR 0139 §2's growth at the end, for all five record families.
- ADR 0139's claim that no source gives a mark backward growth. ProseMirror's own docs and Apple's text system both say it does at a paragraph's start.
- ADR 0139 §2's rule that an unclear insertion at the edge counts as inside. It becomes outside.
- The ADR 0139 addendum's inside rule is kept, but it must stop taking an insertion exactly at the end. Today it grows there too.
- Tests to invert: `textRange.test.ts:49-71` and `242-249`, `rangeComments.test.ts:203-221`, `documentDeliverables.test.ts:1097-1113`, and the typing checks in `e2e/marks.spec.ts:130-136` and `179-185`.
- Records to update: feedback register row 29 is reversed, and the corpus entry G9 (ii) needs a dated extension.
- ADR 0019 §3's cautious re-anchoring comes back. ADRs 0035, 0091, 0175, 0237 and 0240 are not overturned.

**Journeys, steps before and after**

| Journey | Before | After |
|---|---|---|
| A sentence after a commented phrase at a paragraph's end | 2 steps, but the comment swallows the sentence. The right result takes 5 if a paragraph follows (a join trick), or 8 otherwise (delete the comment and add it again, losing its time and replies) | 2 |
| Enter after the phrase, then typing | same as above | 2 |
| A word before a highlighted word, mid-line | 2 | 2 |
| The same at a paragraph's start | 3 | 3 |
| Continuing bold on purpose | 2 | 2 |
| Writing past a source link at a paragraph's end | wrong result; 5 or 8 to get it right | 2 |
| The same journeys in Arabic | the same counts | the same counts |
| Undo | 1 | 1 |

**New findings**
- **The brief is wrong about the owner's 2026-08-27 words.** They did ask for growth: "as long it's directly appended to it, it should be a part of it". So the owner's two statements pull against each other.
- **Enter at the start of the next paragraph also grows the comment.** The new paragraph break repeats the old one, so the code reads it as typed at the comment's end.
- **The shared-letters paste.** Pasting a word over a commented word keeps the comment when the two words share end letters, as with "plunges" over "dives". This is open.
- **In a shared project, the growth reaches everyone.** The typist's device re-anchors and sends every comment.

**What the owner must decide**
1. Which of their two statements stands. The options:
   - (a) nothing joins at an edge, and edits inside follow the words. Recommended.
   - (b) CKEditor-style two caret states at a record's edge, with an arrow press to go inside.
   - (c) grow until a space. No source supports this; it would be invented.
2. Whether to add Clear text formatting (⌘\) and a "No colour" row. Both need a new ADR.
3. Whether to keep the rule that formatting carries backward at a paragraph's start. The records keep it.
4. How every open device moves to the new rule together in a shared project. ADR 0240's protocol version is the existing tool; this one is your call.

The other session's uncommitted edits to the canvas files are no longer on disk; the tree is clean at `3ea9ac0b`. The line references were already pinned to that commit, so none of them moved.

_Main session, 2026-09-26: filed as evidence. Nothing enters the plan until an ADR takes it in, after the owner answers point 1 (ADR 0222 §2: two owner statements disagree, so ask once with the evidence). Point 4 is the main session's to settle in that ADR._
