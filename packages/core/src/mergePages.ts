/**
 * Katib core: SEVERAL PAGES MADE ONE (ADR 0262 point 6), in the order they are handed in: every word,
 * mark, comment, source and picture of each, a paragraph between one and the next.
 *
 * Each page is turned into the kind the new one is (`turnInto.ts`) and joined as a writer's own hand
 * joins two parts (`sectionJoin.ts`), so what is kept on the words goes with them. What a page holds of
 * its own beside its words is put together: a list after a list, and of a fact there can be one of, the
 * first page's.
 *
 * The new page shares no id with the ones it was made from, which are not touched. Pure.
 */
import type { Section, StudioDocument } from './document'
import { duplicateDocument } from './duplicateDocument'
import { joinSectionWithNext } from './sectionJoin'
import type { Translation } from './translations'
import { turnInto, type TurnStamp } from './turnInto'
import type { Format } from './types'

/** What is the new page's own, or its parts'. */
const OWN: ReadonlySet<string> = new Set(['id', 'title', 'formatId', 'status', 'sections', 'projectId', 'ancestry', 'createdAt', 'updatedAt', 'publishedAt', 'finalFor'])

const isBag = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)
const idOf = (value: unknown) => (isBag(value) ? (value.id ?? value) : value)

/** One value that says both: a list after a list with nothing twice, a bag with what is in either. */
function together(a: unknown, b: unknown): unknown {
  if (a === undefined || a === '') return b
  if (Array.isArray(a) && Array.isArray(b)) {
    const has = new Set(a.map(idOf))
    return [...a, ...b.filter((one) => !has.has(idOf(one)))]
  }
  return isBag(a) && isBag(b) ? bagOf(a, b) : a
}
function bagOf(a: Record<string, unknown>, b: Record<string, unknown>): Record<string, unknown> {
  const all = { ...a }
  for (const [key, value] of Object.entries(b)) all[key] = together(all[key], value)
  return all
}
/** One text for each language, whichever pages it is of. */
const inEachLanguage = (translations: readonly Translation[]): Translation[] =>
  [...new Set(translations.map(({ language }) => language))].map((language) => translations.filter((one) => one.language === language).reduce((a, b) => bagOf(a as never, b as never) as never))

export interface MergeStamp extends TurnStamp {
  /** What each page is now, by its Format's id. */
  formatOf: (id: string) => Format
}

/** `made` is the new page, empty; the Format is what it is. */
export function mergePages(made: StudioDocument, pages: readonly StudioDocument[], to: Format, { formatOf, ...stamp }: MergeStamp): StudioDocument {
  const copies = pages.map((page) => duplicateDocument(turnInto(page, formatOf(page.formatId), to, stamp), { id: made.id, now: made.createdAt, sectionId: stamp.mintId }))
  const kept: Record<string, unknown> = {}
  const parts: Section[] = []
  const dated = pages.find(({ day }) => day !== undefined)
  for (const copy of copies) {
    parts.push(...copy.sections)
    for (const [key, value] of Object.entries(copy)) if (!OWN.has(key) && value !== undefined) kept[key] = key === 'notes' ? [kept.notes, value].filter(Boolean).join('\n\n') : together(kept[key], value)
  }
  if (kept.translations) kept.translations = inEachLanguage(kept.translations as Translation[])
  if (parts.length === 0) return made
  let next: StudioDocument = { ...made, ...kept, ...(dated && { day: dated.day, ...(dated.hour && { hour: dated.hour }) }), sections: parts }
  const [first, ...rest] = parts
  for (const _part of rest) next = joinSectionWithNext(next, first!.id, { writtenApart: true })
  return next
}
