import { describe, expect, it } from 'vitest'
import { studioWebManifest } from './webManifest'

/**
 * The PWA manifest guard (ADR 0113, spec §2). `vite.config.ts` is not reachable
 * from Vitest, so the manifest content lives in its own module and this test
 * checks THAT — the Chromium/MDN installability minimum plus the studio's own
 * reused identity, nothing invented.
 */
describe('the PWA manifest (ADR 0113)', () => {
  it('names the app as it already is, and treats short_name as a technical field', () => {
    expect(studioWebManifest.name).toBe('Katib Studio')
    // Under the ~12-character home-screen budget Chromium recommends — a technical
    // constraint, not the final branding call (open to owner override, ADR 0113).
    expect(studioWebManifest.short_name).toBe('Katib')
    expect(studioWebManifest.short_name!.length).toBeLessThanOrEqual(12)
  })

  it('is installable: start_url, standalone display, and both required icon sizes', () => {
    expect(studioWebManifest.start_url).toBe('/')
    expect(studioWebManifest.display).toBe('standalone')
    const icons = studioWebManifest.icons ?? []
    const anyIcons = icons.filter((icon) => icon.purpose === 'any')
    expect(anyIcons.map((icon) => icon.sizes).sort()).toEqual(['192x192', '512x512'])
    for (const icon of anyIcons) expect(icon.type).toBe('image/png')
  })

  it('carries a dedicated maskable icon for Android\'s adaptive-icon safe zone', () => {
    const icons = studioWebManifest.icons ?? []
    const maskable = icons.filter((icon) => icon.purpose === 'maskable')
    expect(maskable).toHaveLength(1)
    expect(maskable[0]?.sizes).toBe('512x512')
    expect(maskable[0]?.src).toBe('icon-maskable-512.png')
  })

  it('reuses the Warraq paper page token for both colors, rather than inventing one', () => {
    // packages/ui/src/tokens/warraq.css:72 --w-surface-page (paper theme). Same
    // exception as webManifest.ts itself: a resolved hex is the token here, not a
    // bypass of it (ADR 0004/ADR 0113).
    // eslint-disable-next-line no-restricted-syntax -- see comment above
    const PAPER_SURFACE = '#F6F3EC'
    expect(studioWebManifest.background_color).toBe(PAPER_SURFACE)
    expect(studioWebManifest.theme_color).toBe(PAPER_SURFACE)
  })
})
