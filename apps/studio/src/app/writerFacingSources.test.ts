/** What a pack or the pace says to a writer names no file or decision of the studio's own records. */
import { describe, expect, it } from 'vitest'
import * as core from '@katib/core'
import * as packs from '@katib/packs'

/** Every string held anywhere in a value. */
function stringsIn(value: unknown, seen = new Set<unknown>()): string[] {
  if (typeof value === 'string') return [value]
  if (typeof value !== 'object' || value === null || seen.has(value)) return []
  seen.add(value)
  return Object.values(value).flatMap((held) => stringsIn(held, seen))
}

describe('the words a writer reads', () => {
  it.each([['core', core], ['packs', packs]] as const)('%s names no record of the studio’s', (_, from) => {
    const said = stringsIn({ ...from })
    expect(said.length).toBeGreaterThan(50)
    expect(said.filter((text) => /\bADR \d{4}|\bresearch\/|\breference\/|docs\/studio/.test(text))).toEqual([])
  })
})
