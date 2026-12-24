# A phrase planted on purpose

_A pattern record (ADR 0237), written from `TEMPLATE.md` for unit VD-16 of ADR 0257 (roadmap row P34-motif): marking a phrase as a motif, the Motifs group in Properties, its two rules, the finding a broken rule gives, and the Motifs lane, on the desk and on a phone (`apps/studio/src/pages/editor/motifUses.ts`, `apps/studio/src/pages/editor/motifsGroup.tsx`, `apps/studio/src/pages/phone/phoneMotifs.tsx`). Provenance: Opus 5.6 · subagent · 2026-12-24._

- **Pattern:** the writer marks a phrase they repeat on purpose, reads every place it returns and when, and may say how far apart and how often it should come.
- **Sources:**
  - Apple, Final Cut Pro User Guide, "View your project in the timeline index in Final Cut Pro for Mac", https://support.apple.com/guide/final-cut-pro/view-your-project-in-the-timeline-index-ver4e30596/mac, and "Add and remove markers in Final Cut Pro for Mac", https://support.apple.com/guide/final-cut-pro/add-and-remove-markers-verf3fd3b5c/mac (read first-hand 2026-12-24). The index is a list beside the timeline, in the order of time, with a Name and a Position for each item. Selecting an item moves the playhead to its start. The same items stand on the timeline at their times. A marker is added and deleted from the Mark menu.
  - ProWritingAid, "How to use... The Echoes Report", https://prowritingaid.com/art/345/How-to-use----The-Repeats-Check.aspx, "How to Use ProWritingAid to Find Repeated Phrases", https://prowritingaid.com/find-repeated-duplicate-phrases, and "Getting started With ProWritingAid", https://help.prowritingaid.com/article/296-getting-started-with-prowritingaid (read first-hand 2026-12-24). Each repeated phrase is listed beside the writing with how many there are, and arrows go from one place to the next. Its settings are a distance, a shortest phrase and a smallest number of times. A phrase the writer is happy to keep can have its highlights hidden.
  - The studio's own: Promises in Properties and in the Markers menu (ADR 0015), the Exposure lane's bar (ADR 0095), the number fields of the runtime target, and the row of Findings (ADR 0176, ADR 0177).
  - **Where they differ:** ProWritingAid's distance is the farthest two repeats may stand and still be reported, in words on one of its pages and in characters on another. Here the distance is the writer's own, in time, and a use nearer than it is reported. No product read lets a writer set how far apart a phrase they repeat on purpose should come (`../../research/writer-set-rules-claim-marks-and-reports.md` §3), so the two rules are the studio's mechanism in ProWritingAid's form: two fields, and a list of the places.
  - **Not confirmed:** whether pressing a phrase in ProWritingAid's list, and not its arrows, goes to the words. The page does not say.
- **Date:** 2026-12-24

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | menu item | Add Marker | Marks the place. |
| 2 | heading | Tags | The list of what is marked. |
| 3 | text | Name | What the item is. |
| 4 | button | Position | The item's time. Selecting the item goes there. |
| 5 | text | [9] Close Repeats | How many there are. |
| 6 | field | maximum character distance between highlighted repeats | How far apart. |
| 7 | field | minimum phrase occurrences | How many times. |
| 8 | menu item | Delete Marker | Takes the mark off. |

## Steps

1. The writer selects a phrase and chooses Mark as motif. A notice says how many times it is used, and offers Show uses.
2. Properties has a Motifs group: the phrase, how many uses it has, and each use with its time, how long after the last it comes, and its section.
3. They press a use. The page goes to its words, selected.
4. They write how far apart the uses should be, or how many there may be, or neither.
5. Review writing lists each use that breaks a rule, with the fact and the rule. Ignore sets that one aside. Ignore all sets aside every one of that motif.
6. On the desk, the Shelf's Rhythm has a Motifs lane: a line for each motif, a tick at the time of each use. Pressing a tick goes to its words.
7. They press Remove. The phrase is an ordinary one again, and one Undo brings the motif and its rules back.

## Sizes, states and gestures

- A use is the whole words as they stand. In Arabic it may have the article or not, and may have و, ف, ب, ك or ل joined to its front.
- A time is an estimate at the writer's pace and has the tilde the studio's other times have.
- The rules are kept on Return and on leaving the field. A time is written as minutes and seconds, or as seconds alone.
- The lane runs from left to right in an Arabic project too, as the Exposure lane does. Two ticks closer than a tick is wide overlap; the list has them apart.
- Echo says nothing of the words of a motif. A repeat that is not marked is still an echo.
- Someone who may only view or comment reads the uses and the rules, and has no field and no Remove.
- On a phone, Mark as motif is in the "+" over the keyboard, each motif opens a page in Properties, and there is no lane.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | Mark as motif | The words of the row beside it, Mark as setup. "Motif" is the trade's word for a phrase that returns. | ADR 0015; ADR 0257 |
| 1 | This format does not use motifs. | Why the row is greyed in a format that is not timed. | ADR 0236 §2a; ADR 0257 |
| 1 | Marked as a motif, with [4 uses]. | The notice after the act, on the desk and a phone; it passes on the clock. | ADR 0237 C-4; ADR 0257 |
| 1 | Show uses | The notice offers the next act. | ADR 0050; ADR 0257 |
| 2 | Motifs | The group, the lane, the phone's page and the finding have one word. | ADR 0039; ADR 0257 |
| 2 | No motifs marked yet. | The lane with none, as Promises says it. | ADR 0095; ADR 0257 |
| 3 | [the section's name] | A use is told by its section. | ADR 0257 |
| 4 | ~[00:52] | The studio's form for a time it estimates. | ADR 0051 |
| 4 | [0:42] later | How long after the last use. | ADR 0257 |
| 5 | [4] uses | One use for one, no uses for none. | ADR 0257 |
| 6 | At least [1:30] apart | The writer's own rule, in time. | ADR 0257 |
| 7 | At most [3] times | The writer's own rule. | ADR 0257 |
| 7 | Comes back about [0:42] after its last use. Your rule is at least [1:30] apart. | The finding: the fact, then the writer's rule. | ADR 0004; ADR 0257 |
| 7 | This is use [4]. Your rule is at most [3] times. | The same. | ADR 0004; ADR 0257 |
| 8 | Remove | The studio's word for taking a mark off. | ADR 0039 |
