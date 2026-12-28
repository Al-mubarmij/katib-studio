/**
 * A COUNT, for its checks (ADR 0261): a hundred made-up adverts in each language, a page they were
 * copied from, and the presses a person makes.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Locator, type Page } from '@playwright/test'
import { openLibrary } from './library'

export type CountLanguage = 'en' | 'ar'
export const LANGUAGES: readonly CountLanguage[] = ['en', 'ar']

const english = (n: number) => {
  const kind = ['Two-bedroom flat, third floor, lift, close to the metro', 'Studio for rent near the university, water included', 'Large flat, sea view, quiet street, parking for one car', 'Furnished one-bedroom flat, two months deposit', 'Ground floor with a small garden, pets welcome'][n % 5]!
  return `${kind}, ${n % 3 === 1 ? `${3000 + n * 50} a month` : 'price on request'} (${n + 1})`
}
const arabic = (n: number) => {
  const kind = ['شقة غرفتين وصالة في الدور الثالث، قريبة من المترو', 'استوديو للإيجار قرب الجامعة، المياه داخلة في الإيجار', 'شقة واسعة تطل على البحر في شارع هادئ', 'شقة مفروشة غرفة واحدة، تأمين شهرين', 'دور أرضي بحديقة صغيرة يصلح لعائلة'][n % 5]!
  return `${kind}، ${n % 3 === 1 ? `${3000 + n * 50} في الشهر` : 'السعر عند الاتصال'} (${n + 1})`
}
const hundred = [...Array(100).keys()]

export const COUNT = {
  en: { question: 'Does the advert say the price?', pile: 'Flats to rent', adverts: hundred.map(english), site: 'Homes', more: 'More', when: '2 days ago', language: 'English', find: 'garden', yes: 'Yes', no: 'No', out: 'Out', back: 'Back', start: 'Start', paste: 'Paste a list', takeOut: 'Take out…', name: 'Pile', ask: 'Your question', file: 'Choose a file…', put: 'Put back' },
  ar: { question: 'هل يذكر الإعلان السعر؟', pile: 'شقق للإيجار', adverts: hundred.map(arabic), site: 'سكن', more: 'المزيد', when: 'قبل يومين', language: 'العربية', find: 'حديقه', yes: 'نعم', no: 'لا', out: 'استبعاد', back: 'رجوع', start: 'ابدأ', paste: 'لصق قائمة', takeOut: 'استبعاد…', name: 'كومة', ask: 'سؤالك', file: 'اختيار ملف…', put: 'إعادة' },
} as const
/** The advert says its price where its place leaves one over by three. */
export const says = (n: number) => n % 3 === 1

/** The page the adverts were copied from: the site's name, More, the advert, when. */
export const copiedPage = (w: (typeof COUNT)[CountLanguage]) => w.adverts.flatMap((one) => [w.site, w.more, one, w.when]).join('\n')

/** What a paste brings: the words, and the page's own formatting beside them. */
export async function paste(field: Locator, text: string, html = ''): Promise<void> {
  await field.focus()
  await field.evaluate((el, [words, code]) => {
    const data = new DataTransfer()
    data.setData('text/plain', words!)
    if (code) data.setData('text/html', code)
    // Firefox makes the event without the words it is given; a paste from the keyboard has them.
    const event = new ClipboardEvent('paste', { bubbles: true, cancelable: true })
    Object.defineProperty(event, 'clipboardData', { value: data })
    el.dispatchEvent(event)
  }, [text, html])
}

export interface Kept {
  id: string
  title: string
  formatId?: string
  sections?: { id: string; title: string; body: string }[]
  materials?: { title: string; body: string; proof?: string }[]
  passageLinks?: { material: { quote: string }; manuscript: { quote: string; sectionId: string } }[]
  piles?: { id: string; name: string; day?: string }[]
  counted?: { id: string; text: string; from?: string; answer?: string; aside?: true }[]
}
/** The documents as this device has saved them. */
export const storedDocuments = (page: Page): Promise<Kept[]> =>
  page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open('katib-studio')
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error ?? new Error('IndexedDB request failed'))
    })
    const all = await new Promise<{ formatId?: string }[]>((resolve, reject) => {
      const request = db.transaction('documents', 'readonly').objectStore('documents').getAll()
      request.onsuccess = () => resolve(request.result as never)
      request.onerror = () => reject(request.error ?? new Error('IndexedDB request failed'))
    })
    db.close()
    return all as never
  })
export const storedCount = async (page: Page): Promise<Kept | undefined> => (await storedDocuments(page)).find(({ formatId }) => formatId === 'format.count')

export const example = (page: Page) => page.locator('.count-example__words')
export const answer = (page: Page, name: string) => page.locator('.count-foot--answers').getByRole('button', { name, exact: true })

