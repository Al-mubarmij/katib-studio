/**
 * The glyph only the sign-in window draws. A module ships in one chunk, so in `shared/icons.tsx` it
 * would load with the studio's start for every writer (ADR 0129).
 */
import { DEFAULT_ICON_SIZE, type IconProps } from '@/shared/icons'

/**
 * Google's own "G" mark, beside "Continue with Google" (`sign-in-with-google.md`, ADR
 * 0237 C-2): "Google's light button: ... The standard-colour Google 'G' sits at the left
 * of the words, at Google's fixed size, never recoloured or redrawn", and Google's own
 * guidelines forbid "a single-colour 'G'". So this is the one icon of the studio a theme's
 * `currentColor` never repaints — fixed hex fills, Google's own four.
 *
 * The path data is fetched verbatim, not redrawn: Google's own hosted asset,
 * `https://fonts.gstatic.com/s/i/productlogos/googleg/v6/24px.svg` (`fonts.gstatic.com`,
 * Google's own domain for its product logos — the "Sign in with Google Branding
 * Guidelines" page itself links out to downloadable art rather than inline SVG source,
 * so this is Google's official download, fetched once, 2026-09-24; ADR 0237's own
 * instruction, "fetched once from Google's own page or its official download; do not
 * draw your own"), every path and colour kept exactly as served, including the inert
 * bounding path Google's own file carries.
 *
 * Google's own four, not Warraq tokens: this rule already carries one such exception,
 * for the PWA manifest's paper colour (`webManifest.ts`, ADR 0004/ADR 0113), recorded
 * beside the value rather than the rule turned off — the same here, for the one mark a
 * design token cannot stand in for because Google's own guidelines fix its colours.
 */
// eslint-disable-next-line no-restricted-syntax -- see comment above
const GOOGLE_G_BLUE = '#4285F4'
// eslint-disable-next-line no-restricted-syntax -- see comment above
const GOOGLE_G_GREEN = '#34A853'
// eslint-disable-next-line no-restricted-syntax -- see comment above
const GOOGLE_G_YELLOW = '#FBBC05'
// eslint-disable-next-line no-restricted-syntax -- see comment above
const GOOGLE_G_RED = '#EA4335'

export function GoogleGIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" className={className}>
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        fill={GOOGLE_G_BLUE}
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill={GOOGLE_G_GREEN}
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        fill={GOOGLE_G_YELLOW}
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill={GOOGLE_G_RED}
      />
      <path d="M1 1h22v22H1z" fill="none" />
    </svg>
  )
}
