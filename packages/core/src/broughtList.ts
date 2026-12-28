/**
 * Katib core: A LIST BROUGHT IN (ADR 0261), read from what somebody pasted or a file they chose: a list,
 * one to a line; a page copied whole, the site's own lines among the headlines; a table; a feed.
 *
 * What comes in is other people's text. It is read as text and handed on as text, and an address is
 * kept only where it is `http` or `https`. Nothing here is guessed about what a line means: a line of a
 * copied page is left out for how it is built (too short, a time, the same one again and again), and it
 * is left out in its own place, where the writer can see it and put it back.
 *
 * The rules and what they were tried on: `docs/studio/reference/two-instruments-design-2026-12-27.md`
 * and its `trial/`.
 *
 * Fetched with a count, never at the start (ADR 0129). Pure.
 */
import { foldFinalLetters } from './arabicSpelling'
import type { BroughtLine } from './count'
import { normalizeSearchText } from './searchNormalization'

/** A list, and what its file or feed calls it. */
export interface BroughtList {
  name?: string
  lines: BroughtLine[]
}

/** The words of a line for finding one and for telling two apart: spelt with hamza or without, ة or ه,
 *  ى or ي, with vowels or none, it is one word. */
export const foldLine = (text: string): string =>
  foldFinalLetters(normalizeSearchText(text).text).replaceAll('ؤ', 'و').replaceAll('ئ', 'ي').replaceAll('’', "'").trim()

const CONTROLS = /[\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF\u061C]/g
const LINK = /https?:\/\/[^\s"'<>،]+/i
const wordsIn = (text: string): number => text.split(/\s+/).length

const linesOf = (raw: string): string[] =>
  raw
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((line) => line.replace(CONTROLS, '').trim())
    .filter(Boolean)

/* ---- a page copied whole ------------------------------------------------------------------ */

/** A line that says when: "3 hours ago", "قبل يومين", "22 Dec". */
const WHEN =
  /^(?:(?:about |قبل |منذ )?[\d٠-٩]+\s*(?:minutes?|mins?|hours?|days?|weeks?|months?|m|h|d|دقيقة|دقائق|ساعة|ساعات|يوم|أيام|أسبوع|أسابيع|شهر|أشهر)(?:\s+ago)?|yesterday|today|just now|أمس|اليوم|الآن|(?:قبل|منذ)\s+(?:ساعة|ساعتين|يوم|يومين|أسبوع|أسبوعين|شهر|دقيقة|دقيقتين)|[\d٠-٩]{1,2}\s+\p{L}+(?:\s+[\d٠-٩]{4})?|\p{L}+\s+\d{1,2},?(?:\s+\d{4})?)\.?$/iu
const BY = /^(?:by|بقلم)\s/i

/** Many very short lines among longer ones: a page and not a list. */
function isPage(lines: readonly string[]): boolean {
  const short = lines.filter((line) => wordsIn(line) < 4).length
  return lines.length >= 8 && short > lines.length * 0.3 && short < lines.length * 0.9
}

function pageLines(lines: readonly string[]): BroughtLine[] {
  const times = new Map<string, number>()
  for (const line of lines) times.set(foldLine(line), (times.get(foldLine(line)) ?? 0) + 1)
  return lines.map((line) => {
    const count = wordsIn(line)
    const ofThePage = count < 4 || WHEN.test(line) || (BY.test(line) && count < 7) || (count < 8 && times.get(foldLine(line))! > 2) || (line.includes('·') && count < 9)
    return { ...plainLine(line), ...(ofThePage && { aside: true as const }) }
  })
}

/* ---- a list, one to a line ----------------------------------------------------------------- */

const BULLET = /^\s*(?:[-*•–]|[\d٠-٩]{1,4}[.)-])\s+/

function plainLine(line: string): BroughtLine {
  const address = LINK.exec(line)?.[0]
  const text = line.replace(LINK, '').replace(BULLET, '').replace(/[\s|–-]+$/, '').trim()
  return { text: text || address || line, ...(address && { address }) }
}

/* ---- a table -------------------------------------------------------------------------------- */

/** A table's cells, with quoted ones that hold the separator or a line's end. */
function cellsOf(raw: string, separator: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let cell = ''
  let quoted = false
  const endRow = () => {
    row.push(cell)
    cell = ''
    if (row.some((one) => one.trim())) rows.push(row)
    row = []
  }
  for (let at = 0; at < raw.length; at += 1) {
    const char = raw[at]!
    if (quoted) {
      if (char !== '"') cell += char
      else if (raw[at + 1] === '"') {
        cell += char
        at += 1
      } else quoted = false
    } else if (char === '"' && cell === '') quoted = true
    else if (char === separator) {
      row.push(cell)
      cell = ''
    } else if (char === '\n') endRow()
    else cell += char
  }
  endRow()
  return rows
}

/** The rows, where nearly every line breaks into the same number of cells; Excel in Arabic puts `;`
 *  between them. Commas need more: they are in ordinary writing too. */
function tableIn(raw: string): string[][] | null {
  for (const separator of ['\t', ';', ',']) {
    if (!raw.includes(separator)) continue
    const rows = cellsOf(raw, separator)
    const wide = rows[0]?.length ?? 0
    if (wide < 2 || (separator !== '\t' && rows.length < 2)) continue
    if (rows.filter((row) => row.length === wide || (row.length < wide && row.length > 1)).length < rows.length * 0.9) continue
    if (separator === ',' && !raw.includes('"') && rows.some((row) => row.length !== wide)) continue
    return rows
  }
  return null
}

