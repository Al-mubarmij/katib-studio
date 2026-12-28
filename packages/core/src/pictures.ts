/**
 * THE PICTURE A PAGE IS SEEN WITH (ADR 0258 point 4): a post's own or a film's cover (`StudioDocument.picture`),
 * and a slide's, a story's or one post of a thread's (`Section.picture`). Each names one of the page's own
 * materials, which keeps the file, so it goes wherever the page's materials go.
 *
 * WHERE THERE IS NONE, no material by that id or none that is a picture, the page reads as it does with no
 * picture at all: nothing is missing. The id stays, so a material brought back from Trash or by Undo is on
 * the page again.
 *
 * `on` is where: a part's id, or `''` for the page's own. Two people who change one picture leave the last
 * one there, as with a day or an hour. Fetched with a page that has one, never at the start (ADR 0129). Pure.
 */
import { pictureKeyOf, type MaterialItem, type SeenPicture, type StudioDocument, type Verdict } from './document'

export const isPicture = ({ file }: MaterialItem): boolean => file?.type.startsWith('image/') === true

/** Every picture a page's materials keep. */
export const picturesAmong = (doc: Pick<StudioDocument, 'materials'>): MaterialItem[] => (doc.materials ?? []).filter(isPicture)

/** The picture in one place, or null. */
export function pictureIn(doc: StudioDocument, on: string): MaterialItem | null {
  const id = on === '' ? doc.picture : doc.sections.find((section) => section.id === on)?.picture
  return (id !== undefined && picturesAmong(doc).find((material) => material.id === id)) || null
}

/** Puts a material of the page in one place, or takes what is there out with null. */
export function setPicture(doc: StudioDocument, on: string, materialId: string | null): StudioDocument {
  const put = <T extends { picture?: string }>(held: T): T => {
    if ((held.picture ?? null) === materialId) return held
    const { picture: _was, ...rest } = held
    return (materialId === null ? rest : { ...rest, picture: materialId }) as T
  }
  if (on === '') return put(doc)
  const sections = doc.sections.map((section) => (section.id === on ? put(section) : section))
  return sections.every((section, at) => section === doc.sections[at]) ? doc : { ...doc, sections }
}

/** Every picture there is on the page, by where it stands and by its file: what somebody who answers sees. */
export const picturesSeen = (doc: StudioDocument): SeenPicture[] =>
  ['', ...doc.sections.map(({ id }) => id)].flatMap((on) => {
    const key = pictureKeyOf(doc, on)
    return key === undefined ? [] : [{ on, key }]
  })

/** Whether an answer to the page whole was given to these pictures, each in its place. */
export function samePictures(doc: StudioDocument, { pictures = [] }: Pick<Verdict, 'pictures'>): boolean {
  const now = picturesSeen(doc)
  return now.length === pictures.length && now.every(({ on, key }) => pictures.some((was) => was.on === on && was.key === key))
}

/** The page with the pictures an answer was given to, out of the materials it still has. */
export const withPicturesSeen = (doc: StudioDocument, { pictures = [] }: Pick<Verdict, 'pictures'>): StudioDocument =>
  ['', ...doc.sections.map(({ id }) => id)].reduce((held, on) => {
    const key = pictures.find((was) => was.on === on)?.key
    return pictureKeyOf(held, on) === key ? held : setPicture(held, on, picturesAmong(held).find(({ file }) => file!.key === key)?.id ?? null)
  }, doc)
