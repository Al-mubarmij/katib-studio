/**
 * THE PICTURES OF WHAT IS SENT (ADR 0258 point 4), made here before anything leaves. On a link each goes beside
 * the page under a name its own bytes give it, so one that has not changed is not sent again; in a file of the
 * folder it is in the page. Small where it is looked at; at its own size where somebody saves it to post.
 */
import type { MaterialFile, StudioDocument } from '@katib/core'
import { HANDOFF_PAGE_LIMITS } from '@katib/core/handoffPage'
import type { SheetPicture } from '@katib/core/sheetPictures'
import type { useStudio } from '@/features/session/StudioProvider'
import { addressOf, madeOf, type Made, type Shape } from '@/shared/pictureCopy'
import type { PagePicture } from '../publish/pagesClient'
import { inTurn, openFile, smallOf } from './small'

type Seam = ReturnType<typeof useStudio>['materialSeam']

/** One place of a page that has a picture: `like` is the file whose shape it takes. */
export interface Placed {
  document: StudioDocument
  on: string
  file: MaterialFile
  shape: Shape
  like?: MaterialFile
}
export type PictureOf = (document: Pick<StudioDocument, 'id'>, on: string) => SheetPicture | undefined

/** What a file in the folder is with its pictures in it, at the most. */
const FILE_BYTES = 18_000_000
/** Pictures at their own size, kept while the studio is open so that a second sending is quick. */
const KEPT_BYTES = 64_000_000
const kept = new Map<string, Made>()

function ownOf(seam: Seam, { document, file }: Placed, most: number): Promise<Made | null> {
  const key = `${file.key} ${most}`
  const has = kept.get(key)
  if (has) return Promise.resolve(has)
  return inTurn(async () => {
    const picture = await openFile(seam, document, file)
    const made = picture && (await madeOf(picture, { most, best: 0.92 }).finally(picture.close))
    if (!made) return null
    kept.set(key, made)
    let held = [...kept.values()].reduce((sum, { blob }) => sum + blob.size, 0)
    for (const [old, { blob }] of kept) {
      if (held <= KEPT_BYTES || old === key) break
      kept.delete(old)
      held -= blob.size
    }
    return made
  }).catch(() => null)
}

const nameOf = async (blob: Blob): Promise<string> => [...new Uint8Array(await crypto.subtle.digest('SHA-256', await blob.arrayBuffer()))].map((byte) => byte.toString(16).padStart(2, '0')).join('')

/** `missing` are the places whose file is not here, or cannot be read. */
export async function picturesToSend(seam: Seam, places: readonly Placed[], size: 'small' | 'own', into: 'link' | 'file'): Promise<{ of: PictureOf; pictures: PagePicture[]; missing: Placed[] }> {
  const files = new Set(places.map(({ file }) => file.key)).size
  // In a file they are written as text, a third longer.
  const most = Math.floor(Math.min(HANDOFF_PAGE_LIMITS.pictureBytes, (into === 'file' ? FILE_BYTES * 0.74 : HANDOFF_PAGE_LIMITS.picturesBytes) / Math.max(1, files)))
  const [here, blobs, missing] = [new Map<string, SheetPicture>(), new Map<string, Blob>(), [] as Placed[]]
  for (const place of places) {
    const made = size === 'small' ? await smallOf(seam, place.document, place) : await ownOf(seam, place, most)
    if (!made) {
      missing.push(place)
      continue
    }
    const { width, height, blob } = made
    const name = into === 'link' ? await nameOf(blob) : undefined
    if (name) blobs.set(name, blob)
    here.set(`${place.document.id} ${place.on}`, { width, height, ...(name ? { name } : { src: await addressOf(blob) }) })
  }
  return { of: ({ id }, on) => here.get(`${id} ${on}`), pictures: [...blobs].map(([name, blob]) => ({ name, blob })), missing }
}
