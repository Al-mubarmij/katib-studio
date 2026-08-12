import { type SearchHit } from '@katib/core'
import { Bidi } from '@katib/ui'

interface SearchResultsProps {
  query: string
  hits: SearchHit[]
  isSearching: boolean
  onOpen: (id: string) => void
}

/**
 * Results for the "search all your writing" box (library-format's sibling: the
 * library's normal New/Documents view is swapped for this while a query is active).
 */
export function SearchResults({ query, hits, isSearching, onOpen }: SearchResultsProps) {
  if (isSearching) {
    return <p className="library-status">Searching…</p>
  }

  if (hits.length === 0) {
    return (
      <p className="library-empty">
        No matches for <Bidi>{query}</Bidi>
      </p>
    )
  }

  return (
    <ul className="search-results" aria-label={`Search results for ${query}`}>
      {hits.map((hit, index) => (
        <li key={`${hit.docId}-${hit.sectionId}-${index}`} className="search-result">
          <button type="button" className="search-result__btn" onClick={() => onOpen(hit.docId)}>
            <span className="search-result__doc">
              <Bidi>{hit.docTitle}</Bidi>
            </span>
            <span className="search-result__section">{hit.sectionTitle}</span>
            <span className="search-result__snippet">
              <Bidi>{hit.snippet}</Bidi>
            </span>
          </button>
        </li>
      ))}
    </ul>
  )
}
