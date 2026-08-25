/**
 * Deploy-config guard (ADR 0120): the static-host serving rules ship with the app.
 *
 * `public/_headers` + `public/_redirects` are the host-agnostic pair Netlify and
 * Cloudflare Pages both read (transcribed from vite-plugin-pwa's own deployment
 * docs — `docs/studio/research/static-hosting-vite-pwa.md`). Vite copies `public/`
 * into `dist/` verbatim, so guarding the source files guards the shipped bundle.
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

  it('_redirects carries the SPA fallback', () => {
    const file = resolve(PUBLIC_DIR, '_redirects')
    expect(existsSync(file), 'public/_redirects must exist — it lands at dist/_redirects').toBe(true)
    expect(readFileSync(file, 'utf8')).toContain('/*  /index.html  200')
  })
})
