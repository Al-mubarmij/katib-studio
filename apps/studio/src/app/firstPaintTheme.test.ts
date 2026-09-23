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
 *
 * T1-8 (ADR 0235 §4): `PREFERENCES_KEY` and the shipped `DEFAULT_PREFERENCES` (theme
 * included) moved from `preferences.ts` into `shared/persistence/preferencesRecord.ts`
 * — the storage door's `preferences` member is built in `shared/persistence/
 * studioStorage.ts`, which may not import `features/` (ADR 0002), so the type and the
 * defaults it needs live in `shared/` now (that file's own header explains why).
 * `preferencesSource` reads both, concatenated, so this pin still holds across the
 * move — one fact, two files, the record `preferences.ts` re-exports from.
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
const preferencesRecordTs = readFileSync(
  resolve(HERE, '../shared/persistence/preferencesRecord.ts'),
  'utf8',
)
const preferencesSource = `${preferencesTs}\n${preferencesRecordTs}`

describe('the first paint wears the persisted theme (register F6)', () => {
  const head = indexHtml.slice(0, indexHtml.indexOf('</head>'))

  it('an inline script in <head> stamps data-theme before first paint', () => {
    expect(head).toContain('<script>')
    expect(head).toContain('document.documentElement.dataset.theme')
  })

  it('the script reads the exact key preferences.ts persists under', () => {
    const key = preferencesSource.match(/PREFERENCES_KEY = '([^']+)'/)?.[1]
    expect(key, 'preferencesRecord.ts must still declare PREFERENCES_KEY').toBeTruthy()
    expect(head).toContain(`localStorage.getItem('${key}')`)
  })

  it('the script knows the same three theme choices and the system query', () => {
    for (const choice of ['paper', 'ink', 'system']) {
      expect(preferencesSource).toContain(`'${choice}'`)
      expect(head).toContain(`'${choice}'`)
    }
    expect(head).toContain('prefers-color-scheme: dark')
  })

  it('the shipped default is Ink, in all three homes (owner ruling 2026-08-29, ADR 0034 addendum 2)', () => {
    // The pre-React stamp, the script's parse fallback, and preferencesRecord.ts's
    // default must name the SAME theme, or a fresh writer sees one theme flash into
    // another.
    expect(indexHtml).toContain('data-theme="ink"')
    expect(head).toContain("? p.theme : 'ink'")
    expect(preferencesSource).toContain("theme: 'ink',")
  })

  it('the head comment no longer promises a pre-paint dir/lang script (register F7)', () => {
    expect(indexHtml).not.toContain('before first paint, as the Deewan app does')
  })
})
