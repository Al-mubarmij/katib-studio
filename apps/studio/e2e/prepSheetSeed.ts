/**
 * The library the checks of the prep sheet read (VD-20, ADR 0257). Not a `.spec` file.
 *
 * One project with everything the sheet has: a brief of three lines, two documents with a material
 * marked in the first and another in the second, two names, and a keyword on a section. Two other
 * projects say its first name: the older one once in its title and once in its writing, and in
 * Arabic with a letter joined to it; the newer one seven times. A third says neither.
 */
import { expect, type Page } from '@playwright/test'
import { putRecord } from './libraryLoadHelpers'
import { openLibrary, reloadInLibrary } from './library'

export type PrepLanguage = 'en' | 'ar'
export const LANGUAGES = ['en', 'ar'] as const

const NOW = '2026-12-24T09:00:00.000Z'

export const PREP = {
  en: {
    project: 'The old port', script: 'Port script', cut: 'Port short', section: 'The quay', opening: 'Nobody remembers the port.',
    brief: { 'key-message': 'The river made the city.', audience: 'People who left', angle: 'From the water' },
    labels: ['The one idea', 'Who it’s for', 'The angle'],
    parts: ['Brief', 'Materials', 'Names and terms', 'Keywords', 'In your other projects'],
    material: 'Harbour records', source: 'National archive, box 4', address: 'https://example.com/harbour',
    kind: 'Report',
    body: 'The first quay opened in 1909. The clerk was paid monthly. It silted up twice in ten years.',
    marked: ['The first quay opened in 1909.', 'It silted up twice in ten years.'], unmarked: 'The clerk was paid monthly.',
    other: 'Interview with the last pilot', otherSource: 'Recorded in Atbara',
    keywords: ['silt', 'trade'],
    name: 'Khartoum', alias: 'Al-Khurtum', note: 'The capital.', second: 'Atbara',
    old: { project: 'Last year’s film', document: 'Night train', title: 'Leaving Khartoum', body: 'They left Khartoum before dawn. Khartoumites know the hour.', words: 'Khartoum', before: 'They left ' },
    recent: { project: 'Spring series', document: 'Seven rivers', title: 'Notes', line: (n: number) => `Take ${n} was shot in Khartoum.` },
    quiet: 'A film about bread',
  },
  ar: {
    project: 'الميناء القديم', script: 'نص الميناء', cut: 'مقطع الميناء', section: 'الرصيف', opening: 'لا أحد يتذكر الميناء.',
    brief: { 'key-message': 'النهر هو من صنع المدينة.', audience: 'من رحلوا عنها', angle: 'من جهة الماء' },
    labels: ['الرسالة الرئيسية', 'الجمهور المستهدف', 'الزاوية'],
    parts: ['الموجز', 'المواد', 'الأسماء والمصطلحات', 'الكلمات المفتاحية', 'في مشاريعك الأخرى'],
    material: 'سجلات الميناء', source: 'دار الوثائق، الصندوق الرابع', address: 'https://example.com/harbour',
    kind: 'تقرير',
    body: 'افتُتح الرصيف الأول سنة 1909. كان الكاتب يقبض راتبه كل شهر. ثم طمره الطمي مرتين في عشر سنوات.',
    marked: ['افتُتح الرصيف الأول سنة 1909.', 'ثم طمره الطمي مرتين في عشر سنوات.'], unmarked: 'كان الكاتب يقبض راتبه كل شهر.',
    other: 'مقابلة مع آخر مرشد', otherSource: 'سُجلت في عطبرة',
    keywords: ['تجارة', 'طمي'],
    name: 'الخرطوم', alias: 'كرتوم', note: 'العاصمة.', second: 'عطبرة',
    old: { project: 'فيلم العام الماضي', document: 'قطار الليل', title: 'وداع الخرطوم', body: 'تركوا أهلهم بالخرطوم قبل الفجر.', words: 'بالخرطوم', before: 'تركوا أهلهم ' },
    recent: { project: 'سلسلة الربيع', document: 'سبعة أنهار', title: 'ملاحظات', line: (n: number) => `صُورت اللقطة ${n} في الخرطوم.` },
    quiet: 'فيلم عن الخبز',
  },
} as const

const markOf = (body: string, quote: string, id: string, keywords: string[]) => {
  const start = body.indexOf(quote)
  const end = start + quote.length
  return { id, keywords, createdAt: NOW, material: { id: `${id}-at`, materialId: 'm1', start, end, quote, prefix: body.slice(Math.max(0, start - 32), start), suffix: body.slice(end, end + 32), state: 'attached' } }
}

/** The script's own records. */
export function prepDocument(language: PrepLanguage) {
  const w = PREP[language]
  return {
    sections: [{ id: 's1', title: w.section, body: w.opening, threads: [w.keywords[1]] }],
    materials: [{ id: 'm1', title: w.material, sources: [{ id: 'src1', text: w.source }], body: w.body, address: w.address, kind: 'report' }],
    markedPassages: [markOf(w.body, w.marked[1], 'p2', [w.keywords[0]]), markOf(w.body, w.marked[0], 'p1', [w.keywords[1]])],
  }
}

