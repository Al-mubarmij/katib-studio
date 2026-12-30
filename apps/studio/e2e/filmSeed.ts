/**
 * A reel of 22 seconds in five shots and the three stories that lead to it, in Arabic and in English
 * (job 22 of `reference/copywriting-studio/08-one-real-job.md`), for the checks of ADR 0258's films:
 * `film.spec.ts` at the desk, `phone-film.spec.ts`, `tablet-film.spec.ts` and `filmShared.spec.ts`. The
 * parts are held as C10-2 wrote them, plain sections one after another. In the Arabic film one shot has
 * English on the screen, and one has nobody speaking. Not a `.spec` file.
 */
import { expect, type Page } from '@playwright/test'
import type { Project, StudioDocument } from '@katib/core'
import { CAFE, toCalendar, type CalendarLanguage } from './calendarSeed'
import { putRecord } from './libraryLoadHelpers'
import { openProjectByTouch, openProjectRow, toProjectScreen } from './phoneHelpers'
import { openLibrary, reloadInLibrary } from './library'

export const FILM = {
  ar: {
    title: 'الثلاثاء، 11:58',
    heads: ['الوقت', 'المشهد', 'النص الظاهر على الشاشة', 'ما يُقال'],
    tap: 'الملصق',
    one: 'اللقطة',
    story: 'القصة',
    /** Seconds, seen, on screen, said. */
    shots: [
      [3, 'ساعة حائط فوق المحمصة.', 'الثلاثاء، 11:58', ''],
      [5, 'هالة واقفة، ويدها على المحمصة الباردة.', 'باقي دقيقتان', 'ضايل دقيقتين.'],
      [6, 'هاتفها على الطاولة يضيء: طلب جديد.', 'نحمّصها غدًا', 'اللي بيطلب هلأ بنحمّصله بكرا.'],
      [4, 'العقرب على الثانية عشرة. تقلب الهاتف على وجهه.', '12:00', 'واللي بعده؟ بيستنى الأسبوع الجاي.'],
      [4, 'كيس فاضي عليه ختم: الأربعاء.', 'Roasted when you order', ''],
    ],
    speaker: 'هالة',
    caption: 'هالة تحمّص مرة في الأسبوع. آخر موعد للطلب الثلاثاء، الساعة 12 ظهرًا.\n\nHala roasts once a week. Tuesday, noon, is the last call.',
    storiesTitle: 'قبل ظهر الثلاثاء',
    stories: [
      ['المحمصة مطفأة.', 'بكرا نحمّص', '', 'سؤال: كم كيس تحتاج؟'],
      ['هالة تعدّ الأكياس.', '43 كيسًا إلى الآن', 'هذول طلبوا.', 'رابط: اطلب قبل ظهر الثلاثاء'],
      ['ساعة الحائط.', 'باقي ساعة', '', 'عدّ تنازلي إلى 12:00'],
    ],
  },
  en: {
    title: 'Tuesday, 11:58',
    heads: ['Time', 'Seen', 'On screen', 'Said'],
    tap: 'To tap',
    one: 'Shot',
    story: 'Story',
    shots: [
      [3, 'A clock on the wall over the roaster.', 'Tuesday, 11:58', ''],
      [5, 'Hala stands with a hand on the cold roaster.', 'Two minutes left', 'Two minutes left.'],
      [6, 'Her phone lights up on the table: a new order.', 'We roast it tomorrow', 'Order now and we roast it for you tomorrow.'],
      [4, 'The hand reaches twelve. She turns the phone face down.', '12:00', 'And after that? You wait for next week.'],
      [4, 'An empty bag, stamped Wednesday.', 'نحمّصها بعد ما تطلب', ''],
    ],
    speaker: 'Hala',
    caption: 'Hala roasts once a week. Tuesday, noon, is the last call.',
    storiesTitle: 'Before Tuesday noon',
    stories: [
      ['The roaster is off.', 'We roast tomorrow', '', 'Question: how many bags do you need?'],
      ['Hala counts the bags.', '43 bags so far', 'These have ordered.', 'Link: order before Tuesday noon'],
      ['The clock on the wall.', 'One hour left', '', 'Countdown to 12:00'],
    ],
  },
} as const

const NOW = '2026-12-01T09:00:00.000Z'

export interface FilmSeed {
  /** Shots of the reel instead of the case's: none, for a film nobody has written yet. */
  empty?: boolean
  metadata?: Record<string, unknown>
}

