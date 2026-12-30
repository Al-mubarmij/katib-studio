/** Catch up's lines as every surface shows them, and what is done with one: going to it, Remind and
 *  Compare (ADR 0259 point 7). */
import { TextSelection } from 'prosemirror-state'
import { useMemo } from 'react'
import type { PageChanged, Question, Waiting } from '@katib/core/catchUp'
import { factsOf } from '@katib/core/projectFacts'
import { useStudio } from '@/features/session/StudioProvider'
import { suggestionBoard } from '@/features/sharing/suggestionBoard'
import { useStudioStorage } from '@/shared/persistence/studioStorage'
import { useType } from '../typeParts'
import { dueLines, overIn, suggestionsOn, useCaught, type HeldUntil } from './caught'
import { useServerAnswer } from './catchUpServer'
import { byPerson, changedLine, heldLine, lineOf, momentWords, type Asked, type Line, type Told } from './catchUpWords'
import { useDays } from './useDays'

/** Words with a last day, and whether it is over. */
export interface Held {
  kind: 'until'
  held: readonly HeldUntil[]
  over: boolean
}
export type Entry = Line & { of: Waiting | PageChanged | Held; group: Group['id'] }
export interface Group {
  id: 'you' | 'others' | 'until' | 'changed'
  name: string
  /** The earliest day first. */
  lines: readonly Entry[]
  /** The same lines by whom they wait for, once somebody who can be reminded has several. */
  people?: readonly Asked<Entry>[]
}
/** The project's words for its days, and the day it is there. */
export function useTold(): Told {
  const { pages } = useCaught()
  const { days, today } = useDays()
  return useMemo(() => ({ pages, today, days }), [pages, today, days])
}

export function useGroups(): Group[] {
  const caught = useCaught()
  const told = useTold()
  const { liveMe } = useStudio()
  const me = caught.sharedId === null ? undefined : liveMe?.id
  return useMemo(() => {
    const { forYou, fromOthers, changed, since, members } = caught
    const asked = fromOthers.map((of): Entry => ({ ...lineOf(of, told, false), of, group: 'others' }))
    const waiting = (group: Group['id'], lines: readonly Waiting[]) =>
      lines.map((of): Entry => ({ ...lineOf(of, told, of.kind === 'question' && group === 'you' && of.comment.author?.id !== me), of, group }))
    const held = (group: Group['id'], lines: readonly (readonly HeldUntil[])[]) => lines.map((one): Entry => ({ ...heldLine(one, group === 'you', told), of: { kind: 'until', held: one, over: group === 'you' }, group }))
    const due = overIn(caught)
    const later = new Map<string, HeldUntil[]>()
    for (const one of caught.untils) if (!due.includes(one)) later.set(one.until.ends, [...(later.get(one.until.ends) ?? []), one])
    const groups: Group[] = [
      { id: 'you', name: 'For you', lines: [...held('you', dueLines(due)), ...waiting('you', forYou)] },
      { id: 'others', name: 'From others', lines: asked, people: byPerson(asked, members) },
      { id: 'until', name: 'Until a day', lines: held('until', [...later].sort(([a], [b]) => (a < b ? -1 : 1)).map(([, one]) => one)) },
      { id: 'changed', name: since === null ? '' : `Changed since ${momentWords(since).at}`, lines: changed.map((of) => ({ ...changedLine(of, told), of, group: 'changed' })) },
    ]
    return groups.filter(({ lines }) => lines.length > 0)
  }, [caught, told, me])
}

/** What Remind and Compare do, fetched at the first press of either. */
const pressed = () => import('./catchUpActs')

/** Frames enough for a page to be fetched and drawn. */
const FRAMES = 300

export function useLineActs() {
  const studio = useStudio()
  const acts = useType()?.acts
  const { live } = useStudioStorage()
  const { sharedId, members, pages } = useCaught()
  const [server] = useServerAnswer(sharedId)

  /** The caret into a suggestion and its card open, once its page is up. */
  const stand = (pageId: string, id: string, left = FRAMES) => {
    const page = live.manuscript(pageId)
    if (left === 0 || !page) return
    if (suggestionBoard()?.documentId !== pageId) return void requestAnimationFrame(() => stand(pageId, id, left - 1))
    // After the page's own arrival, which goes to the part.
    setTimeout(() => {
      const at = suggestionsOn(live, pageId).find((one) => one.id === id)
      const state = page.now()
      if (!at) return
      page.show(state.tr.setSelection(TextSelection.near(state.doc.resolve(at.from), 1)).scrollIntoView())
      acts?.pickComment(id)
    }, 100)
  }

  /** To the words themselves; a title is gone to by its page's first part. */
  const goToHeld = ({ page, until }: HeldUntil) => {
    const id = until.sectionId ?? page.sections[0]?.id
    if (id !== undefined) acts?.goToSection(page.id, id, until.path.at(-1) === 'body' && !until.gone ? until : undefined)
  }

  const go = ({ pageId, of }: Entry) => {
    if (!acts) return
    if ('kind' in of && of.kind === 'until') return goToHeld(of.held[0]!)
    if (factsOf(studio.activeProject).some(({ id }) => id === pageId)) return acts.showFact(pageId)
    if (!('kind' in of) || of.kind === 'moved') {
      const first = pages.get(pageId)?.sections[0]
      return first && acts.goToSection(pageId, first.id)
    }
    if (of.kind !== 'suggestion') return void studio.openComment(pageId, of.comment.id)
    acts.goToSection(pageId, of.suggestion.sectionId)
    stand(pageId, of.suggestion.id)
  }

  /** One email about one question, or, of several for one person, one with everything that person still owes.
   *  Null where nobody in the project can be reminded. */
  const reminding = (questions: readonly Question[]): { done: boolean; send: () => Promise<void> } | null => {
    const { id, name = '' } = questions[0]?.comment.for ?? {}
    if (sharedId === null || id === undefined || !members?.has(id)) return null
    const ids = questions.map(({ comment }) => comment.id)
    return {
      done: ids.every((one) => server?.answer?.reminded[`${one} ${id}`] !== undefined),
      send: async () => (await pressed()).sendReminder(studio, sharedId, { id, name }, ids),
    }
  }

  /** What the others wrote on a page since this person last opened it, in Version history. */
  const compare = async (change: PageChanged, since: number) => (await pressed()).showSince(studio, live, sharedId!, change, since)

  return { go, goToHeld, reminding, compare }
}
