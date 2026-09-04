# ADR 0198 — The version panel and the change note

- **Status:** Accepted; landed in part (see "What is not built yet" below)
- **Date:** 2026-09-04
- **Extends:** ADR 0004 (a plain labelled value, never a score or a number the studio does
  not hold), ADR 0002 (a capability that belongs to some project types is pack DATA),
  ADR 0027 and ADR 0101 (the hand-off packet's start-here page and its chrome catalogs),
  ADR 0158 (the Campaign), ADR 0170 (a stored record is read forward). Nothing about the
  version model itself changes: a version is still a restorable snapshot taken at an
  explicit save, never a running edit log.
- **Authority:** the owner's decision rule, 2026-09-04 — "does this augment the user? does
  it follow the studio's soul and purpose? is it verified and grounded?" All three are
  answered below. This is roadmap row **M7**.
- **Numbering:** 0198, claimed on the `adr-numbers` ledger before this ADR was written
  (ADR 0185), so no other branch can hold it.

## The three questions

**Does it augment the writer?** Yes. A copywriter hands the same piece over three or four
times, and the question that comes back every round is "what changed since last time?" —
which today the writer answers from memory, in an email that is not in the folder. The
studio already holds the versions and can already compare two of them; what it could not
do was say, on the page a client opens first, which version this folder is and what the
writer said about it.

**Does it follow the studio's soul and purpose?** Yes. The panel prints facts and the
writer's own sentence, and nothing else: no score, no percentage, no verdict on whether
the change was large. The red compare page stays in the compare lens where a writer reads
it — a delivered deck states what changed in prose, because inline track changes stop
being readable past a few edits, which is the practitioners' own reason given identically
by two independent sources (`research/copywriting-deliverables-and-tools.md` §1). And it
is data per project type: the copy deck declares the panel, the video packet declares
nothing and its start-here page is byte-identical to every one it has ever produced.

**Is it verified and grounded?** The shape of the panel is transcribed from the trade's
own deck front matter in that corpus entry. One deliberate divergence is recorded rather
than hidden: the convention writes "V1 (of 3)", where the total is the versions
**planned**. The studio cannot know a plan, so `total` is the versions **saved**, which is
a fact it holds (ADR 0004). Nothing invents a number.

## What this decides

1. **A version carries a change note.** `DocumentVersion.note` is the writer's own account
   of what changed in that version, free text in either script, `''` until they write one.
   It sits beside `label` — the label is what the version is called, the note is what
   changed in it — and is read forward everywhere a stored version is read: the versions
   store normalises an absent note to `''`, and the `.ktb` reader parses it the same way
   it parses `parentId`.
2. **The change is stated as plain counts.** `changeSummary` reduces a comparison to five
   numbers: sections added, removed and changed, and the word count either side. It is
   `null` when the comparison could not be made at all, so a caller prints nothing rather
   than zeros that would read as "nothing changed".
3. **Where a version sits is counted, not claimed.** `versionPosition` counts oldest-first
   over the versions actually stored; `versionBefore` names the one saved immediately
   before it. Both are pure, both return `null` for an unknown id.
4. **The panel is a recipe declaration.** `PublishRecipe.versionPanel` is the seam. Only
   `CAMPAIGN_PUBLISH_RECIPE` sets it. `publishIndexHtml` prints the panel when the recipe
   declares one **and** the caller passes a version — either half missing renders the empty
   string, so a recipe that declares none is unchanged to the byte.
5. **Each line drops when the studio does not hold it.** No note, no note line. A first
   save has no version before it, so no "Since V…" line. And when the live document has
   moved on since that version was saved, one sentence says so, because a recipient told
   which version this is would otherwise read the folder as that version exactly.
6. **The Campaign's own promise is amended in the same commit.** Its `neverIncluded`
   entry for Versions still says the saved versions themselves are not in the folder; it
   now also names what the start-here page does say, so the page and the promise cannot
   disagree.

## What is not built yet

The model, the counts, the chrome in both languages, the store write and the panel's
rendering are landed and tested. **The writer-facing surface is not**: History has no
field to write the note in yet, and `PublishView` does not yet pass the handed-off version
to `publishIndexHtml`, so no packet prints a panel today. That is deliberate — the session
was stopped cleanly mid-unit on the owner's own instruction — and it is the whole of what
remains for M7. The roadmap row stays open until it lands.

## Stated limits

- The Arabic strings for this panel are first-pass MSA and **not native-speaker verified**,
  the same standing flag the rest of `PUBLISH_CHROME_AR` carries (ADR 0101).
- `total` counts versions saved. A writer who never saves a version has no panel to print,
  which is correct: there is no round to name.
