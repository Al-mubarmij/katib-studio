/**
 * THE RUN OF SHOW AS ITS SURFACES READ IT (ADR 0238 P-3b): each part with the words it is shown
 * by, the line over them, and what a row does, for the desk's table (`RunOfShow.tsx`) and the
 * phone's sheet (`PhoneRunOfShow.tsx`).
 *
 * Precedent: `reference/patterns/a-run-of-show.md`.
 */
import { useMemo } from 'react'
import { formatLength, partsWithNoLength, type StudioDocument } from '@katib/core'
import { hasRunOfShow, setCutPlace } from '@katib/core/cutOrder'
import { runOfShow, type RunOfShow, type RunRow } from '@katib/core/runOfShow'
import { useStudio } from '@/features/session/StudioProvider'
import type { useWrites } from '@/shared/projectLimit'
import { roleInLists } from '../InspectorTab'
import type { MenuBarItem } from '../MenuBar'
import { useType } from '../typeParts'

export interface RunPart extends RunRow {
  id: string
  title: string
  /** The job of a part that is paid for, where its title does not say it. */
  job: string | null
}

/** Of a tease nobody pays off, and of one whose payoff was cut. */
export const UNPAID = { none: 'No payoff', cut: 'Payoff cut' } as const

export function useRun(tempo: number) {
  const { activeDocument: episode, activeFormat: format, projectLanguage, promisesKeptElsewhere, reorderSections: movePart, removeSection, changeDocument } = useStudio()
  const acts = useType()?.acts
  const language = projectLanguage.language
  return useMemo(() => {
    if (!episode || !hasRunOfShow(format)) return null
    const run = runOfShow(episode, format, tempo, new Set(promisesKeptElsewhere.map(({ promiseId }) => promiseId)))
    const named = (row: RunRow): RunPart => {
      const { id, role } = row.section
      const title = row.section.title.trim()
      const slot = format.structureTemplate.find((each) => each.role === role)
      const said = slot && [slot.label, ...Object.values(slot.labels ?? {})].some((word) => word.toLowerCase() === title.toLowerCase())
      return { ...row, id, title: title || 'Untitled section', job: row.fixed && role && !said ? roleInLists(role, format, language) : null }
    }
    const parts = run.rows.map(named)
    const partOf = (id: string) => parts.find((part) => part.id === id)
    const goes = run.cutFirst.map(({ row, thenEnds }) => ({ ...partOf(row.section.id)!, thenEnds }))
    return {
      episode,
      format,
      parts,
      goes,
      partOf,
      /** Some start is an hour in or more, and longer to write. */
      hours: parts.some(({ start }) => start >= 3600),
      /** With a target there is a time each has to start by. */
      timed: run.target !== null,
      facts: factsOf(run, partsWithNoLength(episode, format)),
      move: movePart,
      cut: removeSection,
      open: (id: string) => acts?.goToSection(episode.id, id),
      /** A part that goes first, put where another stands among them. */
      moveGoing: (id: string, toId: string) => {
        const place = goes.findIndex((part) => part.id === toId)
        if (place !== -1) void changeDocument(episode.id, (doc: StudioDocument) => setCutPlace(doc, id, place, format))
      },
    }
  }, [episode, format, tempo, promisesKeptElsewhere, movePart, removeSection, changeDocument, acts, language])
}
export type Run = NonNullable<ReturnType<typeof useRun>>

/** The line over the parts: the end, the target, and by how much it is over or under. */
function factsOf({ end, target }: RunOfShow, open: number): { end: string; rest: { words: string; over?: true }[] } {
  const by = target === null ? 0 : end - target
  return {
    end: `Planned end ${formatLength(end)}`,
    rest: [
      ...(target === null
        ? []
        : [
            { words: `Target ${formatLength(target)}` },
            by > 0 ? { words: `Over by ${formatLength(by)}`, over: true as const } : { words: by < 0 ? `Under by ${formatLength(-by)}` : 'On time' },
          ]),
      ...(open > 0 ? [{ words: `${open} with no length` }] : []),
    ],
  }
}

/** A row's menu, on the desk by the right button and on a phone by a held press. */
export function runMenu(run: Run, part: RunPart, list: readonly RunPart[], move: (id: string, toId: string) => void, edits: ReturnType<typeof useWrites>, cut: (part: RunPart) => void): MenuBarItem[] {
  const at = list.findIndex(({ id }) => id === part.id)
  const to = (id: string, label: string, other: RunPart | undefined) => edits.row({ kind: 'action', id, label, ...(other ? {} : { disabled: true }), run: () => other && move(part.id, other.id) })
  return [
    { kind: 'action', id: 'open', label: 'Open', run: () => run.open(part.id) },
    { kind: 'separator', id: 'move-break' },
    to('up', 'Move up', list[at - 1]),
    to('down', 'Move down', list[at + 1]),
    ...(part.fixed ? [] : [{ kind: 'separator' as const, id: 'cut-break' }, edits.row({ kind: 'action', id: 'cut', label: 'Cut', run: () => cut(part) })]),
  ]
}
