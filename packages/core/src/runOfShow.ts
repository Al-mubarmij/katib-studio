/**
 * THE RUN OF SHOW (ADR 0238 P-3b; `patterns/a-run-of-show.md`): every part of an episode in the
 * page's order with when it starts and how long it is, the end against the target, and what goes
 * first when it is too long. Nothing of it is kept but the writer's order of what goes first
 * (`cutOrder.ts`); the starts are worked out from the lengths each time, by the one clock the
 * status bar reads (`sectionPlayableRuntimeMinutes`), so the two cannot disagree.
 *
 * Fetched when it is opened, never at the start.
 */
import { cutFirst, isFixed } from './cutOrder'
import { heldBeatSecondsIn, sectionPlayableRuntimeMinutes, type Section, type StudioDocument } from './document'
import { runtimeTargetOf } from './targets'
import { formatLength, partLength, type PartLength } from './plannedLength'
import type { Format } from './types'

/** The line over the parts: the end, the target, by how much it is over or under, and how many
 *  parts nothing gives a length. */
export interface RunFactWords {
  end: (time: string) => string
  target: (time: string) => string
  over: (time: string) => string
  under: (time: string) => string
  onTime: string
  open: (count: number) => string
}
export const RUN_FACTS: RunFactWords = {
  end: (time) => `Planned end ${time}`,
  target: (time) => `Target ${time}`,
  over: (time) => `Over by ${time}`,
  under: (time) => `Under by ${time}`,
  onTime: 'On time',
  open: (count) => `${count} with no length`,
}
export function runFacts({ end, target }: Pick<RunOfShow, 'end' | 'target'>, open: number, say: RunFactWords = RUN_FACTS): { end: string; rest: { words: string; over?: true }[] } {
  const by = target === null ? 0 : end - target
  return {
    end: say.end(formatLength(end)),
    rest: [
      ...(target === null
        ? []
        : [
            { words: say.target(formatLength(target)) },
            by > 0 ? { words: say.over(formatLength(by)), over: true as const } : { words: by < 0 ? say.under(formatLength(-by)) : say.onTime },
          ]),
      ...(open > 0 ? [{ words: say.open(open) }] : []),
    ],
  }
}

/** What a part's marks say of a promise made in it or kept in it (`StoryPromise`). */
export interface Tease {
  setup: boolean
  payoff: boolean
  /** Of the setups made here: one nobody has paid off, or one whose payoff is no longer in the
   *  episode. */
  unpaid?: 'none' | 'cut'
}

export interface RunRow {
  section: Section
  /** Whole seconds from the start of the episode. */
  start: number
  length: PartLength
  /** When it has to start for the episode to end on its target; null with no target, and where
   *  that is before the episode begins. */
  mustStartBy: number | null
  fixed: boolean
  /** Its place in what goes first, from 1, or null. */
  cut: number | null
  tease: Tease
  /** Where the episode ends without this part. */
  endsWithout: number
}

export interface RunOfShow {
  rows: RunRow[]
  end: number
  /** The target in seconds, or null. */
  target: number | null
  /** What goes first, each with where the episode ends once it and those before it are gone. */
  cutFirst: { row: RunRow; thenEnds: number }[]
}

/** The run of show, at a pace. `paidElsewhere` are promises of this episode that another document
 *  of the show pays off. */
export function runOfShow(doc: StudioDocument, format: Format, wpm: number, paidElsewhere: ReadonlySet<string> = new Set()): RunOfShow {
  const order = cutFirst(doc, format)
  const inPage = new Set(doc.sections.map(({ id }) => id))
  const lengths = doc.sections.map((section) => sectionPlayableRuntimeMinutes(doc, section, wpm, format) * 60)
  const total = lengths.reduce((sum, seconds) => sum + seconds, 0)
  const minutes = runtimeTargetOf(doc)?.minutes
  const target = minutes === undefined ? null : Math.round(minutes * 60)
  const end = Math.round(total)
  let clock = 0
  const rows = doc.sections.flatMap((section, at): RunRow[] => {
    const start = Math.round(clock)
    clock += lengths[at]!
    const length = partLength(section, format, wpm, heldBeatSecondsIn(doc, section.id, format))
    if (!length) return []
    const setups = (doc.promises ?? []).filter(({ setupSectionId }) => setupSectionId === section.id)
    const open = setups.filter(({ id, payoffSectionId }) => (payoffSectionId === undefined || !inPage.has(payoffSectionId)) && !paidElsewhere.has(id))
    const place = order.indexOf(section)
    const must = target === null ? -1 : start + target - end
    return [{
      section,
      start,
      length,
      mustStartBy: must < 0 ? null : must,
      fixed: isFixed(section, format),
      cut: place === -1 ? null : place + 1,
      endsWithout: Math.round(total - lengths[at]!),
      tease: {
        setup: setups.length > 0,
        payoff: (doc.promises ?? []).some(({ payoffSectionId }) => payoffSectionId === section.id) || (doc.keptPromises ?? []).some(({ payoffSectionId }) => payoffSectionId === section.id),
        ...(open.length === 0 ? {} : { unpaid: open.some(({ payoffSectionId }) => payoffSectionId === undefined) ? 'none' : 'cut' }),
      },
    }]
  })
  let left = total
  return {
    rows,
    end,
    target,
    cutFirst: order.flatMap((section) => {
      const row = rows.find((each) => each.section === section)
      if (!row) return []
      left -= lengths[doc.sections.indexOf(section)]!
      return [{ row, thenEnds: Math.round(left) }]
    }),
  }
}
