# ADR 0229 — The keyword board, and the merge

- **Status:** Accepted
- **Date:** 2026-09-11
- **Numbering:** 0229, claimed on the `adr-numbers` ledger before this ADR was written
  (ADR 0185), so no other branch can hold it.
- **Builds on:** ADR 0228 (a passage carries a keyword), ADR 0223 §1 item 2 (C0 instrument
  2), ADR 0225 (the job-wide rename and its undo statement), ADR 0186 (a root node
  declared by every type), ADR 0193 (keywords on sections), ADR 0011 (the save model),
  ADR 0046, ADR 0004, ADR 0222 §2, §3, §7, §8.
- **Answers:** roadmap C0 instrument 2, piece two of three.

## Context

A copywriter reads four to six interviews and only then goes back over all of them at
once, marking the phrases that keep recurring
(`research/copywriting-discovery-the-copywriters-day.md` F8b). ADR 0228 built the mark and
the source's own reading of it. What was missing is the pass over the whole set: the same
keyword in four transcripts is one keyword, and two keywords that mean one thing have to
become one.

Dovetail records the real control in its own documentation
(`research/copywriting-discovery-tools-of-the-trade.md` F25): a highlight picks or creates
a tag, and a separate **tags board** lets a team "move tags across groups, merge related
tags together, and cluster your observations into themes". The same finding records the
two layers this studio refuses — Dovetail's AI clustering and Enterpret's weighted
frequency (ADR 0004).

The studio already carried both halves of the vocabulary and had nowhere to read them
together: `Section.threads` since ADR 0193, `MarkedPassage.keywords` since ADR 0228, and
`documentKeywords` reading the two as one list for a single document.

## Decision

### 1. The board is a project root view, and the root node is the seam

