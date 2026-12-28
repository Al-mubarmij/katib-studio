/**
 * The project the checks of the dubbing script read (VD-14, ADR 0257): written in English and dubbed
 * into Arabic, and the reverse. Not a `.spec` file.
 *
 * The first section has five paragraphs in both languages: one said by each of two people, the second
 * with words of both languages in one line; a quote with an attested translation, said by nobody; a
 * quote with a draft alone; and one not translated yet. The second section was read aloud, two people
 * speak in it, and its translation has another number of paragraphs. There is a breath mark in the
 * first line and a delivery on its shot row. A second language, French, has one line.
 */
import { expect, type Page } from '@playwright/test'
import { wordsMark, type StudioDocument } from '@katib/core'
import { putRecord } from './libraryLoadHelpers'
import { openLibrary, reloadInLibrary } from './library'

export type DubbingLanguage = 'en' | 'ar'

export const DUBBED = {
  en: {
    project: 'The night of the flood',
    sections: ['The flood', 'After the water'],
    paragraphs: ['Nobody told the town.', 'In 1946 ود مدني lost 3,200 homes.', 'He wrote: “The river rose by a third.” Then he left.', 'We heard nothing until morning', 'The gauge still stands.'],
    after: ['They came back in May.', 'Nobody asked them why.'],
    people: ['Mona Aziz', 'سالم الحداد'],
    into: { language: 'Arabic', code: 'ar' },
    lines: ['لم يخبر أحد أهل البلدة.', 'في 1946 خسرت Wad Madani نحو 3,200 بيت.', 'كتب: “The river rose by a third.” ثم رحل.', 'لم نسمع شيئا قبل الصباح', ''],
    afterLine: 'عادوا في مايو، ولم يسألهم أحد عن السبب.',
    attested: { quote: 'The river rose by a third', words: 'ارتفع النهر مقدار الثلث', line: 'كتب: “ارتفع النهر مقدار الثلث.” ثم رحل.' },
    draft: { quote: 'We heard nothing until morning', words: 'لم نسمع شيئا قبل الصباح' },
    /** What the project's language makes of the words the table and the files have. */
    says: {
      heads: ['#', 'Start (estimate)', 'End (estimate)', 'Speaker', 'Original', 'Arabic', 'Notes'],
      section: 'Section',
      estimate: 'Every time is an estimate, counted from the words at',
      english: null,
      read: 'keeps the length of that read',
      untimed: 'no event has a timecode',
      none: 'No attested translation of the quote',
      several: 'More than one speaker',
      name: 'Dubbing script',
      folder: 'dubbing-script',
      digit: '1',
    },
  },
  ar: {
    project: 'ليلة الفيضان',
    sections: ['الفيضان', 'بعد الماء'],
    paragraphs: ['لم يخبر أحد أهل البلدة.', 'في 1946 خسرت Wad Madani نحو 3,200 بيت.', 'كتب: «ارتفع النهر مقدار الثلث.» ثم رحل.', 'لم نسمع شيئا قبل الصباح', 'المقياس ما زال هناك.'],
    after: ['عادوا في مايو.', 'لم يسألهم أحد عن السبب.'],
    people: ['منى عزيز', 'Thomas Reed'],
    into: { language: 'English', code: 'en' },
    lines: ['Nobody told the town.', 'In 1946 ود مدني lost 3,200 homes.', 'He wrote: «ارتفع النهر مقدار الثلث.» Then he left.', 'We heard nothing until morning', ''],
    afterLine: 'They came back in May, and nobody asked them why.',
    attested: { quote: 'ارتفع النهر مقدار الثلث', words: 'The river rose by a third', line: 'He wrote: «The river rose by a third.» Then he left.' },
    draft: { quote: 'لم نسمع شيئا قبل الصباح', words: 'We heard nothing until morning' },
    says: {
      heads: ['#', 'البداية (تقدير)', 'النهاية (تقدير)', 'المتحدث', 'النص الأصلي', 'English', 'ملاحظات'],
      section: 'القسم',
      estimate: 'كل وقت هنا تقدير',
      english: 'هذه سرعة قراءة الإنجليزية',
      read: 'يأخذ طول تلك القراءة',
      untimed: 'فلا رمز زمنيًا لأي حدث فيه',
      none: 'لا ترجمة معتمدة للاقتباس',
      several: 'أكثر من متحدث',
      name: 'نص الدبلجة',
      folder: 'نص-الدبلجة',
      digit: '١',
    },
  },
} as const

/** Half a minute, longer than the words come to. */
export const READ_SECONDS = 30

const NOW = '2026-12-20T09:00:00.000Z'

