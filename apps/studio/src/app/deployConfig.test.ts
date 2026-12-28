/**
 * Deploy-config guard (ADR 0120): the static-host serving rules ship with the app.
 *
 * `public/_headers` is read by the static hosts (Netlify, Cloudflare — transcribed
 * from vite-plugin-pwa's own deployment docs, `docs/studio/research/static-hosting-vite-pwa.md`);
 * what a missing file is answered with is root `wrangler.jsonc`'s to say. Vite
 * copies `public/` into `dist/` verbatim, so guarding the source files guards the
 * shipped bundle.
 * The rules that must never regress: `sw.js` and `index.html` are never long-cached
 * (a long-cached service worker wedges the writer on a stale app), a missing asset is
 * a 404 no browser keeps, and the manifest gets its correct content type.
 */
import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { SERVER_URL } from '@/features/sharing/sharingClient'

const PUBLIC_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '../../public')

/** The rules of `_headers`, each a path pattern and its header lines. */
function headerBlocks(text: string): Map<string, string[]> {
  const blocks = new Map<string, string[]>()
  let current: string[] | null = null
  for (const line of text.split('\n')) {
    if (line.startsWith('#') || line.trim() === '') continue
    if (!line.startsWith(' ')) {
      current = []
      blocks.set(line.trim(), current)
    } else current?.push(line.trim())
  }
  return blocks
}

const headerNameOf = (line: string) => line.slice(0, line.indexOf(':')).trim()

/**
 * The app's own header set (ADR 0254): the site's (apps/web/deploy/headers.mjs), with the policy
 * sized to what this app loads. The one inline script in index.html is allowed by its hash, so a
 * change to the script that forgets the hash fails here, not on the first writer's screen; the
 * project server's two addresses are read from the one place the studio names them.
 */
describe("the app's header set, on every response (ADR 0254)", () => {
  const text = readFileSync(resolve(PUBLIC_DIR, '_headers'), 'utf8')
  const all = headerBlocks(text).get('/*') ?? []
  const csp = all.find((line) => line.startsWith('Content-Security-Policy:'))?.slice('Content-Security-Policy:'.length).trim() ?? ''
  const directive = (name: string) => csp.split(';').map((part) => part.trim()).find((part) => part.startsWith(`${name} `) || part === name)

  it("allows index.html's one inline script by its hash, and no other inline script", () => {
    const html = readFileSync(resolve(PUBLIC_DIR, '../index.html'), 'utf8')
    const scripts = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]!)
    expect(scripts).toHaveLength(1)
    const hash = `'sha256-${createHash('sha256').update(scripts[0]!).digest('base64')}'`
    expect(directive('script-src')).toBe(`script-src 'self' ${hash}`)
    expect(csp).not.toContain("'unsafe-eval'")
    expect(directive('script-src')).not.toContain("'unsafe-inline'")
  })

  it("names the project server, over HTTPS and WebSocket, from the studio's own constant", () => {
    const https = new URL(SERVER_URL).origin
    const wss = https.replace(/^https:/, 'wss:')
    expect(directive('connect-src')).toBe(`connect-src 'self' ${https} ${wss}`)
  })

  it("loads a face's profile picture from Google's one picture host, and no other image from outside (S-16)", () => {
    expect(directive('img-src')).toBe("img-src 'self' blob: https://lh3.googleusercontent.com")
    // A recording another person's device kept plays from the server as it arrives (ADR 0259 point 4).
    expect(directive('media-src')).toBe("media-src 'self' blob: https://share.katibstudio.com")
  })

  it('locks the rest down the way the site does, and keeps the app out of frames and out of search', () => {
    for (const expected of ["default-src 'none'", "base-uri 'none'", "object-src 'none'", "worker-src 'self'", "manifest-src 'self'", "form-action 'none'", "frame-ancestors 'none'", 'upgrade-insecure-requests']) {
      expect(csp.split(';').map((part) => part.trim())).toContain(expected)
    }
    expect(all).toContain('Strict-Transport-Security: max-age=63072000; includeSubDomains')
    expect(all).toContain('X-Content-Type-Options: nosniff')
    expect(all).toContain('Referrer-Policy: strict-origin-when-cross-origin')
    // The app's own page may ask for the microphone, to record the read (ADR 0257 VD-9); the site's
    // headers still refuse it (`apps/web/deploy/headers.mjs`), and nothing in a frame may ask.
    expect(all).toContain('Permissions-Policy: camera=(), microphone=(self), geolocation=()')
    expect(all).toContain('X-Frame-Options: DENY')
    expect(all).toContain('X-Robots-Tag: noindex')
  })

  it('never names, under /*, a header a path rule sets: two matching rules join their values with a comma', () => {
    const blocks = headerBlocks(text)
    const pathNames = new Set([...blocks].filter(([pattern]) => pattern !== '/*').flatMap(([, lines]) => lines.map(headerNameOf)))
    for (const line of all) expect(pathNames.has(headerNameOf(line)), line).toBe(false)
  })
})

describe('the static-host deploy config ships beside the app (ADR 0120)', () => {
  it('_headers carries the five serving rules', () => {
    const file = resolve(PUBLIC_DIR, '_headers')
    expect(existsSync(file), 'public/_headers must exist — it lands at dist/_headers').toBe(true)
    const text = readFileSync(file, 'utf8')
    const rules: ReadonlyArray<[path: string, header: string]> = [
      ['/manifest.webmanifest', 'Content-Type: application/manifest+json'],
      ['/sw.js', 'Cache-Control: public, max-age=0, must-revalidate'],
      ['/', 'Cache-Control: public, max-age=0, must-revalidate, no-transform'],
      ['/index.html', 'Cache-Control: public, max-age=0, must-revalidate, no-transform'],
      ['/assets/*', 'Cache-Control: public, max-age=0, must-revalidate'],
    ]
    for (const [path, header] of rules) {
      const block = text.split(/\n(?=\S)/).find((b) => b.split('\n')[0] === path)
      expect(block, `_headers must have a block for ${path}`).toBeDefined()
      expect(block, `${path} must carry "${header}"`).toContain(header)
    }
  })

  it('a missing file is answered 404, never with the app and 200, and _redirects stays gone', () => {
    // ADR 0120 addendum (2026-08-29): the first REAL deploy refused the Pages-style
    // `/* /index.html 200` rule (Workers static assets: "Infinite loop detected",
    // code 100324); a resurrected _redirects would fail the next deploy, so its absence
    // is part of the contract. 2026-12-23: index.html with 200 for a missing /assets/ file
    // went into the offline copy as that file, because a precached URL with no revision
    // is accepted on any status below 400 (workbox-precaching, PrecacheStrategy.js).
    const wrangler = resolve(PUBLIC_DIR, '../../../wrangler.jsonc')
    expect(existsSync(wrangler), 'root wrangler.jsonc must exist — it is the deploy config').toBe(true)
    const text = readFileSync(wrangler, 'utf8')
    expect(text).toContain('"not_found_handling": "404-page"')
    const page = readFileSync(resolve(PUBLIC_DIR, '404.html'), 'utf8')
    expect(page, 'the policy allows one inline script, and it is not in this page').not.toContain('<script')
    expect(page).toContain('<a href="/">Open the studio</a>')
    expect(page).toContain('<p lang="ar" dir="rtl">')
    expect(text).toContain('"directory": "./apps/studio/dist"')
    expect(
      existsSync(resolve(PUBLIC_DIR, '_redirects')),
      'public/_redirects must NOT exist — Workers static assets rejects its rule at deploy (ADR 0120 addendum)',
    ).toBe(false)
  })
})
