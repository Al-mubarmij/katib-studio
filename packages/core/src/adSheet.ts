/**
 * Katib core: THE ADS AS A SHEET, OUT AND BACK (ADR 0259 point 9).
 *
 * OUT, a row for each ad and a column for each of its texts, as Google Ads Editor has them. The name, B-2-AR,
 * is its idea's letter, its version and its language; it is made the first time the ad goes out and kept on
 * the project (`AD_NAMES`), so another idea, another title or another place in the list does not change it.
 *
 * BACK, rows find their ads by that name; a sheet with no names in it, as Google's own report is, by all of an
 * ad's texts standing in one row. What the studio takes from it is whether the ad was refused, with the reason,
 * and what somebody typed or exported in the other columns, as it stands there. It adds nothing up, ranks
 * nothing and colours nothing (ADR 0004), and never changes an ad's words: those that were refused are kept
 * with the refusal, so they are there when the ad says something else.
 *
 * Pure. Fetched with Hand off, or with a page of ads (ADR 0129).
 */
import { capCount } from './caps'
import { toCsv } from './csv'
import { beside } from './deliveredWords'
import type { Section, StudioDocument } from './document'
import { AD_NAMES, FIGURES, holdersOf, namesOut, REFUSED, type OutPart } from './handOver'
import { codesOf, type OutGroup } from './outPages'
import { goneOut } from './goneOut'
import { OUT_WORDS } from './folderWords'
import { ideaOf, leadsToOf } from './posts'
import type { Project, ProjectFact } from './project'
import type { Format, LengthCap } from './types'
import { translationsOf } from './translations'

type Holder = Pick<Project, 'metadata' | 'handOvers' | 'wentOut'>

/* ---- the ads, and their names -------------------------------------------------------------- */

export interface AdText {
  label: string
  words: string
  cap?: LengthCap
}
/** One ad in one language. A page and each of its translations is one. */
export interface Ad {
  /** The page, or `page:translation`. */
  id: string
  page: string
  title: string
  name: string
  idea: string
  version: string
  language: string
  platform: string
  texts: readonly AdText[]
  leadsTo: string
  /** It runs (`goneOut.ts`). */
  runs: boolean
}

const NAME = /^(.+)-(\d+)-[A-Z]{2,}$/
/** A title that says which one it is: B-2, B2, "Ad B-2". */
const SAYS_WHICH = /(?:^|\s)([A-Za-z])[- ]?(\d{1,3})$/

const languageMark = (code: string) => code.split(/[-_]/)[0]!.replace(/[^a-z]/gi, '').slice(0, 3).toUpperCase() || 'XX'
const letterAt = (index: number): string => (index < 26 ? String.fromCharCode(65 + index) : letterAt(Math.floor(index / 26) - 1) + letterAt(index % 26))

