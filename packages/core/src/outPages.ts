/**
 * Katib core: THE PAGES AS THEY GO OUT (ADR 0259 point 9). What Hand off gives each file of the one folder,
 * and what a hand-over keeps, are read here once, so `pages.html`, `strings.csv` and `strings.json` have the
 * same rows, the same names and the same languages, and the next one is compared with exactly what went.
 *
 *  - Two pages that are one in two languages are one here (`pageOrder.ts`), part beside part (`levelRows.ts`),
 *    English at the left and Arabic at the right. A page's own translations stand in the same way.
 *  - A part's name in the site (`key`) is made from its page and its heading the first time it goes out, and
 *    then kept on the project: it does not follow the heading or the place. On a sheet whose headings are the
 *    names, it is what the writer typed.
 *
 * Pure. Fetched with Hand off (ADR 0129).
 */
import type { Section, StudioDocument } from './document'
import type { Project } from './project'
import { hasKeyedStrings, type Format } from './types'
import { goneOut } from './goneOut'
import { slugify } from './exportPresets'
import { handoffNoteOf } from './handoffNotes'
import { KEYS, namesOut, outPage, type OutPage, type OutPart, type OutUntil } from './handOver'
import { levelRows } from './levelRows'
import { otherLanguageOf } from './pageOrder'
import { pictureIn } from './pictures'
import { overRoom, roomOf } from './room'
import { translationsOf } from './translations'
import { untilsByPart } from './untilsOut'

/** One page to hand over: as it is typed, and as it goes out, with its numbers in the project's figures and the
 *  words that have a last day in the note of their part. */
export interface OutSource {
  typed: StudioDocument
  shown: StudioDocument
  format: Format | null
  /** It has gone to its readers, and its words are not the ones that went. */
  changedSince?: boolean
}
type Holder = Pick<Project, 'metadata' | 'documentIds'> | null

export interface OutCell {
  part: Section
  /** Set where the words are a translation, and not the part's own. */
  words?: string
}
export interface OutRow {
  /** The parts it is made of: one, or one of each language. */
  parts: readonly Section[]
  key: string
  /** Its words, by language. */
  cells: Readonly<Record<string, OutCell>>
}
export interface OutGroup {
  /** One page, or two that are one in two languages. */
  pages: readonly { source: OutSource; language: string }[]
  languages: readonly string[]
  rows: readonly OutRow[]
}

type Lettered = 'ar' | 'en'
/** Which of the two some words are in, by their letters. */
export function langOf(text: string, otherwise: Lettered): Lettered {
  const arabic = text.match(/\p{Script=Arabic}/gu)?.length ?? 0
  const latin = text.match(/\p{Script=Latin}/gu)?.length ?? 0
  return arabic === latin ? otherwise : arabic > latin ? 'ar' : 'en'
}

const ORDER = ['en', 'ar']
/** English at the left and Arabic at the right, and the others between them. */
export const inLanguageOrder = (codes: Iterable<string>): string[] =>
  [...new Set(codes)].sort((a, b) => (a === b ? 0 : a === ORDER[0] || b === ORDER[1] ? -1 : b === ORDER[0] || a === ORDER[1] ? 1 : a < b ? -1 : 1))

const written = (part: Section) => part.body.trim() !== ''
/** The parts that go out: those with words, and one that is empty until a day. */
export function partsOut({ typed, shown, format }: OutSource): Section[] {
  const untils = untilsByPart(typed, format)
  return shown.sections.filter((part) => written(part) || untils.has(part.id))
}
/** What a page's translations go by: the kind of Arabic, the language's code, or its name where it was written
 *  before it had one. Two never share it, and none takes the page's own, so no words are left out. */
export function codesOf(typed: StudioDocument, ...own: readonly string[]): ReadonlyMap<string, string> {
  const taken = new Set(own)
  return new Map(
    translationsOf(typed).map(({ id, register, code, language }) => {
      const name = language.trim().toLowerCase() || 'other'
      let free = [register, code, name].find((one) => one && !taken.has(one.toLowerCase()))?.toLowerCase()
      for (let more = 2; !free; more += 1) if (!taken.has(`${name}-${more}`)) free = `${name}-${more}`
      taken.add(free)
      return [id, free] as const
    }),
  )
}

/** The language a page is in: what it says beside its other one, or else the letters its words are written in,
 *  and never one it is translated into. A heading is asked only where no part has words: it may be a name for a
 *  program, or the studio's own. */
