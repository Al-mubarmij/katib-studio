/**
 * What one rename did, under the control it was run from: a row's in Names and terms and a
 * name's own page's (ADR 0225, ADR 0257 VD-2), once for both.
 *
 * Precedent: none of its own; it is a part of the surface it stands in (`TermsView.tsx`,
 * `TermPage.tsx`).
 */
import type { TermRenamePlace } from '@katib/core'
import { Bidi, Words } from '@katib/ui'
import { changedInTheJob, placesChanged } from '@/shared/commandFacts'
import { FailedLine } from '@/shared/NoticeToast'
import type { TermsViewProps } from './TermsView'

/** What one press changed, held only until the writer leaves this page. */
export interface RenameOutcome {
  /** The row it came from, so the list sits under the word it is about. */
  entryId: string
  /** The word as the documents spelled it, for the sentence when nothing was found. */
  from: string
  to: string
  changed: readonly TermRenamePlace[]
  /** Nothing changed, and the places it leaves are listed under it (`NotRenamed.tsx`). */
  left?: boolean
  /** What could not be done, said first under the row; null when it all went through. */
  failure: string | null
}

export function TermRenameResult({
  outcome,
  onOpenDocument,
  openDocumentId,
}: { outcome: RenameOutcome | null } & Pick<TermsViewProps, 'onOpenDocument' | 'openDocumentId'>) {
  if (!outcome || outcome.left) return null
  return (
    <>
      {/* What could not be done, beside the row it was run from (ADR 0237 C-4;
          `notices-that-pass.md` step 6), above what did change. */}
      <FailedLine why={outcome.failure} className="tm-result tm-result__note" />
      {outcome.failure === null || outcome.changed.length > 0 ? (
        <div className="tm-result" role="status">
          {outcome.changed.length === 0 ? (
            <p className="w-note tm-result__note">
              “<Bidi>{outcome.from}</Bidi>” is not in any document.
            </p>
          ) : (
            <>
              <p className="w-note tm-result__note">{changedInTheJob(outcome.changed, openDocumentId)}</p>
              {/* One row per document, the count on it, each one opening the document it
                  names — the Findings row, which is this studio's form for a list of places. */}
              <ul className="ed-findings-list ed-findings-list--places tm-result__list">
                {outcome.changed.map((place) => (
                  <li key={place.id}>
                    <button type="button" className="ed-findings-row" onClick={() => onOpenDocument?.(place.id)}>
                      <span className="w-stamp w-stamp--accent ed-findings-kind">{placesChanged(place.count)}</span>
                      <Words className="w-value ed-findings-msg">{place.title || 'Untitled'}</Words>
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      ) : null}
    </>
  )
}
