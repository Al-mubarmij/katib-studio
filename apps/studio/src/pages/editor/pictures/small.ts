/**
 * THE SMALL PICTURE A FEED DRAWS AND A PAGE IS SENT WITH (ADR 0258 point 4): one for each file and shape, made
 * the first time it is on the screen and kept while the studio is open. One is made at a time, since a phone's
 * photo opened is 48 MB.
 *
 * A file this device does not have is asked of the project's server (`fileBytes`). Until it is here, and where
 * it cannot be read, there is none, and whoever draws it says the words instead.
 */
import { useEffect, useState } from 'react'
import type { MaterialFile, StudioDocument } from '@katib/core'
import { useStudio } from '@/features/session/StudioProvider'
import { madeOf, openPicture, shapeWithin, type Made, type Shape } from '@/shared/pictureCopy'

type Seam = ReturnType<typeof useStudio>['materialSeam']

/** A phone draws 360 points at two or three pixels each. */
const WIDEST = 800
const LONGEST = 1080
export const SMALL_BYTES = 100_000
/** What is kept at once: a month of posts and their slides, about 6 MB. */
const KEPT = 80

export interface Small extends Made {
  url: string
}
/** `like` is the file whose shape it takes: a carousel's first. */
export interface Asked {
  file: MaterialFile
  shape: Shape
  like?: MaterialFile
}

const keyOf = ({ file, shape, like }: Asked) => [file.key, ...shape, like?.key].join(' ')
const kept = new Map<string, Small>()
const making = new Map<string, Promise<Small | null>>()
/** A shape is told by the file alone. */
const ratios = new Map<string, number>()
let last: Promise<unknown> = Promise.resolve()

/** One after another. */
export function inTurn<T>(run: () => Promise<T>): Promise<T> {
  const next = last.then(run, run)
  last = next.catch(() => {})
  return next
}

/** A kept file opened, or null where it is not here or cannot be read. */
export async function openFile(seam: Seam, doc: StudioDocument, file: MaterialFile) {
  const { fileBytes } = await import('@/features/session/materialFileActs')
  const bytes = await fileBytes(seam, doc, file)
  const picture = bytes && (await openPicture(new Blob([bytes.bytes], { type: bytes.type || file.type })))
  if (picture) ratios.set(file.key, picture.width / picture.height)
  return picture
}

async function make(seam: Seam, doc: StudioDocument, asked: Asked): Promise<Small | null> {
  const { file, shape, like } = asked
  if (like && !ratios.has(like.key)) (await openFile(seam, doc, like))?.close()
  const picture = await openFile(seam, doc, file)
  if (!picture) return null
  const made = await madeOf(picture, { shape: shapeWithin((like && ratios.get(like.key)) ?? picture.width / picture.height, shape), widest: WIDEST, longest: LONGEST, most: SMALL_BYTES }).finally(picture.close)
  return made && { ...made, url: URL.createObjectURL(made.blob) }
}

export function smallOf(seam: Seam, doc: StudioDocument, asked: Asked): Promise<Small | null> {
  const key = keyOf(asked)
  const has = kept.get(key)
  if (has) return Promise.resolve(has)
  const under = making.get(key)
  if (under) return under
  const run = inTurn(() => make(seam, doc, asked))
    .catch(() => null)
    .then((small) => {
      making.delete(key)
      if (small) {
        kept.set(key, small)
        for (const [old, { url }] of kept) {
          if (kept.size <= KEPT) break
          kept.delete(old)
          URL.revokeObjectURL(url)
        }
      }
      return small
    })
  making.set(key, run)
  return run
}

/** It, while `wanted`, or null until it is here. One that could not be had is asked for again when the
 *  connection is back. */
export function useSmall(doc: StudioDocument, asked: Asked, wanted: boolean): Small | null {
  const { materialSeam } = useStudio()
  const key = keyOf(asked)
  const [held, setHeld] = useState<{ key: string; small: Small | null }>(() => ({ key, small: kept.get(key) ?? null }))
  if (held.key !== key) setHeld({ key, small: kept.get(key) ?? null })
  const small = held.key === key ? held.small : null
  useEffect(() => {
    if (!wanted || small) return
    let live = true
    const ask = () => void smallOf(materialSeam, doc, asked).then((made) => live && made && setHeld({ key, small: made }))
    ask()
    addEventListener('online', ask)
    return () => {
      live = false
      removeEventListener('online', ask)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the picture is its file and its shape
  }, [key, wanted, small === null, materialSeam])
  return small
}
