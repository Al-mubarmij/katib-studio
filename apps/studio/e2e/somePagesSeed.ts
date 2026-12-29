/**
 * SOMEBODY WITH SOME PAGES, UNTIL A DAY (C9-12, ADR 0259 point 10; jobs 11, 14 and 33 of
 * `reference/copywriting-studio/08-one-real-job.md`): Noura writes a launch of thirty-two pages, and Sami
 * writes two of its emails until Thursday. For the walks at the desk (`somePages.spec.ts`), on a tablet and
 * on a phone. Not a `.spec` file. Every name in it is made up.
 */
import { expect, type Browser, type BrowserContextOptions, type Locator, type Page } from '@playwright/test'
import type { StudioDocument } from '@katib/core'
import { todayIn } from '@katib/core/posts'
import { buildProjectSeed } from '@katib/core/sharedProject'
import { fact, factsCampaign, priceWas, TOLD, type Language } from './factsSeed'
import { manuscript } from './rolesSeed'
import { ShareStandIn, STAND_IN_BROWSER, type StandInLimits, type StandInPerson } from './shareStandIn'

export { type Language }
export const LANGUAGES = ['en', 'ar'] as const
const DAY = 86_400_000
/** A day so many days from today, where the project is. */
export const day = (from: number): string => todayIn('Asia/Riyadh', new Date(Date.now() + from * DAY))

export const W = {
  en: {
    noura: 'Noura', sami: 'Sami', dana: 'Dana', message: 'Message sheet', style: 'Style sheet', four: 'Email 4', five: 'Email 5', fee: 'My fee', emails: 'Emails', posts: 'Dana’s posts', post: 'Dana, Saturday', ideas: 'Three ideas', scraps: 'Rejected headlines',
    said: { message: 'Your coffee is roasted after you order it.', style: 'We say roast, never toast.', four: 'Two days left to order.', five: 'Today is the last day.', fee: 'The fee is 14,000 riyals.', post: 'It came this week.', ideas: 'A. Roasted after you order.', scraps: 'He will ask for luxury.' },
    typed: ' Order before noon.', ask: 'Which hour does the offer end?', offline: ' One bag each.', brief: 'BRIEF OVERRULED BY LINA',
  },
  ar: {
    noura: 'نورة', sami: 'سامي', dana: 'دانة', message: 'ورقة الرسالة', style: 'دليل الأسلوب', four: 'الرسالة 4', five: 'الرسالة 5', fee: 'أتعابي', emails: 'الرسائل', posts: 'منشورات دانة', post: 'دانة، السبت', ideas: 'الأفكار الثلاث', scraps: 'عناوين مرفوضة',
    said: { message: 'قهوتك تُحمَّص بعد طلبك.', style: 'نقول نحمّص، ولا نقول نحرق.', four: 'بقي يومان على الطلب.', five: 'اليوم آخر يوم.', fee: 'الأتعاب 14,000 ريال.', post: 'وصلتني هذا الأسبوع.', ideas: 'أ. تُحمَّص بعد طلبك.', scraps: 'سيطلب شيئًا فاخرًا.' },
    typed: ' اطلب قبل الظهر.', ask: 'في أي ساعة ينتهي العرض؟', offline: ' كيس واحد لكل طلب.', brief: 'الموجز رفضته لينا',
  },
} as const

const NOW = '2026-02-07T09:00:00.000Z'
export type PageKey = keyof (typeof W)['en']['said']
export const KEYS: readonly PageKey[] = ['message', 'style', 'four', 'five', 'fee', 'post', 'ideas', 'scraps']

export function launch(language: Language, more = 18, type = 'project.campaign', formatId?: string) {
  const w = W[language]
  const own = KEYS.map((id) => ({ id, projectId: 'rawa', title: w[id], formatId: formatId ?? (id === 'post' ? 'format.article' : 'format.newsletter'), status: 'draft', notes: '', createdAt: NOW, updatedAt: NOW, sections: [{ id: `${id}-1`, title: '', body: w.said[id] }] }) as unknown as StudioDocument)
  const { project, documents } = factsCampaign(language, {
    facts: [priceWas(language), fact('stop', TOLD.stop, { state: 'settled' }), fact('best', TOLD.best)],
    more,
    metadata: { projectTypeId: type, brief: { fields: { client: w.brief } }, folders: { mails: w.emails, posts: w.posts }, folderOrder: { mails: 'a0', posts: 'a1' }, inFolder: { four: 'mails', five: 'mails', post: 'posts' } },
  })
  const all = [...own, ...documents]
  return { project: { ...project, documentIds: all.map(({ id }) => id) }, documents: all }
}

