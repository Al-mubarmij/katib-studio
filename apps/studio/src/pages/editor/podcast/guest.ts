/**
 * THE SHOW'S GUESTS AND AN EPISODE'S (ADR 0238 P-2b): who there is to choose, who is on an episode,
 * a new guest, and a line of a guest's page put in as a topic. The Inspector's row, the menus' and
 * the pane are all these.
 *
 * Precedent: `reference/patterns/a-guests-sheet.md`.
 */
import type { StudioDocument } from '@katib/core'
import { addTopic, guestIdsOf, setGuest, type TopicPlace } from '@katib/core/guests'
import { formatFor } from '@katib/packs'
import { PODCAST_GUEST_FORMAT } from '@katib/packs/podcast'
import { errorNotice } from '@/features/session/notice'
import type { StudioValue } from '@/features/session/StudioProvider'
import type { TypeActs } from '../typeParts'
import { inShow, savedByPress } from './startEpisode'

export const isGuest = (formatId: string | null | undefined) => formatId === PODCAST_GUEST_FORMAT.id

const UNTITLED = 'Untitled guest'

export interface Guest {
  id: string
  name: string
}

/** The show's guests in the show's order, but those in the Trash. */
export function showGuests(work: Pick<StudioValue, 'activeProject' | 'activeDocument' | 'documents'>): Guest[] {
  const order = work.activeProject?.documentIds ?? []
  const open = work.activeDocument
  return inShow(work)
    .filter(({ formatId }) => isGuest(formatId))
    .sort((a, b) => (order.indexOf(a.id) >>> 0) - (order.indexOf(b.id) >>> 0))
    .map(({ id, title }) => ({ id, name: (id === open?.id ? open.title : title).trim() || UNTITLED }))
}

/** The guests on an episode, in the order they were chosen, but those in the Trash. */
export const guestsOn = (episode: Pick<StudioDocument, 'guestIds'>, guests: readonly Guest[]): Guest[] =>
  guestIdsOf(episode).flatMap((id) => guests.find((guest) => guest.id === id) ?? [])

/** The pane's id for a guest's page (`TypeActs.pane`), and the guest it is of. */
const PANE = 'guest:'
export const guestPane = (guestId: string) => `${PANE}${guestId}`
export const guestOfPane = (pane: string | null) => (pane?.startsWith(PANE) ? pane.slice(PANE.length) : null)

/** A new guest's page, with the name to type; `episode` is the one they are on. */
export async function newGuest(work: Pick<StudioValue, 'activeProject' | 'createDocument' | 'changeDocument' | 'readDocument' | 'dirty' | 'save' | 'showNotice'>, acts: TypeActs, episode?: string): Promise<void> {
  const { activeProject: project } = work
  if (!project) return
  // The page opened next is another, so what is unsaved on this one is saved by the press.
  if (episode && work.dirty && !(await savedByPress(work, episode))) return
  let made: string | undefined
  await work.createDocument(PODCAST_GUEST_FORMAT.id, project.id, UNTITLED, (doc) => {
    made = doc.id
    return doc
  })
  if (made === undefined) return
  const guest = made
  acts.nameDocument(guest)
  if (episode && !(await work.changeDocument(episode, (doc) => setGuest(doc, guest, true)))) work.showNotice(errorNotice('Sorry, that could not be changed.'))
}

/** A line of a guest's page as a topic of the open episode: one step of Undo. */
export function putInTopic(studio: Pick<StudioValue, 'applyDocumentOperation'>, acts: TypeActs, line: string, place: TopicPlace | null = null): void {
  const caret = acts.caret()?.sectionId
  let landed: { sectionId: string; end: number } | null = null
  studio.applyDocumentOperation((doc) => {
    const put = addTopic(doc, formatFor(doc.formatId), line, crypto.randomUUID(), place, caret)
    if (!put) return doc
    landed = { sectionId: put.sectionId, end: put.doc.sections.find(({ id }) => id === put.sectionId)!.title.length }
    return put.doc
  })
  if (landed) acts.landed((landed as { sectionId: string }).sectionId, { start: 0, end: (landed as { end: number }).end, title: true })
}
