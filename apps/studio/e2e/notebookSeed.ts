/** THE NOTEBOOK'S CHECKS (ADR 0262): what a person writes in it, and what this device has kept. */
import { mkdirSync } from 'node:fs'
import { expect, test, type Locator, type Page } from '@playwright/test'
import { storedDocuments, type Kept } from './countSeed'

export const NOTE = {
  en: { first: 'I keep my old keys in a drawer', second: 'and none of them opens anything now', word: 'drawer', other: 'مفاتيح قديمة في الدرج' },
  ar: { first: 'أحتفظ بمفاتيحي القديمة في الدرج', second: 'ولا يفتح أي منها شيئًا الآن', word: 'الدرج', other: 'The old keys are in the drawer' },
} as const
export type NoteLanguage = keyof typeof NOTE
export const LANGUAGES: readonly NoteLanguage[] = ['en', 'ar']

export const notesKept = async (page: Page): Promise<Kept[]> => (await storedDocuments(page)).filter(({ formatId }) => formatId === 'format.note')
/** A note's words, a line each. */
export const wordsOf = (note: Kept | undefined) => (note?.sections ?? []).map(({ body }) => body).join('\n')

/** The editor's page, and the first line of the note on it. */
export const pageOf = (page: Page) => page.locator('.ProseMirror')

/** The caret after the last letter of a paragraph: End goes to the end of the line it is on, and a line wraps
 *  where the browser wraps it. */
export async function caretAfter(paragraph: Locator): Promise<void> {
  await paragraph.click()
  await paragraph.evaluate((element) => {
    const range = document.createRange()
    range.selectNodeContents(element)
    range.collapse(false)
    getSelection()!.removeAllRanges()
    getSelection()!.addRange(range)
  })
  await paragraph.page().waitForTimeout(150)
}

/** The page's picture in both themes, where pictures are asked for (`NOTEBOOK_SHOTS`, a folder). */
export async function shot(page: Page, name: string, themes: readonly string[] = ['ink', 'paper']): Promise<void> {
  const folder = process.env.NOTEBOOK_SHOTS
  if (!folder) return
  mkdirSync(folder, { recursive: true })
  const was = await page.evaluate(() => document.documentElement.dataset.theme)
  for (const theme of themes) {
    await page.evaluate((to) => void (document.documentElement.dataset.theme = to), theme)
    await page.waitForTimeout(300)
    await page.screenshot({ path: `${folder}/${test.info().project.name}-${name}-${theme}.png` })
  }
  await page.evaluate((to) => {
    if (to) document.documentElement.dataset.theme = to
    else delete document.documentElement.dataset.theme
  }, was)
  // The colours fade back too, and a contrast read in the middle of the fade is not the page's.
  await page.waitForTimeout(300)
}

/** What the page threw, but for WebKit's word that a server this build cannot reach did not answer, and that
 *  a size was read again in the next frame. */
export function errorsOf(page: Page): string[] {
  const errors: string[] = []
  page.on('pageerror', ({ message }) => !/access control checks|ResizeObserver loop/.test(message) && errors.push(message))
  return errors
}

/** Types lines, a Return after each but the last, as a person does. */
export async function typeLines(page: Page, lines: readonly string[]): Promise<void> {
  for (const [n, line] of lines.entries()) {
    if (n > 0) await page.keyboard.press('Enter')
    // ProseMirror gives an iPad's own Return a fifth of a second to arrive before it makes one.
    if (n > 0 && /(mobile|tablet)-webkit/.test(test.info().project.name)) await page.waitForTimeout(260)
    if (/[\u0600-\u06ff]/.test(line)) await page.keyboard.insertText(line)
    // A key at a time with no time between them is no person's typing: React gives up at fifty in one breath.
    else await page.keyboard.type(line, { delay: 12 })
  }
}
/** The one note this device holds says this, line for line. */
export const expectKept = (page: Page, lines: readonly string[]) =>
  expect.poll(async () => (await notesKept(page)).map((note) => ({ title: note.title, words: wordsOf(note).split(/\n+/) })), { timeout: 15_000 }).toEqual([{ title: lines[0], words: [...lines] }])