export interface Launch {
  server: ShareStandIn
  id: string
  noura: StandInPerson
  sami: StandInPerson
  dana: StandInPerson
}
export async function sharedLaunch(baseURL: string | undefined, language: Language, more?: number, type?: string, formatId?: string): Promise<Launch> {
  const w = W[language]
  const server = new ShareStandIn(baseURL)
  const [noura, sami, dana] = [server.person(w.noura, 'noura@example.com'), server.person(w.sami, 'sami@example.com'), server.person(w.dana, 'dana@example.com')]
  const { project, documents } = launch(language, more, type, formatId)
  return { server, noura, sami, dana, id: await server.createProject(noura, buildProjectSeed({ project, documents, takes: {}, cuts: {}, savedLines: [] } as never, manuscript)) }
}

export const DESK = { viewport: { width: 1440, height: 900 } }
export async function comeIn(browser: Browser, { server, id }: Pick<Launch, 'server' | 'id'>, person: StandInPerson, language: Language, use: BrowserContextOptions = DESK, path = `/?project=${id}`): Promise<Page> {
  const context = await browser.newContext({ ...STAND_IN_BROWSER, ...use, locale: language === 'ar' ? 'ar-SA' : 'en-GB' })
  server.signIn(context, person)
  await server.attach(context)
  const page = await context.newPage()
  page.setDefaultTimeout(10_000)
  await page.goto(path)
  return page
}
export const written = (page: Page): Locator => page.locator('.ProseMirror').first()
export const ready = (page: Page) => expect(written(page)).toBeVisible({ timeout: 30_000 })

/** The person's last day is over, as the server's clock has it so many milliseconds from now. */
export function dayEnds({ server, id }: Pick<Launch, 'server' | 'id'>, person: StandInPerson, inMs = 0): void {
  server.sqlite.prepare('UPDATE limited_member SET until_at = ? WHERE project_id = ? AND user_id = ?').run(Date.now() + inMs, id, person.id)
}

/** Everything this device keeps, as text: what is not here was never kept. */
export const everythingKept = (page: Page): Promise<string> =>
  page.evaluate(async () => {
    const all: unknown[] = [Object.entries(localStorage)]
    for (const { name } of await indexedDB.databases()) {
      const db = await new Promise<IDBDatabase>((done, failed) => {
        const asked = indexedDB.open(name!)
        asked.onsuccess = () => done(asked.result)
        asked.onerror = () => failed(new Error(asked.error?.message))
      })
      for (const store of db.objectStoreNames)
        all.push(await new Promise((done) => {
          const asked = db.transaction(store).objectStore(store).getAll()
          asked.onsuccess = () => done(asked.result)
        }))
      db.close()
    }
    const seen = (_key: string, value: unknown) => (value instanceof Uint8Array ? new TextDecoder().decode(value) : value instanceof ArrayBuffer ? new TextDecoder().decode(new Uint8Array(value)) : value instanceof Map ? [...value] : value)
    return JSON.stringify(all, seen)
  })

export const picture = async (page: Page, name: string): Promise<void> => {
  await page.waitForTimeout(400)
  await page.screenshot({ path: `${process.env.SHOTS ?? 'e2e-shots/C9-12'}/${name}.png` })
}

/** Some of these pages, for the stand-in's `share` and `setLimits`. */
export const some = (pages: PageKey[], folders: string[] = [], untilDay: string | null = null): StandInLimits => ({ pages: { pages, folders }, untilDay, timeZone: 'Asia/Riyadh' })

/** Nothing of any other page ever came over the network, and none of it is on this device. */
export async function onlyThese(page: Page, server: ShareStandIn, language: Language, seen: readonly PageKey[]): Promise<void> {
  const everything = `${server.everythingSent(page.context())}\n${await everythingKept(page)}`
  const w = W[language]
  for (const id of KEYS) {
    if (seen.includes(id)) expect(everything, id).toContain(w.said[id])
    else for (const words of [w.said[id], ...(id === 'message' || id === 'four' || id === 'five' ? [] : [w[id]])]) expect(everything, `${id}: ${words}`).not.toContain(words)
  }
  expect(everything).not.toContain(w.brief)
}