/** Every ad of these pages, in their order, each with the name it has or takes. `ideas` are the Message's. */
export function adsOf(project: Holder | null, groups: readonly OutGroup[], ideas: readonly string[]): Ad[] {
  const held = namesOut(project, AD_NAMES)
  const taken = new Set<string>()
  const units = groups.map(({ pages }) => {
    const one = pages.flatMap(({ source: { typed, shown, format }, language }) => {
      const codes = codesOf(typed, ...pages.map((page) => page.language))
      return [
        { id: typed.id, typed, format, language, texts: textsOf(shown, format, ({ body }) => body) },
        ...translationsOf(typed).flatMap((into) => {
          const said = translationsOf(shown).find(({ id }) => id === into.id)?.sections ?? {}
          const texts = textsOf(shown, format, ({ id }) => said[id] ?? '')
          return texts.length > 0 ? [{ id: `${typed.id}:${into.id}`, typed, format, language: codes.get(into.id)!, texts }] : []
        }),
      ]
    })
    const idea = pages.map(({ source }) => ideaOf(source.typed, ideas)).find(Boolean) ?? ''
    const had = one.map(({ id }) => NAME.exec(held[id] ?? '')).find(Boolean)
    const says = pages.map(({ source }) => SAYS_WHICH.exec(source.typed.title.trim())).find(Boolean)
    return { one, idea, had: had ? { letter: had[1]!, number: Number(had[2]) } : null, says: says ? { letter: says[1]!.toUpperCase(), number: Number(says[2]) } : null }
  })
  /** The last number of a letter, of every ad that ever went out with it and every one whose title says so. */
  const last = new Map<string, number>()
  const count = (letter: string, number: number) => last.set(letter, Math.max(last.get(letter) ?? 0, number))
  for (const name of Object.values(held)) {
    const parts = NAME.exec(name)
    if (parts) count(parts[1]!, Number(parts[2]))
  }
  for (const { had, says } of units) if (!had && says) count(says.letter, says.number)
  const letters = new Map<string, string>()
  for (const { idea, had, says } of units) if (idea && !letters.has(idea) && (had ?? says)) letters.set(idea, (had ?? says)!.letter)
  const letterOf = (idea: string): string => {
    if (!idea) return 'AD'
    if (!letters.has(idea)) {
      const own = letterAt(Math.max(0, ideas.indexOf(idea)))
      const used = new Set(letters.values())
      let [at, letter] = [0, own]
      while (used.has(letter)) letter = letterAt(at++)
      letters.set(idea, letter)
    }
    return letters.get(idea)!
  }
  return units.flatMap(({ one, idea, had, says }) => {
    const letter = (had ?? says)?.letter ?? letterOf(idea)
    let number = (had ?? says)?.number ?? (last.get(letter) ?? 0) + 1
    const others = new Set(Object.entries(held).flatMap(([id, name]) => (one.some((ad) => ad.id === id) ? [] : [name])))
    const named = () => one.map(({ id, language }) => (had && held[id] !== undefined && !taken.has(held[id]) ? held[id] : `${letter}-${number}-${languageMark(language)}`))
    let names = named()
    while (new Set(names).size < names.length || names.some((name) => taken.has(name) || others.has(name))) {
      if (new Set(names).size < names.length && !names.some((name) => taken.has(name) || others.has(name))) {
        // Two translations with one mark.
        names = names.map((name, at) => (names.indexOf(name) < at ? `${name}${at + 1}` : name))
        continue
      }
      number = Math.max(number, last.get(letter) ?? 0) + 1
      const fresh = names.map((name, at) => (taken.has(name) || others.has(name) ? `${letter}-${number}-${languageMark(one[at]!.language)}` : name))
      names = fresh
    }
    count(letter, number)
    return one.map(({ id, typed, format, language, texts }, at): Ad => {
      taken.add(names[at]!)
      return {
        id,
        page: typed.id,
        title: typed.title.trim(),
        name: names[at]!,
        idea,
        version: NAME.exec(names[at]!)?.[2] ?? String(number),
        language,
        platform: format ? format.label.replace(new RegExp(` ${format.word ?? 'ad'}$`, 'i'), '') : '',
        texts,
        leadsTo: leadsToOf(typed),
        runs: goneOut(typed, format) !== null,
      }
    })
  })
}

/** Its texts, by the part's own name, numbered where there is more than one of it. */
function textsOf(doc: StudioDocument, format: Format | null, wordsOf: (part: Section) => string): AdText[] {
  const slot = (part: Section) => format?.structureTemplate.find(({ role }) => role === part.role)
  const parts = doc.sections.flatMap((part) => (wordsOf(part).trim() ? [{ label: slot(part)?.label ?? part.title.trim(), cap: slot(part)?.cap, words: wordsOf(part).trim(), many: (slot(part)?.max ?? 1) > 1 }] : []))
  const seen = new Map<string, number>()
  return parts.map(({ label, cap, words, many }) => {
    const at = (seen.get(label) ?? 0) + 1
    seen.set(label, at)
    const several = many || parts.filter((one) => one.label === label).length > 1
    return { label: several ? `${label} ${at}` : label, words, ...(cap && { cap }) }
  })
}

/** The names to keep, once they have gone out. */
export const adNamesOf = (ads: readonly Ad[]): Record<string, string> => Object.fromEntries(ads.map(({ id, name }) => [id, name]))

/* ---- the sheet that goes out ---------------------------------------------------------------- */

