import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

/**
 * Library front-door mobile guard (ADR 0110 Phase 2; cards per ADR 0138). The Trash row
 * is a horizontal flex row (name | hover-revealed actions); on a phone the name is
 * squeezed to a one-letter-per-line wrap and the hover-reveal is unreachable on touch.
 * This pins the three grounded fixes, each on its own gate so a wide mouse desktop
 * matches none of them (AC-1.1, AC-5.1/5.2). The PROJECT card no longer needs the
 * stack: since ADR 0138 it is a grid card, stacked by construction, and its auto-fill
 * grid collapses to one column at phone width — but its quiet ⋯ control still needs
 * the no-hover reveal, which the second test now pins by name.
 * Grounding: reference/mobile-ux-acceptance-criteria-2026-08-25.md.
 */
const HERE = dirname(fileURLToPath(import.meta.url))
const CSS = readFileSync(resolve(HERE, 'library.css'), 'utf8')

/** The brace-matched body of the first `@media` block whose prelude starts with `prelude`. */
function mediaBlock(prelude: string): string {
  const start = CSS.indexOf(prelude)
  if (start < 0) return ''
  const open = CSS.indexOf('{', start)
  let depth = 0
  for (let i = open; i < CSS.length; i++) {
    if (CSS[i] === '{') depth++
    else if (CSS[i] === '}') {
      depth--
      if (depth === 0) return CSS.slice(open, i + 1)
    }
  }
  return ''
}

describe('library front door on a phone (ADR 0110 Phase 2)', () => {
  it('stacks the Trash row — title over actions — at compact width', () => {
    const block = mediaBlock('@media (width < 37.5rem), (height < 30rem) {')
    expect(block).toContain('flex-direction: column')
    expect(block).toContain('.doc-row')
  })

  it('reveals the quiet actions on narrow OR touch, where there is no hover', () => {
    const block = mediaBlock('@media (width < 37.5rem), (height < 30rem), (pointer: coarse)')
    expect(block).toMatch(/opacity:\s*1/)
    expect(block).toMatch(/pointer-events:\s*auto/)
    // Both quiet families by name: the Trash row's actions AND the card's ⋯ control.
    expect(block).toContain('.doc-actions')
    expect(block).toContain('.project-actions .icon-btn')
  })

  it('grows tap targets to the 44px shared token on a coarse pointer', () => {
    const block = mediaBlock('@media (pointer: coarse) {')
    expect(block).toMatch(/min-block-size:\s*var\(--w-touch-target\)/)
    expect(block).toMatch(/min-inline-size:\s*var\(--w-touch-target\)/)
  })
})
