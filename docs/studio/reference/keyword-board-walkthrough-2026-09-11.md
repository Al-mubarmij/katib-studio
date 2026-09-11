# Walkthrough: the keyword board, and the merge (ADR 0229)

Unit: C0 instrument 2, piece two. Branch `c0-i2b-keyword-board`.

**Walked 2026-09-11 by the main session (Fable 5.1), in a fresh tab against the production
bundle (`vite preview` on port 4173, the gate's own build), through the Browser pane, on the
campaign the earlier walks made.** What the screen showed is under each step it reached; the
steps it did not reach say so. Two harness notes (HANDOFF constraint 8): a Return key sent
through the pane arrives at the keyword field with an empty key name, so Enter was sent as
"Enter"; ⌘Z and ⌘S went through the Edit and File menus.

## Setup

1. `pnpm --filter @katib/studio dev`, then open `http://localhost:5175` in a fresh tab.
2. Make a campaign project (File ▸ New project ▸ Campaign), or open one the earlier walks
   made. Any project type does: every shipped type declares the node.
3. Add a second document to the job (File ▸ Add document), so the board has two documents
   to read across. This is the whole point of the page, and one document cannot show it.

## Marking, so there is something to read

4. In the Message, put a keyword on a section: select the section, open Properties ▸
   Inspector, and add `price` in the Keywords card.
5. Open a Material on its own page, paste a few sentences, select a phrase and press
   `+ keyword` under the text. Give it `price` too.
6. Mark a second phrase in the same source with a different keyword, `cost`.
7. Open the second document and put `price` on one of its sections from the Inspector.
   Save it (⌘S), then open the Message again.

**Seen (1 to 7):** the campaign opened with its two documents, Message and Newsletter; the
crash backup the earlier walk left was restored, which brought the source and its
`why they return` mark back. `price` went on Proposition from the Inspector's Keywords card.
In the source, `Two days, no fuss` was marked `price` and `the box was on my porch on
Wednesday` was marked `cost`; the heading read `3 keywords in this source`. The Newsletter's
Subject was given `price`. Both documents saved through File ▸ Save.

*Covered by tests:* the marking itself (`MaterialKeyword.test.tsx`, ADR 0228) and the
job-wide reading over one open and one closed document
(`StudioProvider.jobKeywords.test.tsx`).

## The board

8. Press **Keywords** in the project tree, directly under Names and terms. The middle pane
   shows the page, headed "Keywords", with "How this works" under the title.
9. Two groups appear, `cost` and `price`, in alphabetical order. Each has its name in a
   field with "Rename in every document" beside it, greyed until the name changes.
10. Under `price`: the line `3 places in 2 documents`, then three rows — one stamped
    `Section` reading `Message · <section title>`, one stamped `Passage` reading
    `Message · <source name> · “<the words>”`, and one stamped `Section` reading the second
    document's own title and section.
11. Press "How this works". The Help window opens on the Keywords page, in The pipeline.

**Seen (8 to 10):** the tree row `Keywords` directly under Names and terms; the page headed
Keywords with "How this works" under it; four groups, `cost`, `price`, `Speed` (a keyword an
earlier walk left on the Newsletter) and `why they return`, each with its field and a greyed
`Rename in every document`. Under `price`: `3 places in 2 documents`, then `SECTION Message ·
Proposition`, `PASSAGE Message · Untitled material · “Two days, no fuss”` and `SECTION
Newsletter · Subject`, the whole sentence in each button's name. **Defect:** on the stage every
row's words were clipped to `Mes…` and `New…`: the shipped Findings row is a four-column grid
built for the Findings panel, and its message column clips with an ellipsis. Fixed at merge,
for the class and not the instance: a list-of-places modifier on the shared row (two columns,
the message wraps), read by this board and by Names and terms' where-list alike. Step 11 was
not walked.

*Covered by tests:* the groups, the counts, the row form and the accessible names
(`KeywordBoardView.test.tsx`); the counts and rows on the real page over two documents
(`KeywordBoardJumps.integration.test.tsx`). **What only a browser shows:** the measure of
the column, the spacing between a group and the next, whether a long quoted passage wraps
or crowds the row, and whether the page reads as a board rather than a form.

## Going to a place

12. Press the row for the section in the OTHER document. The studio opens that document
    and lands on that section, with the section pulsed and the caret in it.
13. Press the back control in the project bar. It names the document you are now in.
14. Open Keywords again and press the `Passage` row. The source's own page opens, in the
    document that owns it, with its "N keywords in this source" list below the text.
15. Press "Go to the words" on that row. The caret returns to the source's body with the
    marked words selected.

**Seen (12 to 15):** the `Newsletter · Subject` row opened the Newsletter with Subject at the
top, Subject in the Inspector with its `price` chip, and the caret in the section. With the
board showing, the project bar's back control read `← Message`. The passage row opened the
source's own page inside the Message, with `3 keywords in this source` under the text and
`cost` first; `Go to the words` put the selection on `the box was on my porch on Wednesday`
in the body. Holds.

*Covered by tests:* the order of the two moves after `openDocument` resolves, for both
kinds of row (`KeywordBoardJumps.integration.test.tsx`). **What only a browser shows:**
whether the jump reads as one move or as two, whether the pulse is still running when the
eye arrives, and whether the scroll lands the section under the masthead rather than behind
it.

## The merge

16. Back on Keywords, type `cost` into the `price` group's field. A line appears under the
    field: `“cost” is already a keyword here, so the two become one.`
17. Press "Rename in every document". The page re-reads the job: one group is left, named
    `cost`, holding every place both keywords held.
18. Under that group, a line says how many documents changed, and — because the second
    document changed too — that Undo takes back the open one only.
19. Press ⌘Z. The open document's keyword goes back to `price`; the other document's does
    not, and the board re-read at the press still shows what it read then. Press Keywords
    again to re-read, and check the board now shows both keywords again for the open
    document.
20. Open the second document and check Properties ▸ History: the rename left a version to
    come back to.

**Seen (16 to 20):** `cost` typed into the `price` field brought the line `“cost” is already a
keyword here, so the two become one.` The press left one `cost` group, `4 places in 2
documents`, and the status line `Changed in 2 documents. Every one but the document you have
open is saved, so Undo takes back the open one only.`; the Message read Unsaved changes.
Edit ▸ Undo took the open document back (Proposition read `price` again) while the board
kept the merged reading. **Finding:** pressing the `Keywords` tree row while the board is
showing does nothing, because the row is already current, so "press Keywords again" is not
a way to re-read; leaving to the Message and coming back was. That re-read showed `cost`
with `2 places in 2 documents` and `price` with `2 places in one document`. Fixed at merge:
the board now re-reads when the open document's own keywords change, which an undo does
(`KeywordBoardView.test.tsx`, the last test). The Newsletter's History held the version the
merge left, 11:50:12 PM above the 3:19:22 PM save, and its Versions row read 3.

*Covered by tests:* the note before the press, the act's two words, the re-read afterwards
and the changed-documents sentence (`KeywordBoardView.test.tsx`); the merge collapsing
duplicates and the closed document's saved version (`renameKeyword.test.ts`,
`StudioProvider.jobKeywords.test.tsx`). **What only a browser shows:** step 19 — whether
the board after a ⌘Z reads as confusing, since it does not re-read on its own and the
groups then disagree with the open document until the writer presses the tree row again.
That is the one behaviour this unit could not decide without looking at it.

