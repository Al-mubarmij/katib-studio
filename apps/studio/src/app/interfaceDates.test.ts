import { readdirSync, readFileSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { describe, expect, it, vi } from 'vitest'

// It reads the whole source tree (`titleAttribute.test.ts` has the reason for the longer limit).
vi.setConfig({ testTimeout: 30_000 })

/**
 * ONE HOME FOR THE INTERFACE'S DATES (ADR 0243 §4). A date formatted with no locale takes the
 * browser's, so an Arabic browser wrote Arabic digits into an English interface in fifteen places,
 * and "5 min ago" was written three times. In the app a date is `shared/when.ts`'s; in core and the
 * packs, which write the files too, it names its locale.
 */
const ROOT = resolve(__dirname, '../../../..')
const HOME = 'apps/studio/src/shared/when.ts'

const sources = (folder: string): string[] =>
  readdirSync(join(ROOT, folder), { recursive: true, encoding: 'utf8' })
    .filter((file) => /\.tsx?$/.test(file) && !/\.test\.tsx?$/.test(file))
    .map((file) => relative(ROOT, join(ROOT, folder, file)))

const code = (file: string) => readFileSync(join(ROOT, file), 'utf8').replace(/\/\*[\s\S]*?\*\/|(?<=^|\s)\/\/.*$/gm, '')

describe('the interface’s dates', () => {
  it('are formatted in one place in the app', () => {
    const own = /\.toLocale(?:Date|Time)?String\(|Intl\.(?:DateTime|RelativeTime|Number)Format/
    expect(sources('apps/studio/src').filter((file) => file !== HOME && own.test(code(file)))).toEqual([])
  })

  it('name their locale in core and the packs', () => {
    const none = /\.toLocale(?:Date|Time)?String\(\s*(?:\)|\[\]|undefined)|\? '\w+' : \[\]/
    const found = ['packages/core/src', 'packages/packs/src'].flatMap(sources).filter((file) => none.test(code(file)))
    expect(found).toEqual([])
  })
})
