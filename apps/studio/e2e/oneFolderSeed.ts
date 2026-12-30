/**
 * WHAT IS HANDED OVER, AND WHAT COMES BACK (C9-11, ADR 0259 point 9): jobs 37, 39, 41, 50, 60 and 62 to 68 of
 * `reference/copywriting-studio/08-one-real-job.md`. Rawa's page in both languages, two emails with what the
 * mailer needs, the texts of the checkout by the site's own names, and four ads of two ideas, each in both
 * languages. The files are read by a program that is not the studio (`readFolder`). Not a `.spec` file.
 */
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, relative } from 'node:path'
import { expect, test, type Download, type Locator, type Page } from '@playwright/test'
import type { Project, StudioDocument } from '@katib/core'
import { changePage, passageUntil } from '@katib/core/projectPlaces'
import { shot } from './approveHelpers'
import { fact } from './factsSeed'
import { extractZip } from './helpers'
import { IDEAS, launchRecords, PROJECT, treeRow, type LaunchLanguage, type Page_ } from './launchSeed'
import { openLibrary, reloadInLibrary } from './library'
import { putRecord } from './libraryLoadHelpers'
import { ARABIC, ENGLISH, NAMES, TIED } from './twoLanguagesSeed'

export type Language = LaunchLanguage
export const LANGUAGES = ['en', 'ar'] as const
export { ARABIC, ENGLISH, IDEAS, NAMES, PROJECT, treeRow }

export const MESSAGE = { en: 'Message', ar: 'الرسالة' } as const
export const SARA = { en: 'Sara', ar: 'سارة' } as const
export const YUSUF = { en: 'Yusuf', ar: 'يوسف' } as const
export const CARD = {
  title: 'Checkout',
  /** Job 64: a text asked for at night. */
  refused: ['error_card_refused', 'Your bank did not let this payment through. Try another card.', 'لم يوافق البنك على الدفع. جرّب بطاقة أخرى.'],
} as const
/** A button that says something else until a day (job 47), and what it says after. */
export const UNTIL = { ends: '2027-03-21', now: 'Skip Eid week', words: 'Skip this week' } as const
const AR = { id: 'tr', language: 'Arabic', code: 'ar' }

const AD = [
  ['A-1', 0, ['Order it, then we roast it.', 'We roast on Wednesday. It is at your door on Sunday.', 'Roasted after you order'], ['ما نحمّصها إلا إذا طلبتها.', 'نحمّص الأربعاء، وتوصلك الأحد.', 'محمّصة بعد طلبك']],
  ['A-2', 0, ['When was your coffee roasted?', 'Ours is a day old when it leaves. 89 riyals a month.', 'Coffee a day old'], ['متى حُمّصت قهوتك؟', 'قهوتنا تخرج بعد يوم من تحميصها. 89 ريالًا في الشهر.', 'قهوة عمرها يوم']],
  ['B-1', 1, ['Out of coffee again?', 'A bag every month. 89 riyals, delivery on us.', 'Coffee before you run out'], ['صداع الصباح؟ قهوتك عند الباب.', 'كيس كل شهر بـ89 ريالًا، والتوصيل علينا.', 'قهوة قبل أن تنفد']],
] as const

/** The words of an ad stand at the edge they start from: Arabic at the right of their column, English at its left. */
export async function expectAtTheirOwnEdge(ad: Locator, rtl: boolean) {
  const [width, before, after] = await ad.locator('.fc-says').last().evaluate((line) => {
    const words = document.createRange()
    words.selectNodeContents(line)
    const [column, drawn] = [line.getBoundingClientRect(), words.getBoundingClientRect()]
    return [column.width - drawn.width, drawn.left - column.left, column.right - drawn.right]
  })
  expect(width).toBeGreaterThan(20)
  expect(Math.abs(rtl ? after : before)).toBeLessThan(1)
}

