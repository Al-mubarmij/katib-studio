import type { ManifestOptions } from 'vite-plugin-pwa'

/**
 * The PWA manifest content (ADR 0113), exported from its own module rather than
 * written inline in `vite.config.ts` for one reason: `vite.config.ts` itself is not
 * imported by Vitest, so a plain object living only there would be untestable. This
 * module is the thing `webManifest.test.ts` checks; `vite.config.ts` imports it
 * verbatim into `VitePWA({ manifest: studioWebManifest, ... })`.
 *
 * Every value here is either the studio's own existing identity or a documented
 * Chromium/MDN installability minimum (spec §2; corpus `local-first-data-safety.md`
 * §2) — nothing invented:
 *  - `name`/`short_name` — "Katib Studio" matches `index.html`'s own `<title>`.
 *    `short_name` is a TECHNICAL field (the home-screen label under the ~12-char
 *    budget Chromium recommends), not a branding decision — see ADR 0113.
 *  - `background_color`/`theme_color` — `#F6F3EC`, the Warraq paper page token
 *    (`--w-surface-page`, `packages/ui/src/tokens/warraq.css:72`) — reused, not
 *    invented. A plain manifest cannot consume a CSS custom property, so the
 *    resolved hex is copied here with this comment as its citation.
 *  - `icons` — the identity mark's PNG exports in `public/`, verbatim from the
 *    owner-delivered package (ADR 0152 part c; supersedes ADR 0113's provisional
 *    letterform): two `any`-purpose sizes (the Chromium installability minimum)
 *    plus the dedicated `maskable` variant for Android's adaptive-icon safe zone.
 */
// The Warraq paper page token's resolved value (`--w-surface-page`,
// `packages/ui/src/tokens/warraq.css:72`) — a manifest is read by the browser's
// installability system outside the CSS cascade, so it cannot write `var(--w-...)`;
// this is the one place in the studio a hex literal is the token, not a bypass of
// it (ADR 0004/ADR 0113 exception, recorded here rather than the rule turned off).
// eslint-disable-next-line no-restricted-syntax -- see comment above
const PAPER_SURFACE = '#F6F3EC'

export const studioWebManifest: Partial<ManifestOptions> = {
  name: 'Katib Studio',
  short_name: 'Katib',
  start_url: '/',
  display: 'standalone',
  background_color: PAPER_SURFACE,
  theme_color: PAPER_SURFACE,
  icons: [
    { src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    {
      src: 'icon-maskable-512.png',
      sizes: '512x512',
      type: 'image/png',
      purpose: 'maskable',
    },
  ],
}
