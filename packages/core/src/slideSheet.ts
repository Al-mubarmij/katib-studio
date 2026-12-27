/**
 * Katib core: THE SHEET A DESIGNER LAYS THE SLIDES OUT FROM (ADR 0258; job 58): each slide in order,
 * its words with the lines broken and the word made bold as the writer did, what they mean, the slide in
 * each language Translations holds, and the notes.
 *
 * WHAT IS ON IT IS NAMED HERE, and everything else a post holds stays off by not being named: its caption,
 * its comments and its sources among them. It is made from the post each time and kept nowhere.
 *
 * The page and the Word file are the same columns (`slideColumns`), so neither can say another thing. Which way
 * a line runs is the way the writer set it, or its own words', as everywhere the studio hands words on.
 *
 * Pure. Fetched with the folder, never at the start (ADR 0129).
 */
import type { Section, StudioDocument } from './document'
import { langAttr } from './deliveredWords'
import { blockDirection, bodyParagraphRuns, escapeHtml, inlineMarkStyle, runsToHtml, type ManuscriptBlock } from './export'
import { handoffNoteOf } from './handoffNotes'
import { toNumerals, type NumeralSystem } from './numerals'
import { paragraphDirectionsOf, paragraphSpanAt } from './paragraphDirection'
import { meaningOf } from './partNotes'
import { marksOf } from './textMarks'
import { translationsOf } from './translations'

type Way = 'ltr' | 'rtl'

export interface SlideSheet {
  project: string
  title: string
  /** Where it goes, how many slides in which language, and when: one line under the title. */
  about: readonly string[]
  slides: readonly Section[]
  /** The language the slides are written in. */
  written: { head: string; dir: Way }
  /** The translations whose words have a column, in the order Translations has them. */
  into: readonly { id: string; head: string; dir: Way }[]
  words: { meaning: string; notes: string }
  language: { code: string; dir: Way }
  numerals: NumeralSystem
}

/** The translations that hold a word of these slides, and of how many. */
export const slidesInto = (doc: StudioDocument, slides: readonly Section[]) =>
  translationsOf(doc).flatMap((translation) => {
    const count = slides.filter(({ id }) => translation.sections[id]?.trim()).length
    return count > 0 ? [{ translation, count }] : []
  })

/** Words that are not the slide's own, a line to each, as blocks. */
const plainBlocks = (text: string, dir: Way): ManuscriptBlock[] =>
  text
    .split(/\n\s*\n/)
    .map((one) => one.trim())
    .filter(Boolean)
    .map((one) => ({ kind: 'paragraph', text: one, runs: [{ text: one, marks: [] }], rtl: blockDirection(dir === 'rtl', one) === 'rtl' }))

/** A slide's own words, with their marks, their breaks and the way each runs. */
function wordsOf(slide: Section, dir: Way): ManuscriptBlock[] {
  const set = paragraphDirectionsOf(slide)
  return bodyParagraphRuns(slide.body, marksOf(slide)).map(({ text, runs, start }) => {
    const span = paragraphSpanAt(set, start)
    return { kind: 'paragraph', text, runs, rtl: blockDirection(dir === 'rtl', text, span?.dir) === 'rtl', ...(span?.lang && { lang: span.lang }) }
  })
}

export interface SlideColumn {
  head: string
  /** The side the column starts from. */
  dir: Way
  /** It holds what is laid out, and not what is said of it. */
  laidOut?: true
  /** A cell to each slide, in order. */
  cells: readonly ManuscriptBlock[][]
}

/** The sheet's columns after the number: the slides, what they mean, each other language's, the notes. One
 *  with nothing in it is left out, unless it is the slides'. */
export function slideColumns({ slides, written, into, words, language: { dir } }: SlideSheet, doc: StudioDocument): SlideColumn[] {
  const translations = translationsOf(doc)
  const columns: SlideColumn[] = [
    { ...written, laidOut: true, cells: slides.map((slide) => wordsOf(slide, written.dir)) },
    { head: words.meaning, dir, cells: slides.map((slide) => plainBlocks(meaningOf(slide), dir)) },
    ...into.map(({ id, head, dir: own }): SlideColumn => {
      const held = translations.find((translation) => translation.id === id)?.sections
      return { head, dir: own, laidOut: true, cells: slides.map((slide) => plainBlocks(held?.[slide.id] ?? '', own)) }
    }),
    { head: words.notes, dir, cells: slides.map((slide) => plainBlocks(handoffNoteOf(slide), dir)) },
  ]
  return columns.filter(({ cells }, at) => at === 0 || cells.some(({ length }) => length > 0))
}

/** One by itself has no number to say. */
export const slideNumber = (index: number, { slides, numerals }: SlideSheet): string => (slides.length > 1 ? toNumerals(String(index + 1), numerals) : '')

/** The line under the title. In Arabic a mark stands on each side of the dot: a number after a Latin name would
 *  else be read as the name's. */
export const aboutLine = ({ about, language: { dir } }: SlideSheet): string => about.join(dir === 'rtl' ? ' \u200F·\u200F ' : ' · ')

/** The sheet as a page anybody can open and print. */
export function slideSheetHtml(sheet: SlideSheet, doc: StudioDocument): string {
  const { language } = sheet
  const attrs = ({ rtl, text, lang }: ManuscriptBlock) => ` dir="${rtl ? 'rtl' : 'ltr'}"${langAttr(text, language.code, lang)}`
  const words = (text: string) => `<bdi${langAttr(text, language.code)}>${escapeHtml(text)}</bdi>`
  const cell = (blocks: readonly ManuscriptBlock[]) => blocks.map((block) => `<p${attrs(block)}>${runsToHtml(block.runs, inlineMarkStyle).replace(/\n/g, '<br>')}</p>`).join('')
  const columns = slideColumns(sheet, doc)
  return [
    '<!doctype html>',
    `<html lang="${language.code}"${language.dir === 'rtl' ? ' dir="rtl"' : ''}>`,
    '<head>',
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width,initial-scale=1">',
    `<title>${escapeHtml(sheet.title || sheet.project)}</title>`,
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
    '</style>',
    '</head>',
    '<body>',
    ...(sheet.project ? [`<p class="about">${words(sheet.project)}</p>`] : []),
    `<h1>${words(sheet.title)}</h1>`,
    `<p class="about">${escapeHtml(aboutLine(sheet))}</p>`,
    '<table>',
    `<thead><tr><td></td>${columns.map(({ head, dir }) => `<th scope="col" dir="${dir}"${langAttr(head, language.code)}>${escapeHtml(head)}</th>`).join('')}</tr></thead>`,
    '<tbody>',
    ...sheet.slides.map(
      (_, index) =>
        `<tr><th scope="row">${slideNumber(index, sheet)}</th>${columns.map(({ head, dir, laidOut, cells }) => `<td dir="${dir}" data-head="${escapeHtml(head)}"${laidOut ? ' class="words"' : ''}>${cell(cells[index]!)}</td>`).join('')}</tr>`,
    ),
    '</tbody>',
    '</table>',
    '</body>',
    '</html>',
    '',
  ].join('\n')
}
