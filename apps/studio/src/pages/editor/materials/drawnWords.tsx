/**
 * HOW A MATERIAL'S WORDS ARE DRAWN, in the page of a text (`MaterialReader.tsx`), a cell of a table
 * (`TablePage.tsx`, `PhoneTable.tsx`) and a line of a recording's (`SpokenWords.tsx`) alike: the words
 * linked to the writing underlined, the words the way back came to marked, and a selection cut where an
 * anchor can hold it.
 */
import { useEffect, type ReactNode, type RefObject } from 'react'
import { firstStrongDirection, graphemeBoundaries, hasGraphemeBoundary, type MaterialPassageLink } from '@katib/core'
import { autoDir } from '@katib/ui'
import type { PageSelection } from './MaterialReader'

/** A selection the anchors can hold: words, cut at grapheme boundaries at both ends. */
export function graphemeSafe(body: string, selection: PageSelection | null): PageSelection | null {
  if (!selection || selection.end <= selection.start) return null
  const boundaries = graphemeBoundaries(body)
  return hasGraphemeBoundary(boundaries, selection.start) && hasGraphemeBoundary(boundaries, selection.end)
    ? selection
    : null
}

/** The links whose source end still holds words in this text, in the text's order. */
export function linkedInPage(links: readonly MaterialPassageLink[], length: number): MaterialPassageLink[] {
  return links
    .filter((link) => link.material.state === 'attached' && link.material.end <= length && link.material.end > link.material.start)
    .sort((a, b) => a.material.start - b.material.start)
}

/**
 * The text from `from` to `to`, its linked words underlined, each run carrying its link's
 * id. Where two links share words the first holds them: one underline says the words are
 * linked, and the Sources sheet lists every link.
 */
export function withLinks(body: string, from: number, to: number, links: readonly MaterialPassageLink[]): ReactNode {
  const parts: ReactNode[] = []
  let at = from
  for (const link of links) {
    const start = Math.max(link.material.start, at)
    const end = Math.min(link.material.end, to)
    if (end <= start) continue
    if (start > at) parts.push(body.slice(at, start))
    parts.push(
      <span key={`${link.id}-${start}`} className="pc-source-passage" data-link-id={link.id}>
        {body.slice(start, end)}
      </span>,
    )
    at = end
  }
  if (at < to) parts.push(body.slice(at, to))
  return parts.length === 1 && typeof parts[0] === 'string' ? parts[0] : parts
}

/** The same, with the words that were gone to marked among them. */
export function withFound(body: string, from: number, to: number, links: readonly MaterialPassageLink[], found: PageSelection | null): ReactNode {
  const start = Math.max(from, found?.start ?? to)
  const end = Math.min(to, found?.end ?? from)
  return start < end ? (
    <>
      {withLinks(body, from, start, links)}
      <mark className="mr-page__found">{withLinks(body, start, end, links)}</mark>
      {withLinks(body, end, to, links)}
    </>
  ) : (
    withLinks(body, from, to, links)
  )
}

/** What every cell of a table is drawn from. */
export interface CellsProps {
  body: string
  links: readonly MaterialPassageLink[]
  found: PageSelection | null
}
export const wordsOf = ({ body, links, found }: CellsProps, start: number, end: number): ReactNode =>
  withFound(body, start, end, links.length > 0 ? links.filter(({ material }) => material.start < end && material.end > start) : links, found)

/** A cell's direction: its words' own, or, for a figure or a date, left to right at the column's side. */
export const cellDir = (text: string) => (text === '' ? {} : firstStrongDirection(text) ? autoDir(text) : { dir: 'ltr' as const, 'data-figure': '' })

/**
 * A linked passage leads to its other end: a plain tap on a phone (a finger held on the words selects them
 * instead, and no click follows), ⌘-click or Ctrl+click at the desk, where a plain click puts the caret, as
 * in the writing (ADR 0139).
 */
export function useLinkPress(page: RefObject<HTMLElement | null>, links: readonly MaterialPassageLink[], onOpenLink: ((link: MaterialPassageLink) => void) | undefined, phone: boolean, drawn?: unknown) {
  useEffect(() => {
    const root = page.current
    if (!root || !onOpenLink || links.length === 0) return
    const onClick = (event: MouseEvent) => {
      const words = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-link-id]') : null
      if (!words || !root.contains(words)) return
      if (phone ? root.ownerDocument.getSelection()?.isCollapsed === false : !(event.metaKey || event.ctrlKey)) return
      const link = links.find((each) => each.id === words.dataset.linkId)
      if (!link) return
      event.preventDefault()
      onOpenLink(link)
    }
    root.addEventListener('click', onClick)
    return () => root.removeEventListener('click', onClick)
  }, [page, phone, links, onOpenLink, drawn])
}
