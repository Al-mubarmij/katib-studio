/**
 * THE SHEET A DESIGNER LAYS THE SLIDES OUT FROM (ADR 0258; job 58), as a page and in Word, for each post of
 * the folder that has words in its pictures. What is on it is `core/slideSheet.ts`'s to say; its words, in
 * the folder's language, are here, as the month's are (`monthFile.ts`).
 *
 * Drawn from `reference/social-media-in-the-campaign-2026-12-26/10-what-the-designer-gets.png`.
 */
import { documentIsPredominantlyArabic, outgoingOf, rowSlotOf, toNumerals, type ManuscriptBlock, type Project, type PublishLanguage, type PublishMade, type StudioDocument } from '@katib/core'
import { dayOf, dayWordsIn, hourOf } from '@katib/core/posts'
import { aboutLine } from '@katib/core/sheetPage'
import { slideColumns, slideNumber, slideSheetHtml, slidesInto, type SlideSheet } from '@katib/core/slideSheet'
import { formatFor } from '@katib/packs'
import { LAID_OUT_ROLES, placeOf } from '@katib/packs/posts'
import type { WordTable } from '@/shared/exportDocx'
import { asItGoesOut } from './asPasted'

const SHEET = ['publish.campaign.slides-html', 'publish.campaign.slides-docx'] as const

/** Three to ten of a thing are its plural in Arabic, one and two have words of their own, and any other
 *  number takes the thing itself. */
export const countedInArabic = (count: number, shown: string, [one, two, few, many]: readonly [string, string, string, string]) => (count === 1 ? one : count === 2 ? two : `${shown} ${count % 100 >= 3 && count % 100 <= 10 ? few : many}`)
const SLIDES_AR = ['شريحة واحدة', 'شريحتان', 'شرائح', 'شريحة'] as const

/** "In English": the name joins the preposition where it has the article, as a language's own does. */
const inArabic = (language: string) => (language.startsWith('ال') ? `ب${language}` : `بلغة ${language}`)

const WORDS = {
  en: {
    head: (language: string) => `${language} slide`,
    meaning: 'Meaning',
    notes: 'Notes',
    counts: ([first, ...others]: Count[]) => [`${first!.shown} ${first!.count === 1 ? 'slide' : 'slides'} in ${first!.language}`, ...others.map(({ shown, language }) => `${shown} in ${language}`)].join(', '),
    fromTheRight: 'In Arabic slide 1 is on the right',
    goesOut: 'goes out',
    comma: ', ',
  },
  ar: {
    head: (language: string) => `الشريحة ${inArabic(language)}`,
    meaning: 'المعنى',
    notes: 'ملاحظات',
    counts: ([first, ...others]: Count[]) => [`${countedInArabic(first!.count, first!.shown, SLIDES_AR)} ${inArabic(first!.language)}`, ...others.map(({ shown, language }) => `و${shown} ${inArabic(language)}`)].join(' '),
    fromTheRight: 'الشريحة الأولى بالعربية على اليمين',
    goesOut: 'تُنشر',
    comma: '، ',
  },
}
interface Count {
  count: number
  shown: string
  language: string
}

/** The parts of a post that go into its pictures. */
const laidOut = ({ sections }: StudioDocument) => sections.filter(({ role }) => role !== undefined && LAID_OUT_ROLES.includes(role))

/** The digits a sheet's own numbers are in: the project's, or, where those follow the words, the sheet's. */
export function sheetNumerals(project: Pick<Project, 'metadata'> | null, arabic: boolean) {
  const chosen = outgoingOf(project).numerals ?? 'latn'
  return chosen === 'context' ? (arabic ? 'arab' : 'latn') : chosen
}

function sheetOf(post: StudioDocument, project: Pick<Project, 'title' | 'metadata'> | null, language: PublishLanguage): SlideSheet {
  const slides = laidOut(post)
  const arabic = language.code.startsWith('ar')
  const words = arabic ? WORDS.ar : WORDS.en
  const names = new Intl.DisplayNames([language.code], { type: 'language' })
  const own = documentIsPredominantlyArabic({ ...post, sections: slides }) ? 'ar' : 'en'
  const numerals = sheetNumerals(project, arabic)
  const shown = (count: number) => toNumerals(String(count), numerals)
  const into = slidesInto(post, slides).map(({ translation, count }) => {
    // A language the writer named themselves has no code, and goes by the name they gave it.
    const name = translation.code ? (names.of(translation.code) ?? translation.language) : translation.language
    return { id: translation.id, name, count, dir: translation.code?.split('-')[0] === 'ar' ? ('rtl' as const) : ('ltr' as const) }
  })
  const place = placeOf(post.formatId)
  const [day, hour] = [dayOf(post), hourOf(post)]
  const days = dayWordsIn(language.code, project)
  const counted = rowSlotOf(formatFor(post.formatId), slides[0]!) !== undefined
  // The words of one picture are no slide of anything.
  const head = (name: string) => (counted ? words.head(name) : name)
  return {
    project: project?.title.trim() ?? '',
    title: post.title.trim(),
    about: [
      ...(place ? [`${place.platform.label} ${place.kind.toLowerCase()}`] : []),
      ...(counted ? [words.counts([{ count: slides.length, shown: shown(slides.length), language: names.of(own)! }, ...into.map(({ name, count }) => ({ count, shown: shown(count), language: name }))])] : []),
      ...(day ? [`${words.goesOut} ${[days.day(day), ...(hour ? [days.hour(hour)] : [])].join(words.comma)}`] : []),
      ...(counted && slides.length > 1 && (own === 'ar' || into.some(({ dir }) => dir === 'rtl')) ? [words.fromTheRight] : []),
    ],
    slides,
    written: { head: head(names.of(own)!), dir: own === 'ar' ? 'rtl' : 'ltr' },
    into: into.map(({ id, name, dir }) => ({ id, head: head(name), dir })),
    words,
    language,
    numerals,
  }
}

/** The number's column, in twentieths of a point; the others share the page. */
const NUMBER = 600

const wordTable = (sheet: SlideSheet, post: StudioDocument): WordTable<string | readonly ManuscriptBlock[]> => {
  const columns = slideColumns(sheet, post)
  return {
    title: sheet.title,
    above: [sheet.project, aboutLine(sheet.about, sheet.language.dir)].filter(Boolean),
    rows: [['', ...columns.map(({ head }) => head)], ...sheet.slides.map((_, at) => [slideNumber(at, sheet), ...columns.map(({ cells }) => cells[at]!)])],
    widths: [NUMBER],
    dir: sheet.language.dir,
  }
}

/** Both files of every post that has words in its pictures, or why the one that is open has none. */
export async function slideSheets(posts: readonly StudioDocument[], project: Pick<Project, 'title' | 'metadata'> | null, language: PublishLanguage): Promise<NonNullable<PublishMade['of']>> {
  const made: Record<string, { files: PublishMade['files']; why?: PublishMade['why'] }> = {}
  for (const written of posts) {
    const post = asItGoesOut(written, project)
    if (!laidOut(post).some(({ body }) => body.trim())) {
      made[post.id] = { files: {}, why: { [SHEET[0]]: laidOut(post).length > 0 ? 'No slide is written yet.' : 'This page has no slides.' } }
      continue
    }
    const { tableDocxBytes } = await import('@/shared/exportDocx')
    const sheet = sheetOf(post, project, language)
    made[post.id] = { files: { [SHEET[0]]: slideSheetHtml(sheet, post), [SHEET[1]]: await tableDocxBytes(wordTable(sheet, post)) } }
  }
  return made
}
