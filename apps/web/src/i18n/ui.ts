/**
 * The site's chrome strings, both languages.
 *
 * Source: the launch folder's copy deck (`05-COPY-DECK.md` §1, "Navigation and
 * global microcopy"). Nothing here is composed — a string that is not in the deck,
 * not already shipped in the app, and not transcribed from a checked precedent does
 * not ship.
 *
 * ⚠ EVERY ARABIC STRING IS FIRST-PASS PROFESSIONAL MSA AND NEEDS THE OWNER'S
 * NATIVE-SPEAKER VERIFICATION — the same flag the app's own vocabulary catalogs
 * carry (OPEN-QUESTIONS §A12, ADRs 0101/0102). They are here now so the Arabic
 * release starts warm rather than cold, not because they are signed off.
 *
 * Every string is also measured against the 60-sign AI-writing catalog
 * (docs/studio/reference/ai-writing-signs.md). The standard, in the owner's own
 * shape: say the one thing, once, plainly.
 */
import type { Locale } from './config'

export const UI = {
  en: {
    siteName: 'Katib Studio',
    skipToContent: 'Skip to content',
    navLabel: 'Main',
    navProduct: 'Product',
    navHandoff: 'Handoff',
    navHelp: 'Help',
    navStandard: 'The Standard',
    navAbout: 'About',
    openStudio: 'Open Studio',
    navMenuLabel: 'Main menu',
    footerLabel: 'Site',
    footerProduct: 'Product',
    footerStudio: 'Studio',
    footerHelp: 'Help',
    footerLegal: 'Legal',
    footerPrivacy: 'Privacy',
    footerTerms: 'Terms',
    footerLicenses: 'Licenses',
    footerContact: 'Contact',
    footerAccessibility: 'Accessibility',
    languageLabel: 'Language',
  },
  ar: {
    siteName: 'استديو الكاتب',
    skipToContent: 'تخطَّ إلى المحتوى',
    navLabel: 'الرئيسية',
    navProduct: 'المنتج',
    navHandoff: 'التسليم',
    navHelp: 'المساعدة',
    navStandard: 'المعيار',
    navAbout: 'عن الاستوديو',
    openStudio: 'افتح الاستوديو',
    navMenuLabel: 'القائمة الرئيسية',
    footerLabel: 'الموقع',
    footerProduct: 'المنتج',
    footerStudio: 'الاستوديو',
    footerHelp: 'المساعدة',
    footerLegal: 'القانوني',
    footerPrivacy: 'الخصوصية',
    footerTerms: 'الشروط',
    footerLicenses: 'التراخيص',
    footerContact: 'التواصل',
    footerAccessibility: 'الوصولية',
    languageLabel: 'اللغة',
  },
} as const satisfies Record<Locale, Record<string, string>>

export type UIStrings = (typeof UI)['en']

export function strings(locale: Locale): UIStrings {
  return UI[locale] as UIStrings
}

/**
 * The app's own address. It is a separate deployment (a workspace, deliberately not
 * search-indexed — ADR 0150), so the site links out to it rather than routing to it.
 */
export const STUDIO_URL = 'https://app.katibstudio.com/'

/**
 * The one public address (launch decision D8: hello@ is the single public
 * mailbox; the plan's own reasoning — no contact form at launch, "a visible
 * address is more honest anyway"). The footer's Contact link and every page
 * that names an address use this constant, so the address has one definition.
 */
export const CONTACT_MAILTO = 'mailto:hello@katibstudio.com'
