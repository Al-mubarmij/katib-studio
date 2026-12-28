/**
 * Katib core: AN EXCEL WORKBOOK READ (ADR 0259 point 4), from the parts of its own package (ECMA-376,
 * SpreadsheetML; Strict and Transitional alike, so a tag is known by its local name). The caller opens the
 * package and hands each part over as text; nothing here touches a file, the page or the network.
 *
 * A cell reads as the file shows it, where the file says how: its number format is applied for figures,
 * days and hours, and a format not known here leaves the figure plain. A day whose form the reader's own
 * computer decides (Excel's "Short Date") is written year-month-day. A formula gives the result last worked
 * out. A cell merged down a column is the value of every row it covers; one merged across stands once,
 * where it begins. Rows and columns the sheet hides are read, since a filter left on is what hides them; a
 * sheet that is hidden is not.
 *
 * Fetched with a table, never at the start (ADR 0129). Pure.
 */
import type { SheetRows } from './sourceTable'

/** The table is over what a material keeps. */
export class TableTooLong extends Error {}
/** The parts are not a workbook's. */
export class NotAWorkbook extends Error {}

export interface TableLimits {
  rows: number
  columns: number
  /** Characters in all the cells. */
  characters: number
}

/* ---- the XML, one pass, no tree ----------------------------------------------------------- */

const NAMED: Readonly<Record<string, string>> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }
const plain = (text: string): string =>
  text.includes('&')
    ? text.replace(/&(?:#x([\da-f]{1,6})|#(\d{1,7})|(amp|lt|gt|quot|apos));/gi, (whole, hex?: string, number?: string, name?: string) => {
        if (name) return NAMED[name.toLowerCase()]!
        const point = hex ? parseInt(hex, 16) : Number(number)
        return point > 0 && point <= 0x10ffff ? String.fromCodePoint(point) : whole
      })
    : text

interface Reading {
  open?: (tag: string, attributes: string) => void
  close?: (tag: string) => void
  text?: (text: string) => void
}

const local = (name: string): string => name.slice(name.indexOf(':') + 1)

/** Where a tag that begins at `from` ends: a `>` inside a quoted value is not its end. */
function tagEnd(xml: string, from: number): number {
  let end = xml.indexOf('>', from)
  for (;;) {
    if (end < 0) return -1
    let quote = ''
    for (let at = from; at < end; at += 1) {
      const char = xml[at]!
      if (quote) {
        if (char === quote) quote = ''
      } else if (char === '"' || char === "'") quote = char
    }
    if (!quote) return end
    end = xml.indexOf('>', end + 1)
  }
}

function read(xml: string, { open, close, text }: Reading): void {
  let at = 0
  while (at < xml.length) {
    const tag = xml.indexOf('<', at)
    if (tag < 0) return
    if (tag > at) text?.(plain(xml.slice(at, tag)))
    if (xml.startsWith('<![CDATA[', tag)) {
      const end = xml.indexOf(']]>', tag)
      text?.(xml.slice(tag + 9, end < 0 ? xml.length : end))
      at = end < 0 ? xml.length : end + 3
      continue
    }
    if (xml.startsWith('<!--', tag)) {
      const end = xml.indexOf('-->', tag)
      at = end < 0 ? xml.length : end + 3
      continue
    }
    const end = tagEnd(xml, tag)
    if (end < 0) return
    at = end + 1
    const first = xml[tag + 1]
    if (first === '?' || first === '!') continue
    if (first === '/') {
      close?.(local(xml.slice(tag + 2, end).trim()))
      continue
    }
    const alone = xml[end - 1] === '/'
    const inside = xml.slice(tag + 1, alone ? end - 1 : end)
    const space = inside.search(/\s/)
    const name = local(space < 0 ? inside : inside.slice(0, space))
    open?.(name, space < 0 ? '' : inside.slice(space))
    if (alone) close?.(name)
  }
}

const finders = new Map<string, RegExp>()
function attribute(attributes: string, name: string): string | null {
  let finder = finders.get(name)
  if (!finder) finders.set(name, (finder = new RegExp(`\\s(?:[\\w.-]+:)?${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`)))
  const found = finder.exec(attributes)
  return found ? plain(found[1] ?? found[2] ?? '') : null
}

/* ---- the package: which part is which ------------------------------------------------------ */

