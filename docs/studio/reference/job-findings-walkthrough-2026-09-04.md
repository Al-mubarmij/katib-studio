# The job's own findings, driven in a real browser (2026-09-04)

_The look-pass behind [ADR 0193](../decisions/0193-findings-that-read-the-whole-job.md).
Chromium, against the real built bundle served by `vite preview`, one Campaign project
made from `File ▸ New project ▸ Campaign` and driven only through the app's own menus,
canvas and Inspector. Every quoted string below is what the app actually printed._

## What was driven

1. **A Campaign, from the front door.** It opens on a Message with two seeded sections,
   Proposition and Pillar.
2. **The Pillar was named "Speed"** and given a body, and the Message was saved.
3. **`File ▸ Add document ▸ Add document from Message ▸ Newsletter`.** The submenu really
   says "from Message" (ADR 0167), and the derived document arrives as
   `Newsletter | Subject | Dek | Proposition | Speed | The product is quick…| P.S.`
4. **M1, the lanes travel.** The Inspector's Keywords card on the derived section reads
   `KEYWORDS | Speed | ×  | + keyword`. The writer marked nothing: the keyword arrived
   with the words, because the section was cut from a Pillar and the Message declares
   `laneRole: 'pillar'`.
5. **`View ▸ Review writing` in the Newsletter.** Four Coverage rows, no lane row — the
   asset carries the Message's one pillar, so the studio says nothing about it. Below the
   chips, the standing line: *"The other documents in this project are read as they were
   last saved."*
6. **M2, a promise across two documents.** `Markers ▸ Mark "Speed" as a setup` in the
   Newsletter, saved; then the Message. `View ▸ Review writing` there printed
   `PAYOFF | "Speed" is set up in "Newsletter" and no document in this project is marked
   as its payoff.` The Inspector's Promises card printed
   `Open elsewhere | Speed | Set up in Newsletter | Payoff here`, and the Markers menu row
   read `Mark as the payoff for "Speed"`.
7. **Keeping it.** That menu row closed it. Re-running the checks in the Message left one
   Coverage row and no Payoff row, and the Promises card read
   `Kept here | Speed | Set up in Newsletter, paid off in Proposition | Reopen`.
8. **And the other end agrees.** Back in the Newsletter, the promise no longer appears as
   an open promise — before the last fix it did, and the two documents contradicted each
   other on screen (the defect that produced the *Kept elsewhere* group and the
   `promisesKeptElsewhere` read).

## What this pass did NOT prove, said plainly

**M3's two branches were not driven in the browser.** The Proof slot is `seed: false`, so a
Message does not start with one, and adding a section and giving it the Proof role through
the canvas kept mis-landing the caret in this driver rather than in the app — three attempts
each ended with the typing in the wrong section, which is a fact about driving ProseMirror
blind, not a finding about the studio. What IS proven for M3: the Proof role really exists on
the Message and the panel's role filter offers it, and the reading itself is covered by six
cases in `packages/core/src/jobFindings.test.ts` — a proof nothing was cut from, an asset that
names a lane and rests on nothing, an asset that was cut from the proof, an asset with no lane
to weigh, and an empty Proof slot that is never reported. The whole pipeline around it — pack
data to plan to store read to findings to the panel's chips, stamps and rows — is what steps
4 to 8 above exercise, and M3 rides the same path.

## Two things this pass found and fixed

- **The contradiction between the two ends of a kept promise** (step 8), fixed by reading and
  subtracting what another document keeps.
- **The empty-state line under the Promises card** still read "Nothing marked yet" while the
  card listed a promise kept from next door. It now counts all four groups.

## One thing it found and did not fix

The first run of step 5 printed a lane row that was simply wrong: the Message had been renamed
but not saved, so the job read the stale title from the store. That is the stated limit in ADR
0193 — the open document is read live, every other as last saved — and the panel now says so
in one line rather than pretending otherwise.
