/*
 * Chrome strings, per locale (ADR 0151). One home for every writer-facing chrome
 * label so nav/footer/controls stay in sync across both language trees.
 *
 * ⚠ ALL ARABIC HERE IS FIRST-PASS PROFESSIONAL MSA awaiting the owner's native
 * verification — the same flag the app's own catalogs carry (HANDOFF; §A12). The
 * Arabic content release (D3/D11) is when these are confirmed. English ships first.
 *
 * Page COPY is not here — it lives in each page, drawn from the copy deck (05) and
 * rewritten by the owner. This file is chrome labels only.
 */

export type Locale = 'en' | 'ar'

export const LOCALES: Locale[] = ['en', 'ar']

export const dirOf = (locale: Locale): 'ltr' | 'rtl' => (locale === 'ar' ? 'rtl' : 'ltr')

/** Each language named in itself — never translated, never a flag (grounding: iA
 * Writer, Obsidian, the UN all label the switcher in the language's own name). */
export const endonym: Record<Locale, string> = {
  en: 'English',
  ar: 'العربية',
}

type Chrome = {
  brand: string
  skip: string
  nav: { product: string; handoff: string; help: string; standard: string }
  cta: string
  footer: {
    product: string
    company: string
    support: string
    legal: string
    about: string
    contact: string
    privacy: string
    terms: string
    licenses: string
  }
  /** honest status line shown by the language control during the English-first
   * period, until the Arabic release lands (equality standard §1.4). */
  arabicComing: string
}

export const ui: Record<Locale, Chrome> = {
  en: {
    brand: 'Katib Studio',
    skip: 'Skip to content',
    nav: { product: 'Product', handoff: 'Handoff', help: 'Help', standard: 'Standard' },
    cta: 'Open Studio',
    footer: {
      product: 'Product',
      company: 'Studio',
      support: 'Help',
      legal: 'Legal',
      about: 'About',
      contact: 'Contact',
      privacy: 'Privacy',
      terms: 'Terms',
      licenses: 'Licenses',
    },
    arabicComing: 'العربية — قريبًا',
  },
  ar: {
    brand: 'استديو الكاتب',
    skip: 'تخطَّ إلى المحتوى',
    nav: { product: 'المنتج', handoff: 'التسليم', help: 'المساعدة', standard: 'المعيار' },
    cta: 'افتح الاستوديو',
    footer: {
      product: 'المنتج',
      company: 'الاستوديو',
      support: 'المساعدة',
      legal: 'قانوني',
      about: 'عن الاستوديو',
      contact: 'تواصل',
      privacy: 'الخصوصية',
      terms: 'الشروط',
      licenses: 'التراخيص',
    },
    arabicComing: 'English',
  },
}
