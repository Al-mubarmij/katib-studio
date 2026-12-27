/**
 * Katib core: THE SHEET A DESIGNER LAYS THE SLIDES OUT FROM (ADR 0258; job 58): each slide in order,
 * its words with the lines broken and the word made bold as the writer did, what they mean, the slide in
 * each language Translations holds, and the notes.
 *
 * WHAT IS ON IT IS NAMED HERE, and everything else a post holds stays off by not being named: its caption,
 * its comments and its sources among them. It is made from the post each time and kept nowhere.
 *
 * The page (`sheetPage.ts`) and the Word file are the same columns (`slideColumns`), so neither can say another
 * thing.
 *
 * Pure. Fetched with the folder, never at the start (ADR 0129).
 */
import type { Section, StudioDocument } from './document'
import { escapeHtml } from './export'
import { handoffNoteOf } from './handoffNotes'
import { toNumerals, type NumeralSystem } from './numerals'
import { meaningOf } from './partNotes'
import { aboutLine, plainBlocks, sheetPage, sheetTable, sheetWords, wordsOf, type SheetColumn, type SheetLanguage, type Way } from './sheetPage'
import { translationsOf } from './translations'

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
  language: SheetLanguage
  numerals: NumeralSystem
}

/** The translations that hold a word of these slides, and of how many. */
export const slidesInto = (doc: StudioDocument, slides: readonly Section[]) =>
  translationsOf(doc).flatMap((translation) => {
    const count = slides.filter(({ id }) => translation.sections[id]?.trim()).length
    return count > 0 ? [{ translation, count }] : []
  })

/** The sheet's columns after the number: the slides, what they mean, each other language's, the notes. One
 *  with nothing in it is left out, unless it is the slides'. */
export function slideColumns({ slides, written, into, words, language: { dir } }: SlideSheet, doc: StudioDocument): SheetColumn[] {
  const translations = translationsOf(doc)
  const columns: SheetColumn[] = [
    { ...written, large: true, cells: slides.map((slide) => wordsOf(slide, written.dir)) },
    { head: words.meaning, dir, cells: slides.map((slide) => plainBlocks(meaningOf(slide), dir)) },
    ...into.map(({ id, head, dir: own }): SheetColumn => {
      const held = translations.find((translation) => translation.id === id)?.sections
      return { head, dir: own, large: true, cells: slides.map((slide) => plainBlocks(held?.[slide.id] ?? '', own)) }
    }),
    { head: words.notes, dir, cells: slides.map((slide) => plainBlocks(handoffNoteOf(slide), dir)) },
  ]
  return columns.filter(({ cells }, at) => at === 0 || cells.some(({ length }) => length > 0))
}

/** One by itself has no number to say. */
export const slideNumber = (index: number, { slides, numerals }: SlideSheet): string => (slides.length > 1 ? toNumerals(String(index + 1), numerals) : '')

/** The sheet as a page anybody can open and print. */
export function slideSheetHtml(sheet: SlideSheet, doc: StudioDocument): string {
  const { language, project, title, about } = sheet
  return sheetPage(title || project, language, [
    ...(project ? [`<p class="about">${sheetWords(project, language)}</p>`] : []),
    `<h1>${sheetWords(title, language)}</h1>`,
    `<p class="about">${escapeHtml(aboutLine(about, language.dir))}</p>`,
    ...sheetTable('', sheet.slides.map((_, index) => slideNumber(index, sheet)), slideColumns(sheet, doc), language),
  ])
}
