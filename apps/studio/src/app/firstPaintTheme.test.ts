/**
 * The pre-paint theme stamp (register F6, ADR 0034 addendum): index.html carries an
 * inline head script that re-stamps `data-theme` from the persisted preference BEFORE
 * first paint, so a dark-theme writer never sees a paper-coloured flash while React
 * mounts. jsdom never loads index.html, so the mechanism is pinned the way the records
 * guard pins its files: by reading the source. What is asserted is the cross-file
 * contract — the script exists in <head>, reads the SAME localStorage key
 * preferences.ts writes, knows the same three theme choices, and resolves `system`
 * from the same media query — because a silent key or name drift between the two
 * files would bring the flash back with every test still green.
 */
import { readFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const HERE = dirname(fileURLToPath(import.meta.url))
const indexHtml = readFileSync(resolve(HERE, '../../index.html'), 'utf8')
const preferencesTs = readFileSync(
  resolve(HERE, '../features/preferences/preferences.ts'),
  'utf8',
)

describe('the first paint wears the persisted theme (register F6)', () => {
  const head = indexHtml.slice(0, indexHtml.indexOf('</head>'))

  it('an inline script in <head> stamps data-theme before first paint', () => {
    expect(head).toContain('<script>')
    expect(head).toContain('document.documentElement.dataset.theme')
  })

  it('the script reads the exact key preferences.ts persists under', () => {
    const key = preferencesTs.match(/PREFERENCES_KEY = '([^']+)'/)?.[1]
    expect(key, 'preferences.ts must still declare PREFERENCES_KEY').toBeTruthy()
    expect(head).toContain(`localStorage.getItem('${key}')`)
  })

  it('the script knows the same three theme choices and the system query', () => {
    for (const choice of ['paper', 'ink', 'system']) {
      expect(preferencesTs).toContain(`'${choice}'`)
      expect(head).toContain(`'${choice}'`)
    }
    expect(head).toContain('prefers-color-scheme: dark')
  })

  it('the shipped default is Ink, in all three homes (owner ruling 2026-08-29, ADR 0034 addendum 2)', () => {
    // The pre-React stamp, the script's parse fallback, and preferences.ts's default
    // must name the SAME theme, or a fresh writer sees one theme flash into another.
    expect(indexHtml).toContain('data-theme="ink"')
    expect(head).toContain("? p.theme : 'ink'")
    expect(preferencesTs).toContain("theme: 'ink',")
  })

  it('the head comment no longer promises a pre-paint dir/lang script (register F7)', () => {
    expect(indexHtml).not.toContain('before first paint, as the Deewan app does')
  })
})
