# ADR 0180 — Ideate holds the named methods, taken from their own sources rather than from any deck

- **Status:** Accepted
- **Date:** 2026-09-04
- **Extends:** ADR 0165 (Ideate carries named, credited question sets) and ADR 0004 (the IP
  line: a plain name, the credit in a caption). Supersedes nothing; the four cards, the
  three drawn primitives and the five sets ADR 0165 shipped all stand as they are.
- **Authority:** owner, 2026-09-04. First: "also check what the deckofbrilliance offered
  free a year before it's like creative methods or thinking tools, i think we can have them
  in ideate". Then, on reading the first answer: "i don't care about the deck of brilliance
  if it's paid or not the methods there are not theirs and they were free and can be found
  somewhere else of course... whether the other tools they were made paid or not shouldn't
  matter we should get them." And the decision rule he set the same hour, which every
  choice below answers: "does this augment the user? does it follow the studio's soul and
  purpose? is it verified and grounded?"
- **Number:** first pushed as **0176**, renumbered to 0180 on 2026-09-04. A scan over every
  remote ref found 0176 claimed by three branches at once, because five threads were
  numbering in parallel and each read a ref set that predated the others' pushes. The
  convention is that the later claimant moves, and PR #43 is ahead of this one in the merge
  queue, so it keeps 0176. 0178 and 0179 are taken, and 0177 is deliberately left free for
  the other branch that has to move off 0176, which is why this takes 0180 rather than the
  lowest gap. The scan was run again immediately before pushing.

## The thing the owner pointed at, and what it turned out to be

`research/idea-generation-methods.md` (two passes, both 2026-09-04) answers it.
deckofbrilliance.com is a website of numbered tools, 52 at launch in 2016 and 218 across
seven toolkits now, made by two career advertising executives. Each tool is a short
instruction run against a brief for about ten minutes before moving to the next.

The first pass spent effort on whether it was free (2016 to 2025, then a paywall leaving 21
tools free), and the owner's answer to that was the correct one: it does not matter. What
matters is the second pass's finding. **Of the 19 tool names the research could evidence,
six map name for name onto the *progymnasmata*** — the classical schoolroom's fourteen
composition exercises, written down by Aphthonius in the fourth century and taught in
Europe for over a thousand years:

| The deck's name | What it actually is | Source |
|---|---|---|
| Create Fantasy Worlds, People and Things | *mythos*, the fable exercise | Aphthonius, 4th c. |
| Celebrate a Journey | *enkōmion*, the praise exercise | Aphthonius, 4th c. |
| Compare and Contrast | *synkrisis*, the comparison exercise | Aphthonius, 4th c. |
| Make it a Work of Art | *ekphrasis*, the vivid-description exercise | Aphthonius, 4th c. |
| Humanize | *ēthopoeia*, writing in an assigned voice | Aphthonius; Quintilian |
| Contrez le Préjugé | *refutatio*, answering the objection before it is raised | *Rhetorica ad Herennium*, c. 90 BCE |

Others map to real modern trade vocabulary with named popularisers: Hopkins on the
demonstration (1923), Schwartz on the offer (1966), Cialdini on social proof (1984). Five
of the nineteen map to nothing older at all and are recorded honestly as a generic
marketing move in new packaging, with nothing to credit and nothing to take.

**So the deck is a route to older material, not a source.** Its terms forbid reproduction
and that changes nothing: what it repackages is public domain, better documented, and
larger. The studio goes to the originals.

## What was missing, and what now ships

ADR 0165's five sets all put questions to a subject. The first version of this unit added
six that do something to it. Neither reached the size of the actual class. The catalogue is
now **nineteen named methods**, each a plain name with its source printed underneath.

**Questions to put to it** (7) — the four classical topics; stasis theory; the five terms
taken two at a time; the reporter's six; the nine cells of Young, Becker and Pike (1970);
the pre-mortem; and the three-question test for a single claim (Reeves, 1961).

**Something to do with it** (8) — the fourteen classical exercises (Aphthonius); six old
figures turned on the subject (Aristotle and Quintilian for hyperbole, antithesis, metaphor
and prosopopoeia; the *Rhetorica ad Herennium* for amplification and self-questioning); nine
ways to alter a thing (Osborn, 1953); four kinds of forced analogy (Gordon, 1961); attribute
listing (Crawford, 1954); one unrelated thing and say something impossible (de Bono, 1967);
and four devices the advertising trade named (Hopkins, Schwartz, Cialdini).

