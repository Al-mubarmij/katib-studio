/**
 * Two people and one paragraph, one of them offline (C9-1; ADR 0259 point 1): job 23 of the
 * campaign, for the desk's walk (`offlineReturn.spec.ts`), the tablet's
 * (`tablet-offline-return.spec.ts`) and the phone's (`phone-offline-return.spec.ts`). Sami and
 * Noura each write over the same sentence; she has no connection while he does. The server is its
 * own code (`shareStandIn.ts`).
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Browser, type BrowserContext, type BrowserContextOptions, type Page } from '@playwright/test'
import { isPhone, openTheDocument } from './phoneHelpers'
import { projectSeed, STAND_IN_BROWSER, type ShareStandIn, type StandInPerson } from './shareStandIn'

export const DOCUMENT = 'doc-seeded'
export const CASE = {
  en: {
    words: { project: 'Sahab', document: 'Email 4', heading: 'The opening', body: 'The offer ends tonight.' },
    names: { sami: 'Sami', noura: 'Noura' },
    sami: 'A few hours are left. Choose your plan before noon.',
    noura: 'Noon is the last hour. After it the price goes up.',
    again: { sami: 'Think it over tonight, then write to us', noura: 'We close at twelve, and that is all' },
  },
  ar: {
    words: { project: 'سحاب', document: 'الرسالة ٤', heading: 'الافتتاحية', body: 'ينتهي العرض الليلة.' },
    names: { sami: 'سامي', noura: 'نورة' },
    sami: 'بقيت ساعات قليلة. اختر باقتك قبل الظهر.',
    noura: 'الظهر آخر ساعة، وبعده يرتفع السعر.',
    again: { sami: 'فكّر الليلة ثم اكتب لنا', noura: 'نغلق عند الثانية عشرة وانتهى الأمر' },
  },
} as const
export type Language = keyof typeof CASE

/** A name as the studio writes it inside its own words, each kept in its own direction. */
const isolated = (name: string) => `\u2068${name}\u2069`
export const beforeName = (language: Language) => `Before ${isolated(CASE[language].names.noura)}'s offline changes`
export const offlineName = (language: Language) => `Offline changes by ${isolated(CASE[language].names.noura)}, `
export const TOLD_NOURA = 'Your offline changes were synced, but there may be conflicts'
export const toldSami = (language: Language) => `${isolated(CASE[language].names.noura)}'s offline changes were synced, but there may be conflicts`

const SHOTS = new URL('../e2e-shots/C9-1/', import.meta.url)
export async function shot(page: Page, name: string): Promise<void> {
  mkdirSync(SHOTS, { recursive: true })
  await page.screenshot({ path: new URL(`${test.info().project.name}-${name}.png`, SHOTS).pathname })
}

export interface Seat {
  readonly person: StandInPerson
  readonly context: BrowserContext
  readonly page: Page
}

export interface Meeting {
  readonly server: ShareStandIn
  readonly id: string
  readonly sami: Seat
  readonly noura: Seat
  /** Another browser of this person's, with the project open. */
  open(person: StandInPerson): Promise<Seat>
}

/** The project's document, open in a tab of this browser. */
export async function openIn(context: BrowserContext, id: string): Promise<Page> {
  const page = await context.newPage()
  await page.goto(`/?project=${id}`)
  if (isPhone(page)) await openTheDocument(page)
  await expect(page.locator('.ProseMirror').first()).toBeVisible()
  return page
}

/** Both people with the page open, each in a browser of their own. */
export async function meet(browser: Browser, server: ShareStandIn, language: Language, use: BrowserContextOptions): Promise<Meeting> {
  const { words, names } = CASE[language]
  const sami = server.person(names.sami, 'sami@example.com')
  const noura = server.person(names.noura, 'noura@example.com')
  const id = await server.createProject(sami, projectSeed(words))
  await server.share(id, sami, noura, 'editor')
  const open = async (person: StandInPerson): Promise<Seat> => {
    const context = await browser.newContext({ ...use, ...STAND_IN_BROWSER, locale: language === 'ar' ? 'ar-SA' : 'en-GB' })
    server.signIn(context, person)
    await server.attach(context)
    return { person, context, page: await openIn(context, id) }
  }
  const at = { server, id, sami: await open(sami), noura: await open(noura), open }
  for (const { page } of [at.sami, at.noura]) await expect(page.locator('.ProseMirror').first()).toContainText(words.body)
  return at
}

/** Selects all of the section's paragraph, as a writer does before writing it again, and writes
 *  `text` over it. */
export async function writeOver(page: Page, text: string): Promise<void> {
  const paragraph = page.locator('.ProseMirror .pc-para').first()
  await paragraph.click()
  await page.waitForFunction(() => !!document.activeElement?.closest('.ProseMirror'))
  // Set again while the browser has not taken it (`selectWordsIn` says why). Somebody else's
  // caret, with their name on it, may stand among the words and is none of them.
  const select = (element: Element): boolean => {
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT, (node) => (node.parentElement!.closest('.people-caret') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT))
    const nodes: Node[] = []
    while (walker.nextNode()) nodes.push(walker.currentNode)
    const [first, last] = [nodes[0]!, nodes.at(-1)!]
    const now = getSelection()!
    if (nodes.every((node) => now.toString().includes(node.textContent!.trim()))) return true
    now.setBaseAndExtent(first, 0, last, last.textContent!.length)
    return false
  }
  await expect.poll(() => paragraph.evaluate(select), { intervals: [100, 250, 500] }).toBe(true)
  await page.waitForTimeout(250)
  await page.keyboard.insertText(text)
  await expect(paragraph).toContainText(text)
}

export const textOnServer = (at: Meeting) => at.server.textOf(at.id, DOCUMENT)

/** What each writes, the first time and the second. The page takes from the browser only the words
 *  that differ, so the second time says something else altogether. */
const written = (language: Language, round: number) => (round === 0 ? CASE[language] : CASE[language].again)

/** Noura loses the connection and writes; Sami writes over the same sentence, and his is on the
 *  server. */
export async function writeApart(at: Meeting, language: Language, round = 0): Promise<void> {
  const { sami, noura } = written(language, round)
  at.server.cut(at.noura.context)
  await writeOver(at.noura.page, noura)
  await writeOver(at.sami.page, sami)
  await expect.poll(() => textOnServer(at), { timeout: 20_000 }).toContain(sami)
}

/** Every studio's page comes back to what the server holds: Noura's words, Sami's not. */
export async function nouraReturns(at: Meeting, language: Language, round = 0): Promise<void> {
  const { sami, noura } = written(language, round)
  at.server.restore(at.noura.context)
  await expect.poll(() => textOnServer(at), { timeout: 40_000 }).toContain(noura)
  expect(textOnServer(at)).not.toContain(sami)
}

export const toast = (page: Page) => page.locator('.toast')
