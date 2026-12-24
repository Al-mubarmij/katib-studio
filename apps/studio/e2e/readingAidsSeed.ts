/**
 * One script and its pronunciation guide, for Reading aids and for Read Aloud (VD-11, ADR 0257).
 * Not a `.spec` file.
 *
 * Each line asks one thing: a term twice, each letter Arabic joins to a word's front, a term of two
 * words, words that only hold the term or look like it, the four ways the two settings combine, an
 * English line, and an exact quote with the term in it.
 */
import type { Page } from '@playwright/test'
import { PIECE, writePiece, type ReadAloudLanguage } from './readAloudEngine'

export const TWICE = 'وصلنا إلى الخرطوم ليلا ثم غادرنا الخرطوم فجرا.'
export const JOINED = 'سألنا عن دنقلا ودنقلا وبدنقلا ولدنقلا وكدنقلا فدنقلا.'
export const ARTICLE = 'أهل السودان للسودان والسودان بالسودان.'
export const TWO_WORDS = 'هنا أم درمان وأم درمان القديمة.'
export const LONGER = 'السودانيون في سودانية وعليهم وسام كريم.'
export const MARKED = 'إِنَّ الخرطوم جَمِيلَةٌ.'
export const ENGLISH = 'Chernobyl is far from الخرطوم by road.'
export const QUOTE = 'رأيت الخرطوم في المنام'
export const QUOTED = `قال لنا: ${QUOTE} وعدت.`

/** The same lines with the guide's marks, as a presenter reads them. */
export const AIDED = {
  heading: 'طريق الخُرْطُوم',
  twice: 'وصلنا إلى الخُرْطُوم ليلا ثم غادرنا الخُرْطُوم فجرا.',
  joined: 'سألنا عن دُنْقُلَا ودُنْقُلَا وبدُنْقُلَا ولدُنْقُلَا وكدُنْقُلَا فدُنْقُلَا.',
  article: 'أهل السُّودَان للسُّودَان والسُّودَان بالسُّودَان.',
  twoWords: 'هنا أُمّ دُرْمَان وأُمّ دُرْمَان القديمة.',
  marked: 'إِنَّ الخُرْطُوم جَمِيلَةٌ.',
  hiddenOnly: 'إن الخُرْطُوم جميلة.',
  english: 'Chernobyl is far from الخُرْطُوم by road.',
  quoteSaid: 'قال لنا: رأيت الخُرْطُوم في المنام وعدت.',
} as const

export const HEADING = 'طريق الخرطوم'
const SECTIONS = [
  { title: HEADING, body: [TWICE, JOINED, ARTICLE, TWO_WORDS, LONGER].join('\n\n') },
  { title: 'The far side', body: [MARKED, ENGLISH, QUOTED].join('\n\n') },
]

const TERMS = [
  ['الخرطوم', 'الخُرْطُوم'],
  ['دنقلا', 'دُنْقُلَا'],
  ['السودان', 'السُّودَان'],
  ['أم درمان', 'أُمّ دُرْمَان'],
  ['سام', 'سَام'],
  ['ريم', 'رِيم'],
  ['Chernobyl', 'chur-NOH-bil'],
] as const

const anchor = (id: string, section: number, words: string) => {
  const { body } = SECTIONS[section]!
  const start = body.indexOf(words)
  return { id, sectionId: `s${section + 1}`, start, end: start + words.length, quote: words, prefix: body.slice(Math.max(0, start - 32), start), suffix: body.slice(start + words.length, start + words.length + 32), state: 'attached' }
}

export async function writeAidedPiece(page: Page, language: ReadAloudLanguage, { guide = true } = {}): Promise<void> {
  const source = `${QUOTE}، كما كتب.`
  await writePiece(page, language, {
    sections: SECTIONS,
    more: {
      deliverables: {
        terms: guide
          ? TERMS.map(([term, respelling], at) => ({
              id: `t${at}`,
              term,
              respelling,
              // Two pronouncers stand on the page at their word's first mention, as a writer places them.
              ...(term === 'الخرطوم' ? { anchor: anchor('a0', 0, term) } : term === 'Chernobyl' ? { anchor: anchor('a6', 1, term) } : {}),
            }))
          : [],
      },
      materials: [{ id: 'report', title: 'رسالة', sources: [], body: source }],
      passageLinks: [
        {
          id: 'quote',
          material: { ...anchor('q-m', 1, QUOTE), sectionId: undefined, materialId: 'report', start: 0, end: QUOTE.length, prefix: '', suffix: source.slice(QUOTE.length) },
          manuscript: anchor('q-s', 1, QUOTE),
          createdAt: '2026-12-20T09:00:00.000Z',
          exact: true,
        },
      ],
    },
  })
}

export const PROJECT = (language: ReadAloudLanguage): string => PIECE[language].project

/** What a line of the prompter shows, without the furniture beside its words. */
export const lineTexts = (page: Page): Promise<string[]> =>
  page.locator('.tp-line').evaluateAll((lines) =>
    lines.map((line) => {
      const words = line.cloneNode(true) as HTMLElement
      for (const beside of words.querySelectorAll('.tp-guide, .tp-breath')) beside.remove()
      return words.textContent ?? ''
    }),
  )
/** The lines as written, and with the aids on. */
export const WRITTEN = [TWICE, JOINED, ARTICLE, TWO_WORDS, LONGER, MARKED, ENGLISH, QUOTED]
export const WITH_AIDS = [AIDED.twice, AIDED.joined, AIDED.article, AIDED.twoWords, LONGER, AIDED.marked, AIDED.english, QUOTED]