const HEADS = {
  en: { name: 'Name', idea: 'Idea', version: 'Version', language: 'Language', platform: 'Platform', leadsTo: 'Leads to', status: 'Status', reason: 'Reason', length: (label: string, max: number | null) => `${beside(label, 'ltr')} length${max === null ? '' : ` (${max} at most)`}` },
  ar: { name: 'الاسم', idea: 'الفكرة', version: 'النسخة', language: 'اللغة', platform: 'المنصة', leadsTo: 'الرابط', status: 'الحالة', reason: 'السبب', length: (label: string, max: number | null) => `طول ${beside(label, 'rtl')}${max === null ? '' : ` (${max} على الأكثر)`}` },
}
const REFUSED_WORD = { en: 'Refused', ar: 'مرفوض' }
const RUNS_WORD = { en: OUT_WORDS.en.out.published.word, ar: OUT_WORDS.ar.out.published.word }

/** `labelIn` says a part's name in the sheet's language, `languageIn` a language's. */
export function adsCsv(project: Holder | null, ads: readonly Ad[], arabic: boolean, labelIn: (label: string) => string, languageIn: (code: string) => string): string {
  if (ads.length === 0) return ''
  const say = arabic ? HEADS.ar : HEADS.en
  const columns: { label: string; max: number | null }[] = []
  for (const { texts } of ads)
    for (const { label, cap } of texts) {
      const column = columns.find((one) => one.label === label)
      if (!column) columns.push({ label, max: cap?.max ?? null })
      // Two platforms with two limits: neither is the column's.
      else if (column.max !== (cap?.max ?? null)) column.max = null
    }
  // Headline 2 stands after Headline 1, whichever ad had it first.
  const base = (label: string) => label.replace(/ \d+$/, '')
  const order = [...new Set(columns.map(({ label }) => base(label)))]
  columns.sort((a, b) => order.indexOf(base(a.label)) - order.indexOf(base(b.label)) || a.label.localeCompare(b.label, 'en', { numeric: true }))
  const shown = (label: string) => labelIn(base(label)) + label.slice(base(label).length)
  const refusals = ads.map(({ id }) => refusalNow(project, id))
  const back = refusals.some(Boolean)
  const status = back || ads.some(({ runs }) => runs)
  const word = arabic ? 'ar' : 'en'
  return toCsv([
    [say.name, say.idea, say.version, say.language, say.platform, ...columns.flatMap(({ label, max }) => [shown(label), say.length(shown(label), max)]), say.leadsTo, ...(status ? [say.status] : []), ...(back ? [say.reason] : [])],
    ...ads.map((ad, at) => [
      ad.name,
      ad.idea,
      ad.version,
      languageIn(ad.language),
      arabic ? ad.platform.replace(/^(Google|Microsoft) search$/, 'بحث $1') : ad.platform,
      ...columns.flatMap(({ label }) => {
        const text = ad.texts.find((one) => one.label === label)
        return text ? [text.words, String(capCount(text.words, text.cap ?? { max: 0, limitSource: '' }).used)] : ['', '']
      }),
      ad.leadsTo,
      ...(status ? [refusals[at] ? REFUSED_WORD[word] : ad.runs ? RUNS_WORD[word] : ''] : []),
      ...(back ? [refusals[at]?.why ?? ''] : []),
    ]),
  ])
}

/* ---- what is kept of what came back --------------------------------------------------------- */

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)
const lines = (project: Pick<Project, 'metadata'> | null | undefined, which: ProjectFact): Record<string, unknown> => {
  const held = project?.metadata?.[which]
  return isRecord(held) ? held : {}
}
const ofAd = (key: string, ad: string) => key.startsWith(`${ad} `)

export interface Refusal {
  /** When the studio was told, and its place in the record. */
  at: string
  why: string
  /** The words that were refused. */
  words: readonly { label: string; words: string }[]
  /** It was accepted since, or the writer said it is over. */
  over?: string
}

/** Every time an ad was refused, the last first. */
export const refusalsOf = (project: Pick<Project, 'metadata'> | null | undefined, ad: string): Refusal[] =>
  Object.entries(lines(project, REFUSED))
    .flatMap(([key, said]) => (ofAd(key, ad) && isRecord(said) && typeof said.why === 'string' ? [{ at: key.slice(ad.length + 1), why: said.why, words: Array.isArray(said.words) ? (said.words as Refusal['words']) : [], ...(typeof said.over === 'string' && { over: said.over }) }] : []))
    .sort((a, b) => (a.at < b.at ? 1 : -1))
/** The refusal it stands under now, or null. */
export const refusalNow = (project: Pick<Project, 'metadata'> | null | undefined, ad: string): Refusal | null => refusalsOf(project, ad).find(({ over }) => !over) ?? null

