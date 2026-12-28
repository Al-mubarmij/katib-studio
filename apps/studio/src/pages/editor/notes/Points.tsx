/** A page's lines, one at a time (ADR 0262 point 8, job 13). A note's first line is its name; the page is at
 *  the line it was closed on, and so are the points when they are opened again. */
import { useMemo } from 'react'
import { NOTE_FORMAT_ID, type StudioDocument } from '@katib/core'
import { asSaid } from '@katib/core/tableRows'
import { useStudio } from '@/features/session/StudioProvider'
import type { TypeActs } from '../typeParts'
import { LineByLine } from '../typeViews/LineByLine'
import { POINTS } from './noteWords'

interface Point {
  sectionId: string
  text: string
  /** Where it ends in its part's words. */
  end: number
}
function pointsOf({ sections }: Pick<StudioDocument, 'sections'>): Point[] {
  return sections.flatMap(({ id, body }) => {
    let from = 0
    return body.split('\n').flatMap((line) => {
      const end = from + line.trimEnd().length
      from += line.length + 1
      return line.trim() ? [{ sectionId: id, text: line.trim(), end }] : []
    })
  })
}

/** Where the last one was closed, until another is opened; the last line is the end of it. */
let left: { id: string; at: number } | null = null

export default function Points({ acts }: { acts: TypeActs }) {
  const { activeDocument: page, activeFormat } = useStudio()
  const points = useMemo(() => (page ? pointsOf(asSaid(page, activeFormat)) : []), [page, activeFormat])
  if (!page || points.length === 0) return null
  const named = page.formatId === NOTE_FORMAT_ID && points.length > 1
  const lines = named ? points.slice(1) : points
  const close = (at: number) => {
    left = at === lines.length - 1 ? null : { id: page.id, at }
    acts.showOver(null)
    const point = at < 0 ? points[0]! : lines[at]!
    acts.landed(point.sectionId, { start: point.end, end: point.end })
  }
  return <LineByLine label={POINTS} {...(named && { name: points[0]!.text })} lines={lines.map(({ text }) => text)} from={left?.id === page.id ? left.at : -1} onLeave={close} />
}
