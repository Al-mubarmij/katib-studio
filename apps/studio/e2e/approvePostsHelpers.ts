/**
 * The month a coffee roaster's client answers in a taxi (C10-8, ADR 0258 point 15; jobs 40 and 57 of
 * `08-one-real-job.md`): 28 posts from 28 February to 28 March 2027, on Instagram, TikTok and X, each kind
 * among them. Noura writes; Lina answers from one address, with no account, and so does Hala when asked.
 * Used by `approvePosts.spec.ts`, `phone-approve-posts.spec.ts` and `tablet-approve-posts.spec.ts`.
 * Not a `.spec` file.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Browser, type BrowserContext, type BrowserContextOptions, type Locator, type Page } from '@playwright/test'
import type { Project, StudioDocument } from '@katib/core'
import { toCalendar } from './calendarSeed'
import { putRecord } from './libraryLoadHelpers'
import { PagesStandIn, SERVER } from './pagesStandIn'
import { openLibrary, reloadInLibrary } from './library'

export type Language = 'en' | 'ar'
export const LANGUAGES = ['en', 'ar'] as const
/** Eight in the evening of 21 February in Riyadh, when the month is written. */
export const EVENING = Date.parse('2027-02-21T17:00:00.000Z')
export const MINUTE = 60_000
export const HOUR = 60 * MINUTE

/** Title, kind, day of the month (29 and on are March's), hour, and the caption in both languages. */
const MONTH = [
  ['ما نحمّصها إلا إذا طلبتها', 'instagram-post', 0, '20:00', 'أهلًا، نحن روا.\nنحمّص قهوتك بعد أن تطلبها، لا قبل.', 'Hello, we are Rawa.\nWe roast your coffee after you order it, not before.'],
  ['ثلاثة أسئلة قبل أول كيس', 'x-thread', 1, '09:00', '', ''],
  ['من يحمّص قهوتك؟', 'tiktok-video', 2, '18:00', 'هالة، كل أربعاء، من السادسة صباحًا.', 'Hala, every Wednesday, from six in the morning.'],
  ['الكيس الفاضي', 'instagram-post', 4, '20:00', 'هذا الكيس فاضي لأنك ما طلبت بعد.\n\nاطلب قبل ظهر الثلاثاء، نحمّصها الأربعاء، وتوصلك الأحد في الرياض.', 'This bag is empty because you have not ordered yet.\n\nOrder by Tuesday noon. We roast on Wednesday, and you have it on Sunday in Riyadh.'],
  ['الطلب على سطر', 'x-post', 5, '09:00', 'نوعان، كيسان، صندوق واحد في الشهر.', 'Two coffees, two bags, one box a month.'],
  ['ماذا في الصندوق', 'instagram-stories', 6, '12:00', '', ''],
  ['كيف تعمل: سبع شرائح', 'instagram-carousel', 8, '20:00', 'احفظها، وارجع لها يوم الثلاثاء.', 'Save it, and come back to it on Tuesday.'],
  ['11:58', 'instagram-reel', 9, '11:00', 'دقيقتان قبل أن يُغلق الطلب.', 'Two minutes before the order closes.'],
  ['الثلاثاء ظهرًا', 'x-post', 9, '12:00', 'بقي للطلب ساعات. الموعد 12 ظهرًا.', 'Hours left to order. It closes at 12 noon.'],
  ['شو يعني محمّصة هذا الأسبوع', 'instagram-post', 11, '20:00', 'التاريخ على الكيس هو يوم التحميص.', 'The date on the bag is the day it was roasted.'],
  ['الكيس الأول', 'tiktok-video', 12, '18:00', 'أول كيس نحمّصه في الرياض.', 'The first bag we roast in Riyadh.'],
  ['غدًا نفتح', 'x-post', 13, '21:00', 'غدًا، التاسعة صباحًا.', 'Tomorrow, nine in the morning.'],
  ['ليش جينا؟', 'x-thread', 14, '09:00', '', ''],
  ['نفتح اليوم', 'instagram-post', 14, '09:10', 'افتتحنا في الرياض ☕️ أول كيس على حسابنا.', 'Riyadh, we are open ☕️ The first bag is on us.'],
  ['من عمّان إلى الرياض', 'instagram-carousel', 15, '20:00', 'من عمّان إلى الرياض، بالطائرة كل أسبوع.', 'From Amman to Riyadh, by air each week.'],
  ['أول طلب', 'x-post', 16, '10:00', 'أول طلب وصلنا الساعة 9:04.', 'Our first order came at 9:04.'],
  ['كيف تطحنها', 'instagram-reel', 17, '18:00', 'الطحن على طريقتك في البيت.', 'Ground for the way you make it at home.'],
  ['سؤال اليوم', 'instagram-stories', 18, '12:00', '', ''],
  ['مها تقولها', 'instagram-post', 18, '20:00', '«أنا ما بدي أفكر فيها، بدي يصير عندي قهوة.» مها، عمّان', '“I do not want to think about it. I want to have coffee.” Maha, Amman'],
  ['التحميص الأربعاء', 'tiktok-video', 19, '18:00', 'هكذا يبدو الأربعاء عندنا.', 'This is a Wednesday here.'],
  ['كم فنجانًا في الكيس', 'x-post', 21, '09:00', '500 غرام، نحو 30 فنجانًا.', '500 grams, about 30 cups.'],
  ['يوم واحد متأخر', 'x-post', 22, '10:00', 'تأخر كيسك؟ راسلنا، والتالي على حسابنا.', 'Is your bag late? Write to us, and the next is on us.'],
  ['صندوق التعارف', 'instagram-post', 23, '20:00', 'محصولان، واختر ما يعجبك.', 'Two coffees. Keep the one you like.'],
  ['الثلاثاء مرة ثانية', 'tiktok-video', 24, '11:00', 'كل ثلاثاء، 12 ظهرًا.', 'Every Tuesday, at 12 noon.'],
  ['توقفها متى تبي', 'instagram-carousel', 25, '20:00', 'أوقفها من جوالك قبل خمسة أيام من التجديد.', 'Stop it from your phone, five days before it renews.'],
  ['رد على سؤال', 'x-post', 26, '09:00', 'نعم، الضريبة والتوصيل داخل السعر.', 'Yes, tax and delivery are in the price.'],
  ['قبل العيد', 'tiktok-video', 27, '18:00', 'قهوة العيد تُطلب قبل الثلاثاء.', 'Coffee for Eid is ordered by Tuesday.'],
  ['شهر من القهوة', 'instagram-post', 28, '20:00', 'شكرًا لأول 203 بيوت.', 'Thank you to the first 203 homes.'],
] as const
export const SECRET = 'Lina is late with the money.'
const SLIDES = ['ما نحمّصها إلا إذا طلبتها.\nWe roast it only once you order.', 'الأحد: تطلب.\nSunday: you order.', 'الثلاثاء 12 ظهرًا: يُغلق الطلب.\nTuesday, 12 noon: orders close.', 'الأربعاء: نحمّص.\nWednesday: we roast.', '89 ريالًا في الشهر.\n89 riyals a month.', 'الأحد: توصلك في الرياض.\nSunday: at your door in Riyadh.', 'طلب الصندوق\nOrder the box']
const THREAD = ['ليش ما نحمّص قبل ما تطلب؟ ثلاثة أسباب.', 'القهوة تتغير بعد التحميص بأسبوعين.', 'لا نرمي شيئًا، فلا تدفع ثمنه.', 'rawa.example/ar']

