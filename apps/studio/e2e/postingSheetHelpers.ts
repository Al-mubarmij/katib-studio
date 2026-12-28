/**
 * The day a café opens in Riyadh, for the checks of the sheet somebody posts from (C10-7, ADR 0258 point
 * 14): 14 March with X's thread of six, Instagram's post pinned under it and a film on hold, and the 15th
 * with a post that waits for the lawyer. Hala writes; Reem posts from her phone, with no account.
 * Used by `postingSheet.spec.ts`, `phone-posting-sheet.spec.ts` and `tablet-posting-sheet.spec.ts`.
 * Not a `.spec` file.
 */
import { mkdirSync } from 'node:fs'
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Browser, type BrowserContext, type BrowserContextOptions, type Locator, type Page } from '@playwright/test'
import type { Project, StudioDocument } from '@katib/core'
import { holdClipboard } from './captionSeed'
import { putRecord } from './libraryLoadHelpers'
import { PagesStandIn, SERVER } from './pagesStandIn'
import { openLibrary, reloadInLibrary } from './library'

export type Language = 'en' | 'ar'
export const LANGUAGES = ['en', 'ar'] as const
/** Nine in the morning of the day, in Riyadh. */
export const OPENING = Date.parse('2027-03-14T06:00:00.000Z')

const BOTH = 'افتتحنا في الرياض ☕️ اطلب قبل ظهر الثلاثاء، نحمّصها الأربعاء، وتوصلك الأحد.\n\nRiyadh, we are open. Order by Tuesday noon. We roast on Wednesday & you have it on Sunday.\n\n#قهوة_الرياض #RawaRiyadh'
export const DAY = {
  en: {
    project: 'Rawa, Riyadh opening', zone: 'Riyadh time', day: 'Sunday 14 March', next: 'Monday 15 March', reem: 'Reem',
    thread: { title: 'Why here?', kind: 'X, thread of 6 posts', words: ['Why Riyadh? Six reasons, one cup each ☕️', 'You asked. 412 of you.', 'The beans land in the morning.', '«قهوة الصباح» is what our first customer called it.', 'Nine riyals. The price is on the wall.', 'Come today. rawa.sa/open'], box: (at: number) => `Post ${at} of 6` },
    open: { title: 'We open today', kind: 'Instagram, post', caption: BOTH, picture: 'The shop door, open-door-01', alt: 'An open roastery door in the morning. On the glass, one word: welcome.', first: 'The price is 109 riyals a month, and delivery is on us.', boxes: ['Caption', 'Alt text', 'First comment'] },
    film: { title: '11:58, again', kind: 'TikTok, video', stage: 'On hold', words: 'Nobody may post this yet.' },
    lawyer: { title: 'Cancel in one step', kind: 'X, post', stage: 'In review', words: 'The lawyer has not read this.' },
    better: 'We open at nine, not at ten.', secret: 'The client is late with the money.',
    copy: 'Copy', copied: 'Copied', selected: 'Selected', published: 'Published', undo: 'Undo', next_: 'Next', previous: 'Previous', of: (at: number, all: number) => `${at} of ${all}`, changed: 'Changed', late: 'Changed since it was published', waits: 'Not sent yet', ended: 'This link has ended.', pinned: 'pinned', file: 'posts-to-publish',
  },
  ar: {
    project: 'روى، افتتاح الرياض', zone: 'بتوقيت المملكة العربية السعودية', day: 'الأحد، 14 مارس', next: 'الاثنين، 15 مارس', reem: 'ريم',
    thread: { title: 'ليش جينا؟', kind: 'X، سلسلة من 6 منشورات', words: ['ليش الرياض؟ ستة أسباب، لكل سبب فنجان ☕️', 'لأنكم طلبتم. 412 مرة.', 'البن يوصل الصبح.', 'Rawa تفتح من سبعة.', '9 ريالات. السعر على الجدار.', 'تعالوا اليوم. rawa.sa/open'], box: (at: number) => `المنشور ${at} من 6` },
    open: { title: 'نفتح اليوم', kind: 'Instagram، منشور', caption: BOTH, picture: 'باب المحمصة، open-door-01', alt: 'باب محمصة مفتوح في الصباح، وعلى الزجاج كلمة: أهلًا.', first: 'السعر 109 ريالات في الشهر، والتوصيل علينا.', boxes: ['الكابشن', 'النص البديل', 'التعليق الأول'] },
    film: { title: '11:58 مرة ثانية', kind: 'TikTok، فيديو', stage: 'موقوف', words: 'هذا ما ينزل الآن.' },
    lawyer: { title: 'إلغاء بخطوة واحدة', kind: 'X، منشور', stage: 'قيد المراجعة', words: 'المحامي ما قرأه.' },
    better: 'نفتح في التاسعة، وليس في العاشرة.', secret: 'العميل تأخر في الدفع.',
    copy: 'نسخ', copied: 'نُسخ', selected: 'حُدِّد النص', published: 'نُشر', undo: 'تراجع', next_: 'التالي', previous: 'السابق', of: (at: number, all: number) => `${at} من ${all}`, changed: 'تغيّر', late: 'تغيّر بعد نشره', waits: 'لم يُرسل بعد', ended: 'انتهى هذا الرابط.', pinned: 'يُثبَّت', file: 'المنشورات-للنشر',
  },
} as const

