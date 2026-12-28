/** Where a post has its picture (ADR 0258 point 4), by its frame's record (`FramePicture`): the post one of
 *  its own, or each slide, each story or each post of a thread. */
import { rowSlotOf, unitAt, type MaterialItem, type StudioDocument } from '@katib/core'
import { pictureIn } from '@katib/core/pictures'
import { formatFor, previewFrameFor, type FramePicture } from '@katib/packs'
import type { Placed } from '../pictures/toSend'

export const pictureOfFrame = ({ formatId }: Pick<StudioDocument, 'formatId'>): FramePicture | undefined => previewFrameFor(formatFor(formatId))?.post?.picture

/** The parts of a post that have a picture each, or null where the post has the one. */
const partsWithOne = (doc: StudioDocument, frame: FramePicture): readonly string[] | null => {
  const roles = frame.of?.filter((role) => formatFor(doc.formatId)?.structureTemplate.some((slot) => slot.role === role)) ?? []
  return roles.length > 0 ? roles : null
}

/** Each place of a post's that takes a picture, in the order they are seen: a part's id, or `''`. */
export function placesIn(doc: StudioDocument): string[] {
  const frame = pictureOfFrame(doc)
  if (!frame) return []
  const roles = partsWithOne(doc, frame)
  return roles ? doc.sections.filter(({ role }) => role !== undefined && roles.includes(role)).map(({ id }) => id) : ['']
}

/** The place a part of the page is about: its own, its row's, or the post's. Null where there is none. */
export function placeAt(doc: StudioDocument, sectionId: string | null | undefined): string | null {
  const places = placesIn(doc)
  if (places[0] === '' || places.length === 0) return places[0] ?? null
  const format = formatFor(doc.formatId)
  const section = doc.sections.find(({ id }) => id === sectionId)
  if (!section) return null
  const row = rowSlotOf(format, section)?.rows.across ? unitAt(doc.sections, format, section.id)?.unit : undefined
  return [section, ...(row ?? [])].find(({ id }) => places.includes(id))?.id ?? null
}

/** What is there in one of its places, and the one whose shape it takes: a carousel has the first's. */
export function shownIn(doc: StudioDocument, on: string): { picture: MaterialItem; like?: MaterialItem } | null {
  const picture = pictureIn(doc, on)
  if (!picture) return null
  const slides = previewFrameFor(formatFor(doc.formatId))?.post?.slides
  const first = slides !== undefined && doc.sections.find(({ id }) => id === on)?.role === slides ? placesIn(doc).map((place) => pictureIn(doc, place)).find(Boolean) : null
  return { picture, ...(first && { like: first }) }
}

/** Every picture there is on a post, in its place, in the order they are seen. */
export const placedOn = (document: StudioDocument): Placed[] =>
  placesIn(document).flatMap((on) => {
    const shown = shownIn(document, on)
    return shown ? [{ document, on, file: shown.picture.file!, shape: pictureOfFrame(document)!.shape, ...(shown.like && { like: shown.like.file! }) }] : []
  })
