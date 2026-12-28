/** A video with one of every list that has a file of its own, for the checks of that file's words, on
 *  the desk and on a phone. Not a `.spec` file. */
import { readFileSync } from 'node:fs'
import type { Page } from '@playwright/test'
import { putRecord } from './libraryLoadHelpers'
import { openLibrary, reloadInLibrary } from './library'

const NOW = '2026-12-20T09:00:00.000Z'

/** Each list as the studio names it, and the words its own files' button has. */
export const LISTS: readonly { list: string; buttons: readonly string[] }[] = [
  { list: 'Shot list', buttons: ['Download CSV', 'Download a readable page'] },
  { list: 'On-screen text', buttons: ['Download CSV'] },
  { list: 'Quote cards', buttons: ['Download the text list'] },
  { list: 'Pronunciation', buttons: ['Download CSV'] },
  { list: 'Captions', buttons: ['Download the untimed draft'] },
]

export const PROJECTS = {
  /** No language is set: the writing decides, as in Hand off. */
  'Arabic by its writing': { project: 'فيضان النهر', body: 'قال القاضي هارون إن النهر ارتفع في الليل.', said: 'القاضي هارون', arabic: true, metadata: {} },
  'set to Arabic, before a word of it': { project: 'The flood', body: 'Judge Harun said the river rose at night.', said: 'Judge Harun', arabic: true, metadata: { language: ['ar'] } },
  English: { project: 'The flood', body: 'Judge Harun said the river rose at night.', said: 'Judge Harun', arabic: false, metadata: {} },
} as const
export type ProjectName = keyof typeof PROJECTS

export async function writeListsProject(page: Page, name: ProjectName): Promise<void> {
  const { project, body, said, metadata } = PROJECTS[name]
  const anchor = (id: string) => ({ id, sectionId: 's1', quote: said, start: body.indexOf(said), end: body.indexOf(said) + said.length, prefix: '', suffix: '', state: 'attached' })
  // A saved file has no picker to answer, so it comes as a download.
  await page.addInitScript(() => {
    delete (window as unknown as Record<string, unknown>).showSaveFilePicker
  })
  await openLibrary(page)
  await page.locator('body *').first().waitFor()
  await putRecord(page, 'documents', {
    id: 'lists', projectId: 'lists-project', title: project, formatId: 'format.long-video', status: 'draft', notes: '', createdAt: NOW, updatedAt: NOW,
    sections: [{ id: 's1', title: '', body, reel: true }],
    deliverables: {
      shots: [{ id: 'shot', anchor: anchor('shot-a'), visual: '', footageType: '', source: '', notes: '', createdAt: NOW }],
      screenNotes: ['lower-third', 'quote-card'].map((kind) => ({ id: kind, kind, anchor: anchor(`${kind}-a`), primary: said, secondary: '', createdAt: NOW })),
      terms: [{ id: 'term', term: said, respelling: '', anchor: anchor('term-a') }],
    },
  })
  await putRecord(page, 'projects', {
    id: 'lists-project', title: project, createdAt: NOW, updatedAt: NOW, documentIds: ['lists'], sharedMaterials: [], metadata: { projectTypeId: 'project.long-video', ...metadata },
  })
  await reloadInLibrary(page)
}

/** The studio's own words in a file: what is left of it without the writer's, tags and styles. */
export async function studioWords(page: Page, name: ProjectName, press: () => Promise<void>): Promise<string> {
  const download = page.waitForEvent('download')
  await press()
  const path = await (await download).path()
  const { body, project, said } = PROJECTS[name]
  let text = readFileSync(path, 'utf8').replace(/<style[\s\S]*?<\/style>|<[^>]+>/g, ' ')
  for (const own of [body, project, said]) text = text.replaceAll(own, ' ')
  return text
}
