/**
 * The night the price changes after email 2 went out, and the week the roaster broke (jobs 42, 43, 46 and 47 of
 * `reference/copywriting-studio/08-one-real-job.md`; C9-8, ADR 0259 point 8), with the acts their walks share.
 * Every name in it is the job's. Not a `.spec` file.
 */
import AxeBuilder from '@axe-core/playwright'
import { expect, type Locator, type Page } from '@playwright/test'
import type { Project, StudioDocument } from '@katib/core'
import { shot } from './approveHelpers'
import { openLibrary, reloadInLibrary } from './library'
import { putRecord } from './libraryLoadHelpers'

export const LANGUAGES = ['en', 'ar'] as const
export type Language = (typeof LANGUAGES)[number]
export const NOW = '2027-03-01T09:00:00.000Z'

export const WEEK = {
  en: {
    project: 'Rawa in Riyadh', message: 'Message', two: 'Email 2', three: 'Email 3', four: 'Email 4', phone: 'Phone message', page: 'Landing page', ad: 'Search ad', strings: 'Checkout', reel: 'The roaster is on', old: 'Why your coffee tastes old',
    price: '89 riyals a month', now: '109 riyals a month', loud: '89 Riyals a Month, All In.', nowLoud: '109 Riyals a Month, All In.',
    sentWords: 'The box is 89 riyals a month, and delivery is on us.', sentOpening: 'Your box ',
    usual: 'Wednesday', short: 'Thursday',
    lines: ['We roast on Wednesday.', 'Your bag is roasted on Wednesday.', 'We roast it on Wednesday, for you.', 'Roasted every Wednesday.', 'On Wednesday we roast.', 'Roasting day is Wednesday.', 'Every Wednesday, in Riyadh.', 'Wednesday is roasting day.', 'The roaster is on: Wednesday.'],
    order: 'Order by Tuesday noon and it ships this week.', thisWeek: 'this week', nextWeek: 'next week',
    other: 'Saturday',
  },
  ar: {
    project: 'روى في الرياض', message: 'الرسالة', two: 'الرسالة 2', three: 'الرسالة 3', four: 'الرسالة 4', phone: 'رسالة الجوال', page: 'صفحة الهبوط', ad: 'إعلان البحث', strings: 'الدفع', reel: 'المحمصة شغالة الحين', old: 'ليش قهوتك طعمها قديم؟',
    price: '89 ريالًا في الشهر', now: '109 ريالات في الشهر', loud: '89 ريالًا في الشهر، شامل كل شيء.', nowLoud: '109 ريالات في الشهر، شامل كل شيء.',
    sentWords: 'الصندوق بـ 89 ريالًا في الشهر، والتوصيل علينا.', sentOpening: 'صندوقك ',
    usual: 'الأربعاء', short: 'الخميس',
    lines: ['نحمّصها يوم الأربعاء.', 'كيسك يُحمّص يوم الأربعاء.', 'نحمّصها الأربعاء، لك.', 'نحمّصها كل أربعاء، والأربعاء قريب.', 'يوم الأربعاء نحمّص.', 'يوم التحميص هو الأربعاء.', 'كل يوم أربعاء، والأربعاء موعدنا.', 'الأربعاء يوم التحميص.', 'المحمصة شغالة: الأربعاء.'],
    order: 'اطلب قبل ظهر الثلاثاء ونحمّصها هذا الأسبوع.', thisWeek: 'هذا الأسبوع', nextWeek: 'الأسبوع القادم',
    other: 'السبت',
  },
} as const

export function weekRecords(language: Language, { sent = false, metadata = {} }: { sent?: boolean; metadata?: Record<string, unknown> } = {}): { project: Project; documents: StudioDocument[] } {
  const w = WEEK[language]
  const page = (id: string, title: string, kind: string, parts: readonly (readonly [role: string, title: string, body: string])[], rest: object = {}) =>
    ({ id, projectId: 'rawa', title, formatId: `format.${kind}`, status: 'draft', notes: '', createdAt: NOW, updatedAt: NOW, sections: parts.map(([role, name, body], at) => ({ id: `${id}-${at}`, role, title: name, body })), ...rest }) as unknown as StudioDocument
  const [one, two, three, four, five, six, seven, eight, nine] = w.lines
  const documents = [
    page('message', w.message, 'message', [['proposition', '', one]]),
    page('email-2', w.two, 'newsletter', [['intro', '', w.sentWords]], { day: '2027-03-07', hour: '09:00', status: 'final', ...(sent && { episodeStage: 'sent' }) }),
    page('email-3', w.three, 'newsletter', [['intro', '', `${two}\n\n${w.price}.`]]),
    page('email-4', w.four, 'newsletter', [['intro', '', three]], { day: '2027-03-16', hour: '08:00' }),
    page('phone', w.phone, 'phone-message', [['words', '', four]]),
    page('page', w.page, 'landing-page', [['headline', '', `${w.loud}\n\n${five}`], ['cta', '', w.order]]),
    page('ad', w.ad, 'google-search-ad', [['headline', '', six], ['description', '', seven]]),
    page('strings', w.strings, 'microcopy', [['button', 'checkout.day', eight]]),
    page('reel', w.reel, 'instagram-post', [['caption', '', nine]], { day: '2027-03-17', hour: '20:00', episodeStage: 'approved' }),
    page('old', w.old, 'instagram-post', [['caption', '', `${one} ${w.price}.`]], { day: '2027-03-08', hour: '20:00', episodeStage: 'published' }),
  ]
  const project = {
    id: 'rawa', title: w.project, createdAt: NOW, updatedAt: NOW, documentIds: documents.map(({ id }) => id), sharedMaterials: [],
    metadata: { projectTypeId: 'project.campaign', nameChosen: true, weekStarts: 0, timeZone: 'Asia/Riyadh', ...(language === 'ar' ? { language: ['ar'] } : {}), ...metadata },
  } as unknown as Project
  return { project, documents }
}