/** The document's own parts. */
export function dubbedParts(language: DubbingLanguage, { translated = true } = {}): Pick<StudioDocument, 'sections' | 'materials' | 'passageLinks' | 'translations' | 'breathMarks' | 'deliverables'> {
  const words = DUBBED[language]
  const body = words.paragraphs.join('\n\n')
  const after = words.after.join('\n\n')
  const place = (text: string, quote: string) => {
    const [start, end] = [text.indexOf(quote), text.indexOf(quote) + quote.length]
    return { quote, start, end, prefix: text.slice(Math.max(0, start - 32), start), suffix: text.slice(end, end + 32), state: 'attached' as const }
  }
  const source = `${words.attested.quote}. ${words.draft.quote}.`
  const link = (id: string, quote: string, more: object) => ({
    id, exact: true, createdAt: NOW, ...more,
    material: { id: `${id}-m`, materialId: 'letter', ...place(source, quote) },
    manuscript: { id: `${id}-s`, sectionId: 's1', ...place(body, quote) },
  })
  const row = (sectionId: string, text: string, quote: string, speaker: string, delivery?: string) => ({
    id: `shot-${sectionId}-${text.indexOf(quote)}`, anchor: { id: `anchor-${sectionId}-${text.indexOf(quote)}`, sectionId, ...place(text, quote) },
    visual: '', footageType: '', source: '', notes: '', createdAt: NOW, speaker, ...(delivery ? { delivery } : {}),
  })
  const [first, second] = words.people
  const { code } = words.into
  return {
    sections: [
      { id: 's1', title: words.sections[0], body },
      { id: 's2', title: words.sections[1], body: after, read: { seconds: READ_SECONDS, words: 8, on: '2026-12-20', mark: wordsMark(after) } },
    ],
    materials: [{ id: 'letter', title: 'letter', sources: [], body: source }],
    passageLinks: [
      link('attested', words.attested.quote, { [`translation:${code}`]: words.attested.words, [`attested:${code}`]: { words: words.attested.words, of: words.attested.quote, by: 'Sara Adel', on: NOW } }),
      link('draft', words.draft.quote, { [`translation:${code}`]: words.draft.words }),
    ],
    breathMarks: [{ id: 'breath', sectionId: 's1', position: words.paragraphs[0].indexOf(' ') }],
    ...(translated
      ? {
          translations: [
            { id: 'first', ...words.into, sections: { s1: words.lines.join('\n\n'), s2: words.afterLine } },
            { id: 'second', language: 'French', code: 'fr', sections: { s1: ['Personne n’a prévenu la ville.', 'x', 'x', 'x', 'x'].join('\n\n') } },
          ],
        }
      : {}),
    deliverables: {
      shots: [
        row('s1', body, words.paragraphs[0], first, 'to-camera'),
        row('s1', body, words.paragraphs[1], second),
        row('s1', body, words.paragraphs[3], first),
        row('s2', after, words.after[0], first),
        row('s2', after, words.after[1], second),
      ],
    } as unknown as StudioDocument['deliverables'],
  } as unknown as Pick<StudioDocument, 'sections' | 'materials' | 'passageLinks' | 'translations' | 'breathMarks' | 'deliverables'>
}

export async function writeDubbedProject(page: Page, language: DubbingLanguage, options: { translated?: boolean; declared?: boolean } = {}): Promise<void> {
  const { project } = DUBBED[language]
  await openLibrary(page)
  await expect(page.locator('body')).not.toBeEmpty()
  await putRecord(page, 'documents', {
    id: 'dubbing-doc', projectId: 'dubbing-project', title: project, formatId: 'format.long-video', status: 'draft', notes: '', createdAt: NOW, updatedAt: NOW, ...dubbedParts(language, options),
  })
  await putRecord(page, 'projects', {
    id: 'dubbing-project', title: project, createdAt: NOW, updatedAt: NOW, documentIds: ['dubbing-doc'], sharedMaterials: [],
    metadata: { projectTypeId: 'project.long-video', ...(language === 'ar' && options.declared !== false ? { language: ['ar'] } : {}) },
  })
  await reloadInLibrary(page)
}

/** The first section alone, for a shared project's stand-in, whose page has one. */
export function sharedDubbedParts(language: DubbingLanguage) {
  const parts = dubbedParts(language)
  const shots = (parts.deliverables as unknown as { shots: { anchor: { sectionId: string } }[] }).shots.filter(({ anchor }) => anchor.sectionId === 's1')
  return { ...parts, sections: parts.sections.slice(0, 1), deliverables: { shots } as unknown as StudioDocument['deliverables'] }
}

/** The rows of a CSV, its byte-order mark gone. */
export function csvRows(text: string): string[][] {
  const rows: string[][] = [[]]
  for (const [, quoted, end] of text.replace(/^\uFEFF/, '').matchAll(/"((?:[^"]|"")*)"(,|\r\n|$)/g)) {
    rows.at(-1)!.push(quoted!.replaceAll('""', '"'))
    if (end === '\r\n') rows.push([])
  }
  return rows.filter((row) => row.length > 0)
}

/** What each event says into the first language: who, and the words. The third has no speaker, the
 *  fourth's quote is a draft alone, the fifth is not translated, and the last is a whole section. */
export function saidIn(language: DubbingLanguage): { speaker: string; original: string; words: string }[] {
  const { people, paragraphs, after, lines, afterLine, attested } = DUBBED[language]
  return [
    { speaker: people[0], original: paragraphs[0], words: lines[0] },
    { speaker: people[1], original: paragraphs[1], words: lines[1] },
    { speaker: '', original: paragraphs[2], words: attested.line },
    { speaker: people[0], original: paragraphs[3], words: '' },
    { speaker: '', original: paragraphs[4], words: '' },
    { speaker: '', original: after.join('\n\n'), words: afterLine },
  ]
}
