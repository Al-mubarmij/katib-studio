/**
 * Reem writes for a client, Lina; Sami designs, and Tareq is Lina's boss, who has no account (C9-7,
 * ADR 0259 point 7): the pages, the questions and the days of the walks at a desk
 * (`askAndCatchUp.spec.ts`), on a phone and on a tablet. Not a `.spec` file.
 */
import AxeBuilder from '@axe-core/playwright'
import { expect, type Browser, type BrowserContextOptions, type Locator, type Page } from '@playwright/test'
import { captureDurableTextRange, type RangeComment, type StudioDocument } from '@katib/core'
import { todayIn } from '@katib/core/posts'
import { buildProjectSeed } from '@katib/core/sharedProject'
import { comeIn as cameIn, type Team } from './approveHelpers'
import { PagesStandIn } from './pagesStandIn'
import { manuscript } from './rolesSeed'
import { ShareStandIn, type StandInPerson } from './shareStandIn'

export const LANGUAGES = ['en', 'ar'] as const
export type Language = (typeof LANGUAGES)[number]
const DAY = 86_400_000

/** A day so many days from today, by this machine's clock. */
export const day = (from: number): string => todayIn(undefined, new Date(Date.now() + from * DAY))

export const CASE = {
  en: {
    project: 'Rawa in Riyadh', reem: 'Reem', lina: 'Lina', sami: 'Sami', hala: 'Hala', boss: 'Tareq',
    page: 'Page, English', strings: 'Strings', email: 'Email 1', brief: 'The three ideas',
    sections: [['Headline', 'We roast it only once you order'], ['Price', '89 riyals a month, delivery and tax included.'], ['Last line', 'The bag is empty on purpose.']],
    words: { strings: 'Your box is on its way.', email: 'Hello, this is the first box.' },
    price: '89 riyals', ask: 'Is it 89 with tax in it?', answer: 'Yes, with tax.', headline: 'roast it only', yes: 'Does the lawyer accept “only”?', decided: 'Tareq did not answer. We went on with Lina’s yes.',
    better: 'Sami wrote this.', suggested: 'today', note: 'Too clever for our people.',
  },
  ar: {
    project: 'روى في الرياض', reem: 'ريم', lina: 'لينا', sami: 'سامي', hala: 'هالة', boss: 'طارق',
    page: 'الصفحة', strings: 'النصوص القصيرة', email: 'الرسالة الأولى', brief: 'الأفكار الثلاث',
    sections: [['العنوان', 'ما نحمّصها إلا إذا طلبتها'], ['السعر', '89 ريالًا في الشهر، شاملة التوصيل والضريبة.'], ['السطر الأخير', 'أول كيس على حسابنا.']],
    words: { strings: 'صندوقك في الطريق.', email: 'أهلًا، هذا أول صندوق.' },
    price: '89 ريالًا', ask: 'هل السعر 89 مع الضريبة؟', answer: 'نعم، مع الضريبة.', headline: 'نحمّصها إلا', yes: 'هل يقبل المحامي كلمة «إلا»؟', decided: 'لم يجب طارق. مشينا على موافقة لينا.',
    better: 'كتب سامي هذا السطر.', suggested: 'اليوم', note: 'أذكى من اللازم على ناسنا.',
  },
} as const

const NOW = '2027-03-01T09:00:00.000Z'

/** A question on words of a page, as the studio keeps it. */
export function question(page: StudioDocument, section: number, words: string, over: Partial<RangeComment>): RangeComment {
  const at = page.sections[section]!
  const start = at.body.indexOf(words)
  return {
    id: `q-${page.id}-${section}`, state: 'open', createdAt: new Date(Date.now() - 2 * DAY).toISOString(), updatedAt: NOW, body: '',
    anchor: { sectionId: at.id, ...captureDurableTextRange(at.body, start, start + words.length, `${page.id}-${section}-words`) }, ...over,
  } as unknown as RangeComment
}

export interface Asked {
  /** Pages more than the four. */
  more?: number
  type?: string
  change?: (pages: Record<'page' | 'strings' | 'email' | 'brief', StudioDocument>, people: Record<'reem' | 'lina' | 'sami' | 'hala', StandInPerson>) => void
}

