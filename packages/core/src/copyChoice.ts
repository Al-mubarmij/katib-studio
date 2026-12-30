/**
 * Katib core: WHAT COMES ALONG INTO A COPY OF A PROJECT (ADR 0259 point 13): which pages and which facts, and
 * whether the questions still open, the comments, the days and the versions do.
 *
 * WHAT IS OVER DOES NOT COME UNASKED. A fact that says until when it is true, and whose day has passed, is not
 * ticked, and nor are the days where every one of them has passed.
 *
 * NOTHING A PAGE STANDS ON IS LOST WITH ONE LEFT BEHIND: its materials are the project's (ADR 0259 point 2), so
 * they come with the project. Its folder goes where no page of it came. Pure.
 */
import type { MaterialItem, RangeComment, StudioDocument } from './document'
import { CAME_FROM, type CameFrom } from './cameFrom'
import { isQuestion } from './catchUp'
import { goneOut } from './goneOut'
import type { KtbBundle } from './ktbFormat'
import { MONTH } from './monthNames'
import { foldDigitsToWestern } from './numerals'
import { folderOf, foldersOf, mapOf, pageOrder } from './pageOrder'
import { dayNotesOf, isDay, type Day } from './posts'
import type { Project } from './project'
import { FACT_LANGUAGES, factsOf, nameOfFact, wordingsOf, type Fact } from './projectFacts'
import { withMaterialsOf } from './projectMaterials'
import type { Format } from './types'

/* ---- The last day a fact says of itself ------------------------------------------------------ */

const MONTH_NAMES = [...MONTH.keys()].sort((a, b) => b.length - a.length).join('|')
const WEEKDAY = String.raw`(?:(?:sun|mon|tues|wednes|thurs|fri|satur)day,?\s+|(?:يوم\s+)?(?:ال(?:أحد|احد|اثنين|إثنين|ثلاثاء|أربعاء|اربعاء|خميس|جمعة|سبت)،?\s+)|يوم\s+)?`
const UNTIL = new RegExp(
  String.raw`(?<![\p{L}\p{N}])(?:until|till|through|ends?(?:\s+on)?|حتى|لغاية|ل?غاية|ينتهي|تنتهي)\s+(?:the\s+end\s+of\s+|نهاية\s+)?${WEEKDAY}(?:(?<iso>\d{4}-\d{2}-\d{2})|(?<d1>\d{1,2})(?:st|nd|rd|th)?(?:\s+of)?\s+(?:من\s+)?(?<m1>${MONTH_NAMES})(?![\p{L}])(?:,?\s+(?<y1>\d{4}))?|(?<m2>${MONTH_NAMES})(?:\s+(?<d2>\d{1,2})(?!\d)(?:st|nd|rd|th)?)?(?:,?\s+(?<y2>\d{4}))?)`,
  'giu',
)
const dayKey = (year: number, month: number, day: number): Day => `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`

/** The last of the days these words, said on `said`, say something is true until; or null. One with no year is
 *  the first to come after that day. */
export function lastDayIn(words: string, said: Day): Day | null {
  let last: Day | null = null
  for (const { groups } of foldDigitsToWestern(words).matchAll(UNTIL)) {
    const { iso, d1, m1, y1, m2, d2, y2 } = groups!
    const month = MONTH.get((m1 ?? m2 ?? '').toLowerCase())
    const on = (year: number) => dayKey(year, month!, Number(d1 ?? d2 ?? new Date(Date.UTC(year, month!, 0)).getUTCDate()))
    const own = Number(said.slice(0, 4))
    const year = y1 ?? y2
    const day = iso ?? (year ? on(Number(year)) : on(own) >= said ? on(own) : on(own + 1))
    if (isDay(day) && (last === null || day > last)) last = day
  }
  return last
}

/** The day a fact ended, where the last day it says, or that its condition says, is behind us. */
export function endedOn(fact: Fact, today: Day): Day | null {
  const now = wordingsOf(fact).filter((one) => one.now && one.words !== '')
  const said = now.reduce((first, { at }) => (at < first ? at : first), now[0]?.at ?? fact.createdAt).slice(0, 10)
  const last = lastDayIn([...now.map(({ words }) => words), fact.condition ?? ''].join('\n'), said)
  return last !== null && last < today ? last : null
}

/* ---- What there is to choose ----------------------------------------------------------------- */

export interface CopyChoice {
  title: string
  pages: ReadonlySet<string>
  facts: ReadonlySet<string>
  questions: boolean
  comments: boolean
  days: boolean
  versions: boolean
}
export interface ToChoose {
  /** As every list has them: those of a folder together, then those in none. */
  pages: { id: string; title: string; folder: { id: string; name: string } | null }[]
  facts: { id: string; name: string; words: string; ended: Day | null }[]
  /** How many there are of each. */
  questions: number
  comments: number
  days: number
  versions: number
  /** What is ticked when it is asked. */
  first: CopyChoice
}
type FormatOf = (formatId: string) => Pick<Format, 'stages' | 'goesOut'> | null
const isOpen = (comment: RangeComment) => isQuestion(comment) && comment.state === 'open'
const hasDays = (page: StudioDocument, formatOf: FormatOf) => page.day !== undefined || goneOut(page, formatOf(page.formatId)) !== null

