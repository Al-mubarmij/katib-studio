/** A material's picture as an address a sent page can carry: a copy small enough for the room there
 *  is (`shared/pictureCopy.ts`). The file itself is not changed. */
import type { MaterialFile, StudioDocument } from '@katib/core'
import { addressOf, madeOf, openPicture } from '@/shared/pictureCopy'
import type { Studio } from './answering'

const LONGEST = 1600

export async function pictureAddress(seam: Studio['materialSeam'], doc: StudioDocument, file: MaterialFile, room: number): Promise<string | null> {
  try {
    const { fileBytes } = await import('@/features/session/materialFileActs')
    const kept = await fileBytes(seam, doc, file)
    const picture = kept && (await openPicture(new Blob([kept.bytes], { type: kept.type })))
    if (!picture) return null
    // An address is four characters to three bytes, after its name.
    const made = await madeOf(picture, { longest: LONGEST, most: Math.floor((room - 32) * 0.75) }).finally(picture.close)
    return made && (await addressOf(made.blob))
  } catch {
    return null
  }
}
