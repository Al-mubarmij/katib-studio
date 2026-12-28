/**
 * The project the checks of how digits and dates go out read (VD-19, ADR 0257). Not a `.spec` file.
 *
 * One section: an English paragraph with a range, a per cent and a time; an Arabic one with a date, a
 * minus and a price; a year on a line of its own; and a line of what never changes. A claim in it needs
 * a source since a day the studio writes in the hand-off's table.
 */
import { expect, type Locator, type Page } from '@playwright/test'
import { putRecord } from './libraryLoadHelpers'
import { openLibrary, reloadInLibrary } from './library'

export type NumeralsLanguage = 'en' | 'ar'
export const LANGUAGES = ['en', 'ar'] as const

export const ENGLISH = 'In 1956 there were 3 harbours, 90% of them open 2020-2024 until 10:30.'
export const ARABIC = 'بقي 3 موانئ يوم 24/12/2026، والحرارة -5 والسعر 1,250.50 جنيه.'
export const YEAR = '1957'
/** The start of the English line, as far as the mark a claim has on the page. */
export const OPENING = 'In 1956 there were 3 harbours'
export const KEPT = 'See https://example.com/2020 or sara.2020@example.com, clip_07.mp4.'
export const PROJECTS = {
  en: { project: 'Three harbours 1956', section: 'Part 1' },
  ar: { project: 'ثلاثة موانئ 1956', section: 'الجزء 1' },
} as const

export const paragraphs = (language: NumeralsLanguage) => (language === 'en' ? [ENGLISH, ARABIC, YEAR, KEPT] : [ARABIC, YEAR, ENGLISH, KEPT])
export const bodyOf = (language: NumeralsLanguage) => paragraphs(language).join('\n\n')

const NOW = '2026-12-24T09:00:00.000Z'
const LRM = '\u200E'

export const SHOWN = {
  context: { en: ENGLISH, ar: 'بقي ٣ موانئ يوم ٢٤/١٢/٢٠٢٦، والحرارة -٥ والسعر ١,٢٥٠.٥٠ جنيه.' },
  arab: { en: `In ١٩٥٦ there were ٣ harbours, ٩٠% of them open ٢٠٢٠${LRM}-٢٠٢٤ until ١٠:٣٠.`, ar: 'بقي ٣ موانئ يوم ٢٤/١٢/٢٠٢٦، والحرارة -٥ والسعر ١,٢٥٠.٥٠ جنيه.' },
} as const

export function documentOf(language: NumeralsLanguage, id = 's1') {
  const body = bodyOf(language)
  const claim = '3 harbours'
  const start = body.indexOf(claim)
  const end = start + claim.length
  const need = { id: 'n1', start, end, quote: claim, prefix: body.slice(Math.max(0, start - 32), start), suffix: body.slice(end, end + 32), state: 'attached', on: '2026-12-24', reason: 'Who counted?' }
  return {
    sections: [{ id, title: PROJECTS[language].section, body, 'need:n1': need }],
    translations: [{ id: 'fr', language: 'French', code: 'fr', sections: { [id]: 'Il y avait 3 ports.' } }],
  }
}

export async function writeProject(page: Page, language: NumeralsLanguage): Promise<void> {
  const { project } = PROJECTS[language]
  await openLibrary(page)
  await expect(page.locator('body')).not.toBeEmpty()
  await putRecord(page, 'documents', {
    id: 'numerals-doc', projectId: 'numerals-project', title: project, formatId: 'format.long-video', status: 'draft', notes: '', materials: [], createdAt: NOW, updatedAt: NOW, ...documentOf(language),
  })
  await putRecord(page, 'projects', {
    id: 'numerals-project', title: project, createdAt: NOW, updatedAt: NOW, documentIds: ['numerals-doc'], sharedMaterials: [],
    metadata: { projectTypeId: 'project.long-video', ...(language === 'ar' ? { language: ['ar'] } : {}) },
  })
  await reloadInLibrary(page)
}

/** What the browser holds of a record, whole. */
export const stored = (page: Page, store: 'documents' | 'projects', id: string): Promise<string> =>
  page.evaluate(
    async ([name, key]) => {
      const db = await new Promise<IDBDatabase>((resolve, reject) => {
        const request = indexedDB.open('katib-studio')
        request.onsuccess = () => resolve(request.result)
        request.onerror = () => reject(request.error ?? new Error('the store did not open'))
      })
      const found = await new Promise<unknown>((resolve) => {
        const request = db.transaction(name).objectStore(name).get(key)
        request.onsuccess = () => resolve(request.result)
      })
      db.close()
      return JSON.stringify(found)
    },
    [store, id] as const,
  )

/** The characters of some words as they stand on the screen, from the left. */
export const fromTheLeft = (within: Locator, words: string): Promise<string> =>
  within.evaluate((root, looked) => {
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
    const letters: { node: Node; at: number; letter: string }[] = []
    while (walk.nextNode()) [...(walk.currentNode.textContent ?? '')].forEach((letter, at) => letters.push({ node: walk.currentNode, at, letter }))
    const from = letters.map(({ letter }) => letter).join('').indexOf(looked)
    if (from < 0) throw new Error(`not on the screen: ${looked}`)
    return letters
      .slice(from, from + looked.length)
      .map(({ node, at, letter }) => {
        const range = document.createRange()
        range.setStart(node, at)
        range.setEnd(node, at + 1)
        const box = range.getBoundingClientRect()
        return { letter, x: box.x + box.width / 2, wide: box.width > 0 }
      })
      .filter(({ wide }) => wide)
      .sort((a, b) => a.x - b.x)
      .map(({ letter }) => letter)
      .join('')
  }, words)
