/**
 * The project the checks of exact quotes read (VD-5, ADR 0257), in English and in Arabic. Not a
 * `.spec` file.
 *
 * The first document quotes `quote` from its material word for word, in the middle of a paragraph
 * that writes some of the same words itself: a name in the form the quote does not use, a stretched
 * letter (Arabic), a diacritic (Arabic). Its second paragraph has a link made before the mark: the
 * page's words there were never the source's. The second document quotes `later`, with the name in
 * it, for the acts that reach the whole job.
 */
import { expect, type Page } from '@playwright/test'
import type { MaterialPassageLink } from '@katib/core'
import { putRecord } from './libraryLoadHelpers'
import { openLibrary, reloadInLibrary } from './library'

export const QUOTES = {
  en: {
    project: 'The tide tables',
    section: 'Opening',
    material: 'Harbour report',
    source: 'The board met in June. For ten years nimbus kept tide tables that were wrong, and nobody told the office. They went home.',
    quote: 'For ten years nimbus kept tide tables that were wrong',
    before: 'The ship Nimbus had two clocks, and nimbus read both of them. In the report: ',
    after: '. We asked about the tide tables again.',
    /** One letter of the quote, and the word it is in as the page then has it. */
    word: 'wrong',
    typed: 'wrongs',
    /** A trim made on purpose: these words go. */
    trim: 'For ten years ',
    old: { source: 'The board met in June', page: 'The board met in the spring' },
    listed: 'Nimbus',
    form: 'nimbus',
    renamed: 'Cirrus',
    find: 'tide',
    replacement: 'time',
    later: 'Nimbus was always early',
    second: { title: 'Later', before: 'They wrote: ', after: '. Nimbus is old now.' },
  },
  ar: {
    project: 'جداول المد',
    section: 'البداية',
    material: 'تقرير الميناء',
    source: 'اجتمع المجلس في يونيو. عشر سنوات واحمد يكتب الجـداول خاطِئةً ولا يخبر أحدًا، ثم عادوا.',
    quote: 'عشر سنوات واحمد يكتب الجـداول خاطِئةً',
    before: 'كان عند أحمد ساعتان في المينـاء، وكان احمد يقرأهما مُبكّرًا. وفي التقرير: ',
    after: '. سألناه عن الجداول مرة ثانية.',
    word: 'خاطِئةً',
    typed: 'خاطِئةًن',
    trim: 'عشر سنوات ',
    old: { source: 'اجتمع المجلس في يونيو', page: 'اجتمع المجلس في الربيع' },
    listed: 'أحمد',
    form: 'احمد',
    renamed: 'محمود',
    find: 'الجداول',
    replacement: 'القوائم',
    later: 'كان أحمد يصل مبكرًا',
    second: { title: 'بعد ذلك', before: 'كتبوا: ', after: '. وأحمد شيخ الآن.' },
  },
} as const

export type QuotesLanguage = keyof typeof QUOTES

export const firstParagraph = (language: QuotesLanguage): string => QUOTES[language].before + QUOTES[language].quote + QUOTES[language].after

const NOW = '2026-12-20T09:00:00.000Z'

function link(id: string, materialId: string, source: string, taken: string, sectionId: string, body: string, words: string, exact: boolean): MaterialPassageLink {
  const end = <Owner extends object>(text: string, part: string, owner: Owner) => {
    const start = text.indexOf(part)
    if (start < 0) throw new Error(`not in the seed: ${part}`)
    return { id: `${id}-${'materialId' in owner ? 'm' : 's'}`, start, end: start + part.length, quote: part, prefix: text.slice(Math.max(0, start - 32), start), suffix: text.slice(start + part.length, start + part.length + 32), state: 'attached' as const, ...owner }
  }
  return { id, material: end(source, taken, { materialId }), manuscript: end(body, words, { sectionId }), createdAt: NOW, ...(exact ? { exact: true } : {}) }
}

export interface QuotesOptions {
  /** `false` is the project as a studio from before the mark kept it. */
  exact?: boolean
  /** This body alone, the whole of it the quote. */
  body?: string
  /** These words quoted in place of the language's own, with a word before them and one after. */
  quote?: string
}

/** The first document's own parts: its writing, its material and its two links. */
export function quotedDocument(language: QuotesLanguage, sectionId: string, { exact = true, body, quote }: QuotesOptions = {}) {
  const words = QUOTES[language]
  if (quote !== undefined || body !== undefined) {
    const taken = quote ?? words.quote
    const text = body ?? `${words.section} ${taken} ${words.second.title}`
    const source = quote ?? words.source
    return {
      sections: [{ id: sectionId, title: words.section, body: text }],
      materials: [{ id: 'report', title: words.material, sources: [], body: source }],
      passageLinks: [link('quote', 'report', source, taken, sectionId, text, body ?? taken, exact)],
    }
  }
  const text = `${firstParagraph(language)}\n\n${words.old.page}.`
  return {
    sections: [{ id: sectionId, title: words.section, body: text }],
    materials: [{ id: 'report', title: words.material, sources: [], body: words.source }],
    passageLinks: [
      link('quote', 'report', words.source, words.quote, sectionId, text, words.quote, exact),
      link('old', 'report', words.source, words.old.source, sectionId, text, words.old.page, false),
    ],
  }
}

export async function writeQuotesProject(page: Page, language: QuotesLanguage, options?: QuotesOptions): Promise<void> {
  const words = QUOTES[language]
  await openLibrary(page)
  await expect(page.locator('body')).not.toBeEmpty()
  const document = (id: string, title: string, parts: object) => ({
    id, projectId: 'names-project', title, formatId: 'format.long-video', status: 'draft', notes: '', createdAt: NOW, updatedAt: NOW, ...parts,
  })
  await putRecord(page, 'documents', document('names-one', words.project, quotedDocument(language, 'one-s1', options)))
  const later = words.second.before + words.later + words.second.after
  await putRecord(
    page,
    'documents',
    document('names-two', words.second.title, {
      sections: [{ id: 'two-s1', title: words.second.title, body: later }],
      materials: [{ id: 'letter', title: words.material, sources: [], body: words.later }],
      passageLinks: [link('later', 'letter', words.later, words.later, 'two-s1', later, words.later, options?.exact !== false)],
    }),
  )
  await putRecord(page, 'projects', {
    id: 'names-project', title: words.project, createdAt: NOW, updatedAt: NOW, documentIds: ['names-one', 'names-two'], sharedMaterials: [],
    metadata: { projectTypeId: 'project.long-video', language: [language], lexicon: [{ id: 'the-word', word: words.listed }] },
  })
  await reloadInLibrary(page)
}

/** The first paragraph on the page, as the writer reads it. */
export const paragraphText = (page: Page): Promise<string> =>
  page.locator('.ProseMirror .pc-para').first().evaluate((paragraph) => {
    // Another person's caret stands in the line with their name on it, and is none of its words.
    const line = paragraph.cloneNode(true) as HTMLElement
    for (const caret of line.querySelectorAll('.people-caret')) caret.remove()
    return line.textContent ?? ''
  })

/** The sentence a changed quote has in Findings. */
export const CHANGED = 'This quote no longer matches its source.'
export const RESTORE = 'Restore the source’s words'
export const EDITED = 'Mark as edited'
