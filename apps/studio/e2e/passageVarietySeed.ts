/**
 * The project the checks of which Arabic a passage is in read (VD-18, ADR 0257). Not a `.spec` file.
 *
 * One section of three paragraphs, in an English project and an Arabic one. The first is Egyptian and
 * the second standard, and both have the word قهوه, which the standard writes قهوة. The third, in the
 * project's own language, holds what every Arabic and English is asked.
 */
import { expect, type Page } from '@playwright/test'
import { putRecord } from './libraryLoadHelpers'
import { openLibrary, reloadInLibrary } from './library'

export type VarietyLanguage = 'en' | 'ar'
export const LANGUAGES = ['en', 'ar'] as const

export const EGYPTIAN = 'شربنا قهوه جنب النيل ومحدش قال لنا حاجة.'
export const STANDARD = 'شربوا قهوه في الجنوب ثم عادوا.'
/** The word itself, as both have it. */
export const WRITTEN = 'قهوه'
/** The standard's spelling of the word both have, which only its own finding says. */
export const WORD = 'قهوة'

export const PASSAGES = {
  en: { project: 'Two villages', section: 'The road south', own: 'In order to see it, we basically went very early.', line: 'We went to a village.' },
  ar: { project: 'قريتان على النهر', section: 'الطريق إلى الجنوب', own: 'وقفنا على الجســر, ثم سألنا: متى يصل القارب?', line: 'وصلنا مع الفجر.' },
} as const

export const paragraphs = (language: VarietyLanguage) => [EGYPTIAN, STANDARD, PASSAGES[language].own]
export const bodyOf = (language: VarietyLanguage) => paragraphs(language).join('\n\n')

const NOW = '2026-12-24T09:00:00.000Z'

export async function writePassages(page: Page, language: VarietyLanguage, more: object = {}): Promise<void> {
  const { project, section } = PASSAGES[language]
  await openLibrary(page)
  await expect(page.locator('body')).not.toBeEmpty()
  await putRecord(page, 'documents', {
    id: 'variety-doc', projectId: 'variety-project', title: project, formatId: 'format.long-video', status: 'draft', notes: '', materials: [], createdAt: NOW, updatedAt: NOW,
    sections: [{ id: 's1', title: section, body: bodyOf(language) }], ...more,
  })
  await putRecord(page, 'projects', {
    id: 'variety-project', title: project, createdAt: NOW, updatedAt: NOW, documentIds: ['variety-doc'], sharedMaterials: [],
    metadata: { projectTypeId: 'project.long-video', ...(language === 'ar' ? { language: ['ar'] } : {}) },
  })
  await reloadInLibrary(page)
}

/** What each paragraph on the page says of itself: the Arabic it was given, whether it is not to be
 *  checked, and whether the browser may check its spelling. */
export const said = (page: Page) =>
  page.locator('.ProseMirror').first().evaluate((root) =>
    [...root.querySelectorAll<HTMLElement>('p.pc-para')].map((one) => [one.dataset.lang ?? '', one.dataset.unchecked !== undefined, one.getAttribute('spellcheck') !== 'false'] as const),
  )
export const NOTHING = ['', false, true] as const
export const IN_EGYPTIAN = ['arz', false, false] as const
export const UNCHECKED = ['', true, false] as const
