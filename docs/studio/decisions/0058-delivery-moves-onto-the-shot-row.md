# 0058 — Delivery moves onto the shot row, and the empty groups die

**Status:** Accepted (2026-08-21, the owner's test-feedback pass). **Closes
OPEN-QUESTIONS B9 in full** (its canvas-voice half closed with ADR 0054). **Revises the
ADR 0025 addendum's per-section delivery** and corrects the Feature Register's
`FR-U264` row back to truth. Research:
`shot-lists-av-scripts-and-paper-edits.md` ("Which attributes are per-row and which
per-scene" + the UI section).

**Relates to:** ADR 0025 + addendum (the anchored shot list) · ADR 0036 §2 (the
original per-row delivery this restores) · ADR 0037 (the read-time migration pattern)
· ADR 0054 (the shot passage's canvas voice — the marker rides its resolution) ·
ADR 0021 (the publish builder revision's contract).

## Context

The owner: "delivery appears per section and not per something that is highlighted —
sections should be for sorting." The research agreed everywhere it looked: an AV
script's audio column carries the performance mode per synchronized moment, a
rundown's PKG/VO/SOT is per item, and no surveyed tool puts an editable control in a
scene header. The ADR 0025 addendum's per-section choice was engineering continuity
(preserving the per-section gutter marker), not a trade claim — and the audit had
separately found that no tool draws EMPTY scene groups, naming the delivery control's
re-homing as the precondition for hiding them. Both reasons now point one way.

## Decision

1. **`ShotRow` regains `delivery`** (a pack id, absent when unset), carried through the
   existing `editShotRow` seam — restoring the shape `FR-U264`'s register text
   describes, so the register is true again. The per-section `deliveries` map leaves
   the live shape and the write path.
2. **Read-time fold, nothing rewritten on disk** (ADR 0037's pattern): a stored
   document's old per-section value reads onto that section's rows that lack their own
   — a row's own value always wins; the reader is pure (byte-identical until the writer
   edits), and the three readers that meet old shapes all fold (stored documents, the
   `.ktb` importer — which still validates the old map strictly and writes only the new
   — and the Cuts tray's localStorage slices). One stated edge: a legacy value for a
   section with no rows has no per-row meaning and is not carried.
3. **The gutter marker moves to the marked passage's own line** — one marker per
   delivering row, at the exact position ADR 0054's dashed underline resolves, so the
   two cannot disagree; detached rows draw neither. Click-through runs the row's own
   `openShotRow` route (ADR 0050's door). Its title says "passage", the studio's
   standing noun. It stays furniture beside the words — View ▸ Marks does not govern
   it, like the tool row.
4. **The view takes the AV-script shape in full**: Delivery is a COLUMN (same select,
   same pack options, `# · Passage · Delivery · Visual · …` matching the CSV), and
   **only sections with rows draw as groups** — the group banner is a locator and
   carries no control, exactly what the audit found in every real tool. The fragile
   `display:flex`-on-`colSpan` header dies with the banners.
5. **Exports state delivery per row**; `PUBLISH_BUILDER_REVISION` bumped per its own
   contract (handed-off bytes change).

## Named as open (ADR 0008)

The packet still ships a headed, row-less shot-list CSV for an unmarked script — the
per-section grain's old justification for that gate died with this change. Whether the
packet should omit the file is a packet decision, queued with Batch B's packet-revision
pass (OPEN-QUESTIONS B11).

## Consequences

The shot list now matches the trade end to end: writer-marked rows, per-row
performance, scene groups for reading order only, no empty scaffolding. Roadmap #7
loses its folded-in empty-groups half and re-scopes to seeding alone. Core 885 and
studio 1,385 tests green; the stale shot-list Help prose was corrected in the same
commit. `FR-U264` text corrected; no row moved buckets.

## Addendum, 2026-09-03 — the delivery marker needs a `dir` of its own

The owner, reading an Arabic poem in the tutorial project, reported that adding a
passage to the shot list turned the line around: "the shotlist when it's added in the
editor it shows a mark like 'camera 1' next to the line, but the issue is arabic break
what that happens ... it breaks and goes ltr instead."

**The cause.** The canvas draws every paragraph `dir="auto"` (`canvas/schema.ts`), so a
paragraph takes its direction from the first strong character in its own text. This
marker is a widget inserted at the marked passage's START (`canvas/chrome.ts`,
`side: -1`), and `buildDeliveryMarker` set no `dir`, so an English delivery mark became
that first strong character and decided the whole line. Its neighbours in the same file
already carry the guard for exactly this reason — `buildPromiseBadge` and
`buildHeldBeatBadge` take `dir="ltr"`, `buildPronunciationMarker` takes `dir="auto"`,
each citing the confirmed @-mention bidi hazard (`research/inline-slash-commands.md` §7).
The delivery marker was the one member of the family that missed it.

**Measured, not reasoned.** In real Chromium on 2026-09-03, against an unmarked Arabic
paragraph and an unmarked English one as controls: with no `dir`, a marked Arabic
paragraph computes `ltr` where its control computes `rtl`; with a `dir` of its own it
computes `rtl`, matching the control. The defect is symmetric and the owner saw only one
half — an ARABIC mark with no `dir` flips an English paragraph to `rtl` the same way.
`unicode-bidi: isolate` changes none of this and was not added. The breath mark
(`buildBreathMarkMarker`, textContent `/`) was checked in the same pass and needs
nothing: a solidus is not a strong character, and its marked paragraph matched its
control.

**The fix.** `buildDeliveryMarker` takes `dir="auto"`, not the `ltr` the two badges take.
A delivery mark is pack DATA with a full Arabic catalogue (`deliverablesVocab.ts`, "إلى
الكاميرا 2"), so `auto` lets the mark read in its own direction while the paragraph keeps
the writer's; `ltr` would have forced an Arabic mark the wrong way round.

**What is not covered.** `canvas.dom.test.ts` pins the attribute, which is all jsdom can
see — it has no bidi resolution (HANDOFF constraint 7). A real-browser case was written
for `e2e/rtl.spec.ts` and is NOT in this commit: the whole path up to setting the mark
drives cleanly, but returning from an open Deliverables node to the manuscript could not
be reached by any accessible name the harness offers, and a reload restores the last
surface rather than the script. That is a gap in the suite's own way back, not in this
fix, and it is worth its own look — a sub-surface whose exit no name reaches is a
finding about the app, not only about the test.
