/**
 * A show with something in every place a show has one (ADR 0238), in English and in Arabic, for
 * the podcast's checks. The type is not offered until its last unit, so the checks write its
 * records, as a project from another device would arrive. Not a `.spec` file.
 */
import { expect, type Page } from '@playwright/test'
import type { StudioDocument } from '@katib/core'
import { putRecord } from './libraryLoadHelpers'

export type ShowLanguage = 'en' | 'ar'
export const LANGUAGES = ['en', 'ar'] as const
const NOW = '2026-12-20T09:00:00.000Z'

export const SHOW = {
  en: {
    show: 'Bread and Salt',
    promise: 'People who cook for a living, on the work nobody at the table sees.',
    interview: 'The baker who stopped selling bread',
    solo: 'What an oven costs',
    guest: 'Salma Osman',
    ideas: ['The night shift', 'Who owns a recipe'],
    questions: ['How they started', 'Money'],
    parts: ['Intro', 'The first oven', 'The night she closed', 'Break', 'Outro'],
    words: ['Today, a baker who has not sold a loaf in two years.', 'Ask her about the oven.', 'She closed on a Friday.', 'After the break, the letter.', 'Thank you for listening.'],
    template: ['Intro', 'The episode', 'Outro', 'For the guest'],
    topic: 'Topic',
  },
  ar: {
    show: 'خبز وملح',
    promise: 'طباخون يحكون عن العمل الذي لا يراه من يجلس إلى المائدة.',
    interview: 'الخبازة التي توقفت عن البيع',
    solo: 'كم يكلف الفرن',
    guest: 'سلمى عثمان',
    ideas: ['وردية الليل', 'من يملك الوصفة'],
    questions: ['البدايات', 'المال'],
    parts: ['المقدمة', 'الفرن الأول', 'ليلة الإغلاق', 'فاصل', 'الخاتمة'],
    words: ['معنا اليوم خبازة لم تبع رغيفًا منذ سنتين.', 'اسألها عن الفرن.', 'أغلقت المحل يوم جمعة.', 'بعد الفاصل، الرسالة.', 'شكرًا لاستماعكم.'],
    template: ['المقدمة', 'الحلقة', 'الخاتمة', 'للضيف'],
    topic: 'محور',
  },
} as const

const ROLES = ['intro', 'topic', 'topic', 'break', 'outro']

/** The show's documents, as the studio saves them. */
export function showDocuments(language: ShowLanguage): StudioDocument[] {
  const w = SHOW[language]
  const document = (id: string, kind: string, title: string, sections: StudioDocument['sections']): StudioDocument =>
    ({ id, projectId: 'show', title, formatId: `format.podcast-${kind}`, status: 'draft', notes: '', materials: [], createdAt: NOW, updatedAt: NOW, sections }) as unknown as StudioDocument
  return [
    document('ideas', 'ideas', 'Ideas', w.ideas.map((title, at) => ({ id: `idea-${at}`, title, body: '' }))),
    document('questions', 'questions', 'Questions', w.questions.map((title, at) => ({ id: `theme-${at}`, title, body: '' }))),
    document('template', 'template', 'Episode template', w.template.map((title, at) => ({ id: `frame-${at}`, title, body: '', role: ['intro', 'episode', 'outro', 'for-guest'][at] }))),
    document('interview', 'interview', w.interview, w.parts.map((title, at) => ({ id: `part-${at}`, title, body: w.words[at]!, role: ROLES[at] }))),
    document('solo', 'solo', w.solo, [{ id: 'solo-1', title: w.parts[0], body: '', role: 'intro' }]),
    document('guest', 'guest', w.guest, [{ id: 'who', title: '', body: '', role: 'who' }]),
  ]
}

/** The interview with its first topic read for 11 minutes and its second from notes for 8. */
export const withLengths = (documents: StudioDocument[]): StudioDocument[] =>
  documents.map((document) =>
    document.id === 'interview'
      ? { ...document, sections: document.sections.map((section, at) => (at === 1 ? { ...section, spoken: 'read', plannedSeconds: 660, read: { seconds: 640, words: 5, on: '2026-12-20', mark: 1 } } : at === 2 ? { ...section, plannedSeconds: 480 } : section)) }
      : document,
  )

export const showProject = (language: ShowLanguage) => ({
  id: 'show', title: SHOW[language].show, createdAt: NOW, updatedAt: NOW, sharedMaterials: [],
  documentIds: ['ideas', 'questions', 'template', 'interview', 'solo', 'guest'],
  metadata: { projectTypeId: 'project.podcast', language: [language], brief: { fields: { show: SHOW[language].promise } } },
})

/** The show in this browser's own library, on the library's screen. */
export async function writeShow(page: Page, language: ShowLanguage, more?: (documents: StudioDocument[]) => StudioDocument[]): Promise<void> {
  await page.goto('/')
  await expect(page.locator('body')).not.toBeEmpty()
  for (const document of (more ?? ((all) => all))(showDocuments(language))) await putRecord(page, 'documents', { ...document })
  await putRecord(page, 'projects', showProject(language))
  await page.reload()
  await expect(page.getByText(SHOW[language].show, { exact: true }).first()).toBeVisible()
}
