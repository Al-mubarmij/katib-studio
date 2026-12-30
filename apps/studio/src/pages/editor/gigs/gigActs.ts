/**
 * MAKING A GIG (ADR 0262 SU-3): from the menus, from a set, and when On stage is done. It is a page of its
 * own, open as soon as it is made, with the jokes of the set as they are at that moment.
 */
import { apart } from '@/shared/words'
import type { StudioDocument } from '@katib/core'
import { dayOfNight, toldAs } from '@katib/core/nights'
import { dayOf, todayIn } from '@katib/core/posts'
import { GIG_FORMAT, SET_FORMAT } from '@katib/packs/standUp'
import type { useStudio } from '@/features/session/StudioProvider'
import { dayShort, when } from '@/shared/when'
import { jokesPage } from '../jokes/jokesPage'
import { jokeName } from '../jokes/jokeName'
import type { TypeActs } from '../typeParts'

type Studio = ReturnType<typeof useStudio>

export const GIG_VIEW = 'type.gig'
export const isGig = (formatId: string) => formatId === GIG_FORMAT.id
export const isSet = (formatId: string) => formatId === SET_FORMAT.id
const mintId = () => crypto.randomUUID()

/** "The Cellar Door, 17 Dec"; `long`, "17 December". */
export function gigName(gig: Pick<StudioDocument, 'title' | 'day'>, long = false): string {
  const day = dayOf(gig)
  return apart([gig.title.trim() || 'Untitled gig', day && (long ? when(`${day}T00:00:00`, { day: 'numeric', month: 'long' }) : dayShort(day))])
}

/** A gig in the project, open. With a set it is that set's next one: its place, its day and its jokes. */
export async function newGig(studio: Studio, acts: Pick<TypeActs, 'goToView'>, set?: StudioDocument, began?: number): Promise<string | null> {
  const { activeProject: project, activeDocument: open, createDocument, readDocument, changeDocument } = studio
  if (!project) return null
  const page = set && jokesPage(studio)
  const jokes = page && (open?.id === page.id ? open : await readDocument(page.id))
  let made: string | null = null
  await createDocument(GIG_FORMAT.id, project.id, undefined, (doc) => {
    made = doc.id
    const given = set ? dayOf(set) : null
    const night = { ...doc, title: set?.place?.trim() ?? '', day: began === undefined ? (given ?? todayIn(undefined, new Date())) : dayOfNight(new Date(began), given) }
    return set ? toldAs(night, set, new Map(jokes?.sections.map((joke) => [joke.id, joke])), jokeName, mintId) : night
  })
  if (made === null) return null
  acts.goToView(made, GIG_VIEW)
  // Its next gig has been: the set is told somewhere else after this.
  if (set && (set.place !== undefined || set.day !== undefined)) await changeDocument(set.id, ({ place: _place, day: _day, ...rest }) => rest)
  return made
}
