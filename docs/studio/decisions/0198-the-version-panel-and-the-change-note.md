# ADR 0198 — The version panel and the change note

- **Status:** Accepted; landed whole (round one 2026-09-04, round two 2026-09-05). Amended by ADR 0259 point 9 (2026-12-29): the panel stands under its page's title in `pages.html`, and the first page says instead what changed since that person was last given the folder.
- **Date:** 2026-09-04, completed 2026-09-05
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
   `CAMPAIGN_PUBLISH_RECIPE` sets it. `pagesHtml` (`core/outFiles.ts`) prints it under the page's
   title when the recipe declares one **and** the caller passes a version — either half missing renders the empty
   string, so a recipe that declares none is unchanged to the byte.
5. **Each line drops when the studio does not hold it.** No note, no note line. A first
   save has no version before it, so no "Since V…" line. And when the live document has
   moved on since that version was saved, one sentence says so, because a recipient told
   which version this is would otherwise read the folder as that version exactly.
6. **The Campaign's own promise is amended in the same commit.** Its `neverIncluded`
   entry for Versions still says the saved versions themselves are not in the folder; it
   now also names what `pages.html` does say, so the page and the promise cannot
   disagree.

## Round two, 2026-09-05 — the two halves that were missing

Round one landed the model, the counts, the chrome in both languages, the store write and
the panel's rendering, and stopped cleanly mid-unit on the owner's own instruction. Nothing
writer-facing existed: History had no field to write the note in, and `PublishView` passed
no version to the renderer, so the panel was reached only by its own tests and no folder a
writer downloaded had ever printed one. Round two closes both, and changes nothing decided
above.

7. **The writer writes the note, in History, on purpose.** Each version row carries the
   note it already holds and a button that opens a field for it — `Say what changed`, or
   `Edit what changed` once there is one. Its FORM is the Inspector's comment composer
   transcribed unchanged (`InspectorTab.tsx`, `.ed-comment-compose`): a real `<form>`, one
   `<textarea class="ed-input" dir="auto">`, a submit and a Cancel. Prose about a thing,
   committed deliberately. Closed until asked for, because a textarea on every row of a
   long version graph is a wall; submitting it empty clears the note, which is the same
   gesture as writing one and needs no second control. Nothing here generates prose: the
   studio counts sections and words on its own and prints those beside the note, and the
   sentence saying what the round was for is the writer's, in either script.
8. **The handed-off version travels from the view to the page.** `PublishArchiveOptions`
   had `version` for the first page; since ADR 0259 `PublishView` hands it to `pagesHtml`. It is built
   from the open document's saved versions with one pure helper, `versionPanelFrom`
   (`compareVersions.ts`), which is the ONE place the decision is made — the view holds no
   version logic of its own. It names the writer's LATEST save, because that is the writing
   the packet is assembled from, and every earlier version is a round already handed over.
   `unsaved` is the view's own `dirty`, so a folder cut over unsaved writing says so.
9. **A version the writer never NAMED carries no name into the panel.** Its stored `label`
   IS its ISO `createdAt` (the line `isMilestone` already draws in `VersionsTab.tsx`), so
   the round-one template would have printed a machine timestamp at the head of the
   sentence and the same moment, humanised, three words later. Both catalogs gain
   `version.unnamedTemplate` — `V{number} of {total}, saved {date}.` — and the renderer
   picks it when there is no name. Found by building the caller, which is the whole reason
   a renderer with no caller is not a finished feature.

**Where the panel comes from when a job hands off several documents.** Each document has its
own, under its own title in `pages.html`, read from its own saves; one never saved has
none. (Until 2026-12-26 one panel spoke for the whole folder, the open document's: in the coffee
campaign it said the Message's "V14 of 14" over a page saved twice.)

**Verified in a real browser** (Chromium, the built bundle on `vite preview`), not only in
jsdom: a Campaign project written, a draft named `Second round`, the note typed in History,
Hand off run, and `00-START-HERE.html` read back out of the downloaded ZIP —

```
<h2>Version</h2>
<p class="note" dir="auto">Second round — V1 of 1, saved Sep 5, 8:34 AM.</p>
<p dir="auto">Cut the discount from the open; kept the second proof.</p>
<p class="note">This folder also carries writing done after that version was saved.</p>
```

An Arabic note typed into the same field renders `direction: rtl` both in the field and in
the row that prints it back.

## Stated limits

- The Arabic strings for this panel are first-pass MSA and **not native-speaker verified**,
  the same standing flag the rest of `PUBLISH_CHROME_AR` carries (ADR 0101).
- `total` counts versions saved. A writer who never saves a version has no panel to print,
  which is correct: there is no round to name.
- The note is the writer's own text, printed verbatim and never translated — including in
  a packet whose delivery language is the other one. That is deliberate (it is their
  sentence, not the studio's chrome) and it does mean a bilingual hand-off can carry an
  English note in an Arabic packet. A per-language note would be a second field and a
  second thing to keep in step; it is not built, and not proposed.
- The panel names the latest save, not a version the writer picks. A writer who wants an
  older round on the page restores it, which is the studio's existing gesture. If picking
  turns out to be wanted, it is a control on this surface, not a change to any of this.