const NOW = '2027-03-10T09:00:00.000Z'
export function dayRecords(language: Language): { project: Project; documents: StudioDocument[] } {
  const w = DAY[language]
  const post = (id: string, title: string, kind: string, day: number, hour: string, episodeStage: string, parts: readonly (readonly [string, string])[], more: object = {}) =>
    ({ id, projectId: 'cafe', title, formatId: `format.${kind}`, status: 'draft', notes: w.secret, createdAt: NOW, updatedAt: NOW, day: `2027-03-${day}`, hour, episodeStage, makes: language === 'ar' ? 'عمر' : 'Omar', sections: parts.map(([role, body], at) => ({ id: `${id}-${at}`, role, title: '', body })), ...more }) as unknown as StudioDocument
  const documents = [
    { id: 'message', projectId: 'cafe', title: language === 'ar' ? 'الرسالة' : 'Message', formatId: 'format.message', status: 'draft', notes: w.secret, createdAt: NOW, updatedAt: NOW, sections: [{ id: 'm0', role: 'proposition', title: '', body: w.secret }] } as unknown as StudioDocument,
    post('thread', w.thread.title, 'x-thread', 14, '09:00', 'approved', w.thread.words.map((body, at) => [at === 0 ? 'hook' : at === 5 ? 'cta' : 'point', body])),
    post('open', w.open.title, 'instagram-post', 14, '09:10', 'approved', [['caption', w.open.caption], ['on-picture', w.secret], ['picture', w.open.picture], ['alt-text', w.open.alt], ['first-comment', w.open.first]], { pinned: true }),
    post('film', w.film.title, 'tiktok-video', 14, '12:00', 'hold', [['seen', w.secret], ['said', w.secret], ['caption', w.film.words]]),
    post('lawyer', w.lawyer.title, 'x-post', 15, '20:00', 'review', [['words', w.lawyer.words]]),
  ]
  const project = {
    id: 'cafe', title: w.project, createdAt: NOW, updatedAt: NOW, documentIds: documents.map(({ id }) => id), sharedMaterials: [],
    metadata: { projectTypeId: 'project.campaign', nameChosen: true, weekStarts: 0, timeZone: 'Asia/Riyadh', ...(language === 'ar' ? { language: ['ar'] } : {}) },
  } as unknown as Project
  return { project, documents }
}

const localeOf = (language: Language) => (language === 'ar' ? 'ar-SA' : 'en-GB')
export const DESK: BrowserContextOptions = { viewport: { width: 1440, height: 900 }, isMobile: false, hasTouch: false, deviceScaleFactor: 1, userAgent: undefined }

export const newPages = (baseURL: string | undefined): PagesStandIn => {
  const pages = new PagesStandIn(new URL(baseURL!).origin)
  pages.clock.ms = OPENING
  return pages
}
/** The server's clock and each page's, moved on together. */
export async function later(pages: PagesStandIn, ms: number, ...open: Page[]): Promise<void> {
  pages.clock.ms += ms
  for (const page of open) await page.clock.fastForward(ms)
}

const optionsFor = ({ isMobile: _mobile, ...use }: BrowserContextOptions, browser: Browser): BrowserContextOptions => (browser.browserType().name() === 'firefox' ? use : { ...use, isMobile: _mobile })

/** Hala, with the campaign on her device and nobody else in it. */
export async function writer(browser: Browser, pages: PagesStandIn, language: Language, use: BrowserContextOptions = DESK): Promise<Page> {
  const context = await browser.newContext({ ...optionsFor(use, browser), locale: localeOf(language), serviceWorkers: 'block' })
  await context.clock.install({ time: OPENING })
  await pages.attach(context)
  const page = await context.newPage()
  page.setDefaultTimeout(15_000)
  await holdClipboard(page)
  await openLibrary(page)
  await expect(page.locator('body')).not.toBeEmpty()
  const { project, documents } = dayRecords(language)
  for (const document of documents) await putRecord(page, 'documents', { ...document })
  await putRecord(page, 'projects', { ...project })
  await reloadInLibrary(page)
  return page
}

