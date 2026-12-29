/**
 * A NAME'S OTHER SPELLINGS AND ITS PLACES, ON ITS RECORD ON A PHONE (ADR 0257 VD-2): the parts of
 * the desk's page (`TermPage.tsx`) the record did not have, from the same reading
 * (`termPlaces.tsx`), round the record's own Rename in every document, its `children`.
 *
 * A place pushes its document's screen with those words marked. The record it left from is the
 * shell's (`open`), so Back finds it, with that place marked and in view.
 *
 * Precedent: `reference/patterns/a-names-own-page.md`: Notion's row opened as a page, with
 * Obsidian's aliases and its mentions listed under them, as a record pushed from a list; its
 * forms are `reference/patterns/one-name-in-two-forms.md` (ADR 0257 VD-4).
 */
import { Suspense, useState, type ReactNode } from 'react'
import { inForms, type LexiconEntry } from '@katib/core'
import { placesInDocuments } from '@/shared/commandFacts'
import { namesIsolated } from '@/shared/FactsDot'
import { SwitchRow } from '@/shared/phone/controls'
import { ListGroup, ListRow } from '@/shared/phone/rows'
import { OpenToAll } from '@/shared/projectLimit'
import { EmptyLine } from '../deliverables/phoneInstrument'
import { SpellingsField, type TermActs } from './termActs'
import { PlaceLine, placeKey } from '../spellingForms'
import { NotRenamed } from './TermPage'
import { usePlaceReturnedTo, useTermPlaces } from './termPlaces'
import type { TermsViewProps } from './TermsView'

export interface PhoneTermPlacesProps extends Pick<TermsViewProps, 'entries' | 'open' | 'onOpen' | 'job'> {
  entry: LexiconEntry
  acts: TermActs
  onSplit: (spelling: string) => void
  children: ReactNode
}

export function PhoneTermPlaces({ entries, entry, acts, onSplit, open, onOpen, job, children }: PhoneTermPlacesProps) {
  const was = acts.was(entry)
  const renamed = acts.outcome(entry)
  const [whole, setWhole] = useState(false)
  const { groups, places, documents, pronunciationIn, forms, changeOf } = useTermPlaces(job, entries, entry, was, renamed)
  const returnedTo = usePlaceReturnedTo(open)
  const word = entry.word.trim() || was
  const leaveFor = (place: string) => onOpen?.({ ...open, id: entry.id, place, was })

  return (
    <>
      <section className="phone-keywords">
        <h2 className="phone-field__label phone-terms__also">Also written</h2>
        <SpellingsField entry={entry} name={word || 'this word'} listId="phone-spellings" acts={acts} onSplit={onSplit} />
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

      {job?.acts && acts.renames(entry) ? (
        <Suspense fallback={null}>
          <NotRenamed entry={entry} acts={acts} goTo={job.acts} phone onLeave={() => leaveFor('')} />
        </Suspense>
      ) : null}

      {forms ? (
        <section className="phone-terms__forms">
          <p className="w-note phone-terms__result">{namesIsolated(inForms(forms))}</p>
          <ListGroup>
            {forms.map((form) => (
              <ListRow key={form.text} title={form.text} detail={placesInDocuments(form.places, form.documents)} />
            ))}
            {forms.slice(1).map((form) => (
              <ListRow
                key={`change ${form.text}`}
                tone="act"
                title={namesIsolated(`Change “${form.text}” in every document`)}
                titleWraps
                writes
                onPress={() => acts.changeForm(entry, form.text, changeOf(form.text))}
              />
            ))}
          </ListGroup>
        </section>
      ) : null}

      {groups === null || word === '' ? null : groups.length === 0 ? (
        renamed?.changed.length === 0 ? null : <EmptyLine>{`“${word}” is not in any document.`}</EmptyLine>
      ) : (
        <>
          <ListGroup className="phone-terms__places" heading={<span className="phone-terms__count">{placesInDocuments(places, documents)}</span>}>
            <OpenToAll>
              <SwitchRow label="Show more context" checked={whole} onChange={setWhole} />
            </OpenToAll>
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
