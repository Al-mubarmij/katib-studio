# Walkthrough: Side by side (ADR 0232)

**Walked 2026-09-12 by the main session (Fable 5.1), in a fresh tab against the production
bundle (`vite preview` on port 4173, the gate's own build), through the Browser pane, on the
campaign the live-Message walk made (two Messages and a newsletter), at a 1024-pixel
viewport with both docks open.** What the screen showed is under each part it reached; the
parts it did not reach say so. Harness note (HANDOFF constraint 8): ⌘Z went through the Edit
menu; the arrow keys and a screen reader were out of reach.

Unit: C0 instrument 3, unit two of two. Branch `c0-i3b-side-by-side`.

## Setup

1. `pnpm --filter @katib/studio dev`, then open `http://localhost:5175` in a fresh tab.
2. `File ▸ New project ▸ Campaign`. It opens on a Message with **Proposition** and
   **Pillar**. Write a line into each.
3. `File ▸ Add document ▸ Add a Message`, twice, and write a different line into each
   section of each. Three alternatives from one brief, told apart by their words.
4. Rename each one so the column heads are not three identical titles
   (`File ▸ Rename…`).

_Covered: the second Message and the tree's words (ADR 0231's own tests). What the walk is
for: nothing yet — this is setting the stage._

## Opening it

5. The status bar carries a **Side by side** chip after **Preview**, at the end of the lens
   run and before the Brief/Packaging/Deliverables group. Press it.
6. The page is replaced by three columns, one per Message, the one carrying **In the
   hand-off** first.
7. `View ▸ Side by side` is ticked while it is up. Press the ticked row: the writing comes
   back and the tick goes.
8. Press **Skim**, then **Side by side**, then **Coverage**. Only ever one is up.

**Seen (2 to 8):** two Messages, not three, with a line written into each Proposition. The
`Side by side` chip sat at the end of the lens run; pressed, the page became two columns,
`Untitled Message` (in the hand-off) first. Pressed again, the writing came back; pressed
again, the columns. Step 3's third Message, step 4's renames and step 8's Skim and Coverage
presses were not done. **Seen, a limit:** the other Message's column read its saved body,
so a line typed into it and not saved before switching documents did not show. The lens
reads the store for every document but the open one, as the ADR says.

_Covered: the chip's place in the bar (`ViewRail.integration.test.tsx`,
`ReadAndRecord.integration.test.tsx`), the menu row's group, label, tick and absent
shortcut (`viewRailCommands.test.ts`), and that one lens puts the others away
(`SideBySide.integration.test.tsx`). **What the walk is for:** whether three columns are
actually readable in the editor's own reading measure with the docks open, and what
happens to that reading when the Navigator and Properties are both open — the tests run in
jsdom, which has no layout, so nothing yet knows whether this is comfortable or cramped._

## The reading

9. Each column head is the Message's own title with a radio beside it. Under the heads is a
   row of **Why this one** fields, one per column.
10. Below that the grid runs **Proposition · Pillar · Proof · Boilerplate** — the Message
    Format's own slots — each as a banner across all three columns, with each Message's
    sections in that role underneath, in order.
11. A Message with no Proof has an empty cell in that row. Nothing is written in it.
12. Add a section to one Message and leave its role unset (the Inspector). A last banner
    **Other sections** appears, with that section in that Message's cell only.
13. Nothing here can be typed into except the Why fields. Clicking a paragraph does nothing.

**Seen (9 to 11):** each column head was the Message's title with a radio beside it, the
radios named by the titles; a `Why this one` field under each head; then the banners
`Proposition`, `Pillar`, `Proof`, `Boilerplate` across both columns, each Message's section
under its banner with its paragraph, and empty cells under Proof and Boilerplate. At this
measure the two columns were narrow but read; the banners read as one rule across. Steps 12
and 13 were not done (the test holds them).

_Covered: the alignment by role, the empty cell, "Other sections" only when one exists, the
paragraph split, and that no textarea or contenteditable is in the lens
(`SideBySideLens.test.tsx`). **What the walk is for:** whether the banner rows read as one
rule across the columns rather than three stripes; whether a long section in one column and
a short one in another leave the next banner sitting sensibly; and an Arabic Message beside
an English one — the cells are `dir="auto"` per paragraph, and only a screen can say
whether the two columns read cleanly side by side or fight each other at the gutter._