const withLine = <T extends Pick<Project, 'metadata'>>(project: T, which: ProjectFact, key: string, said: unknown): T => {
  const { [key]: _was, ...rest } = lines(project, which)
  const next = said === undefined ? rest : { ...rest, [key]: said }
  const { [which]: _lines, ...others } = project.metadata ?? {}
  return { ...project, metadata: Object.keys(next).length > 0 ? { ...others, [which]: next } : others }
}

export const withRefusal = <T extends Pick<Project, 'metadata'>>(project: T, ad: string, { at, ...said }: Refusal): T => withLine(project, REFUSED, `${ad} ${at}`, said)
export const withoutRefusal = <T extends Pick<Project, 'metadata'>>(project: T, ad: string, at: string): T => withLine(project, REFUSED, `${ad} ${at}`, undefined)

/** What it cost, what it sold, or whatever else was typed: the words as they were typed. */
export interface Figure {
  label: string
  said: string
}
export const figuresOf = (project: Pick<Project, 'metadata'> | null | undefined, ad: string): Figure[] =>
  Object.entries(lines(project, FIGURES))
    .flatMap(([key, held]) => (ofAd(key, ad) && isRecord(held) && typeof held.said === 'string' ? [{ label: key.slice(ad.length + 1), said: held.said, at: String(held.at ?? '') }] : []))
    .sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : a.label < b.label ? -1 : 1))
    .map(({ label, said }) => ({ label, said }))
export function withFigure<T extends Pick<Project, 'metadata'>>(project: T, ad: string, label: string, said: string, at: string): T {
  const key = `${ad} ${label.trim()}`
  if (!label.trim()) return project
  const had = lines(project, FIGURES)[key]
  if ((isRecord(had) ? had.said : '') === said.trim()) return project
  return withLine(project, FIGURES, key, said.trim() ? { said: said.trim(), at: isRecord(had) ? had.at : at } : undefined)
}

/* ---- the sheet that comes back --------------------------------------------------------------- */

const tidy = (cell: string | undefined): string => (cell ?? '').replace(/[\u200E\u200F\u2066-\u2069\uFEFF]/g, '').trim()
const same = (cell: string) => tidy(cell).toLocaleLowerCase()

const IS_REFUSED = /disapproved|rejected|refused|not approved|مرفوض|رُفض|رفض|غير مقبول|غير موافق/i
const IS_ACCEPTED = /^(approved|accepted|eligible|active|running|مقبول|موافق|تمت الموافقة|مؤهل|نشط)/i
const STATUS = /status|delivery|approval|الحالة|حالة/i
const REASON = /reason|why|policy details|policy|سبب|السياسة/i
const EARNED = /cost|spen[dt]|sold|sales|orders|results|purchases|conversions|تكلفة|الكلفة|إنفاق|المبلغ|المصروف|بيع|بيعت|مبيعات|طلبات|نتائج|تحويلات|مشتريات/i

export interface SheetColumn {
  at: number
  head: string
}
export interface ReturnedRow {
  /** What the sheet calls it. */
  name: string
  cells: readonly string[]
  ad?: Ad
}
export interface Returned {
  rows: readonly ReturnedRow[]
  /** The columns that say something the studio does not have already. */
  columns: readonly SheetColumn[]
  /** Those that hold the ads' own texts. */
  texts: readonly number[]
  status: number | null
  reason: number | null
  /** Those of `columns` that say what an ad cost or sold. */
  earned: readonly number[]
}

