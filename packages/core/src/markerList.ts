/**
 * THE EDITOR'S MARKERS, READ FROM A LIST (ADR 0238 P-4a; `patterns/chapters.md`): a file an audio
 * or a video program writes, or lines somebody typed, and which chapter each line is.
 *
 * ANY LINE WITH A TIME AND A NAME IS READ. What is known of each program (its sources are in
 * `reference/podcast-episode-page-2026-12-26.md`, part h) is only how its line is divided:
 *   · Audacity: start, end and name parted by tabs, the times in seconds ("72.000000");
 *   · Audition and Premiere: columns with a heading, the name before the time, in tabs or commas,
 *     and Premiere's file in UTF-16;
 *   · Descript, Transistor, YouTube and a person: the time, then the name, with or without
 *     brackets, a number or a dash, or the name first and the time last.
 *
 * A MARKER FITS the chapter with the same title. Those left fit in order, when there are as many
 * of them as chapters left. A line a program named itself, a word and a number, fits nothing: one
 * Arabic network's feed gave its listeners "Marker 01" (ADR 0238 point 6).
 *
 * Pure. Fetched with its window.
 */
import { readTime } from './chapters'
import { MAX_PLANNED_SECONDS } from './plannedLength'
import { foldDigitsToWestern } from './numerals'
import { normalizeSearchText } from './searchNormalization'

export interface Marker {
  /** Seconds from the start of the file. */
  time: number
  /** As the list has it; empty where it has none. */
  name: string
}

/** The text of a chosen file: UTF-8, or UTF-16 where its first bytes, or its empty ones, say so. */
export function decodeList(bytes: Uint8Array): string {
  const [a, b] = bytes
  const wide = a === 0xff && b === 0xfe ? 'utf-16le' : a === 0xfe && b === 0xff ? 'utf-16be' : bytes.length > 3 && bytes[0] !== 0 && bytes[1] === 0 && bytes[3] === 0 ? 'utf-16le' : 'utf-8'
  return new TextDecoder(wide).decode(bytes)
}

const MARKS = /[\ufeff\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069]/g
const TIME = String.raw`\d{1,3}(?:[:;]\d{2}){1,3}(?:[.,]\d{1,6})?`
/** What stands between a time and a name: a bracket, a dash, a colon, a bar. */
const APART = String.raw`[\s\])}>|:،,;.–—-]*`
/** At the start of a line, after a bullet or the line's own number. */
const LEADS = new RegExp(String.raw`^\s*(?:(?:\d{1,3}[.)]|[-–—•*#])\s+)?[[({<]?\s*(${TIME})(?!\d|[:;]\d)`)
/** The end of a range, "00:00 - 01:12", is not a name. */
const RANGE = new RegExp(String.raw`^\s*(?:-->|->|→|[-–—])\s*${TIME}(?!\d|[:;]\d)`)
const TRAILS = new RegExp(String.raw`(?:^|[\s[({|–—-])(${TIME})\s*[\])}]?\s*$`)
const SECONDS = /^\d+[.,]\d+$/

const NAME = /^(?:marker name|name|title|marker|chapter|label)$/i
const START = /^(?:start|in|time|start time|timecode|timestamp|position)$/i

const seconds = (cell: string): number | null => {
  const at = Number(foldDigitsToWestern(cell).trim().replace(',', '.'))
  return at <= MAX_PLANNED_SECONDS ? at : null
}
const tidy = (name: string): string => name.replace(/\s+/g, ' ').trim()

/** The cells of a line parted by commas, with quotes round one that holds a comma. */
function commaCells(line: string): string[] {
  const cells = ['']
  let quoted = false
  for (let at = 0; at < line.length; at += 1) {
    const letter = line[at]!
    if (letter === '"' && quoted && line[at + 1] === '"') {
      cells[cells.length - 1] += '"'
      at += 1
    } else if (letter === '"' && (quoted || cells.at(-1)!.trim() === '')) quoted = !quoted
    else if (letter === ',' && !quoted) cells.push('')
    else cells[cells.length - 1] += letter
  }
  return cells
}

const cellsOf = (line: string): string[] => (line.includes('\t') ? line.split('\t').map((cell) => cell.replace(/^\s*"(.*)"\s*$/, '$1')) : commaCells(line)).map((cell) => cell.trim())

