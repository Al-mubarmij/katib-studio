/**
 * WHAT CAME OUT NEW GOES INTO THE JOKE (ADR 0262 SU-3, drawing 09): on its end, as a take of one of its
 * lines, or as a joke of its own. The line stays on the gig and says where it went. One Undo takes back both.
 */
import { type Section, type StudioDocument } from '@katib/core'
import { addToPart, asNewPart, asTake, linesToTakeOf, type NewLine, type TakeOfWhat, type WhereTo } from '@katib/core/nights'
import type { PageChange } from '@katib/core/projectPlaces'
import { errorNotice, infoNotice } from '@/features/session/notice'
import type { useStudio } from '@/features/session/StudioProvider'

type Studio = ReturnType<typeof useStudio>

export const WENT = { part: 'Added to the joke', take: 'Filed as a take', new: 'Made a joke' } as const

export interface LineOfNight {
  studio: () => Studio
  night: StudioDocument
  row: Section
  line: NewLine
  /** The project's page of jokes, and the joke of this row where it is still on it. */
  page: StudioDocument
  joke: Section | null
}

const mintId = () => crypto.randomUUID()

async function put({ studio, night, row, line }: LineOfNight, to: keyof typeof WENT, changes: (where: WhereTo) => PageChange[]) {
  const acted = await studio().actOnPages(changes({ night, row, line, mintId }))
  if (acted.failed.length > 0 || acted.missed.size > 0) {
    acted.travel(true)
    return studio().showNotice(errorNotice('Sorry, that could not be changed.'))
  }
  studio().showNotice({ ...infoNotice(WENT[to]), action: { label: 'Undo', run: () => void acted.travel(true) } })
}

export const addLine = (of: LineOfNight & { joke: Section }) => put(of, 'part', (where) => addToPart(where, of.page, of.joke))
export const lineAsJoke = (of: LineOfNight) => put(of, 'new', (where) => asNewPart(where, of.page))
export const lineAsTake = (of: LineOfNight & { joke: Section }, what: TakeOfWhat) => put(of, 'take', (where) => asTake(where, of.page, of.joke, what, new Date().toISOString()))
export { linesToTakeOf }
