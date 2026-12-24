/**
 * THE DUBBING SCRIPT ON A PHONE, AND AN EVENT (ADR 0257 VD-14; ADR 0247). The events are a list by
 * section, a row with its words, then its number, its estimated times and its speaker. A row opens the
 * event whole: who, when, its section, the words in the original and in the language chosen, and what
 * is missing. Its files are in More, the desk's own (`DubbingScriptView.tsx`).
 *
 * Precedent: `reference/patterns/a-dubbing-script.md` and `reference/patterns/a-table-or-grid-on-a-phone.md`
 * (Numbers' form on iPhone, a row as a record with Previous and Next), as the shot list's phone has it.
 */
import { useState } from 'react'
import { dubbingNotes, formatFrontTime, toNumerals, type DubbingEvent } from '@katib/core'
import { autoDir, translationDir } from '@katib/ui'
import { ChoiceRow, FactRow, OptionList } from '@/shared/phone/controls'
import { DockedToolbar } from '@/shared/phone/DockedToolbar'
import { backTo } from '@/shared/phone/phoneWords'
import { Facts, ListGroup, ListRow, PlainList } from '@/shared/phone/rows'
import { useDubbing } from './dubbingFiles'
import { EmptyLine, InstrumentScreen, PlainHeading, TypedHeading, menuAct } from './phoneInstrument'
import type { PhoneNodeProps } from './PhoneShotList'

/** A part of an event that is empty. */
const EMPTY = '—'
const HELP = 'deliverable.dubbing-script'
const times = ({ start, end }: DubbingEvent) => `${formatFrontTime(start)} – ${formatFrontTime(end)}`

export function PhoneDubbingScript(props: PhoneNodeProps) {
  const { node, back, onLocateSection } = props
  const { script, sections, translations, words, counts, downloadCsv, downloadWord, downloadDapt } = useDubbing(props)
  const { events, languages } = script
  const [languageId, setLanguageId] = useState('')
  const [choosing, setChoosing] = useState(false)
  const [openId, setOpenId] = useState<string | null>(null)
  const shown = languages.find(({ id }) => id === languageId) ?? languages[0]
  const translation = shown && translations.get(shown.id)
  const index = events.findIndex(({ id }) => id === openId)
  const event = events[index]

  if (choosing) {
    return (
      <InstrumentScreen key="language" title="Language" back={{ accessibleName: backTo(node.label), onBack: () => setChoosing(false) }} helpTopic={HELP} pushed>
        <OptionList
          legend="Language"
          options={languages.map(({ id, name }) => ({ id, label: name }))}
          value={shown?.id ?? ''}
          onChoose={(id) => {
            setLanguageId(id)
            setChoosing(false)
          }}
        />
      </InstrumentScreen>
    )
  }

  if (event) {
    const title = `Event ${event.ordinal}`
    const line = shown ? event.lines[shown.id]!.words : ''
    const notes = dubbingNotes(event, words, shown ? [shown] : [])
    return (
      <InstrumentScreen key="event" title={title} back={{ accessibleName: backTo(node.label), onBack: () => setOpenId(null) }} helpTopic={HELP} pushed>
        <ListGroup>
          <FactRow label={words.speaker} value={event.speaker ?? EMPTY} />
          <FactRow label={words.start} value={formatFrontTime(event.start)} />
          <FactRow label={words.end} value={formatFrontTime(event.end)} />
          <ListRow title={event.section.title || 'Untitled section'} chevron onPress={() => onLocateSection(event.section.id)} />
        </ListGroup>
        <PlainHeading>{words.original}</PlainHeading>
        <div className="phone-tr__pair">
          <p className="phone-tr__source" {...autoDir(event.original)}>{event.original || EMPTY}</p>
        </div>
        {translation && shown ? (
          <>
            <TypedHeading>{shown.name}</TypedHeading>
            <div className="phone-tr__pair">
              <p className="phone-tr__source" {...translationDir(translation, line)}>
                {(translation.numerals ? toNumerals(line, translation.numerals) : line) || EMPTY}
              </p>
            </div>
          </>
        ) : null}
        {notes.length > 0 ? (
          <>
            <PlainHeading>{words.notes}</PlainHeading>
            <div className="phone-tr__pair">
              {notes.map((note) => (
                <p className="phone-tr__source" key={note} {...autoDir(note)}>{note}</p>
              ))}
            </div>
          </>
        ) : null}
        <DockedToolbar
          label={title}
          start={{ label: 'Previous event', onPress: () => setOpenId(events[index - 1]?.id ?? event.id), disabled: index === 0 }}
          end={{ label: 'Next event', onPress: () => setOpenId(events[index + 1]?.id ?? event.id), disabled: index === events.length - 1 }}
        />
      </InstrumentScreen>
    )
  }

  return (
    <InstrumentScreen
      key="list"
      title={node.label}
      back={back}
      helpTopic={HELP}
      rows={
        events.length === 0
          ? []
          : [
              menuAct('download-csv', 'Download CSV', downloadCsv),
              menuAct('download-word', 'Download Word', () => void downloadWord()),
              ...(shown ? [menuAct('download-dapt', 'Download DAPT', () => downloadDapt(shown))] : []),
            ]
      }
    >
      {shown && languages.length > 1 ? (
        <PlainList>
          <ChoiceRow label="Language" answer={shown.name} onPress={() => setChoosing(true)} />
        </PlainList>
      ) : null}
      {events.length === 0 ? (
        <EmptyLine>Nothing written yet.</EmptyLine>
      ) : (
        <>
          <PlainHeading>Estimated times</PlainHeading>
          <p className="w-meta phone-instrument__empty">
            <Facts facts={counts(shown)} />
          </p>
          {sections.map(([section, own]) => (
            <section className="phone-instrument__group" key={section.id}>
              <TypedHeading>{section.title || 'Untitled section'}</TypedHeading>
              <PlainList>
                {own.map((one) => (
                  <ListRow
                    key={one.id}
                    title={one.original || EMPTY}
                    detail={<Facts facts={[`${one.ordinal}`, times(one), ...one.speakers]} />}
                    chevron
                    onPress={() => setOpenId(one.id)}
                  />
                ))}
              </PlainList>
            </section>
          ))}
        </>
      )}
    </InstrumentScreen>
  )
}