/** An old document of the hidden project "Writing", and a project with a document of its own. */
export async function seedOlder(page: Page): Promise<void> {
  await page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open('katib-studio')
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error ?? new Error('IndexedDB request failed'))
    })
    const write = db.transaction(['documents', 'projects'], 'readwrite')
    const at = '2026-03-02T10:00:00.000Z'
    // As it was written before projects existed: no projectId at all.
    write.objectStore('documents').put({ id: 'old', title: 'An old script', formatId: 'format.long-video', status: 'draft', createdAt: at, updatedAt: at, sections: [{ id: 'old-1', title: 'The opening', body: 'The river rose at night.' }, { id: 'old-2', title: 'الخاتمة', body: 'ثم هدأ النهر.' }] })
    write.objectStore('projects').put({ id: 'own', title: 'The river film', createdAt: at, updatedAt: at, documentIds: ['mine'], sharedMaterials: [], metadata: { projectTypeId: 'project.long-video' } })
    write.objectStore('documents').put({ id: 'mine', title: 'Script', projectId: 'own', formatId: 'format.long-video', status: 'draft', createdAt: at, updatedAt: at, sections: [{ id: 'mine-1', title: 'Hook', body: 'She kept a lantern in the boat.' }] })
    await new Promise<void>((resolve, reject) => {
      write.oncomplete = () => resolve()
      write.onerror = () => reject(write.error ?? new Error('IndexedDB request failed'))
    })
    db.close()
  })
}

/** Notes kept on this device before the studio opens, a day apart from the last back. */
export async function seedNotes(page: Page, count: number): Promise<void> {
  await page.evaluate(async (count) => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open('katib-studio')
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error ?? new Error('IndexedDB request failed'))
    })
    const write = db.transaction('documents', 'readwrite')
    const store = write.objectStore('documents')
    for (let n = 0; n < count; n += 1) {
      const at = new Date(Date.now() - (n + 1) * 3_600_000 * 7).toISOString()
      const title = n % 2 ? `ملاحظة رقم ${n} عن المدينة` : `Note ${n} about the city`
      const body = `${title}\n${'Some words that a person wrote and may look for again, with a street and a price in them. '.repeat(4)}`
      store.put({ id: `seed-${n}`, title, formatId: 'format.note', projectId: 'default', createdAt: at, updatedAt: at, sections: [{ id: `seed-${n}-s`, title: '', body }] })
    }
    await new Promise<void>((resolve, reject) => {
      write.oncomplete = () => resolve()
      write.onerror = () => reject(write.error ?? new Error('IndexedDB request failed'))
    })
    db.close()
  }, count)
}

/** A thread's worth of lines (drawing 03, and the note of drawing 02). */
export const THREAD = {
  en: [
    'Every flat I have rented had one drawer nobody could explain.',
    'The first had eleven keys in it. The landlord tried all of them on the front door while I stood there with my boxes, and none of them opened it.',
    'The second had a tape measure, a birthday candle in the shape of a 4, and a key.',
    'I am in my fifth flat now. Last week I needed somewhere to put a spare key.',
  ],
  ar: [
    'تعلّمت القيادة وعمري أربع وثلاثون سنة. المدرّب أصغر مني بعشر سنين، ويناديني «يا خالة».',
    'الدرس الأول نصف ساعة ونحن واقفون. قال: عدّلي المرآة. عدّلتها. قال: الآن ترين الناس الذين ينتظرونك.',
    'في الدرس الخامس دخلت الدوّار ولم أعرف كيف أخرج. درنا أربع مرات. في الثالثة فتح الشباك وسلّم على واحد يعرفه.',
    'نجحت من المرة الثانية. أول مشوار وحدي كان إلى بيت أمي. وقفت في البلكونة تصفّق، والشارع كله عرف.',
  ],
} as const

