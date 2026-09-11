# Walkthrough: the live Message, and the ones set aside (ADR 0231)

**Walked 2026-09-12 by the main session (Fable 5.1), in a fresh tab against the production
bundle (`vite preview` on port 4173, the gate's own build), through the Browser pane, on a
campaign made for the walk.** What the screen showed is under each part it reached; the
parts it did not reach say so. Each section names which steps the tests already cover, so
the walk spent its time on what only a screen can answer. Harness note (HANDOFF constraint
8): ⌘Z went through the Edit menu.

Unit: C0 instrument 3, unit one of two. Branch `c0-i3a-live-message`.

## Setup

1. `pnpm --filter @katib/studio dev`, then open `http://localhost:5175` in a fresh tab.
2. `File ▸ New project ▸ Campaign`. It opens on a Message with two empty sections,
   **Proposition** and **Pillar**.
3. Write a line into each, so the two alternatives are told apart by their words later.

**Seen (2):** `File ▸ New project ▸ Campaign` opened on a Message with `Proposition` and
`Pillar`, each reading `Write…`, the Pillar row stamped with its role: an empty named
sequence, not an empty document. The File menu's three new rows sat greyed with one
Message. Step 3 was not done; the titles told the two apart.

_Covered by tests: that a new Message opens on those two named sections
(`theCampaign.test.ts`). What the walk is for: that they look like an empty named sequence
and not like an empty document._

## A second Message

4. `File ▸ Add document`. There is now an **Add a Message** row beside **Add a Naming sheet**
   and **Add a Product strings sheet**. It is available, not greyed.
5. Press it. A second Message appears in the tree under Documents, born blank on the same two
   named sections, with its own title.
6. The first Message's tree row now carries the word **In the hand-off** after its title. The
   second carries nothing. Before there were two, neither carried anything.

**Seen (4 to 6):** `File ▸ Add document` offered `Add a Message` first, then `Add a Naming
sheet`, `Add a Strings sheet`, `Add document from Message ▸`. Pressed: `Untitled Message`
appeared under Documents, blank, on `Proposition` and `Pillar`. The first row read
`Message In the hand-off`; the second carried nothing. **Defect:** once the word sat on
`Untitled Message` (step 7) the row read `Untitled Messa… In the…` at the dock's width: the
note span gives way before the title, right for a format note, wrong for a word that must
read whole. Fixed at merge: a standing word never shrinks; the title truncates instead. Dark
mode was not walked.

_Covered: the row's availability (`oneScript.test.ts`, `theCampaign.test.ts`), the second
document and both tree words (`TheLiveMessage.integration.test.tsx`). What the walk is for:
that the word sits legibly after a long title without pushing it out of the row, in both
light and dark, and that it reads as a fact rather than a badge._

## Saying which one goes over

7. With the SECOND Message open, `File ▸ Use this one in the hand-off`. The word moves to its
   row; the first Message's row loses it.
8. Open the File menu again with the second Message still open. **Use this one in the
   hand-off** is greyed, and hovering it says "This one is already in the hand-off."
9. `⌘Z`. The word goes back to the first Message. `⌘⇧Z` brings it forward again.
10. Right-click the open document's row in the tree. The same three rows are under the derive
    submenu, in their own group, with the same labels and the same greyed states.

**Seen (7 to 10):** with `Untitled Message` open, `File ▸ Use this one in the hand-off` moved
the word to its row and off the first. The File menu then showed the row greyed, and hovering
it said "This one is already in the hand-off."; `Set aside` was greyed too. `Edit ▸ Undo` put
the word back on `Message`. Right-clicking the second row showed the derive rows, a
separator, then `Use this one in the hand-off`, `Set aside`, `Bring back` as one group. Holds.
⌘⇧Z was not pressed.

_Covered: the record, the tree words and undo
(`TheLiveMessage.integration.test.tsx`); every greyed sentence (`liveDocument.test.ts`); the
right-click parity (`contextMenus.test.ts`). What the walk is for: that the undo notice and
the tree redraw land together, and that the right-click menu's separator reads as a group
rather than as a gap._

## Setting one aside, and bringing it back

11. Open the Message that is NOT in the hand-off. `File ▸ Set aside`. Its tree row now says
    **Set aside**.
12. `File ▸ Bring back` on the same document. The word goes.
13. Open the Message that IS in the hand-off and open the File menu. **Set aside** is greyed,
    and hovering it says "The one in the hand-off cannot be set aside."
14. Set the other one aside again, then `File ▸ Use this one in the hand-off` on it. It goes
    into the hand-off and stops being set aside — one press, not two.

**Seen (11, 13, 14):** `Set aside` from the right-click menu made the row read `Untitled
Message Set aside`. On the live `Message`, File's `Set aside` was greyed and hovering it said
"The one in the hand-off cannot be set aside." Back on the set-aside one, `File ▸ Use this one
in the hand-off` made it `Untitled Message In the hand-off` in one press, the set-aside word
gone, and `Message` bare. Step 12 (`Bring back`) was not pressed on its own; the test holds
it. With a third document in the job the row read `Untitled Message Message In the hand-off`,
a format note and a standing word together, whole after the fix.

_Covered: all four states and the refusal (`liveDocument.test.ts`,
`TheLiveMessage.integration.test.tsx`, `project.test.ts`). What the walk is for: that a row
carrying both a format note and a standing word still reads at the tree's real width._

## What the folder holds

15. Add an asset: `File ▸ Add document ▸ Add document from Message ▸ Newsletter`.
16. `File ▸ Hand off`. The "Which documents" list holds the live Message and the newsletter,
    and does **not** hold the other Message.
17. Go back, put the other Message in the hand-off, and open Hand off again. The list follows.
18. Set one aside and open Hand off again. It is out of the list and still in the tree.

**Seen (15, 16):** a Newsletter derived from the live Message; `File ▸ Hand off…` listed
under Which documents `Untitled Message` (`Message · about 46 bytes`) and `Newsletter`, and
not the other Message; the "Before you hand off" checks named only those two. Steps 17 and 18
were not walked (the test holds them); no archive was downloaded.

_Covered by `TheLiveMessage.integration.test.tsx`. What the walk is for: that the index page
and the folder names in a real downloaded `.zip` carry the live Message and nothing of the
other — a test reads the scope list, not the archive._

## Against the rest of the studio

19. With the live Message open and the cursor in a **Pillar** section, check the Inspector's
    "Carried in" card is there. Open the other Message, stand on its Pillar, and check the
    card is NOT there: a job has one source.
20. Run `View ▸ Review writing` with an asset in the job. The job-wide findings name the live
    Message's words, not the other one's.
21. `File ▸ Download a copy (.ktb)`, then `File ▸ Add a Project Copy` on the file. The live
    choice and the set-aside mark come back with the project.
22. Reload the tab. Both survive: the record is written through the moment the row is pressed,
    like every other fact about the job.

**Seen (22):** after a reload the tree read `Message`, `Untitled Message Message In the
hand-off`, `Newsletter`: the choice survived. **Not walked:** 19 to 21. The two Pillar
sections were empty, so no "Carried in" card could show on either Message; the Findings
panel's job half and the `.ktb` round trip were not run. They stay the reason a second look
exists.

**Steps 19 to 21 are the reason this walk exists.** No test reaches the Inspector card
against two Messages, the Findings panel's job half, or a real archive round trip.

## What this unit does not do

Reading the two side by side, a radio to choose between them in that lens, and a one-line
reason per alternative. Those are unit two of the same instrument (ADR 0232), which builds on
this unit's seam.
