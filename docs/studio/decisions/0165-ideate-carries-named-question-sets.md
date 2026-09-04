# ADR 0165 — Ideate carries named, credited question sets, not a bigger deck of cards

- **Status:** Accepted
- **Date:** 2026-09-04
- **Extends:** ADR 0004 (the IP line: plain names, credit in a caption) and the Phase 3
  craft drawer. Supersedes nothing — the three drawn primitives stand exactly as they are.
- **Authority:** owner, 2026-09-03: "in craft ideate i'm sure this was only a sample of the
  full capability of it but where did it go"; then, when the first answer checked only
  whether Ideate still existed, "i didn't say it's not there, it's not there as intended,
  why are you humbling things, this was meant to have all the creative and thinking tools,
  do you think that's all! stop being dull and cheap."
- **Number:** this ADR was first pushed as **0163** and renumbered to 0165 on 2026-09-04.
  The Arabic writing tools unit (PR #16) pushed its own 0163 sixteen minutes earlier, and
  the convention here is that the LATER claimant moves. A scan over every remote ref at
  the renumber found 0155–0163 and 0166–0172 claimed, leaving 0164 (taken by this
  thread's hand-off `lang` unit in the next commit) and 0171 free. The gap at 0171 is
  real and unexplained by this record; a later unit may take it.

## What Ideate was, and why the obvious answer was the wrong one

Ideate shipped three primitives over one engine (`packages/core/src/craft.ts` §5): DRAW a
card, hold a LENS over the words already written, COMBINE two cards from two decks. The
cards are curated, written for this tool, drawn deterministically, and anonymous.

The obvious response to "this was only a sample" is more cards. That is the answer this
ADR rejects. A prompt deck has a ceiling that more cards do not raise: every card is a
one-off, none of them is named, none is credited, and a writer who reads all eighteen has
learned nothing they can use again away from the panel.

## What the research actually found

`docs/studio/research/ideation-and-thinking-tools.md` (2026-09-03, a discovery pass over
the whole landscape — eighteen areas, method constrained and conclusions not) carries two
findings that decide this:

- **§R, a real negative result:** no mainstream writing editor ships a non-AI prompt deck
  at all. There is no software surface to transcribe here, which is why this unit's form
  is not taken from another product and the file head says so.
- **§E, the gap:** rhetoric's first canon, *inventio*, is precisely what this panel is
  about, and it ships mechanisms that are procedures rather than vibes — the topics, and
  stasis theory's four ordered questions. The pass found **no tool anywhere shipping
  either as a control**. Both are public domain, fully documented, and named plainly by
  their own traditions, so there is no brand to strip. §E also verified Burke's five terms
  and, more importantly, their **ratios**: the generative move is pairing two of the five
  and asking how each bears on the other — ten pairings — which is a combinator whose two
  decks are the SAME deck, a shape `drawCombination` does not have and cannot be given
  (it draws one card from each of two independent lists).

So the fourth move is not a draw at all. It is a named, credited set of questions run over
the SUBJECT, where the lens primitive is a question held over the WORDS already written.

## The decision

`craft.ts` §5b ships `IDEA_QUESTION_SETS` in the exact shape `CRAFT_TEMPLATES` already has
— `{ id, name, summary, attribution }` plus its ordered `steps` — because that shape is
what ADR 0004's IP line is made of and reusing it means the credit cannot drift into the
name. Five sets: the four classical topics; stasis theory; the five terms with their
pairings; the reporter's six; the pre-mortem. Each carries `run`, which is not decoration:
stasis is useless shuffled (you stop at the first question your readers would answer
differently) and the pre-mortem's first step has to be first, so those two render as a
numbered list and the menus do not.

`stepPairs` and `drawPair` are the same-deck combinator, deterministic like everything
else in this file, and the panel shows the pairing block only for the set whose move is
the pairing.

## Two words this cost, both to ADR 0039

- Nothing a writer reads calls these **methods**. The drawer's first tab is already
  Method, and there the word means a structure template.
- The five terms are **not** the published ones. The tradition's first term is "Act", and
  the act-structure ruler two sections up already says "Act 2" out loud, meaning a
  division of the piece. Two meanings of one word on one screen is the exact failure the
  vocabulary guard exists for, so the terms are said plainly instead — the deed, the
  setting, the person, the means, the reason — which is the same licence the 15-beat
  sheet's own beat names already take, and `craft.test.ts` holds them to it.

## What this deliberately does NOT do, so it is not mistaken for done

Three areas the same research names, each its own unit and none of them started here.
They are recorded HERE and not as an OPEN-QUESTIONS §B row, and that is not an
oversight: `docs/studio/OPEN-QUESTIONS.md` is 55,641 bytes against a 56,000-byte budget
(`records.test.ts`, ADR 0109), so a row of any length fails the gate, and the answer to
that guard is archiving rather than thinning — which is another unit's file and another
unit's call. PR #15 (ADR 0168) is splitting the file into `open-questions/A-…` and
`B-…`; **the §B row is owed to `B-left-open-on-purpose.md` in the first commit after that
split lands**, and its content is the three items below verbatim.

- **The writer's own axes.** §D found that the useful half of the morphological box is the
  writer naming their own parameters, and that the pruning step (cross-consistency
  assessment, which removes 90–99% of the space) is part of the method rather than an
  optimisation. That needs persisted, writer-authored document state, which is a document
  schema change and an archive migration — a separate unit, not a card.
- **Timed generation with a count target, then a separate screening pass.** §D's
  transferable half of 6-3-5, minus the group.
- **The Arabic apparatus.** §F is the pass's strongest finding — *balāgha* has no invention
  branch at all, but the *maʿānī* anthology tradition is a subject-indexed motif corpus a
  writer consults before writing, structurally the same object as the topics and as a
  copywriter's swipe file. Nothing of it ships here, deliberately: §F records the *aghrāḍ*
  list as **partly confirmed only** and says in its own words that a proper source is
  needed before any of it becomes data. Inventing the rest would be exactly the failure
  CLAUDE.md's grounding rule exists to stop. It needs one more research pass first, and it
  belongs with the Arabic-tools work rather than bolted on here.

## How this is verified

`packages/core/src/craft.test.ts` covers the catalogue: every set plainly named and
credited, the credit never in the name, unique step ids, the five terms held to their
plain words and to carrying neither "act" nor "beat", the run orders, and the pairing —
ten unordered pairs for five terms, none self-paired, none repeated in the other order,
stable per seed, every pairing reachable, and empty inputs answered with null rather than
a throw. The panel's own two invisible facts are covered in
`apps/studio/src/pages/editor/craftQuestions.test.tsx`: the ordered sets render as `<ol>`
and the menus as `<ul>`, and the pairing block appears for exactly one set. The IP-line
test in `craft.test.ts` now reads every new string as well.
