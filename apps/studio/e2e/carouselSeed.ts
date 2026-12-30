/**
 * A carousel of seven slides, in Arabic and in English, for the checks of ADR 0258's slides:
 * `carousel.spec.ts` at the desk, `phone-carousel.spec.ts`, `tablet-carousel.spec.ts` and
 * `carouselShared.spec.ts`. In it are a bold word, lines broken by hand, an emoji and a digit first, a
 * slide's meaning and note, and a translation of some of them. Its slides are held as C10-2 wrote them.
 * Not a `.spec` file.
 */
import { expect, type Page } from '@playwright/test'
import type { Project, StudioDocument } from '@katib/core'
import { CAFE, toCalendar, type CalendarLanguage } from './calendarSeed'
import { putRecord } from './libraryLoadHelpers'
import { openLibrary, reloadInLibrary } from './library'

export const CAROUSEL = {
  ar: {
    title: 'ليش قهوتك طعمها قديم؟',
    word: 'الشريحة',
    many: 'الشرائح',
    slides: ['ليش قهوتك طعمها قديم؟', 'القهوة تبدأ تفقد طعمها من يوم تُحمّص ☕️', 'على الرف، ما أحد يقول لك متى حُمّصت.', '3 أيام من المحمصة إلى بابك.', 'نحمّصها بعد ما تطلب.\n89 ريالًا\nفي الشهر.', 'أنا ما بدي أفكر فيها. بدي أفتح الخزانة وألاقيها. مها، عمّان', 'اطلب قبل ظهر الثلاثاء. توصلك الأحد.'],
    words: [4, 8, 8, 6, 8, 11, 6],
    big: '89 ريالًا',
    caption: 'نحمّص مرة في الأسبوع، يوم الأربعاء. اللي يطلب بعد ظهر الثلاثاء ننتظره للأسبوع الجاي، وما نبيعه كيسًا قديمًا.\n\nWe roast once a week, on Wednesday. Order after Tuesday noon and yours waits for the next one.',
    meaning: 'We roast it after you order. 89 riyals a month.',
    note: 'The price is the big word. A roaster behind it, no beans.',
    into: { id: 't-en', language: 'English', code: 'en', sections: { s1: 'Why does your coffee taste old?', s5: 'We roast it after you order.\n89 riyals\na month.' } },
  },
  en: {
    title: 'Why your coffee tastes old',
    word: 'Slide',
    many: 'Slides',
    slides: ['Why does your coffee taste old?', 'Coffee starts to lose its taste the day it is roasted ☕️', 'On the shelf, nobody tells you when that was.', '3 days from the roastery to your door.', 'We roast it after you order.\n89 riyals\na month.', 'I do not want to think about it. I want to open the cupboard and find it. Maha, Amman', 'Order before Tuesday noon. Yours comes on Sunday.'],
    words: [6, 12, 9, 8, 10, 19, 8],
    big: '89 riyals',
    caption: 'We roast once a week, on Wednesday. Order after Tuesday noon and yours waits for the next one, because we do not sell an old bag to anybody.',
    meaning: 'The price is by the month, and nobody has to remember it.',
    note: 'The price is the big word. A roaster behind it, no beans.',
    into: { id: 't-ar', language: 'Arabic', code: 'ar', sections: { s1: 'ليش قهوتك طعمها قديم؟', s5: 'نحمّصها بعد ما تطلب.\n89 ريالًا\nفي الشهر.' } },
  },
} as const

const NOW = '2026-12-01T09:00:00.000Z'

interface Seed {
  translated?: boolean
  metadata?: Record<string, unknown>
}

export function carouselRecords(language: CalendarLanguage, { translated = true, metadata = {} }: Seed = {}): { project: Project; documents: StudioDocument[] } {
  const w = CAROUSEL[language]
  const document = (id: string, title: string, formatId: string, sections: unknown[], rest: object = {}) =>
    ({ id, projectId: 'cafe', title, formatId, status: 'draft', notes: '', createdAt: NOW, updatedAt: NOW, sections, ...rest }) as unknown as StudioDocument
  const slides = w.slides.map((body, at) => ({
    // One is called in the other language, as every slide of an Arabic post is in a project that is in English.
    id: `s${at + 1}`, role: 'slide', title: at === 1 ? CAROUSEL[language === 'ar' ? 'en' : 'ar'].word : w.word, body,
    ...(at === 4 && { marks: [{ kind: 'bold', start: body.indexOf(w.big), end: body.indexOf(w.big) + w.big.length }], meaning: w.meaning, handoffNote: w.note }),
  }))
  const documents = [
    document('message', CAFE[language].message, 'format.message', [{ id: 'm0', role: 'proposition', title: language === 'ar' ? 'الرسالة الرئيسية' : 'Proposition', body: CAFE[language].words }]),
    document('carousel', w.title, 'format.instagram-carousel', [...slides, { id: 'cap', role: 'caption', title: CAFE[language].caption, body: w.caption }], {
      day: '2027-03-08', hour: '20:00',
      ...(translated && { translations: [w.into] }),
    }),
    document('picture', language === 'ar' ? 'اللوحة عند الباب' : 'The poster by the door', 'format.instagram-post', [{ id: 'p1', role: 'caption', title: CAFE[language].caption, body: w.slides[0] }], { day: '2027-03-15' }),
  ]
  const project = {
    id: 'cafe', title: CAFE[language].project, createdAt: NOW, updatedAt: NOW, documentIds: documents.map(({ id }) => id), sharedMaterials: [],
    metadata: { projectTypeId: 'project.campaign', nameChosen: true, weekStarts: 0, ...(language === 'ar' ? { language: ['ar'] } : {}), ...metadata },
  } as unknown as Project
  return { project, documents }
}

/** Writes the campaign and opens its carousel, at the desk. */
export async function openCarousel(page: Page, language: CalendarLanguage, seed: Seed = {}): Promise<void> {
  page.setDefaultTimeout(15_000)
  await writeCarousel(page, language, seed)
  await page.locator('.project-card', { hasText: CAFE[language].project }).locator('.project-open').click()
  await expect(page.locator('.ProseMirror').first()).toBeVisible()
  await toCalendar(page)
  await page.locator('.cal-stage .cal-card').filter({ has: page.locator('.cal-card__title', { hasText: CAROUSEL[language].title }) }).dblclick()
  await expect(page.locator('.sl-row')).toHaveCount(7)
  await expect(page.locator('.feed-strip')).toBeVisible()
  await page.waitForTimeout(200)
}

export async function writeCarousel(page: Page, language: CalendarLanguage, seed: Seed = {}): Promise<void> {
  await openLibrary(page)
  await expect(page.locator('body')).not.toBeEmpty()
  const { project, documents } = carouselRecords(language, seed)
  for (const document of documents) await putRecord(page, 'documents', { ...document })
  await putRecord(page, 'projects', { ...project })
  await reloadInLibrary(page)
}
