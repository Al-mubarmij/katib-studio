/**
 * A NAME'S OWN PAGE (ADR 0257 VD-2, FR-U184): one entry of Names and terms opened from its row,
 * with its other spellings and every place the project's documents write it. It takes the list's
 * place, as a Notion row opened as a page does; the bar's Back returns to the list
 * (`EditorPage.tsx`, `backTarget`).
 *
 * The rename, its result and the word as the documents spell it are the list's own
 * (`TermsView.tsx`), handed in, so the act is one act on both.
 *
 * Precedent: `reference/patterns/a-names-own-page.md`: Notion's row opened as a page, with
 * Obsidian's aliases and its mentions listed under them.
 */
import { useState } from 'react'
import { removeLexiconEntry, updateLexiconEntry, type LexiconEntry } from '@katib/core'
import { Bidi, autoDir } from '@katib/ui'
import { placesInDocuments } from '@/shared/commandFacts'
import { KeywordField } from '../KeywordField'
import { PlaceLine, placeKey, spellingWords, usePlaceReturnedTo, useTermPlaces } from './termPlaces'
import { TermRenameResult, type RenameOutcome } from './TermRenameResult'
import type { TermsViewProps } from './TermsView'

export interface TermPageProps extends TermsViewProps {
  entry: LexiconEntry
  /** The word as the documents still spell it. */
  was: string
  /** The word's field lost focus holding this. */
  onCommitWord: (word: string) => void
  /** Rename it in every document; absent where the act is not offered. */
  onRename?: () => void
  canRename: boolean
  outcome: RenameOutcome | null
}

export function TermPage({ entry, was, onEdit, onCommitWord, onRename, canRename, outcome, onOpenDocument, openDocumentId, open, onOpen, job }: TermPageProps) {
  const [whole, setWhole] = useState(false)
  const { groups, places, documents, pronunciationIn } = useTermPlaces(job, entry, was, outcome)
  const returnedTo = usePlaceReturnedTo(open)
  const name = entry.word.trim()
  const edit = (field: 'word' | 'note', value: string) =>
    onEdit((current) => updateLexiconEntry(current, entry.id, { [field]: value }), `lexicon:${entry.id}:${field}`)
  const spell = (aliases: string[]) => onEdit((current) => updateLexiconEntry(current, entry.id, { aliases }))
  const aliases = entry.aliases ?? []

  return (
    <div className="tm-view">
      <header className="tm-head">
        <h1 className="w-visually-hidden">{name || 'New word'}</h1>
        <input
          className="ed-input ed-input--well tm-title"
          {...autoDir(entry.word)}
          value={entry.word}
          placeholder="Word or name"
          aria-label="Word or name"
          onChange={(event) => edit('word', event.target.value)}
          onBlur={(event) => onCommitWord(event.target.value.trim())}
        />
      </header>

      <div className="tm-facts">
        <label className="w-label" htmlFor="tm-note">
          What it is
        </label>
        <input
          id="tm-note"
          className="ed-input ed-input--well"
          {...autoDir(entry.note ?? '')}
          value={entry.note ?? ''}
          placeholder="optional"
          onChange={(event) => edit('note', event.target.value)}
        />
        <span className="w-label">Also written</span>
        <KeywordField
          keywords={aliases}
          suggestions={[]}
          subject={name}
          listId="tm-spellings"
          words={spellingWords(name || was || 'this word')}
          onAdd={(spelling) => spell([...aliases, spelling])}
          onRemove={(spelling) => spell(aliases.filter((other) => other !== spelling))}
        />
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
        {onRename ? (
          <button type="button" className="ed-control tm-btn" aria-label={`Rename in every document: ${name || was || 'this word'}`} disabled={!canRename} onClick={onRename}>
            Rename in every document
          </button>
        ) : null}
        <button
          type="button"
          className="ed-control tm-btn tm-btn--quiet"
          aria-label={`Remove ${entry.word || 'this word'}`}
          onClick={() => {
            onEdit((current) => removeLexiconEntry(current, entry.id))
            onOpen?.(null)
          }}
        >
          Remove
        </button>
      </div>
      <TermRenameResult outcome={outcome} onOpenDocument={onOpenDocument} openDocumentId={openDocumentId} />

      {groups === null || (name || was) === '' ? null : groups.length === 0 ? (
        outcome?.changed.length === 0 ? null : (
          <p className="w-empty tm-empty">
            <Bidi>{`“${name || was}” is not in any document.`}</Bidi>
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
                          onOpen?.({ id: entry.id, place: key, was })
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
