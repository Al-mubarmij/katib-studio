/**
 * A PICTURE PUT IN ITS PLACE (ADR 0258 point 4), from a file or from Materials. A file is a material of the page
 * from then on, in the same step of Undo; one that is another page's comes onto this one, with the same file,
 * so it is kept and sent once.
 *
 * A file that this browser cannot read is not kept: nobody would see it, here or on a page that is sent.
 */
import { addMaterial, blankMaterial, type MaterialItem, type StudioDocument } from '@katib/core'
import { picturesAmong, setPicture } from '@katib/core/pictures'
import { errorNotice } from '@/features/session/notice'
import type { useStudio } from '@/features/session/StudioProvider'
import { chooseFile } from '@/shared/chooseFile'
import { openPicture } from '@/shared/pictureCopy'

type Studio = ReturnType<typeof useStudio>
/** One change to the page the picture is on, open or not: one step of Undo. */
export type Change = (edit: (doc: StudioDocument) => StudioDocument) => void

/** Also by their endings: a computer that knows no HEIC gives one no type. */
export const PICTURE_FILES = 'image/*,.heic,.heif'
const isHeic = ({ name, type }: File) => /^image\/hei[cf]/u.test(type) || /\.hei[cf]$/iu.test(name)
export const isPictureFile = (file: File): boolean => file.type.startsWith('image/') || isHeic(file)

const putIn = (doc: StudioDocument, on: string, material: MaterialItem): StudioDocument => {
  const own = picturesAmong(doc).find(({ id, file }) => id === material.id || file!.key === material.file!.key)
  const put = own ?? { ...material, id: crypto.randomUUID() }
  return setPicture(own ? doc : addMaterial(doc, put), on, put.id)
}

export const putMaterial = (change: Change, on: string, material: MaterialItem): void => change((doc) => putIn(doc, on, material))

export async function putFile({ materialSeam, showNotice }: Pick<Studio, 'materialSeam' | 'showNotice'>, page: StudioDocument, change: Change, on: string, file: File): Promise<boolean> {
  const picture = isPictureFile(file) ? await openPicture(file) : null
  if (!picture) {
    showNotice(errorNotice(isHeic(file) ? 'This browser cannot open a HEIC picture. Save it as a JPEG first.' : 'This file is not a picture this browser can open.'))
    return false
  }
  picture.close()
  const { keepFile } = await import('@/features/session/materialFileActs')
  // One with no type, which this browser could open all the same, is a picture for everybody.
  const kept = await keepFile(materialSeam, page, file.type ? file : new File([file], file.name, { type: 'image/heic' }))
  if (!kept) return false
  change((doc) => putIn(doc, on, { ...blankMaterial(), title: file.name, file: kept }))
  return true
}

/** From the computer's or the phone's own dialog, which a browser opens only inside the press. */
export async function chooseAndPut(studio: Pick<Studio, 'materialSeam' | 'showNotice'>, page: StudioDocument, change: Change, on: string): Promise<boolean> {
  const file = await chooseFile(PICTURE_FILES)
  return file !== null && putFile(studio, page, change, on, file)
}