/** What was copied and what was opened, in place of the machine's own clipboard and of X. */
export async function watchOut(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const at = window as unknown as { copied: string[]; opened: string[] }
    at.copied = []
    at.opened = []
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: (text: string) => (at.copied.push(text), Promise.resolve()) } })
    window.open = ((url: string) => (at.opened.push(url), null)) as unknown as typeof window.open
  })
}
export const wentOut = (page: Page) => page.evaluate(() => ({ copied: (window as unknown as { copied: string[] }).copied, opened: (window as unknown as { opened: string[] }).opened }))
/** The words in X's box, from the address it was opened at, and that nothing else is in it. */
export function inXsBox(url: string | undefined): string | null {
  const at = new URL(url ?? 'about:blank')
  return at.origin === 'https://x.com' && at.pathname === '/intent/tweet' && [...at.searchParams.keys()].join() === 'text' ? at.searchParams.get('text') : null
}
/** The one page kept, as its kind and its parts. */
export const partsKept = async (page: Page, formatId: string) => (await storedDocuments(page)).filter((one) => one.formatId === formatId).map(({ sections }) => (sections ?? []).map(({ body }) => body))

export interface Seeded {
  id: string
  body: string
  /** How many days ago it was last written in, and how many it went out. */
  ago: number
  out?: number
  format?: string
  project?: string
  title?: string
  more?: Record<string, unknown>
  section?: Record<string, unknown>
}
/** Pages kept on this device, and projects to hold them. */
export async function seedPages(page: Page, pages: readonly Seeded[], projects: readonly { id: string; title: string; type: string }[] = []): Promise<void> {
  await page.evaluate(async ({ pages, projects }) => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open('katib-studio')
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error ?? new Error('IndexedDB request failed'))
    })
    const write = db.transaction(['documents', 'projects'], 'readwrite')
    const before = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString()
    for (const { id, title, type } of projects)
      write.objectStore('projects').put({ id, title, createdAt: before(90), updatedAt: before(90), documentIds: pages.filter(({ project }) => project === id).map((one) => one.id), sharedMaterials: [], metadata: { projectTypeId: type } })
    for (const { id, body, ago, out, format = 'format.note', project = 'default', title = body.split('\n')[0], more, section } of pages)
      write.objectStore('documents').put({ id, title, formatId: format, projectId: project, status: 'draft', createdAt: before(ago), updatedAt: before(ago), sections: [{ id: `${id}-s`, title: '', body, ...section }], ...(out !== undefined && { publishedAt: before(out) }), ...more })
    await new Promise<void>((resolve, reject) => {
      write.oncomplete = () => resolve()
      write.onerror = () => reject(write.error ?? new Error('IndexedDB request failed'))
    })
    db.close()
  }, { pages, projects })
}

/** Notes about one thing, written on different days, and three that are not (jobs 7 and 8). */
export const FOUR = {
  en: ['Sunday is moving day.', 'Things people leave behind: keys, a birthday candle, one shoe.', 'The lift stopped at the third floor with my bed in it.', 'The new street has one bakery.'],
  ar: ['يوم الأحد أنتقل.', 'ما يتركه الناس وراءهم: مفاتيح، شمعة عيد ميلاد، فردة حذاء.', 'توقف المصعد في الطابق الثالث وسريري فيه.', 'في الشارع الجديد مخبز واحد.'],
} as const
export const seedFour = (page: Page, language: NoteLanguage) => {
  const lines = FOUR[language]
  const comment = { id: 'c1', body: 'which one?', createdAt: new Date().toISOString(), anchor: { sectionId: 'n1-s', start: 0, end: 6, quote: lines[1].slice(0, 6), before: '', after: '', state: 'attached' } }
  return seedPages(
    page,
    [
      { id: 'n0', body: lines[0], ago: 0.01 },
      { id: 'n1', body: `${lines[1]}\n\n${FOUR[language === 'en' ? 'ar' : 'en'][1]}`, ago: 1, more: { comments: [comment] } },
      { id: 'n2', body: lines[2], ago: 9, section: { marks: [{ kind: 'bold', start: 0, end: 5 }] } },
      { id: 'n3', body: lines[3], ago: 40 },
      { id: 'x1', body: 'Why is it always a “quick” call', ago: 3 },
      { id: 'x2', body: 'Tomatoes, lemons, the good bread', ago: 60 },
    ],
    [{ id: 'film', title: 'The move', type: 'project.long-video' }],
  )
}

/** Three with a day, as drawing 05 has them, one that went out today and two that never had one (jobs 10
 *  and 11). The clock stands at `NOW`. */
