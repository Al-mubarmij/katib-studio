import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { searchDocuments } from '@katib/core'
import { SearchResults } from './SearchResults'

describe('SearchResults direction isolation', () => {
  it('isolates Arabic and mixed-direction titles and preserves the original snippet', () => {
    const markup = renderToStaticMarkup(
      <SearchResults
        query="انسان 2026"
        hits={[
          {
            docId: 'doc',
            docTitle: 'نص English',
            sectionId: 'section',
            sectionTitle: 'مقدمة 2026',
            snippet: '…⁧إِنْسَان ۲٠۲٦⁩…',
            way: 'rtl',
          },
        ]}
        isSearching={false}
        onOpen={() => undefined}
      />,
    )

    // Assert on the class that carries the MEANING (bidi isolation), not the whole
    // attribute — a role class (`w-stamp`, `w-stamp--accent`) joining this element for
    // typography reasons is not this test's concern and should not break it.
    const container = document.createElement('div')
    container.innerHTML = markup
    const section = container.querySelector('.search-result__section')
    expect(section?.getAttribute('dir')).toBe('rtl')
    expect(section?.textContent).toBe('مقدمة 2026')
    expect(container.querySelector('.search-result__snippet')?.textContent).toBe('…⁧إِنْسَان ۲٠۲٦⁩…')
  })
})

describe('a line of an English page that quotes the Arabic looked for', () => {
  const [hit] = searchDocuments([{ id: 'en', formatId: 'format.long-video', status: 'draft', createdAt: '2026-12-30T00:00:00.000Z', updatedAt: '2026-12-30T00:00:00.000Z', title: 'Script', sections: [{ id: 's', title: 'Hook', body: 'The town lost 3,200 homes: “ارتفع النهر مقدار الثلث ونصف الثلث.” Then he left it to the river and went home for good.\nفيضان' }] }], 'إرتفع')
  it('runs as its page does, with the word that was found set apart', () => {
    const container = document.createElement('div')
    container.innerHTML = renderToStaticMarkup(<SearchResults query="إرتفع" hits={[hit!]} isSearching={false} onOpen={() => undefined} />)
    expect(container.querySelector('.search-result__btn')?.getAttribute('dir')).toBe('ltr')
    const line = container.querySelector('.search-result__snippet')!
    expect(line.getAttribute('dir')).toBe('ltr')
    expect(line.textContent).toBe(hit!.snippet)
    expect([...line.querySelectorAll('bdi')].map((one) => [one.textContent, one.dir])).toEqual([['ارتفع', 'rtl']])
  })
})

describe('SearchResults announces what changed', () => {
  const render = (props: Partial<Parameters<typeof SearchResults>[0]> = {}) => {
    const markup = renderToStaticMarkup(
      <SearchResults query="draft" hits={[]} isSearching={false} onOpen={() => undefined} {...props} />,
    )
    const container = document.createElement('div')
    container.innerHTML = markup
    return container
  }

  it('announces "Searching…" while a query is running', () => {
    const container = render({ isSearching: true })
    const live = container.querySelector('[aria-live="polite"]')
    expect(live?.textContent).toBe('Searching…')
  })

  it('announces no matches for an empty result', () => {
    const container = render({ hits: [] })
    const live = container.querySelector('[aria-live="polite"]')
    expect(live?.textContent).toContain('No matches for')
  })

  it('announces the match count once results land', () => {
    const container = render({
      hits: [
        {
          docId: 'doc',
          docTitle: 'Draft one',
          sectionId: 'section',
          sectionTitle: 'Opening',
          snippet: 'a draft snippet',
          way: 'ltr',
        },
      ],
    })
    const live = container.querySelector('[aria-live="polite"]')
    expect(live?.textContent).toContain('1 match for')
    // The list itself still renders inside the live region, so a screen reader that
    // reads the region's new content also reaches the results, not just the count.
    expect(live?.querySelector('.search-results')).not.toBeNull()
  })
})
