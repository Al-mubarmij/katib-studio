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

    expect(markup).toContain('<bdi class="isolate-auto search-result__section">مقدمة 2026</bdi>')
    expect(markup).toContain('⁧إِنْسَان ۲٠۲٦⁩')
  })
})
