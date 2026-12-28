/**
 * A COUNT'S OWN WORDS (ADR 0261), in the language of the question: somebody who asks in Arabic answers
 * نعم and لا. While there is no question they are in the project's language. The studio's menus and
 * windows round the page keep theirs, as they do for every Arabic project.
 *
 * Numbers and days are written in the numerals the project has chosen (`shownNumerals.ts`).
 *
 * The words are `reference/patterns/one-example-at-a-time.md`'s, `a-list-brought-in.md`'s and
 * `a-number-and-its-pile.md`'s.
 */
import { firstStrongDirection, outgoingOf, toNumerals } from '@katib/core'
import { dayWordsIn, isDay } from '@katib/core/posts'

type Project = Parameters<typeof outgoingOf>[0]

const ENGLISH = {
  question: 'Your question',
  paste: 'Paste a list',
  file: 'Choose a file…',
  pile: 'Pile',
  takeOut: 'Take out…',
  take: (n: string) => `Take out ${n}`,
  find: 'Find',
  cancel: 'Cancel',
  leftOut: (n: string) => `${n} left out`,
  putBack: 'Put back',
  start: 'Start',
  noQuestion: 'Write your question first.',
  noList: 'Paste a list first.',
  yes: 'Yes',
  no: 'No',
  out: 'Out',
  back: 'Back',
  of: (n: string) => `of ${n}`,
}
export type PageWords = typeof ENGLISH

const ARABIC: PageWords = {
  question: 'سؤالك',
  paste: 'لصق قائمة',
  file: 'اختيار ملف…',
  pile: 'كومة',
  takeOut: 'استبعاد…',
  take: (n) => `استبعاد ${n}`,
  find: 'بحث',
  cancel: 'إلغاء',
  leftOut: (n) => `المستبعد: ${n}`,
  putBack: 'إعادة',
  start: 'ابدأ',
  noQuestion: 'اكتب سؤالك أولاً.',
  noList: 'الصق قائمة أولاً.',
  yes: 'نعم',
  no: 'لا',
  out: 'استبعاد',
  back: 'رجوع',
  of: (n) => `من ${n}`,
}

export interface CountWords extends PageWords {
  dir: 'rtl' | 'ltr'
  lang: 'ar' | 'en'
  number: (n: number) => string
  /** "26 Dec 2026", for a day kept as `2026-12-26`. */
  day: (day: string) => string
}

export function countWords(question: string, projectLanguage: string | null | undefined, project: Project): CountWords {
  const direction = firstStrongDirection(question) ?? (projectLanguage?.split('-')[0] === 'ar' ? 'rtl' : 'ltr')
  const arabic = direction === 'rtl'
  const chosen = outgoingOf(project).numerals
  const system = chosen === 'context' ? (arabic ? 'arab' : 'latn') : (chosen ?? 'latn')
  return {
    ...(arabic ? ARABIC : ENGLISH),
    dir: direction,
    lang: arabic ? 'ar' : 'en',
    number: (n) => toNumerals(String(n), system),
    day: (day) => (isDay(day) ? dayWordsIn(arabic ? 'ar' : 'en', project).dated(day) : ''),
  }
}
