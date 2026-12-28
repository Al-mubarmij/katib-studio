/**
 * A PICTURE WHERE A FEED HAS ONE (ADR 0258 point 4): the small copy of it, in the shape the feed crops to.
 * It draws nothing until it is here, and the words it covers show till then; after, they are there for
 * somebody who hears the page (`pictures.css`).
 *
 * Precedent: `reference/patterns/the-picture-in-a-post.md`.
 */
import { useEffect, useRef, useState } from 'react'
import type { MaterialItem, StudioDocument } from '@katib/core'
import type { Shape } from '@/shared/pictureCopy'
import { useSmall } from './small'
import './pictures.css'

export interface PictureOnProps {
  document: StudioDocument
  picture: MaterialItem
  shape: Shape
  like?: MaterialItem | null
  /** Empty where the words under it say it. */
  alt: string
}

export function PictureOn({ document, picture, shape, like, alt }: PictureOnProps) {
  const place = useRef<HTMLSpanElement>(null)
  const [near, setNear] = useState(typeof IntersectionObserver !== 'function')
  // A month has thirty of them: each is made when it is about to be seen.
  useEffect(() => {
    if (near || !place.current) return
    const watch = new IntersectionObserver((seen) => seen.some(({ isIntersecting }) => isIntersecting) && setNear(true), { rootMargin: '600px' })
    watch.observe(place.current)
    return () => watch.disconnect()
  }, [near])
  const small = useSmall(document, { file: picture.file!, shape, ...(like?.file && { like: like.file }) }, near)
  if (!small) return <span ref={place} className="picture-near" />
  return <img className="picture-on" src={small.url} width={small.width} height={small.height} alt={alt} draggable={false} />
}