export function records(language: Language, { more = 0, type = 'project.campaign' }: Asked = {}) {
  const w = CASE[language]
  const doc = (id: string, title: string, parts: readonly (readonly [string, string])[]) =>
    ({ id, projectId: 'rawa', title, formatId: 'format.article', status: 'draft', notes: '', createdAt: NOW, updatedAt: NOW, sections: parts.map(([name, body], at) => ({ id: `${id}-${at + 1}`, title: name, body })), comments: [] }) as unknown as StudioDocument
  const pages = {
    page: doc('page', w.page, w.sections),
    strings: doc('strings', w.strings, [['', w.words.strings]]),
    email: doc('email', w.email, [['', w.words.email]]),
    brief: doc('brief', w.brief, [['', w.words.email]]),
  }
  const documents = [...Object.values(pages), ...Array.from({ length: more }, (_, at) => doc(`more-${at}`, `${w.page} ${at + 2}`, Array.from({ length: 6 }, (_, one) => [`${w.sections[0][0]} ${one + 1}`, `${w.sections[one % 3]![1]} `.repeat(12).trim()] as const)))]
  const project = { id: 'rawa', title: w.project, createdAt: NOW, updatedAt: NOW, documentIds: documents.map(({ id }) => id), sharedMaterials: [], metadata: { projectTypeId: type, nameChosen: true, language: [language] } }
  return { project, documents, pages }
}

export interface Case extends Team {
  reem: StandInPerson
  sami: StandInPerson
  hala: StandInPerson
}

/** The project shared: Reem owns it, Lina comments, Sami edits, Hala views. */
export async function sharedCase(baseURL: string | undefined, language: Language, asked: Asked = {}): Promise<Case> {
  const w = CASE[language]
  const server = new ShareStandIn(baseURL)
  const [reem, lina, sami, hala] = [server.person(w.reem, 'reem@example.com'), server.person(w.lina, 'lina@example.com'), server.person(w.sami, 'sami@example.com'), server.person(w.hala, 'hala@example.com')]
  const made = records(language, asked)
  asked.change?.(made.pages, { reem, lina, sami, hala })
  const id = await server.createProject(reem, buildProjectSeed({ project: made.project, documents: made.documents, takes: {}, cuts: {}, savedLines: [] }, manuscript))
  await server.share(id, reem, lina, 'commenter')
  await server.share(id, reem, sami, 'editor')
  await server.share(id, reem, hala, 'viewer')
  return { server, pages: new PagesStandIn(new URL(baseURL!).origin), id, noura: reem, lina, reem, sami, hala }
}

/** This person had these pages open so many days ago. */
export function openedBefore({ server, id }: Case, person: StandInPerson, pages: readonly string[], days: number): void {
  const put = server.sqlite.prepare('INSERT OR REPLACE INTO page_opened (project_id, user_id, page_id, at) VALUES (?, ?, ?, ?)')
  for (const page of pages) put.run(id, person.id, page, Date.now() - days * DAY)
}

export const DESK = { viewport: { width: 1440, height: 900 } }

export async function comeIn(browser: Browser, all: Case, person: StandInPerson | null, language: Language, use: BrowserContextOptions = DESK): Promise<Page> {
  return cameIn(browser, all, person, language, use)
}

export const tree = (page: Page): Locator => page.getByRole('tree', { name: 'Project' })
export const row = (page: Page, name: string): Locator => tree(page).getByRole('treeitem').filter({ hasText: name }).first()
export const catchUpRow = (page: Page): Locator => tree(page).getByRole('treeitem', { name: /^Catch up/ })
export const group = (page: Page, name: string | RegExp): Locator => page.getByRole('main').getByRole('region', { name })
/** What a line says, without the marks that keep a name's own direction. */
export const said = async (line: Locator): Promise<string> => {
  await expect(line).toHaveText(/\S/)
  await expect.poll(() => line.innerText()).not.toBe('')
  return (await line.innerText()).replace(/[\u2066-\u2069]/g, '').replace(/\s+/g, ' ').trim()
}

/** The card of the page's one comment, beside its words or behind its author's initial. */
export async function openCard(page: Page, text: string): Promise<Locator> {
  const card = page.locator('.ed-comment').filter({ hasText: text }).first()
  await expect(async () => {
    await page.locator('.pc-comment').first().click()
    await expect(card).toBeVisible({ timeout: 1000 })
  }).toPass({ timeout: 20_000 })
  return card
}

export async function expectClean(page: Page, scope: string, label: string): Promise<void> {
  // A theme's colours fade in.
  await page.waitForTimeout(250)
  const { violations } = await new AxeBuilder({ page }).include(scope).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
  expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map((node) => node.html).join(' ')}`), label).toEqual([])
}
