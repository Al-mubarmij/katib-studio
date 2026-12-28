/**
 * A project from before its materials were the project's (C9-2, ADR 0259 point 2), put in this browser as
 * the studio of then left it, and a reading of all it holds afterwards. For `oldMaterials.spec.ts` and the
 * phone's and the tablet's (`phone-old-materials.spec.ts`, `tablet-old-materials.spec.ts`).
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import type { DocumentVersion, MaterialItem, MaterialPassageLink, Project, StudioDocument } from '@katib/core'
import { CALL_BYTES, CALL_KEY, projectFromBefore, type BeforeLanguage, type ProjectFromBefore } from '../../../packages/core/src/testSupport/projectFromBefore'
import { putRecord } from './libraryLoadHelpers'
import { caretAfter } from './notebookSeed'

export { BEFORE, CALL_BYTES, type BeforeLanguage } from '../../../packages/core/src/testSupport/projectFromBefore'

/** Each project type, with a page of three formats that it writes. */
export const TYPES = [
  { id: 'project.campaign', language: 'en', formats: ['format.newsletter', 'format.landing-page', 'format.newsletter'] },
  { id: 'project.long-video', language: 'ar', formats: ['format.long-video', 'format.short-video', 'format.long-video'] },
  { id: 'project.podcast', language: 'en', formats: ['format.podcast-interview', 'format.podcast-solo', 'format.podcast-conversation'] },
  { id: 'project.count', language: 'en', formats: ['format.article', 'format.lines', 'format.article'] },
  { id: 'project.blank', language: 'ar', formats: ['format.article', 'format.x-thread', 'format.newsletter'] },
] as const

export async function putFile(page: Page, key: string, type: string, text: string): Promise<void> {
  await page.evaluate(async (file) => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const opening = indexedDB.open('katib-studio')
      opening.onsuccess = () => resolve(opening.result)
      opening.onerror = () => reject(opening.error ?? new Error('katib-studio did not open'))
    })
    const tx = db.transaction('materialFiles', 'readwrite')
    tx.objectStore('materialFiles').put({ type: file.type, bytes: new TextEncoder().encode(file.text).buffer }, file.key)
    await new Promise((resolve) => { tx.oncomplete = resolve })
    db.close()
  }, { key, type, text })
}

/** As the studio of then left it in this browser, and the library on the screen. */
export async function putProjectFromBefore(page: Page, language: BeforeLanguage, typeId: string, formats: readonly [string, string, string]): Promise<ProjectFromBefore> {
  const before = projectFromBefore(language, typeId, formats)
  await page.goto('/')
  await expect(page.locator('body')).not.toBeEmpty()
  for (const document of before.documents) await putRecord(page, 'documents', document as unknown as Record<string, unknown>)
  await putRecord(page, 'projects', before.project as unknown as Record<string, unknown>)
  await putFile(page, CALL_KEY, 'audio/mp4', CALL_BYTES)
  await page.evaluate(({ versions, cuts }) => {
    localStorage.setItem('katib.versions.v1', JSON.stringify(versions))
    localStorage.setItem('katib.cuts.v1', JSON.stringify(cuts))
  }, { versions: before.versions, cuts: before.cuts })
  await page.reload()
  return before
}

export interface Stored {
  projects: Project[]
  documents: StudioDocument[]
  versions: Record<string, DocumentVersion[]>
  cuts: Record<string, { section: { body: string }; passageLinks?: MaterialPassageLink[] }[]>
  files: Record<string, string>
}

/** Everything this browser holds of its projects. */
export const stored = (page: Page): Promise<Stored> =>
  page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const opening = indexedDB.open('katib-studio')
      opening.onsuccess = () => resolve(opening.result)
      opening.onerror = () => reject(opening.error ?? new Error('katib-studio did not open'))
    })
    const read = <T>(store: string, how: 'getAll' | 'getAllKeys') =>
      new Promise<T[]>((resolve) => {
        const all = db.transaction(store).objectStore(store)[how]()
        all.onsuccess = () => resolve(all.result as T[])
      })
    const [projects, documents, rows, keys] = [await read<Project>('projects', 'getAll'), await read<StudioDocument>('documents', 'getAll'), await read<{ bytes: ArrayBuffer }>('materialFiles', 'getAll'), await read<string>('materialFiles', 'getAllKeys')]
    db.close()
    const kept = <T>(key: string) => JSON.parse(localStorage.getItem(key) ?? '{}') as T
    return {
      projects, documents, versions: kept<Stored['versions']>('katib.versions.v1'), cuts: kept<Stored['cuts']>('katib.cuts.v1'),
      files: Object.fromEntries(keys.map((key, at) => [key, new TextDecoder().decode(rows[at]!.bytes)])),
    }
  })

/** Every material of the project wherever it is kept, each row once. */
export const materialsOf = ({ projects, documents }: Pick<Stored, 'projects' | 'documents'>): MaterialItem[] =>
  [...new Map([...documents.flatMap(({ materials }) => materials ?? []), ...projects.flatMap(({ sharedMaterials }) => sharedMaterials)].map((one) => [one.id, one])).values()]

/** What a material says, without its id, which is new in a copy. */
export const says = ({ title, body, kind, address, file, sources }: MaterialItem) => ({ title, body, kind, address, file: file?.name, sources: sources.map(({ text }) => text) })

/** Every link of these pages, in words: whose passage, where it stands, and whether both ends hold. */
export const linksOf = (documents: readonly StudioDocument[], materials: readonly MaterialItem[]) => {
  const named = (id: string) => materials.find((one) => one.id === id)?.title ?? 'GONE'
  return documents.flatMap((page) => [
    ...(page.passageLinks ?? []).map(({ material, manuscript }) => {
      const body = page.sections.find(({ id }) => id === manuscript.sectionId)?.body ?? ''
      const from = materials.find(({ id }) => id === material.materialId)?.body ?? ''
      return `${page.title} · ${named(material.materialId)} · “${from.slice(material.start, material.end)}” in “${body.slice(manuscript.start, manuscript.end)}” · ${material.state} ${manuscript.state}`
    }),
    ...(page.links ?? []).map(({ materialId, sectionId }) => `${page.title} · ${named(materialId)} · under ${page.sections.find(({ id }) => id === sectionId)?.title ?? 'NOWHERE'}`),
    ...(page.markedPassages ?? []).map(({ material, keywords }) => `${page.title} · ${named(material.materialId)} · “${material.quote}” ${keywords.join()} · ${material.state}`),
  ]).sort()
}

const SHOTS = new URL('../e2e-shots/C9-2/', import.meta.url)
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

export const menu = async (page: Page, name: string, item: RegExp) => {
  await page.getByRole('menuitem', { name, exact: true }).click()
  await page.getByRole('menu', { name }).getByRole('menuitem', { name: item }).click()
}
export const writing = (page: Page) => page.locator('.ProseMirror').first()
export const tree = (page: Page) => page.getByRole('tree', { name: 'Project' })
export const pageRow = (page: Page, title: string) => tree(page).getByRole('treeitem', { name: title }).first()

/** This word at the end of the open page's first paragraph, and the page saved. */
export async function typeAndSave(page: Page, word: string): Promise<void> {
  const paragraph = writing(page).locator('.pc-para').first()
  await caretAfter(paragraph)
  await page.keyboard.insertText(` ${word}`)
  await expect(writing(page)).toContainText(word)
  await page.keyboard.press('ControlOrMeta+s')
  await expect.poll(async () => (await stored(page)).documents.some(({ sections }) => sections.some(({ body }) => body.includes(word)))).toBe(true)
}
