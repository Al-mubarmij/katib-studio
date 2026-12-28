/**
 * WHAT THE CLIENT SENT (C9-3, ADR 0259 point 4): jobs 5, 6, 7 and 61 of a campaign. Lina's 214 reviews and
 * last year's 26 ads come as spreadsheets, and Maha's call as a recording of 25 minutes with the words Noura
 * typed from it. For the desk's walk (`clientSent.spec.ts`), the tablet's and the phone's. Every name and
 * review is made up; the sounds in `clientFiles/` are the computer's own voice, then quiet.
 */
import { readFileSync } from 'node:fs'
import { mkdirSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { zipArchive } from '@katib/core'
import { putRecord } from './libraryLoadHelpers'

export const soundFile = (name: 'call.m4a' | 'voice-note.opus' | 'voice.mp3' | 'voice.wav'): Buffer => readFileSync(new URL(`./clientFiles/${name}`, import.meta.url))

export const SENT = {
  en: {
    project: 'Sahab coffee', page: 'Subscription page', hero: 'Coffee roasted in Amman, at your door on Thursday.',
    columns: ['Date', 'Name', 'Stars', 'Review'], reviews: 'reviews-jo.csv', stars: ['1', '2', '3', '4', '5'], months: ['Aug', 'Sep'],
    late: 'Lovely coffee, but it came nine days late and the bag was open. What is the point?', late2: 'Late again, and nobody answered.', fresh: 'You can smell that it was roasted this week.',
    rana: 'I stopped buying coffee at the supermarket. One order came late, though.', ranaSaid: 'I stopped buying coffee at the supermarket.', ranaName: 'Rana',
    odd: 'She said "try it",\nso I did, and it was cold.', oddSeen: 'She said "try it", so I did, and it was cold.', oddName: 'Omar',
    keyword: 'late', lateWord: 'nine days late', find: 'supermarket',
    ads: 'ads-2025.xlsx', adColumns: ['Ad', 'Clicks per 100', 'Cost of a subscriber, JOD'], ad: 'Subscribe and save now', ad2: 'Out of coffee?', adWord: 'Ad',
    call: 'Maha, call of 10 February', transcript: ['13:52', 'We buy the big tin from the shop.', '14:20', 'I don’t want to think about it. I want to open the cupboard and find it.', '14:31', 'She is happy to be quoted, by her first name.'], said: 'I want to open the cupboard and find it',
  },
  ar: {
    project: 'قهوة سحاب Refill', page: 'صفحة الاشتراك', hero: 'قهوة محمّصة في عمّان، على بابك يوم الخميس.',
    columns: ['التاريخ', 'الاسم', 'النجوم', 'المراجعة'], reviews: 'مراجعات-الأردن.csv', stars: ['١', '٢', '٣', '٤', '٥'], months: ['أغسطس', 'سبتمبر'],
    late: 'القهوة بتجنن بس وصلت بعد 9 أيام والكيس مفتوح، شو الفايدة؟', late2: 'تأخر الطلب مرة ثانية وما حدا رد علينا.', fresh: 'ريحتها بتقول إنها محمصة هالأسبوع.',
    rana: 'بطلت أشتري القهوة من السوبرماركت. بس مرة وصل الطلب متأخر.', ranaSaid: 'بطلت أشتري القهوة من السوبرماركت.', ranaName: 'رنا',
    odd: 'قالت لي "جربيها"،\nوجربتها وكانت باردة.', oddSeen: 'قالت لي "جربيها"، وجربتها وكانت باردة.', oddName: 'عمر',
    keyword: 'التأخير', lateWord: 'وصلت بعد 9 أيام', find: 'السوبرماركت',
    ads: 'إعلانات-2025.xlsx', adColumns: ['الإعلان', 'النقرات في المئة', 'كلفة المشترك بالدينار'], ad: 'اشترك الآن ووفّر', ad2: 'خلصت قهوتك؟', adWord: 'الإعلان',
    call: 'مها، مكالمة Zoom في ١٠ فبراير', transcript: ['13:52', 'منشتري العلبة الكبيرة من المحل.', '14:20', 'أنا ما بدي أفكر فيها. بدي أفتح الخزانة وألاقيها.', '14:31', 'موافقة ننقل كلامها باسمها الأول.'], said: 'بدي أفتح الخزانة وألاقيها',
  },
} as const
export type SentLanguage = keyof typeof SENT
export const SENT_LANGUAGES: readonly SentLanguage[] = ['en', 'ar']

/** The reviews' rows: 126 of five stars, 41 of four, 16 of three, 12 of two and 19 of one. */
export function reviewRows(language: SentLanguage): string[][] {
  const w = SENT[language]
  const stars = [[5, 126], [4, 41], [3, 16], [2, 12], [1, 19]].flatMap(([star, many]) => Array.from({ length: many! }, () => star!))
  const figure = (value: number) => (language === 'ar' ? value.toLocaleString('ar-EG', { useGrouping: false }) : String(value))
  return stars.map((_, at) => {
    // The stars are mixed as reviews come: 77 goes into 214 once round.
    const star = stars[(at * 77) % 214]!
    const name = at === 40 ? w.ranaName : at === 90 ? w.oddName : `${language === 'ar' ? 'زبون' : 'Customer'} ${figure(at + 1)}`
    const words = at === 40 ? w.rana : at === 90 ? w.odd : star <= 2 ? (at % 2 ? w.late : w.late2) : `${w.fresh} (${figure(at + 1)})`
    return [`${figure((at % 28) + 1)} ${w.months[at < 120 ? 0 : 1]}`, name, w.stars[star - 1]!, words]
  })
}
const field = (text: string, comma: string) => (text.includes('"') || text.includes('\n') || text.includes(comma) ? `"${text.replaceAll('"', '""')}"` : text)
/** Excel writes a comma, and an Arabic Windows a semicolon in its own letters. */
export function reviewsFile(language: SentLanguage): Buffer {
  const comma = language === 'ar' ? ';' : ','
  const text = [[...SENT[language].columns], ...reviewRows(language)].map((row) => row.map((cell) => field(cell, comma)).join(comma)).join('\r\n')
  return Buffer.from(`\ufeff${text}`, 'utf8')
}

export function workbook(rows: readonly (readonly (string | number)[])[]): Buffer {
  const RELS = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'
  const safe = (text: string) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  const sheet = rows.map((row, at) => `<row r="${at + 1}">${row.map((cell, column) => (typeof cell === 'number' ? `<c r="${String.fromCharCode(65 + column)}${at + 1}"><v>${cell}</v></c>` : `<c r="${String.fromCharCode(65 + column)}${at + 1}" t="inlineStr"><is><t>${safe(cell)}</t></is></c>`)).join('')}</row>`).join('')
  return Buffer.from(
    zipArchive(
      [
        { path: '_rels/.rels', content: `<Relationships><Relationship Id="a" Type="${RELS}/officeDocument" Target="xl/workbook.xml"/></Relationships>` },
        { path: 'xl/workbook.xml', content: '<workbook><sheets><sheet name="Ads" sheetId="1" r:id="b"/></sheets></workbook>' },
        { path: 'xl/_rels/workbook.xml.rels', content: `<Relationships><Relationship Id="b" Type="${RELS}/worksheet" Target="worksheets/sheet1.xml"/></Relationships>` },
        { path: 'xl/worksheets/sheet1.xml', content: `<worksheet><sheetData>${sheet}</sheetData></worksheet>` },
      ],
      '2026-12-28T00:00:00.000Z',
    ),
  )
}
/** Last year's 26 ads: the one everybody remembers had the most clicks and the dearest subscribers. */
export function adsFile(language: SentLanguage): Buffer {
  const w = SENT[language]
  return workbook([w.adColumns, ...Array.from({ length: 24 }, (_, at) => [`${w.adWord} ${at + 1}`, Math.round((0.6 + at * 0.05) * 100) / 100, Math.round((4 + at * 0.08) * 100) / 100]), [w.ad, 3.1, 6.4], [w.ad2, 1.9, 3.8]])
}

const NOW = '2026-12-01T09:00:00.000Z'
/** The campaign in this browser, with one page and nothing sent yet, and open on it. */
export async function putCampaign(page: Page, language: SentLanguage, materials: readonly Record<string, unknown>[] = []): Promise<void> {
  const w = SENT[language]
  page.setDefaultTimeout(15_000)
  await page.goto('/')
  await expect(page.locator('body')).not.toBeEmpty()
  await putRecord(page, 'documents', { id: 'page-1', projectId: 'sent', title: w.page, formatId: 'format.landing-page', status: 'draft', sections: [{ id: 's1', title: '', body: w.hero }], notes: '', createdAt: NOW, updatedAt: NOW, materials: [] })
  await putRecord(page, 'projects', { id: 'sent', title: w.project, createdAt: NOW, updatedAt: NOW, documentIds: ['page-1'], sharedMaterials: materials, metadata: { projectTypeId: 'project.campaign', language: [language] } })
  await page.reload()
}

const SHOTS = new URL('../e2e-shots/C9-3/', import.meta.url)
/** The screen as it is, on paper and on ink. */
export async function picture(page: Page, name: string): Promise<void> {
  mkdirSync(SHOTS, { recursive: true })
  const wanted = await page.locator('html').getAttribute('data-theme')
  for (const [colorScheme, theme] of [['light', 'paper'], ['dark', 'ink']] as const) {
    await page.emulateMedia({ colorScheme })
    // The studio follows the system's scheme a moment after it changes.
    await page.waitForTimeout(200)
    await page.evaluate((to) => document.documentElement.setAttribute('data-theme', to), theme)
    await page.waitForTimeout(300)
    await page.screenshot({ path: new URL(`${test.info().project.name}-${name}-${theme}.png`, SHOTS).pathname })
  }
  if (wanted) await page.evaluate((to) => document.documentElement.setAttribute('data-theme', to), wanted)
}

/** A file in this browser's own keeping, as adding it leaves it there. */
export async function keepHere(page: Page, key: string, type: string, bytes: Buffer): Promise<void> {
  await page.evaluate(async (file) => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const opening = indexedDB.open('katib-studio')
      opening.onsuccess = () => resolve(opening.result)
      opening.onerror = () => reject(opening.error ?? new Error('katib-studio did not open'))
    })
    const tx = db.transaction('materialFiles', 'readwrite')
    tx.objectStore('materialFiles').put({ type: file.type, bytes: Uint8Array.from(atob(file.bytes), (letter) => letter.charCodeAt(0)).buffer }, file.key)
    await new Promise((resolve) => { tx.oncomplete = resolve })
    db.close()
  }, { key, type, bytes: bytes.toString('base64') })
}

/** Maha's call with the words Noura typed, and the reviews, as the studio kept them before it read either. */
export const keptBefore = (language: SentLanguage) => {
  const w = SENT[language]
  return [
    { id: 'reviews', title: w.reviews, body: '', sources: [], file: { key: 'k-reviews', name: w.reviews, type: 'text/csv', size: reviewsFile(language).length } },
    { id: 'call', title: w.call, body: w.transcript.join('\n'), sources: [], file: { key: 'k-call', name: 'call.m4a', type: 'audio/x-m4a', size: soundFile('call.m4a').length } },
  ]
}
export async function putKeptBefore(page: Page, language: SentLanguage): Promise<void> {
  await putCampaign(page, language, keptBefore(language))
  await keepHere(page, 'k-reviews', 'text/csv', reviewsFile(language))
  await keepHere(page, 'k-call', 'audio/x-m4a', soundFile('call.m4a'))
}
