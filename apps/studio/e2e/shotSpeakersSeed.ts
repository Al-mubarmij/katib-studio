/**
 * What the checks of a shot row's speaker read (VD-13, ADR 0257), in English and in Arabic. Not a
 * `.spec` file. Three rows of the shot list, two of them with a speaker, a quote card with another,
 * and two names in Names and terms. Each script has one name in the other language.
 */
import { expect, type Page } from '@playwright/test'
import { putRecord } from './libraryLoadHelpers'
import { openLibrary, reloadInLibrary } from './library'

export type SpeakersLanguage = 'en' | 'ar'

export const SPEAKERS = {
  en: {
    project: 'The river gauge',
    section: 'The flood',
    lines: ['Nobody told the town.', 'I read the gauge every night.', 'النهر ارتفع مقدار الثلث.'],
    rows: ['سالم الحداد', 'Mona Aziz'],
    card: 'Judge Harlan',
    terms: ['Wad Madani', 'Mona Aziz'],
    fresh: 'Lina Osman',
    respelled: 'Mona Abdelaziz',
    column: 'Speaker',
    delivery: 'Delivery',
    typed: 'mon',
  },
  ar: {
    project: 'مقياس النهر',
    section: 'الفيضان',
    lines: ['لم يخبر أحد أهل البلدة.', 'كنت أقرأ المقياس كل ليلة.', 'The river rose by a third.'],
    rows: ['Thomas Reed', 'منى عزيز'],
    card: 'القاضي هارون',
    terms: ['ود مدني', 'منى عزيز'],
    fresh: 'لينا عثمان',
    respelled: 'منى عبد العزيز',
    column: 'المتحدث',
    delivery: 'الإلقاء',
    typed: 'منى',
  },
} as const

const NOW = '2026-12-20T09:00:00.000Z'

export const bodyOf = (language: SpeakersLanguage): string => SPEAKERS[language].lines.join(' ')

/** The names as the list offers them: the rows', the card's, then the terms not said yet. */
export const offered = (language: SpeakersLanguage): string[] => {
  const { rows, card, terms } = SPEAKERS[language]
  return [...rows, card, terms[0]]
}

/** The rows of the shot list and the quote card, on the section `sectionId`. */
export function speakerDeliverables(language: SpeakersLanguage, sectionId: string, named = true): object {
  const { lines, rows, card } = SPEAKERS[language]
  const body = bodyOf(language)
  const anchor = (id: string, quote: string) => {
    const start = body.indexOf(quote)
    return { id, sectionId, quote, start, end: start + quote.length, prefix: '', suffix: '', state: 'attached' }
  }
  return {
    shots: lines.map((quote, index) => ({
      id: `shot-${index + 1}`, anchor: anchor(`shot-anchor-${index + 1}`, quote), visual: '', footageType: '', source: '', notes: '', createdAt: NOW,
      // The first row has none.
      ...(named && index > 0 ? { speaker: rows[index - 1] } : {}),
    })),
    ...(named ? { screenNotes: [{ id: 'card', kind: 'quote-card', anchor: anchor('card-anchor', lines[2]), primary: card, secondary: '', createdAt: NOW }] } : {}),
  }
}

export async function writeSpeakersProject(page: Page, language: SpeakersLanguage, { named = true } = {}): Promise<void> {
  const words = SPEAKERS[language]
  await openLibrary(page)
  await expect(page.locator('body')).not.toBeEmpty()
  await putRecord(page, 'documents', {
    id: 'speakers-doc', projectId: 'speakers-project', title: words.project, formatId: 'format.long-video', status: 'draft', notes: '', createdAt: NOW, updatedAt: NOW,
    sections: [{ id: 's1', title: words.section, body: bodyOf(language) }], deliverables: speakerDeliverables(language, 's1', named),
  })
  await putRecord(page, 'projects', {
    id: 'speakers-project', title: words.project, createdAt: NOW, updatedAt: NOW, documentIds: ['speakers-doc'], sharedMaterials: [],
    metadata: {
      projectTypeId: 'project.long-video',
      ...(named ? { lexicon: words.terms.map((word, index) => ({ id: `term-${index}`, word })) } : {}),
      ...(language === 'ar' ? { language: ['ar'] } : {}),
    },
  })
  await reloadInLibrary(page)
}
