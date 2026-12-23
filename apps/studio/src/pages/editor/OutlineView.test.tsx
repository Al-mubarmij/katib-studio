import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { createDocument, type Format, type StudioDocument } from '@katib/core'
import { OutlineView } from './OutlineView'
import { withColumnMoved, withColumnWidth } from './outlineArrange'
import {
  defaultOutlineLayout,
  parseOutlineLayout,
  withColumnShown,
  OUTLINE_WIDTH_MAX,
  type OutlineLayout,
  type OutlineSort,
} from './outlineColumns'

/**
 * The Outline (ADR 0250): the columns it draws, the facts in them, and the layout the writer
 * keeps. The clicks, the drags and the keyboard are walked in a real browser
 * (`e2e/outline.spec.ts`).
 */
const format = (over: Partial<Format> = {}): Format => ({
  id: 'custom',
  family: 'test',
  label: 'Custom',
  lengthUnit: 'words',
  editorSurface: 'prose',
  structureTemplate: [{ role: 'opening', label: 'Custom Opening' }],
  timelineLanes: [],
  previewLenses: [],
  shipPresets: [],
  repurposeTargets: [],
  methodTags: [],
  ...over,
})

const NOW = '2026-09-27T00:00:00.000Z'
const doc: StudioDocument = {
  ...createDocument(format()),
  sections: [
    { id: 's1', role: 'opening', title: 'First', body: 'One two three. And more after it.', threads: ['water'] },
    { id: 's2', title: 'Second', body: 'Just two' },
    { id: 's3', title: '', body: '' },
  ],
  materials: [{ id: 'm1', title: 'Field notes', sources: [], body: 'Notes.' }],
  links: [{ id: 'l1', materialId: 'm1', sectionId: 's1', createdAt: NOW }],
}

function outline(options: { layout?: OutlineLayout; sort?: OutlineSort | null; fmt?: Format } = {}): HTMLElement {
  const host = document.createElement('div')
  host.innerHTML = renderToStaticMarkup(
    <OutlineView
      document={doc}
      format={options.fmt ?? format()}
      marker={(section) => (section.role === 'opening' ? 'Custom Opening' : '')}
      tempo={150}
      settings={{
        layout: options.layout ?? defaultOutlineLayout(),
        onLayoutChange: () => undefined,
        sort: options.sort ?? null,
        onSortChange: () => undefined,
        length: '12 words',
        onColumnMenu: () => undefined,
      }}
      onPick={() => undefined}
    />,
  )
  return host
}

const headers = (host: HTMLElement) => [...host.querySelectorAll('thead th')].map((th) => th.textContent)
const column = (host: HTMLElement, at: number) =>
  [...host.querySelectorAll('tbody tr')].map((row) => row.children[at]?.textContent ?? '')