export const NOW = new Date(2026, 11, 28, 10, 15)
export const DAYS = {
  en: { sunday: 'What people leave behind when they move', film: 'My mother’s voice notes', books: 'Second-hand books, somebody else’s shopping list', out: 'The neighbour’s car alarm knows my schedule.', none: 'Why is it always a “quick” call' },
  ar: { sunday: 'ما يتركه الناس وراءهم حين ينتقلون', film: 'رسائل أمي الصوتية', books: 'كتب مستعملة وقائمة مشتريات لشخص آخر', out: 'منبّه سيارة الجيران يعرف مواعيدي.', none: 'لماذا هي دائمًا مكالمة «سريعة»' },
} as const
export async function seedDays(page: Page, language: NoteLanguage, planned = true): Promise<void> {
  const w = DAYS[language]
  const on = (day: string, hour?: string) => (planned ? { day, ...(hour && { hour }) } : {})
  await seedPages(page, [
    { id: 'd1', body: w.sunday, ago: 0.02, format: 'format.x-thread', more: { ...on('2026-12-29', '09:00'), sections: [{ id: 'd1-s', role: 'hook', title: '', body: w.sunday }] } },
    { id: 'd2', body: w.film, ago: 1, format: 'format.tiktok-video', more: { ...on('2026-12-31'), sections: [{ id: 'd2-s', role: 'caption', title: '', body: w.film }] } },
    { id: 'd3', body: w.books, ago: 2, more: on('2027-01-02') },
    { id: 'd4', body: w.out, ago: 0.2, out: 0.1, format: 'format.x-post', more: { sections: [{ id: 'd4-s', role: 'words', title: '', body: w.out }] } },
    { id: 'd5', body: w.none, ago: 4 },
    { id: 'd6', body: 'Tomatoes, lemons, the good bread', ago: 40 },
  ])
}

/** Five points under a name (drawing 10), three more notes for the same morning, and one that mixes the two
 *  languages, with a line longer than a screen (jobs 13 and 14). */
export const TALK = {
  en: {
    name: 'Cooking for one',
    points: ['Three years of cooking for myself', 'The first dish: burnt rice and a neighbour asking', 'What I buy once a month', 'One pot for three days', 'Ask me about the garlic'],
    others: [['The market on Friday', 'Go before eight, or go for the noise.'], ['Tools I regret', 'The garlic press. The second garlic press.'], ['What the freezer is for', 'Bread, mostly. And hope.']],
  },
  ar: {
    name: 'الطبخ لشخص واحد',
    points: ['ثلاث سنين وأنا أطبخ لنفسي', 'أول طبخة: رز محروق وجار يسأل', 'ما أشتريه مرة في الشهر', 'طبخة واحدة لثلاثة أيام', 'اسألوني عن الثوم'],
    others: [['السوق يوم الجمعة', 'اذهب قبل الثامنة، أو اذهب من أجل الضجة.'], ['أدوات المطبخ التي ندمت عليها', 'عصّارة الثوم. ثم عصّارة الثوم الثانية.'], ['فائدة المجمّد', 'الخبز غالبًا. والأمل.']],
  },
} as const
export const MIXED = ['Two cities', 'أول يوم في Khartoum كان حارًا', 'He said “مع السلامة” and left the door open.', 'The whole story of the flat, which I have to tell in one breath or lose it: '.repeat(24).trim(), 'النهاية']
export async function seedTalk(page: Page, language: NoteLanguage): Promise<void> {
  const { name, points, others } = TALK[language]
  await seedPages(page, [
    { id: 'talk', body: [name, ...points].join('\n\n'), ago: 0.02 },
    ...others.map(([title, line], at) => ({ id: `take-${at}`, body: `${title}\n\n${line}`, ago: 0.1 * (at + 1) })),
    { id: 'mixed', body: MIXED.join('\n\n'), ago: 3 },
  ])
}
/** Points: the line large on the screen, the one under it, and which it is. */
export async function expectPoint(page: Page, now: string, next: string | null, of: string): Promise<void> {
  const points = page.getByRole('dialog', { name: 'Points' })
  await expect(points.locator('.line-by-line__now')).toHaveText(now)
  await expect(points.locator('.line-by-line__next')).toHaveText(next === null ? [] : [next])
  await expect(points.locator('.line-by-line__at')).toHaveText(of)
}
