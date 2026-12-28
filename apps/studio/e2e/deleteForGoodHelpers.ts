/**
 * A customer asks for her voice to be deleted (C9-4; ADR 0259 point 2): jobs 52 and 70 of the
 * campaign, for the desk's walk (`deleteForGood.spec.ts`), the tablet's
 * (`tablet-delete-for-good.spec.ts`) and the phone's (`phone-delete-for-good.spec.ts`).
 *
 * Two pages have the recording of Maha. The first quotes it with a link; the second has a line of
 * it pasted in. `SENTENCE` is in the transcript alone, so nothing at all may hold it afterwards.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import type { MaterialPassageLink, StudioDocument } from '@katib/core'
import { putRecord } from './libraryLoadHelpers'
import { openLibrary, reloadInLibrary } from './library'

export const MAHA = {
  en: {
    project: 'Sahab chairs', post: 'Launch post', letter: 'Thank-you email', section: 'Opening', material: 'Maha, call of 12 March', kept: 'Price list',
    quote: 'I had stopped sleeping', pasted: 'the first night I slept until the morning',
    sentence: 'My sister in Jeddah asked me twice.',
    lead: 'Maha told us: ', tail: '. Then she tried the chair.', other: 'We remember ', end: ', and so does she.',
    instead: 'A better night starts here.',
  },
  ar: {
    project: 'كراسي سحاب', post: 'منشور الإطلاق', letter: 'رسالة الشكر', section: 'الافتتاحية', material: 'مها، مكالمة ١٢ مارس', kept: 'قائمة الأسعار',
    quote: 'كنت لا أنام', pasted: 'أول ليلة نمت فيها حتى الصباح كاملة',
    sentence: 'سألتني أختي في جدة مرتين.',
    lead: 'قالت لنا مها: ', tail: '. ثم جرّبت الكرسي.', other: 'نذكر ', end: '، وهي تذكرها.',
    instead: 'ليلة أفضل تبدأ من هنا.',
  },
} as const
export type Language = keyof typeof MAHA
/** The bytes of her recording. */
export const VOICE = 'VOICE-OF-MAHA'
const KEY = 'file-of-maha'
const NOW = '2026-12-20T09:00:00.000Z'

const transcript = (language: Language) => {
  const words = MAHA[language]
  return `${words.quote}. ${words.sentence} ${words.pasted}.`
}

function link(id: string, materialId: string, sectionId: string, source: string, body: string, quote: string): MaterialPassageLink {
  const end = <Owner extends object>(text: string, owner: Owner, side: string) => {
    const start = text.indexOf(quote)
    return { id: `${id}-${side}`, start, end: start + quote.length, quote, prefix: text.slice(Math.max(0, start - 32), start), suffix: text.slice(start + quote.length, start + quote.length + 32), state: 'attached' as const, ...owner }
  }
  return { id, material: end(source, { materialId }, 'm'), manuscript: end(body, { sectionId }, 's'), createdAt: NOW }
}

/** The first page's own parts. */
export function post(language: Language, sectionId = 's1'): Partial<StudioDocument> & { body: string } {
  const words = MAHA[language]
  const body = words.lead + words.quote + words.tail
  return {
    body,
    materials: [
      { id: 'maha', title: words.material, sources: [], body: transcript(language), file: { name: 'maha.m4a', type: 'audio/mp4', size: VOICE.length, key: KEY } },
      { id: 'prices', title: words.kept, sources: [], body: '1,200' },
    ],
    passageLinks: [link('quoted', 'maha', sectionId, transcript(language), body, words.quote)],
  }
}

