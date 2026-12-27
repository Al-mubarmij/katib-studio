/**
 * A SHOT'S FACTS (ADR 0258; drawing 04): its seconds, how long its said words take, and who says them, in
 * the Inspector's card of the part that is selected and in a phone's Properties. Whichever of the row's
 * cells the caret is in, these are the row's. A story has no seconds.
 *
 * Precedent: `reference/patterns/a-planned-length.md` for the seconds, `who-speaks-a-line.md` for the
 * name, and `a-short-film-in-three-columns.md` for both in one row.
 */
import { Suspense, lazy, useEffect, useId, useState } from 'react'
import { unitAt } from '@katib/core'
import { readSeconds, renameSaidBy, saidBy, sayersOffered, tableOf, tableRows } from '@katib/core/tableRows'
import { useStudio } from '@/features/session/StudioProvider'
import { ChoiceRow, FactRow, OptionList, PhoneField } from '@/shared/phone/controls'
import { ListGroup, ListRow } from '@/shared/phone/rows'
import { Row } from '../typeViews/facts'
import { LengthField } from '../typeViews/LengthField'
import type { TypePage, TypeRowProps } from '../typeParts'
import { SECONDS_FIELD, secondsShown } from './filmRows'
import { keepSaidBy, keepSeconds } from './rowActs'

const NameField = lazy(() => import('../deliverables/SpeakerField').then((m) => ({ default: m.NameField })))

const SAID_BY = 'Said by'
const NEW_SPEAKER = 'New speaker'
const RENAME = 'Rename'

/** Who says the row a part is in, and the acts on that name. */
function useSayer({ document, format, section }: TypeRowProps) {
  const studio = useStudio()
  const row = section ? (unitAt(document.sections, format, section.id)?.unit ?? []) : []
  const kept = row.map(saidBy).find(Boolean) ?? ''
  return {
    kept,
    offers: sayersOffered(document, studio.projectTerms),
    stands: document.sections.some((part) => kept !== '' && saidBy(part) === kept && !row.includes(part)),
    keep: (name: string) => section && keepSaidBy(studio, section.id, name),
    rename: (name: string) => void studio.changeDocument(document.id, (doc) => renameSaidBy(doc, kept, name)),
  }
}

export function ShotRows(props: TypeRowProps) {
  const { document, format, section, tempo, push } = props
  const studio = useStudio()
  const id = useId()
  const sayer = useSayer(props)
  const row = section && tableRows(document, format, tempo).find(({ cells }) => cells.some((cell) => cell?.id === section.id))
  const table = tableOf(format)
  if (!row || !table) return null
  const aloud = row.words > 0 ? secondsShown(row.words, true) : null
  const seconds = table.rows.across.times ? (
    <LengthField
      key={row.cells.map((cell) => cell?.id).join()}
      id={SECONDS_FIELD}
      label="Seconds"
      planned={row.planned}
      placeholder={row.seconds === null ? '' : String(row.seconds)}
      place={push ? 'phone' : 'card'}
      read={readSeconds}
      show={String}
      why="Type seconds like 6, or a time like 0:06."
      onKeep={(typed) => keepSeconds(studio, section.id, typed)}
    />
  ) : null
  if (push)
    return (
      <>
        {seconds}
        {aloud ? <FactRow label="Said aloud" value={aloud} /> : null}
        <ChoiceRow label={SAID_BY} answer={sayer.kept} onPress={() => push(SaidByPage)} />
      </>
    )
  return (
    <>
      {seconds}
      {aloud ? (
        <Row label="Said aloud">
          <span className="w-value ed-insp-val">{aloud}</span>
        </Row>
      ) : null}
      <Row label={SAID_BY} htmlFor={`${id}-sayer`}>
        <span className="w-value ed-insp-val">
          <Suspense fallback={sayer.kept}>
            <NameField key={section.id} id={`${id}-sayer`} label={SAID_BY} kept={sayer.kept} offers={sayer.offers} stands={sayer.stands} onKeep={sayer.keep} onRename={sayer.rename} className="w-value ed-insp-number cal-field tr-sayer" />
          </Suspense>
        </span>
      </Row>
    </>
  )
}

/** A page of a phone's Properties with the shot's facts alone, its seconds ready to type. */
export const SHOT_PAGE: TypePage = {
  title: 'Shot',
  Page: function ShotPage(props) {
    useEffect(() => document.getElementById(SECONDS_FIELD)?.focus(), [])
    return (
      <ListGroup>
        <ShotRows {...props} />
      </ListGroup>
    )
  },
}

/* ---- on a phone: the names, and a screen with one field for another or for a new one ---- */

const SaidByPage: TypePage = {
  title: SAID_BY,
  Page: function Names({ pop, ...props }) {
    const { kept, offers, keep } = useSayer(props)
    return (
      <>
        <OptionList
          legend={SAID_BY}
          options={[{ id: '', label: '—' }, ...offers.map((name) => ({ id: name, label: name }))]}
          value={kept}
          onChoose={(name, how) => {
            keep(name)
            if (how === 'tap') pop()
          }}
        />
        <ListGroup>
          <ListRow title={NEW_SPEAKER} tone="act" writes onPress={() => props.push?.(naming(NEW_SPEAKER))} />
          {kept ? <ListRow title={RENAME} tone="act" writes onPress={() => props.push?.(naming(RENAME))} /> : null}
        </ListGroup>
      </>
    )
  },
}

const focus = (field: HTMLElement | null) => field?.focus()

const naming = (what: typeof NEW_SPEAKER | typeof RENAME): TypePage => ({
  title: what,
  Page: function Name({ pop, ...props }) {
    const { kept, keep, rename } = useSayer(props)
    const [typed, setTyped] = useState(what === RENAME ? kept : '')
    // Return and Back both keep it: a phone saves as it changes.
    const done = () => {
      if (typed.trim() && typed.trim() !== kept) (what === RENAME ? rename : keep)(typed)
    }
    return (
      <div className="phone-properties__form">
        <PhoneField label={SAID_BY} labelHidden enterKeyHint="done" value={typed} inputRef={focus} onChange={setTyped} onBlur={done} onReturn={pop} />
      </div>
    )
  },
})
