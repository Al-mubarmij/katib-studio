/**
 * THE PREP SHEET ON A PHONE (ADR 0257 VD-20; ADR 0247): a screen pushed from the Brief, the desk's
 * parts as groups of rows, each row pushing its entry's own page. The names and keywords to look for
 * are ticked on a screen of their own, so the sheet has what was found and not the whole list. Print
 * and Download Word are in More, the desk's own (`PrepSheetView.tsx`), as Apple's Notes has Print in
 * a note's menu.
 *
 * Precedent: `reference/patterns/a-prep-sheet.md` and `reference/patterns/the-instruments-on-a-phone.md`.
 */
import { useState, type ReactNode } from 'react'
import { firstStrongDirection, saidWhere, spellingsOf, type PrepPart } from '@katib/core'
import { autoDir } from '@katib/ui'
import { placesInDocuments } from '@/shared/commandFacts'
import { factsLine, namesIsolated } from '@/shared/FactsDot'
import { backTo } from '@/shared/phone/phoneWords'
import { ListRow, PlainList } from '@/shared/phone/rows'
import type { TopBarBack } from '@/shared/phone/TopBar'
import { BoundedList } from '../BoundedList'
import { EmptyLine, InstrumentScreen, TypedHeading, menuAct } from '../deliverables/phoneInstrument'
import { PlaceLine, placeKey } from '../spellingForms'
import { notSaid, useEntryReturnedTo, usePrepSheet, type PrepSheetProps } from './usePrepSheet'

const TITLE = 'Prep sheet'
const CHOICES = 'Names and keywords'

export function PhonePrepSheet({ back, ...props }: PrepSheetProps & { back: TopBarBack }) {
  const { seam } = props
  const { sheet, words, parts, kindOf, empty, choices, ticked, placesOf, toggle, entry, print, downloadWord } = usePrepSheet(props)
  const returnedTo = useEntryReturnedTo(entry)
  const [choosing, setChoosing] = useState(false)
  /** The facts under an entry, whole, and on the side its words are on, as the desk's are. */
  const facts = (of: string, line: string) =>
    line ? (
      <span dir={firstStrongDirection(of) ?? words.language.dir} style={{ display: 'block', whiteSpace: 'normal' }}>
        {factsLine(line)}
      </span>
    ) : undefined
  const at = (key: string) => ({ rowRef: returnedTo(key), current: entry === key, chevron: true })

  if (choosing) {
    return (
      <InstrumentScreen key="choose" title={CHOICES} back={{ accessibleName: backTo(TITLE), onBack: () => setChoosing(false) }} helpTopic="brief" pushed>
        <PlainList label={CHOICES}>
          {choices.map(({ key, word }) => (
            <ListRow key={key} title={word} checked={ticked.some((one) => one.key === key)} checkAt="leading" onPress={() => toggle(key)} />
          ))}
        </PlainList>
      </InstrumentScreen>
    )
  }

  const part: Record<PrepPart, () => ReactNode> = {
    brief: () =>
      sheet.brief.map(({ id, label, text }) => (
        <div key={id} className="phone-tr__pair">
          <h3 className="phone-field__label" {...autoDir(label)}>{label}</h3>
          <p className="phone-tr__source" {...autoDir(text)}>{text}</p>
        </div>
      )),
    materials: () =>
      sheet.materials.map(({ material, documentId, sources, passages }) => {
        const kind = kindOf(material)
        const key = `material:${material.id}`
        const title = material.title.trim() || words.untitledMaterial
        return (
          <PlainList key={material.id}>
            <ListRow
              className="phone-terms__place"
              title={title}
              titleWraps
              detail={facts(title, [...(kind ? [kind] : []), ...sources].join(' · '))}
              {...at(key)}
              onPress={() => seam.onOpenMaterial(documentId, material.id, key)}
            />
            {passages.map(({ id, quote, keywords }) => (
              <ListRow
                key={id}
                className="phone-terms__place"
                title={`“${quote.trim()}”`}
                titleWraps
                detail={facts(quote, keywords.join(' · '))}
                {...at(`passage:${id}`)}
                onPress={() => seam.onOpenMaterial(documentId, material.id, `passage:${id}`)}
              />
            ))}
          </PlainList>
        )
      }),
    names: () => (
      <PlainList>
        {sheet.names.map((name) => {
          const [word, ...others] = spellingsOf(name)
          const about = [...others, ...(name.note?.trim() ? [name.note.trim()] : [])].join(' · ')
          return <ListRow key={name.id} className="phone-terms__place" title={word} detail={facts(word!, about)} {...at(`name:${name.id}`)} onPress={() => seam.onOpenName(name.id, `name:${name.id}`)} />
        })}
      </PlainList>
    ),
    keywords: () => (
      <PlainList>
        {sheet.keywords.map((keyword) => (
          <ListRow key={keyword} title={keyword} {...at(`keyword:${keyword}`)} onPress={() => seam.onOpenKeywords(`keyword:${keyword}`)} />
        ))}
      </PlainList>
    ),
    said: () => (
      <>
        <PlainList>
          <ListRow title={CHOICES} value={ticked.length > 0 ? ticked.length : undefined} chevron onPress={() => setChoosing(true)} />
        </PlainList>
        {ticked.map(({ key, word }) => {
          const places = placesOf(key)
          return (
            <section key={key} aria-label={word}>
              <TypedHeading>{word}</TypedHeading>
              <p className="w-meta phone-instrument__empty">
                {places === undefined ? 'Searching…' : places.length === 0 ? namesIsolated(notSaid(word)) : placesInDocuments(places.length, new Set(places.map(({ documentId }) => documentId)).size)}
              </p>
              <BoundedList
                items={places ?? []}
                what="places"
                className="phone-items phone-items--plain"
                showAtLeast={(places ?? []).findIndex((place) => `${key}/${placeKey(place)}` === entry) + 1}
                more={(label, name, onPress) => (
                  <PlainList>
                    <ListRow title={label} label={name} tone="act" onPress={onPress} />
                  </PlainList>
                )}
                render={(place) => {
                  const own = `${key}/${placeKey(place)}`
                  return (
                    <ListRow
                      key={own}
                      className="phone-terms__place"
                      title={<PlaceLine place={place} whole={false} />}
                      titleText={place.paragraph}
                      titleWraps
                      detail={facts(place.paragraph, saidWhere(place, words).join(' · '))}
                      {...at(own)}
                      onPress={() => seam.onOpenPlace(place, own)}
                    />
                  )
                }}
              />
            </section>
          )
        })}
      </>
    ),
  }
  return (
    <InstrumentScreen
      key="sheet"
      title={TITLE}
      back={back}
      helpTopic="brief"
      pushed
      rows={empty ? [] : [menuAct('print', 'Print', () => void print()), menuAct('download-word', 'Download Word', () => void downloadWord())]}
    >
      {empty ? <EmptyLine>Nothing written yet.</EmptyLine> : null}
      {parts.map((name) => (
        <section key={name} className="phone-instrument__group">
          <TypedHeading>{words.parts[name]}</TypedHeading>
          {part[name]()}
        </section>
      ))}
    </InstrumentScreen>
  )
}