"Keywords" is a row in the project tree beside "Names and terms", opening in the middle
pane the way `TermsView` does. It is a fact about the JOB rather than about any one
document, which is what a root node means here (the Brief's own reason, ADR 0029).

Reusing `ProjectRootNodeId` rather than adding a field to `ProjectType` is deliberate:
availability is pack data (ADR 0222 §7), and this capability is exactly "a place in the
project tree", which that seam already is. Nothing else is declared anywhere — both acts
below live on a group of this page and nowhere else, so the node's declaration is their
declaration too. `apps/studio/src/app/keywordBoard.test.ts` holds that: strip `keywords`
from a shipped type and the tree stops offering the page, which is the only way in.

### 2. The merge is the rename whose new name is already a keyword on the board

There is no second control, no picker and no drag. Change a group's name to a name the
board already carries and the page says so before the press, under the field:
`“cost” is already a keyword here, so the two become one.` Press it and every section and
every marked passage that carried either ends up carrying one.

Three reasons, in the order they decided it. Dovetail's own recorded words give merge as a
command and ask for no drag. The studio has no shared drag-and-drop implementation to
reuse: the two that ship (`Binder.tsx`, `ProjectTree.tsx`) each reorder rows inside one
list and share nothing, so a third written here would be the second-copy defect ADR 0046
exists for. And a select-a-target control would be a second way to say the thing the name
field already says.

Nothing groups keywords for the writer, weights one or colours one. The writer groups, the
studio counts.

### 3. One job-wide write loop, two acts

ADR 0225 wrote the loop for a term: read the job's documents, change the OPEN one through
the edit door so ⌘Z takes it back and it stays dirty until an explicit save, read-change-
save every OTHER document through the repository with a restorable version each, count the
failures into one notice, refresh the library. The keyword rename needs the identical fork
for identical reasons, and the only line that differs is the pure per-document transform.

So the loop is one function in `StudioProvider` that takes the transform, and
`renameTermEverywhere` is re-expressed through it with its behaviour unchanged. This is not
autosave: ADR 0011 refuses a durable checkpoint that happens on its own while the writer
types, and this one happens because the writer pressed for it, on documents they were
shown, with the count given back to them.

The transform itself is `renameKeywordInDocuments` in core, the twin of
`renameTermInDocuments` and not the same function. A term is a word inside the prose, so
its rename is the text replacer. A keyword is an entry in two small lists and is never in
the prose, so running the replacer over one would rewrite the writing that happens to
contain the word. Exact match, the case included, for ADR 0186's own reason. A blank new
name is refused here where the term rename allows one: an empty keyword is not a keyword,
and `markedPassageIntegrity` already refuses a passage carrying one.

### 4. The reading is loaded on demand, and the board re-reads after each act

`readJobKeywords` loads the job the way `renameTermEverywhere` and `jobObservationsFor`
load it — the studio holds summaries, not every body — and hands them to core's
`jobKeywordPlaces`, which returns one row per keyword with every place under it: the
document, and either the section or the material and the quoted words. Keywords come back
in `localeCompare` order; places in document order, each document's sections before its
marked passages.

The board reads on open and again after each rename, so what it shows is what the documents
say rather than a list it patched up itself. A document that will not load is left out; a
read that will not run at all leaves the page saying it has nothing marked yet.

### 5. A row is the Findings row, and it reaches into a document nobody has open

Each place is a button in the shipped Findings row form: a stamp saying `Section` or
`Passage`, and the document and the place beside it. A section row opens the document if
it is not the open one and then locates the section; a passage row opens the document and
then that source's own page, which already lists the marked words (ADR 0228) rather than
repeating that reading here.

Both jumps wait, and the wait is the whole of what is new. `openDocument` is a promise, and
the place is not on the page when it resolves. The section jump reuses `revealSection`,
which already waits for the section to exist before it scrolls, puts the caret in and
pulses. The passage jump needed its own wait for a second reason: a document switch RESETS
both the project view and the open material, so the source is held pending and opened by an
effect declared below those resets. `KeywordBoardJumps.integration.test.tsx` proves the
order on the real page.

### 6. Availability is declared by every shipped type, and says why

`BLANK_PROJECT_TYPE`, `LONG_VIDEO_PROJECT_TYPE`, `CAMPAIGN_PROJECT_TYPE` and the tutorial
type all declare `keywords`, after `terms`. The reason is not "every type gets everything":
a keyword already lives on a section in every kind of project and on a marked passage of
any source, so the thing behind the row exists wherever there is writing, and a video
writer marking interview passages reads them across the job exactly as a copywriter does.
ADR 0023's lossless rule is kept rather than bent — nothing on disk is rewritten, and the
row opens onto what the project already holds.

### 7. What is out

- **Removal everywhere.** A keyword comes off one place at a time, where it was put: the ×
  on the Inspector's chip, or "Remove keyword" under a source's passage. A job-wide sweep
  would delete marks in documents the writer is not looking at.
- **Inferred grouping**, colour groups and frequency weights: F25 records all three and
  ADR 0004 refuses them.
- **Adding a keyword from this page.** The board reads what was marked; marking happens
  where the thing being marked is.
- **Inserting a marked passage into the draft with its citation**: piece three, a command
  rather than a drag (ADR 0228 §5).

## Consequences

- `ProjectRootNodeId` and `ProjectViewId` each gain one member, so a new project type and a
  new middle-pane view both have to decide about Keywords rather than inherit. The two
  integration walks that open every declared view (`wayBackAndMarking`, `handoffHasAHome`)
  gain a row each, which is what makes the new page prove it has a way in and a way back.
- The two pluralisers and the changed-documents sentence moved out of `TermsView.tsx` into
  `shared/commandFacts.ts`, where both callers read them. The undo statement now has one
  home.
- `materialName` takes a title rather than a whole `MaterialItem`, so the board can name a
  source it read out of the store. Every existing caller still satisfies it and no
  behaviour changed.
- The board loads with the editor, like `TermsView`. No new chunk and no budget raised.

## Stated limits

- **Nothing has been seen in a browser yet.** `reference/keyword-board-walkthrough-2026-09-11.md`
  says what still needs running.
- **Undo is per document, and the page says so.** A rename that touched documents other
  than the open one reports "Every one but the document you have open is saved, so Undo
  takes back the open one only." Those documents are reached through Properties ▸ History.
  This is ADR 0225's limit, unchanged and not widened here.
- **A merge cannot be taken back in one press.** Undoing one is renaming the keyword back
  on the places that now carry it, which cannot separate the two original sets: once
  "price" and "cost" are one word, nothing records which places were which. Said here
  because the page does not say it; whether it should is a question for the walkthrough.
- **The board does not say a mark has come loose.** A passage whose words were retyped
  reads as "Detached" on the source's own page and reads as an ordinary row here. The same
  silence ADR 0228 recorded for `newlyDetachedMessage`, unchanged and not fixed here.
- **A document that fails to load is left out of the reading with no notice**, the posture
  the job findings take. A keyword that lives only in that document is then absent from the
  board, and nothing says so.
- **The counts are of places, not of uses.** One section carrying a keyword is one place
  however long it is, and a keyword on two passages of the same source is two.

## History

- 2026-09-11, at merge, from the walkthrough. Two fixes. Every row's words were clipped to
  `Mes…`: the shipped Findings row is a four-column grid built for the Findings panel, and
  its message column clips with an ellipsis. A list-of-places modifier on the shared row
  (two columns, the message wraps) now serves this board and Names and terms' where-list,
  the class rather than the instance. And the board held its old reading after ⌘Z took a
  merge back on the open document, because the tree row is current while the board shows
  and pressing it again does nothing; the board now re-reads when the open document's own
  keywords change, which an undo does. §4's "on open and after each act" reads with that
  third trigger.
