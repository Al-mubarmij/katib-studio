/**
 * Katib core: WHAT IS LIVE, SET AGAINST WHAT WAS APPROVED (ADR 0259 point 3). The live words are a text the writer
 * pasted in; the approved ones are what the last yes to each part of the page was given for, and a part nobody
 * answered is as the page has it. Line by line, in the order of what is live.
 *
 * WHAT IS THE SAME though it is written another way: digits of either family, a straight mark for a curly one, a
 * line the site sets in capitals, spaces, and the marks that only turn a line.
 *
 * WHAT IS NOT ON THE PAGE AT ALL, a site's menu and its foot, is marked like any words nobody approved, and is
 * offered to the page only where it stands among words that are of it. A part none of whose lines are there is
 * named once, and its words are not listed: what was pasted may be one part. Nothing is scored. Pure.
 */
import { answersBySection, bothReadings, writtenSections, type Standing, type Stretch } from './answers'
import { updateSection, type StudioDocument } from './document'
import { foldDigitsToWestern } from './numerals'
import type { Format } from './types'

/** One change to the page: words of one part put in the place of others. */
export interface TakeLive {
  sectionId: string
  start: number
  end: number
  was: string
  words: string
}
export type LiveRow =
  /** As it was approved, or a line of the page's own names. */
  | { is: 'same'; words: string }
  /** Otherwise than approved; `take` where the page still says what was approved. */
  | { is: 'changed'; live: Stretch[]; approved: Stretch[]; by: Standing | null; take: TakeLive | null }
  /** Live, and nobody approved it. */
  | { is: 'added'; words: string; take: TakeLive | null }
  /** Approved, and not live. */
  | { is: 'gone'; words: string; by: Standing | null; take: TakeLive | null }
  /** A part with none of its lines there. */
  | { is: 'absent'; sectionId: string }

const plain = (words: string) => foldDigitsToWestern(words.normalize('NFC')).replace(/[\u200B-\u200F\u202A-\u202E\u2060-\u2069\u061C\uFEFF]/gu, '').replace(/[‘’ʼ]/gu, "'").replace(/[“”]/gu, '"').replace(/٬/gu, ',').replace(/٫/gu, '.')
const isLoud = (words: string) => /\p{Lu}{2}/u.test(words) && !/\p{Ll}/u.test(words)
/** A line as it is told from another. */
const asOne = (line: string, loud: boolean) => (loud ? plain(line).toLowerCase() : plain(line)).split(/\s+/u).filter(Boolean)

interface Line {
  text: string
  words: string[]
  loud: string[]
}
interface Approved extends Line {
  section: number
  /** A part's own name, which a page may show or not. */
  name: boolean
}
const lineOf = (text: string): Line => ({ text, words: asOne(text, false), loud: asOne(text, true) })
const linesOf = (text: string): string[] => text.split(/\r?\n/u).map((line) => line.trim()).filter((line) => plain(line).trim() !== '')

/** How much of two lines is the same words, of 1. */
function alike(live: Line, approved: Approved): number {
  const [a, b] = isLoud(live.text) ? [live.loud, approved.loud] : [live.words, approved.words]
  if (a.length === b.length && a.every((word, at) => word === b[at])) return 1
  if (approved.name) return 0
  const left = new Map<string, number>()
  for (const word of a) left.set(word, (left.get(word) ?? 0) + 1)
  let both = 0
  for (const word of b) {
    const some = left.get(word) ?? 0
    if (some > 0) {
      both += 1
      left.set(word, some - 1)
    }
  }
  return (2 * both) / (a.length + b.length)
}
const LEAST = 0.5
const MOST_PAIRS = 1_000_000

/** Which line of the one is which of the other: the most alike, each once and both in order. */
function paired(live: readonly Line[], approved: readonly Approved[]): (number | null)[] {
  const n = live.length
  const m = approved.length
  if (n * m > MOST_PAIRS) return live.map(() => null)
  const width = m + 1
  const best = new Float64Array((n + 1) * width)
  const like = new Float64Array(n * m)
  for (let i = n - 1; i >= 0; i -= 1)
    for (let j = m - 1; j >= 0; j -= 1) {
      const same = alike(live[i]!, approved[j]!)
      like[i * m + j] = same
      best[i * width + j] = Math.max(best[(i + 1) * width + j]!, best[i * width + j + 1]!, same >= LEAST ? same + best[(i + 1) * width + j + 1]! : 0)
    }
  const pairs: (number | null)[] = live.map(() => null)
  for (let i = 0, j = 0; i < n && j < m; ) {
    const same = like[i * m + j]!
    if (same >= LEAST && best[i * width + j] === same + best[(i + 1) * width + j + 1]!) {
      pairs[i] = j
      i += 1
      j += 1
    } else if (best[i * width + j] === best[(i + 1) * width + j]) i += 1
    else j += 1
  }
  // One line of each left between two that are found: the one stands for the other, whatever it says.
  for (let i = 0; i < n; i += 1) {
    if (pairs[i] !== null) continue
    let end = i
    while (end < n && pairs[end] === null) end += 1
    if (end - i === 1 && i > 0 && end < n) {
      const between = approved.slice(pairs[i - 1]! + 1, pairs[end]!).flatMap(({ name }, at) => (name ? [] : [pairs[i - 1]! + 1 + at]))
      if (between.length === 1) pairs[i] = between[0]!
    }
    i = end
  }
  return pairs
}

