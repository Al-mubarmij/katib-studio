/**
 * A coffee roaster's campaign with the small things it sends (ADR 0259 point 11), in English and in Arabic:
 * a message by phone, two emails that open with a name, two versions of one picture ad, and the texts of a
 * checkout. For `smallForms.spec.ts`, its phone and tablet twins, and `smallFormsShared.spec.ts`. The words are
 * those of jobs 18, 21, 24, 25 and 60. Not a `.spec` file.
 */
import { expect, type Page } from '@playwright/test'
import type { Project, StudioDocument } from '@katib/core'
import { putRecord } from './libraryLoadHelpers'
import { openLibrary, reloadInLibrary } from './library'

const NOW = '2027-02-20T09:00:00.000Z'
export const LANGUAGES = ['en', 'ar'] as const
export type Language = (typeof LANGUAGES)[number]

export const SMALL = {
  en: {
    project: 'Rawa in Riyadh',
    text: { title: 'Tuesday, last hour', part: 'Wording', long: 'Rawa: order by 12 noon today and we roast your coffee tomorrow, Wednesday, and bring it to your door in Riyadh on Sunday morning. 89 riyals a month, all in. rawa.example/r', short: 'Rawa: order by 12 noon and we roast your coffee tomorrow. rawa.example/r', stop: ' To stop: reply STOP' },
    counts: { long: '171 of 160 · 2 messages', short: '72 of 160 · 1 message', stopped: '92 of 160 · 1 message' },
    parts: { text: 'Primary text', picture: 'On the picture', headline: 'Headline', cta: 'Call to action', subject: 'Subject', dek: 'Dek', lead: 'Lead', proposition: 'Proposition', message: 'Message' },
    field: '{name}', example: 'Reem', missing: 'there',
    emails: [['We open', 'Hello {name}, we are open in Riyadh', 'Order before Tuesday noon and it is roasted for you on Wednesday.'], ['The last hour', 'Noon is the last hour, {name}', 'After that yours waits for next week.']],
    seen: { known: 'Hello Reem, we are open in Riyadh', unknown: 'Hello there, we are open in Riyadh' },
    list: 'The list, 2,300 people', from: 'Rawa',
    picture: ['We roast it when you ask', 'When was your coffee roasted?'], headline: 'Your coffee, roasted yesterday', about: 'Order before Tuesday noon. Yours comes on Sunday.', cta: 'Subscribe',
    string: 'Skip this week', other: 'تخطَّ شحنة هذا الأسبوع فقط', otherLanguage: { id: 'tr', language: 'Arabic', code: 'ar' }, room: '4 characters left of 18.', over: '6 characters too many of 18.',
  },
  ar: {
    project: 'روا في الرياض',
    text: { title: 'الثلاثاء، آخر ساعة', part: 'النص', long: 'روا: اطلب قبل 12 ظهرًا ونحمّص قهوتك غدًا الأربعاء وتصلك الأحد في الرياض rawa.example/r', short: 'روا: اطلب قبل 12 ظهرًا ونحمّص قهوتك غدًا rawa.example/r', stop: ' للإيقاف أرسل 0' },
    counts: { long: '86 of 70 · 2 messages', short: '55 of 70 · 1 message', stopped: '70 of 70 · 1 message' },
    parts: { text: 'النص الأساسي', picture: 'النص على الصورة', headline: 'العنوان', cta: 'الدعوة إلى اتخاذ إجراء', subject: 'سطر الموضوع', dek: 'نص المعاينة', lead: 'الافتتاحية', proposition: 'الرسالة الرئيسية', message: 'الرسالة' },
    field: '{الاسم}', example: 'ريم', missing: 'بك',
    emails: [['فتحنا', 'أهلًا {الاسم}، فتحنا في الرياض', 'اطلب قبل ظهر الثلاثاء، ونحمّصها لك الأربعاء.'], ['آخر ساعة', 'الظهر آخر ساعة يا {الاسم}', 'بعده ننتظرك الأسبوع القادم.']],
    seen: { known: 'أهلًا ريم، فتحنا في الرياض', unknown: 'أهلًا بك، فتحنا في الرياض' },
    list: 'القائمة، 2,300 شخص', from: 'روا',
    picture: ['ما نحمّصها إلا إذا طلبتها', 'متى حُمّصت قهوتك؟'], headline: 'قهوتك حُمّصت أمس', about: 'اطلب قبل ظهر الثلاثاء. تصلك الأحد.', cta: 'اشترك',
    string: 'تخطَّ هذا الأسبوع', other: 'Skip this week and only this one', otherLanguage: { id: 'tr', language: 'English', code: 'en' }, room: '3 characters left of 18.', over: '14 characters too many of 18.',
  },
} as const

