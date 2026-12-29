/**
 * A LINE UNDER THE POINTER IS DRAWN (ADR 0259 point 7). A long list leaves out the lines that are out of sight
 * (`content-visibility: auto`). WebKit draws a line that has the focus without asking whether it is in sight, so as
 * a press takes the focus from it, it is left out for a moment, and a quick press beside its words ends on nothing.
 * Under the pointer such a line is always drawn. `e2e/lastDay.spec.ts` lost "Put back" to it 3 times in 40.
 */
import { globSync, readFileSync } from 'node:fs'
import { expect, it } from 'vitest'

const sheets = globSync('src/**/*.css').map((path) => ({ path, css: readFileSync(path, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '') }))
const saying = (css: string, value: string) => [...css.matchAll(new RegExp(`([^{}]+)\\{[^{}]*content-visibility: ${value}`, 'g'))].map(([, selector = '']) => selector.trim())

it('every line that is left out while out of sight is drawn under the pointer', () => {
  const left = sheets.flatMap(({ path, css }) => saying(css, 'auto').map((line) => ({ path, line, drawn: saying(css, 'visible').includes(`${line}:hover`) })))
  expect(left.length).toBeGreaterThan(4)
  expect(left.filter(({ drawn }) => !drawn)).toEqual([])
})