## The choice

14. Press the radio over the second column. The columns re-order so it leads, and it is the
    one checked. The tree's **In the hand-off** word moves to that Message.
15. ⌘Z. The choice goes back, and so does the column order.
16. With a column head focused, press the arrow keys. The choice moves between the columns,
    as a native radio group does.
17. Turn on a screen reader and land on a radio: it reads as "In the hand-off", then the
    Message's title, then "2 of 3".

**Seen (14, 15):** pressing the radio over `Message` put that column first and checked, and
the tree read `Message In the hand-off`. Edit ▸ Undo put `Untitled Message` back first and
checked, and the tree word back with it. Steps 16 and 17 were out of the harness's reach.

_Covered: the checked state, the re-order, the act running on the project ledger and ⌘Z
(`SideBySideLens.test.tsx`), and the group's one name._ **What the walk is for:** steps 16
and 17 — the arrow keys and what a reader actually says are the browser's to give, and no
jsdom test proves either._

## The one line of why

18. Type a line into the first column's **Why this one**. Nothing else moves.
19. ⌘Z once. The whole line goes, not one letter.
20. Type a line into the second column's field, then ⌘Z. Only that line goes; the first
    column's stays.
21. Select all in a field and delete. Close the lens, reopen it: the field is empty and
    nothing was left on the project (`⌘Z` restores the line).
22. Type an Arabic line into one and an English line into another. Each field follows its
    own words.

**Seen (18, 21 in part):** `Playful, with an expression` typed into the first column's field
stayed there when the lens was closed and reopened. **A measure finding:** at two columns in
this narrow stage the field showed about twenty-six characters, so the line was already cut
on screen; at three columns it would be tighter. Steps 19, 20 and 22 were not done.

_Covered: the write, the coalescing per document, and the residue-free clear
(`SideBySideLens.test.tsx`, `project.test.ts`)._ **What the walk is for:** step 22, and
whether the field is wide enough for a real one-line reason at three columns — if it is
not, that is a measure problem this build cannot see._

## Set aside, and one alternative

23. Open the third Message and `File ▸ Set aside`. Go back to Side by side: it has two
    columns now, and one `Set aside: …` line under the grid naming the third.
24. There is no control on that line. Bringing it back is `File ▸ Bring back` or the tree's
    right-click, as it was.
25. In a campaign with only ONE Message, open the lens. It still opens, one column, with a
    line saying to write another from the same brief with File > Add document.

**Seen (23 to 25):** with `Message` set aside (File ▸ Set aside, since the tree's right-click
did not open through the pane), the lens showed one column, `Untitled Message`, checked, and
`Set aside: Message.` under the grid with no control on it. **Defect:** the one-document line
("Only one here so far. Write another from the same brief…") showed too, beside a line
naming the one set aside; fixed at merge: that line shows only when the job holds one
Message in all. The single column read as deliberate. Steps 26 to 29 were not walked: no
video project was at hand in this tab, and the narrow measure needs a real window.

_Covered: all three (`SideBySideLens.test.tsx`). **What the walk is for:** whether a single
column looks deliberate rather than broken._

**After the fix, on the rebuilt bundle:** the same state read one column, `Untitled Message`
checked, `Set aside: Message.` under the grid and no one-document line; the why line was
still there. Holds.

## Where it is not offered

26. Open a YouTube video project. The **Side by side** chip is greyed; hovering it says
    "This kind of project hands off every document in it." `View ▸ Side by side` is greyed
    with the same sentence.
27. Narrow the window until the status bar collapses into **More actions**. The row is in
    the kebab, greyed, with the same reason.

_Covered: both greyed states and the shared sentence (`SideBySide.integration.test.tsx`,
`ViewRail.integration.test.tsx`, `viewRailCommands.test.ts`). What the walk is for: that
the greyed chip is legibly greyed rather than merely dim._

## The narrow measure

28. Drag the window (or the docks) until the reading column is under 40rem. The columns
    stack: every cell in order, one column wide.
29. Read it stacked. It is a list of alternatives rather than a comparison, which is the
    stated limit — the walk's job is to say whether it is still worth opening there or
    whether the lens should say something about width.

**Not covered by any test.** jsdom has no layout, so the container query is only proved by
looking.
