import { readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { readBroughtList } from '@katib/core/broughtList'

const REFERENCE = resolve(process.cwd(), '../../docs/studio/reference')
const read = (path: string) => readFileSync(join(REFERENCE, path), 'utf8')
const sample = (name: string) => readBroughtList(read(`two-instruments-design-2026-12-27/trial/samples/${name}`))
const kept = (raw: string) => readBroughtList(raw).lines.filter(({ aside }) => !aside)

/**
 * THE LISTS PEOPLE HAVE (ADR 0261): the design's own samples and the three real ones, read as they come.
 * What each rule does by itself is `broughtList.test.ts`'s in core.
 */

/** The three real lists of the approved page: a hundred headlines each. */
const page = read('pains-and-ideas-2026-12-27/count-it-yourself.html')
const from = page.indexOf('const SAMPLES=') + 'const SAMPLES='.length
const REAL = JSON.parse(page.slice(from, page.indexOf('</script>', from)).trim().replace(/;$/, '')) as { nm: string; i: { t: string; s: string; u: string }[] }[]

it('leaves none of a real list out', () => {
  for (const { nm, i } of REAL) expect(kept(i.map(({ t }) => t).join('\n')).length, nm).toBe(i.length)
})

describe('a page copied whole', () => {
  it('leaves the page round the headlines out, each line in its place', () => {
    const { lines } = sample('copied-page-en.txt')
    expect(lines.filter(({ aside }) => !aside).map(({ text }) => text)).toEqual([
      'Aid convoy reaches El Fasher after three weeks on the road',
      '“We walked for nine days”: families arrive at the Chad border',
      'Aid trucks reach El Fasher after three-week journey',
      'Who is paying for the war in Sudan?',
    ])
    expect(lines.slice(0, 7).map(({ text, aside }) => [text, aside ?? false])).toEqual([
      ['Google News', true],
      ['Search', true],
      ['Sudan', true],
      ['Top stories', true],
      ['BBC', true],
      ['More', true],
      ['Aid convoy reaches El Fasher after three weeks on the road', false],
    ])
    expect(sample('copied-page-ar.txt').lines.filter(({ aside }) => !aside).length).toBeGreaterThan(1)
  })

  it('finds the real headlines in the three real lists set out as a page', () => {
    const found = REAL.map(({ i }) => {
      const real = new Set(i.map(({ t }) => t.trim()))
      const lines = kept(i.flatMap(({ s, t }) => [s, 'More', t, '3 hours ago']).join('\n'))
      return [lines.filter(({ text }) => real.has(text)).length, lines.filter(({ text }) => !real.has(text)).length]
    })
    // What the design measured: a hundred, a hundred and ninety-nine, with seven, two and one of noise.
    expect(found).toEqual([[100, 7], [100, 2], [99, 1]])
  })
})

it('reads a file from Excel in Arabic and a feed', () => {
  expect(sample('menus-ar.csv').lines).toEqual([
      { text: 'الطبق', from: 'المطعم', aside: true },
      { text: 'فول بالجبنة', from: 'مطعم الركن' },
      { text: 'كسرة; بملاح', from: 'بيت خالتي' },
      { text: 'فول بالزيت', from: 'مطعم الركن' },
      { text: 'أقاشي دجاج', from: 'شواية النيل' },
    ])
  expect(sample('headlines.rss')).toEqual({
      name: 'Sudan',
      lines: [
        { text: 'Aid convoy reaches El Fasher', from: 'BBC', address: 'https://example.org/1' },
        { text: 'من يمول الحرب؟', from: 'العربية', address: 'https://example.org/2' },
      ],
    })
})