export const titleOf = (at: number) => MONTH[at]![0]
const dayOf = (offset: number) => (offset === 0 ? '2027-02-28' : `2027-03-${String(offset).padStart(2, '0')}`)
const NOW = '2027-02-20T09:00:00.000Z'

export function monthRecords(language: Language): { project: Project; documents: StudioDocument[] } {
  const partsOf = (kind: string, title: string, ar: string, en: string): (readonly [string, string, number?])[] => {
    const both = `${ar}\n\n${en}`
    if (kind === 'x-post') return [['words', both]]
    if (kind === 'x-thread') return THREAD.map((words, at) => [at === 0 ? 'hook' : at === 3 ? 'cta' : 'point', words])
    if (kind === 'instagram-carousel') return [...SLIDES.map((words) => ['slide', words] as const), ['caption', both]]
    if (kind === 'instagram-stories') return [['seen', 'الصندوق مفتوح على الطاولة.'], ['on-screen', 'خمّن ماذا في الداخل'], ['to-tap', 'rawa.example/ar'], ['seen', 'الكيسان والبطاقة.'], ['on-screen', 'محصولان، واختر']]
    if (kind === 'instagram-reel' || kind === 'tiktok-video') return [['seen', 'ساعة الجدار تقترب من 12.', 3], ['on-screen', title], ['said', 'بقيت دقيقتان.', 4], ['seen', 'يد تضغط «طلب الصندوق».', 2], ['said', 'اطلبها، ونحمّصها غدًا.', 5], ['caption', both]]
    return [['caption', both], ['on-picture', title], ['picture', 'كيس قهوة فاضي على طاولة بيضاء، فوقه تاريخ الأربعاء.'], ['alt-text', 'كيس فارغ على طاولة.'], ['first-comment', 'rawa.example/ar']]
  }
  const documents = [
    { id: 'message', projectId: 'rawa', title: language === 'ar' ? 'الرسالة' : 'Message', formatId: 'format.message', status: 'draft', notes: SECRET, createdAt: NOW, updatedAt: NOW, sections: [{ id: 'm0', role: 'proposition', title: '', body: SECRET }] },
    ...MONTH.map(([title, kind, offset, hour, ar, en], at) => ({
      id: `p${at + 1}`, projectId: 'rawa', title, formatId: `format.${kind}`, status: 'draft', notes: SECRET, createdAt: NOW, updatedAt: NOW, day: dayOf(offset), hour, episodeStage: 'review', makes: 'Omar',
      sections: partsOf(kind, title, ar, en).map(([role, body, plannedSeconds], part) => ({ id: `p${at + 1}-${part}`, role, title: '', body, notes: SECRET, ...(plannedSeconds ? { plannedSeconds } : {}) })),
    })),
  ] as unknown as StudioDocument[]
  const project = {
    id: 'rawa', title: language === 'ar' ? 'روا في الرياض' : 'Rawa in Riyadh', createdAt: NOW, updatedAt: NOW, documentIds: documents.map(({ id }) => id), sharedMaterials: [],
    metadata: { projectTypeId: 'project.campaign', nameChosen: true, weekStarts: 0, timeZone: 'Asia/Riyadh', language: [language] },
  } as unknown as Project
  return { project, documents }
}

