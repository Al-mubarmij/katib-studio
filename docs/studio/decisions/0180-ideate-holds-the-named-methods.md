# ADR 0180 — Ideate holds the named methods, taken from their own sources rather than from the deck

- **Status:** Accepted
- **Date:** 2026-09-04
- **Extends:** ADR 0165 (Ideate carries named, credited question sets) and ADR 0004 (the IP
  line: a plain name, the credit in a caption). Supersedes nothing; the four cards, the
  three drawn primitives and the five sets ADR 0165 shipped all stand as they are.
- **Authority:** owner, 2026-09-04: "also check what the deckofbrilliance offered free a
  year before it's like creative methods or thinking tools, i think we can have them in
  ideate"; and the decision rule he set the same hour, which every choice below answers:
  "does this augment the user? does it follow the studio's soul and purpose? is it
  verified and grounded?"
- **Number:** this ADR was first pushed as **0176** and renumbered to 0180 on 2026-09-04.
  A scan over every remote ref found 0176 claimed by THREE branches at once — this one,
  the findings-fix unit (PR #43) and the character-slots unit (PR #45) — because five
  threads were numbering in parallel and each read a ref set that predated the others'
  pushes. The convention here is that the later claimant moves, and PR #43 is ahead of
  this one in the merge queue, so it keeps 0176. 0178 and 0179 are taken (PR #44 and
  PR #41), and 0177 is deliberately left free for the OTHER branch that has to move off
  0176, which is why this takes 0180 rather than the lowest gap. The scan was run again
  immediately before pushing.

## What was asked, and what the thing actually is

The owner named a product and asked for its category of content in Ideate.
`research/idea-generation-methods.md` (2026-09-04, this unit's own pass) answers what it
is: **deckofbrilliance.com is a website of numbered tools** — 52 at launch in 2016, 218
across seven toolkits now — made by two career advertising executives, each tool a short
instruction run against a brief for about ten minutes before moving to the next. It was
free from 2016 until a 2025 paywall, which left a free core of 21 tools and put the other
six toolkits behind $10 a month. The owner's "free a year before" is close to the shape of
the event and not to its length; the entry records that difference rather than smoothing
it, and records that a narrower one-year offer was neither found nor ruled out.

Its terms forbid reproduction, and that settles nothing important, because the pass also
found what the tools ARE: the names that surfaced — Exaggeration, Reversal, Metaphor,
Contrast, Personification — are classical rhetorical figures under new labels, hyperbole
and antithesis and metaphor and prosopopoeia, named in Aristotle and in Quintilian. **The
deck is a repackaging, and the studio can go to what it repackages.** That is the whole
decision in one line: take the older, named, sourced techniques directly, credit them, and
never touch the deck's wording.

One honest limit, stated in the entry and repeated here because it bounds what shipped:
this session's egress was blocked for every domain, `deckofbrilliance.com` and
`web.archive.org` included, so every finding in that entry is search-snippet evidence
rather than a fetched page. Nothing below rests on a claim that needed a page nobody read.

## What Ideate was missing

The four cards ADR 0165 left in place all work in one direction. Draw a prompt hands over
an anonymous one-off. A lens over your words holds a question over words already written.
Two cards together mashes a tone with a way of telling. Questions over a subject asks about
the subject. **Nothing told a writer to do something TO the subject and read what fell
out** — which is precisely the move the deck sells, and the move `salvage.md` row 60
recorded as the ideation engine's own intent from the beginning ("powers SCAMPER, oblique
cards, morphological grid").

The corpus had already marked this as a hole in its own coverage.
`ideation-and-thinking-tools.md` §D closes by naming what it did not chase: "I deliberately
did not chase the long tail of named methods (Six Thinking Hats, Disney method, SCAMPER,
TRIZ, lotus blossom, crazy eights, 'how might we') to a primary source in this pass...
That is a stated gap, not a claim that they are absent." The owner's ask is that gap,
asked for by a person rather than by a document.

## The decision

**Six named sets join the catalogue, taken from their own sources**, in the shape ADR 0165
built for exactly this: `{ id, name, summary, attribution }` plus ordered `steps`, the
plain name a writer reads and the credit as a caption underneath.

| Set, as a writer reads it | Source it is taken from | How it runs |
|---|---|---|
| Nine ways to alter a thing | Osborn's checklist of idea-spurring questions, 1953 | a menu of nine |
| Old figures, turned on the subject | hyperbole, antithesis, metaphor, prosopopoeia — Aristotle and Quintilian | a menu of four |
| Make the familiar strange | Gordon's four analogies, 1961 | a menu of four |
| List what it is made of, then change one | Crawford's attribute listing, 1954 | in order |
| Five steps to an idea | Young, an advertising man's account, 1940 | in order |
| The one claim only this can make | Reeves' three-part test for a single proposition, 1961 | in order |

The catalogue is now eleven, and eleven flat rows is a wall, so the sets carry a
**`family`**: `ask` (put questions to the subject) or `do` (do something to it). The panel
lists the two under two headings, "Questions to put to it" and "Something to do with it",
with the SAME picker component rendered twice (ADR 0046). The card that held five question
sets is renamed **"Ways into a subject"** and its way out reads "‹ All ways in", because a
card titled "Questions over a subject" would now be lying about six of its eleven rows.
No id, field or class moves — a rename is label-only (ADR 0039).

### The three questions, answered per choice

**Does it augment the writer?** A named method with its source printed under it is
something a writer takes away and uses again at a desk with no software on it; an
anonymous prompt card is not. That was ADR 0165's argument for question sets and it is the
same argument here, which is why the answer to "we want the deck's tools" is eleven named
methods rather than a hundred more cards. `ideation-and-thinking-tools.md`'s survey of the
real decks supports the count: IDEO curated 51 and LUMA cut over a thousand named methods
down to 36, while the deck the owner pointed at has 218 and, by a third-party account,
"barely changed during its free years". Bigger is what the least curated of them did.

**Does it follow the studio's soul and purpose?** Every set is pull-only, post-hoc and
optional; none of them reads the writing, scores it, or runs unasked. No model is called.
Every name is plain and every credit is a caption. And the research handed ADR 0004 two
live trademarks to refuse by name — Six Thinking Hats and Mind Map — plus Gordon's own
consultancy name for the facilitated method, Eberle's mnemonic, and the two card decks;
`craft.test.ts`'s banned list now carries all of them, so none can reach a string a writer
reads.

**Is it verified and grounded?** Each set names a real originator and a year, from an entry
written in the same commit. Where the evidence was thin, nothing shipped: see below.

### Availability: every project type, and why that is not a dodge

CLAUDE.md's rule is that a capability belonging to some project types and not others is
declared in pack data, and that a genuinely universal one says so explicitly and is gated
on the real condition. **This is universal, gated on nothing**, because an invention
procedure operates on a subject and every project type has one: "turn it around" and "what
else in the world behaves like this" do not know or care whether the piece becomes a video
script, a newsletter or a campaign. The Craft drawer is not gated by pack today and this
unit adds nothing that would need it to be.

The one set that had to be argued rather than assumed is the single-claim test, whose
origin is advertising (Reeves, 1961) and which therefore looked type-shaped. It ships as
universal on the research's own reading: it forces a piece down to one claim, and an
article's thesis, a newsletter's takeaway and a video's promise are each that same object.
A set that genuinely served one project type and not another would be declared in the pack
alongside its neighbours; none of the six is.

CLAUDE.md's own test for this rule is "would a second project type get this right?", and
that test is no longer hypothetical: ADR 0158's Campaign type merged to `main` while this
unit was being built. Checked in a real browser on the merged tree, a Campaign project's
Craft drawer shows the same eleven sets under the same two headings as a YouTube video
project. That is the intended answer rather than an accident of no gate existing: the
Craft drawer reads no pack data at all, and nothing in this unit gave it a reason to.

## What is deliberately not here

- **The deck's own mechanic — deal me one, ten minutes, next.** It is real and verified,
  and it adds nothing a click on a named row does not: a writer choosing by name is better
  served than a writer dealt a method, and the drawer already has three draw primitives one
  card up. ADR 0165's line that the fourth move is not a draw holds for the fifth.
- **The Arabic apparatus.** This pass added Ibn Rashīq's *al-ʿUmda*, whose chapter list
  partly confirms four of the seven *aghrāḍ* the prior entry could only half-source, and
  Qudāma's four-part scheme, which is criticism and not invention. Both are search-snippet
  evidence from an unfetched book. Shipping Arabic sets on that would be the invention this
  studio's grounding rule exists to stop, so it stays where ADR 0165 put it: with the
  Arabic-tools work, after a pass that can actually read the sources.
- **The writer's own axes, as a built grid.** Attribute listing ships here as a named
  four-step procedure, which is the method; the morphological box with the writer's own
  parameters and the cross-consistency pruning still needs persisted, writer-authored
  document state. Unchanged from ADR 0165's §B item, and narrowed by it rather than closed.
- **Timed generation with a count target**, the solo half of brainwriting. Unchanged.
- **"How might we", TRIZ, the group methods and the two trademarked frameworks.** The
  first has a clean lineage but no procedure this pass could source beyond the reframe
  itself; TRIZ is engineering-shaped and the research says so plainly rather than
  stretching it; the group methods need a group; the two trademarked ones are refused by
  name, now in the test.

## A debt ADR 0165 left, paid here

ADR 0165 owed its three deferred items to `open-questions/B-left-open-on-purpose.md` "in
the first commit after that split lands". PR #15 landed the split; this is that commit, so
the row is written here, with the two items this unit narrowed marked as narrowed rather
than copied forward unchanged.

`NOW.md` and `roadmap.md` are untouched on purpose. This is an owner-directed unit outside
the roadmap sequence, exactly as ADR 0165 was, and §3 of `NOW.md` still names the first
copywriting project type as the next unit, which is still true.

## How this is verified

`packages/core/src/craft.test.ts`: every set declares a family; the two families partition
the catalogue and never overlap; a family comes back in catalogue order, so the panel never
sorts it; each of the six carries the step count and the run order its own source gives it
(nine changes, four figures, four analogies, five steps, three questions, and the three
whose order IS the method are ordered); every caption is a real credit and the five whose
source has a date name the year. The existing IP-line test now reads the six new sets and
refuses seven more branded titles.

`apps/studio/src/pages/editor/craftQuestions.test.tsx`: the picker shows the sets it was
handed and none of the others, which is the fact the two headings rest on and is invisible
unless something renders. The ordered-list and pairing tests ADR 0165 wrote still hold.

`standingProse.test.ts`'s four line-anchored rows for `CraftTab.tsx` moved with the code, as
that guard requires.

A real browser (Chromium, the merged tree, both project types) was driven to the panel
before this landed. It is what caught the type defect above, which no test would have: the
two group headings and the card's own title rendered as three uppercase labels stacked on
each other.

Not verified by a test, and stated rather than implied: whether these are the RIGHT eleven
methods for a writer is a look, not an assertion, and the look is the owner's.
