# ADR 0192 — The reader in the brief, and the copy structures that read it

- **Status:** Accepted
- **Date:** 2026-09-04
- **Closes:** roadmap row **M8** (pain 8, "writing at the wrong altitude"), and with it two
  of the seven seams `reference/copywriting-studio/02-feature-map.md` §5 names: seam 5, a
  closed-choice brief field, and seam 3, a craft catalogue declared per project type.
- **Extends:** ADR 0002 (packs are data) and the feature-availability rule in `CLAUDE.md`
  that sharpens it; ADR 0026 (the brief's contract); ADR 0158 (the Campaign); ADR 0004
  (nothing is scored and no branded method title is ever read); ADR 0046 (one pattern, one
  implementation); ADR 0129 and ADR 0188 (what may sit in the entry chunk); and ADR 0182
  (a brief usually arrives as a file), whose importer this adds one rule to. Nothing about
  the video project changes.
- **Authority:** the owner's decision rule, 2026-09-04 — "does this augment the user? does
  it follow the studio's soul and purpose? is it verified and grounded?" All three are
  answered below, and every one of them is answered yes.
- **Numbering:** 0192, claimed on the `adr-numbers` ledger before this ADR was written
  (ADR 0185), so no other branch can hold it.

## The three questions

**Does it augment the user?** Yes, and it is the answer to a pain the copywriting research
named as the trade's deepest structural idea living in nobody's tool. A copywriter's first
decision is not a sentence, it is an altitude: copy written for a reader who does not yet
know they have the problem, but opening on the product, is wrong before the first word and
no amount of editing saves it. Two clicks on the brief now settle it, and the craft drawer
puts the sheets the published sources say suit that altitude at the top of the list. What
the writer gets is what the trade has always applied by hand, in the place they are already
deciding it.

**Does it follow the studio's soul and purpose?** Yes, on three counts. Nothing here is
scored, detected, or read back against the writing — the drawer offers, the writer picks,
and a sheet is a checklist they tick. The two choices are data on a brief profile and the
methods are data on a project type, so a second production kind carries what it declares
and nothing else. And the studio refuses to rename anyone's product: three live commercial
frameworks were left out rather than relabelled, and the refusals are recorded below and
guarded by a test.

**Is it verified and grounded?** Yes, and honestly. Every structure that ships, every
credit under it, and every line about what the copy must do at a rung comes from
`research/copy-scaffolds-and-reader-awareness.md` (2026-09-04), which names its sources,
its dates and — per claim — how far it could actually verify. Where it could not, the
shipped credit says so out loud rather than rounding up: four of the ten sheets carry "no
documented first publisher", the oldest sequence carries the historians' dispute about its
usual attribution, and every line of the two ladders carries "the book itself was not in
hand".

## What a writer can now do

A Campaign's brief asks two more lines, and they are the only two in either brief that are
CHOSEN rather than written: **what the reader already knows** (five rungs, from nothing at
all to everything and they want it) and **how worn the claims are** (five rungs, from
nobody has said this here to nothing about the thing lands). Both are optional, both start
on "Not decided yet", and both can be put back there.

The Craft drawer's Method tab, opened in a Campaign, then shows the ten published copy
structures instead of the three story ones — each named by its own steps, each with its
credit as a caption underneath, each a checklist ticked on the document. Above them, when a
rung has been chosen, sits one line saying what the published doctrine says the copy has to
do at that rung, with its source under it. And the sheets a source claims for that rung
come first.

A YouTube video project is untouched: the same three story structures, in the same order,
and a brief of the same four lines.

## The two seams

**A closed-choice brief field.** `BriefFieldShape` was `'line' | 'block'` — how much room
the answer needs. The third, `'choice'`, is a different kind of question: the answer comes
from a settled, published set, so the field offers the set. A `BriefField` with that shape
declares `choices`, each a stable id, a plain label and a line of what it means; the brief
stores the ID, so the words can be corrected without a stored brief changing meaning.
`briefProfiles.test.ts`'s half of the guard is in `app/readerAwareness.test.ts`: a choice
field with fewer than two choices fails, and so does any other shape carrying a list
nothing reads.

The rendered form is a vertical list of real `<input type="radio">` with a name and a line
of help per row — the shape Preferences and Packaging's candidate list already ship, which
`patterns.test.ts` explicitly allows a surface to write beside its own inputs. Its first
row is the EMPTY answer, and that is not decoration: a radio group has no way back to
nothing once a button is pressed, and every brief field is optional (ADR 0026), so "not
decided yet" has to be reachable by the same arrow keys as every other answer. Preferences'
pace field already takes exactly that posture with "no pace of my own".

**A craft catalogue declared per project type.** `CRAFT_TEMPLATES` was one flat list in
core, shown to every project there is. Harmless while every project was a video; wrong the
moment the Campaign shipped, because the fifteen-step story sheet then stood in a
copywriter's drawer and the copy structures would have stood in a scriptwriter's. So
`packages/packs/src/craftProfiles.ts` holds a `CraftProfile` — a list of method ids and
nothing else — and `ProjectType.craftProfileId` names one, exactly as `briefProfileId` and
`packagingProfileId` already name theirs. Core still says what a method IS; the pack says
which ones a production kind is offered.

All four project types declare one. The blank type and the tutorial declare the three story
structures, so a project already on disk opens showing precisely what it showed yesterday.
A dangling id is inert and skipped, the rule the Format pack's leaf ids follow.

## What ships, and what was refused

Ten structures ship, in the catalogue's published order: attention/interest/desire/action;
problem/agitate/solve; before/after/bridge; features/advantages/benefits;
awareness/comprehension/conviction/action; promise/picture/prove/push;
situation/complication/question/answer; the three conditions of a proposition; four
questions for a headline; four questions for the whole piece.

Six things were refused, and the reasons are three different kinds:

1. **Three live commercial brands** — a six-step framework its author marks with a
   registered-trademark symbol and sells a masterclass for; a seven-part framework with a
   million-selling book, a second edition and a certification programme of over 450 active
   coaches behind it; and a teaching brand for the customer's-own-words process. Not
   shipped under any name. Renaming them is what the studio already refused for the idea
   decks (ADR 0180), and `copyScaffolds.test.ts` fails the build if any of the four names
   appears anywhere in a row — name, summary, credit or step.
2. **Two acronym formulas that could not be traced to any first publisher at all**, and one
   1975 direct-marketing sequence that is real, dated and findable but whose step wording
   varies edition to edition with no primary copy in hand. Shipping a wording for that last
   one would be inventing it. All three are recorded in the research entry for whoever gets
   the book.
3. **The "identity sheet" pain 8 named.** Its §8 says that at a tired market the drawer
   should offer an identity sheet first. There is no published identity sheet: what the
   sources attest at that rung is Schwartz's own instruction — stop competing on what the
   thing does and write about who the reader is — and nothing decomposes it into steps. So
   the drawer shows that instruction as the rung's line, and claims no sheet for it. Pain 8
   asked for a sheet and gets a sourced sentence, which is the honest half of what it asked
   for.

Also refused, and worth recording because it is the shape a later session would reach for:
the 5×5 grid of awareness against sophistication that later teachers publish. The research
pass could not attest it as Schwartz's own device, and the archived craft pass had already
labelled its own version of it an inference. The two ladders stay two ladders.

## The reorder rule, and why it is nearly empty

`copyScaffoldSuits(scaffold, choice)` is the one place the rule lives, and every claim it
can make is declared on the scaffold as data. Today three claims are declared:
problem/agitate/solve at problem-aware (the sources describe that sequence as, in effect,
what to do at that rung); the three conditions of a proposition at product-aware (the rung
asks for proof and for the difference, which is what those conditions test); and
features/advantages/benefits at the first rung of sophistication (which asks for the plain
benefit claim stated boldly, where that sequence ends).

Seven of the ten claim nothing, and a test fails the build if more than half of them ever
do. That sparseness is the point. A claim that a sheet suits a rung is a claim about two
published sources at once, and filling the rest in by taste would be exactly the invented
authority ADR 0004 forbids — dressed up as helpfulness. A rung nothing is claimed for shows
the whole catalogue in its published order, and the writer still gets that rung's line.

The reorder is stable and lossless: the sheets that suit come first, everything else
follows in the published order, nothing is hidden and nothing is greyed. A rung id this
build does not know reorders nothing.

## Where the bytes went

The catalogue is prose — ten sheets, forty-one steps, ten credits and two ladders — and
none of it may sit in the file a writer waits for before they can type (ADR 0129, and the
measurement ADR 0188 made). So it is split the way ADR 0187 §9 split the craft credits:

- `packages/core/src/copyScaffolds.ts` is reached at `@katib/core/copyScaffolds`,
  deliberately NOT from the barrel, and is imported by one file — the Craft tab, which is
  already a lazy chunk with its own budget row.
- `packages/core/src/scaffoldSheets.ts` holds the three document operations the ENTRY does
  need, because `StudioProvider` opens the door a tick goes through. It knows nothing about
  the catalogue, which is why `toggleScaffoldStep` is HANDED the sheet's step order instead
  of looking it up: looking it up is what would drag the catalogue back in.

`startupChunks.test.ts` fails the gate if the catalogue ever becomes statically reachable
from the entry. Measured on the merged head with ADR 0187's own instruments beside it:
entry JS **164.18 kB** of 195 and all-JS **294.75 kB** of 340, both untouched by the
catalogue; the Craft tab chunk holds it at **10.05 kB**, and that one row moves from 8 kB
(where ADR 0187 left it) to **11 kB**. No other budget moves.

## The record it keeps

A ticked sheet is `StudioDocument.scaffoldSheets`, a bag of step-id lists keyed by scaffold
id, stored in each sheet's own order. Residue-free in both directions, the posture
`Section.reel` and `doc.beatSheet` already take: unticking a sheet's last step drops the
sheet, dropping the last sheet deletes the key, and a document ticked and cleared again is
byte-identical to one that never was. `.ktb` validates the shape and leaves ids it does not
recognise exactly where they are — an archive written by a later build carries sheets this
one has never heard of, and rewriting it would silently delete the writer's ticks.

## A choice field is never filled from a file (the seam with ADR 0182)

ADR 0182's brief importer landed on `main` while this unit was building, and the two meet
in one place. That importer places a headed passage on the field whose name the heading
matches — and a heading reading "Reader awareness" would have matched this unit's first
choice field exactly. What it stored would have been a paragraph of the client's prose in a
field that can only show one of five ids, so the form would select nothing and the writer
would never see those words again: a silent loss wearing the shape of a successful match.

So `BriefImportField` gained one optional member, `shape`, used for one thing: a field
whose shape is `choice` declares no matchable names at all. Its heading falls through to
`unplaced` with `no-matching-field`, which is the importer's own third rule — nothing is
lost silently — and the writer reads the passage on the page and clicks the rung
themselves. Three tests in `packages/core/src/briefImport.test.ts` hold it, including the
one that proves every written field on the same profile still matches as before.

This is the whole of the interaction. Nothing else about either unit changes, and a
project type whose brief has no choice field behaves exactly as ADR 0182 shipped it.

## The look-pass

Driven in real Chromium against the built bundle, not in jsdom: a new Campaign, the Brief,
a rung chosen, the Craft drawer, a sheet opened and a step ticked, with no console error
over the run. What was seen, and the two things noticed and deliberately left, are in
[`../reference/reader-awareness-walkthrough-2026-09-04.md`](../reference/reader-awareness-walkthrough-2026-09-04.md).

## Limits, stated

- **The book was not in hand.** *Breakthrough Advertising* (1966) is in copyright and no
  primary copy was reachable; the ladders are what independent secondary sources
  consistently report it says, plus three passages quoted by the publisher who reprints it.
  Every shipped line says so. Someone with the book should check the ten rung lines against
  it, and the research entry names that as its own biggest gap.
- **The two ladders are Arabic-blind in one narrow sense.** The rungs and the sheets are
  language-independent — a reader is unaware in either language — and every one of them is
  chrome, so they are English like the rest of the chrome (`FR-U216`). Nothing here reads
  or writes the manuscript, so there is no bidi surface to get right.
- **Two claims about which sheet suits which rung rest on a reading, not a quotation.** The
  proposition-conditions and features/advantages/benefits claims join a Schwartz rung to a
  different author's structure because both describe the same move. The join is this
  studio's, stated here so it can be argued with, and it is one line of data to remove.
- **Nothing detects anything.** No sheet is ticked automatically, no coverage is counted as
  a score, and no rung is inferred from the writing. That is not a limitation to be lifted
  later; it is ADR 0004.