/** A line in cells, one of them a time and nothing else. */
function fromCells(cells: readonly string[], columns: { name: number; start: number; note: number } | null): Marker | null {
  if (cells.length < 2) return null
  if (columns) {
    const time = readTime(cells[columns.start] ?? '')
    return time === null ? null : { time, name: tidy(cells[columns.name] || cells[columns.note] || '') }
  }
  // Audacity's two times in seconds, the second the end of what is marked.
  if (SECONDS.test(foldDigitsToWestern(cells[0]!)) && SECONDS.test(foldDigitsToWestern(cells[1]!))) {
    const time = seconds(cells[0]!)
    return time === null ? null : { time, name: tidy(cells.slice(2).join(' ')) }
  }
  const at = cells.findIndex((cell) => readTime(cell) !== null)
  if (at === -1) return null
  const before = cells.slice(0, at).find(Boolean)
  const after = cells.slice(at + 1).filter((cell) => readTime(cell) === null)
  return { time: readTime(cells[at]!)!, name: tidy(before ?? after.join(', ')) }
}

/** A line of words, with its time first or last. */
function fromWords(line: string): Marker | null {
  // Digits fold one for one, so a place in the folded line is the same place in the line.
  const folded = foldDigitsToWestern(line)
  const first = LEADS.exec(folded)
  if (first) {
    const time = readTime(first[1]!)
    if (time === null) return null
    let at = first[0].length
    const range = RANGE.exec(folded.slice(at).replace(/^[\])}>]/, ' '))
    if (range) at += range[0].length
    return { time, name: tidy(line.slice(at).replace(new RegExp(`^${APART}`), '')) }
  }
  const last = TRAILS.exec(folded)
  const time = last && readTime(last[1]!)
  if (!last || time === null) return null
  return { time: time!, name: tidy(line.slice(0, last.index).replace(/[\s|:،,;–—-]+$/, '')) }
}

/** Every marker of a list, in the order of their times; none where no line has a time. */
export function readMarkers(list: string): Marker[] {
  const markers: Marker[] = []
  let columns: { name: number; start: number; note: number } | null = null
  for (const raw of list.replace(MARKS, '').split(/\r\n|[\n\r\u2028\u2029]/)) {
    if (raw.trim() === '') continue
    const cells = cellsOf(raw)
    const start = cells.findIndex((cell) => START.test(cell))
    const name = cells.findIndex((cell) => NAME.test(cell))
    if (start !== -1 && name !== -1) {
      columns = { name, start, note: cells.findIndex((cell) => /^description$/i.test(cell)) }
      continue
    }
    const marker = fromCells(cells, columns) ?? fromWords(raw)
    if (marker) markers.push(marker)
  }
  return markers.map((marker, at) => ({ marker, at })).sort((a, b) => a.marker.time - b.marker.time || a.at - b.at).map(({ marker }) => marker)
}

/** A line a program named itself: a word and a number, a number alone, or nothing. */
const UNNAMED = /^(?:\p{L}+[\s_#-]*)?\d*$/u
export const isUnnamed = (name: string): boolean => {
  const text = foldDigitsToWestern(name).trim()
  return UNNAMED.test(text) && (text === '' || /\d$/.test(text))
}

const same = (title: string): string => normalizeSearchText(tidy(foldDigitsToWestern(title))).text

/** Which chapter each marker is, by its id, or null for one not used. */
export function matchMarkers(markers: readonly Marker[], chapters: readonly { id: string; title: string }[]): (string | null)[] {
  const left = [...chapters]
  const fits: (string | null)[] = markers.map(({ name }) => {
    const at = name === '' ? -1 : left.findIndex(({ title }) => same(title) === same(name))
    return at === -1 ? null : left.splice(at, 1)[0]!.id
  })
  const rest = markers.flatMap(({ name }, at) => (fits[at] === null && !isUnnamed(name) ? [at] : []))
  if (rest.length !== left.length) return fits
  const all = [...fits]
  rest.forEach((at, place) => (all[at] = left[place]!.id))
  // Fitted by count alone, they are a guess: kept only where it leaves every chapter in its place.
  const places = all.flatMap((id) => (id === null ? [] : [chapters.findIndex((chapter) => chapter.id === id)]))
  return places.every((place, at) => at === 0 || place > places[at - 1]!) ? all : fits
}
