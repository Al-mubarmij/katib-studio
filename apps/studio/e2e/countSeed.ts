/**
 * A COUNT, for its checks (ADR 0261): a hundred made-up adverts in each language, a page they were
 * copied from, and the presses a person makes.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Locator, type Page } from '@playwright/test'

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
    el.dispatchEvent(new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData: data }))
  }, [text, html])
}

export interface Kept {
  id: string
  title: string
  piles?: { id: string; name: string; day?: string }[]
  counted?: { id: string; text: string; from?: string; answer?: string; aside?: true }[]
}
/** The count as this device has saved it. */
export const storedCount = (page: Page): Promise<Kept | undefined> =>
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
    return all.find(({ formatId }) => formatId === 'format.count') as never
  })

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
  await page.goto('/')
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
