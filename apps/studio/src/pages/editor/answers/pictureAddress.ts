/** A material's picture as an address a sent page can carry: a copy small enough for the room there
 *  is, on white where the picture has none of its own. The file itself is not changed. */
import type { MaterialFile, StudioDocument } from '@katib/core'
import type { Studio } from './answering'

const LONGEST = 1600
const SHORTEST = 200

export async function pictureAddress(seam: Studio['materialSeam'], doc: StudioDocument, file: MaterialFile, room: number): Promise<string | null> {
  try {
    const { fileBytes } = await import('@/features/session/materialFileActs')
    const kept = await fileBytes(seam, doc, file)
    if (!kept) return null
    const picture = await createImageBitmap(new Blob([kept.bytes], { type: kept.type }))
    const canvas = document.createElement('canvas')
    const draw = canvas.getContext('2d')
    if (!draw) return null
    for (let longest = Math.min(LONGEST, Math.max(picture.width, picture.height)); longest >= SHORTEST || longest === Math.max(picture.width, picture.height); longest *= 0.75) {
      const by = longest / Math.max(picture.width, picture.height)
      canvas.width = Math.max(1, Math.round(picture.width * by))
      canvas.height = Math.max(1, Math.round(picture.height * by))
      draw.fillStyle = 'white'
      draw.fillRect(0, 0, canvas.width, canvas.height)
      draw.drawImage(picture, 0, 0, canvas.width, canvas.height)
      const address = canvas.toDataURL('image/jpeg', 0.82)
      if (address.length <= room) return address
    }
    return null
  } catch {
    return null
  }
}
