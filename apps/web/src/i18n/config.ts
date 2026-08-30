/**
 * The site's language configuration — the ONE place a launch-state decision lives.
 *
 * Law: the language-equality standard (launch folder `02`, ADR 0151). Arabic and
 * English are equals STRUCTURALLY, not decoratively. English content ships first;
 * the Arabic tree follows as its own authored release (D3/D11) and slots into a
 * structure that was equality-ready from the first commit — zero URL changes, zero
 * new redirects, zero layout rework. That readiness is the whole reason English
 * lives at `/en/` and never at the bare root.
 */

/** The production origin. Never hardcode this in a page — import it. */
export const SITE_ORIGIN = 'https://katibstudio.com'

/** Every locale the site is BUILT for, live or not. */
export const LOCALES = ['en', 'ar'] as const
export type Locale = (typeof LOCALES)[number]

/**
 * `defaultLocale` names the x-default target ONLY. It never means "the language at
 * the bare root" — `/` is our own language gate, not an English page.
 */
export const DEFAULT_LOCALE: Locale = 'en'

/**
 * THE ONE LAUNCH-STATE FLAG (ADR 0151). Flipping this to `true` is the ENTIRE
 * structural change the Arabic release makes: hreflang gains its `ar` alternate,
 * the parity gate moves from readiness mode to parity mode, and the language
 * control becomes a link instead of being absent. Nothing else moves.
 */
export const ARABIC_LIVE = false

/** The locales that actually have pages right now. */
export const LIVE_LOCALES: readonly Locale[] = ARABIC_LIVE ? LOCALES : ['en']

/** Writing direction per locale. Drives `<html dir>` and nothing else. */
export const DIR: Record<Locale, 'ltr' | 'rtl'> = { en: 'ltr', ar: 'rtl' }

/**
 * Native-name labels, never flags. Grounded: Apple ("اللغة العربية"), Adobe, the UN,
 * iA Writer and Obsidian all label languages by native name and none uses a flag
 * (website-spec-system-2026-08-30.md §3). A flag names a country, not a language.
 */
export const LOCALE_NATIVE_NAME: Record<Locale, string> = { en: 'English', ar: 'العربية' }

/**
 * The BCP 47 tag that goes in `<html lang>` and in hreflang. Bare `en`/`ar` on
 * purpose: no region is claimed, because the site targets neither one country nor
 * one dialect (D4 also keeps slugs Latin on both trees).
 */
export const LOCALE_TAG: Record<Locale, string> = { en: 'en', ar: 'ar' }

/** `/en/about/` from ('en', 'about'). Always trailing-slashed, matching the build. */
export function localePath(locale: Locale, path = ''): string {
  const clean = path.replace(/^\/+|\/+$/g, '')
  return clean ? `/${locale}/${clean}/` : `/${locale}/`
}

/** The absolute URL for a path, for canonical/hreflang/OG. */
export function absolute(path: string): string {
  return new URL(path, SITE_ORIGIN).href
}

/**
 * The hreflang set for one page, expressed as the standard requires it.
 *
 * During the English-first period this emits ONLY the live locales plus
 * `x-default → /`. It must never emit an `ar` alternate pointing at a page that
 * does not exist: Google's own guidance is that every hreflang URL must be a live,
 * indexable page, and a tag pointing at a 404 invalidates the whole cluster. The
 * parity gate asserts this mechanically so it cannot regress.
 */
export function alternates(pathWithinLocale: string): Array<{ hreflang: string; href: string }> {
  const rows = LIVE_LOCALES.map((locale) => ({
    hreflang: LOCALE_TAG[locale],
    href: absolute(localePath(locale, pathWithinLocale)),
  }))
  return [...rows, { hreflang: 'x-default', href: absolute('/') }]
}
