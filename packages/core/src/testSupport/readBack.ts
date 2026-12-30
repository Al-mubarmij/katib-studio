/**
 * WHAT LEAVES, READ BACK (ADR 0243, "What holds it"): a page, an email, a Word file, a table or a
 * plain file as lines of words, for the tests that make every one of them from Arabic writing.
 *
 * Whatever keeps its words apart from the sentence round it reads as FSI … PDI here, whether that is the
 * marks themselves, a `<bdi>` or an element with a direction of its own, so one question is asked of all.
 */
const FSI = '\u2068'
const PDI = '\u2069'
const BLOCK = /^(address|article|aside|blockquote|body|br|button|caption|dd|details|div|dl|dt|figcaption|figure|footer|form|h[1-6]|header|hr|html|label|legend|li|main|nav|ol|option|p|pre|section|summary|table|tbody|td|textarea|tfoot|th|thead|title|tr|ul|w:p|w:tc|metadata|ttm:[a-z]+)$/i
const VOID = /^(area|base|br|col|embed|hr|img|input|link|meta|source|wbr)$/i
const SAID_IN = ['title', 'alt', 'aria-label', 'placeholder', 'content']
const unescaped = (text: string) => text.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, '’').replace(/&nbsp;/g, ' ').replace(/&#(\d+);/g, (_, code: string) => String.fromCodePoint(Number(code))).replace(/&amp;/g, '&')

const TAG = /<!--[\s\S]*?-->|<!\[CDATA\[[\s\S]*?\]\]>|<\?[\s\S]*?\?>|<(\/?)([a-zA-Z][\w:-]*)((?:"[^"]*"|'[^']*'|[^>"'])*)>/g

/** A page or any other marked-up file, as its lines. */
export function linesOfMarkup(html: string): string[] {
  const page = html.replace(/<!doctype[^>]*>/i, '').replace(/<(style|script)\b[\s\S]*?<\/\1>/gi, '')
  const lines: string[] = []
  let line = ''
  const end = () => {
    if (line.replace(/[\u2068\u2069\s]/g, '')) lines.push(line.replace(/\s+/g, ' ').trim())
    line = ''
  }
  const open: { name: string; apart: boolean }[] = []
  let at = 0
  for (const match of page.matchAll(TAG)) {
    line += unescaped(page.slice(at, match.index))
    at = match.index + match[0].length
    const [, closes, name, attrs = ''] = match
    if (!name) continue
    if (closes) {
      const held = open.findLastIndex((one) => one.name === name)
      for (const one of held < 0 ? [] : open.splice(held).reverse()) if (one.apart) line += PDI
      if (BLOCK.test(name)) end()
      continue
    }
    if (BLOCK.test(name)) end()
    for (const said of SAID_IN) {
      const words = new RegExp(`(?:^|\\s)${said}="([^"]*)"`).exec(attrs)?.[1]
      // A `<meta>` names its own kind in Latin, and says nothing to a reader but its description.
      if (words && (name !== 'meta' || /name="description"/.test(attrs))) lines.push(unescaped(words))
    }
    if (VOID.test(name) || /\/\s*$/.test(attrs)) continue
    const apart = !BLOCK.test(name) && (name === 'bdi' || /\sdir="/.test(attrs))
    if (apart) line += FSI
    open.push({ name, apart })
  }
  line += unescaped(page.slice(at))
  end()
  return lines
}

/** A table's cells; a plain file's lines. */
export const linesOfText = (text: string): string[] => text.replace(/^\uFEFF/, '').split(/\r?\n/).filter((line) => line.trim() !== '')
export const cellsOf = (csv: string): string[] => {
  const cells: string[] = []
  for (const [, quoted, bare] of csv.replace(/^\uFEFF/, '').matchAll(/"((?:[^"]|"")*)"|([^,"\r\n]+)/g)) cells.push(...linesOfText((quoted ?? bare ?? '').replace(/""/g, '"')))
  return cells
}

/** What is said outside everything that is kept apart. */
export function outside(line: string): string {
  let depth = 0
  let said = ''
  for (const char of line) {
    if (char === FSI || char === '\u2066' || char === '\u2067') depth += 1
    else if (char === PDI) depth = Math.max(0, depth - 1)
    else if (depth === 0) said += char
  }
  return said
}

/** The Latin words of a line, but for those that are allowed. */
export const latinIn = (line: string, allowed: readonly RegExp[]): string[] => allowed.reduce((left, one) => left.replace(one, ' '), line).match(/\p{Script=Latin}[\p{Script=Latin}\p{M}'’-]*/gu) ?? []

/** The writer's words stand in a sentence of the studio's with nothing round them, so its order is broken
 *  where the two run different ways. `writers` finds the writer's, `studios` a letter of ours. */
export const isBare = (line: string, writers: RegExp, studios: RegExp): boolean => {
  const said = outside(line)
  return writers.test(said) && studios.test(said.replace(new RegExp(writers.source, `${writers.flags.replace('g', '')}g`), ' '))
}

/** Which way the block that holds `words` runs, each time they are said: its own `dir`, or the nearest one round it. */
export function waysRound(html: string, words: string): (string | null)[] {
  const ways: (string | null)[] = []
  for (let at = html.indexOf(words); at >= 0; at = html.indexOf(words, at + words.length)) ways.push(wayAt(html, at))
  return ways
}

function wayAt(html: string, at: number): string | null {
  const open: { name: string; dir?: string }[] = []
  for (const match of html.slice(0, at).matchAll(TAG)) {
    const [, closes, name, attrs = ''] = match
    if (!name) continue
    if (closes) {
      const held = open.findLastIndex((one) => one.name === name)
      if (held >= 0) open.splice(held)
    } else if (!VOID.test(name) && !/\/\s*$/.test(attrs)) open.push({ name, dir: /\sdir="([^"]*)"/.exec(attrs)?.[1] })
  }
  return open.findLast(({ dir }) => dir)?.dir ?? null
}
