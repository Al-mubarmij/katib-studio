# ADR 0224 — The Pillar's reach: what already carries it, before the edit

- **Status:** Accepted. Built and tested on its branch; the browser half is the main
  session's ([`reference/pillars-reach-walkthrough-2026-09-11.md`](../reference/pillars-reach-walkthrough-2026-09-11.md)).
- **Date:** 2026-09-11
- **Numbering:** 0224, claimed on the `adr-numbers` ledger before this ADR was
  written (ADR 0185), so no other branch can hold it.
- **Builds on:** ADR 0193 (the job's findings, and the keyword that carries a lane),
  ADR 0013 (the Inspector is selection-driven and grows by collapsible groups), ADR 0002
  with ADR 0222 §7 (availability is pack data), ADR 0140 (the bound on a growing list),
  ADR 0038 (derivation, and its refusal of live transclusion), ADR 0046 (one surface, one
  named precedent).
- **Answers:** roadmap C0, instrument 6, grounded in
  [`reference/c0-grounding-2026-09-11.md`](../reference/c0-grounding-2026-09-11.md) §6.

## The operation

The writer selects a Pillar in the Message and sees, before rewriting it or cutting it
again, every document in the job that already carries it, and opens each in one press.
The edit at the top is made with its consequences in view.

## Decision

### 1. One new reading in core, and no new record

`findLaneCarriers` (`packages/core/src/jobFindings.ts`) takes the same
`JobFindingsInput` the shipped reading takes, plus a lane name, and returns the documents
that carry that name as a keyword. It is the inverse of `namesALane`:
`findJobObservations` reports the lane nothing carries, this returns the carriers. No
record gains a field and core still does not know what a campaign is. Its rules are the
shipped reading's own: a lane is a NAME, so a slot the writer has not titled carries
nobody; the source is never its own carrier, because a lane section TITLES the lane and
carrying it is what another document does; the job's order is kept.

### 2. One card in the Inspector, called "Carried in"

The reach of a Pillar is a property of the selected section, so it is a collapsible group
in the right dock beside Keywords: ADR 0013's rule for a new capability, no tab budget
touched. The list is a `BoundedList` (ADR 0140): a campaign with thirty assets is the
growing list that pattern exists for. Each row is the document's
title as a press that opens it, named for a screen reader with that title inside the name.
The sentences take the pack's own labels through `JobWords`, the interface ADR 0193 built
for this, so the empty line reads "No other document names this pillar as a keyword" in a
campaign and reads a second type's own lane word with no code changed.

### 3. The seam is the one that already ships

Three pack declarations have to line up, and the card writes no condition of its own: the
project type names `'pillar'` among its `jobObservations`; the open document's Format is
the one that type caps at one, `singleDocumentFormatIds`, which is the document the assets
are cut from; and the selected section sits in that Format's `laneRole` slot. A video
project satisfies none of the three and gets no card. No project type and no Format id
appears in the component.

### 4. The cut already ships as a command, and stays one

The other half of the grounding's §6 asked for the cut of an asset out of the Message.
It is shipped: `File ▸ Add document ▸ Add document from Message`, generated from
`MESSAGE_FORMAT.repurposeTargets`, and the Pillars travel with the words, so an asset is
born knowing which idea it carries (ADR 0193, ADR 0149). Nothing is built for the cut
here, and the draft's "one gesture" is refused on purpose: turning a working menu command
into a drag would be a second way to do one thing, which ADR 0046 fails the build over.

### 5. What is deliberately not in it

No cascade. Seeing what a Pillar touches never edits the documents that carry it, and
never offers to. That is ADR 0038's refusal of live transclusion one level up: a derived
document is the writer's own from the moment it exists. No count on the summary and no
ranking of the rows either: a count would be wrong while the read is in flight, and a
ranking would be a verdict (ADR 0004).

### 6. The precedent is a checked absence, and the head says so

The corpus held no form for a list of what an edit will touch. The pass that went looking
([`research/where-used-lists-before-an-edit.md`](../research/where-used-lists-before-an-edit.md))
read JetBrains' Find Usages and Rename preview and Sanity's references in their own words.
Both publish the PLACEMENT, docked near the work, bounded, rows you go to; neither
publishes what one row says. So the card takes the placement, builds its row from the
studio's own word, and `InspectorTab.tsx`'s precedent line states the absence rather than
implying a form was copied.

## Stated limits

- It reads the keyword and only the keyword. An asset carrying a Pillar's idea without
  naming it is not in the list: the studio does not read prose to decide what a document
  is about (ADR 0004).
- The job's other documents are read from the store when the writer lands on a lane
  section, and again only when the project's membership changes. Typing triggers no read,
  and a document that will not load is left out rather than failing the card. Work left
  unsaved in another tab is not visible to it, the same limit ADR 0193 already states.
- Written, not executable: nothing guards that a third type's lane word reads well in the
  empty sentence. A person reading it is the check.

## Consequences

- The keyword is now the studio's word for "which idea this carries", readable from both
  ends. Instrument 2's keyword decision rests on that.
- One reading in core, one card, one CSS rule, no new record. The grounding called this
  the cheapest of C0's six instruments and it landed that way.
- `research/INDEX.md` and `reference/INDEX.md` each gain a row for one of this unit's two
  new files, written at the merge so parallel units do not collide in one index.