/** The project as a writer's own on this device, its recording kept, and its library on the screen. */
export async function writeOwnProject(page: Page, language: Language): Promise<void> {
  const words = MAHA[language]
  await openLibrary(page)
  await expect(page.locator('body')).not.toBeEmpty()
  const document = (id: string, title: string, sectionId: string, parts: object) => ({
    id, projectId: 'campaign', title, formatId: 'format.long-video', status: 'draft', notes: '', createdAt: NOW, updatedAt: NOW,
    sections: [{ id: sectionId, title: words.section, body: (parts as { body: string }).body }], ...parts, body: undefined,
  })
  await putRecord(page, 'documents', document('post', words.post, 'post-s1', post(language, 'post-s1')))
  await putRecord(page, 'documents', document('letter', words.letter, 'letter-s1', {
    body: words.other + words.pasted + words.end,
    materials: [{ ...post(language).materials![0]!, id: 'maha-2' }],
  }))
  await putRecord(page, 'projects', {
    id: 'campaign', title: words.project, createdAt: NOW, updatedAt: NOW, documentIds: ['post', 'letter'], sharedMaterials: [],
    metadata: { projectTypeId: 'project.long-video', language: [language] },
  })
  await page.evaluate(async ({ key, voice }) => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const opening = indexedDB.open('katib-studio')
      opening.onsuccess = () => resolve(opening.result)
      opening.onerror = () => reject(opening.error ?? new Error('katib-studio did not open'))
    })
    const tx = db.transaction('materialFiles', 'readwrite')
    tx.objectStore('materialFiles').put({ type: 'audio/mp4', bytes: new TextEncoder().encode(voice).buffer }, key)
    await new Promise((resolve) => { tx.oncomplete = resolve })
    db.close()
  }, { key: KEY, voice: VOICE })
  await reloadInLibrary(page)
}

/** Which of these words anything in this browser still says: its two stores, every row and file. */
export function heldInBrowser(page: Page, words: readonly string[]): Promise<string[]> {
  return page.evaluate(async (looked) => {
    let held = Object.entries(localStorage).join('\n') + Object.entries(sessionStorage).join('\n')
    for (const { name } of await indexedDB.databases()) {
      const db = await new Promise<IDBDatabase>((resolve, reject) => {
        const opening = indexedDB.open(name!)
        opening.onsuccess = () => resolve(opening.result)
        opening.onerror = () => reject(opening.error ?? new Error('not opened'))
      })
      for (const store of db.objectStoreNames) {
        const rows = await new Promise<unknown[]>((resolve) => {
          const all = db.transaction(store).objectStore(store).getAll()
          all.onsuccess = () => resolve(all.result as unknown[])
        })
        held += JSON.stringify(rows, (_, value: unknown) =>
          value instanceof ArrayBuffer ? new TextDecoder().decode(value) : ArrayBuffer.isView(value) ? new TextDecoder().decode(value) : value)
      }
      db.close()
    }
    return looked.filter((word) => held.includes(word))
  }, words)
}

const SHOTS = new URL('../e2e-shots/C9-4/', import.meta.url)
export async function shot(page: Page, name: string): Promise<void> {
  mkdirSync(SHOTS, { recursive: true })
  const root = page.locator('html')
  const kept = await root.getAttribute('data-theme')
  for (const theme of ['ink', 'paper']) {
    await root.evaluate((element, value) => { (element as HTMLElement).dataset.theme = value }, theme)
    await page.waitForTimeout(200)
    await page.screenshot({ path: new URL(`${test.info().project.name}-${name}-${theme}.png`, SHOTS).pathname })
  }
  if (kept) await root.evaluate((element, value) => { (element as HTMLElement).dataset.theme = value }, kept)
}

export const toast = (page: Page) => page.locator('.toast')
export const asks = (page: Page) => page.getByRole('dialog', { name: 'Delete for good', exact: true })
export const done = (page: Page) => page.getByRole('dialog', { name: 'Deleted for good', exact: true })
export const rowFor = (language: Language) => new RegExp(`^Delete .*${MAHA[language].material.slice(0, 4)}.* for good…$`)

/** All of the open page's paragraph written over, as a writer does. */
export async function writeOver(page: Page, text: string): Promise<void> {
  const paragraph = page.locator('.ProseMirror .pc-para').first()
  await paragraph.click()
  await page.waitForFunction(() => !!document.activeElement?.closest('.ProseMirror'))
  await expect
    .poll(() => paragraph.evaluate((element) => {
      const now = getSelection()!
      if (now.toString().trim() === element.textContent.trim()) return true
      const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
      const nodes: Node[] = []
      while (walker.nextNode()) nodes.push(walker.currentNode)
      now.setBaseAndExtent(nodes[0]!, 0, nodes.at(-1)!, nodes.at(-1)!.textContent!.length)
      return false
    }), { intervals: [100, 250, 500] })
    .toBe(true)
  await page.waitForTimeout(250)
  await page.keyboard.insertText(text)
  await expect(paragraph).toContainText(text)
}
