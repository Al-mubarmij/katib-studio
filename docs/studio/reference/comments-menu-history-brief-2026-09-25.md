# Comments, the right-click menu and version history's place: the audit and the pattern records

Written 2026-09-25 by the main session. The owner, the same day, after using the studio:

> "the right click menu looks and behaves like highly invented
> the version history doesn't belong between craft and inspector this is also invented and in weird way, comments need their own tab and the whole comments behaviour and appearance and place everything needs to be audited as there hard to use hard to read and they're not convenient or scalable and look ugly"

This is ADR 0237's class: a surface must copy an established pattern, with its layout and words taken from published UI and UX sources, word for word. Read `docs/studio/decisions/0237-surfaces-copy-an-established-pattern.md` whole, and `docs/studio/reference/patterns/TEMPLATE.md`. The surface audit already found these surfaces invented: `docs/studio/reference/research-2026-09-25-surface-audit.md`, rows 8, 10, 12, 13, 17, 48, 49 and 53, and its detailed sections on them. Read those first.

What the main session saw in the app today, on a video project:

- **Right-click menu.** A flat list of 22 rows. It starts with Cut, Copy, Paste, Undo and Select All. Then come Bold, Italic, Underline, Strikethrough, Emphasis mark, Highlight and Text colour, each with its shortcut. Then Add on-screen text, Add quote card, Add to shot list, Mark "Hook" as a Short, Add comment, Link source passage, Keep as-is, Add pronunciation guide and Add breath mark. It is too tall to open at the pointer, so it jumps to the top of the window. Its record, `reference/patterns/the-text-context-menu.md`, allows about nine rows in at most three groups, with no shortcuts. Only its clipboard rows were built.
- **Comments.** Add comment opens a field inside the Inspector's COMMENTS card for the section, far from the words. A saved comment shows "Attached", the quoted words, and the comment's own text as a field that is always open: a click on it edits it by accident, which happened in the check. Under it are Resolve, Remove, a second always-open field and Reply. There is no author and no time. The anchor is highlighted on the page. Comments also appear in the project tree ("Comments" with a count), in the Findings panel on the Shelf, on the reader's link (`apps/share/src/client/comments.ts`) and in emails. There is no pattern record for comments in a document.
- **Version history.** A tab of the Properties dock, between Inspector and Craft (`pages/editor/PropertiesPanel.tsx`). Its record, `reference/patterns/version-history-in-a-document.md`, says it is a panel on the right of the page, opened from the last-edit clock or from File ▸ Version history ▸ See version history, while the page shows the picked version read-only.

## What to produce

1. **A new record, `comments-in-a-document.md`,** from TEMPLATE.md, for the whole of commenting in a document. Follow Google Docs first, since it is the product ADR 0236 names for working together. Cross-check against Word (for the web and desktop), Notion and Figma. Cover all of it:
   - where comments live (the margin beside the words, and the list of every comment);
   - how one is added (from the selection, the menu, the right-click menu, the shortcut);
   - what a comment card shows (the author's name and picture, the time, the text, the thread), and how it looks when it is picked and when it is not;
   - editing and deleting (the card's own menu), resolving and reopening;
   - replies, how the Reply field opens and closes, and @ mentions, following `reference/patterns/mentioning-someone-without-access.md`;
   - the list of all comments, with its filters (open or resolved, for you, by document) and how a row jumps to its place;
   - moving between comments; a comment whose words were deleted;
   - many comments at once (how the margin stacks them and how the list scales);
   - a comment in a right-to-left paragraph;
   - a viewer, a commenter and an editor, and what each may do. Follow ADR 0236 §2a: a control a role cannot use stays greyed with its reason.

   Then write the studio's own place for the list. The owner has ruled: "comments need their own tab". Find how the precedents show the list of all comments beside the page: Docs' comment history panel, Word's Comments pane, Notion's comments sidebar, Figma's comments panel. Record how the list opens and closes. The studio translates it as a Comments tab in the right dock (`PropertiesPanel.tsx`). Put that in the record's Differences table, with the owner's words as the ruling.
2. **The right-click menu record, extended.** `the-text-context-menu.md` has the clipboard and formatting rows. A document editor's right-click menu also holds its own acts: Docs has Comment and Link in it, and Word has New Comment. Find each product's full right-click menu over selected text, in order, from their help pages, and from their screens where a published page shows them. Record also how the rest are reached: submenus, a "more actions" row. Then settle where the studio's own acts go, from those precedents: comment, link a source, the video's marks, keep as-is, pronunciation, breath mark, mark as a Short. Every row you add carries its source. Where the studio has an act no precedent's menu holds, write it in the Differences table with the reason, or say it belongs in the menu bar and the toolbar only. Also record where the menu opens (at the pointer, flipping to stay on screen) and how it closes, from Apple's HIG and Microsoft's guidance.
3. **Version history's place, confirmed.** Read `version-history-in-a-document.md`. Add rows only if its sources show how the view is entered and left: what happens to the rest of the window while it is open, and how the person gets back to editing (Docs' back arrow, Figma's right sidebar). The owner has ruled that it does not belong as a tab between Craft and Inspector. Say plainly where it goes.
4. **The audit** (a separate file, `comments-menu-history-audit-2026-09-25.md`). List every place the studio shows a comment, the right-click menu or version history, file by file with line numbers. Beside each, write what the records say it should be, and what must be removed so that each thing has one home. Do the same for the reader's link and the comment emails. Say which frozen-list rows in `apps/studio/src/app/precedents.test.ts` each rebuild takes off the list.

## Working rules

- The records go to `/private/tmp/claude-501/-Users-monzirbashir-Downloads-deewan-local/0857b7be-7b95-499a-b331-0e27622cc31d/scratchpad/patterns-c3/` (the new record, the two changed records in full, and the audit). The main session copies them into the repository. Read-only on the repository: no edits, no commits, no browser, no dev server, no install.
- Read `docs/studio/research/INDEX.md` before any web search, and reuse what is there (`research/team-sharing-in-docs-figma-notion.md`, `research/trash-and-version-history-patterns.md` and any comments entry). If WebSearch fails, fetch pages directly by their known addresses with WebFetch. Keep every page you use, with its address and the date read.
- Words are quoted exactly from their sources. Never write a word a source does not hold. Where a source gives no words, say "no words given". Where you cannot reach a page, say so and name it.
- Plain English, short sentences (`docs/studio/reference/ai-writing-signs.md`).
- Your final message: the first line is the exact model name your system prompt gives you. Then, in a few lines: where comments live and look in the precedents; what the right-click menu holds; where version history goes; the file paths.
