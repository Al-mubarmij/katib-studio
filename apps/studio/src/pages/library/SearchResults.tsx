import { type SearchHit } from '@katib/core'
import { Bidi, sideOf, Words } from '@katib/ui'
import { Found } from '@/shared/FactsDot'
import { FailedLine } from '@/shared/NoticeToast'

interface SearchResultsProps {
  query: string
  hits: readonly SearchHit[]
  /** Why the documents could not be searched, said in the status line's place (ADR 0237 C-4;
   *  `notices-that-pass.md` step 6: the error where the act was made), or null. */
  failure?: string | null
  isSearching: boolean
  onOpen: (id: string) => void
  /**
   * Which project a hit's document sits in, for the small trailing note on each row.
   * Left out when the writer has only one project — the same word on every line tells
   * nobody anything.
   */
  projectNameOf?: (docId: string) => string | null
}

/**
 * Results for the "search all your writing" box (library-format's sibling: the
 * library's normal New/Documents view is swapped for this while a query is active).
 *
 * Search is GLOBAL and stays global: it reads every document in the library,
 * whichever project it is filed under. Projects group the shelves, they never narrow
 * the question "have I written this before?" (surface brief 003).
 */
export function SearchResults({
  query,
  hits,
  failure = null,
  isSearching,
  onOpen,
  projectNameOf,
}: SearchResultsProps) {
  if (isSearching) {
    return (
      <p className="library-status" aria-live="polite">
        Searching…
      </p>
    )
  }

  // The status line says the search could not run, in the loud note a field's error takes.
  const failed = failure !== null && <FailedLine why={failure} className="library-status" />

  if (hits.length === 0) {
    if (failed) return failed
    return (
      <p className="w-empty library-empty" aria-live="polite">
        No matches for <Bidi>{query}</Bidi>
      </p>
    )
  }

  return (
    <div aria-live="polite">
      {failed || (
        <p className="w-meta library-status">
          {hits.length} {hits.length === 1 ? 'match' : 'matches'} for <Bidi>{query}</Bidi>
        </p>
      )}
      <ul className="search-results" aria-label={`Search results for ${query}`}>
        {hits.map((hit, index) => (
          <li key={`${hit.docId}-${hit.sectionId}-${index}`} className="search-result">
            <button type="button" className="search-result__btn" dir={hit.way === 'ltr' ? 'ltr' : sideOf([hit.docTitle, hit.snippet])} onClick={() => onOpen(hit.docId)}>
              <span className="w-subject search-result__doc">
                <Bidi>{hit.docTitle}</Bidi>
                {projectNameOf?.(hit.docId) && (
                  <Words className="w-meta search-result__project">{projectNameOf(hit.docId)}</Words>
                )}
              </span>
              <Words className="w-stamp w-stamp--accent search-result__section">{hit.sectionTitle}</Words>
              <Words className="w-prose search-result__snippet" text={hit.snippet} {...(hit.way && { dir: hit.way })}>
                <Found text={hit.snippet} query={query} way={hit.way} />
              </Words>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