type Part = (path: string) => Promise<string | null>
interface Related {
  type: string
  path: string
}

/** What a part names beside it (`_rels/<part>.rels`), by id. */
async function relatedTo(path: string, part: Part): Promise<Map<string, Related>> {
  const slash = path.lastIndexOf('/') + 1
  const folder = path.slice(0, slash)
  const found = new Map<string, Related>()
  read((await part(`${folder}_rels/${path.slice(slash)}.rels`)) ?? '', {
    open: (tag, attributes) => {
      const [id, target] = [attribute(attributes, 'Id'), attribute(attributes, 'Target')]
      if (tag !== 'Relationship' || !id || !target || attribute(attributes, 'TargetMode') === 'External') return
      const steps: string[] = []
      for (const step of (target.startsWith('/') ? target : `${folder}${target}`).split('/')) {
        if (step === '..') steps.pop()
        else if (step && step !== '.') steps.push(step)
      }
      found.set(id, { type: (attribute(attributes, 'Type') ?? '').replace(/^.*\//, ''), path: steps.join('/') })
    },
  })
  return found
}

/* ---- how a figure is shown ------------------------------------------------------------------ */

const DAY = 'yyyy-mm-dd'
const BUILT_IN: Readonly<Record<number, string>> = {
  1: '0', 2: '0.00', 3: '#,##0', 4: '#,##0.00', 9: '0%', 10: '0.00%', 14: DAY, 15: 'd-mmm-yy', 16: 'd-mmm', 17: 'mmm-yy',
  18: 'h:mm AM/PM', 19: 'h:mm:ss AM/PM', 20: 'h:mm', 21: 'h:mm:ss', 22: `${DAY} h:mm`, 37: '#,##0;-#,##0', 38: '#,##0;-#,##0',
  39: '#,##0.00;-#,##0.00', 40: '#,##0.00;-#,##0.00', 45: 'mm:ss', 46: '[h]:mm:ss', 47: 'mm:ss',
  ...Object.fromEntries([27, 28, 29, 30, 31, 36, 50, 51, 52, 53, 54, 57, 58].map((id) => [id, DAY])),
}

/** A figure with no format: as Excel's General has it, without the binary tail of a decimal. */
export const plainFigure = (value: number): string => String(Number(value.toPrecision(15)))

/** One piece of a format: words shown as they are, or the code letters between them. */
interface Piece {
  words?: string
  code?: string
}

function piecesOf(section: string): Piece[] {
  const pieces: Piece[] = []
  const add = (kind: 'words' | 'code', text: string) => {
    const last = pieces[pieces.length - 1]
    if (last?.[kind] !== undefined) last[kind] += text
    else pieces.push({ [kind]: text })
  }
  for (let at = 0; at < section.length; at += 1) {
    const char = section[at]!
    if (char === '"') {
      const end = section.indexOf('"', at + 1)
      add('words', section.slice(at + 1, end < 0 ? section.length : end))
      at = end < 0 ? section.length : end
    } else if (char === '\\') add('words', section[(at += 1)] ?? '')
    else if (char === '_') {
      at += 1
      add('words', ' ')
    } else if (char === '*') at += 1
    else if (char === '[') {
      const end = section.indexOf(']', at)
      const inside = section.slice(at + 1, end < 0 ? section.length : end)
      if (/^(?:h+|m+|s+)$/i.test(inside)) pieces.push({ code: `[${inside.toLowerCase()}]` })
      else if (inside.startsWith('$')) add('words', inside.slice(1).replace(/-[\da-f]*$/i, ''))
      at = end < 0 ? section.length : end
    } else if (/[-+()$€£¥:/ \u00A0]/.test(char)) add('words', char)
    else add('code', char)
  }
  return pieces
}

/** The format's own sections, apart at each `;` that is not among quoted words. */
function sectionsOf(format: string): string[] {
  const sections = ['']
  let quoted = false
  for (let at = 0; at < format.length; at += 1) {
    const char = format[at]!
    if (char === '\\') {
      sections[sections.length - 1] += char + (format[(at += 1)] ?? '')
      continue
    }
    if (char === '"') quoted = !quoted
    if (char === ';' && !quoted) sections.push('')
    else sections[sections.length - 1] += char
  }
  return sections
}

const two = (figure: number): string => String(figure).padStart(2, '0')

/** A day and an hour, as this section writes them; null where it writes something else too. */
function asDay(serial: number, section: string, from1904: boolean): string | null {
  const seconds = Math.round(serial * 86400)
  if (seconds < 0) return null
  const days = Math.floor(seconds / 86400) + (from1904 ? 1462 : 0)
  // Excel's first calendar has a 29 February 1900, so the days before it stand one behind.
  const day = new Date(Date.UTC(1899, 11, 30 + days + (days < 60 ? 1 : 0)))
  const [hour, minute, second] = [Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60]
  const locale = parseInt(/\[\$[^\]-]*-([\da-f]+)\]/i.exec(section)?.[1] ?? '409', 16) % 1024 === 1 ? 'ar' : 'en'
  const named = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' }).format(day)
  const pieces = piecesOf(section.replace(/am\/pm|a\/p/gi, '~'))
  const parts = pieces.flatMap(({ words, code }): Piece[] => (words !== undefined ? [{ words }] : code!.startsWith('[') ? [{ code: code! }] : (code!.match(/([a-z~])\1*|[^a-z~]+/gi) ?? []).map((each) => ({ code: each.toLowerCase() }))))
  const half = parts.some(({ code }) => code === '~')
  let shown = ''
  for (const [at, { words, code }] of parts.entries()) {
    if (words !== undefined) {
      shown += words
      continue
    }
    const near = (step: number) => {
      for (let to = at + step; parts[to]; to += step) if (parts[to]!.code && /[a-z]/.test(parts[to]!.code!)) return parts[to]!.code!
      return ''
    }
    const long = code!.length
    if (code === '~') shown += locale === 'ar' ? (hour < 12 ? 'ص' : 'م') : hour < 12 ? 'AM' : 'PM'
    else if (code!.startsWith('[')) {
      const whole = Math.floor(seconds / (code![1] === 'h' ? 3600 : code![1] === 'm' ? 60 : 1))
      shown += String(whole).padStart(long - 2, '0')
    } else if (code![0] === 'y') shown += long > 2 ? day.getUTCFullYear() : two(day.getUTCFullYear() % 100)
    else if (code![0] === 'd') shown += long === 1 ? day.getUTCDate() : long === 2 ? two(day.getUTCDate()) : named({ weekday: long === 3 ? 'short' : 'long' })
    else if (code![0] === 'h') {
      const said = half ? hour % 12 || 12 : hour
      shown += long === 1 ? said : two(said)
    } else if (code![0] === 's') shown += long === 1 ? second : two(second)
    else if (code![0] === 'm') {
      if (/^\[?h/.test(near(-1)) || /^\[?s/.test(near(1))) shown += long === 1 ? minute : two(minute)
      else shown += long === 1 ? day.getUTCMonth() + 1 : long === 2 ? two(day.getUTCMonth() + 1) : named({ month: long === 3 ? 'short' : 'long' })
    } else if (/^[.,]0*$/.test(code!)) shown += code === ',' || code === '.' ? code : ''
    else if (!/^[0@]+$/.test(code!)) return null
  }
  return shown.trim()
}

/** A figure, as this section writes it; null where the section is not of these. */
function asFigure(value: number, section: string): string | null {
  const pieces = piecesOf(section)
  const codes = pieces.filter(({ code }) => code !== undefined && code !== '%')
  if (codes.length !== 1) return codes.length === 0 ? pieces.map(({ words }) => words ?? '%').join('').trim() : null
  const code = codes[0]!.code!
  const [, digits, percent] = /^([#0?,]*(?:\.[#0?]*,*)?)(%*)$/.exec(code) ?? []
  if (digits === undefined) return null
  const percents = percent!.length + pieces.filter((piece) => piece.code === '%').length
  // Commas after the last figure divide by a thousand each.
  const scale = /,*$/.exec(digits)![0].length
  const [whole, after = ''] = digits.slice(0, digits.length - scale).split('.') as [string, string?]
  const scaled = (value * 100 ** percents) / 1000 ** scale
  const least = after.replace(/[#?]+$/, '').length
  let [figure, decimals = ''] = Number(plainFigure(scaled)).toFixed(Math.min(after.length, 20)).split('.') as [string, string?]
  while (decimals.length > least && decimals.endsWith('0')) decimals = decimals.slice(0, -1)
  figure = figure.padStart(whole.replace(/[^0]/g, '').length, '0')
  if (figure === '0' && !whole.includes('0')) figure = ''
  if (/[#0?],+[#0?]/.test(whole)) figure = figure.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  const said = figure + (decimals && `.${decimals}`) + percent
  return pieces.map((piece) => (piece === codes[0] ? said : (piece.words ?? piece.code))).join('').trim()
}

/** A figure or a day as its number format shows it. */
export function shownFigure(value: number, format: string | undefined, from1904 = false): string {
  if (!format || !Number.isFinite(value) || /^general$/i.test(format) || format === '@') return plainFigure(value)
  if (/^\[\$-F800\]/i.test(format)) return asDay(value, DAY, from1904) ?? plainFigure(value)
  if (/^\[\$-F400\]/i.test(format)) return asDay(value, 'h:mm:ss', from1904) ?? plainFigure(value)
  const sections = sectionsOf(format)
  if (sections.some((section) => /\[[<>=]/.test(section))) return plainFigure(value)
  const own = value < 0 && sections.length > 1 ? 1 : value === 0 && sections.length > 2 ? 2 : 0
  const section = sections[own]!
  const bare = section.replace(/"[^"]*"|\\.|_.|\*.|\[(?!h|m|s)[^\]]*\]/gi, '')
  if (/[ymdhs]/i.test(bare) && !/general/i.test(bare)) return asDay(value, section, from1904) ?? plainFigure(value)
  if (/general/i.test(bare)) return section.replace(/"([^"]*)"/g, '$1').replace(/\[[^\]]*\]/g, '').replace(/general/i, plainFigure(own === 1 ? -value : value))
  const shown = asFigure(own === 1 ? -value : Math.abs(value), section)
  if (shown === null) return plainFigure(value)
  return value < 0 && own === 0 && shown !== '' && /[1-9]/.test(shown) ? `-${shown}` : shown
}

/* ---- the sheets ------------------------------------------------------------------------------ */

/** Excel writes a character XML cannot hold as `_x000D_`. */
const unescaped = (text: string): string => text.replace(/_x([\da-f]{4})_/gi, (_, hex: string) => String.fromCharCode(parseInt(hex, 16)))

function sharedStrings(xml: string): string[] {
  const strings: string[] = []
  let held = ''
  let within = false
  let sounds = 0
  read(xml, {
    open: (tag) => {
      if (tag === 'si') held = ''
      else if (tag === 'rPh') sounds += 1
      else if (tag === 't') within = sounds === 0
    },
    text: (text) => {
      if (within) held += text
    },
    close: (tag) => {
      if (tag === 't') within = false
      else if (tag === 'rPh') sounds -= 1
      else if (tag === 'si') strings.push(unescaped(held))
    },
  })
  return strings
}

/** The number format of each style a cell can name. */
function styleFormats(xml: string): (string | undefined)[] {
  const own = new Map<number, string>()
  const styles: (string | undefined)[] = []
  let cells = false
  read(xml, {
    open: (tag, attributes) => {
      if (tag === 'numFmt') own.set(Number(attribute(attributes, 'numFmtId')), attribute(attributes, 'formatCode') ?? '')
      else if (tag === 'cellXfs') cells = true
      else if (tag === 'xf' && cells) {
        const id = Number(attribute(attributes, 'numFmtId') ?? 0)
        styles.push(own.get(id) ?? BUILT_IN[id])
      }
    },
    close: (tag) => {
      if (tag === 'cellXfs') cells = false
    },
  })
  return styles
}

/** `BC12` as the column and the row it names, each from 0. */
function placeOf(ref: string): [column: number, row: number] {
  const [, letters = '', figures = ''] = /^\$?([A-Z]{0,3})\$?(\d*)$/i.exec(ref) ?? []
  let column = 0
  for (const letter of letters.toUpperCase()) column = column * 26 + letter.charCodeAt(0) - 64
  return [column - 1, Number(figures) - 1]
}

interface Shown {
  strings: readonly string[]
  formats: readonly (string | undefined)[]
  from1904: boolean
}

function sheetRows(xml: string, { strings, formats, from1904 }: Shown, limits: TableLimits, spent: { rows: number; characters: number }): string[][] {
  const rows = new Map<number, string[]>()
  const merges: { column: number; from: number; to: number }[] = []
  let [row, column, next] = [-1, -1, 0]
  let cells: string[] = []
  let [kind, style, value, holds] = ['n', '', '', false]
  read(xml, {
    open: (tag, attributes) => {
      if (tag === 'row') {
        row = Number(attribute(attributes, 'r') ?? row + 2) - 1
        cells = []
        next = 0
      } else if (tag === 'c') {
        const ref = attribute(attributes, 'r')
        column = ref ? placeOf(ref)[0] : next
        next = column + 1
        ;[kind, style, value] = [attribute(attributes, 't') ?? 'n', attribute(attributes, 's') ?? '', '']
      } else if (tag === 'v' || tag === 't') holds = true
      else if (tag === 'mergeCell') {
        const [from = '', to = from] = (attribute(attributes, 'ref') ?? '').split(':')
        const [[left, top], [right, bottom]] = [placeOf(from), placeOf(to)]
        if (left === right && bottom > top) merges.push({ column: left, from: top, to: bottom })
      }
    },
    text: (text) => {
      if (holds) value += text
    },
    close: (tag) => {
      if (tag === 'v' || tag === 't') holds = false
      else if (tag === 'c' && value !== '') {
        const shown =
          kind === 's' ? (strings[Number(value)] ?? '')
          : kind === 'n' ? shownFigure(Number(value), formats[Number(style || 0)], from1904)
          : kind === 'b' ? (value === '1' ? 'TRUE' : 'FALSE')
          : kind === 'd' ? value.replace(/T00:00(?::00(?:\.0+)?)?Z?$/, '').replace('T', ' ')
          : unescaped(value)
        if (shown.trim() === '') return
        spent.characters += shown.length
        if (column >= limits.columns || spent.characters > limits.characters) throw new TableTooLong()
        while (cells.length < column) cells.push('')
        cells[column] = shown
      } else if (tag === 'row' && cells.length > 0) {
        spent.rows += 1
        if (spent.rows > limits.rows) throw new TableTooLong()
        rows.set(row, cells)
      }
    },
  })
  const inOrder = [...rows.keys()].sort((a, b) => a - b)
  for (const { column: at, from, to } of merges) {
    const said = rows.get(from)?.[at]
    if (!said) continue
    for (const each of inOrder) {
      if (each <= from || each > to) continue
      const held = rows.get(each)!
      while (held.length < at) held.push('')
      held[at] = said
      spent.characters += said.length
      if (spent.characters > limits.characters) throw new TableTooLong()
    }
  }
  return inOrder.map((each) => rows.get(each)!)
}

/** The workbook's sheets in their own order, each cell as it is shown. */
export async function workbookSheets(part: Part, limits: TableLimits): Promise<SheetRows[]> {
  const main = [...(await relatedTo('', part)).values()].find(({ type }) => type === 'officeDocument')?.path ?? 'xl/workbook.xml'
  const workbook = await part(main)
  if (workbook === null) throw new NotAWorkbook()
  const related = await relatedTo(main, part)
  const beside = (type: string) => [...related.values()].find((one) => one.type === type)?.path
  let from1904 = false
  const sheets: { name: string; path: string }[] = []
  read(workbook, {
    open: (tag, attributes) => {
      if (tag === 'workbookPr') from1904 = /^(?:1|true)$/.test(attribute(attributes, 'date1904') ?? '')
      if (tag !== 'sheet' || (attribute(attributes, 'state') ?? 'visible') !== 'visible') return
      const target = related.get(attribute(attributes, 'id') ?? '')
      if (target?.type === 'worksheet') sheets.push({ name: attribute(attributes, 'name') ?? '', path: target.path })
    },
  })
  const [strings, styles] = [beside('sharedStrings'), beside('styles')]
  const shown: Shown = {
    strings: strings ? sharedStrings((await part(strings)) ?? '') : [],
    formats: styles ? styleFormats((await part(styles)) ?? '') : [],
    from1904,
  }
  const spent = { rows: 0, characters: 0 }
  const found: SheetRows[] = []
  for (const { name, path } of sheets) found.push({ name, rows: sheetRows((await part(path)) ?? '', shown, limits, spent) })
  return found
}