/** The sheet's rows with the ads they are of, or null where no row is of one. */
export function readReturned(sheet: readonly (readonly string[])[], ads: readonly Ad[]): Returned | null {
  const byName = new Map(ads.map((ad) => [same(ad.name), ad]))
  const width = Math.max(0, ...sheet.map((row) => row.length))
  const all = Array.from({ length: width }, (_, at) => at)
  const matches = all.map((at) => sheet.filter((row) => byName.has(same(row[at] ?? ''))).length)
  const most = Math.max(0, ...matches)
  const nameAt = most > 0 ? matches.indexOf(most) : null
  // With no names, by its texts, where they are one ad's only.
  const byTexts = (row: readonly string[]): Ad | undefined => {
    const cells = new Set(row.map(same))
    const found = ads.filter(({ texts }) => texts.length > 1 && texts.every(({ words }) => cells.has(same(words))))
    return found.length === 1 ? found[0] : undefined
  }
  const adOf = (row: readonly string[]) => (nameAt === null ? byTexts(row) : byName.get(same(row[nameAt] ?? '')))
  const first = sheet.findIndex((row) => adOf(row) !== undefined)
  if (first < 0) return null
  // The line of heads is the widest above the first ad; a report has its own title over it.
  const filled = (row: readonly string[]) => row.filter((cell) => tidy(cell) !== '').length
  const above = sheet.slice(0, first)
  const headAt = above.reduce((best, row, at) => (best < 0 || filled(row) >= filled(above[best]!) ? at : best), -1)
  const heads = all.map((at) => tidy(headAt < 0 ? '' : sheet[headAt]![at]))
  const rows = sheet.slice(headAt + 1).flatMap((row): ReturnedRow[] => {
    const ad = adOf(row)
    const name = tidy(row[nameAt ?? row.findIndex((cell) => tidy(cell) !== '')])
    // A report's own sum of its rows is no ad.
    if (!ad && (name === '' || /^(total|الإجمالي|المجموع)/i.test(name) || /^total/i.test(tidy(row.find((cell) => tidy(cell) !== ''))))) return []
    return [{ name: name || ad!.name, cells: row.map(tidy), ...(ad && { ad }) }]
  })
  const found = rows.filter((row) => row.ad)
  const own = new Set(Object.values(HEADS).flatMap(({ length: _length, status: _status, reason: _reason, ...rest }) => Object.values(rest).map(same)))
  const texts = all.filter((at) => found.some(({ cells, ad }) => cells[at] && ad!.texts.some(({ label, words }) => same(words) === same(cells[at]!) || same(label) === same(heads[at]!))))
  /** A column with the studio's own word for an ad that runs, and nothing else, has no news. */
  const saysOnlyRuns = (at: number) => found.every(({ cells }) => !cells[at] || Object.values(RUNS_WORD).includes(cells[at]))
  const isOwn = (at: number) =>
    at === nameAt || saysOnlyRuns(at) || own.has(same(heads[at]!)) || /( length|^طول )/i.test(heads[at]!) || texts.includes(at) || found.some(({ cells, ad }) => cells[at] && same(ad!.leadsTo) === same(cells[at]))
  const columns = all.flatMap((at) => (heads[at] && !isOwn(at) && found.some(({ cells }) => cells[at]) ? [{ at, head: heads[at]! }] : []))
  const says = (at: number) => found.filter(({ cells }) => IS_REFUSED.test(cells[at] ?? '') || IS_ACCEPTED.test(cells[at] ?? '')).length
  const statuses = columns.filter(({ at }) => says(at) > 0).sort((a, b) => Number(STATUS.test(b.head)) - Number(STATUS.test(a.head)) || says(b.at) - says(a.at))
  const status = statuses.find(({ at, head }) => STATUS.test(head) || says(at) === found.filter(({ cells }) => cells[at]).length)?.at ?? null
  const reason = columns.find(({ at, head }) => at !== status && REASON.test(head))?.at ?? null
  return { rows, columns, texts, status, reason, earned: columns.filter(({ at, head }) => at !== status && at !== reason && EARNED.test(head)).map(({ at }) => at) }
}

export interface SheetChoice {
  status: number | null
  reason: number | null
  figures: ReadonlySet<number>
}
export interface AdNews {
  ad: Ad
  refused?: { why: string; words: Refusal['words'] }
  /** It was refused, and the sheet says it is accepted. */
  accepted?: true
  figures: readonly { label: string; was?: string; now: string }[]
  /** The sheet has other words than it went out with or has now: said, and never taken. */
  otherWords: boolean
}
export interface SheetNews {
  news: readonly AdNews[]
  /** Found, and the sheet says of them what the project has. */
  same: readonly Ad[]
  /** Names of the sheet that are no ad's here. */
  unknown: readonly string[]
  /** Ads that have gone out and are not in the sheet. */
  missing: readonly Ad[]
  /** In more than one row, so the studio cannot say which figure is the ad's: none is taken. */
  twice: readonly Ad[]
}

