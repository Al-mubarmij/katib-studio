/**
 * What the checks of the hook in Packaging read (VD-12, ADR 0257), in English and in Arabic. Not a
 * `.spec` file. The hook is the second section, so a check that passes found it by its role. It has
 * two more takes. At 150 words a minute the three run 9, 29 and 44 seconds; at 120, 11, 36 and 55.
 */
import { expect, type Page } from '@playwright/test'
import { putRecord } from './libraryLoadHelpers'
import { openLibrary, reloadInLibrary } from './library'

export type HookLanguage = 'en' | 'ar'

/** The first `count` words of a sentence said over and over. */
const said = (sentence: string, count: number): string => {
  const words = sentence.split(' ')
  return Array.from({ length: count }, (_, index) => words[index % words.length]).join(' ')
}

export const HOOK = {
  en: {
    project: 'The river gauge',
    first: { title: 'Titles', body: 'A map of the river, and the name of the film.' },
    section: 'The opening',
    takes: [
      said('Nobody in the town was told that the river had already risen by a third.', 20),
      said('One man wrote the height of the river down every night for eleven years, and nobody read it.', 65),
      said('The gauge under the bridge was wrong, and the town only learned it on the night of the flood.', 100),
    ],
    named: 'Start with the flood',
    titles: ['The river nobody measured', 'Eleven years of wrong numbers', 'The night the gauge failed', 'Who was reading the river?'],
    thumbs: ['Eleven years wrong', 'Nobody told us', 'Read the river', 'One third higher'],
    testHeading: 'A/B test',
    chosen: 'CHOSEN: ',
  },
  ar: {
    project: 'مقياس النهر',
    first: { title: 'العنوان', body: 'خريطة للنهر، ثم اسم الفيلم.' },
    section: 'الافتتاحية',
    takes: [
      said('لم يخبر أحد أهل البلدة أن النهر ارتفع في تلك الليلة مقدار الثلث.', 20),
      said('كتب رجل واحد ارتفاع النهر كل ليلة إحدى عشرة سنة، ولم يقرأ أحد ما كتب.', 65),
      said('كان المقياس تحت الجسر خاطئًا، ولم تعرف البلدة ذلك إلا ليلة الفيضان.', 100),
    ],
    named: 'نبدأ بالفيضان',
    titles: ['النهر الذي لم يقسه أحد', 'إحدى عشرة سنة من الأرقام الخاطئة', 'ليلة تعطل المقياس', 'من كان يقرأ النهر؟'],
    thumbs: ['أرقام خاطئة', 'لم يخبرنا أحد', 'اقرأ النهر', 'أعلى بالثلث'],
    testHeading: 'اختبار A/B',
    chosen: 'المختار: ',
  },
} as const

const NOW = '2026-12-20T09:00:00.000Z'

export interface HookOptions {
  /** `false`: the hook has the one take. */
  takes?: boolean
  formatId?: string
  /** More on the hook section: a kept read. */
  hook?: object
  /** What the document's packaging has beside its titles and thumbnail texts. */
  packaging?: object
}

/** The document's packaging: four titles and four thumbnail texts, the first of each chosen. */
export function hookPackaging(language: HookLanguage): object {
  const words = HOOK[language]
  return {
    titles: words.titles.map((text, index) => ({ id: `t${index + 1}`, text })),
    primaryTitleId: 't1',
    thumbnailTexts: words.thumbs.map((text, index) => ({ id: `w${index + 1}`, text })),
    primaryThumbnailTextId: 'w1',
    description: '',
    tags: '',
    pinnedComment: '',
  }
}

/** The document's sections, and the takes filed on the second. */
export function hookParts(language: HookLanguage, { takes = true, hook = {} }: HookOptions = {}) {
  const words = HOOK[language]
  const [live, ...others] = words.takes
  return {
    sections: [
      { id: 'one', title: words.first.title, body: words.first.body },
      { id: 'hook', title: words.section, body: live, role: 'hook', ...hook },
    ],
    takes: {
      anchors: takes ? [{ id: 'anchor', sectionId: 'hook', text: `${words.section} ${live}`, currentId: null }] : [],
      takes: takes
        ? others.map((text, index) => ({ id: `take-${index + 1}`, anchorId: 'anchor', text, preview: text.slice(0, 90), name: index === 1 ? words.named : '', note: '', createdAt: NOW, state: 'kept' }))
        : [],
    },
  }
}

export async function writeHookProject(page: Page, language: HookLanguage, options: HookOptions = {}): Promise<void> {
  const words = HOOK[language]
  await openLibrary(page)
  await expect(page.locator('body')).not.toBeEmpty()
  const { sections, takes } = hookParts(language, options)
  await putRecord(page, 'documents', {
    id: 'hook-doc', projectId: 'hook-project', title: words.project, formatId: options.formatId ?? 'format.long-video', status: 'draft', notes: '', createdAt: NOW, updatedAt: NOW,
    sections, packaging: { ...hookPackaging(language), ...options.packaging },
  })
  await putRecord(page, 'projects', {
    id: 'hook-project', title: words.project, createdAt: NOW, updatedAt: NOW, documentIds: ['hook-doc'], sharedMaterials: [],
    metadata: { projectTypeId: 'project.long-video', ...(language === 'ar' ? { language: 'ar' } : {}) },
  })
  await page.evaluate((filed) => localStorage.setItem('katib.takes.v1', JSON.stringify({ 'hook-doc': filed })), takes)
  await reloadInLibrary(page)
}

/** The writer's own speaking pace, as Preferences keeps it, for the next load of the page. */
export async function setPace(page: Page, speakingWpm: number): Promise<void> {
  await page.evaluate((wpm) => {
    const kept = JSON.parse(localStorage.getItem('katib.preferences') ?? '{}') as object
    localStorage.setItem('katib.preferences', JSON.stringify({ ...kept, speakingWpm: wpm }))
  }, speakingWpm)
}

/** What each take's line says, at the two paces the checks read. */
export const TIMES = {
  150: ['About 9 seconds', 'About 29 seconds. YouTube measures the first 30.', 'About 44 seconds, 14 more than the 30 YouTube measures.'],
  120: ['About 11 seconds', 'About 36 seconds, 6 more than the 30 YouTube measures.', 'About 55 seconds, 25 more than the 30 YouTube measures.'],
} as const

/** Why a fourth of each kind is off. */
export const REFUSED = { title: 'YouTube tests up to 3 titles.', thumbnailText: 'YouTube tests up to 3 thumbnails.' } as const
