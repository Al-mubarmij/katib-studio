/** The picture's row among a post's facts, and among a slide's, a story's or one post of a thread's (ADR 0258
 *  point 4): `pictures/PictureRow.tsx`, by where the post's own frame has pictures. */
import type { StudioDocument } from '@katib/core'
import { useStudio } from '@/features/session/StudioProvider'
import { PictureRow } from '../pictures/PictureRow'
import type { TypePage, TypeRowProps } from '../typeParts'
import { useMonth } from './month'
import type { Month } from './monthActs'
import { pictureOfFrame, placesIn } from './postPictures'

const nameOf = (doc: StudioDocument) => (pictureOfFrame(doc)?.cover ? 'Cover' : 'Picture')

/** The post's one, where it has one: open or not, on the page's step of Undo. */
export function PostPicture({ document, change, push }: { document: StudioDocument; change: Month['change']; push?: (page: TypePage) => void }) {
  const { id } = document
  const usePage = () => useMonth().posts.find((post) => post.id === id)?.doc
  return placesIn(document)[0] === '' ? <PictureRow document={document} on="" name={nameOf(document)} change={(edit) => change(id, edit)} push={push} usePage={usePage} /> : null
}

export function PartPicture({ document, on, push }: TypeRowProps & { on: string }) {
  const { changeDocument } = useStudio()
  const { id } = document
  const usePage = () => useStudio().activeDocument ?? undefined
  return <PictureRow key={on} document={document} on={on} name={nameOf(document)} change={(edit) => void changeDocument(id, edit)} push={push} usePage={usePage} />
}
