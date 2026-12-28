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

/** What two pages hold of their own beside their words, as one page's. */
function heldTogether(into: Record<string, unknown>, page: StudioDocument, not: ReadonlySet<string>): void {
  for (const [key, value] of Object.entries(page)) if (!not.has(key) && value !== undefined) into[key] = key === 'notes' ? [into.notes, value].filter(Boolean).join('\n\n') : together(into[key], value)
}

/** A post's day and its stage say when it goes out, and a part of a page does not. */
const NOT_A_PARTS: ReadonlySet<string> = new Set([...OWN, 'day', 'hour', 'target'])

/**
 * One page as a part of another, after its last: all of its words in one part, which has no title, since a
 * note has none but its first line. The part is empty where the page was. The page it came from is not
 * touched. Answers the part's id with the page.
 */
export function pageAsPart(into: StudioDocument, page: StudioDocument, to: Format, { formatOf, ...stamp }: MergeStamp): { doc: StudioDocument; part: string } {
  const copy = duplicateDocument(turnInto(page, formatOf(page.formatId), to, stamp), { id: into.id, now: into.updatedAt, sectionId: stamp.mintId })
  const kept: Record<string, unknown> = { ...into }
  heldTogether(kept, copy, NOT_A_PARTS)
  if (kept.translations) kept.translations = inEachLanguage(kept.translations as Translation[])
  const written = into.sections.filter(({ title, body }, at) => title.trim() || body.trim() || at < into.sections.length - 1)
  return { doc: { ...(kept as unknown as StudioDocument), sections: [...written, ...copy.sections] }, part: copy.sections[0]!.id }
}

/** `made` is the new page, empty; the Format is what it is. */
export function mergePages(made: StudioDocument, pages: readonly StudioDocument[], to: Format, { formatOf, ...stamp }: MergeStamp): StudioDocument {
  const copies = pages.map((page) => duplicateDocument(turnInto(page, formatOf(page.formatId), to, stamp), { id: made.id, now: made.createdAt, sectionId: stamp.mintId }))
  const kept: Record<string, unknown> = {}
  const parts: Section[] = []
  const dated = pages.find(({ day }) => day !== undefined)
  for (const copy of copies) {
    parts.push(...copy.sections)
    heldTogether(kept, copy, OWN)
  }
  if (kept.translations) kept.translations = inEachLanguage(kept.translations as Translation[])
  if (parts.length === 0) return made
  let next: StudioDocument = { ...made, ...kept, ...(dated && { day: dated.day, ...(dated.hour && { hour: dated.hour }) }), sections: parts }
  const [first, ...rest] = parts
  for (const _part of rest) next = joinSectionWithNext(next, first!.id, { writtenApart: true })
  return next
}
