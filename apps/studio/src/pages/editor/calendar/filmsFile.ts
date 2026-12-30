/**
 * THE PAGE TO FILM FROM (ADR 0258; job 22), as a page and in Word: every film and day of stories the
 * campaign has, in the order they go out. What is on it is `core/filmSheet.ts`'s to say; its words, in the
 * folder's language, are here.
 *
 * Drawn from `reference/social-media-in-the-campaign-2026-12-26.md`, journey 5 and part c.
 */
import { clockTempos, documentIsPredominantlyArabic, formatLength, toNumerals, type ManuscriptBlock, type PaceDefaults, type Project, type PublishLanguage, type PublishMade, type StudioDocument } from '@katib/core'
import { listComma } from '@katib/core/listComma'
import { filmColumns, filmSheetHtml, type FilmToShoot } from '@katib/core/filmSheet'
import { dayOf, dayWordsIn, hourOf, inOrder, makesOf } from '@katib/core/posts'
import { beside } from '@katib/core/deliveredWords'
import { aboutLine } from '@katib/core/sheetPage'
import { tableLength, tableOf, tableRows } from '@katib/core/tableRows'
import { formatFor } from '@katib/packs'
import { KINDS_SAID } from '@katib/packs/postingSheet'
import { placeOf } from '@katib/packs/posts'
import type { WordTable } from '@/shared/exportDocx'
import { asItGoesOut } from './asPasted'
import { secondsShown, startShown } from './filmRows'
import { countedInArabic, sheetNumerals } from './sheetWords'

export const FILMS = ['publish.campaign.films-html', 'publish.campaign.films-docx'] as const

const COUNTED_AR: Readonly<Record<string, readonly [string, string, string, string]>> = {
  shots: ['لقطة واحدة', 'لقطتان', 'لقطات', 'لقطة'],
  stories: ['قصة واحدة', 'قصتان', 'قصص', 'قصة'],
}
const WORDS = {
  en: { notes: 'Notes', goesOut: 'goes out', filmedBy: 'filmed by', seconds: (shown: string) => shown, comma: ', ' },
  ar: { notes: 'ملاحظات', goesOut: 'تُنشر', filmedBy: 'تصوير', seconds: (shown: string) => shown.replace(' s', ' ث'), comma: /* @__PURE__ */ listComma('ar') },
}

/** "Instagram reel", «Instagram، ريلز»: the platform and the kind, as the sheet to post from says them. */
export const placeSaid = ({ platform, kind }: NonNullable<ReturnType<typeof placeOf>>, formatId: string, arabic: boolean): string =>
  arabic ? [platform.label, KINDS_SAID[formatId]?.ar ?? kind].join(listComma('ar')) : `${platform.label} ${kind.toLowerCase()}`

function filmOf(written: StudioDocument, project: Pick<Project, 'title' | 'metadata'> | null, language: PublishLanguage, pace: PaceDefaults): FilmToShoot | null {
  const post = asItGoesOut(written, project)
  const format = formatFor(post.formatId)
  const table = tableOf(format)
  if (!table) return null
  const { speakingWpm } = clockTempos(format, pace)
  const arabic = language.code.startsWith('ar')
  const words = arabic ? WORDS.ar : WORDS.en
  const numerals = sheetNumerals(project, arabic)
  const shown = (text: string | number) => toNumerals(String(text), numerals)
  const { across, count } = table.rows
  const named = (own: string, inLanguage?: Readonly<Record<string, string>>) => (arabic && inLanguage?.ar) || own
  const rows = tableRows(post, format, speakingWpm)
  const parts = rows.flatMap(({ cells }) => cells.filter((cell) => cell !== undefined))
  const columns = filmColumns(post, format, speakingWpm, { head: named, notes: words.notes }, documentIsPredominantlyArabic({ ...post, sections: parts }) ? 'rtl' : 'ltr')
  if (columns.length === 0) return null
  const place = placeOf(post.formatId)
  const [day, hour, makes, all] = [dayOf(post), hourOf(post), makesOf(post).trim(), tableLength(rows)]
  const days = dayWordsIn(language.code, project)
  const many = arabic ? countedInArabic(rows.length, shown(rows.length), COUNTED_AR[count[1]] ?? [count[1], count[1], count[1], count[1]]) : `${shown(rows.length)} ${count[rows.length === 1 ? 0 : 1]}`
  return {
    title: post.title.trim(),
    about: [
      ...(place ? [placeSaid(place, post.formatId, arabic)] : []),
      [many, ...(across.times && all.seconds > 0 ? [`${all.about ? '≈ ' : ''}${shown(formatLength(all.seconds))}`] : [])].join(words.comma),
      ...(day ? [`${words.goesOut} ${[days.day(day), ...(hour ? [days.hour(hour)] : [])].join(words.comma)}`] : []),
      ...(makes ? [`${words.filmedBy}${arabic ? ':' : ''} ${beside(makes, language.dir)}`] : []),
    ],
    corner: across.times ? named(across.times.head, across.times.headIn) : named(across.one, across.oneIn),
    rows: rows.map((row, at) =>
      across.times
        ? { by: shown(startShown(row)), ...(row.seconds !== null && { long: words.seconds(shown(secondsShown(row.seconds, row.planned === undefined))) }) }
        : { by: shown(at + 1) },
    ),
    columns,
  }
}

/** The first column, in twentieths of a point, and the size of the words to say, in half points. */
const TIME = 1100
const LARGE = 28
const LARGEST = 40

const wordTable = ({ title, about, corner, rows, columns }: FilmToShoot, { dir }: PublishLanguage): WordTable<string | readonly ManuscriptBlock[]> => ({
  title,
  above: [aboutLine(about, dir)],
  rows: [[corner, ...columns.map(({ head }) => head)], ...rows.map(({ by, long }, at) => [long ? `${by}\n${long}` : by, ...columns.map(({ cells }) => cells[at]!)])],
  widths: [TIME],
  sizes: [undefined, ...columns.map(({ large, largest }) => (largest ? LARGEST : large ? LARGE : undefined))],
  dir,
})

/** Both files, or why there are none. */
export async function filmsToShoot(posts: readonly StudioDocument[], project: Pick<Project, 'title' | 'metadata'> | null, language: PublishLanguage, pace: PaceDefaults): Promise<Pick<PublishMade, 'files' | 'why'>> {
  const films = inOrder(posts).flatMap((post) => filmOf(post, project, language, pace) ?? [])
  if (films.length === 0) return { files: {}, why: { [FILMS[0]]: posts.some(({ formatId }) => tableOf(formatFor(formatId))) ? 'No film or story is written yet.' : 'No films or stories yet.' } }
  const { tablesDocxBytes } = await import('@/shared/exportDocx')
  const name = project?.title.trim() ?? ''
  return { files: { [FILMS[0]]: filmSheetHtml(name, films, language), [FILMS[1]]: await tablesDocxBytes(name || films[0]!.title, films.map((film) => wordTable(film, language))) } }
}
