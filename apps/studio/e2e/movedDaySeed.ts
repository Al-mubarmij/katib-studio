/**
 * A month of posts with the people who make it and answer for it (ADR 0259 point 7): Noura moves the
 * days, Reem makes some of the posts, Sami only reads along, and Lina, the client, owes answers. For
 * `movedDay.spec.ts` at a desk, `phone-moved-day.spec.ts` and `tablet-moved-day.spec.ts`. Not a `.spec` file.
 */
import { expect, type Browser, type BrowserContextOptions, type Locator, type Page } from '@playwright/test'
import { buildProjectSeed } from '@katib/core/sharedProject'
import type { StudioDocument } from '@katib/core'
import { comeIn, day, DESK, openedBefore, question, type Case, type Language } from './askHelpers'
import { CAFE, cafeRecords, postsOf } from './calendarSeed'
import { PagesStandIn } from './pagesStandIn'
import { manuscript } from './rolesSeed'
import { ShareStandIn } from './shareStandIn'

export const PEOPLE = {
  en: { noura: 'Noura', reem: 'Reem Alharbi', first: 'Reem', lina: 'Lina', sami: 'Sami', hala: 'Hala', asks: ['Is it 9 riyals with tax in it?', 'May we say “the first in Riyadh”?', 'Which photograph of the two?'], answer: 'Yes, with tax.' },
  ar: { noura: 'نورة', reem: 'ريم الحربي', first: 'ريم', lina: 'Lina Haddad', sami: 'سامي', hala: 'هالة', asks: ['هل السعر 9 ريالات مع الضريبة؟', 'هل نقول إن Rawa «الأولى في الرياض» عن المتجر كله، أم عن المحمصة وحدها التي تفتح قبل الفجر في كل يوم من أيام الأسبوع؟', 'أي الصورتين؟'], answer: 'نعم، مع الضريبة.' },
} as const

/** The posts by their place in the seeded month: moved three times, moved and back, nobody's, and asked about. */
export const [MOVED, BACK, NOBODYS] = [3, 6, 7] as const
export const titleAt = (language: Language, at: number) => postsOf(language)[at]!.title
export const dayAt = (language: Language, at: number) => postsOf(language)[at]!.day

export async function movedCase(baseURL: string | undefined, language: Language): Promise<Case> {
  const w = PEOPLE[language]
  const server = new ShareStandIn(baseURL)
  const [noura, reem, lina, sami, hala] = [server.person(w.noura, 'noura@example.com'), server.person(w.reem, 'reem@example.com'), server.person(w.lina, 'lina@example.com'), server.person(w.sami, 'sami@example.com'), server.person(w.hala, 'hala@example.com')]
  const { project, documents } = cafeRecords(language)
  const post = (at: number) => documents.find(({ id }) => id === `post-${at}`)! as StudioDocument & { makes?: string; body?: string }
  for (const at of [MOVED, BACK]) post(at).makes = w.first
  // What is asked of Lina: the last of the three has no day, and the second holds up another post.
  const words = CAFE[language].words
  for (const [ask, at, by, holds] of [[0, 0, day(3), []], [1, 1, day(1), [`post-${MOVED}`]], [2, 2, undefined, []]] as const) {
    const page = post(at)
    page.sections[0]!.body = words
    page.comments = [question(page, 0, words.split(' ')[0]!, { body: w.asks[ask], author: { id: noura.id, name: w.noura }, for: { id: lina.id, name: w.lina }, ...(by ? { by } : {}), ...(holds.length ? { holds: [...holds] } : {}) })]
  }
  // And one of Sami, who owes nothing else.
  post(10).sections[0]!.body = words
  post(10).comments = [question(post(10), 0, words.split(' ')[0]!, { body: w.asks[0], author: { id: noura.id, name: w.noura }, for: { id: sami.id, name: w.sami }, by: day(4) })]
  const id = await server.createProject(noura, buildProjectSeed({ project, documents, takes: {}, cuts: {}, savedLines: [] }, manuscript))
  await server.share(id, noura, reem, 'editor')
  await server.share(id, noura, lina, 'commenter')
  await server.share(id, noura, sami, 'editor')
  return { server, pages: new PagesStandIn(new URL(baseURL!).origin), id, noura, lina, reem, sami, hala }
}

export const everyPage = (language: Language) => cafeRecords(language).documents.map(({ id }) => id)

const card = (page: Page, title: string): Locator => page.locator('.cal-grid .cal-card').filter({ has: page.locator('.cal-card__title', { hasText: new RegExp(`^${title}$`) }) })

/** Moves a post in the Calendar by its keys, one day or week at a time. */
export async function moveInCalendar(page: Page, title: string, keys: readonly ('on' | 'back' | 'week')[], language: Language): Promise<void> {
  const [on, back] = language === 'ar' ? ['ArrowLeft', 'ArrowRight'] : ['ArrowRight', 'ArrowLeft']
  for (const key of keys) {
    const before = await card(page, title).evaluate((one) => one.closest('[data-day]')!.getAttribute('data-day'))
    // The month gives the last card moved the keyboard once it is drawn on its new day.
    await expect(async () => {
      await card(page, title).focus()
      await page.waitForTimeout(100)
      await expect(card(page, title)).toBeFocused({ timeout: 100 })
    }).toPass()
    await page.keyboard.press(`Alt+${key === 'week' ? 'ArrowDown' : key === 'on' ? on : back}`)
    await expect.poll(async () => (await card(page, title).count()) === 1 && (await card(page, title).evaluate((one) => one.closest('[data-day]')!.getAttribute('data-day')))).not.toBe(before)
  }
}
/** The days, as the server keeps the moves of one page. */
export const movesOf = (all: Case, pageId: string) => all.server.rooms.get(all.id)!.core.catchUp(0, '', null).moved.filter((one) => one.pageId === pageId)
/** An email, without the marks that keep a name's own direction. */
export const lastText = (all: Case) => all.server.mail.sent.at(-1)!.text.replace(/[\u2066-\u2069]/g, '')

/** The Arabic walks' two: Reem as a post of hers has moved, and Noura as Lina owes her several answers. */
export async function movedAndOwed(browser: Browser, baseURL: string | undefined, use: BrowserContextOptions): Promise<{ reem: Page; noura: Page; close: () => void }> {
  const all = await movedCase(baseURL, 'ar')
  openedBefore(all, all.reem, everyPage('ar'), 1)
  const desk = await comeIn(browser, all, all.noura, 'ar', DESK)
  await desk.getByRole('treeitem', { name: /^Calendar/ }).first().click({ timeout: 30_000 })
  await moveInCalendar(desk, titleAt('ar', MOVED), ['on', 'week'], 'ar')
  await moveInCalendar(desk, titleAt('ar', NOBODYS), ['on'], 'ar')
  await desk.context().close()
  const [reem, noura] = [await comeIn(browser, all, all.reem, 'ar', use), await comeIn(browser, all, all.noura, 'ar', use)]
  for (const page of [reem, noura]) await page.locator('.ProseMirror, .phone-bar').first().waitFor({ timeout: 30_000 })
  return { reem, noura, close: () => all.server.close() }
}
