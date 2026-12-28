/**
 * A campaign for a café that opens on 14 March, in English and in Arabic, with its month of posts on
 * their days, for the checks of the Calendar (ADR 0258): `calendar.spec.ts` at the desk,
 * `phone-calendar.spec.ts` and `tablet-calendar.spec.ts`. Not a `.spec` file.
 */
import { expect, type Page } from '@playwright/test'
import type { Project, StudioDocument } from '@katib/core'
import { putRecord } from './libraryLoadHelpers'
import { openLibrary, reloadInLibrary } from './library'

const NOW = '2026-12-01T09:00:00.000Z'
export const LANGUAGES = ['en', 'ar'] as const
export type CalendarLanguage = (typeof LANGUAGES)[number]

interface Seeded {
  title: string
  kind: string
  day?: string
  hour?: string
  idea?: 0 | 1 | 2
  stage?: string
  pinned?: true
}
const post = (title: string, kind: string, day?: number, rest: Partial<Seeded> = {}): Seeded => ({ title, kind, ...(day === undefined ? {} : { day: `2027-03-${String(day).padStart(2, '0')}` }), ...rest })

const MONTH: Record<CalendarLanguage, readonly Seeded[]> = {
  en: [
    post('The dough at four', 'instagram-post', 1, { idea: 0, stage: 'approved', hour: '09:00' }),
    post('Where the beans come from', 'instagram-carousel', 2, { idea: 1, hour: '20:00' }),
    post('Three streets, one oven', 'x-post', 3, { idea: 0, stage: 'approved', hour: '09:00' }),
    post('What 9 riyals buys', 'instagram-post', 8, { idea: 2, stage: 'review', hour: '20:00' }),
    post('The first tray', 'tiktok-video', 9, { idea: 0, hour: '18:00' }),
    post('Meet Sara', 'instagram-stories', 9, { hour: '12:00' }),
    post('How to find us', 'x-post', 10, { stage: 'approved' }),
    post('What it costs, line by line', 'x-thread', 11, { idea: 2, hour: '09:00' }),
    post('Doors, seven in the morning', 'instagram-reel', 14, { idea: 0, stage: 'approved', hour: '07:00', pinned: true }),
    post('We are open', 'x-post', 14, { stage: 'approved', hour: '07:05' }),
    post('The first cup', 'snapchat-spotlight', 14, { hour: '08:00' }),
    post('The line outside', 'snapchat-stories', 14, { hour: '09:00' }),
    post('The day after', 'instagram-post', 15, { idea: 1, hour: '20:00' }),
    post('A week in', 'x-thread', 21, { idea: 2, hour: '09:00' }),
    post('Last night of Ramadan', 'instagram-post', 31, { idea: 0, hour: '21:00' }),
    post('The poster by the door', 'instagram-post'),
    post('Staff meal', 'tiktok-video', undefined, { idea: 0 }),
  ],
  ar: [
    post('العجين عند الرابعة فجرًا', 'instagram-post', 1, { idea: 0, stage: 'approved', hour: '09:00' }),
    post('من أين يأتي البن', 'instagram-carousel', 2, { idea: 1, hour: '20:00' }),
    post('ثلاثة شوارع وفرن واحد', 'x-post', 3, { idea: 0, stage: 'approved', hour: '09:00' }),
    post('ماذا تشتري 9 ريالات', 'instagram-post', 8, { idea: 2, stage: 'review', hour: '20:00' }),
    post('أول صينية', 'tiktok-video', 9, { idea: 0, hour: '18:00' }),
    post('تعرّفوا على سارة', 'instagram-stories', 9, { hour: '12:00' }),
    post('كيف تصلون إلينا', 'x-post', 10, { stage: 'approved' }),
    post('الثمن سطرًا سطرًا', 'x-thread', 11, { idea: 2, hour: '09:00' }),
    post('الباب في السابعة صباحًا', 'instagram-reel', 14, { idea: 0, stage: 'approved', hour: '07:00', pinned: true }),
    post('افتتحنا', 'x-post', 14, { stage: 'approved', hour: '07:05' }),
    post('أول فنجان', 'snapchat-spotlight', 14, { hour: '08:00' }),
    post('الطابور في الخارج', 'snapchat-stories', 14, { hour: '09:00' }),
    post('اليوم التالي', 'instagram-post', 15, { idea: 1, hour: '20:00' }),
    post('بعد أسبوع', 'x-thread', 21, { idea: 2, hour: '09:00' }),
    post('آخر ليلة من رمضان', 'instagram-post', 31, { idea: 0, hour: '21:00' }),
    post('اللوحة عند الباب', 'instagram-post'),
    post('وجبة الفريق', 'tiktok-video', undefined, { idea: 0 }),
  ],
}

