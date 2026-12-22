/**
 * A NAME'S OTHER SPELLINGS AND ITS PLACES, ON ITS RECORD ON A PHONE (ADR 0257 VD-2): the parts of
 * the desk's page (`TermPage.tsx`) the record did not have, from the same reading
 * (`termPlaces.tsx`), round the record's own Rename in every document, its `children`.
 *
 * A place pushes its document's screen with those words marked. The record it left from is the
 * shell's (`open`), so Back finds it, with that place marked and in view.
 *
 * Precedent: `reference/patterns/a-names-own-page.md`: Notion's row opened as a page, with
 * Obsidian's aliases and its mentions listed under them, as a record pushed from a list.
 */
import { useState, type ReactNode } from 'react'
import { updateLexiconEntry, type LexiconEntry } from '@katib/core'
import { placesInDocuments } from '@/shared/commandFacts'
import { SwitchRow } from '@/shared/phone/controls'
import { ListGroup, ListRow } from '@/shared/phone/rows'
import { EmptyLine } from '../deliverables/phoneInstrument'
import { KeywordField } from '../KeywordField'
import { PlaceLine, placeKey, spellingWords, usePlaceReturnedTo, useTermPlaces } from './termPlaces'
import type { TermsViewProps } from './TermsView'

export interface PhoneTermPlacesProps extends Pick<TermsViewProps, 'onEdit' | 'open' | 'onOpen' | 'job'> {
  entry: LexiconEntry
  /** The word as the documents still spell it. */
  was: string
  /** The last rename's outcome. */
  renamed: { changed: readonly unknown[] } | null
  children: ReactNode
}

export function PhoneTermPlaces({ entry, was, renamed, onEdit, open, onOpen, job, children }: PhoneTermPlacesProps) {
  const [whole, setWhole] = useState(false)
  const { groups, places, documents, pronunciationIn } = useTermPlaces(job, entry, was, renamed)
  const returnedTo = usePlaceReturnedTo(open)
  const aliases = entry.aliases ?? []
  const spell = (next: string[]) => onEdit((current) => updateLexiconEntry(current, entry.id, { aliases: next }))
  const word = entry.word.trim() || was
  const leaveFor = (place: string) => onOpen?.({ id: entry.id, place, was })

  return (
    <>
      <section className="phone-keywords">
        <h2 className="phone-field__label phone-terms__also">Also written</h2>
        <KeywordField
          keywords={aliases}
          suggestions={[]}
          subject={word}
          listId="phone-spellings"
          words={spellingWords(word || 'this word')}
          onAdd={(spelling) => spell([...aliases, spelling])}
          onRemove={(spelling) => spell(aliases.filter((other) => other !== spelling))}
        />
      </section>

      {pronunciationIn ? (
        <ListRow
          title="Pronunciation"
          chevron
          onPress={() => {
            leaveFor('')
            job?.onOpenPronunciation(pronunciationIn)
          }}
        />
      ) : null}

      {children}

      {groups === null || word === '' ? null : groups.length === 0 ? (
        renamed?.changed.length === 0 ? null : <EmptyLine>{`“${word}” is not in any document.`}</EmptyLine>
      ) : (
        <>
          <ListGroup className="phone-terms__places" heading={<span className="phone-terms__count">{placesInDocuments(places, documents)}</span>}>
            <SwitchRow label="Show more context" checked={whole} onChange={setWhole} />
          </ListGroup>
          {groups.map((group) => (
            <ListGroup
              key={`${group.documentId}/${group.sectionId}`}
              heading={`${group.documentTitle.trim() || 'Untitled'} · ${group.sectionTitle.trim() || 'Untitled section'}`}
              typedHeading
            >
              {group.places.map((place) => {
                const key = placeKey(place)
                return (
                  <ListRow
                    key={key}
                    rowRef={returnedTo(key)}
                    className="phone-terms__place"
                    title={<PlaceLine place={place} whole={whole} />}
                    titleText={place.paragraph}
                    titleWraps
                    current={open?.place === key}
                    chevron
                    onPress={() => {
                      leaveFor(key)
                      job?.onGoTo(place)
                    }}
                  />
                )
              })}
            </ListGroup>
          ))}
        </>
      )}
    </>
  )
}