/** The page's picture in both themes, where pictures are asked for. */
export async function shot(page: Page, name: string, themes: readonly string[] = ['ink', 'paper']): Promise<void> {
  const folder = process.env.COUNT_SHOTS
  if (!folder) return
  mkdirSync(folder, { recursive: true })
  const was = await page.evaluate(() => document.documentElement.dataset.theme)
  for (const theme of themes) {
    await page.evaluate((to) => void (document.documentElement.dataset.theme = to), theme)
    await page.waitForTimeout(250)
    await page.screenshot({ path: `${folder}/${test.info().project.name}-${name}-${theme}.png` })
  }
  await page.evaluate((to) => void (document.documentElement.dataset.theme = to), was)
}

/** New project ▸ Count it yourself, at the desk and on a tablet. */
export async function newCount(page: Page, language: CountLanguage) {
  page.setDefaultTimeout(15_000)
  await openLibrary(page)
  await page.getByRole('button', { name: 'New project' }).click()
  const window = page.getByRole('dialog', { name: 'New project' })
  await expect(window.getByText('Start from material')).toBeVisible()
  await window.getByRole('radio', { name: 'Count it yourself' }).check()
  await window.getByRole('combobox', { name: 'Language' }).selectOption({ label: language === 'ar' ? 'Arabic' : 'English' })
  if (language === 'en') await shot(page, 'new-project')
  await window.getByRole('button', { name: 'Create' }).click()
  await expect(page.locator('.count')).toBeVisible()
}

/** The question, the adverts and the pile's name, and the counting started. */
export async function bringIn(page: Page, language: CountLanguage, list: string = COUNT[language].adverts.join('\n')): Promise<void> {
  const w = COUNT[language]
  // Named in the project's language until there is a question, and in the question's after.
  await page.locator('.count').getByRole('textbox').first().fill(w.question)
  await paste(page.getByRole('textbox', { name: w.paste }), list)
  await expect(page.locator('.count-line')).not.toHaveCount(0)
  await page.getByRole('textbox', { name: w.name }).fill(w.pile)
}

/** A short pile for the end's checks: the first two answered Yes look like one advert. */
export const SHORT = {
  en: {
    flats: ['Furnished one-bedroom, 6,000 a month, two months deposit', 'Studio for rent near the university, water included, 4,200 a month', 'Two rooms and a hall, call for the price', 'Ground floor with garden, pets welcome, 7,500', 'One-bedroom furnished flat, 6,000, deposit of two months'],
    cars: ['Hatchback, 2016, one owner, 310,000', 'Family car, automatic, 2019, 540,000 or near', 'Saloon, new tyres, the price by phone', 'Small van, 2011, works well, 185,000'],
    second: 'Cars for sale',
    sentence: 'Of the flats to rent in this city this week, most will tell you the price.',
    add: 'Add a pile', same: 'Same one', apart: 'Not the same', copy: 'Copy', write: 'Your sentence', goOn: 'Continue',
    once: '3 without the repeats',
    lines: ['Flats to rent: 4 of 5, counted ', 'Cars for sale: 3 of 4, counted '],
  },
  ar: {
    flats: ['شقة مفروشة غرفة واحدة، 6000 في الشهر، تأمين شهرين', 'استوديو للإيجار قرب الجامعة، المياه داخلة في الإيجار، 4200 في الشهر', 'غرفتان وصالة، السعر عند الاتصال', 'دور أرضي بحديقة صغيرة يصلح لعائلة، 7500', 'الشقه المفروشه بغرفة واحده، 6000، والتأمين شهرين'],
    cars: ['هاتشباك موديل 2016، مالك واحد، 310000', 'سيارة عائلية أوتوماتيك 2019، 540000 قابل للتفاوض', 'سيدان بإطارات جديدة، السعر بالهاتف', 'فان صغير 2011 بحالة جيدة، 185000'],
    second: 'سيارات للبيع',
    sentence: 'معظم الشقق المعروضة للإيجار في هذه المدينة هذا الأسبوع تذكر السعر.',
    add: 'إضافة كومة', same: 'مثال واحد', apart: 'مثالان مختلفان', copy: 'نسخ', write: 'جملتك', goOn: 'متابعة',
    once: '3 دون المكرر',
    lines: ['شقق للإيجار: 4 من 5، عُدّت في ', 'سيارات للبيع: 3 من 4، عُدّت في '],
  },
} as const

/** The button that starts a piece from the count, and what the first pile comes to there. */
export const WRITE = { en: 'Write from it', ar: 'ابدأ الكتابة' } as const
export const CAME = { en: '4 of 5', ar: '4 من 5' } as const

/** The short pile, from the first page to its end: Yes to all but the third. */
export async function countedShort(page: Page, language: CountLanguage): Promise<void> {
  const w = COUNT[language]
  const { flats } = SHORT[language]
  await bringIn(page, language, flats.join('\n'))
  await page.locator('.count').getByRole('button', { name: w.start, exact: true }).click()
  for (const [n, text] of flats.entries()) {
    await expect(example(page)).toHaveText(text)
    await answer(page, n === 2 ? w.no : w.yes).click()
  }
  await expect(page.locator('.count-end__yes')).toHaveText('4')
}
export const writeFromIt = (page: Page, language: CountLanguage) => page.locator('.count-foot').getByRole('button', { name: WRITE[language], exact: true })