**A way of working through it** (4) — five steps to an idea (Young, 1940); six stages each
opened then closed (Osborn and Parnes); three passes, dream it, build it, break it (Dilts,
1994); eight in eight minutes (Knapp, Zeratsky and Kowitz, 2016).

The third family is new here: a set that is a *process* is neither a question nor a move,
and putting Young's five steps among the moves misfiled it. The panel lists the three
families under three headings, with the SAME picker component rendered three times
(ADR 0046). No id, field or class moved (ADR 0039).

### Which deck names are absorbed, and by what

The six above are absorbed by the fourteen exercises and the figures. Show it working, make
the offer and show that others already do absorb Conduct an Experiment, Offer Something
Irresistible and Apply Social Pressure. Turn it into a Game, Make Someone's Day, Invite
Participation, Challenge Yourself, Take the Audience Backstage and Push the Boundaries of
Technology are **not** shipped: the research could find no named originator or older
technique for any of them, and inventing a source to justify shipping one would be the
exact failure the grounding rule exists to stop.

### The three questions, answered

**Does it augment the writer?** A named method with its source under it outlives the
session; a prompt card does not. Nineteen of them is the class rather than a sample, which
is what the owner asked for and what the first version got wrong.

**Does it follow the studio's soul and purpose?** Every set is pull-only, post-hoc and
optional. Nothing reads the writing, scores it, or runs unasked. No model is called. Every
name is plain and every credit is a caption. The research raised two trademarks to a
confirmed USPTO record — Six Thinking Hats and Mind Map — and both, with five more branded
titles, are now in `craft.test.ts`'s banned list, so none can reach a string a writer reads.

**Is it verified and grounded?** Every set names an originator and, where one exists, a
year. Where the evidence was thin, nothing shipped: see below. The research says plainly
that its network egress was blocked for every domain, so its findings rest on search
snippets; the classical material is the part where several independent sources converge on
the same list, which is why it is the part that ships.

### Availability: every project type, gated on nothing

An invention procedure operates on a subject, and every project type has one. "Turn it
around" and "what else in the world behaves like this" do not care whether the piece becomes
a video script, a newsletter or a campaign. CLAUDE.md's own test is "would a second project
type get this right?", and that is no longer hypothetical: ADR 0158's Campaign type merged
to `main` while this unit was being built, and a Campaign project shows the same catalogue
under the same headings. The Craft drawer reads no pack data, and nothing here gave it a
reason to.

## What is deliberately not here, each with the reason

- **The KJ method (Kawakita) and Lotus Blossom (Matsumura).** Both real, both well sourced,
  both **need a spatial surface** — card sorting for one, a radiating grid for the other.
  The research says a linear list of steps loses the mechanism, and it is right, so shipping
  them as prompts would be shipping the name without the method.
- **6-3-5 brainwriting, and Osborn's own brainstorming.** Group methods. Osborn designed
  brainstorming for about twelve people; the solo version is a later adaptation, not his.
- **Koestler's bisociation.** A theory of what creative insight is, not a procedure. There
  are no steps to ship, and the procedures that act on the same idea are already here.
- **Six Thinking Hats and Mind Map.** Live registered trademarks, refused by ADR 0004.
- **De Bono's two-letter marker word** for a statement made deliberately unusable. The
  method ships; the marker is a coinage of his that a writer here has no use for, and a
  caption explaining its absence would be the studio talking about itself.
- **Basadur's Simplex.** The same lineage as the six stages above, elaborated into eight.
  Shipping both would be shipping one method twice.
- **Peacham's *Garden of Eloquence* (1577).** Checked deliberately, and a negative result
  worth recording: its roughly two hundred figures are a **style** catalogue, for shaping
  sentences already conceived, not for finding what to say. Two figures of thought from the
  *Rhetorica ad Herennium* are here precisely because they reshape content instead.
- **The deck's remaining 199 tool names.** The research reached 19 of 218 and says so; the
  method that worked is described there for whoever extends it. Nothing about the six
  progymnasmata correspondences depends on the other 199.
- **The Arabic apparatus.** The second pass added Ibn Rashīq's *al-ʿUmda*, whose chapter list
  partly confirms four of the seven *aghrāḍ* the earlier entry could only half-source, and
  Qudāma's four-part scheme, which is criticism rather than invention. Both are
  search-snippet evidence from books nobody fetched, so nothing Arabic ships. It stays where
  ADR 0165 put it: with the Arabic-tools work, after a pass that can read the sources.

## What this cost the bundle, and what it bought back