describe('the Outline (ADR 0250)', () => {
  it('draws Title, Opening line, Words and Source by default', () => {
    expect(headers(outline())).toEqual(['Title', 'Opening line', 'Words', 'Source'])
  })

  it('writes each section as a row: its role and title, its opening line or "empty", its words, its sources', () => {
    const host = outline()
    expect(column(host, 0)).toEqual(['Custom OpeningFirst', 'Second', 'Untitled section'])
    expect(column(host, 1)).toEqual(['One two three.', 'Just two', 'empty'])
    expect(column(host, 2)).toEqual(['7', '2', '0'])
    expect(column(host, 3)).toEqual(['Field notes', 'No source linked', 'No source linked'])
  })

  it('leads its head line with the length figure, then how many sections rest on a source', () => {
    expect(outline().querySelector('.ed-outline-head')?.textContent).toBe('12 words · 1 of 3 sections linked to a source')
  })

  it('offers the three filters, the whole list first', () => {
    const options = [...outline().querySelectorAll('select option')].map((option) => option.textContent)
    expect(options).toEqual(['All sections', 'Linked to a source', 'No source linked'])
  })

  it('draws Runtime only for a spoken format, and Keywords only for a format with the lane', () => {
    const all = defaultOutlineLayout()
    const ticked = withColumnShown(withColumnShown(all, 'runtime', true), 'keywords', true)
    expect(headers(outline({ layout: ticked }))).toEqual(['Title', 'Opening line', 'Words', 'Source'])
    const spoken = format({ lengthUnit: 'run-min', editorSurface: 'teleprompter', timelineLanes: ['threads'] })
    const host = outline({ layout: ticked, fmt: spoken })
    expect(headers(host)).toEqual(['Title', 'Opening line', 'Words', 'Runtime', 'Source', 'Keywords'])
    expect(column(host, 5)).toEqual(['water', '', ''])
  })

  it('sorts the rows it shows by a column, marking the header, and puts the page order back with no sort', () => {
    const host = outline({ sort: { column: 'words', direction: 'ascending' } })
    expect(column(host, 0)).toEqual(['Untitled section', 'Second', 'Custom OpeningFirst'])
    expect(host.querySelector('th[aria-sort]')?.getAttribute('aria-sort')).toBe('ascending')
    expect(host.querySelector('th[aria-sort]')?.textContent).toBe('Words')
    const down = outline({ sort: { column: 'words', direction: 'descending' } })
    expect(column(down, 0)).toEqual(['Custom OpeningFirst', 'Second', 'Untitled section'])
    expect(outline().querySelector('th[aria-sort]')).toBeNull()
  })

  it('names every divider but the Opening line’s, which takes the rest of the row', () => {
    const names = [...outline().querySelectorAll('[role="separator"]')].map((node) => node.getAttribute('aria-label'))
    expect(names).toEqual(['Resize Title', 'Resize Words', 'Resize Source'])
    // Without the Opening line, the last column takes the rest, and it has no divider.
    const without = withColumnShown(defaultOutlineLayout(), 'opening', false)
    const rest = [...outline({ layout: without }).querySelectorAll('[role="separator"]')].map((node) => node.getAttribute('aria-label'))
    expect(rest).toEqual(['Resize Title', 'Resize Words'])
  })

  it('says so when the page has no sections', () => {
    const empty = { ...doc, sections: [] }
    const host = document.createElement('div')
    host.innerHTML = renderToStaticMarkup(
      <OutlineView
        document={empty}
        format={format()}
        marker={() => ''}
        tempo={150}
        settings={{
          layout: defaultOutlineLayout(),
          onLayoutChange: () => undefined,
          sort: null,
          onSortChange: () => undefined,
          length: '0 words',
          onColumnMenu: () => undefined,
        }}
        onPick={() => undefined}
      />,
    )
    expect(host.textContent).toBe('This page has no sections yet.')
  })
})

describe('the Outline’s layout, one studio-wide preference', () => {
  it('keeps Title first and shown whatever is stored', () => {
    const layout = parseOutlineLayout(JSON.stringify({ order: ['words', 'title', 'nonsense'], shown: ['words'] }))
    expect(layout.order[0]).toBe('title')
    expect(layout.order.slice(0, 2)).toEqual(['title', 'words'])
    expect(layout.order).toHaveLength(7)
    expect(layout.shown).toEqual(['title', 'words'])
  })

  it('falls back to the default on anything broken, never throwing', () => {
    expect(parseOutlineLayout('{not json')).toEqual(defaultOutlineLayout())
    expect(parseOutlineLayout('null')).toEqual(defaultOutlineLayout())
    expect(parseOutlineLayout(null)).toEqual(defaultOutlineLayout())
  })

  it('moves a column, never Title and never before it', () => {
    const moved = withColumnMoved(defaultOutlineLayout(), 'source', 'opening')
    expect(moved.order).toEqual(['title', 'source', 'opening', 'words', 'runtime', 'read', 'keywords'])
    expect(withColumnMoved(moved, 'words', 'title')).toBe(moved)
    expect(withColumnMoved(moved, 'title', null)).toBe(moved)
    expect(withColumnMoved(moved, 'opening', null).order.at(-1)).toBe('opening')
  })

  it('never takes Title off, and holds a width inside its bounds', () => {
    const layout = defaultOutlineLayout()
    expect(withColumnShown(layout, 'title', false)).toBe(layout)
    expect(withColumnWidth(layout, 'words', 5000).widths.words).toBe(OUTLINE_WIDTH_MAX)
    expect(parseOutlineLayout(JSON.stringify({ widths: { words: 12 } })).widths.words).toBe(64)
  })
})
