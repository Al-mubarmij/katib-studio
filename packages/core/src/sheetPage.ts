/**
 * Katib core: A SHEET FOR A PERSON WHO DOES NOT WRITE (ADR 0258): a table of the writer's words beside what
 * goes with them, as a page anybody can open, read on a phone and print. The designer's slides
 * (`slideSheet.ts`) and the films to shoot (`filmSheet.ts`) are both one; the Word files hold the same
 * columns. Which way a line runs is the way the writer set it, or its own words', as everywhere the studio
 * hands words on.
 *
 * Pure. Fetched with the folder, never at the start (ADR 0129).
 */
import type { Section } from './document'
import { langAttr } from './deliveredWords'
import { blockDirection, bodyParagraphRuns, escapeHtml, inlineMarkStyle, runsToHtml, type ManuscriptBlock } from './export'
import { paragraphDirectionsOf, paragraphSpanAt } from './paragraphDirection'
import { dirOfText } from './passageLanguage'
import { marksOf } from './textMarks'

export type Way = 'ltr' | 'rtl'
export interface SheetLanguage {
  code: string
  dir: Way
}

/** Words that are not a part's own, a line to each, as blocks. */
export const plainBlocks = (text: string, dir: Way): ManuscriptBlock[] =>
  text
    .split(/\n\s*\n/)
    .map((one) => one.trim())
    .filter(Boolean)
    .map((one) => ({ kind: 'paragraph', text: one, runs: [{ text: one, marks: [] }], rtl: blockDirection(dir === 'rtl', one) === 'rtl' }))

/** A part's own words, with their marks, their breaks and the way each runs. */
export function wordsOf(part: Section, dir: Way): ManuscriptBlock[] {
  const set = paragraphDirectionsOf(part)
  return bodyParagraphRuns(part.body, marksOf(part)).map(({ text, runs, start }) => {
    const span = paragraphSpanAt(set, start)
    return { kind: 'paragraph', text, runs, rtl: blockDirection(dir === 'rtl', text, span?.dir) === 'rtl', ...(span?.lang && { lang: span.lang }) }
  })
}

export interface SheetColumn {
  head: string
  /** The side the column starts from. */
  dir: Way
  /** It holds the words a reader works from, and not what is said of them: these stand larger. */
  large?: true
  /** These are read from across a room, or from a phone at arm's length. */
  largest?: true
  /** A cell to each row, in order. */
  cells: readonly ManuscriptBlock[][]
}

/** The line under a title. In Arabic a mark stands on each side of the dot: a number after a Latin name would
 *  else be read as the name's. */
export const aboutLine = (about: readonly string[], dir: Way): string => about.join(dir === 'rtl' ? ' \u200F·\u200F ' : ' · ')

/** Words on the page, in their own direction and language: a `<bdi>` finds the one by itself, but where they hold both scripts. */
export const sheetWords = (text: string, language: SheetLanguage) => `<bdi${dirOfText(text) === 'auto' ? '' : ` dir="${dirOfText(text)}"`}${langAttr(text, language.code)}>${escapeHtml(text)}</bdi>`

/** One width for each letter, and for Arabic, which no such face has, a face made for Arabic by name: the
 *  browser takes the first it finds otherwise. */
export const MONO = 'ui-monospace,SFMono-Regular,Menlo,Consolas,"SF Arabic","Geeza Pro","Segoe UI","Noto Sans Arabic",Tahoma,monospace'

/** One table: what each row is by, already as the page has it, then the columns. */
export function sheetTable(corner: string, rowHeads: readonly string[], columns: readonly SheetColumn[], language: SheetLanguage): string[] {
  const attrs = ({ rtl, text, lang }: ManuscriptBlock) => ` dir="${rtl ? 'rtl' : 'ltr'}"${langAttr(text, language.code, lang)}`
  const cell = (blocks: readonly ManuscriptBlock[]) => blocks.map((block) => `<p${attrs(block)}>${runsToHtml(block.runs, inlineMarkStyle).replace(/\n/g, '<br>')}</p>`).join('')
  return [
    '<table>',
    `<thead><tr>${corner ? `<th scope="col">${escapeHtml(corner)}</th>` : '<td></td>'}${columns.map(({ head, dir }) => `<th scope="col" dir="${dir}"${langAttr(head, language.code)}>${escapeHtml(head)}</th>`).join('')}</tr></thead>`,
    '<tbody>',
    ...rowHeads.map(
      (by, index) =>
        `<tr><th scope="row">${by}</th>${columns.map(({ head, dir, large, largest, cells }) => `<td dir="${dir}" data-head="${escapeHtml(head)}"${largest ? ' class="largest"' : large ? ' class="words"' : ''}>${cell(cells[index]!)}</td>`).join('')}</tr>`,
    ),
    '</tbody>',
    '</table>',
  ]
}

/** The page around them. */
export const sheetPage = (title: string, language: SheetLanguage, body: readonly string[], style: readonly string[] = []): string =>
  [
    '<!doctype html>',
    `<html lang="${language.code}"${language.dir === 'rtl' ? ' dir="rtl"' : ''}>`,
    '<head>',
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width,initial-scale=1">',
    `<title>${escapeHtml(title)}</title>`,
    '<style>',
    'body{font:16px/1.6 system-ui,sans-serif;margin:2.5rem auto;max-width:76rem;padding:0 1.5rem;color:#1a1a1a;background:#fff}',
    'h1{font-size:1.75rem;line-height:1.3;margin:0}',
    '.about{color:#555;margin:0}',
    'table{border-collapse:collapse;width:100%;margin-block-start:1.5rem}',
    'th,td{border-bottom:1px solid #ddd;padding:.75rem;text-align:start;vertical-align:top;overflow-wrap:anywhere}',
    'thead th{color:#555;font-size:.875rem;font-weight:400}',
    'tbody th{color:#9a3a22;font-variant-numeric:tabular-nums;padding-inline-start:0}',
    'tr{break-inside:avoid}',
    'p{margin:0;text-align:start}',
    'p+p{margin-block-start:.75rem}',
    '.words{font-size:1.25rem;min-width:9rem}',
    '@media(max-width:48rem){table,tbody,tr,th,td{display:block}thead{position:absolute;clip-path:inset(50%)}tr{border-bottom:1px solid #ddd;padding-block:.75rem}th,td{border:0;padding:.25rem 0}td:empty{display:none}td::before{content:attr(data-head);display:block;color:#555;font-size:.875rem}}',
    ...style,
    '</style>',
    '</head>',
    '<body>',
    ...body,
    '</body>',
    '</html>',
    '',
  ].join('\n')
