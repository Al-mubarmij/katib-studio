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
