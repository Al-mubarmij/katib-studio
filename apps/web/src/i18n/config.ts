import type { Locale } from './ui'

/*
 * Launch-state config (ADR 0151), single source of truth.
 *
 * English content ships first; the Arabic tree follows as its own authored release
 * (D3/D11). Flipping ARABIC_LIVE to true is the ONLY change that release makes to
 * the structure: hreflang gains its `ar` alternate and the language controls become
 * links instead of an honest "coming" status. Zero URL changes, zero redirects,
 * zero layout rework — the equality standard's readiness test, made mechanical.
 */
export const ARABIC_LIVE = false

export const LIVE_LOCALES: Locale[] = ARABIC_LIVE ? ['en', 'ar'] : ['en']

export const APP_URL = 'https://app.katibstudio.com/'

export const SITE_ORIGIN = 'https://katibstudio.com'
