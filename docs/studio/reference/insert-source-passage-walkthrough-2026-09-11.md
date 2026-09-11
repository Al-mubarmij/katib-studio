# Walkthrough: a source passage goes into the writing, cited (ADR 0230)

Unit: C0 instrument 2, piece three. Branch `c0-i2c-insert-passage`.

What the tests already hold is named under each part, so a walk spends its time on what
only a browser can answer: where the caret lands, what a greyed control says on hover,
and whether the two controls read as one act rather than two.

**Walked 2026-09-12 by the main session (Fable 5.1), in a fresh tab against the production
bundle (`vite preview` on port 4173, the gate's own build), through the Browser pane, on the
campaign the earlier walks made, with the source open in the Read-beside pane.** What the
screen showed is under each part it reached; the parts it did not reach say so. Harness
notes (HANDOFF constraint 8): the selection in the source was set through the field's own
`setSelectionRange` and a `mouseup`; ⌘Z went through the Edit menu.

## Setup

1. `pnpm --filter @katib/studio dev`, then open `http://localhost:5175` in a fresh tab.
2. Open a project that has Materials in its tree. Any project type does.
3. Open one Material on its own page (click its row in the project tree) and paste or
   type a few sentences into its body if it is empty.
4. Click a section of the script in the project tree, so the writing has somewhere to
   receive words. Come back to the Material.

## Inserting the words that are selected

5. Under the source's text, beside `+ keyword`, there is a second button:
   **Insert into the writing**. Before anything is selected it is greyed, and hovering it
   says "Select words in this source first."
6. Select a phrase in the body. The button becomes available, and a screen reader reads
   it as "Insert" followed by the selected words in quotes, "into the writing".
7. Press it. The words appear in the script exactly as they stand in the source — no
   quotation marks, no source name after them. The passing line says
   `Inserted into <section>, linked to <source>.`
8. You are still on the Material's page, still looking at the source. Press it again with
   a second phrase selected: the second lot of words lands after the first, with one
   space between them and no blank line.

**Seen (1 to 7):** Proposition selected in the tree, the source opened in the pane beside the
manuscript. `Insert into the writing` sat beside `+ keyword`, greyed, and hovering it said
"Select words in this source first." With `I ordered on Monday` selected the button was named
`Insert “I ordered on Monday” into the writing`; pressed, the words appeared in Proposition
(Words 4) with no marks added, the passing line read `Inserted into Proposition, linked to
Untitled material.`, the Inspector's Sources card listed the link with both ends attached,
the section head gained its `1 source` chip, and the source read Used. Holds.

**Seen (8), a defect:** the second insert (`Two days, no fuss`, from its row) landed BEFORE
the first: `Two days, no fuss I ordered on Monday`. The caret had not been put after the
first words. Two causes, both fixed at merge: the caret was placed one animation frame after
the commit, before the canvas had taken the new body; and the canvas's `focus(id, end, end)`
matched nothing for a collapsed range and did nothing. The caret is now a pending state
placed once the section holds the words, and a collapsed range places a caret.

**Covered by tests:** the button's two states and its accessible name
(`MaterialInsert.test.tsx`); the words landing at the caret with their link and the
notice's wording, and a second insert landing after the first
(`InsertSourcePassage.integration.test.tsx`); the spacing rule in all
four of its cases (`passageLinks.test.ts`).

**What the walk must look at:** whether one press reads as one act — the words appearing
where you meant them, not somewhere you have to go and find.

## The citation that came with them

9. Go to the section the words landed in. They carry ADR 0020's quiet link decoration.
10. Open the Inspector. The link is in its source-links list, and pressing it goes back
    to the source.
11. Back on the Material, the marked-passage row for those words now reads
    "Attached · Linked to the script".
12. Press ⌘Z once. The words and the link go together — the script is as it was and the
    Inspector's list is empty again. Nothing was saved: ⌘S is still what makes the
    checkpoint.

**Seen (9 to 12):** the inserted words carried the `pc-source-passage` decoration in the
canvas; the Inspector's Sources card read `Untitled material · Source attached · Manuscript
attached`, `Source: “I ordered on Monday”`, `Manuscript: “I ordered on Monday”`. Edit ▸ Undo
took the second insert's words and its link back together (one link left, the body
`I ordered on Monday`). Step 11 not walked (the inserted words were not a marked passage).

**Covered by tests:** the row's "Linked to the script" and the single undo taking both
halves (`InsertSourcePassage.integration.test.tsx`).

**What the walk must look at:** the decoration over the inserted words on a real screen,
and whether the Inspector's row names the source in a way that reads.

## From the passage list

13. Mark a phrase with a keyword (`+ keyword`), then find its row below under that
    keyword. It now carries three buttons: Go to the words · Insert into the writing ·
    Remove keyword.
14. Press Insert into the writing on the row, with nothing selected in the body. The same
    words land in the script.
15. Retype the words that row points at, so the row reads "Detached". Its Insert button
    greys, and hovering says "These words are not in the source any more."

**Covered by tests:** the row button's offsets and the detached row's greying and reason
(`MaterialInsert.test.tsx`).

**What the walk must look at:** three buttons on one row at the pane's narrowest width —
whether they wrap cleanly or crowd the quoted words.

## From the pane, beside the script

16. Open View ▸ Read beside so the source shows beside the manuscript. The same two
    controls are in the pane's own section for that source.
17. Put the caret somewhere in the middle of a sentence in the script, then insert a
    passage from the pane. The words land at the caret, with a space on each side, and
    the caret ends up after them — you can keep typing.
18. Select several words in the script, then insert. The selected words are replaced.

**Seen (16 to 18), on the rebuilt bundle with the fixes:** from the pane, `I ordered on
Monday` then `no fuss` landed in that order, `I ordered on Monday no fuss`, and the caret
sat in the canvas after `no fuss`. With the caret put after `Monday` (through the DOM
selection; the pane's arrow keys arrive with an empty key name, like Return), `porch` landed
as `Monday porch no fuss`, one space added before and none after, and the caret sat after
`porch`. With `no fuss` selected in the canvas, `Wednesday` replaced it: `I ordered on Monday
porch Wednesday Two days`, caret after `Wednesday`. Holds.

**Not covered by any test:** steps 17 and 18 both need a real caret and a real selection
in the canvas, which a headless tree cannot make. This is the part of the walk that
matters most.

## When there is nowhere to put them

19. Open a project, go straight to a Material without ever touching the script, and
    select a phrase. If the studio has no section in hand, both Insert buttons are greyed
    and hovering says "Put the cursor in the section that should receive the words."
20. Click any section of the script, come back, and they are available again.

**Covered by tests:** both entry points greying on that one reason
(`MaterialInsert.test.tsx`).

## Against the rest of the studio

21. Insert a passage into a section that already carries a comment further down. The
    comment stays on its own words.
22. Save, export the project to `.ktb`, import it back, and check the inserted words and
    their link are both still there.
23. Insert an Arabic phrase from an Arabic source into an Arabic section, and check the
    spacing reads correctly at both ends.

**Seen, a finding outside this unit (after step 18):** the Inspector's Sources card then
listed five links. The first, `I ordered on Monday`, read `Source attached · Manuscript
detached` although those words still stood verbatim at the start of the body; and the link
whose words `no fuss` had been replaced read attached with `Manuscript: “Wednesday Two
days”` while its canvas decoration covered one space. Both are the exact link's re-anchor
after an edit (`reanchorPassageLinksForSection`, ADR 0020), which every body edit through
`updateSection` runs, Replace all included; the insert is only a new way to edit beside a
link. Not fixed here; recorded in ADR 0230's limits. Steps 13, 15 and 19 to 23 not walked
(step 14 was, above: the row's button put `Two days, no fuss` into the writing).

**Covered by tests:** the comment staying attached and the `.ktb` round trip
(`passageLinks.test.ts`, `ktb.test.ts`). Step 23's bidi rendering is the walk's.

## What this piece does not do

No menu row and no command-palette row: reaching this from `Edit ▸` would need the
reader's own selection in the command bridge, which does not exist today (ADR 0230,
stated limits).