export const WORDS = {
  en: { project: 'Rawa in Riyadh', lina: 'Lina', hala: 'Hala', waiting: 'Waiting', approved: 'Approved', change: 'Change', asked: 'Change requested', approve: 'Approve', ask: 'Request a change', send: 'Send', unsent: 'Not sent yet', changed: 'Changed since your answer', ended: 'This link has ended.', next: 'Next', slide: (at: number) => `${at} of 7`, asks: 'Not before Maha agrees in writing.' },
  ar: { project: 'روا في الرياض', lina: 'لينا', hala: 'هالة', waiting: 'بانتظار ردّك', approved: 'موافقة', change: 'تعديل', asked: 'طُلب تعديل', approve: 'موافقة', ask: 'طلب تعديل', send: 'إرسال', unsent: 'لم يُرسل بعد', changed: 'تغيّر بعد ردّك', ended: 'انتهى هذا الرابط.', next: 'التالي', slide: (at: number) => `${at} من 7`, asks: 'مو قبل ما توافق مها كتابةً.' },
} as const

const optionsFor = ({ isMobile, ...use }: BrowserContextOptions, browser: Browser): BrowserContextOptions => (browser.browserType().name() === 'firefox' ? use : { ...use, isMobile })
const localeOf = (language: Language) => (language === 'ar' ? 'ar-SA' : 'en-GB')
const DESK: BrowserContextOptions = { viewport: { width: 1440, height: 900 }, isMobile: false, hasTouch: false, deviceScaleFactor: 1, userAgent: undefined }

export const newPages = (baseURL: string | undefined): PagesStandIn => {
  const pages = new PagesStandIn(new URL(baseURL!).origin)
  pages.clock.ms = EVENING
  return pages
}
/** The server's clock and each page's, moved on together. */
export async function later(pages: PagesStandIn, ms: number, ...open: Page[]): Promise<void> {
  pages.clock.ms += ms
  for (const page of open) await page.clock.fastForward(ms)
}

/** Noura, with the campaign on her device and nobody else in it. */
export async function noura(browser: Browser, pages: PagesStandIn, language: Language, use: BrowserContextOptions = DESK): Promise<Page> {
  const context = await browser.newContext({ ...optionsFor(use, browser), locale: localeOf(language), serviceWorkers: 'block' })
  await context.clock.install({ time: pages.clock.ms })
  await pages.attach(context)
  const page = await context.newPage()
  page.setDefaultTimeout(15_000)
  await openLibrary(page)
  await expect(page.locator('body')).not.toBeEmpty()
  const { project, documents } = monthRecords(language)
  for (const document of documents) await putRecord(page, 'documents', { ...document })
  await putRecord(page, 'projects', { ...project })
  await reloadInLibrary(page)
  return page
}