## The empty state, and the edges

21. Make a fresh project with nothing marked and open Keywords. It says nothing is marked
    yet and names both ways to mark something: the Inspector's Keywords card, and
    `+ keyword` under a source's text.
22. Rename a keyword to a word with different capitals (`Price`). It is a different
    keyword, so the board ends up with two groups, not one.
23. Put a keyword in Arabic on a section and check the field runs right to left and the row
    reads correctly beside an English one.

**Not walked** (21 to 23).

*Covered by tests:* the empty state and its two named controls, the exact-case rule
(`KeywordBoardView.test.tsx`, `renameKeyword.test.ts`). **What only a browser shows:** step
23 — the bidi behaviour of a row that carries an Arabic keyword, an English document title
and a quoted Arabic passage in one line.

## After the two fixes, on the rebuilt bundle

Reloaded to the gate's new build and opened the board again: every row read in full and
wrapped where it was long (`Message · Untitled material · “the box was on my porch on
Wednesday”` on two lines). Merged `price` into `cost` once more and pressed Edit ▸ Undo
with the board still showing: the `price` group came back on its own, `2 places in one
document`, beside `cost` with `2 places in 2 documents`. Holds.

## What this piece does not do

Take a keyword off everywhere (it comes off one place at a time, where it was put), group
or weight keywords for the writer, or insert a marked passage into the draft with its
citation. The last is piece three (ADR 0228 §5, ADR 0229 §7).