/** The line in the page's own words, the first from `after` on. */
function placeOf(doc: StudioDocument, sectionId: string, line: string, words: string, whole = false): TakeLive | null {
  const body = doc.sections.find(({ id }) => id === sectionId)?.body ?? ''
  let at = 0
  for (const one of body.split('\n')) {
    if (one.trim() === line) {
      const start = whole ? at : at + one.indexOf(line)
      const end = whole ? Math.min(at + one.length + 1, body.length) : start + line.length
      // The last line goes with the break before it.
      const from = whole && end === body.length && start > 0 ? start - 1 : start
      return { sectionId, start: from, end, was: body.slice(from, end), words }
    }
    at += one.length + 1
  }
  return null
}

export function liveAgainstApproved(doc: StudioDocument, live: string, format?: Pick<Format, 'structureTemplate'>): LiveRow[] {
  const answers = new Map(answersBySection(doc, format as Format | undefined).map(({ section, answers }) => [section.id, answers.find(({ is }) => is !== 'change') ?? null]))
  const parts = writtenSections(doc).map(({ id, title, body }) => {
    const by = answers.get(id) ?? null
    return { id, by, title: by?.was.title ?? title, body: by?.was.body ?? body }
  })
  const approved = parts.flatMap(({ title, body }, section): Approved[] => [
    ...linesOf(title).map((text) => ({ ...lineOf(text), section, name: true })),
    ...linesOf(body).map((text) => ({ ...lineOf(text), section, name: false })),
  ])
  const lines = linesOf(live).map(lineOf)
  const pairs = paired(lines, approved)
  const found = new Set(pairs.flatMap((at) => (at === null || approved[at]!.name ? [] : [approved[at]!.section])))
  const [first, last] = [pairs.findIndex((at) => at !== null), pairs.findLastIndex((at) => at !== null)]

  const rows: LiveRow[] = []
  /** Named after everything that is live. */
  const absent: LiveRow[] = []
  const named = new Set<number>()
  let next = 0
  /** The line of the page that the last row was about, after which words that were added would go. */
  let anchor: { sectionId: string; line: string } | null = null
  const upTo = (end: number) => {
    for (; next < end; next += 1) {
      const { section, name, text } = approved[next]!
      const { id, by } = parts[section]!
      if (found.has(section)) {
        if (!name) rows.push({ is: 'gone', words: text, by, take: placeOf(doc, id, text, '', true) })
      } else if (!named.has(section)) {
        named.add(section)
        absent.push({ is: 'absent', sectionId: id })
      }
    }
  }
  lines.forEach(({ text }, i) => {
    const at = pairs[i]
    if (at === null || at === undefined) {
      // What is gone from here is read before what came in its place.
      if (i > 0 && pairs[i - 1] !== null) upTo(pairs.slice(i).find((one) => one !== null) ?? approved.length)
      const after = anchor && i > first && i < last ? placeOf(doc, anchor.sectionId, anchor.line, '') : null
      const body = after && doc.sections.find(({ id }) => id === after.sectionId)!.body
      rows.push({ is: 'added', words: text, take: after && !linesOf(body!).some((line) => line === text) ? { ...after, start: after.end, was: '', words: `\n${text}` } : null })
      return
    }
    upTo(at)
    next = at + 1
    const { section, text: was, name } = approved[at]!
    const { id, by } = parts[section]!
    if (!name) anchor = { sectionId: id, line: was }
    if (name || alike(lines[i]!, approved[at]!) === 1) return void rows.push({ is: 'same', words: text })
    const loud = isLoud(text)
    const said = bothReadings(was, text, (word) => (loud ? plain(word).toLowerCase() : plain(word)))
    rows.push({ is: 'changed', live: said.after, approved: said.before, by, take: placeOf(doc, id, was, text) })
    // Once it is in the page, what comes after it goes after it.
    if (!placeOf(doc, id, was, '')) anchor = { sectionId: id, line: text }
  })
  upTo(approved.length)
  return [...rows, ...absent]
}

/** The live words in the page; the same page where it no longer says what they were set against. */
export function takingLive(doc: StudioDocument, { sectionId, start, end, was, words }: TakeLive): StudioDocument {
  const body = doc.sections.find(({ id }) => id === sectionId)?.body
  return body === undefined || body.slice(start, end) !== was ? doc : updateSection(doc, sectionId, { body: body.slice(0, start) + words + body.slice(end) })
}