export const lexiconOf = (language: PrepLanguage) => {
  const w = PREP[language]
  return [{ id: 'n1', word: w.name, note: w.note, aliases: [w.alias] }, { id: 'n2', word: w.second }]
}

const document = (id: string, projectId: string, title: string, updatedAt: string, more: object) => ({
  id, projectId, title, formatId: 'format.long-video', status: 'draft', notes: '', materials: [], createdAt: NOW, updatedAt, ...more,
})
const project = (id: string, title: string, documentIds: string[], metadata: object = {}) => ({
  id, title, createdAt: NOW, updatedAt: NOW, documentIds, sharedMaterials: [], metadata: { projectTypeId: 'project.long-video', ...metadata },
})

/** The projects that said it before. */
export async function writeOthers(page: Page, language: PrepLanguage): Promise<void> {
  const w = PREP[language]
  await putRecord(page, 'documents', document('old-doc', 'old-project', w.old.document, '2025-11-02T09:00:00.000Z', { sections: [{ id: 'o1', title: w.old.title, body: w.old.body }] }))
  await putRecord(page, 'projects', project('old-project', w.old.project, ['old-doc']))
  await putRecord(page, 'documents', document('recent-doc', 'recent-project', w.recent.document, '2026-05-02T09:00:00.000Z', { sections: [{ id: 'r1', title: w.recent.title, body: [1, 2, 3, 4, 5, 6, 7].map(w.recent.line).join('\n\n') }] }))
  await putRecord(page, 'projects', project('recent-project', w.recent.project, ['recent-doc']))
  await putRecord(page, 'documents', document('quiet-doc', 'quiet-project', w.quiet, NOW, { sections: [{ id: 'q1', title: 'Flour', body: 'Bread.' }] }))
  await putRecord(page, 'projects', project('quiet-project', w.quiet, ['quiet-doc']))
}

export async function writePrep(page: Page, language: PrepLanguage, others = true): Promise<void> {
  const w = PREP[language]
  await openLibrary(page)
  await expect(page.locator('body')).not.toBeEmpty()
  await putRecord(page, 'documents', document('prep-doc', 'prep-project', w.script, NOW, prepDocument(language)))
  await putRecord(page, 'documents', document('prep-cut', 'prep-project', w.cut, NOW, { sections: [{ id: 'c1', title: w.section, body: w.opening }], materials: [{ id: 'm2', title: w.other, sources: [{ id: 'src2', text: w.otherSource }], body: '' }] }))
  await putRecord(page, 'projects', project('prep-project', w.project, ['prep-doc', 'prep-cut'], { brief: { fields: w.brief }, lexicon: lexiconOf(language), ...(language === 'ar' ? { language: ['ar'] } : {}) }))
  if (others) await writeOthers(page, language)
  await reloadInLibrary(page)
}

/** A project whose only content is a line of its brief, in a library with nothing else. */
export async function writeOnlyABrief(page: Page): Promise<void> {
  await openLibrary(page)
  await expect(page.locator('body')).not.toBeEmpty()
  await putRecord(page, 'documents', document('bare-doc', 'bare-project', 'Bare script', NOW, { sections: [{ id: 'b1', title: 'Opening', body: 'Words.' }] }))
  await putRecord(page, 'projects', project('bare-project', 'Bare', ['bare-doc'], { brief: { fields: { angle: 'From the water' } } }))
  await reloadInLibrary(page)
}

/** `count` more documents of some 1,500 words, each in a project of its own, that say the name twice. */
export async function writeALargeLibrary(page: Page, count: number): Promise<void> {
  const filler = 'The river moved on past the mill and the men who worked there said little about it. '.repeat(45)
  await page.evaluate(
    async ([total, text]) => {
      const db = await new Promise<IDBDatabase>((resolve, reject) => {
        const opening = indexedDB.open('katib-studio')
        opening.onsuccess = () => resolve(opening.result)
        opening.onerror = () => reject(opening.error ?? new Error('the store did not open'))
      })
      const writing = db.transaction(['documents', 'projects'], 'readwrite')
      const done = new Promise<void>((resolve, reject) => {
        writing.oncomplete = () => resolve()
        writing.onerror = () => reject(writing.error ?? new Error('not written'))
      })
      for (let n = 0; n < total; n += 1) {
        const at = new Date(Date.UTC(2024, 0, 1) + n * 86_400_000).toISOString()
        writing.objectStore('documents').put({ id: `big-${n}`, projectId: `big-project-${n}`, title: `Big ${n}`, formatId: 'format.long-video', status: 'draft', notes: '', materials: [], createdAt: at, updatedAt: at, sections: [{ id: 'x1', title: 'One', body: `${text} Khartoum first.` }, { id: 'x2', title: 'Two', body: `${text} Khartoum again.` }] })
        writing.objectStore('projects').put({ id: `big-project-${n}`, title: `Big project ${n}`, createdAt: at, updatedAt: at, documentIds: [`big-${n}`], sharedMaterials: [], metadata: { projectTypeId: 'project.long-video' } })
      }
      await done
      db.close()
    },
    [count, filler] as const,
  )
  await reloadInLibrary(page)
}
