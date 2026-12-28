/** THE NOTEBOOK'S CHECKS (ADR 0262): what a person writes in it, and what this device has kept. */
import { mkdirSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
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

/** What the page threw, but for WebKit's word that a server this build cannot reach did not answer. */
export function errorsOf(page: Page): string[] {
  const errors: string[] = []
  page.on('pageerror', ({ message }) => !message.includes('access control checks') && errors.push(message))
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