export async function openWeek(page: Page, language: Language, at: string, seed: Parameters<typeof weekRecords>[1] = {}): Promise<void> {
  page.setDefaultTimeout(15_000)
  await page.clock.install({ time: new Date(at) })
  await openLibrary(page)
  await expect(page.locator('body')).not.toBeEmpty()
  const { project, documents } = weekRecords(language, seed)
  for (const document of documents) await putRecord(page, 'documents', { ...document })
  await putRecord(page, 'projects', { ...project })
  await reloadInLibrary(page)
  await page.locator('.project-card .project-open, .phone-project .phone-item__main').filter({ hasText: WEEK[language].project }).first().click()
}

export const tree = (page: Page): Locator => page.getByRole('tree', { name: 'Project' })
export const treeRow = (page: Page, name: string): Locator => tree(page).getByRole('treeitem').filter({ has: page.locator('.pt-label', { hasText: new RegExp(`^${name}$`) }) }).first()
export const catchUpRow = (page: Page): Locator => tree(page).getByRole('treeitem', { name: /^Catch up/ })
export const properties = (page: Page): Locator => page.getByRole('complementary', { name: 'Properties' })
export const group = (page: Page, name: string | RegExp): Locator => page.getByRole('main').getByRole('region', { name })
export const line = (page: Page): Locator => page.locator('.wt-line')
export const writing = (page: Page): Locator => page.locator('.ProseMirror').filter({ visible: true }).first()
/** The studio's one passing message says this; a walk that fails here says what it said instead, or that it said nothing. */
export const told = (page: Page, text: string | RegExp): Promise<void> => expect(page.locator('.toast-region')).toContainText(text)
/** What stands there, without the marks that keep a name's own direction. */
export const plain = async (one: Locator): Promise<string> => (await one.innerText()).replace(/[\u2066-\u2069]/g, '').replace(/\s+/g, ' ').trim()

/** What this browser keeps of a page. */
export const kept = (page: Page, id: string): Promise<StudioDocument & Record<string, unknown>> =>
  page.evaluate(
    (wanted) =>
      new Promise((resolve, reject) => {
        const opening = indexedDB.open('katib-studio')
        opening.onerror = () => reject(opening.error ?? new Error('no store'))
        opening.onsuccess = () => {
          const read = opening.result.transaction('documents').objectStore('documents').get(wanted)
          read.onsuccess = () => {
            opening.result.close()
            resolve(read.result as StudioDocument & Record<string, unknown>)
          }
        }
      }),
    id,
  )
export const words = async (page: Page, id: string): Promise<string> => (await kept(page, id)).sections.map(({ body }) => body).join('\n')

/** These words of the page, selected as a drag leaves them. */
export async function select(page: Page, wanted: string): Promise<void> {
  await expect(async () => {
    await writing(page).getByText(wanted).first().click()
    await page.waitForTimeout(80)
    await writing(page).evaluate((element, said) => {
      const walk = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
      for (let node = walk.nextNode(); node; node = walk.nextNode()) {
        const at = node.textContent!.indexOf(said)
        if (at < 0) continue
        getSelection()!.setBaseAndExtent(node, at, node, at + said.length)
        return
      }
      throw new Error(`not on the page: ${said}`)
    }, wanted)
    await page.waitForTimeout(80)
    expect(await page.evaluate(() => getSelection()!.toString())).toBe(wanted)
  }).toPass()
}
/** The caret after these words. */
export async function after(page: Page, wanted: string): Promise<void> {
  await select(page, wanted)
  await page.keyboard.press('ArrowRight')
  await page.waitForTimeout(80)
}

export async function menu(page: Page, ...path: string[]): Promise<void> {
  for (const name of path) await page.getByRole('menuitem', { name, exact: true }).first().click()
  // The studio gives the cursor back to the page in the first frames after a menu closes.
  await page.waitForTimeout(200)
}

/** A day typed as a hand types it, whatever way round this browser's field has it. */
export const setDay = (field: Locator, day: string): Promise<void> => field.fill(day)

export async function clean(page: Page, scope: string): Promise<void> {
  await page.waitForTimeout(300)
  const { violations } = await new AxeBuilder({ page }).include(scope).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
  expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map((node) => node.html).join(' ')}`)).toEqual([])
}
/** Arabic drawn from the left: WebKit gives a list's rows the left edge, whatever stands in them. */
export const fromTheLeft = (page: Page): Promise<string[]> =>
  page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('body *')].flatMap((one) => {
      const said = [...one.childNodes].filter((node) => node.nodeType === Node.TEXT_NODE).map((node) => node.textContent!.trim()).join(' ')
      const { direction, textAlign } = getComputedStyle(one)
      return /[\u0620-\u064a]/.test(said) && direction === 'rtl' && textAlign.endsWith('left') && one.checkVisibility() ? [`${one.className}: ${said}`] : []
    }),
  )
/** The screen as it stands. `NO_PICTURES=1` walks with none taken: a picture sets the theme again and waits,
 *  which mends what a writer would see broken. */
export async function look(page: Page, name: string, themes: readonly string[] = ['ink', 'paper']): Promise<void> {
  expect(await fromTheLeft(page)).toEqual([])
  if (!process.env.NO_PICTURES) await shot(page, name, themes, 'C9-8')
}
