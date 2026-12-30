/**
 * A SECOND ROUND OF THE SAME CAMPAIGN (ADR 0259): jobs 15, 45 and 51 of `reference/copywriting-studio/08-one-real-job.md`,
 * on the night of `priceSaidTwiceSeed.ts`. An offer that is over, a question still open, a landing page that Lina said
 * yes to with one price typed wrong, and what the developer put live. For the walks at the desk, on a phone, on a tablet
 * and of two people. Not a `.spec` file. Every name in it is made up.
 */
import { captureDurableTextRange, type MaterialItem, type RangeComment, type StudioDocument } from '@katib/core'
import { withAnswer } from '@katib/core/answers'
import { newFact, setFactField, type Fact } from '@katib/core/projectFacts'
import { expect, type Locator, type Page } from '@playwright/test'
import { shot } from './approveHelpers'
import { openLibrary, reloadInLibrary } from './library'
import { putRecord } from './libraryLoadHelpers'
import { PAGES, price, PRICE, priceNight, type Language } from './priceSaidTwiceSeed'

const AT = '2026-10-04T09:00:00.000Z'
export const ROUND = {
  second: { ar: 'روا في الرياض، الجولة الثانية مع Dana بسعر 109 ريالات', en: 'Rawa in Riyadh, the second round' },
  offer: 'The opening price',
  offerSaid: { ar: '69 ريالًا حتى 31 أكتوبر', en: '69 riyals until 31 October' },
  ask: { ar: 'هل نشحن إلى جدة في الجولة الثانية؟', en: 'Do we ship to Jeddah in the second round?' },
  /** Typed wrong, in the part about the price. */
  wrong: { ar: '119 ريالًا', en: '119 riyals' },
  live: { ar: 'الصفحة كما نُشرت', en: 'The page as it went live' },
  lina: { ar: 'لينا الحربي', en: 'Lina Harbi' },
  /** What the developer changed, what they left in, and what they left out. */
  changed: { ar: '99 ريالًا في الشهر، شامل التوصيل والضريبة. توقفه أو تؤجّله من صفحتك بخطوة واحدة.', en: '99 riyals a month, delivery and tax included. That is 500 g, about 30 cups, whole or ground for your machine.' },
  filler: 'Lorem ipsum dolor sit amet',
  menu: { ar: 'الرئيسية', en: 'Home' },
} as const

export const landingOf = (language: Language) => PAGES[language === 'ar' ? 'landingAr' : 'landingEn']!
const priceLine = (language: Language) => landingOf(language).parts[3]![2]

export const offer = (language: Language): Fact => setFactField(newFact(ROUND.offerSaid[language], language, { id: 'offer', now: AT, wordingId: 'offer-1' }), 'name', ROUND.offer)

const question = (language: Language): RangeComment =>
  ({ id: 'ask', body: ROUND.ask[language], state: 'open', createdAt: AT, updatedAt: AT, author: { id: 'noura', name: 'Noura' }, for: { name: ROUND.lina[language] }, anchor: { ...captureDurableTextRange(PAGES.emailAr!.parts[1]![2], 0, 4, 'ask-a')!, sectionId: 'email-3-ar-2' } }) as unknown as RangeComment

/** The page as the site has it: its menu and its foot, the button in capitals, the price otherwise, and one line that
 *  nobody filled in where the closing one should be. */
export function liveWords(language: Language): string {
  const [headline, under, button, , closing] = landingOf(language).parts.map(([, , body]) => body)
  return [ROUND.menu[language], headline, under, button!.toUpperCase(), ROUND.changed[language], closing!.split('\n')[0], ROUND.filler, '© Rawa 2027'].join('\n\n')
}