export const CAFE = {
  en: { project: 'Rawa, Riyadh opening', message: 'Message', ideas: ['Baked here, before you wake', 'From two farms', 'What it costs'], notes: { '2027-03-07': 'Lawyer reads', '2027-03-12': 'Left open', '2027-03-14': 'We open' }, words: 'Nine riyals. The beans, the milk, the baker and the rent, one line each.', caption: 'Caption', lines: 'Lines' },
  ar: { project: 'روا، افتتاح الرياض', message: 'الرسالة', ideas: ['نخبز هنا قبل أن تصحوا', 'من مزرعتين', 'كم يكلّف'], notes: { '2027-03-07': 'المحامي يقرأ', '2027-03-12': 'يوم مفتوح', '2027-03-14': 'نفتتح' }, words: 'تسعة ريالات: البن والحليب والخبّاز والإيجار، لكل واحد سطر.', caption: 'الكابشن', lines: 'النصوص' },
} as const

export const postsOf = (language: CalendarLanguage) => MONTH[language].map((one, at) => ({ ...one, id: `post-${at}` }))

interface Cafe {
  more?: number
  metadata?: Record<string, unknown>
}

/** The campaign's own records, with `more` posts beside the month's own. */
export function cafeRecords(language: CalendarLanguage, { more = 0, metadata = {} }: Cafe = {}): { project: Project; documents: StudioDocument[] } {
  const words = CAFE[language]
  const document = (id: string, title: string, formatId: string, sections: unknown[], rest: object = {}) =>
    ({ id, projectId: 'cafe', title, formatId, status: 'draft', notes: '', createdAt: NOW, updatedAt: NOW, sections, ...rest }) as unknown as StudioDocument
  const posts = [...postsOf(language), ...Array.from({ length: more }, (_, at): Seeded & { id: string } => ({ ...post(`${language === 'ar' ? 'منشور' : 'Post'} ${at + 1}`, 'instagram-post', (at % 28) + 1), id: `more-${at}` }))]
  const documents = [
    document('message', words.message, 'format.message', [{ id: 'm0', role: 'proposition', title: language === 'ar' ? 'الرسالة الرئيسية' : 'Proposition', body: words.words }, ...words.ideas.map((title, at) => ({ id: `idea-${at}`, role: 'pillar', title, body: '' }))]),
    document('lines', words.lines, 'format.lines', [{ id: 'l0', role: 'tagline', title: 'Tagline', body: '' }]),
    ...posts.map(({ id, title, kind, day, hour, idea, stage, pinned }) =>
      document(id, title, `format.${kind}`, [{ id: `${id}-a`, role: 'caption', title: words.caption, body: id === 'post-3' ? words.words : '', ...(idea === undefined ? {} : { threads: [words.ideas[idea]] }) }], {
        ...(day ? { day } : {}),
        ...(hour ? { hour } : {}),
        ...(stage ? { episodeStage: stage } : {}),
        ...(pinned ? { pinned } : {}),
      }),
    ),
  ]
  const project = {
    id: 'cafe', title: words.project, createdAt: NOW, updatedAt: NOW, documentIds: documents.map(({ id }) => id), sharedMaterials: [],
    metadata: { projectTypeId: 'project.campaign', nameChosen: true, dayNotes: words.notes, weekStarts: 0, ...(language === 'ar' ? { language: ['ar'], numerals: 'arab' } : {}), ...metadata },
  } as unknown as Project
  return { project, documents }
}

/** Writes the campaign and opens the Library. */
export async function writeCafe(page: Page, language: CalendarLanguage, cafe: Cafe = {}): Promise<void> {
  await openLibrary(page)
  await expect(page.locator('body')).not.toBeEmpty()
  const { project, documents } = cafeRecords(language, cafe)
  for (const document of documents) await putRecord(page, 'documents', { ...document })
  await putRecord(page, 'projects', { ...project })
  await reloadInLibrary(page)
}

/** One document's record, as the store has it. */
export const storedPost = (page: Page, id: string): Promise<Record<string, unknown>> =>
  page.evaluate(async (wanted) => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open('katib-studio')
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error ?? new Error('IndexedDB request failed'))
    })
    const found = await new Promise<Record<string, unknown>>((resolve, reject) => {
      const request = db.transaction('documents', 'readonly').objectStore('documents').get(wanted)
      request.onsuccess = () => resolve(request.result as never)
      request.onerror = () => reject(request.error ?? new Error('IndexedDB request failed'))
    })
    db.close()
    return found
  }, id)

/** Back to the month from an open post. A post's feed takes the Navigator's room where a window cannot hold
 *  both (ADR 0258), and the Navigator's own button brings it back. */
export async function toCalendar(page: Page): Promise<void> {
  const row = page.getByRole('treeitem').filter({ has: page.locator('.pt-label', { hasText: /^Calendar$/ }) }).first()
  if (!(await row.isVisible())) await page.getByRole('button', { name: 'Navigator', exact: true }).click()
  await row.click()
}
