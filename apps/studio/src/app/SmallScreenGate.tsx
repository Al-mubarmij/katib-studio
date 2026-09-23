import { useContext, useState, type ReactNode } from 'react'
import { useCompactShell } from '@/shared/useCompactShell'
import { KatibSymbolIcon } from '@/shared/icons'
import { StudioStorageContext, type KeyValueStore } from '@/shared/persistence/studioStorage'

/**
 * The public deployment's small-screen gate (ADR 0150; owner decisions 2026-08-28/29):
 * on phone-shaped screens the deployed studio shows one centered line instead of the
 * workspace, in ONE language at a time — a language button switches, the choice is
 * remembered, and the first visit follows the browser's own language. The owner's
 * look-pass rulings (ADR 0150 addendum): one line, no explanation the reader never
 * asked for, never both languages on one screen, and the Arabic name is استديو الكاتب.
 *
 * Precedent: the POSTURE — a serious editor deliberately not shipped on phones — is
 * Descript's desktop-only editor and Figma mobile's scoped-down app
 * (research/mobile-app-shell-and-navigation.md, checked 2026-08-25). The FORM reuses
 * the studio's shipped shapes: the full-screen notice of the boundary fallback
 * (ADR 0128) and the one compact breakpoint (`useCompactShell`, ADR 0110). The
 * language control names each language in itself, the switcher convention. The name
 * inside the ruled line wears the identity symbol (ADR 0152 part d) with the site's
 * own lockup pairing and em ratios — the one name treatment every standalone notice
 * surface uses (ADR 0151 addendum 11e; geometry derivation in smallScreenGate.css).
 *
 * Build-flag scoped, deliberately NOT `import.meta.env.PROD`: the e2e suite runs the
 * BUILT bundle, so a PROD-keyed gate would wall off the Pixel-7 project and the
 * mobile build (ADR 0110). Only a deployment build setting VITE_SMALL_SCREEN_GATE=1
 * gates; the wall lifts by decision when the mobile bar is met, never by drift.
 */

const LANG_KEY = 'katib-studio.wall-language'

type WallLang = 'en' | 'ar'

/**
 * A guest's tab (`?together=`) renders this same component with no
 * `StudioStorageContext.Provider` above it at all (main.tsx's guest branch mounts no
 * provider of any kind — isolation by construction). Falling back to an in-memory,
 * never-persisted store here — rather than reading `localStorage` directly — is what
 * lets this file carry NO storage-touching identifier of its own (`storageDoor.test.ts`
 * would otherwise have to special-case it): the choice simply lasts the visit, same
 * outward behaviour the old try/catch had for a blocked store.
 */
function ephemeralViewState(): KeyValueStore {
  const map = new Map<string, string>()
  return {
    get: (key) => map.get(key) ?? null,
    set: (key, value) => {
      map.set(key, value)
    },
  }
}

function initialLang(viewState: KeyValueStore): WallLang {
  const stored = viewState.get(LANG_KEY)
  if (stored === 'ar' || stored === 'en') return stored
  return typeof navigator !== 'undefined' && navigator.language?.startsWith('ar') ? 'ar' : 'en'
}

function rememberLang(lang: WallLang, viewState: KeyValueStore) {
  viewState.set(LANG_KEY, lang)
}

export function SmallScreenGate({
  children,
  enabled = import.meta.env.VITE_SMALL_SCREEN_GATE === '1',
}: {
  children: ReactNode
  enabled?: boolean
}) {
  const compact = useCompactShell()
  // The writer's tab has the real door (main.tsx wraps it in `StudioStorageContext`);
  // a guest's tab has none — see `ephemeralViewState`'s own doc above.
  const storage = useContext(StudioStorageContext)
  const [viewState] = useState<KeyValueStore>(() => storage?.viewState ?? ephemeralViewState())
  const [lang, setLang] = useState<WallLang>(() => initialLang(viewState))
  if (!enabled || !compact) return <>{children}</>
  const other: WallLang = lang === 'en' ? 'ar' : 'en'
  return (
    <main className="small-screen-gate" lang={lang} dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      {/* The one ruled line stands verbatim; the studio's name inside it takes the
          site's lockup pairing — symbol beside name, one name treatment everywhere
          (ADR 0151 addendum 11e; ADR 0152 part d). Symbol-first markup under RTL
          yields the standard's §9 Arabic order by direction alone. */}
      <h1>
        <span className="ssg-mark">
          <KatibSymbolIcon className="ssg-symbol" />
          <span>{lang === 'ar' ? 'استديو الكاتب' : 'Katib Studio'}</span>
        </span>{' '}
        {lang === 'ar' ? 'يحتاج شاشة أكبر.' : 'needs a bigger screen.'}
      </h1>
      <button
        type="button"
        lang={other}
        dir={other === 'ar' ? 'rtl' : 'ltr'}
        onClick={() => {
          setLang(other)
          rememberLang(other, viewState)
        }}
      >
        {other === 'ar' ? 'العربية' : 'English'}
      </button>
    </main>
  )
}
