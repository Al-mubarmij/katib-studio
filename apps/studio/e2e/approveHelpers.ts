/**
 * A campaign page somebody answers (C9-5, ADR 0259 point 3), for the desk's walk (`approve.spec.ts`),
 * the phone's (`phone-approve.spec.ts`) and the tablet's (`tablet-approve.spec.ts`): Noura writes the
 * page of a coffee box, Lina answers it, and Tareq has a link to three ideas. Not a `.spec` file.
 */
import { mkdirSync } from 'node:fs'
import { deflateSync } from 'node:zlib'
import { expect, test, type Browser, type BrowserContextOptions, type Locator, type Page } from '@playwright/test'
import type { StudioDocument } from '@katib/core'
import { buildProjectSeed } from '@katib/core/sharedProject'
import { manuscript } from './rolesSeed'
import { PagesStandIn } from './pagesStandIn'
import { ShareStandIn, STAND_IN_BROWSER, type StandInPerson } from './shareStandIn'

export type Language = 'en' | 'ar'
export const LANGUAGES = ['en', 'ar'] as const
const NOW = '2027-03-01T09:00:00.000Z'

export const BOX = {
  en: {
    project: 'Rawa in Riyadh', page: 'Page, English', picture: 'The box', from: 'Noura', client: 'Lina', boss: 'Tareq', brief: 'Nobody outside may read this brief.', notes: 'A note of our own.',
    sections: [
      ['Headline', 'We roast it only once you order'], ['Subhead', 'Order by Tuesday noon. We roast on Wednesday, and it arrives on Sunday in Riyadh.'], ['Button', 'Order the box'],
      ['Price', '89 riyals a month, delivery and tax included.'], ['Proof', '“I do not want to think about it.” Maha, Amman'], ['Questions', 'Can I stop it? Yes, from your phone.'], ['Last line', 'The bag is empty on purpose.'],
    ],
    ideas: [['The empty bag', 'This bag is empty because you have not ordered yet.'], ['One open window', 'One window is lit in the street at five. It is ours.'], ['Hala names the box', 'Every week Hala writes your name on the box by hand.']],
    better: 'Roasted this week, always.', comment: 'Who told you Wednesday?', change: 'Say Thursday here.',
  },
  ar: {
    project: 'روى في الرياض', page: 'الصفحة', picture: 'العلبة', from: 'نورة', client: 'لينا', boss: 'طارق', brief: 'لا يقرأ هذا الموجز أحد من خارج الفريق.', notes: 'ملاحظة لنا.',
    sections: [
      ['العنوان', 'ما نحمّصها إلا إذا طلبتها'], ['السطر الثاني', 'اطلب قبل ظهر الثلاثاء. نحمّصها الأربعاء، وتصلك الأحد في الرياض.'], ['الزر', 'طلب الصندوق'],
      ['السعر', '89 ريالًا في الشهر، شاملة التوصيل والضريبة.'], ['الشهادة', '«أنا ما بدي أفكر فيها.» مها، عمّان'], ['الأسئلة', 'أقدر أوقفه؟ نعم، من جوالك.'], ['السطر الأخير', 'أول كيس على حسابنا.'],
    ],
    ideas: [['الكيس الفارغ', 'هذا الكيس فاضي لأنك ما طلبت بعد.'], ['نافذة واحدة مضاءة', 'نافذة واحدة مضاءة في الشارع عند الخامسة، وهي نافذتنا.'], ['هالة تسمّي العلبة', 'كل أسبوع تكتب هالة اسمك على العلبة بخط يدها.']],
    better: 'محمّصة هذا الأسبوع دائمًا.', comment: 'من قال لك الأربعاء؟', change: 'اكتبوا الخميس هنا.',
  },
} as const

/** A small picture of a box, as a photograph's file would be: 320 by 200, two colours. */
export function boxPicture(): Buffer {
  const [w, h] = [320, 200]
  const raw = Buffer.alloc((w * 3 + 1) * h)
  for (let y = 0; y < h; y += 1)
    for (let x = 0; x < w; x += 1) {
      const inBox = x > 90 && x < 230 && y > 50 && y < 160
      raw.set(inBox ? [156, 98, 62] : [226, 216, 200], y * (w * 3 + 1) + 1 + x * 3)
    }
  const crcOf = (bytes: Buffer) => {
    let crc = ~0
    for (const byte of bytes) {
      crc ^= byte
      for (let bit = 0; bit < 8; bit += 1) crc = crc & 1 ? (crc >>> 1) ^ 0xedb88320 : crc >>> 1
    }
    return ~crc >>> 0
  }
  const chunk = (type: string, data: Buffer) => {
    const [length, crc] = [Buffer.alloc(4), Buffer.alloc(4)]
    const body = Buffer.concat([Buffer.from(type), data])
    length.writeUInt32BE(data.length)
    crc.writeUInt32BE(crcOf(body))
    return Buffer.concat([length, body, crc])
  }
  const head = Buffer.alloc(13)
  head.writeUInt32BE(w, 0)
  head.writeUInt32BE(h, 4)
  head.set([8, 2, 0, 0, 0], 8)
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))])
}

export const PICTURE_KEY = 'file-of-the-box'

