/**
 * A campaign with a written Message and four empty emails, in English and in Arabic, for the
 * checks of the pages left open (ADR 0258 points 6 and 7): `openPages.spec.ts` at the desk and
 * `phone-open-pages.spec.ts`. Not a `.spec` file.
 */
import { expect, type Page } from '@playwright/test'
import { putRecord } from './libraryLoadHelpers'
import { openLibrary, reloadInLibrary } from './library'

const NOW = '2026-10-01T09:00:00.000Z'
export const LANGUAGES = ['en', 'ar'] as const
export type CampaignLanguage = (typeof LANGUAGES)[number]
export const CAMPAIGN = {
  en: { project: 'Port Sudan coffee', message: 'Message', proposition: 'Coffee roasted in Port Sudan, at your door in two days.', pillar: 'Roasted the day it ships.', emails: ['Launch', 'Second week', 'Last call', 'Thank you'], typed: 'Boxes leave on Sunday.' },
  ar: { project: 'قهوة بورتسودان', message: 'الرسالة', proposition: 'قهوة محمصة في بورتسودان تصلك خلال يومين.', pillar: 'نحمّصها يوم الشحن.', emails: ['الإطلاق', 'الأسبوع الثاني', 'آخر فرصة', 'شكر'], typed: 'الشحن يوم الأحد.' },
} as const

const part = (id: string, title: string, body: string, role: string) => ({ id, title, body, role })

export async function writeCampaign(page: Page, language: CampaignLanguage, instead: { proposition?: string } = {}): Promise<void> {
  const words = { ...CAMPAIGN[language], ...instead }
  await openLibrary(page)
  await expect(page.locator('body')).not.toBeEmpty()
  const document = (id: string, title: string, formatId: string, sections: unknown[]) =>
    putRecord(page, 'documents', { id, projectId: 'open-pages', title, formatId, status: 'draft', notes: '', createdAt: NOW, updatedAt: NOW, sections })
  await document('message', words.message, 'format.message', [part('m1', language === 'ar' ? 'عرض البيع' : 'Proposition', words.proposition, 'proposition'), part('m2', language === 'ar' ? 'ركيزة' : 'Pillar', words.pillar, 'pillar')])
  for (const [i, title] of words.emails.entries()) await document(`email-${i}`, title, 'format.newsletter', [part(`e${i}`, language === 'ar' ? 'المقدمة' : 'Opening', '', 'hook')])
  await putRecord(page, 'projects', {
    id: 'open-pages', title: words.project, createdAt: NOW, updatedAt: NOW, documentIds: ['message', ...words.emails.map((_, i) => `email-${i}`)], sharedMaterials: [],
    metadata: { projectTypeId: 'project.campaign', nameChosen: true, ...(language === 'ar' ? { language: 'ar' } : {}) },
  })
  await reloadInLibrary(page)
}

/** The words the store holds for each document, by its title. */
export const stored = (page: Page): Promise<Record<string, string>> =>
  page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open('katib-studio')
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error ?? new Error('IndexedDB request failed'))
    })
    const all = await new Promise<{ title: string; sections: { body: string }[] }[]>((resolve, reject) => {
      const request = db.transaction('documents', 'readonly').objectStore('documents').getAll()
      request.onsuccess = () => resolve(request.result as never)
      request.onerror = () => reject(request.error ?? new Error('IndexedDB request failed'))
    })
    db.close()
    return Object.fromEntries(all.map(({ title, sections }) => [title, sections.map(({ body }) => body).join('\n')]))
  })