export interface Round {
  /** The price typed wrong on the landing page, which Lina had said yes to right. */
  wrong?: boolean
  change?: (pages: Record<string, StudioDocument>) => void
}
export function secondRound(language: Language, { wrong = false, change }: Round = {}) {
  const live: MaterialItem = { id: 'live', title: ROUND.live[language], sources: [], body: liveWords(language) }
  const made = priceNight(language, {
    facts: [{ ...price(true), createdAt: AT }, offer(language)],
    change: (pages) => {
      const [key, now] = language === 'ar' ? (['landingAr', PRICE.now.ar] as const) : (['landingEn', PRICE.now.en] as const)
      const to = (words: string) => pages[key]!.sections.map((part, at) => (at === 3 ? { ...part, body: priceLine(language).replace(PRICE.was[language], words) } : part))
      pages[key] = withAnswer({ ...pages[key]!, sections: to(now) }, { said: 'approved', on: { page: true } }, { commentId: 'yes', anchorId: 'yes-a', now: '2027-02-20T14:05:00.000Z', author: { id: 'lina', name: ROUND.lina[language] } })
      if (wrong) pages[key] = { ...pages[key], sections: to(ROUND.wrong[language]) }
      pages.emailAr = { ...pages.emailAr!, comments: [question(language)] }
      change?.(pages)
    },
    metadata: { folders: { ads: language === 'ar' ? 'الإعلانات' : 'The ads' }, folderOrder: { ads: 'a' }, inFolder: { 'search-ar': 'ads', 'search-en': 'ads', 'ad-ar': 'ads', 'ad-en': 'ads' } },
  })
  return { ...made, project: { ...made.project, sharedMaterials: [live] } }
}

export async function writeRound(page: Page, language: Language, round?: Round): Promise<void> {
  page.setDefaultTimeout(15_000)
  await openLibrary(page)
  const { project, documents } = secondRound(language, round)
  for (const document of documents) await putRecord(page, 'documents', { ...document })
  await putRecord(page, 'projects', { ...project })
  await reloadInLibrary(page)
}

/** The desk's own page of what went live, set against the landing page. */
export async function liveOnItsPage(page: Page, language: Language): Promise<void> {
  const row = (name: string) => page.getByRole('treeitem').filter({ has: page.locator('.pt-label').getByText(name, { exact: true }) }).first()
  await row(landingOf(language).title).locator('.pt-label').click()
  if (!(await row(ROUND.live[language]).isVisible())) await row('Materials').locator('.pt-twisty, button, svg').first().click()
  await row(ROUND.live[language]).locator('.pt-label').click()
  await page.locator('.mr-view').getByRole('button', { name: /More actions/ }).click()
  await page.getByRole('menuitemcheckbox', { name: /^Compare with the/ }).click()
  await page.locator('.lw-line').first().waitFor()
}

export const duplicateWindow = (page: Page): Locator => page.getByRole('dialog', { name: 'Duplicate project' })

const fromTheLeft = (page: Page): Promise<string[]> =>
  page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('body *')].flatMap((one) => {
      const words = [...one.childNodes].filter((node) => node.nodeType === Node.TEXT_NODE).map((node) => node.textContent!.trim()).join(' ')
      const { direction, textAlign, display } = getComputedStyle(one)
      return display !== 'inline' && /[\u0620-\u064a]/.test(words) && direction === 'rtl' && textAlign.endsWith('left') && one.checkVisibility() ? [`${one.className}: ${words}`] : []
    }),
  )
/** The screen as it stands. `NO_PICTURES=1` walks with none taken. */
export async function look(page: Page, name: string, themes: readonly string[] = ['ink', 'paper']): Promise<void> {
  expect(await fromTheLeft(page)).toEqual([])
  if (!process.env.NO_PICTURES) await shot(page, name, themes, 'C9-L2')
}

/** What this browser keeps: the projects by their titles, with the words and the comments of each page. */
export const kept = (page: Page) =>
  page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const opening = indexedDB.open('katib-studio')
      opening.onsuccess = () => resolve(opening.result)
      opening.onerror = () => reject(opening.error ?? new Error('katib-studio did not open'))
    })
    const all = <T>(name: string) =>
      new Promise<T[]>((resolve, reject) => {
        const asking = db.transaction(name).objectStore(name).getAll()
        asking.onsuccess = () => resolve(asking.result as T[])
        asking.onerror = () => reject(asking.error ?? new Error('not read'))
      })
    type Kept = { id: string; title: string; documentIds: string[]; facts?: { id: string }[]; metadata: { cameFrom?: { id: string; pages: Record<string, string> } } }
    type Page = { id: string; title: string; day?: string; comments?: { body: string }[]; sections: { body: string }[] }
    const [projects, documents] = [await all<Kept>('projects'), await all<Page>('documents')]
    db.close()
    return Object.fromEntries(
      projects.map((project) => [
        project.title,
        { id: project.id, facts: (project.facts ?? []).map(({ id }) => id), cameFrom: project.metadata.cameFrom, pages: project.documentIds.flatMap((id) => documents.find((one) => one.id === id) ?? []).map(({ title, day, comments, sections }) => ({ title, day, comments: (comments ?? []).length, words: sections.map(({ body }) => body).join('\n') })) },
      ]),
    )
  })