export function campaign(language: Language, type = 'project.campaign', sections = BOX[language].sections as readonly (readonly [string, string])[]) {
  const w = BOX[language]
  const doc = (id: string, title: string, parts: readonly (readonly [string, string])[], more: Partial<StudioDocument> = {}) =>
    ({ id, projectId: 'rawa', title, formatId: 'format.article', status: 'draft', notes: w.notes, createdAt: NOW, updatedAt: NOW, sections: parts.map(([name, body], at) => ({ id: `${id}-${at + 1}`, title: name, body })), ...more }) as unknown as StudioDocument
  const picture = { id: 'box', title: w.picture, sources: [], body: '', file: { name: 'box.png', type: 'image/png', size: boxPicture().length, key: PICTURE_KEY } }
  const documents = [
    doc('page', w.page, sections, { materials: [picture] }),
    ...w.ideas.map(([title, body], at) => doc(`idea-${at + 1}`, title, [[title, body]])),
  ]
  const project = {
    id: 'rawa', title: w.project, createdAt: NOW, updatedAt: NOW, documentIds: documents.map(({ id }) => id), sharedMaterials: [],
    metadata: { projectTypeId: type, nameChosen: true, language: [language], brief: { fields: { 'key-message': w.brief } } },
  }
  return { project, documents }
}

export interface Team {
  server: ShareStandIn
  pages: PagesStandIn
  id: string
  noura: StandInPerson
  lina: StandInPerson
}

/** The project shared, Noura its owner and Lina with `role`. */
export async function team(baseURL: string | undefined, language: Language, role: 'editor' | 'commenter' | 'viewer', made = campaign(language)): Promise<Team> {
  const server = new ShareStandIn(baseURL)
  const pages = new PagesStandIn(new URL(baseURL!).origin)
  const w = BOX[language]
  const [noura, lina] = [server.person(w.from, 'noura@example.com'), server.person(w.client, 'lina@example.com')]
  const id = await server.createProject(noura, buildProjectSeed({ ...made, takes: {}, cuts: {}, savedLines: [] }, manuscript))
  const bytes = boxPicture()
  await server.fileBucket.put(`${id}/${PICTURE_KEY}`, bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length) as ArrayBuffer, 'image/png')
  await server.share(id, noura, lina, role)
  return { server, pages, id, noura, lina }
}

export async function comeIn(browser: Browser, { server, pages, id }: Team, person: StandInPerson | null, language: Language, use: BrowserContextOptions): Promise<Page> {
  const context = await browser.newContext({ ...STAND_IN_BROWSER, ...use, locale: language === 'ar' ? 'ar-SA' : 'en-GB' })
  if (person) server.signIn(context, person)
  await server.attach(context)
  await pages.attach(context, false)
  const page = await context.newPage()
  page.setDefaultTimeout(10_000)
  await page.goto(`/?project=${id}`)
  return page
}

export const writing = (page: Page): Locator => page.locator('.ProseMirror').first()
export const section = (page: Page, at: number): Locator => writing(page).locator('[data-section-id]').nth(at)
export const card = (page: Page): Locator => page.getByRole('region', { name: 'Answers' })
export const note = (page: Page): Locator => page.locator('.an-note')
export const TIME = /\d{1,2}:\d{2}/

/** The words of a section's last line, written over at the caret as a writer does. */
export async function addTo(page: Page, at: number, words: string): Promise<void> {
  const line = section(page, at).locator('.pc-para').last()
  // On a busy Mac the page may still be opening under the first press, which takes the caret from it.
  await expect(async () => {
    await line.click()
    await page.keyboard.press('ControlOrMeta+ArrowDown')
    await line.evaluate((element) => {
      const range = document.createRange()
      range.selectNodeContents(element)
      range.collapse(false)
      getSelection()!.removeAllRanges()
      getSelection()!.addRange(range)
    })
    await page.waitForTimeout(100)
    await expect(writing(page)).toBeFocused({ timeout: 200 })
    // ProseMirror puts its own caret back 20 ms after the page takes the keyboard, over one a script set in that moment.
    expect(await line.evaluate((element) => element.contains(getSelection()!.anchorNode))).toBe(true)
  }).toPass()
  await page.keyboard.insertText(` ${words}`)
  await expect.poll(async () => (await line.textContent())!.trimEnd().endsWith(` ${words}`)).toBe(true)
}

export async function shot(page: Page, name: string, themes: readonly string[] = ['ink', 'paper'], unit = 'C9-5'): Promise<void> {
  const SHOTS = new URL(`../e2e-shots/${unit}/`, import.meta.url)
  mkdirSync(SHOTS, { recursive: true })
  const root = page.locator('html')
  const kept = await root.getAttribute('data-theme')
  for (const theme of themes) {
    await root.evaluate((element, value) => { (element as HTMLElement).dataset.theme = value }, theme)
    await page.waitForTimeout(250)
    await page.screenshot({ path: new URL(`${test.info().project.name}-${name}-${theme}.png`, SHOTS).pathname })
  }
  if (!kept) return
  await root.evaluate((element, value) => { (element as HTMLElement).dataset.theme = value }, kept)
  // The colours fade back too, and a contrast read in the middle of the fade is not the page's.
  await page.waitForTimeout(250)
}
