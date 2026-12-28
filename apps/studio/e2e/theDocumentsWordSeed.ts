/** A Campaign with a message, a web page and an ad, for the word each is called by. Not a `.spec` file. */
import { expect, type Page } from '@playwright/test'
import { putRecord } from './libraryLoadHelpers'
import { openLibrary, reloadInLibrary } from './library'

const NOW = '2026-12-20T09:00:00.000Z'

export const DOCUMENT_WORDS = [
  { formatId: 'format.message', word: 'message' },
  { formatId: 'format.web-page', word: 'web page' },
  { formatId: 'format.meta-ad', word: 'ad' },
] as const

const TITLES = {
  en: { project: 'The spring launch', documents: ['One message', 'The home page', 'First ad'], body: 'The river rose at night.' },
  ar: { project: 'إطلاق الربيع', documents: ['رسالة واحدة', 'الصفحة الرئيسة', 'الإعلان الأول'], body: 'ارتفع النهر في الليل.' },
} as const

export async function writeWordsProject(page: Page, language: 'en' | 'ar') {
  const { project, documents, body } = TITLES[language]
  await openLibrary(page)
  await expect(page.locator('body')).not.toBeEmpty()
  for (const [at, { formatId }] of DOCUMENT_WORDS.entries())
    await putRecord(page, 'documents', {
      id: `words-${at}`, projectId: 'words', title: documents[at], formatId, status: 'draft', notes: '', createdAt: NOW, updatedAt: NOW,
      sections: [{ id: `words-${at}-s`, title: documents[at], body }], materials: [{ id: `letter-${at}`, title: 'A letter', sources: [], body }],
    })
  await putRecord(page, 'projects', {
    id: 'words', title: project, createdAt: NOW, updatedAt: NOW, documentIds: DOCUMENT_WORDS.map((_, at) => `words-${at}`),
    sharedMaterials: [], metadata: { projectTypeId: 'project.campaign' },
  })
  await reloadInLibrary(page)
  return { project, documents }
}
