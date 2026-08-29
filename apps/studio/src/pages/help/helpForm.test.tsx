import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { withKbdChips } from '@/shared/KbdChip'

/**
 * The Help window's typographic form (ADR 0034 addendum 3) — the owner's own pass:
 * "different colors of texts, different sizes for no reason." The grounded fixes are
 * pinned here at the source so they cannot quietly drift back:
 * research/help-viewer-typography.md is the evidence for every line.
 */

const HERE = dirname(fileURLToPath(import.meta.url))
const helpWindow = readFileSync(resolve(HERE, 'HelpWindow.tsx'), 'utf8')
const windowCss = readFileSync(resolve(HERE, '../../shared/studioWindow.css'), 'utf8')

describe("the Help window's form holds its grounding (ADR 0034 addendum 3)", () => {
  it('the page summary is a note, not a category label — w-sub was the misapplied role', () => {
    expect(helpWindow).toContain('className="w-note hw-summary"')
    expect(helpWindow).not.toContain('w-sub hw-summary')
  })

  it('the quote bar wears a neutral hairline, never a chart-series colour', () => {
    const sourceBlock = windowCss.slice(windowCss.indexOf('.hw-source {'))
    const declarations = sourceBlock
      .slice(0, sourceBlock.indexOf('}'))
      .replace(/\/\*[\s\S]*?\*\//g, '')
    expect(declarations).toContain('border-inline-start: 2px solid var(--w-line-hairline)')
    expect(declarations).not.toContain('--w-chart')
  })

  it('prose, fact notes and fact terms all pass through the shortcut chip', () => {
    expect(helpWindow.match(/withKbdChips\(/g)?.length).toBeGreaterThanOrEqual(3)
  })
})

describe('withKbdChips (shared/KbdChip.tsx)', () => {
  it('wraps a shortcut run as a kbd chip and leaves the words alone', () => {
    const html = renderToStaticMarkup(<>{withKbdChips('Press ⌘K to search, or ⌘⇧X to strike.')}</>)
    expect(html).toContain('<kbd class="w-kbd">⌘K</kbd>')
    expect(html).toContain('<kbd class="w-kbd">⌘⇧X</kbd>')
    expect(html).toContain('Press ')
  })

  it('a trailing comma-key shortcut chips exactly one character', () => {
    const html = renderToStaticMarkup(<>{withKbdChips('Preferences is ⌘, on a Mac.')}</>)
    expect(html).toContain('<kbd class="w-kbd">⌘,</kbd>')
    expect(html).toContain(' on a Mac.')
  })

  it('text with no shortcut passes through untouched, and element nodes survive', () => {
    const plain = renderToStaticMarkup(<>{withKbdChips('No shortcuts here.')}</>)
    expect(plain).toBe('No shortcuts here.')
    const mixed = renderToStaticMarkup(
      <>{withKbdChips(['Before ', <em key="e">kept</em>, ' then ⌘S saves.'])}</>,
    )
    expect(mixed).toContain('<em>kept</em>')
    expect(mixed).toContain('<kbd class="w-kbd">⌘S</kbd>')
  })
})
