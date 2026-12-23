/**
 * What the checks of a quote's translations read (VD-6, ADR 0257). Not a `.spec` file. The project is
 * `exactQuotesSeed.ts`'s, with one quote in the other language: Arabic quoted in English writing, and
 * English quoted in Arabic writing.
 */
import type { MaterialPassageLink } from '@katib/core'
import { QUOTES, quotedDocument, type QuotesLanguage } from './exactQuotesSeed'

export const TRANSLATED = {
  en: {
    quote: 'النهر ارتفع مقدار الثلث، ولم يخبرنا أحد',
    language: 'English',
    code: 'en',
    dir: 'ltr',
    draft: 'The river rose by a third',
    words: 'The river rose by a third, and nobody told us',
    name: 'Sara Adel',
    /** A second language, never attested. */
    other: { language: 'French', code: 'fr', words: 'Le fleuve est monté' },
  },
  ar: {
    quote: 'The river rose by a third, and nobody told us',
    language: 'Arabic',
    code: 'ar',
    dir: 'rtl',
    draft: 'ارتفع النهر مقدار الثلث',
    words: 'ارتفع النهر مقدار الثلث، ولم يخبرنا أحد',
    name: 'سارة عادل',
    other: { language: 'French', code: 'fr', words: 'Le fleuve est monté' },
  },
} as const

export const quoteOptions = (language: QuotesLanguage) => ({ quote: TRANSLATED[language].quote })

/** Today as the studio writes it on a screen. */
export const shownDay = (page: { evaluate: <T>(run: () => T) => Promise<T> }): Promise<string> =>
  page.evaluate(() => new Date().toLocaleDateString([], { dateStyle: 'long' }))

/** The document for a shared project, its quote already translated and attested. */
export function translatedParts(language: QuotesLanguage, sectionId: string) {
  const words = TRANSLATED[language]
  const parts = quotedDocument(language, sectionId, quoteOptions(language))
  const passageLinks = parts.passageLinks.map(
    (link): MaterialPassageLink => ({
      ...link,
      [`translation:${words.code}`]: words.words,
      [`attested:${words.code}`]: { words: words.words, of: words.quote, by: words.name, on: '2026-10-17T12:00:00.000Z' },
    }),
  )
  return { ...parts, passageLinks, title: QUOTES[language].project }
}