/** What would change, before anything does. */
export function newsIn(project: Holder, { rows, columns, texts }: Returned, choice: SheetChoice, ads: readonly Ad[]): SheetNews {
  const of = new Map<Ad, ReturnedRow[]>()
  for (const row of rows) if (row.ad) of.set(row.ad, [...(of.get(row.ad) ?? []), row])
  const news: AdNews[] = []
  const unchanged: Ad[] = []
  for (const [ad, held] of of) {
    const says = held.map(({ cells }) => (choice.status === null ? '' : (cells[choice.status] ?? '')))
    const at = says.findIndex((said) => IS_REFUSED.test(said))
    const row = held[Math.max(0, at)]!
    const now = refusalNow(project, ad.id)
    const why = (choice.reason === null ? '' : (row.cells[choice.reason] ?? '')).replace(/^-+$/, '')
    const words = refusedWords(project, ad, row)
    const again = now && now.why === why && now.words.every((was) => words.some((one) => one.label === was.label && one.words === was.words))
    const figures = held.length > 1 ? [] : columns.flatMap(({ at: column, head }) => {
      const said = choice.figures.has(column) ? (row.cells[column] ?? '') : ''
      const was = figuresOf(project, ad.id).find(({ label }) => label === head)?.said
      return said && said !== was ? [{ label: head, now: said, ...(was !== undefined && { was }) }] : []
    })
    const one: AdNews = {
      ad,
      ...(at >= 0 && !again && { refused: { why, words } }),
      ...(at < 0 && now && says.some((said) => IS_ACCEPTED.test(said)) && { accepted: true as const }),
      figures,
      otherWords: held.some((each) => otherWordsIn(project, ad, each, texts)),
    }
    if (one.refused || one.accepted || figures.length > 0) news.push(one)
    else unchanged.push(ad)
  }
  const out = namesOut(project, AD_NAMES)
  return {
    // The refused first: they are what needs somebody.
    news: [...news.filter(({ refused }) => refused), ...news.filter(({ refused }) => !refused)],
    same: unchanged,
    unknown: [...new Set(rows.flatMap((row) => (row.ad ? [] : [row.name])))],
    missing: ads.filter((ad) => !of.has(ad) && out[ad.id] !== undefined),
    twice: [...of].filter(([, held]) => held.length > 1).map(([ad]) => ad),
  }
}

/** The words as they last went out to somebody, by the part. */
function wentOutAs(project: Holder, ad: Ad): readonly OutPart[] {
  const holder = holdersOf(project, ad.page).find(({ state }) => state?.parts)
  return holder?.state?.parts?.filter(({ id }) => !id.startsWith('@')) ?? []
}
/** Refused, by hand or by a sheet: the words that were are kept with it. */
export function refusedWords(project: Holder, ad: Ad, { cells }: Pick<ReturnedRow, 'cells'> = { cells: [] }): Refusal['words'] {
  const into = ad.id === ad.page ? null : ad.language
  const sent = wentOutAs(project, ad).flatMap((part) => {
    const words = into === null ? part.words : (part.in?.[into] ?? '')
    return words && !part.letGo ? [{ label: part.label, words }] : []
  })
  const now = ad.texts.map(({ label, words }) => ({ label, words }))
  const inSheet = (words: string) => cells.some((cell) => same(cell) === same(words))
  // The ones the sheet itself has, whichever they are; a sheet of names alone means what was sent.
  return now.filter(({ words }) => inSheet(words)).length > sent.filter(({ words }) => inSheet(words)).length || sent.length === 0 ? now : sent
}
function otherWordsIn(project: Holder, ad: Ad, { cells }: ReturnedRow, texts: readonly number[]): boolean {
  const known = new Set([...ad.texts.map(({ words }) => words), ...wentOutAs(project, ad).flatMap((part) => [part.words, ...Object.values(part.in ?? {})])].map(same))
  return texts.some((at) => cells[at] && !known.has(same(cells[at])))
}

/** What she took from it, each ad by itself, so another change to the same ad stands. */
export function withNews<T extends Holder>(project: T, news: readonly AdNews[], at: string): T {
  let next = project
  for (const { ad, refused, accepted, figures } of news) {
    if (refused || accepted) for (const one of refusalsOf(next, ad.id)) if (!one.over) next = withRefusal(next, ad.id, { ...one, over: at })
    if (refused) next = withRefusal(next, ad.id, { at, ...refused })
    for (const { label, now } of figures) next = withFigure(next, ad.id, label, now, at)
  }
  return next
}
