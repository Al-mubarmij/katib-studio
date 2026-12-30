/**
 * CHANGE UNTIL…: one passage of the page, with what it says now, its last day and hour, and what it says after
 * (ADR 0259 point 8). It begins with the words selected in both, so either can be the new ones: "Thursday" for
 * this week over the usual "Wednesday", or "next week" after Tuesday noon.
 *
 * Precedent: `reference/patterns/words-with-a-last-day.md` (Google Business Profile's special hours).
 */
import { useId, useRef, useState, type FormEvent } from 'react'
import { untilsOf } from '@katib/core/lastDay'
import { changePage, passageUntil } from '@katib/core/projectPlaces'
import { fieldDir } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { StudioWindow } from '@/shared/StudioWindow'
import { useCompactShell } from '@/shared/useCompactShell'
import { PhoneField } from '@/shared/phone/controls'
import { PlainList } from '@/shared/phone/rows'
import { useDays } from '../catchUp/useDays'
import { useType } from '../typeParts'
import { UntilRows, useUntilFields } from './UntilControl'
import './until.css'

export function UntilWindow({ id, onClose }: { id?: string; onClose: () => void }) {
  const { activeDocument: page, applyDocumentOperation } = useStudio()
  const acts = useType()?.acts
  const { days } = useDays()
  const phone = useCompactShell()
  /** The passage, as it was when the window opened. */
  const [at] = useState(() => {
    const words = acts?.selection()
    const held = page ? untilsOf(page).filter(({ gone, path }) => !gone && path.at(-1) === 'body') : []
    const one = held.find((until) => (id ? until.id === id : words && until.sectionId === words.sectionId && until.start < words.end && words.start < until.end))
    if (one) return { sectionId: one.sectionId!, start: one.start, end: one.end, now: one.stands, after: one.words, ends: one.ends }
    const said = words && page?.sections.find((section) => section.id === words.sectionId)?.body.slice(words.start, words.end)
    return words && said ? { ...words, now: said, after: said, ends: null } : null
  })
  const [now, setNow] = useState(at?.now ?? '')
  const [after, setAfter] = useState(at?.after ?? '')
  const [ends, setEnds] = useState<string | null>(at?.ends ?? null)
  const form = useRef<HTMLFormElement>(null)
  const fieldId = useId()
  const fields = useUntilFields(fieldId, { value: ends, words: days, onChange: setEnds })
  if (!page || !at) return null
  const can = ends !== null && now.trim() !== '' && now !== after
  const change = (event: FormEvent) => {
    event.preventDefault()
    if (!can) return
    const said = { now, words: after, ends, id: crypto.randomUUID(), at: new Date().toISOString() }
    applyDocumentOperation((doc) => changePage(doc, passageUntil(doc, at.sectionId, at, said)).held)
    onClose()
  }
  const text = (label: string, value: string, set: (next: string) => void) => phone ? <PhoneField label={label} multiline value={value} onChange={set} /> : (
    <>
      <label className="w-label" htmlFor={`${fieldId}-${label}`}>
        {label}
      </label>
      <textarea id={`${fieldId}-${label}`} className="ed-input ed-input--well ut-text" rows={2} value={value} {...fieldDir(value)} onChange={(event) => set(event.target.value)} />
    </>
  )
  return (
    <StudioWindow
      open
      title="Change until"
      onClose={onClose}
      variant="share"
      headerEnd={null}
      phone={{ cancel: onClose, act: { label: 'Change', onAct: () => form.current?.requestSubmit(), disabled: !can }, close: null, holdOnSwipe: can }}
    >
      <div className="share-form">
        <form ref={form} className="ut-form" onSubmit={change}>
          {text('Now', now, setNow)}
          {phone ? (
            <PlainList label="Until">
              <UntilRows value={ends} words={days} onChange={setEnds} />
            </PlainList>
          ) : (
            <>
              <label className="w-label" htmlFor={`${fieldId}-day`}>
                Until
              </label>
              <span className="ut-field">{fields.day}</span>
              {fields.hour ? (
                <>
                  <label className="w-label" htmlFor={`${fieldId}-hour`}>
                    Hour
                  </label>
                  <span className="ut-field ut-field--hour">{fields.hour}</span>
                </>
              ) : null}
            </>
          )}
          {text('After', after, setAfter)}
          <div className="share-footer share-footer--end ut-form__foot">
            <button type="button" className="ed-control" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="ed-control ed-control--primary" disabled={!can}>
              Change
            </button>
          </div>
        </form>
      </div>
    </StudioWindow>
  )
}
