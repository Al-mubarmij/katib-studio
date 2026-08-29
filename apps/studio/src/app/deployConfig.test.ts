/**
 * Deploy-config guard (ADR 0120): the static-host serving rules ship with the app.
 *
 * `public/_headers` is read by the static hosts (Netlify, Cloudflare — transcribed
 * from vite-plugin-pwa's own deployment docs, `docs/studio/research/static-hosting-vite-pwa.md`);
 * the SPA fallback moved from `_redirects` to root `wrangler.jsonc` when the first
 * real deploy refused the Pages-style rule (ADR 0120 addendum, 2026-08-29). Vite
 * copies `public/` into `dist/` verbatim, so guarding the source files guards the
 * shipped bundle.
 * The rules that must never regress: `sw.js` and `index.html` are never long-cached
 * (a long-cached service worker wedges the writer on a stale app), hashed assets
 * are immutable, and the manifest gets its correct content type.
 */
import { existsSync, readFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const PUBLIC_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '../../public')

describe('the static-host deploy config ships beside the app (ADR 0120)', () => {
  it('_headers carries the four serving rules', () => {
    const file = resolve(PUBLIC_DIR, '_headers')
    expect(existsSync(file), 'public/_headers must exist — it lands at dist/_headers').toBe(true)
    const text = readFileSync(file, 'utf8')
    const rules: ReadonlyArray<[path: string, header: string]> = [
      ['/manifest.webmanifest', 'Content-Type: application/manifest+json'],
      ['/sw.js', 'Cache-Control: public, max-age=0, must-revalidate'],
      ['/index.html', 'Cache-Control: public, max-age=0, must-revalidate'],
      ['/assets/*', 'Cache-Control: public, max-age=31536000, immutable'],
    ]
    for (const [path, header] of rules) {
      const block = text.split(/\n(?=\S)/).find((b) => b.startsWith(path))
      expect(block, `_headers must have a block for ${path}`).toBeDefined()
      expect(block, `${path} must carry "${header}"`).toContain(header)
    }
  })

  it('the SPA fallback lives in wrangler.jsonc — and _redirects stays gone', () => {
    // ADR 0120 addendum (2026-08-29): the first REAL deploy refused the Pages-style
    // `/* /index.html 200` rule (Workers static assets: "Infinite loop detected",
    // code 100324) — that platform does SPA fallback through config instead. The
    // fallback's one home is now the root wrangler.jsonc; a resurrected _redirects
    // would fail the next deploy, so its absence is part of the contract.
    const wrangler = resolve(PUBLIC_DIR, '../../../wrangler.jsonc')
    expect(existsSync(wrangler), 'root wrangler.jsonc must exist — it is the deploy config').toBe(true)
    const text = readFileSync(wrangler, 'utf8')
    expect(text).toContain('"not_found_handling": "single-page-application"')
    expect(text).toContain('"directory": "./apps/studio/dist"')
    expect(
      existsSync(resolve(PUBLIC_DIR, '_redirects')),
      'public/_redirects must NOT exist — Workers static assets rejects its rule at deploy (ADR 0120 addendum)',
    ).toBe(false)
  })
})
