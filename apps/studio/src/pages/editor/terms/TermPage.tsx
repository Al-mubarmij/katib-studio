/**
 * A NAME'S OWN PAGE (ADR 0257 VD-2, FR-U184): one entry of Names and terms opened from its row,
 * with its other spellings and every place the project's documents write it. It takes the list's
 * place, as a Notion row opened as a page does; the bar's Back returns to the list
 * (`EditorPage.tsx`, `backTarget`).
 *
 * The rename, the merge and the split are the list's own (`termActs.tsx`), handed in, so each is
 * one act on both (ADR 0257 VD-3).
 *
 * Precedent: `reference/patterns/a-names-own-page.md`: Notion's row opened as a page, with
 * Obsidian's aliases and its mentions listed under them; its forms are
 * `reference/patterns/one-name-in-two-forms.md` (ADR 0257 VD-4).
 */
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { inForms, removeLexiconEntry, updateLexiconEntry, type LexiconEntry } from '@katib/core'
import { Bidi, autoDir, fieldDir } from '@katib/ui'
import { placesInDocuments } from '@/shared/commandFacts'
import { namesIsolated } from '@/shared/FactsDot'
import { SpellingsField, TermMerge, type TermActs } from './termActs'
import { PlaceLine, placeKey } from '../spellingForms'
import { usePlaceReturnedTo, useTermPlaces } from './termPlaces'
import { TermRenameResult } from './TermRenameResult'
import type { TermsViewProps } from './TermsView'
import { useWrites } from '@/shared/projectLimit'

export const NotRenamed = lazy(() => import('./NotRenamed').then((m) => ({ default: m.NotRenamed })))

export interface TermPageProps extends TermsViewProps {
  entry: LexiconEntry
  acts: TermActs
}

export function TermPage({ entries, entry, acts, onEdit, onRenameEverywhere, onOpenDocument, openDocumentId, open, onOpen, job }: TermPageProps) {
  const edits = useWrites()
  const was = acts.was(entry)
  const outcome = acts.outcome(entry)
  const [whole, setWhole] = useState(false)
  const { groups, places, documents, pronunciationIn, forms, changeOf } = useTermPlaces(job, entries, entry, was, outcome)
  const returnedTo = usePlaceReturnedTo(open)
  const name = entry.word.trim()
  const edit = (field: 'word' | 'note', value: string) =>
    onEdit((current) => updateLexiconEntry(current, entry.id, { [field]: value }), `lexicon:${entry.id}:${field}`)

  // A name just split out opens ready for the one thing it has not: what it is.
  const note = useRef<HTMLInputElement>(null)
  const justSplit = useRef(open?.from !== undefined && open.place === undefined)
  useEffect(() => {
    if (justSplit.current) note.current?.focus()
  }, [])

  return (
    <div className="tm-view">
      <header className="tm-head">
        <h1 className="w-visually-hidden">{name || 'New word'}</h1>
        <input
          className="ed-input ed-input--well tm-title"
          {...fieldDir(entry.word)}
          value={entry.word}
          placeholder="Word or name"
          aria-label="Word or name"
          {...edits.type((event) => edit('word', event.target.value))}
          onBlur={() => acts.commitWord(entry)}
        />
      </header>

      <div className="tm-facts">
        <label className="w-label" htmlFor="tm-note">
          What it is
        </label>
        <input
          id="tm-note"
          ref={note}
          className="ed-input ed-input--well"
          {...fieldDir(entry.note ?? '')}
          value={entry.note ?? ''}
          placeholder="optional"
          {...edits.type((event) => edit('note', event.target.value))}
        />
        <span className="w-label">Also written</span>
        <SpellingsField entry={entry} name={name || was || 'this word'} listId="tm-spellings" acts={acts} />
        {pronunciationIn ? (
          <>
            <span className="w-label">Pronunciation</span>
            <button type="button" className="ed-control tm-btn" aria-label="Open Pronunciation" onClick={() => job?.onOpenPronunciation(pronunciationIn)}>
              Open
            </button>
          </>
        ) : null}
      </div>

      <div className="tm-actions">
        {onRenameEverywhere ? (
          <button type="button" className="ed-control tm-btn" aria-label={`Rename in every document: ${name || was || 'this word'}`} {...edits.press(() => acts.rename(entry), !acts.canRename(entry))}>
            Rename in every document
          </button>
        ) : null}
        <button
          type="button"
          className="ed-control tm-btn tm-btn--quiet"
          aria-label={`Remove ${entry.word || 'this word'}`}
          {...edits.press(() => {
            onEdit((current) => removeLexiconEntry(current, entry.id))
            onOpen?.(null)
          })}
        >
          Remove
        </button>
      </div>
      <TermMerge says={acts.offer(entry)} name={name || was || 'this word'} onMerge={() => acts.merge(entry)} />
      <TermRenameResult outcome={outcome} onOpenDocument={onOpenDocument} openDocumentId={openDocumentId} />
      {job?.acts && acts.renames(entry) ? (
        <Suspense fallback={null}>
          <NotRenamed entry={entry} acts={acts} goTo={job.acts} onLeave={() => onOpen?.({ ...open, id: entry.id, was })} />
        </Suspense>
      ) : null}

      {forms ? (
        <section className="tm-forms">
          <p className="w-note">{namesIsolated(inForms(forms))}</p>
          <ul>
            {forms.map((form, index) => (
              <li key={form.text}>
                <Bidi className="w-value">{form.text}</Bidi>
                <span className="w-meta">{placesInDocuments(form.places, form.documents)}</span>
                {index > 0 && onRenameEverywhere ? (
                  <button
                    type="button"
                    className="ed-control tm-btn"
                    aria-label={`Change in every document: ${form.text}`}
                    {...edits.press(() => acts.changeForm(entry, form.text, changeOf(form.text)))}
                  >
                    Change in every document
                  </button>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {groups === null || (name || was) === '' ? null : groups.length === 0 ? (
        outcome?.changed.length === 0 ? null : (
          <p className="w-empty tm-empty">
            “<Bidi>{name || was}</Bidi>” is not in any document.
          </p>
        )
      ) : (
        <section className="tm-places" aria-labelledby="tm-places">
          <div className="tm-places__head">
            <h2 id="tm-places" className="w-view-title tm-places__count">
              {placesInDocuments(places, documents)}
            </h2>
            <label className="w-label tm-places__whole">
              <input type="checkbox" checked={whole} onChange={(event) => setWhole(event.target.checked)} />
              Show more context
            </label>
          </div>
          {groups.map((group, index) => (
            <div key={`${group.documentId}/${group.sectionId}`}>
              {group.documentId === groups[index - 1]?.documentId ? null : (
                <h3 className="w-row-title tm-places__document" {...autoDir(group.documentTitle)}>
                  {group.documentTitle.trim() || 'Untitled'}
                </h3>
              )}
              <h4 className="w-meta tm-places__section" {...autoDir(group.sectionTitle)}>
                {group.sectionTitle.trim() || 'Untitled section'}
              </h4>
              <ul className="ed-findings-list">
                {group.places.map((place) => {
                  const key = placeKey(place)
                  return (
                    <li key={key}>
                      <button
                        ref={returnedTo(key)}
                        type="button"
                        className="ed-findings-row w-value tm-place"
                        {...autoDir(place.paragraph)}
                        aria-current={open?.place === key || undefined}
                        onClick={() => {
                          onOpen?.({ ...open, id: entry.id, place: key, was })
                          job?.onGoTo(place)
                        }}
                      >
                        <PlaceLine place={place} whole={whole} />
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </section>
      )}
    </div>
  )
}