export function toChoose(project: Project, documents: readonly StudioDocument[], had: { versions: number; today: Day; title: string; formatOf: FormatOf }): ToChoose {
  const byId = new Map(documents.map((page) => [page.id, page]))
  const folders = foldersOf(project)
  const pages = pageOrder(project).flatMap((id) => {
    const page = byId.get(id)
    const folder = folders.find((one) => one.id === folderOf(project, id)) ?? null
    return page ? [{ id, title: page.title.trim() || 'Untitled', folder }] : []
  })
  const said = [...documents, ...factsOf(project)].flatMap(({ comments }) => comments ?? [])
  const questions = said.filter(isOpen).length
  const facts = factsOf(project).map((fact) => {
    const words = FACT_LANGUAGES.flatMap((language) => wordingsOf(fact).find((one) => one.language === language && one.now)?.words || [])
    const name = nameOfFact(fact)
    return { id: fact.id, name, words: words.filter((one) => one !== name).join(' · '), ended: endedOn(fact, had.today) }
  })
  const dated = documents.filter((page) => hasDays(page, had.formatOf))
  return {
    pages,
    facts,
    questions,
    comments: said.length - questions,
    days: dated.length,
    versions: had.versions,
    first: {
      title: had.title,
      pages: new Set(pages.map(({ id }) => id)),
      facts: new Set(facts.filter(({ ended }) => ended === null).map(({ id }) => id)),
      questions: true,
      comments: true,
      days: dated.some(({ day }) => (day ?? '') >= had.today),
      versions: false,
    },
  }
}
/** Is there a question to put? One page whose history or day alone could stay is copied as it always was. */
export const somethingToChoose = ({ pages, facts, questions, comments }: ToChoose): boolean => pages.length > 1 || facts.length > 0 || questions > 0 || comments > 0

/* ---- The copy, with what was chosen ---------------------------------------------------------- */

export function withChosen(bundle: KtbBundle, chosen: CopyChoice, formatOf: FormatOf): KtbBundle {
  const comes = (page: string) => chosen.pages.has(page)
  const stays = (comments: readonly RangeComment[] | undefined) => comments?.filter((one) => (isOpen(one) ? chosen.questions : chosen.comments))
  const said = <T extends { comments?: RangeComment[] }>(one: T): T => {
    if (!one.comments) return one
    const { comments: _all, ...rest } = one
    const comments = stays(one.comments)!
    return { ...(rest as T), ...(comments.length > 0 && { comments }) }
  }
  const undated = (page: StudioDocument): StudioDocument => {
    if (chosen.days) return page
    const { day: _day, hour: _hour, ...rest } = page
    if (goneOut(page, formatOf(page.formatId)) !== null) delete rest.episodeStage
    return rest
  }
  const only = <T>(byPage: Readonly<Record<string, T>> | undefined, each: (one: T) => T = (one) => one): Record<string, T> =>
    Object.fromEntries(Object.entries(byPage ?? {}).flatMap(([page, one]) => (comes(page) ? [[page, each(one)]] : [])))

  let project = bundle.documents.filter(({ id }) => !comes(id)).reduce(withMaterialsOf, bundle.project)
  const empty = foldersOf(project).filter(({ id }) => {
    const held = project.documentIds.filter((page) => folderOf(project, page) === id)
    return held.length > 0 && !held.some(comes)
  })
  const metadata = { ...project.metadata }
  if (empty.length > 0) {
    const gone = new Set(empty.map(({ id }) => id))
    for (const key of ['folders', 'folderOrder'] as const) metadata[key] = Object.fromEntries(Object.entries(mapOf(project, key)).filter(([id]) => !gone.has(id)))
  }
  if (!chosen.days && Object.keys(dayNotesOf(project)).length > 0) delete metadata.dayNotes
  const facts = factsOf(project).filter(({ id }) => chosen.facts.has(id)).map(said)
  project = { ...project, title: chosen.title, documentIds: project.documentIds.filter(comes), metadata, ...(project.facts && { facts }) }
  return {
    ...bundle,
    project,
    materials: structuredClone<MaterialItem[]>(project.sharedMaterials),
    documents: bundle.documents.filter(({ id }) => comes(id)).map((page) => undated(said(page))),
    versions: only(bundle.versions, (all) => all.map((one) => ({ ...one, snapshot: said(one.snapshot) }))),
    ...(bundle.cuts && { cuts: only(bundle.cuts, (all) => all.map(said)) }),
    ...(bundle.takes && { takes: only(bundle.takes) }),
    ...(bundle.savedLines && { savedLines: bundle.savedLines.filter(({ docId }) => comes(docId)) }),
  }
}

/** The copy says what it is a copy of, page by page. Its pages have their old ids still: the import gives each
 *  its own, here too (`withPageIds`). */
export function saysWhere(bundle: KtbBundle, first: Pick<Project, 'id' | 'sharedId' | 'title'>, now: string): KtbBundle {
  const from: CameFrom = { id: first.id, ...(first.sharedId !== undefined && { sharedId: first.sharedId }), title: first.title, at: now, pages: Object.fromEntries(bundle.documents.map(({ id }) => [id, id])) }
  return { ...bundle, project: { ...bundle.project, metadata: { ...bundle.project.metadata, [CAME_FROM]: from } } }
}
