/**
 * No page of the studio names a host the privacy page does not (blindspots 2026-10-09,
 * finding 5).
 *
 * `tools/check-outside-origins.mjs` is the one implementation. The app's own `build`
 * script runs it over the built app, and the site's gate over the built site, so a host a
 * library brings in is caught where it ships. This runs the half that needs no build,
 * over the files a build starts from, so a new `<link>` to another origin fails in
 * seconds; and it proves the guard itself still bites, on the very lines that were in
 * `index.html` until 2026-10-09.
 */
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterEach, describe, expect, it } from 'vitest'

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../..')

function run(args: readonly string[]): { failed: boolean; output: string } {
  try {
    const output = execFileSync('node', ['tools/check-outside-origins.mjs', ...args], {
      cwd: REPO_ROOT,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    })
    return { failed: false, output }
  } catch (error) {
    const problem = error as { stdout?: string; stderr?: string }
    return { failed: true, output: `${problem.stdout ?? ''}${problem.stderr ?? ''}` }
  }
}

let folder: string | null = null
function built(html: string): string {
  folder = mkdtempSync(join(tmpdir(), 'katib-origins-'))
  writeFileSync(join(folder, 'index.html'), html)
  return folder
}
afterEach(() => {
  if (folder) rmSync(folder, { recursive: true, force: true })
  folder = null
})

describe('the hosts the studio names', () => {
  it('the files a build starts from name none the privacy page does not', () => {
    const { failed, output } = run(['--source'])
    expect(failed, output).toBe(false)
  })

  it('a page that loads a font from Google fails, with the host named', () => {
    const { failed, output } = run([
      built(
        '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />' +
          '<link href="https://fonts.googleapis.com/css2?family=Fraunces" rel="stylesheet" />',
      ),
    ])
    expect(failed).toBe(true)
    expect(output).toContain('fonts.googleapis.com')
    expect(output).toContain('fonts.gstatic.com')
  })

  it('a page that names only the studio’s own hosts passes', () => {
    const { failed, output } = run([
      built('<a href="https://katibstudio.com/en/privacy/">Privacy</a><script src="https://share.katibstudio.com/x.js"></script>'),
    ])
    expect(failed, output).toBe(false)
  })

  it('a host kept to one kind of file fails anywhere else', () => {
    // www.google.com is an XML namespace in the site's sitemap, and nothing more.
    const { failed, output } = run([built('<script src="https://www.google.com/recaptcha/api.js"></script>')])
    expect(failed).toBe(true)
    expect(output).toContain('www.google.com')
  })
})
