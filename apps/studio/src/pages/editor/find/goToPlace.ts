/** Where a place is read: its words on the page, or the view of its page that holds them. */
import type { StudioDocument } from '@katib/core'
import { linesIn } from '@katib/core/lineTakes'
import { BRIEF, type Place, type TextKind } from '@katib/core/projectPlaces'
import { formatFor } from '@katib/packs'
import type { TypeActs } from '../typeParts'
import { placeFound } from './placeFound'

const PACKAGING: ReadonlySet<TextKind> = new Set(['titleOption', 'thumbnailText', 'description', 'tags', 'pinnedComment', 'chapter', 'sponsor'])
const DELIVERABLE: Partial<Record<TextKind, string>> = {
  shot: 'deliverable.shot-list',
  onScreen: 'deliverable.on-screen-text',
  quoteCard: 'deliverable.quote-cards',
  short: 'deliverable.shorts',
  teaser: 'deliverable.teaser',
  translation: 'deliverable.translations',
  translationNote: 'deliverable.translations',
}

export function goToPlace(acts: TypeActs, { pageId, text, start, found }: Place, page: StudioDocument | undefined) {
  if (pageId === BRIEF) return acts.goToView(acts.studio().activeDocument!.id, 'brief')
  const { kind, sectionId, path } = text
  if (kind === 'material') return acts.goToView(acts.studio().activeDocument!.id, 'material', (path[1] as { id: string }).id, path[2] === 'body' ? { start, end: start + found.length } : undefined)
  if (kind === 'fact') return acts.showFact((path[1] as { id: string }).id)
  if (kind === 'cut') return acts.goToView(pageId, 'cuts', (path[1] as { id: string }).id)
  if (PACKAGING.has(kind)) return acts.goToView(pageId, 'packaging')
  if (DELIVERABLE[kind]) return acts.goToView(pageId, 'deliverables', DELIVERABLE[kind])
  const at = sectionId ?? page?.sections[0]?.id
  if (at === undefined) return
  // A page the Format draws itself is told which of its own it is.
  if (page && formatFor(page.formatId).ownPage && kind !== 'title') {
    const row = page.sections.find(({ id, standsFor }) => id === sectionId && standsFor !== undefined)
    placeFound(pageId, sectionId ? (row?.id ?? null) : (path[1] as { id: string }).id)
    return acts.goToSection(pageId, at)
  }
  if (kind === 'words') return acts.goToSection(pageId, at, { start, end: start + found.length })
  if (kind === 'take') {
    // Another take is read where its line is: the arrows there have it.
    const section = page?.sections.find(({ id }) => id === at)
    const line = section && linesIn(section).find(({ takes }) => takes.some(({ id }) => `take:${id}` === path[2]))
    return acts.goToSection(pageId, at, line?.onPage ? { start: line.start, end: line.end } : undefined)
  }
  // A comment is read beside the words it is on.
  const anchor = kind === 'comment' && page?.comments?.find(({ id }) => id === (path[1] as { id: string }).id)?.anchor
  acts.goToSection(pageId, at, anchor && anchor.state === 'attached' ? { start: anchor.start, end: anchor.end } : undefined)
}