export function languageOfSource(project: Holder, { typed }: Pick<OutSource, 'typed'>, projects: Lettered): string {
  const said = otherLanguageOf(project, typed.id)?.in
  if (said) return said
  const words = typed.sections.map(({ body }) => body).join(' ')
  const seems = langOf(words.trim() ? words : typed.sections.map(({ title }) => title).join(' '), projects)
  const into = new Set(translationsOf(typed).map(({ code, language }) => (code ?? language).toLowerCase().split('-')[0]))
  const other = seems === 'ar' ? 'en' : 'ar'
  return !into.has(seems) ? seems : into.has(other) ? projects : other
}

/** The pages in the order given, two that are one together. */
export function outGroups(project: Holder, sources: readonly OutSource[], projects: Lettered): OutGroup[] {
  const by = new Map(sources.map((source) => [source.typed.id, source]))
  const placed = new Set<string>()
  const held = namesOut(project, KEYS)
  const taken = new Set<string>()
  return sources.flatMap((source) => {
    const { id } = source.typed
    if (placed.has(id)) return []
    const tie = otherLanguageOf(project, id)
    const other = tie && by.get(tie.id)
    const pages = [source, ...(other ? [other] : [])].map((one) => ({ source: one, language: languageOfSource(project, one, projects) })).sort((a, b) => (inLanguageOrder([a.language, b.language])[0] === a.language ? -1 : 1))
    for (const { source: one } of pages) placed.add(one.typed.id)
    const rows = rowsOf(pages, held, taken)
    return [{ pages, rows, languages: inLanguageOrder([...pages.map(({ language }) => language), ...rows.flatMap(({ cells }) => Object.keys(cells))]) }]
  })
}

function rowsOf(pages: OutGroup['pages'], held: Readonly<Record<string, string>>, taken: Set<string>): OutRow[] {
  const [first, second] = pages.map(({ source, language }) => ({ ...source, language, codes: codesOf(source.typed, ...pages.map((page) => page.language)), parts: partsOut(source) }))
  const typed = new Map(pages.flatMap(({ source }) => source.typed.sections.map((part) => [part.id, part] as const)))
  const level = second ? levelRows(first!.parts, second.parts) : first!.parts.map(({ id }) => ({ left: id, right: undefined, elsewhere: undefined }))
  const [left, right] = [first, second].map((page) => new Map(page?.parts.map((part) => [part.id, part])))
  /** The names given in this hand-over, for a pair that stands in two places. */
  const names = new Map<string, string>()
  return level.map((row) => {
    const parts = [left!.get(row.left ?? ''), right!.get(row.right ?? '')].filter((part) => part !== undefined)
    const ids = [row.left, row.right, row.elsewhere].filter((id) => id !== undefined)
    const key = ids.map((id) => names.get(id)).find(Boolean) ?? nameOf(ids, pages, typed, held, taken)
    for (const id of ids) names.set(id, key)
    const cells: Record<string, OutCell> = {}
    for (const page of [first!, second]) {
      const part = page && parts.find((one) => page.parts.includes(one))
      if (!part) continue
      cells[page.language] = { part }
      for (const into of translationsOf(page.typed)) {
        const words = (translationsOf(page.shown).find(({ id }) => id === into.id)?.sections[part.id] ?? '').trim()
        const code = page.codes.get(into.id)!
        if (words && !cells[code]) cells[code] = { part, words }
      }
    }
    return { parts, key, cells }
  })
}

const word = (text: string | undefined): string => {
  const slug = slugify(text ?? '')
  return slug === 'untitled' ? '' : slug
}

