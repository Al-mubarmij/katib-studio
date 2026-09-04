# 0157 — A Format may declare only a Deliverable Set it can produce

- Status: accepted
- Date: 2026-09-03
- Unit: the road's row 5 (`roadmap.md`, "The road — one project type per Charter format"),
  built ahead of rows 0–4 because it touches none of their seams.
- Relates: ADR 0021 (the packet engine, its Format↔set gate and its preflight) ·
  ADR 0037 §3 (one job hands off under ONE recipe, so every Format the job may hold
  declares that job's set) · ADR 0081 (format-true deliverable sets — a text document
  gets no shoot paperwork) · ADR 0002 (formats and packs are DATA) · ADR 0046 (a guard
  that is a table, not a written rule).
- Numbering note: four unmerged branches held ADRs when this was written, and `0155` was
  claimed twice among them. Settled the same day and verified across every remote branch:
  `0155` the video-framing sweep, `0156` the format-true caption draft, `0157` this record,
  `0158` the Campaign. A number is only free once every open branch is checked, not once
  `main` is — `main` still ends at `0154`.

## Context

The engine already refuses a packet whose Format has not named the set being assembled:
`publishPreflight` emits `registry.definition-not-declared` (`packages/core/src/publish.ts:1841`),
and `productionPacketFoundation.test.ts` checks that every declared id resolves to a
registered set. Both check the declaration EXISTS. **Neither checks it is TRUE.**

ADR 0037 §3 rests its whole argument on that truth. It has a Short declare the video
job's set and defends the declaration in these words: a Short document "really does have
its own sections, its own packaging and its own deliverables, and it really does produce
these files, so the declaration is true rather than a fiction". The three text Formats
declare the same set on the same reasoning, and `formats.ts` says so at each of them.

So the invariant was argued and never guarded. Today all five first-party Formats point
at `publish.long-video` (`packages/packs/src/formats.ts`), which the roadmap names as the
place the video assumption will surface as the other project types are built. The day a
Format is pointed at a set it can write nothing for, nothing in the suite would say so —
the roadmap's own example: "Newsletter pointing at a shot list".

## The problem the guard had to solve

A file can be empty for two different reasons, and only one of them is a fact about the
Format:

- **The writer wrote nothing.** No shot rows, no terms, no marked short. `buildPublishRegistry`
  leaves the file out (ADR 0021), and that is correct and has nothing to do with the Format.
- **The Format itself withholds it.** ADR 0081's `isSpokenSurface` gate: a Newsletter,
  Thread or Article gets no teleprompter script, no spoken chapter clock and no shot
  list, because its writing is never read aloud.

A guard that only asked "did this file come out empty?" would therefore fail every Format
on the writer's blank fields, and a guard that ignored the second cause would either have
to call ADR 0081's three text Formats liars or say nothing at all.

## Decision

**"Can produce" is measured at the FORMAT level, by holding the document maximal.** The
guard reads one document carrying every kind of record a writer can make — sections, a
marked short, materials, a brief, comments, packaging, shot rows, screen notes, a quote
card, pronunciation terms and a teaser — twice: once under the Format, and once under a
twin of that same Format with `editorSurface: 'teleprompter'`. Every artifact the
declared set names then falls into exactly one of three states:

- **produced** — the Format writes it.
- **withheld by its own surface** — the twin writes it and the Format does not. This is
  ADR 0081's stated exception, and the only one. It is listed per Format in the guard's
  own `WITHHELD_BY_SURFACE` table, so it cannot change unseen.
- **producible by nothing** — neither writes it, with everything written. This is the gap
  row 5 names, and it fails.

Reading the same document twice is what separates the two causes: the writer's data
cancels out, and the difference is the Format's own contribution. It reuses ADR 0081's
discriminator rather than declaring a second field that answers the same question — the
same reasoning ADR 0081 itself gave for choosing `editorSurface` over a per-item allowlist.

**Two rules ride on that measurement**, in the guard
(`apps/studio/src/pages/editor/publish/formatDeliverableSets.test.ts`):

1. A Format must write **at least one** file of every set it declares. A Format that can
   produce none of a set has declared a fiction — the row's sentence, and its own example
   is tested directly: a synthetic shot-list-only set is refused for the Newsletter and
   accepted for the Video script.
2. **No file of a declared set may be producible by nothing**, and everything a Format
   withholds must match its row in the table exactly. A row listing a file the Format
   actually writes, or omitting one it withholds, fails.

The table records today's answer: the two spoken Formats withhold nothing; the Newsletter,
the Thread and the Article each withhold exactly the four files ADR 0081 named.

## Why it lives where it does

The guard is a TABLE in a test, like `vocabulary.test.ts`, `patterns.test.ts` and
`precedents.test.ts` (ADR 0046's lesson: in this repository written rules did not hold and
executable ones did).

It lives in `apps/studio` rather than in `packages/packs`, which has no test runner, and
because it needs both halves at once — the pack's Formats and sets, and core's
serializers — while `@katib/core` imports no pack. Within the app it sits beside
`PublishView.tsx`, next to the one place a real `PublishContext` is assembled, rather than
beside `productionPacketFoundation.test.ts` in `shared/`: it reads `exportLabelsFor`, and
`shared/` may not import from `pages/` (the FSD layering rule the lint enforces).

## What does NOT change

- **No Format, no set, no recipe and no serializer is touched.** The five Formats keep
  `deliverableSetIds: ['publish.long-video']`, which ADR 0037 §3 requires and this guard
  confirms is honest rather than a fiction: every one of them writes real files of that
  set today.
- **ADR 0081's gate stands exactly as it is.** The guard records its effect; it does not
  re-litigate it. If the gate were removed, the table would fail — which is the point.
- **Nothing runtime-facing changes.** `PUBLISH_BUILDER_REVISION` is untouched: no packet's
  bytes move.

## What this deliberately does not do

- It does not check that a set's files are USEFUL to a Format, only that they can be
  written. Whether a Newsletter should hand off under the video's recipe at all is rows
  0–4's question — the guard is what holds the line once those rows give the written
  Formats their own sets.
- It does not gate at runtime. Row 5 asks for a suite failure, and a pack author's
  mistake belongs in the build, not in a writer's Hand off.
- It adds no new pack field. A capability that needed one would be a different decision.

## Guard-table outcomes

- **Vocabulary (`vocabulary.test.ts`): no change.** No new writer-facing word.
- **Patterns / precedents: unaffected.** No control, no surface.
- **Feature Register: no `FR-U###` row moves.** This adds no capability; it guards one.
- **`studio:a11y`: green**, no rule disabled.
