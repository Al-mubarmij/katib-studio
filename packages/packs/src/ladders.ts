/**
 * Katib packs — THE LADDERS A BLOCK OF WRITING CAN BE MARKED AGAINST (ADR 0216).
 *
 * A ladder is a settled, published set of rungs describing where a READER is standing
 * — not where the writing is, and never a judgement about it. One ships: the five
 * stages of awareness, published by Eugene Schwartz in 1966, which every source the
 * 2026-09-04 research pass checked agrees on in count, order and name
 * (`docs/studio/research/copy-scaffolds-and-reader-awareness.md`).
 *
 * WHY IT IS A RECORD HERE AND NOT A LIST INSIDE A SURFACE. The same five rungs are
 * asked on the Campaign's brief (`briefProfiles.ts`, ADR 0192 — where the question is
 * "where is the reader standing before they read a word") and marked on a section of a
 * sales page (`Format.sectionLadderId`, ADR 0216 — where the question is "which reader
 * is THIS block written for"). Two questions, one ladder; and one fact has one home
 * (ADR 0013), so the rungs live here and both readers resolve them through `ladderFor`.
 *
 * WHAT IS AND IS NOT IN THIS FILE. The rung ids, their plain labels and the one line
 * saying what each means — the closed set a writer picks from. What the copy must DO at
 * a rung is CRAFT and stays with the craft drawer's catalogue
 * (`@katib/core/copyScaffolds`, `READER_AWARENESS_MOVES`), which is prose, is credited
 * per line, and is deliberately kept out of the chunk a writer waits for before they
 * can type (ADR 0192's own bundle rule, guarded by `startupChunks.test.ts`). This file
 * is ids and short labels only, which is what a select and a lane card need.
 *
 * The ladder record carries no writer-facing name of its own on purpose: the chrome
 * words for the control and the lane are chrome, and this studio keeps chrome copy
 * beside the surface that renders it rather than in the pack (`TimelineLanes.tsx`'s own
 * stated rule). ADR 0216 records that as a stated limit — a second ladder would have to
 * answer the naming question then, and one ladder does not have to answer it now.
 *
 * PURE DATA: strings and one lookup. No clock, no DOM, no I/O.
 */

/**
 * One rung: the stored id, the plain name, and one line of what it means.
 *
 * Named `Rung` rather than `LadderRung` because `@katib/core/copyScaffolds` already
 * exports a `LadderRung`, and it is a DIFFERENT thing — what the published doctrine says
 * the copy must DO at a rung, with its source (ADR 0192). This one is the rung itself.
 */
export interface Rung {
  /** Stable id — what a section stores in `Section.stage`. Never renamed. */
  id: string
  /** The plain name of this rung, as the writer reads it. */
  label: string
  /** One line: what this rung means, in the writer's own terms. */
  help: string
}

/** A closed, published set of rungs a Format may let a section be marked against. */
export interface Ladder {
  /** Stable id — what a Format names in `sectionLadderId`. Never renamed. */
  id: string
  /** The rungs, in the source's own published order. Never reordered by the studio. */
  rungs: readonly Rung[]
}

/**
 * THE READER'S FIVE STAGES OF AWARENESS.
 *
 * Eugene Schwartz, 1966. The count, the order and the names are the most settled thing
 * in this trade — every source the 2026-09-04 research pass checked agrees on all three
 * (`research/copy-scaffolds-and-reader-awareness.md`). The ids are what a brief and a
 * section STORE, so they are never renamed; the labels below are the same words the
 * Campaign brief's own choice field already shows a writer, because a rung a writer
 * chose on the brief and a rung they mark a block with have to read as one ladder.
 */
export const READER_AWARENESS_LADDER: Ladder = {
  id: 'ladder.reader-awareness',
  rungs: [
    {
      id: 'unaware',
      label: 'Nothing at all',
      help: 'They do not know they have this problem.',
    },
    {
      id: 'problem-aware',
      label: 'That something is wrong',
      help: 'They feel it, but do not know anything exists that would fix it.',
    },
    {
      id: 'solution-aware',
      label: 'That fixes like this exist',
      help: 'They know the kind of thing that helps. They do not know yours.',
    },
    {
      id: 'product-aware',
      label: 'Yours, but not convinced',
      help: 'They know exactly what you are offering and have not decided.',
    },
    {
      id: 'most-aware',
      label: 'Everything, and they want it',
      help: 'All that is left is the terms and the ask.',
    },
  ],
}

const LADDERS: readonly Ladder[] = [READER_AWARENESS_LADDER]

/**
 * The ladder a Format declares, or `null` — the inert-dangling-id rule the Format
 * pack's other leaf ids follow: an id this build cannot resolve offers no control and
 * marks nothing, rather than throwing or inventing a set.
 */
export function ladderFor(id: string | undefined): Ladder | null {
  if (!id) return null
  return LADDERS.find((ladder) => ladder.id === id) ?? null
}

/** One rung of a ladder by id, or `null` — a stale id shows no label rather than a lie. */
export function ladderRungFor(
  ladder: Ladder | null,
  rungId: string | undefined,
): Rung | null {
  if (!ladder || !rungId) return null
  return ladder.rungs.find((rung) => rung.id === rungId) ?? null
}