function nameOf(ids: readonly string[], pages: OutGroup['pages'], typed: ReadonlyMap<string, Section>, held: Readonly<Record<string, string>>, taken: Set<string>): string {
  const free = (stem: string) => {
    let name = stem
    for (let more = 2; taken.has(name) || (Object.values(held).includes(name) && !ids.some((id) => held[id] === name)); more += 1) name = `${stem}-${more}`
    taken.add(name)
    return name
  }
  const parts = ids.map((id) => typed.get(id)!)
  const { format } = pages[0]!.source
  const had = ids.map((id) => held[id]).find((name) => name !== undefined && !taken.has(name))
  if (hasKeyedStrings(format)) {
    const stem = parts[0]!.title.trim() || word(parts[0]!.role) || 'string'
    if (had !== undefined && (had === stem || (had.startsWith(`${stem}-`) && /^\d+$/.test(had.slice(stem.length + 1))))) return free(had)
    return free(stem)
  }
  if (had !== undefined) return free(had)
  const page = pages.map(({ source }) => word(source.typed.title)).find(Boolean) || word(format?.label) || 'page'
  // A heading the studio wrote goes by its job, whichever language it is in; one with no Latin letters too.
  const slot = format?.structureTemplate.find(({ role }) => role === parts[0]!.role)
  const started = (part: Section) => Object.values(format?.structureIn ?? {}).flat().some(({ role, title, word: said }) => role === part.role && [title, said].includes(part.title.trim()))
  const part = parts.map((one) => (started(one) ? '' : word(one.title))).find(Boolean) || word(slot?.label) || word(parts[0]!.role) || 'part'
  return free(`${page}.${part}`)
}

/** Each part's name, to keep once they have gone out. */
export const keysOf = (groups: readonly OutGroup[]): Record<string, string> => Object.fromEntries(groups.flatMap(({ rows }) => rows.flatMap(({ parts, key }) => parts.map(({ id }) => [id, key]))))

/** The materials the words of each part rest on, by the part. */
function materialsUnder(doc: StudioDocument): Map<string, Set<string>> {
  const under = new Map<string, Set<string>>()
  const add = (section: string, material: string) => under.set(section, (under.get(section) ?? new Set()).add(material))
  for (const { material, manuscript } of doc.passageLinks ?? []) add(manuscript.sectionId, material.materialId)
  return under
}

/** What is said of a page beside its words, as parts of it: the day a message goes, and to whom. */
const FACTS = ['day', 'hour', 'goesTo', 'leadsTo'] as const
export type OutFact = `@${(typeof FACTS)[number]}` | '@out'

/** A page as this hand-over keeps it, with the names its parts go out by. */
export function stateOf(source: OutSource, language: string, keys: Readonly<Record<string, string>>): OutPage {
  const { typed, format } = source
  const under = materialsUnder(typed)
  const into = translationsOf(typed)
  const codes = codesOf(typed, language)
  const facts = FACTS.flatMap((fact): OutPart[] => {
    const said = typed[fact]
    return typeof said === 'string' && said.trim() ? [{ id: `@${fact}`, label: '', words: said.trim() }] : []
  })
  const out = goneOut(typed, format)
  if (out) facts.unshift({ id: '@out', label: '', words: out.id })
  const own = pictureIn(typed, '')?.file?.key
  if (own) facts.push({ id: '@picture', label: '', words: '', picture: own })
  const untils = untilsByPart(typed, format)
  const going = new Set(partsOut(source).map(({ id }) => id))
  const parts = typed.sections.filter(({ id }) => going.has(id)).map((part): OutPart => {
    const others = into.flatMap((one) => ((one.sections[part.id] ?? '').trim() ? [[codes.get(one.id)!, one.sections[part.id]!.trim()] as const] : []))
    const note = handoffNoteOf(part).trim()
    const picture = pictureIn(typed, part.id)?.file?.key
    const from = [...(under.get(part.id) ?? [])].sort()
    const until = (untils.get(part.id) ?? []).map(({ ends, stands, words }): OutUntil => ({ ends, now: stands, words }))
    return {
      id: part.id,
      label: part.title.trim(),
      words: part.body.trim(),
      ...(keys[part.id] !== undefined && { key: keys[part.id] }),
      ...(others.length > 0 && { in: Object.fromEntries(others) }),
      ...(note && { note }),
      ...(picture && { picture }),
      ...(from.length > 0 && { from }),
      ...(until.length > 0 && { until }),
    }
  })
  return outPage(typed.id, typed.title.trim(), language, [...facts, ...parts])
}

/** How much room a string has, and by how much one of its languages is over it. */
export function roomIn({ parts, cells }: OutRow, format: Format | null): { room: number; over: Readonly<Record<string, number>> } | null {
  const room = format?.givesRoom ? (parts.map(roomOf).find((has) => has !== null) ?? null) : null
  if (room === null) return null
  return { room, over: Object.fromEntries(Object.entries(cells).flatMap(([code, { part, words }]) => (overRoom(words ?? part.body, room) > 0 ? [[code, overRoom(words ?? part.body, room)] as const] : []))) }
}
