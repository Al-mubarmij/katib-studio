# The Pillar's reach, walked — 2026-09-11

**Walked 2026-09-11 by the main session (Fable 5.1), in a fresh tab against the production
bundle (`vite preview` on port 4173, the gate's own build), through the Browser pane.** What
the screen showed is under each step it reached; the steps it did not reach say so. The
harness's blind spots (HANDOFF constraint 8) applied: ⌘S through the pane did not save, so the
Message was saved from `File ▸ Save` after ADR 0011's crash-backup banner restored the unsaved
Pillar; that is the studio behaving as ADR 0011 says, not a defect.

## 1. A campaign with one Pillar and nothing carrying it

`New project ▸ Campaign` lands on the Message. In the Message, title one Pillar section
`Speed` and write a line under it. Click into that Pillar section so it is the selection.

**Expect:** the Inspector's right dock shows, under `Keywords`, a card headed
**Carried in**, open. Its body reads:

```
No other document names this pillar as a keyword.
```

Lower-case "pillar" is the Message Format's own slot label, taken through `JobWords`, so a
second project type would read its own word here.

Then check the other half of the same fact: the Findings panel, after `Tools ▸ Review`,
carries the row `No section in another document names the pillar "Speed" as a keyword.`
The two are the same reading from opposite ends and must never disagree.

**Seen:** `New project ▸ Campaign` opened on the Message with Proposition and Pillar. The
Pillar retitled `Speed` with one line under it; with the Pillar selected, the Inspector showed
`Keywords`, then **Carried in**, open, reading `No other document names this pillar as a
keyword.` Holds. The Findings row was not checked (Tools ▸ Review not opened in this walk).

## 2. Cut an asset, and the card answers

`File ▸ Add document ▸ Add document from Message ▸ Newsletter`. The new document arrives
carrying `Speed` as a keyword on the section cut from the Pillar (the Inspector's Keywords
card on that section shows the chip). Rename it `Launch email` and save.

Open the Message again and click the `Speed` Pillar.

**Expect:** the **Carried in** card now lists one row, `Launch email`. Press it.

**Expect:** the Launch email opens. Press the browser's way back into the Message and the
card still reads the same.

**Seen:** `File ▸ Add document ▸ Add document from Message ▸ Newsletter` made a Newsletter
whose `Speed` section carried the words and, in its own Keywords card, the chip `Speed`. The
document was not renamed, so the card read `Newsletter`, not `Launch email`. Back in the
Message with `Speed` selected, **Carried in** listed one row, `Newsletter`, a button named
`Open Newsletter`; pressing it opened the Newsletter (status bar `Newsletter · Saved`). Holds.

## 3. A second carrier, and the bound

Cut two or three more assets from the same Pillar, or add `Speed` as a keyword by hand in
`Keywords` on a section of an existing asset. Past five carriers:

**Expect:** five rows stand and a `Show N more` control sits under them, the same control
the Comments and Sources cards use. Pressing it shows the rest and the control reads
`Show fewer`.

**Not walked** (one carrier only); the `BoundedList` behaviour is the shipped pattern's and
the test covers the list's rows.

## 4. Rename the Pillar, and the card follows with no fresh read

With the card open, retype the Pillar's title as `Speed of delivery`.

**Expect:** the list empties as soon as the name no longer matches, and the empty line
returns. Nothing is fetched to do this: the job's documents are already in hand and the
list is filtered over them. Retype `Speed` and the row comes back.

**Also expect:** typing in the Pillar's BODY changes nothing and costs nothing.

**Not walked.** The unit test covers the filter over the loaded job; the no-fetch claim is a
code reading, not a browser observation.

## 5. Where the card is not

Four places it must be absent, and each is a different half of the seam:

1. Select the Message's **Proposition** section. No card: it is not a lane section.
2. Select a Pillar whose title is still empty. No card: a lane is a name.
3. Open any asset of the same campaign (the Launch email) and select any section. No card:
   the card belongs to the document the assets are cut from.
4. Open a **YouTube video** project and select any section of the script. No card: that
   type declares no `jobObservations` and its Format declares no `laneRole`.

**Seen:** (1) the Message's Proposition selected: no `Carried in` anywhere on the page.
(3) the Newsletter's own `Speed` section selected: no card, and its Keywords card showed the
carried chip. (2) and (4) not walked in the browser; both are unit tests on the branch.

## 6. Arabic, and the keyboard

Write the Pillar's title and an asset's keyword in Arabic. **Expect:** the row's title
renders right-to-left and the card's own English sentence stays left-to-right, the ordinary
`Bidi` behaviour every other card has.

Tab to the card. **Expect:** the summary takes focus and Enter opens and closes it; each
row is a button reached by Tab, and a screen reader reads `Open Launch email` rather than
the bare title.

**Not walked.** The accessible name `Open Newsletter` was read from the accessibility tree in
step 2; Arabic titles and Tab order were not exercised.

## What the tests say (run on the branch, 2026-09-11)

- `packages/core`: 62 files, 1740 tests, all passing. Six of them are new, over
  `findLaneCarriers`: the carriers in the job's order, the single carrier, the empty answer
  for a lane nothing carries checked against the Findings sentence for the same lane, the
  empty answer for a name the source declares as no lane, the source never counting itself,
  and silence where the type declares no pillar reading.
- `apps/studio` `InspectorTab.test.tsx`: 46 tests, all passing. Five are new, over the
  card: the carriers listed with their open press and its accessible name, the empty
  sentence in the pack's own word, and the three absences (a non-lane section, an untitled
  lane, a video project).
- `vocabulary`, `patterns`, `standingProse`, `research-provenance` and `records`: green.
- `precedents` and `records-reachability`: red on the branch, for three index rows the
  merge writes. See the report and ADR 0224's Consequences.
