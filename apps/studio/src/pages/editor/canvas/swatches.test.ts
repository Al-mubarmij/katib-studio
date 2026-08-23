/**
 * WHICH SWATCH A PRESS APPLIES (F5) — one rule, and it must reach real studio paint.
 *
 * The defect this file exists for: `Edit ▸ Highlight` and `Edit ▸ Text colour` reached
 * `toggleFormatMark(kind)` with NO value, so the mark was created with the schema's
 * empty-string default. `markClassName` then produced `w-mark-highlight` — no swatch
 * suffix — which matches NO rule in `marks.css`, so a `<mark>` fell through to the
 * browser's own default background: yellow. ADR 0035 §2 says in terms that this studio
 * has no yellow, and ADR 0004 forbids storing a value nobody can later name.
 *
 * So the tests below are not only about the fallback order. The load-bearing one reads
 * `marks.css` itself and asserts that every swatch this rule can ever return has a real
 * rule behind it — the same technique `marks.priority.test.ts` uses, and the only kind
 * of test that can see "the class exists but nothing paints it".
 */
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  DEFAULT_HIGHLIGHT,
  DEFAULT_TEXT_COLOR,
  markClassName,
  swatchesFor,
  TEXT_MARK_KINDS,
} from '@katib/core'
import { swatchToApply } from './swatches'

const marksCss = readFileSync(
  resolve(process.cwd(), 'src/pages/editor/canvas/marks.css'),
  'utf8',
).replace(/\/\*[\s\S]*?\*\//g, '')

const canvasCss = readFileSync(
  resolve(process.cwd(), 'src/pages/editor/canvas/canvas.css'),
  'utf8',
).replace(/\/\*[\s\S]*?\*\//g, '')

/** The two kinds that carry a value at all (ADR 0035 §2). */
const VALUED = TEXT_MARK_KINDS.filter((kind) => swatchesFor(kind).length > 0)
const PLAIN = TEXT_MARK_KINDS.filter((kind) => swatchesFor(kind).length === 0)

describe('the swatch a plain press applies', () => {
  it('falls back the way Word does: the mark on the words, then last used, then the default', () => {
    // 1. Nothing anywhere — the pack's own default.
    expect(swatchToApply('highlight', [], {})).toBe(DEFAULT_HIGHLIGHT)
    expect(swatchToApply('color', [], {})).toBe(DEFAULT_TEXT_COLOR)

    // 2. The writer picked one earlier — repeat it.
    expect(swatchToApply('highlight', [], { highlight: 'teal' })).toBe('teal')

    // 3. A mark is already on these words — return THAT, so the next press takes it off
    //    instead of quietly swapping the colour.
    expect(
      swatchToApply('highlight', [{ kind: 'highlight', value: 'purple' }], { highlight: 'teal' }),
    ).toBe('purple')
  })

  it('answers nothing for the value-less marks (bold, italic, underline, strikethrough, emphasis)', () => {
    for (const kind of PLAIN) {
      expect(swatchToApply(kind, [], {})).toBeUndefined()
      expect(swatchToApply(kind, [{ kind }], { highlight: 'teal' })).toBeUndefined()
    }
    expect(PLAIN).toEqual(['bold', 'italic', 'underline', 'strikethrough', 'emphasis'])
  })

  it('never answers an EMPTY value for a valued kind — the menu-route defect itself', () => {
    // Every route now resolves through this function, so if it can ever return '' or
    // undefined for a valued kind, the mark goes to storage unnamed and paints the
    // browser default. The old `Edit ▸ Highlight` did exactly that.
    const memories = [{}, { highlight: 'blue' }, { color: 'teal' }, { highlight: '' }]
    for (const kind of VALUED) {
      for (const lastSwatch of memories) {
        const applied = swatchToApply(kind, [], lastSwatch)
        expect(applied).toBeTruthy()
        // …and it is always one the pack actually declares, never free text.
        expect(swatchesFor(kind).map((swatch) => swatch.id)).toContain(applied)
      }
    }
  })

  it('resolves to a class the stylesheet really paints, in every reachable case', () => {
    // THE GUARD. A resolved swatch must have a rule in `marks.css`; the bare
    // `w-mark-highlight` / `w-mark-color` classes the old menu route produced have none,
    // which is why `<mark>` went yellow and `<span>` did nothing at all.
    for (const kind of VALUED) {
      for (const swatch of swatchesFor(kind)) {
        const applied = swatchToApply(kind, [{ kind, value: swatch.id }], {})
        const className = markClassName({ kind, start: 0, end: 0, value: applied })
        expect(className).toBe(`w-mark-${kind}-${swatch.id}`)
        expect(marksCss).toContain(`.${className}`)
      }
      // And the default, which is what a first-ever press applies.
      const fallback = markClassName({ kind, start: 0, end: 0, value: swatchToApply(kind, [], {}) })
      expect(marksCss).toContain(`.${fallback}`)
    }
  })

  it('proves the unsuffixed class really is unpainted, so the guard above is not vacuous', () => {
    // A positive control for the negative claim: these are the exact strings the broken
    // menu route produced, and the point is that the stylesheet does NOT declare them.
    for (const kind of VALUED) {
      const bare = markClassName({ kind, start: 0, end: 0 })
      expect(bare).toBe(`w-mark-${kind}`)
      // No rule targets the bare class on its own (a suffixed `.w-mark-highlight-green`
      // contains it as a substring, so match the selector's own boundary).
      expect(marksCss).not.toMatch(new RegExp(`\\.${bare}(?![-\\w])`))
    }
  })

  /*
   * ADR 0048 addendum: the dropdown became a swatch GRID of coloured chips, and the wide
   * half's own icon previews the colour it is about to apply. Both reuse ONE new class,
   * `.pc-swatch-chip`, painted per swatch id through the SAME `w-mark-{kind}-{id}`
   * ancestor class the applied mark itself carries — so the same "the class exists but
   * nothing paints it" hazard `marksCss` is already guarded against above gets the same
   * guard for `canvas.css`'s own chip table.
   */
  it('the swatch grid paints a real chip for every reachable swatch — no unpainted id', () => {
    for (const kind of VALUED) {
      for (const swatch of swatchesFor(kind)) {
        const className = `w-mark-${kind}-${swatch.id}`
        expect(canvasCss).toMatch(
          new RegExp(`\\.${className}\\s+\\.pc-swatch-chip\\s*{[^}]*background-color`),
        )
      }
    }
  })

  it('the dropdown is a GRID — rows and columns — never the old single-column list', () => {
    expect(canvasCss).toMatch(/\.pc-swatches\s*{[^}]*display:\s*grid/)
    expect(canvasCss).not.toMatch(/\.pc-swatches\s*{[^}]*flex-direction:\s*column/)
  })
})
