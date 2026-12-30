/**
 * A LIST COUNTED AGAIN, for its checks (ADR 0261 point 6): the second month's adverts, and a count that
 * other people are in, with as many months as a check asks for.
 */
import { expect, type Browser, type BrowserContextOptions, type Page } from '@playwright/test'
import { buildProjectSeed } from '@katib/core/sharedProject'
import type { Project, StudioDocument } from '@katib/core'
import { answer, COUNT, example, SHORT, type CountLanguage } from './countSeed'
import { manuscript } from './rolesSeed'
import { type ShareStandIn, STAND_IN_BROWSER, type StandInPerson } from './shareStandIn'

export const DECEMBER = '2026-12-26T10:00:00'
export const JANUARY = '2027-01-27T10:00:00'

export const AGAIN = {
  en: {
    flats: ['Top floor, two bedrooms, 9,000 a month', 'Room in a shared flat, call for the price', 'Penthouse in Sunset Tower, price on request', 'Family flat near the school, call us', 'Loft, 8,200, one month deposit'],
    months: ['January', 'December'],
    lines: [/^Flats to rent: 2 of 5, counted January 27, 2027$/, /^Flats to rent: 4 of 5, counted December 26, 2026$/],
    came: ['2 of 5', '4 of 5'],
    days: ['January 27', 'December 26'],
  },
  ar: {
    flats: ['شقة غرفتين في الدور الأخير، 9000 في الشهر', 'غرفة في شقة مشتركة، السعر بالهاتف', 'بنتهاوس في Sunset Tower، السعر عند الطلب', 'شقة عائلية قرب المدرسة، اتصل بنا', 'لوفت بسعر 8200 EGP، تأمين شهر'],
    months: ['يناير', 'ديسمبر'],
    // Safari writes a comma before the year.
    lines: [/^شقق للإيجار: 2 من 5، عُدّت في 27 يناير،? 2027$/, /^شقق للإيجار: 4 من 5، عُدّت في 26 ديسمبر،? 2026$/],
    came: ['2 من 5', '4 من 5'],
    days: ['27 يناير', '26 ديسمبر'],
  },
} as const

/** January's five: the first and the last say their price. */
export async function answerJanuary(page: Page, language: CountLanguage): Promise<void> {
  for (const [n, text] of AGAIN[language].flats.entries()) {
    await expect(example(page)).toHaveText(text)
    await answer(page, COUNT[language][n === 0 || n === 4 ? 'yes' : 'no']).click()
  }
}

/** A count with a list counted `months` times, `each` examples in every one, the newest last as it is stored. */
export function months(language: CountLanguage, count: number, each: number, left = 0): Parameters<typeof buildProjectSeed>[0] {
  const w = COUNT[language]
  const now = DECEMBER + '.000Z'
  const day = (n: number) => `${2026 + Math.floor((11 + n) / 12)}-${String(((11 + n) % 12) + 1).padStart(2, '0')}-26`
  const document = {
    id: 'count', projectId: 'homes', title: w.question, formatId: 'format.count', status: 'draft', notes: '', createdAt: now, updatedAt: now,
    sections: [{ id: 'none', title: '', body: SHORT[language].sentence }],
    piles: Array.from({ length: count }, (_, n) => ({ id: `m${n}`, name: w.pile, day: day(n), ...(n && { follows: `m${n - 1}` }) })),
    counted: Array.from({ length: count }, (_, n) =>
      Array.from({ length: each }, (_, at) => ({ id: `m${n}-${at}`, pile: `m${n}`, text: `${w.adverts[at % 100]!} ${n + 1}-${at}`, from: w.site, address: `https://homes.example/${n}/${at}`, ...(at < each - left && { answer: (at + n) % 3 === 1 ? 'yes' : 'no' }) })),
    ).flat(),
  } as unknown as StudioDocument
  const project = {
    id: 'homes', title: w.pile, createdAt: now, updatedAt: now, documentIds: ['count'], sharedMaterials: [],
    metadata: { projectTypeId: 'project.count', nameChosen: true, ...(language === 'ar' && { language: ['ar'] }) },
  } as unknown as Project
  return { project, documents: [document], takes: {}, cuts: {}, savedLines: [] }
}

/** That count, on the server. */
export async function onTheServer(server: ShareStandIn, seed: Parameters<typeof buildProjectSeed>[0]): Promise<string> {
  return server.createProject(server.person('ana'), buildProjectSeed(seed, manuscript))
}

export async function enter(browser: Browser, server: ShareStandIn, person: StandInPerson, options: BrowserContextOptions = {}): Promise<Page> {
  const context = await browser.newContext({ ...STAND_IN_BROWSER, ...options })
  server.signIn(context, person)
  await server.attach(context)
  const page = await context.newPage()
  page.setDefaultTimeout(15_000)
  return page
}
