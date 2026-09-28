/**
 * ABOUT — the standard About surface, and the one place the identity mark lives
 * inside the app (ADR 0152 part d).
 *
 * Precedent: research/in-app-identity-placement.md §1 — the platforms themselves
 * build every desktop app exactly one dedicated identity surface: macOS's standard
 * About panel (`NSApplication.orderFrontStandardAboutPanel`) and Electron's
 * cross-platform equivalent (`app.setAboutPanelOptions`: name, version, credits,
 * icon), reached as Help ▸ About in VS Code and the Electron family (§2). The same
 * entry's measured verdict keeps the mark OUT of the working chrome: the working
 * UI is near-universally mark-free, so this window is where the symbol appears,
 * and the title bar, toolbars and canvas stay plain.
 *
 * WHAT IT SHOWS, from already-real facts only:
 *  · the identity symbol (`KatibSymbolIcon` — the delivered master's path, never
 *    redrawn), in `var(--w-accent)`, the standard's approved colorway per theme;
 *  · the two names at equal type height in their §8 faces (KATIB-VISUAL-IDENTITY.md
 *    §4 bilingual lockups, §9 composition: each script in its own direction, the
 *    Arabic never a caption for the English) — the element order is the delivered
 *    bilingual lockup masters' own: symbol, English name, Arabic name;
 *  · the copyright line the repo's LICENSE already states.
 *
 * WHAT IT DELIBERATELY DOES NOT SHOW: a version — the app has no real version
 * source (`package.json` holds the placeholder 0.0.0 and no build stamps one), and
 * ADR 0004 refuses invented values, so the panel shows none until a release
 * process mints one (flagged in ADR 0152 part d). No tagline, no marketing copy:
 * the standard About panel holds identity and rights, nothing else.
 */
import { StudioWindow } from '@/shared/StudioWindow'
import { KatibSymbolIcon } from '@/shared/icons'

export interface AboutWindowProps {
  open: boolean
  onClose: () => void
}

export function AboutWindow({ open, onClose }: AboutWindowProps) {
  return (
    // On a phone: the close glyph alone in its bar, the marks and the rights centred (mock 83).
    <StudioWindow open={open} title="About Katib Studio" onClose={onClose} variant="about" phone={{ heading: false }}>
      <div className="aw">
        <KatibSymbolIcon className="aw-symbol" />
        {/* The English wordmark treatment (standard §8: Newsreader 600, title case,
            -0.022em) — the same live-text approach the site's nav ships. */}
        <p className="aw-name">Katib Studio</p>
        {/* The owner-ruled Arabic name (ADR 0150 addendum 2 ruling 4), in the §8
            Arabic UI face at the same size — the site's own :lang(ar) approach. */}
        <p className="aw-name aw-name--ar" lang="ar" dir="rtl">
          استديو الكاتب
        </p>
        {/* The LICENSE's own two statements, in the platform's © form. */}
        <p className="aw-rights">Copyright © 2026 Monzir Zaroug (Monzir Bashir). All Rights Reserved.</p>
      </div>
    </StudioWindow>
  )
}