/** The pages of this unit's walks, beside the launch's Message. */
export function folderRecords(language: Language, metadata: Record<string, unknown> = {}, until = false): { project: Project; documents: StudioDocument[] } {
  const { project, documents: launch } = launchRecords(language, [ARABIC, ENGLISH] satisfies Page_[], { ...TIED, language: [language], ...metadata })
  const like = launch[0]!
  const page = (id: string, title: string, formatId: string, sections: unknown[], rest: object = {}) => ({ ...like, id, title, formatId, sections, ...rest }) as StudioDocument
  const ads = AD.map(([title, idea, en, ar], at) => {
    const roles = ['on-picture', 'primary-text', 'headline'] as const
    return page(`ad-${at}`, title, 'format.meta-ad', roles.map((role, part) => ({ id: `ad-${at}-${part}`, role, title: ['On the picture', 'Primary text', 'Headline'][part], body: en[part], threads: [IDEAS[language][idea]] })), {
      translations: [{ ...AR, sections: Object.fromEntries(roles.map((_, part) => [`ad-${at}-${part}`, ar[part]])) }],
      leadsTo: `https://rawa.example/${title.toLowerCase()}`,
    })
  })
  const email = (at: number, title: string, subject: string, dek: string, day: string) =>
    page(`email-${at}`, title, 'format.newsletter', [
      { id: `e${at}-s`, role: 'subject', title: 'Subject', body: subject },
      { id: `e${at}-d`, role: 'dek', title: 'Dek', body: dek },
      { id: `e${at}-b`, role: 'lead', title: 'Lead', body: 'نحمّص يوم الأربعاء.' },
    ], { day, hour: '10:00', goesTo: 'The list, 2,300 people' })
  const strings = page('strings', CARD.title, 'format.microcopy', [
    { id: 's0', role: 'button', title: 'skip_week', body: 'Skip this week', room: 18 },
    { id: 's1', role: 'empty-state', title: 'order_line', body: 'Your order {number} arrives on {date}.' },
    { id: 's2', role: 'button', title: 'resume', body: '=1+1' },
  ], { translations: [{ ...AR, sections: { s0: 'تخطَّ هذا الأسبوع', s1: 'طلبك {number} يصلك {date}، والمجموع 89 ريالًا (شامل الضريبة).', s2: 'ابدأ من جديد' } }] })
  const own = until ? changePage(strings, passageUntil(strings, 's0', { start: 0, end: UNTIL.words.length }, { id: 'u1', at: '2026-12-29T09:00:00.000Z', ...UNTIL })).held : strings
  const documents = [launch.find(({ id }) => id === 'message')!, ...launch.filter(({ id }) => id === 'page-ar' || id === 'page-en'), email(0, 'We open', 'فتحنا في الرياض', 'اطلب قبل ظهر الثلاثاء', '2027-03-14'), email(1, 'The last hour', 'الظهر آخر ساعة', 'وبعده الأسبوع القادم', '2027-03-16'), own, ...ads]
  const price = fact('price', PRICE.was, { name: language === 'ar' ? 'السعر' : 'The price', state: 'settled' })
  return { project: { ...project, documentIds: documents.map(({ id }) => id), facts: [price] }, documents }
}

export async function openFolder(page: Page, language: Language, metadata?: Record<string, unknown>, until?: boolean): Promise<void> {
  page.setDefaultTimeout(15_000)
  await openLibrary(page)
  await expect(page.locator('body')).not.toBeEmpty()
  const { project, documents } = folderRecords(language, metadata, until)
  for (const document of documents) await putRecord(page, 'documents', { ...document })
  await putRecord(page, 'projects', { ...project })
  await reloadInLibrary(page)
  await page.getByRole('button', { name: `Open ${PROJECT[language]}` }).first().click()
}

/** The folder out of its zip, on this computer. */
export async function unpacked(download: Download): Promise<{ at: string; files: string[]; name: string }> {
  const name = download.suggestedFilename()
  const home = mkdtempSync(join(process.env.C911_OUT ?? tmpdir(), 'folder-'))
  const zip = join(home, 'folder.zip')
  await download.saveAs(zip)
  const out = join(home, 'out')
  mkdirSync(out)
  extractZip(zip, out)
  const at = join(out, readdirSync(out)[0]!)
  const walk = (dir: string): string[] => readdirSync(dir).flatMap((one) => (statSync(join(dir, one)).isDirectory() ? walk(join(dir, one)) : [join(dir, one)]))
  return { at, name, files: walk(at).map((file) => relative(at, file)).sort() }
}
/** A sheet as Python's own reader has it, which is no part of the studio: its rows, a dictionary each. */
export function sheet(file: string): Record<string, string>[] {
  const read = 'import csv,json,sys\nprint(json.dumps(list(csv.DictReader(open(sys.argv[1],encoding="utf-8-sig",newline="")))))'
  return JSON.parse(execFileSync('python3', ['-I', '-c', read, file], { encoding: 'utf8' })) as Record<string, string>[]
}
export const words = (file: string): string => readFileSync(file, 'utf8')

