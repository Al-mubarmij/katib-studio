# Writing around annotated words

_A journey record (ADR 0237), written 2026-09-25 by the annotation-edges grounding pass (`../annotation-edges-2026-09-25.md`, whose source ids are used here; the counts of today's path are its §5, from the code and the core checks in `../check/`, not walked in a browser). Provenance: Opus 5.5 · subagent · 2026-09-25. Draft for the main session; step 1 and step 7 wait on the owner's choice (`../annotation-edges-2026-09-25.md` §4.6, point 1)._

- **Journey:** a writer, drafting, writes next to words that carry something: a new sentence after a commented phrase, a word before a highlighted word, more bold on purpose, words past a source link at the end of a paragraph; the same in an Arabic paragraph; and takes each back with undo.
- **Who walks it:** every writer who comments, links or formats their own words, many times a session; in a shared project, every collaborator, beside other people's comments.
- **Primary product:** no product documents this path end to end (Docs, Word and Pages are silent on a comment's edge: the corpus's 2026-08-27 negative result, searched again this pass). The path is copied from the engines' own primitives: ProseMirror, the studio's engine, for the formatting rule (PM1, PM2, PM4) and for a record about words (PM3, `Decoration.inline`); Google Docs for the keys, because the studio's toolbar follows Docs (ADR 0048).
- **Cross-checks:** CKEditor 5 (markers, the two-step caret, remove format: CK1, CK2, CK5, CK6); Lexical (`MarkNode`, `LinkNode`, `TextNode`: LX1); Apple's text system (AP1); Word (WD1-WD5); Tiptap (TT3); Scrivener (SC1).
- **Sources:** [PM1] https://github.com/ProseMirror/prosemirror-model/blob/master/src/schema.ts · [PM2] https://github.com/ProseMirror/prosemirror-model/blob/master/src/resolvedpos.ts · [PM3] https://github.com/ProseMirror/prosemirror-view/blob/master/src/decoration.ts · [PM4] https://github.com/ProseMirror/prosemirror-commands/blob/master/src/commands.ts · [PM5] https://github.com/ProseMirror/prosemirror-schema-basic/blob/master/src/schema-basic.ts · [PM6] https://github.com/ProseMirror/prosemirror-history/blob/master/src/history.ts · [CK2] https://ckeditor.com/docs/ckeditor5/latest/features/link.html · [CK5] https://github.com/ckeditor/ckeditor5 (`model/range.ts`) · [LX1] https://github.com/facebook/lexical · [AP1] https://developer.apple.com/library/archive/documentation/Cocoa/Conceptual/TextUILayer/Tasks/SetTextAttributes.html · [AP3] https://support.apple.com/guide/pages/bold-italic-underline-and-strikethrough-tanf69e05015/mac · [GD1] https://support.google.com/docs/answer/179738 · [G22] `research/annotated-text-interaction.md`, "Extended 2026-08-27 (G22)" · [WD3] https://learn.microsoft.com/en-us/answers/questions/c06fc341-cafb-42dd-b180-55d8f5ab8908/how-to-end-a-hyperlink-in-word · [WD5] https://www.datanumen.com/blogs/3-useful-ways-change-commented-text-word-document/. All read 2026-09-25.
- **Date:** 2026-09-25

## The path

| # | Where | The person does | Meets | Record | Words |
|---|---|---|---|---|---|
| 1 | app | clicks just after a commented phrase that ends its paragraph, and types a sentence | the sentence is plain; the comment's tint ends where it did | `../typing-at-the-edge-of-an-annotated-range.md` | PM3: "By default, the decoration won't include the new content" |
| 2 | app | presses Enter there and types a line | a new paragraph, outside the comment and without the formatting | same; `../typing-at-the-edge-of-formatted-text.md` | PM4: `splitBlockKeepMarks` "Acts like `splitBlock`, but without resetting the set of active marks at the cursor." |
| 3 | app | clicks just before a highlighted word in mid-line and types a word | the word is plain; Highlight was not pressed | `../typing-at-the-edge-of-formatted-text.md` | AP1: "the attributes of the first character immediately preceding the insertion point" |
| 4 | app | clicks at the very start of a paragraph whose first word is highlighted; sees Highlight pressed; presses it, or ⌘ + \, and types | a plain word before the highlight | same; `../stepping-out-of-a-mark.md` | PM1: "or at its start when that is also the start of the parent node"; GD1: "Clear text formatting" "⌘ + \" |
| 5 | app | clicks at the end of a bold run and types more, meaning it to be bold | the words are bold; Bold looks pressed before a letter is typed | `../typing-at-the-edge-of-formatted-text.md` | PM1: "Defaults to true." |
| 6 | app | presses Bold, or ⌘ + b, and goes on | the next words are plain; Bold lets go | `../stepping-out-of-a-mark.md` | AP3: "To remove a specific format, click that button again." |
| 7 | app | clicks just after a source link that ends its paragraph and types | the words are outside the link | `../typing-at-the-edge-of-an-annotated-range.md` | CK2: "whatever text you type or formatting apply will not be inside the link"; PM5 `inclusive: false` |
| 8 | app | types between two words of the commented phrase | the comment widens and stays attached | same | G22: "Only deleting the ENTIRE anchored text detaches the comment" |
| 9 | app | presses ⌘Z after any of steps 1 to 8 | the typed words go; a record is as it was | — (no record holds undo's words yet) | PM6: "Defaults to 500 (milliseconds)." (one undo per typing group) |

**Counts:** steps 1, 2, 3, 5 and 7: 2 steps each (a click or a key, then the typing) · step 4: 3 · step 6: 1 before the typing · step 9: 1 per typing group · 0 emails · 0 typed fields.

## The studio's path today (HEAD `3ea9ac0b`)

| # | Today | Steps to the right result today | After |
|---|---|---|---|
| 1 | the comment takes the sentence, letter by letter (`packages/core/src/textRange.ts:316-337`; `../annotation-edges-2026-09-25.md` §3.1) | 5 when a paragraph follows (click at its start, type, Enter, click back at the typed line's start, Backspace to join; `../check/grow3.ts`); otherwise 8 (click the phrase so its card lights, More, Delete, type, select the words, Add comment, retype the note, Comment; `comments-in-a-document.md` rows 1, 7, 16, 18), and the note's time and replies are lost | 2 |
| 2 | the comment takes the break and the new line; Enter at the start of the next paragraph instead does the same, because the new break repeats the old one (§3.1) | as step 1 | 2 |
| 3 | right | 2 | 2 (kept) |
| 4 | right | 3 | 3 (kept); ⌘ + \ is new |
| 5 | right | 2 | 2 (kept) |
| 6 | right | 1 | 1 (kept) |
| 7 | the link takes the words (the same funnel) | 5 when a paragraph follows (the join); otherwise 8 (⌘-click, Unlink, type, then the 5 steps of `linking-a-passage-and-the-way-back.md`) | 2 |
| 8 | right (ADR 0139 addendum) | 2 | 2 (kept) |
| 9 | the words go; the comment, grown by them, shrinks back on the next write (§3.1) | 1 | 1; the record never moved |

## Variants

- **In an Arabic paragraph:** same as the path, and the same counts. The end of a run or a record is its visual left edge (`apps/studio/e2e/marks.spec.ts:76-80`). The rule goes by the order of the letters, so nothing changes; a way out by arrow key would be the weak part (`marks.spec.ts:94-96`), and this path has none. A vowel sign typed after the last letter of an annotated word joins that letter and so the record, as it does today (`packages/core/src/textRange.test.ts:73-91`). Today, steps 1 and 7 go wrong the same way (`marks.spec.ts:179-185` pins the growth; `../check/grow.ts`, `grow3.ts`).
- **A commented phrase in mid-line, a space after it:** same as the path. Today, a click after the space already gives plain text (2 steps); a click at the phrase's end does not.
- **A paste at a record's edge:** outside, like typing (PM3; CK1 for a link after a paste). Today it joins (§3.1). At a formatted run's end, plain text takes the run's formatting (PM7, AP1), kept.
- **A word before a commented word:** outside (step 3's shape); today already right, since a record's start never grew (`textRange.ts:397-399`).
- **Making a comment cover new words next to it, on purpose:** type them inside its words (step 8), or add a new comment. No source gives another gesture (WD5: "there is no built-in way to change the commented text while keeping the comment contents the same"); none is proposed.
- **Every word of a record deleted:** the record is detached and kept in its list (ADR 0019 §5); a source link shows "Reattach manuscript" (`apps/studio/src/pages/editor/InspectorTab.tsx:452-459`). Same as today.
- **An edit half inside and half outside a record:** it detaches, as today (ADR 0139's named limit; no source settles it).
- **In a shared project:** same as the path, on every device, only once every open device runs the same rule; the typist's device re-anchors the comments it sends (`packages/core/src/sharedProject/read.ts:407-450`). Today a collaborator typing at the end of someone's comment grows it for everyone (from the code; not walked).
- **Offline:** same as the path; nothing here needs the network.
- **On a phone:** the phone wall (ADR 0150); not walked.

## Differences

| Step | Studio's step | Reason | Ruling |
|---|---|---|---|
| 1, 2, 7 | text at a record's edge stays outside, for the studio's "Link" too | the studio's "Link" is a record about words, the source passage (ADR 0020; `FormattingToolbar.tsx:64-66` at HEAD), and records follow PM3, CK5 and LX1 | reverses ADR 0139 §2; waits on the owner (`../annotation-edges-2026-09-25.md` §4.6, point 1) |
| 1, 7 | a record opens on ⌘-click (Ctrl+click elsewhere), named in its tooltip; a plain click places the caret | the owner asked that a plain click place the caret | ADR 0139; the owner, 2026-08-27 |
| 4 | ⌘ + \ clears formatting and never touches a record | Docs' key (GD1); records are not formatting (CK6) | open point: a new ADR (§4.6, point 2) |
| 4 | a "No colour" row in the Highlight and Text colour menus, for colour already on words | today the only way off at a caret is to press the pressed wide half again (`swatches.ts:53-66`) | open point: the same ADR |
| 9 | typing is undone by the canvas's history; adding or deleting a record by the studio's own undo | two histories, each for its own kind of change | ADR 0019 §6; ADR 0035 Consequences |
