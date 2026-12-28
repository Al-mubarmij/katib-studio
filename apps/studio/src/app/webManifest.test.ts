import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { studioWebManifest } from './webManifest'

const HERE = dirname(fileURLToPath(import.meta.url))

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

  it('starts a note from the icon (ADR 0262)', () => {
    expect(studioWebManifest.shortcuts).toEqual([{ name: 'New note', url: '/?new=note' }])
  })

  it('carries a dedicated maskable icon for Android\'s adaptive-icon safe zone', () => {
    const icons = studioWebManifest.icons ?? []
    const maskable = icons.filter((icon) => icon.purpose === 'maskable')
    expect(maskable).toHaveLength(1)
    expect(maskable[0]?.sizes).toBe('512x512')
    expect(maskable[0]?.src).toBe('icon-maskable-512.png')
  })

  it('reuses the Ink page token for both colors, the first screen the studio paints, rather than inventing one', () => {
    // ADR 0247 point 9: the manifest's colours become Ink's, to match the first screen (Ink
    // is the studio's default palette). Read from the token file itself, so the manifest
    // cannot drift from `[data-theme='ink']`'s `--w-surface-page`. Same exception as
    // webManifest.ts: a resolved hex is the token here, not a bypass of it (ADR 0004/0113).
    const tokens = readFileSync(resolve(HERE, '../../../../packages/ui/src/tokens/warraq.css'), 'utf8')
    const inkBlock = tokens.slice(tokens.indexOf("[data-theme='ink'] {"))
    const inkPage = /--w-surface-page:\s*(#[0-9A-Fa-f]{6});/.exec(inkBlock)?.[1]
    expect(inkPage).toBeDefined()
    expect(studioWebManifest.background_color).toBe(inkPage)
    expect(studioWebManifest.theme_color).toBe(inkPage)
  })
})
