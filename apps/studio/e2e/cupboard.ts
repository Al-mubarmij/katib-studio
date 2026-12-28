/**
 * THE CUPBOARD (C9-2, ADR 0259 point 2): jobs 6, 31 and 54 of a campaign. Maha said a sentence in a call; it
 * went into Materials from the page that was open, and is wanted weeks later in the fourth email. A headline
 * was cut from that page, with why, and suits the fourth email too. And the coffee is called roasted, in more
 * than one spelling, all over the project. For the desk's walk (`cupboard.spec.ts`), the tablet's
 * (`tablet-cupboard.spec.ts`) and the phone's (`phone-cupboard.spec.ts`).
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import type { MaterialItem } from '@katib/core'
import { putRecord } from './libraryLoadHelpers'

export const CUPBOARD = {
  en: {
    project: 'Sahab coffee', pages: ['Subscription page', 'Email 4', 'Email 5'],
    call: 'Maha, Zoom call of 10 February', said: 'I want to open the cupboard and find it', transcript: ['14:20', 'I don’t want to think about it. I want to open the cupboard and find it.', 'She is happy to be quoted, by her first name.'],
    minute: 'Maha, 14:20', cupboard: 'cupboard',
    headline: 'Headline that lost', dead: 'Your coffee is waiting for your order', why: 'Out: it says the coffee waits, and it is roasted on Tuesday.', deadWord: 'waiting',
    hero: 'Coffee roasted in Amman, at your door on Thursday.', email: 'Dana, your roasted beans leave on Tuesday.', odd: 'Ask us about toasted beans.', find: 'roasted',
    findIn: ['Subscription page', 'Email 4', 'Cuts'],
  },
  ar: {
    project: 'قهوة سحاب Refill', pages: ['صفحة الاشتراك', 'الرسالة ٤ Winback', 'الرسالة ٥'],
    call: 'مها، مكالمة Zoom في ١٠ فبراير', said: 'بدي أفتح الخزانة وألاقيها', transcript: ['14:20', 'أنا ما بدي أفكر فيها. بدي أفتح الخزانة وألاقيها.', 'موافقة ننقل كلامها باسمها الأول، قالتها لدانا على WhatsApp.'],
    minute: 'مها، 14:20', cupboard: 'الخزانة',
    headline: 'عنوان خسر', dead: 'قهوتك تنتظر طلبك', why: 'خرج لأن القهوة محمصة يوم الثلاثاء، ولا شيء قبله.', deadWord: 'تنتظر',
    hero: 'قهوة محمّصة في عمّان، على بابك يوم الخميس.', email: 'دانا، حبوبك المحمّصة تخرج يوم الثلاثاء مع Aramex.', odd: 'اسألونا عن قهوة محموسة.', find: 'محمصة',
    findIn: ['صفحة الاشتراك', 'الرسالة ٤ Winback', 'Cuts'],
  },
} as const
export type CupboardLanguage = keyof typeof CUPBOARD
export const CUPBOARD_LANGUAGES: readonly CupboardLanguage[] = ['en', 'ar']

const NOW = '2026-12-01T09:00:00.000Z'

/** The project in this browser. `before`: with the call in it already, and the headline cut. */
export async function openCupboard(page: Page, language: CupboardLanguage, before: boolean): Promise<void> {
  const words = CUPBOARD[language]
  const dead = { id: 's-dead', title: words.headline, body: `${words.dead}\n${words.why}` }
  const call: MaterialItem = { id: 'maha', title: words.call, sources: [], body: words.transcript.join('\n') }
  const sheet = (at: number, formatId: string, sections: { id: string; title: string; body: string }[]) =>
    ({ id: `page-${at + 1}`, projectId: 'cupboard', title: words.pages[at]!, formatId, status: 'draft', sections, notes: '', createdAt: NOW, updatedAt: NOW, materials: [] })
  page.setDefaultTimeout(15_000)
  await page.goto('/')
  await expect(page.locator('body')).not.toBeEmpty()
  for (const document of [
    sheet(0, 'format.landing-page', [{ id: 's1', title: '', body: words.hero }, ...(before ? [] : [dead])]),
    sheet(1, 'format.newsletter', [{ id: 's2', title: '', body: words.email }]),
    sheet(2, 'format.newsletter', [{ id: 's3', title: words.minute, body: words.odd }]),
  ]) await putRecord(page, 'documents', document)
  await putRecord(page, 'projects', { id: 'cupboard', title: words.project, createdAt: NOW, updatedAt: NOW, documentIds: ['page-1', 'page-2', 'page-3'], sharedMaterials: before ? [call] : [], metadata: { projectTypeId: 'project.campaign', language: [language] } })
  if (before) await page.evaluate((cut) => localStorage.setItem('katib.cuts.v1', JSON.stringify({ 'page-1': [cut] })), { id: 'cut-1', docId: 'page-1', section: dead, title: dead.title, preview: dead.body, cutAt: NOW, atIndex: 1 })
  await page.reload()
}

const SHOTS = new URL('../e2e-shots/C9-2/', import.meta.url)
/** The screen as it is, on ink and on paper. */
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
