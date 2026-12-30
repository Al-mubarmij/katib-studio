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
import { directionOfText, outgoingOf, toNumerals } from '@katib/core'
import { dayWordsIn, isDay, monthOf } from '@katib/core/posts'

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
  once: (n: string) => `${n} without the repeats`,
  same: 'Same one',
  apart: 'Not the same',
  add: 'Add a pile',
  fullLists: (n: string) => `A count holds up to ${n} different lists.`,
  full: (n: string) => `A count holds up to ${n} piles.`,
  goOn: 'Continue',
  sentence: 'Your sentence',
  copy: 'Copy',
  write: 'Write from it',
  /** One pile in a line of its own: "Flats to rent: 31 of 100, counted 26 December 2026". */
  line: (name: string, came: string, day: string) => `${name && `${name}: `}${came}, counted ${day}`,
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
  noQuestion: 'اكتب سؤالك أولًا.',
  noList: 'الصق قائمة أولًا.',
  yes: 'نعم',
  no: 'لا',
  out: 'استبعاد',
  back: 'رجوع',
  of: (n) => `من ${n}`,
  once: (n) => `${n} دون المكرر`,
  same: 'مثال واحد',
  apart: 'مثالان مختلفان',
  add: 'إضافة كومة',
  fullLists: (n) => `لا يزيد العدّ على ${n} قوائم مختلفة.`,
  full: (n) => `لا يزيد العدّ على ${n} كومة.`,
  goOn: 'متابعة',
  sentence: 'جملتك',
  copy: 'نسخ',
  write: 'ابدأ الكتابة',
  line: (name, came, day) => `${name && `${name}: `}${came}، عُدّت في ${day}`,
}

export interface CountWords extends PageWords {
  dir: 'rtl' | 'ltr'
  lang: 'ar' | 'en'
  number: (n: number) => string
  /** "26 Dec 2026", for a day kept as `2026-12-26`. */
  day: (day: string) => string
  /** "26 December 2026". */
  wholeDay: (day: string) => string
  /** What tells the times one list was counted apart: the month, "January", as long as each has a month of
   *  its own; the month with its year, "January 2027"; and the day, "27 Jan". */
  timeOf: (days: readonly string[]) => (day: string) => string
}

export function countWords(question: string, projectLanguage: string | null | undefined, project: Project): CountWords {
  const direction = directionOfText(question) ?? (projectLanguage?.split('-')[0] === 'ar' ? 'rtl' : 'ltr')
  const arabic = direction === 'rtl'
  const chosen = outgoingOf(project).numerals
  const system = chosen === 'context' ? (arabic ? 'arab' : 'latn') : (chosen ?? 'latn')
  const days = dayWordsIn(arabic ? 'ar' : 'en', project)
  return {
    ...(arabic ? ARABIC : ENGLISH),
    dir: direction,
    lang: arabic ? 'ar' : 'en',
    number: (n) => toNumerals(String(n), system),
    day: (day) => (isDay(day) ? days.dated(day) : ''),
    wholeDay: (day) => (isDay(day) ? days.whole(day) : ''),
    timeOf: (said) => {
      const each = [...new Set(said.filter(isDay))]
      const ways = [days.inMonth, (day: string) => days.month(monthOf(day)), days.short, days.dated]
      const way = ways.find((write) => new Set(each.map(write)).size === each.length) ?? days.dated
      return (day) => (isDay(day) ? way(day) : '')
    },
  }
}
