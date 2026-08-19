import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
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
    expect(section?.tagName).toBe('BDI')
    expect(section?.classList.contains('isolate-auto')).toBe(true)
    expect(section?.textContent).toBe('مقدمة 2026')
    expect(markup).toContain('⁧إِنْسَان ۲٠۲٦⁩')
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
