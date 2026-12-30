/**
 * WHAT A SPONSOR'S READ MUST SAY (ADR 0238 P-3a): what the sponsor sent, one to a line, each
 * ticked while its words are in the read (`mustSayLines`, core).
 *
 * Precedent: `reference/patterns/a-sponsor-read.md` (the brief's must-say words and the check that
 * looks for them, ADR 0191).
 */
import { useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { flushSync } from 'react-dom'
import { mustSayOf, setPartNote, takesMustSay, type Section } from '@katib/core'
import { mustSayLines } from '@katib/core/checks'
import { Bidi, fieldDir } from '@katib/ui'
import { CheckIcon } from '@/shared/icons'
import { PhoneField } from '@/shared/phone/controls'
import { ListGroup, ListRow } from '@/shared/phone/rows'
import { useWrites } from '@/shared/projectLimit'
import { Tooltip } from '@/shared/Tooltip'
import { useStudio } from '@/features/session/StudioProvider'
import type { TypeRowProps } from '../typeParts'
import { sideOf } from './side'
import './break.css'

export function MustSayCard({ section, ...props }: TypeRowProps) {
  return section && takesMustSay(section, props.format) ? <Card key={section.id} section={section} {...props} /> : null
}

/** The lines and their ticks, or the field they are typed in: while there are none, and from Edit
 *  until the writer leaves it. */
function Card({ document: episode, section, push }: Omit<TypeRowProps, 'section'> & { section: Section }) {
  const { changeDocument, projectLanguage } = useStudio()
  const edits = useWrites()
  const [typing, setTyping] = useState(false)
  const field = useRef<HTMLTextAreaElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const lines = useMemo(() => mustSayLines(section), [section])
  const asked = mustSayOf(section)
  const keep = (text: string) => {
    setTyping(true)
    void changeDocument(episode.id, (doc) => setPartNote(doc, section.id, 'mustSay', text), `must-say:${section.id}`)
  }
  // At once, in the press itself: a phone opens its keyboard for nothing later.
  const edit = () => {
    flushSync(() => setTyping(true))
    field.current?.focus()
    field.current?.setSelectionRange(asked.length, asked.length)
  }
  // A press that leaves the field lands on what was there when it began, before the lines come
  // back. Something can stay pressed with no release to come (a phone's Edit row, gone under the
  // finger), so the wait has an end.
  const leave = () => {
    const close = () => {
      if (window.document.activeElement !== field.current) setTyping(false)
    }
    if (!window.document.querySelector(':active')) return close()
    window.addEventListener('mouseup', close, { once: true })
    window.setTimeout(close, 500)
  }
  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== 'Escape' || event.nativeEvent.isComposing || lines.length === 0) return
    event.preventDefault()
    event.stopPropagation()
    flushSync(() => setTyping(false))
    button.current?.focus()
  }
  const open = typing || lines.length === 0

  if (push)
    return open ? (
      <section className="phone-group phone-properties__note">
        <h2 className="phone-group__heading">Must say</h2>
        <PhoneField label="Must say" labelHidden multiline inputRef={field} value={asked} placeholder={HINT} onChange={keep} onBlur={leave} />
      </section>
    ) : (
      <ListGroup heading="Must say">
        {/* The ticks in one column, on the side the writing starts, and each line's words against
            its own. A row's glyph is hidden from a reader, so the tick is said with the line. */}
        {lines.map(({ line, said }) => (
          <ListRow
            key={line}
            className="bk-must__row"
            dir={sideOf(episode, projectLanguage.language)}
            title={<><Bidi>{line}</Bidi> <span className="w-visually-hidden">{tickName(said)}</span></>}
            titleWraps
            glyph={<Tick said={said} size={20} />}
          />
        ))}
        <ListRow title="Edit" tone="act" writes onPress={edit} />
      </ListGroup>
    )
  return (
    <section className="ed-insp-card" aria-label="Must say">
      <h3 className="w-card-title ed-insp-card-title">Must say</h3>
      {open ? (
        <textarea
          ref={field}
          className="ed-input ed-insp-note-input"
          rows={Math.max(4, lines.length + 1)}
          aria-label="Must say"
          placeholder={HINT}
          value={asked}
          {...fieldDir(asked, HINT)}
          {...edits.type((event) => keep(event.target.value))}
          onBlur={leave}
          onKeyDown={onKeyDown}
        />
      ) : (
        <>
          <ul className="bk-must">
            {lines.map(({ line, said }) => (
              <li key={line} className="w-value bk-must__line">
                <Tick said={said} size={14} />
                <Bidi>{line}</Bidi>
              </li>
            ))}
          </ul>
          <button type="button" ref={button} className="ed-control" {...edits.press(edit)}>Edit</button>
        </>
      )}
    </section>
  )
}

const HINT = 'One to a line'
const tickName = (said: boolean) => (said ? 'In the read' : 'Not in the read')

/** Whether a line's words are in the read, named for a pointer that rests on it and for a reader. */
function Tick({ said, size }: { said: boolean; size: number }) {
  const name = tickName(said)
  return (
    <Tooltip label={name}>
      <span className={said ? 'bk-tick bk-tick--said' : 'bk-tick'} role="img" aria-label={name}>
        {said ? <CheckIcon size={size} /> : null}
      </span>
    </Tooltip>
  )
}