export const treeRow = (page: Page, label: string) => page.getByRole('treeitem').filter({ has: page.locator('.pt-label', { hasText: new RegExp(`^${label}$`) }) }).first()
export async function openCalendar(page: Page, language: Language): Promise<void> {
  await page.locator('.project-card', { hasText: DAY[language].project }).locator('.project-open').click()
  await expect(page.locator('.ProseMirror').first()).toBeVisible()
  await treeRow(page, 'Calendar').click()
  await expect(page.locator('.cal-card').first()).toBeVisible()
}
export const card = (page: Page, title: string): Locator => page.locator('.cal-stage .cal-card').filter({ has: page.locator('.cal-card__title', { hasText: new RegExp(`^${title.replace(/[?؟.]/g, '\\$&')}$`) }) })
/** Opens a post from the day, which shows one and says how many more. */
export async function openPost(page: Page, title: string): Promise<void> {
  const more = page.getByRole('button', { name: '2 more' })
  // The month is on the screen before it is asked what it shows.
  await expect(card(page, title).or(more).first()).toBeVisible()
  if (!(await card(page, title).isVisible())) await more.click()
  await card(page, title).dblclick()
  await expect(page.locator('.ProseMirror').first()).toBeVisible()
}
export const sending = (page: Page): Locator => page.getByRole('dialog', { name: 'Send a page' })
export async function openSending(page: Page): Promise<Locator> {
  // The desk's File menu; a tablet has More in the bar at the top.
  const more = page.locator('.phone-bar--editor:visible').getByRole('button', { name: 'More', exact: true })
  await ((await more.isVisible()) ? more : page.getByRole('menuitem', { name: 'File', exact: true })).click()
  await page.getByRole('menuitem', { name: 'Send a page…' }).click()
  await expect(sending(page)).toBeVisible()
  return sending(page)
}
/** Makes the link and gives its address. */
export async function makeLink(page: Page, language: Language): Promise<string> {
  const window = await openSending(page)
  await expect(window.getByLabel('Page', { exact: true })).toHaveValue('post-from')
  await window.getByLabel('For', { exact: true }).fill(DAY[language].reem)
  await window.getByRole('button', { name: 'Create link' }).click()
  // Its own styles, though Hand off was never opened.
  await expect(window.getByRole('button', { name: 'Copy link' }).first()).toHaveCSS('white-space', 'nowrap')
  const link = window.locator('.share-section .acct-value')
  await expect(link).toHaveText(new RegExp(`^${SERVER}/p/`))
  return (await link.textContent())!
}

/** Whoever opens the link: a phone, with no account. */
export async function reader(browser: Browser, pages: PagesStandIn, url: string, language: Language, use: BrowserContextOptions = {}): Promise<{ page: Page; context: BrowserContext }> {
  const context = await browser.newContext({ viewport: { width: 375, height: 667 }, ...optionsFor(use, browser), locale: localeOf(language), serviceWorkers: 'block', timezoneId: 'Europe/London' })
  await context.clock.install({ time: pages.clock.ms })
  await pages.attach(context)
  const page = await context.newPage()
  page.setDefaultTimeout(10_000)
  await holdClipboard(page)
  await page.goto(url)
  await expect(page.locator('.days, article:not([hidden]) .foot, [data-reply]').first()).toBeVisible()
  return { page, context }
}

export const postRow = (page: Page, on: string): Locator => page.locator(`.days a[href="#post-${on}"]`)
export const post = (page: Page, on: string): Locator => page.locator(`#post-${on}`)
export const box = (page: Page, on: string, name: string): Locator => post(page, on).locator('[data-text]').filter({ has: page.getByRole('heading', { name, exact: true }) })
export const act = (page: Page, on: string, name: string): Locator => post(page, on).getByRole('button', { name, exact: true })

export const violations = async (page: Page, inside?: string) => {
  const axe = new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
  return (await (inside ? axe.include(inside) : axe).analyze()).violations.map(({ id, nodes }) => `${id}: ${nodes[0]?.html}`)
}
export const sideways = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)

const SHOTS = new URL('../e2e-shots/C10-7/', import.meta.url)
export async function shot(page: Page, name: string, fullPage = false): Promise<void> {
  mkdirSync(SHOTS, { recursive: true })
  await page.screenshot({ path: new URL(`${test.info().project.name}-${name}.png`, SHOTS).pathname, fullPage })
}
