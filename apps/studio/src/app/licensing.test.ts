/**
 * Licensing guard (ADR 0117): the repo states its rights position explicitly,
 * and every self-hosted font family ships its own license text.
 *
 * Two facts this pins, both from the launch-hygiene grounding
 * (`docs/studio/reference/launch-hygiene-grounding-2026-08-26.md` §1 and
 * `docs/studio/research/` — source-available-licensing, font-license-compliance):
 * an absent LICENSE reads as an oversight rather than a position (choosealicense.com's
 * own advice is to state it), and the SIL OFL requires the license text to ACCOMPANY
 * redistributed font software — self-hosting woff2 files is redistribution, so the
 * text lives beside the fonts in `public/fonts/LICENSES/` and ships in the build.
 * The FAMILIES table below is the seam a new font family must pass through: a woff2
 * whose name matches no row fails the build until its license text ships too.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../..')
const FONTS_DIR = resolve(REPO_ROOT, 'apps/studio/public/fonts')
const LICENSES_DIR = resolve(FONTS_DIR, 'LICENSES')

/** Workspace manifests that must carry npm's own no-rights-granted value. */
const UNLICENSED_MANIFESTS = [
  'package.json',
  'apps/studio/package.json',
  'packages/core/package.json',
  'packages/packs/package.json',
  'packages/ui/package.json',
] as const

interface FontFamily {
  /** Filename prefix every woff2 of this family starts with. */
  prefix: string
  /** License text file that must ship beside the fonts. */
  licenseFile: string
  /** A line the verbatim upstream OFL.txt is known to contain (its copyright holder). */
  mustContain: string
}

const FAMILIES: readonly FontFamily[] = [
  {
    prefix: 'newsreader-',
    licenseFile: 'OFL-newsreader.txt',
    mustContain: 'The Newsreader Project Authors',
  },
  {
    prefix: 'noto-naskh-arabic-',
    licenseFile: 'OFL-noto-naskh-arabic.txt',
    mustContain: 'The Noto Project Authors',
  },
  {
    prefix: 'plex-mono-',
    licenseFile: 'OFL-ibm-plex-mono.txt',
    mustContain: 'IBM Corp. with Reserved Font Name',
  },
  {
    prefix: 'plex-sans-arabic-',
    licenseFile: 'OFL-ibm-plex-sans-arabic.txt',
    mustContain: 'IBM Corp. with Reserved Font Name',
  },
]

describe('the repo states its license explicitly (ADR 0117)', () => {
  it('LICENSE exists at the repo root and states the position', () => {
    const file = resolve(REPO_ROOT, 'LICENSE')
    expect(existsSync(file), 'LICENSE must exist — an absent file reads as an oversight, not a position').toBe(true)
    const text = readFileSync(file, 'utf8')
    expect(text).toContain('All Rights Reserved')
    expect(text, 'the LICENSE must name the OFL carve-out for the shipped fonts').toContain(
      'SIL Open Font License',
    )
  })

  it.each(UNLICENSED_MANIFESTS)('%s declares "license": "UNLICENSED"', (path) => {
    const pkg = JSON.parse(readFileSync(resolve(REPO_ROOT, path), 'utf8')) as {
      license?: string
      private?: boolean
    }
    expect(pkg.license, `${path} must carry npm's no-rights-granted value (UNLICENSED, not UNLICENSE)`).toBe(
      'UNLICENSED',
    )
    expect(pkg.private, `${path} must stay private so it can never be published by accident`).toBe(true)
  })
})

describe('every self-hosted font family ships its OFL text (ADR 0117)', () => {
  it.each(FAMILIES.map((f) => [f.licenseFile, f] as const))('%s is the verbatim upstream text', (_name, family) => {
    const file = resolve(LICENSES_DIR, family.licenseFile)
    expect(existsSync(file), `${family.licenseFile} must ship beside the fonts it licenses`).toBe(true)
    const text = readFileSync(file, 'utf8')
    expect(text).toContain(family.mustContain)
    expect(text).toContain('SIL OPEN FONT LICENSE Version 1.1')
  })

  it('no woff2 ships outside a licensed family', () => {
    const woff2s = readdirSync(FONTS_DIR).filter((name) => name.endsWith('.woff2'))
    expect(woff2s.length, 'the self-hosted fonts are expected to exist').toBeGreaterThan(0)
    const orphans = woff2s.filter((name) => !FAMILIES.some((f) => name.startsWith(f.prefix)))
    expect(
      orphans,
      `every shipped font family needs a row in FAMILIES and its license text in public/fonts/LICENSES/ (OFL compliance): ${orphans.join(', ')}`,
    ).toEqual([])
  })
})