export function filmRecords(language: CalendarLanguage, { empty = false, metadata = {} }: FilmSeed = {}): { project: Project; documents: StudioDocument[] } {
  const w = FILM[language]
  const document = (id: string, title: string, formatId: string, sections: unknown[], rest: object = {}) =>
    ({ id, projectId: 'cafe', title, formatId, status: 'draft', notes: '', createdAt: NOW, updatedAt: NOW, sections, ...rest }) as unknown as StudioDocument
  const [, seen, screen, said] = w.heads
  const shots = (empty ? [[undefined, '', '', '']] as const : w.shots).flatMap(([seconds, a, b, c], at) => [
    { id: `a${at + 1}`, role: 'seen', title: seen, body: a },
    { id: `b${at + 1}`, role: 'on-screen', title: screen, body: b },
    // The first is called in the other language, as in a project in English whose film is in Arabic.
    { id: `c${at + 1}`, role: 'said', title: at === 0 ? FILM[language === 'ar' ? 'en' : 'ar'].heads[3] : said, body: c, ...(seconds !== undefined && { plannedSeconds: seconds }), ...(at === 2 && { speaker: w.speaker }) },
  ])
  const stories = w.stories.flatMap(([a, b, c, d], at) => [
    { id: `sa${at + 1}`, role: 'seen', title: seen, body: a },
    { id: `sb${at + 1}`, role: 'on-screen', title: screen, body: b },
    { id: `sc${at + 1}`, role: 'said', title: said, body: c },
    { id: `sd${at + 1}`, role: 'to-tap', title: w.tap, body: d },
  ])
  const documents = [
    document('message', CAFE[language].message, 'format.message', [{ id: 'm0', role: 'proposition', title: language === 'ar' ? 'الرسالة الرئيسية' : 'Proposition', body: CAFE[language].words }]),
    document('film', w.title, 'format.instagram-reel', [...shots, { id: 'cap', role: 'caption', title: CAFE[language].caption, body: empty ? '' : w.caption }], { day: '2027-03-09', hour: '11:00' }),
    document('stories', w.storiesTitle, 'format.instagram-stories', stories, { day: '2027-03-08', hour: '20:00' }),
  ]
  const project = {
    id: 'cafe', title: CAFE[language].project, createdAt: NOW, updatedAt: NOW, documentIds: documents.map(({ id }) => id), sharedMaterials: [],
    metadata: { projectTypeId: 'project.campaign', nameChosen: true, weekStarts: 0, ...(language === 'ar' ? { language: ['ar'] } : {}), ...metadata },
  } as unknown as Project
  return { project, documents }
}

export async function writeFilm(page: Page, language: CalendarLanguage, seed: FilmSeed = {}): Promise<void> {
  await openLibrary(page)
  await expect(page.locator('body')).not.toBeEmpty()
  const { project, documents } = filmRecords(language, seed)
  for (const document of documents) await putRecord(page, 'documents', { ...document })
  await putRecord(page, 'projects', { ...project })
  await reloadInLibrary(page)
}

/** Writes the campaign and opens its reel, or its stories, at the desk. */
export async function openFilm(page: Page, language: CalendarLanguage, { stories = false, ...seed }: FilmSeed & { stories?: boolean } = {}): Promise<void> {
  page.setDefaultTimeout(15_000)
  await writeFilm(page, language, seed)
  await page.locator('.project-card', { hasText: CAFE[language].project }).locator('.project-open').click()
  await expect(page.locator('.ProseMirror').first()).toBeVisible()
  await toCalendar(page)
  const title = stories ? FILM[language].storiesTitle : FILM[language].title
  await page.locator('.cal-stage .cal-card').filter({ has: page.locator('.cal-card__title', { hasText: title }) }).dblclick()
  await expect(page.locator('.tr-time')).toHaveCount(stories ? 3 : seed.empty ? 1 : 5)
  // The feed comes in beside the page, and the columns take their width.
  await expect(page.locator('.feed-steps')).toBeVisible()
  await page.waitForTimeout(200)
}

/** The same, by touch, on a phone. */
export async function openFilmByTouch(page: Page, language: CalendarLanguage, { stories = false, ...seed }: FilmSeed & { stories?: boolean } = {}): Promise<void> {
  page.setDefaultTimeout(15_000)
  await writeFilm(page, language, seed)
  await openProjectByTouch(page, CAFE[language].project)
  await toProjectScreen(page)
  await openProjectRow(page, 'Calendar')
  await page.locator(`.cal-dot-day[data-day="${stories ? '2027-03-08' : '2027-03-09'}"]`).tap()
  await page.locator('.cal-phone [data-post]').filter({ has: page.getByText(stories ? FILM[language].storiesTitle : FILM[language].title, { exact: true }) }).first().tap()
  await expect(page.locator('.tr-time')).toHaveCount(stories ? 3 : seed.empty ? 1 : 5)
  await page.waitForTimeout(200)
}

/** And on a tablet. */
export async function openFilmOnATablet(page: Page, language: CalendarLanguage, { stories = false, ...seed }: FilmSeed & { stories?: boolean } = {}): Promise<void> {
  page.setDefaultTimeout(15_000)
  await writeFilm(page, language, seed)
  await page.locator('.project-card', { hasText: CAFE[language].project }).locator('.project-open').tap()
  await expect(page.locator('.ProseMirror').first()).toBeVisible()
  const calendar = page.getByRole('treeitem', { name: /^Calendar/ }).first()
  if (!(await calendar.isVisible())) await page.getByRole('button', { name: 'Show navigator' }).first().tap()
  await calendar.tap()
  const card = page.locator('.cal-stage .cal-card').filter({ has: page.getByText(stories ? FILM[language].storiesTitle : FILM[language].title, { exact: true }) })
  await card.tap()
  await card.dblclick()
  await expect(page.locator('.tr-time')).toHaveCount(stories ? 3 : seed.empty ? 1 : 5)
  await page.waitForTimeout(200)
}
