import { useMemo } from 'react'
import { chromeCount, derivedSourceState, derivedStampOf } from '@katib/core'
import { autoDir } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { HelpLink } from '@/shared/helpLink'

/**
 * THE STALE-OUTPUT GUARD (N9, ADR 0038) — the complement that ships with the mechanism.
 *
 * ADR 0008 is the reason this is not a later row: a derived document that cannot say its
 * source has moved on is exactly the half the roadmap warned about, the one that "quietly
 * misrepresents" the piece it came from. So the seeded copy and this line ship together.
 *
 * ── WHAT IT DOES, AND EVERYTHING IT REFUSES TO DO ────────────────────────────────
 *
 * It states two facts and offers two ways to act on them. Where this document's first
 * draft came from, and whether that document has been SAVED since. Then: go and look at
 * it, or put the two saves side by side in the comparison lens that already ships.
 *
 * It never updates anything. There is no "refresh", no merge, no re-seed, no percentage
 * and no verdict — the writer decides what, if anything, to carry over, by hand, in their
 * own words. That is Google Docs' linked-object pattern minus even the Update button:
 * this copy is prose the writer has since rewritten, and a machine has no business
 * putting the script's sentences back into it.
 *
 * ── WHY IT SAYS "SAVED SINCE" AND NOT "OUT OF DATE" ─────────────────────────────
 *
 * Because saves are what the studio actually knows. It has not compared a word of the two
 * documents and it is not going to: the writer has been rewriting this one on purpose, so
 * "different" is the normal state and would be a useless thing to announce. A save is a
 * real, dated, checkable event — the honest fact, in ADR 0004's sense — and the writer is
 * the one who decides whether it matters. It is also why a source that has been saved
 * with no change at all still says so: the studio would have to lie about what it
 * measured to say anything else.
 *
 * ── WHERE IT SITS ───────────────────────────────────────────────────────────────
 *
 * At the top of the page, above the writing, inside the reading column — so it is read
 * once on arrival and then ignored, the way a document-level state bar is in Word and
 * Docs. It is deliberately not in the Inspector: the Inspector holds facts about the
 * SELECTION (ADR 0013), and this is a fact about the document.
 */

/** A stamped date as a person reads it. Locale-formatted, like the History rows. */
function when(iso: string | null): string {
  if (!iso) return ''
  const date = new Date(iso)
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleString()
}

/** "1 time" / "3 times" — the count is a fact, and the sentence has to read like one. */
function times(count: number): string {
  return count === 1 ? 'once' : `${chromeCount(count)} times`
}

export function LineageLine() {
  const { activeDocument, documents, versions, openDocument, compareDerivedSource } = useStudio()
  const stamp = activeDocument ? derivedStampOf(activeDocument) : null
  const sourceId = stamp?.sourceDocumentId ?? null

  // The library summary rather than the full record: this line needs the source's NAME and
  // whether it still exists, and loading a whole second document to draw one sentence at
  // the top of the page would be a real cost for no gain.
  const summary = useMemo(
    () => (sourceId ? documents.find((doc) => doc.id === sourceId) : undefined),
    [documents, sourceId],
  )
  const sourceVersions = useMemo(
    () => (sourceId ? versions(sourceId) : []),
    [sourceId, versions],
  )
  const state = useMemo(
    () =>
      stamp ? derivedSourceState(stamp, { found: summary !== undefined, versions: sourceVersions }) : null,
    [stamp, summary, sourceVersions],
  )

  if (!stamp || !state) return null

  // The source's CURRENT title when it is still here, because a writer who renamed the
  // script wants the name they can see in the tree; the stamped title when it is gone,
  // because that is the last true thing the studio knows about it.
  const sourceName = summary?.title || stamp.sourceTitle || 'the source document'
  const madeFrom = state.fromSavedAt
    ? `Made from “${sourceName}”, as it was saved on ${when(state.fromSavedAt)}.`
    : `Made from “${sourceName}”, which had no saved version yet.`

  const said =
    state.status === 'source-missing'
      ? 'That document is no longer in this studio. These words are yours and are unaffected.'
      : state.status === 'saved-since'
        ? `It has been saved ${times(state.savesSince)} since. Nothing here changes unless you change it.`
        : 'It has not been saved since.'

  return (
    <aside className="ed-lineage" aria-label="Where this document came from">
      <p className="w-meta ed-lineage__said">
        <span {...autoDir(madeFrom)}>{madeFrom}</span>{' '}
        <span>{said}</span>
      </p>
      <div className="ed-lineage__acts">
        {state.status !== 'source-missing' && (
          <button
            type="button"
            className="ed-control ed-lineage__act"
            onClick={() => void openDocument(stamp.sourceDocumentId)}
          >
            Open it
          </button>
        )}
        {/* Offered only when BOTH saves are still stored, because history is capped and a
            button that could not open the lens it names is worse than no button. It opens
            Version history on the newer save, read-only, compared with the older (S-7) —
            it writes nothing. */}
        {state.comparable && state.fromVersionId && state.latestVersionId && (
          <button
            type="button"
            className="ed-control ed-lineage__act"
            onClick={() =>
              void compareDerivedSource(
                stamp.sourceDocumentId,
                state.fromVersionId!,
                state.latestVersionId!,
              )
            }
          >
            See what changed there
          </button>
        )}
        {/* The explanation belongs on the Help page, not in a paragraph over the writing
            (N6's rule with three destinations). This line keeps the FACT; the reasoning —
            why it says "saved" and not "out of date", what travels and what does not —
            lives one click away. */}
        <HelpLink topic="new-from-script" />
      </div>
    </aside>
  )
}
