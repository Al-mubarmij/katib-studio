import { readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { chromeCount, formatRuntime, formatTickerReadout, toNumerals } from '@katib/core'

// A guard that reads the source tree takes a few seconds when other work shares the
// machine; this file alone gets the longer limit (the fileMenuNamesAndGroups idiom).
vi.setConfig({ testTimeout: 30_000 })

/**
 * ONE RULE FOR THE CHROME'S DIGITS (ADR 0243 §4).
 *
 * The chrome counted in two ways: `'en-US'` in the Inspector and the status bar, and the
 * browser's own locale in the prompter, version history and a derived document's line.
 * On a machine set to Arabic the second prints Arabic-Indic digits inside English words,
 * one pane away from the first's Western ones. The rule is Western digits, en-US, every
 * time the chrome counts, through `chromeCount`; the writer's own outputs keep the
 * hand-off's Numerals choice.
 */

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '../../../..')
const ROOTS = ['apps/studio/src', 'packages/core/src', 'packages/ui/src']

/**
 * Calls that print in the machine's locale or in en-US without going through
 * `chromeCount`, each kept for its reason. Dates are not counts: the rule names counts.
 */
const KEPT: { file: string; call: string; why: string }[] = [
  { file: 'packages/core/src/numerals.ts', call: "count.toLocaleString('en-US')", why: 'chromeCount itself, the one place the rule is written' },
  {
    file: 'packages/core/src/publish.ts',
    call: "cap.max.toLocaleString('en-US')",
    why: 'the hand-off packet: the writer\'s output, whose digits the Numerals choice then maps (localizeDigits)',
  },
  { file: 'apps/studio/src/shared/persistence/backupFolderStore.ts', call: 'time.toLocaleString()', why: 'a date, not a count' },
  { file: 'apps/studio/src/pages/editor/LineageLine.tsx', call: 'date.toLocaleString()', why: 'a date, not a count' },
  { file: 'apps/studio/src/pages/editor/EditorPage.tsx', call: 'Date(backedUpAt).toLocaleString()', why: 'a date, not a count' },
]

/** `x.toLocaleString()`, `x.toLocaleString(undefined)` or `x.toLocaleString('en-US')`. */
const BARE_OR_EN_US = /[\w.()[\]]*\.toLocaleString\(\s*(?:'en-US'|"en-US"|undefined)?\s*\)/g

function sourceFiles(dir: string): string[] {
  const out: string[] = []
  for (const name of readdirSync(dir)) {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) out.push(...sourceFiles(path))
    else if (/\.(ts|tsx)$/.test(name) && !/\.(test|spec)\.tsx?$/.test(name)) out.push(path)
  }
  return out
}

describe('the chrome counts in one way (ADR 0243 §4)', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('prints Western digits with en-US grouping on a machine set to Arabic', () => {
    // A browser whose own locale writes Arabic-Indic digits: every call that names no
    // locale gets them, exactly as `ar-EG` would give.
    vi.spyOn(Number.prototype, 'toLocaleString').mockImplementation(function (
      this: number,
      locales?: Intl.LocalesArgument,
      options?: Intl.NumberFormatOptions,
    ) {
      const western = new Intl.NumberFormat(locales ?? 'en-US', options).format(this)
      return locales === undefined ? toNumerals(western, 'arab') : western
    })
    expect((1200).toLocaleString()).toBe('١,٢٠٠')
    expect(chromeCount(1200)).toBe('1,200')
    expect(formatRuntime(14200, 59)).toBe('14,200 words · 59 min')
    expect(formatTickerReadout(1200, 8, 'read-min')).toMatch(/^1,200 words/)
  })

  it('no source counts in the machine\'s locale or spells the rule out again', () => {
    const found: string[] = []
    const kept = new Set<string>()
    for (const root of ROOTS) {
      for (const path of sourceFiles(join(REPO, root))) {
        const file = relative(REPO, path)
        const text = readFileSync(path, 'utf8')
        for (const match of text.matchAll(BARE_OR_EN_US)) {
          const call = match[0]
          const allowed = KEPT.find((row) => row.file === file && call.endsWith(row.call))
          if (allowed) kept.add(`${allowed.file} ${allowed.call}`)
          else found.push(`${file}: ${call}`)
        }
      }
    }
    expect(found, 'print a count through chromeCount (ADR 0243 §4), or keep the call here with its reason').toEqual([])
    // A kept row that no longer matches anything is a licence nothing needs.
    expect(KEPT.filter((row) => !kept.has(`${row.file} ${row.call}`)).map((row) => `${row.file} ${row.call}`)).toEqual([])
  })
})