const FIGURES = /^[\d٠-٩.,٬٫\s$€£/:-]+$/
const HEADING_WORD = /^(?:title|headline|text|name|item|question|content|message|dish|advert|post|العنوان|النص|الاسم|السؤال|الطبق|طبق|الإعلان|المنشور)$/i

/** The first row is the columns' names: each is short, with no figure and no address, and under one
 *  of them is nothing but figures, or addresses, or something far longer than its name. */
function headed(rows: readonly string[][]): boolean {
  const [first, ...rest] = rows
  if (!first || rest.length < 2 || first.some((cell) => !cell.trim() || cell.length > 30 || /[\d٠-٩]|https?:/.test(cell))) return false
  if (first.some((cell) => HEADING_WORD.test(cell.trim()))) return true
  return first.some((name, column) => {
    const under = rest.map((row) => (row[column] ?? '').trim()).filter(Boolean)
    if (under.length === 0) return false
    const plain = under.filter((cell) => FIGURES.test(cell) || LINK.test(cell)).length > under.length * 0.8
    return plain || under.reduce((sum, cell) => sum + cell.length, 0) / under.length > name.length * 3
  })
}

function tableLines(rows: readonly string[][]): BroughtLine[] {
  const columns = [...rows[0]!.keys()]
  const hasHead = headed(rows)
  const body = hasHead ? rows.slice(1) : rows
  const cells = (column: number) => body.map((row) => (row[column] ?? '').trim()).filter(Boolean)
  const link = columns.find((column) => cells(column).filter((cell) => LINK.test(cell)).length > body.length * 0.6)
  // The column with the most to read, whose cells differ and are not figures, is the examples.
  const weight = (column: number): number => {
    const held = cells(column)
    if (column === link || held.length === 0) return -1
    const long = held.reduce((sum, cell) => sum + Math.min(cell.length, 160), 0) / held.length
    return long * (0.3 + new Set(held).size / held.length) * (1 - held.filter((cell) => FIGURES.test(cell)).length / held.length)
  }
  const best = columns.reduce((a, b) => (weight(b) > weight(a) ? b : a))
  // Of the others, the one with the most to read says who it is from: a name, a shop.
  const others = columns.filter((column) => column !== best && weight(column) > 0 && cells(column).every((cell) => cell.length <= 60))
  const who = others.length > 0 ? others.reduce((a, b) => (weight(b) > weight(a) ? b : a)) : undefined
  return rows.flatMap((row, at): BroughtLine[] => {
    const text = (row[best] ?? '').replace(/\s+/g, ' ').trim()
    const address = link === undefined ? undefined : LINK.exec(row[link] ?? '')?.[0]
    const from = who === undefined ? '' : (row[who] ?? '').replace(/\s+/g, ' ').trim()
    return text ? [{ text, ...(from && { from }), ...(address && { address }), ...(hasHead && at === 0 && { aside: true as const }) }] : []
  })
}

/* ---- a feed --------------------------------------------------------------------------------- */

const NAMED: Readonly<Record<string, string>> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' }
const plain = (xml: string): string =>
  xml
    .replace(/<!\[CDATA\[|\]\]>/g, '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&(?:#x([\da-f]{1,6})|#(\d{1,7})|(\w{2,6}));/gi, (whole, hex?: string, number?: string, name?: string) => {
      const point = hex ? parseInt(hex, 16) : Number(number)
      return name ? (NAMED[name.toLowerCase()] ?? whole) : point > 0 && point <= 0x10ffff ? String.fromCodePoint(point) : ''
    })
    .replace(CONTROLS, '')
    .replace(/\s+/g, ' ')
    .trim()

function feedIn(raw: string): BroughtList | null {
  if (!/<(?:rss|feed|rdf)[\s:>]/i.test(raw.slice(0, 1000))) return null
  const inside = (xml: string, tag: string) => plain(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`, 'i').exec(xml)?.[1] ?? '')
  const items = [...raw.matchAll(/<(item|entry)[\s>][\s\S]*?<\/\1>/gi)].map(([xml]) => xml)
  const name = inside(raw.slice(0, raw.search(/<(?:item|entry)[\s>]/i)), 'title')
  const lines = items.flatMap((xml): BroughtLine[] => {
    const from = inside(xml, 'source')
    const title = inside(xml, 'title')
    // Google sets the paper's name after the headline, and gives it apart as well.
    const text = from && title.endsWith(from) ? title.slice(0, -from.length).replace(/\s[-–]\s*$/, '') : title
    const address = LINK.exec(inside(xml, 'link') || (/<link[^>]*href="([^"]+)"/i.exec(xml)?.[1] ?? ''))?.[0]
    return text ? [{ text, ...(from && { from }), ...(address && { address }) }] : []
  })
  return { ...(name && { name }), lines }
}

/* ---- any of them ---------------------------------------------------------------------------- */

export function readBroughtList(raw: string): BroughtList {
  const feed = feedIn(raw)
  if (feed) return feed
  const text = raw.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n')
  const lines = linesOf(text)
  if (isPage(lines)) return { lines: pageLines(lines) }
  const table = tableIn(text.trim())
  return { lines: table ? tableLines(table) : lines.map(plainLine) }
}

/** Which lines of a list have these words in them. */
export function linesWith(lines: readonly { id: string; text: string }[], words: string): ReadonlySet<string> {
  const looked = foldLine(words)
  return new Set(looked ? lines.filter(({ text }) => foldLine(text).includes(looked)).map(({ id }) => id) : [])
}