export function smallRecords(language: Language, metadata: Record<string, unknown> = {}): { project: Project; documents: StudioDocument[] } {
  const w = SMALL[language]
  const document = (id: string, title: string, formatId: string, sections: unknown[], rest: object = {}) =>
    ({ id, projectId: 'rawa', title, formatId, status: 'draft', notes: '', createdAt: NOW, updatedAt: NOW, sections, ...rest }) as unknown as StudioDocument
  const ad = (at: 0 | 1) =>
    document(`ad-${at}`, `B-${at + 1}`, 'format.meta-ad', [
      { id: `ad-${at}-t`, role: 'primary-text', title: w.parts.text, body: w.about },
      { id: `ad-${at}-p`, role: 'on-picture', title: w.parts.picture, body: w.picture[at] },
      { id: `ad-${at}-h`, role: 'headline', title: w.parts.headline, body: w.headline },
      { id: `ad-${at}-c`, role: 'call-to-action', title: w.parts.cta, body: w.cta },
    ])
  const documents = [
    document('message', w.parts.message, 'format.message', [{ id: 'm0', role: 'proposition', title: w.parts.proposition, body: w.about }]),
    ...w.emails.map(([title, subject, dek], at) => document(`email-${at}`, title, 'format.newsletter', [
      { id: `e${at}-s`, role: 'subject', title: w.parts.subject, body: subject },
      { id: `e${at}-d`, role: 'dek', title: w.parts.dek, body: dek },
      { id: `e${at}-b`, role: 'lead', title: w.parts.lead, body: w.about },
    ])),
    document('text', w.text.title, 'format.phone-message', [{ id: 'w0', role: 'wording', title: w.text.part, body: '' }]),
    ad(0),
    ad(1),
    document('strings', 'Checkout', 'format.microcopy', [
      { id: 's0', role: 'button', title: 'skip_week', body: w.string },
      { id: 's1', role: 'button', title: 'resume', body: 'Start again {date}' },
    ], { translations: [{ ...w.otherLanguage, sections: { s0: w.other } }] }),
  ]
  const project = {
    id: 'rawa', title: w.project, createdAt: NOW, updatedAt: NOW, documentIds: documents.map(({ id }) => id), sharedMaterials: [],
    metadata: { projectTypeId: 'project.campaign', nameChosen: true, ...(language === 'ar' ? { language: ['ar'] } : {}), ...metadata },
  } as unknown as Project
  return { project, documents }
}

export async function writeSmall(page: Page, language: Language, metadata: Record<string, unknown> = {}): Promise<void> {
  await openLibrary(page)
  await expect(page.locator('body')).not.toBeEmpty()
  const { project, documents } = smallRecords(language, metadata)
  for (const one of documents) await putRecord(page, 'documents', { ...one })
  await putRecord(page, 'projects', { ...project })
  await reloadInLibrary(page)
}

const row = (page: Page, title: string) => page.getByRole('treeitem').filter({ has: page.locator('.pt-label').getByText(title, { exact: true }) }).first()
/** One of its pages, at a desk. A pane may have the Navigator's room, and its own button brings it back. */
export async function openPage(page: Page, title: string): Promise<void> {
  await expect(async () => {
    if (!(await row(page, title).isVisible())) await page.getByRole('button', { name: 'Navigator', exact: true }).click({ timeout: 2000 })
    await row(page, title).click({ timeout: 2000 })
  }).toPass({ timeout: 20_000 })
}
/** The open page's translations, under its Deliverables. */
export async function openTranslations(page: Page): Promise<void> {
  if (!(await row(page, 'Translations').isVisible())) await row(page, 'Deliverables').locator('.pt-twisty-hit').click()
  await row(page, 'Translations').click()
}