The catalogue is about twelve kilobytes of writer-facing text, and adding it put both JS
budgets over (ADR 0129). The cause was placement rather than size: `craft.ts` held the
catalogue in the same module as the saved-lines memory and the beat sheet, both of which the
app shell reads at start, so the bundler had to put the whole module in the FIRST chunk. The
catalogue is the one part nobody sees until they open a drawer.

So it moved to `packages/core/src/ideaSets.ts`, with the deterministic pick both halves need
in `pick.ts`. `index.ts` re-exports it, so no importer changed. **The entry chunk went from
193.36 kB to 190.55 kB gzipped** — smaller than before this unit, while carrying nineteen
methods instead of five.

That fixed the entry chunk and not the other row. The total a writer loads went from
380.69 kB to 387.31 kB, over its 385 kB limit, which is the twelve kilobytes of content
arriving where it should. A first draft of this unit answered that by raising the limit to
390 kB. **That was wrong and is not what shipped.** `main` has about a kilobyte of headroom
on that row; one unit spending five of it because its own content grew is how a budget
stops meaning anything, and CLAUDE.md's own reading of ADR 0129 is that a budget moves for
a decision about the whole app, not to make room for the thing that overran it.

What shipped instead is the seam the studio already uses twice. Ideate is now a module of
its own — `apps/studio/src/pages/editor/IdeatePanel.tsx` — and `CraftTab.tsx` reaches it
through `React.lazy`, the same re-map to a default export that ADR 0130 gave the editor and
the Help window. The catalogue is fetched when a writer opens the Ideate tab and never
before. Two of the drawer's three sub-tabs are Method and Memory, and the drawer opens on
Method.

Two things had to be true for the split to be real, and both are now guarded rather than
remembered. Nothing always-loaded may name a value from the catalogue: `CraftTab` did, in
the check that validated the remembered set id against `IDEA_QUESTION_SETS`, which would
have pulled all nineteen sets straight back into the parent chunk. That check is now a
plain string test, and an id naming no set opens the picker — which is where a writer with
a stale id wants to be anyway. And `CraftCardBox`, which Ideate and Memory both use, moved
to its own module, because a component defined in the parent and passed down would have
pinned the parent's whole import graph into the child chunk.

The measured result, at the same build the numbers above come from:

| Row | Limit | Before | After |
| --- | --- | --- | --- |
| entry JS (gzip) | 195 kB | 193.36 kB | **190.55 kB** |
| all JS a writer loads (gzip) | 385 kB, unchanged | 387.31 kB (over) | **379.84 kB** |
| Ideate methods chunk (gzip, on demand) | 10 kB, new | — | **8.07 kB** |

The always-loaded total is now 0.85 kB BELOW where it stood before this unit began, while
the drawer carries nineteen ways in instead of five. The new row is excluded from that
total, and `apps/studio/src/app/scriptExportRoutes.test.ts` already refuses an exclusion
without a row of its own — "excluded" never means "unwatched" — so the chunk is measured in
its own right beside the Word encoder and the Arabic stem list.

## How this is verified

`packages/core/src/craft.test.ts`: every set declares one of the three families; the
families partition the catalogue and never overlap; a family comes back in catalogue order,
so the panel never sorts it; each set carries the step count and run order its own source
gives it (fourteen exercises, nine cells, nine alterations, six figures, six stages, four
analogies, four devices, and the ones whose order IS the method are ordered); every caption
is a real credit, and the twelve whose source has a date name the year. The IP-line test
reads every string in the catalogue and refuses seven branded titles.

`apps/studio/src/pages/editor/craftQuestions.test.tsx`: the picker shows the sets it was
handed and none of the others, which is the fact the three headings rest on and is invisible
unless something renders. It also holds the chunk seam, which no rendering test can see:
`CraftTab.tsx` reaches the panel only through `import('./IdeatePanel')` and never statically,
and it names no value from the catalogue. Both would fail here rather than in a build that
quietly measures an empty chunk.

`apps/studio/src/app/scriptExportRoutes.test.ts`, unchanged from ADR 0173: every row named
"on demand" is excluded from the always-loaded total, and every exclusion has a row. The new
chunk was caught by both halves the moment it was added.

A real browser was driven to the panel on both project types before this landed. That is
what caught the defect the first version shipped with: the group headings and the card's own
title all rendered in the uppercase style `type.css` reserves for a card's own title, so the
Craft sub-headings moved to `.w-sub`, which took ADR 0165's "Two of them together" with them.

Not verified by a test, and stated rather than implied: whether these are the right nineteen
is a look, not an assertion, and the look is the owner's.