/** A file of the folder open in a browser of its own, as whoever is sent it opens it. */
export async function openFile(page: Page, file: string): Promise<Page> {
  const own = await page.context().browser()!.newContext({ viewport: page.viewportSize() })
  const opened = await own.newPage()
  await opened.goto(`file://${file}`)
  return opened
}
/** A file held over the project and let go there. */
export async function dropFile(page: Page, on: Locator, name: string, type: string, content: string): Promise<void> {
  const data = await page.evaluateHandle(([name, type, content]) => {
    const held = new DataTransfer()
    held.items.add(new File([content!], name!, { type }))
    return held
  }, [name, type, content])
  for (const event of ['dragenter', 'dragover', 'drop']) await on.dispatchEvent(event, { dataTransfer: data })
}
export const csv = (rows: readonly (readonly string[])[]): string => rows.map((row) => row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(',')).join('\r\n')

export const PRICE = { was: { en: '89 riyals', ar: '89 ريالًا' }, now: { en: '92 riyals', ar: '92 ريالًا' } } as const

/** Hand off, for somebody, and the folder it makes. */
export async function openHandOff(page: Page, who?: string): Promise<void> {
  await page.getByRole('button', { name: /^Hand off/ }).first().click()
  await expect(page.getByRole('heading', { name: 'Hand off', exact: true, level: 1 })).toBeVisible()
  if (who === undefined) return
  const field = page.getByLabel('For', { exact: true })
  await field.fill(who)
  await field.press('Enter')
}
export async function makeFolder(page: Page): Promise<Awaited<ReturnType<typeof unpacked>>> {
  const button = page.getByRole('button', { name: /^Make the folder/ })
  await expect(button).not.toHaveAttribute('aria-disabled', 'true', { timeout: 20_000 })
  const [download] = await Promise.all([page.waitForEvent('download'), button.click()])
  return unpacked(download)
}

/** Arabic that is drawn from the left: WebKit gives a list's rows the left edge, whatever stands in them. */
const fromTheLeft = (page: Page): Promise<string[]> =>
  page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('body *')].flatMap((one) => {
      const words = [...one.childNodes].filter((node) => node.nodeType === Node.TEXT_NODE).map((node) => node.textContent!.trim()).join(' ')
      const { direction, textAlign, display } = getComputedStyle(one)
      // A name inside a line stands where the line has it.
      return display !== 'inline' && /[\u0620-\u064a]/.test(words) && direction === 'rtl' && textAlign.endsWith('left') && one.checkVisibility() ? [`${one.className}: ${words}`] : []
    }),
  )
/** The screen as it stands. `NO_PICTURES=1` walks with none taken. */
export async function look(page: Page, name: string, themes: readonly string[] = ['ink', 'paper']): Promise<void> {
  expect(await fromTheLeft(page)).toEqual([])
  if (!process.env.NO_PICTURES) await shot(page, name, themes, 'C9-11')
}
/** A file of the folder as its reader has it, whole. */
export async function lookAt(page: Page, name: string): Promise<void> {
  expect(await fromTheLeft(page)).toEqual([])
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0)
  if (process.env.NO_PICTURES) return
  const SHOTS = new URL('../e2e-shots/C9-11/', import.meta.url)
  mkdirSync(SHOTS, { recursive: true })
  await page.screenshot({ path: new URL(`${test.info().project.name}-${name}.png`, SHOTS).pathname, fullPage: true })
}

/** The sheet as whoever bought the ads sends it back: the studio's own, with what the account says of each. */
export function sheetBack(file: string, language: Language, says: Readonly<Record<string, readonly [status: string, reason: string, cost: string, sold: string]>>): string {
  const rows = sheet(file)
  const heads = Object.keys(rows[0]!)
  const more = language === 'ar' ? ['الحالة', 'السبب', 'المبلغ المصروف', 'بيعت'] : ['Approval status', 'Policy details', 'Amount spent (SAR)', 'Orders sold']
  return csv([[...heads, ...more], ...rows.map((row) => [...heads.map((head) => row[head]!), ...(says[row[heads[0]!]!] ?? ['', '', '', ''])])])
}
export const REFUSED = { en: ['Disapproved', 'Health claim'], ar: ['مرفوض', 'ادعاء صحي'] } as const
export const APPROVED = { en: 'Approved', ar: 'مقبول' } as const