export const sending = (page: Page): Locator => page.getByRole('dialog', { name: 'Send a page' })
/** The window as it is made, with everybody's page chosen. */
export async function fillWindow(page: Page, forWhom: string): Promise<string> {
  const window = sending(page)
  await window.getByLabel('Page', { exact: true }).selectOption('approve')
  await window.getByLabel('For', { exact: true }).fill(forWhom)
  await window.getByRole('button', { name: 'Create link' }).filter({ visible: true }).click()
  // Its pictures are made first, which takes a busy computer more than a moment.
  await expect(window.getByRole('button', { name: 'Copy link' }).first()).toHaveCSS('white-space', 'nowrap', { timeout: 30_000 })
  const link = window.locator('.share-section .acct-value')
  await expect(link).toHaveText(new RegExp(`^${SERVER}/p/`))
  return (await link.textContent())!
}
export async function openProject(page: Page, language: Language): Promise<void> {
  await page.locator('.project-card', { hasText: WORDS[language].project }).locator('.project-open').click()
  await expect(page.locator('.ProseMirror').first()).toBeVisible()
}
/** The month of the posts: it opens on today's, a week before them. */
export async function toMarch(page: Page): Promise<void> {
  await toCalendar(page)
  const month = page.getByRole('heading', { level: 1 }).filter({ hasText: '2027' })
  await expect(month).toBeVisible()
  if (/February|فبراير/.test((await month.textContent())!)) await page.getByRole('button', { name: 'Next month' }).click()
}

/** Whoever opens the link, on a phone and with no account. */
export async function client(browser: Browser, pages: PagesStandIn, url: string, language: Language, use: BrowserContextOptions = {}): Promise<{ page: Page; context: BrowserContext }> {
  const context = await browser.newContext({ viewport: { width: 375, height: 667 }, ...optionsFor(use, browser), locale: localeOf(language), serviceWorkers: 'block', timezoneId: 'Europe/London' })
  await context.clock.install({ time: pages.clock.ms })
  await pages.attach(context)
  const page = await context.newPage()
  page.setDefaultTimeout(10_000)
  await page.goto(url)
  await expect(page.locator('.counts')).toBeVisible()
  return { page, context }
}
/** The nth post, from 1, as people will see them. */
export const post = (page: Page, at: number): Locator => page.locator(`article[data-of="${at}"]`)
export const press = (at: Locator, name: string): Locator => at.getByRole('button', { name, exact: true })
export const count = (page: Page, name: string): Locator => page.locator('.counts').getByRole('button', { name: new RegExp(`^${name}`) })
export const fold = (at: Locator): Locator => at.locator('.fold')
/** Lets a fold settle: a press just after one is nobody's. */
export const settled = (page: Page) => page.clock.runFor(1_000)

/** Her yes to one, her name typed with the first. */
export async function approves(page: Page, at: number, language: Language, name?: string): Promise<void> {
  const w = WORDS[language]
  await press(post(page, at), w.approve).click()
  if (name) {
    await post(page, at).locator('input').fill(name)
    // The form's own button says Approve too.
    await press(post(page, at).locator('form'), w.approve).click()
  }
  await expect(post(page, at).locator('.look')).toBeHidden()
  await settled(page)
}
export async function asksFor(page: Page, at: number, language: Language, words: string, name?: string): Promise<void> {
  const w = WORDS[language]
  await press(post(page, at), w.ask).click()
  if (name) await post(page, at).locator('input').fill(name)
  await post(page, at).locator('textarea').fill(words)
  await press(post(page, at), w.send).click()
  await expect(post(page, at).locator('.look')).toBeHidden()
  await settled(page)
}
/** What the server holds, answer by answer. */
export const answersHeld = (pages: PagesStandIn) => pages.asked.filter(({ method, path }) => method === 'POST' && path.endsWith('/answers')).map(({ body }) => JSON.parse(body) as { on: string; said: string; authorName: string; body: string; key?: string })

const SHOTS = new URL('../e2e-shots/C10-8/', import.meta.url)
export async function shot(page: Page, name: string, fullPage = false): Promise<void> {
  mkdirSync(SHOTS, { recursive: true })
  await page.screenshot({ path: new URL(`${test.info().project.name}-${name}.png`, SHOTS).pathname, fullPage })
}
