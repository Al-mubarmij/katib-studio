/**
 * A HELD BEAT WRITTEN IN, new or changed: how long it is held, and what is played in it. Opened by a
 * press on the Inspector's Held beats card (`InspectorTab.tsx`), and fetched with that press (ADR 0129).
 */
import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import type { HeldBeat } from '@katib/core'
import { fieldDir } from '@katib/ui'
import { useWrites } from '@/shared/projectLimit'

interface HeldBeatFormProps {
  initial?: HeldBeat
  onSubmit: (durationSeconds: number, intention: string) => void
  onCancel: () => void
}

export default function HeldBeatForm({ initial, onSubmit, onCancel }: HeldBeatFormProps) {
  const edits = useWrites()
  const [duration, setDuration] = useState(String(initial?.durationSeconds ?? 1))
  const [intention, setIntention] = useState(initial?.intention ?? '')
  const durationRef = useRef<HTMLInputElement>(null)
  const durationErrorId = useId()
  const parsed = Number(duration)
  const valid = Number.isFinite(parsed) && parsed > 0

  useEffect(() => durationRef.current?.focus(), [])

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (valid && edits.limit === null) onSubmit(parsed, intention)
  }

  return (
    // A form-wide Escape-to-cancel, not an activation. It belongs on the form because
    // it must fire from any field inside it; no single control could carry it.
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <form className="ed-held-form" onSubmit={submit} onKeyDown={(event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onCancel()
      }
    }}>
      <label className="ed-held-field">
        <span className="w-label">Duration in seconds</span>
        <input
          className="ed-input"
          ref={durationRef}
          type="number"
          min="0.01"
          step="0.01"
          inputMode="decimal"
          dir="ltr"
          value={duration}
          {...edits.type((event) => setDuration(event.target.value))} aria-describedby={edits.described(!valid ? durationErrorId : undefined)}
          aria-invalid={!valid}
        />
      </label>
      <label className="ed-held-field">
        <span className="w-label">Playable intention (optional)</span>
        <textarea
          className="ed-input"
          {...fieldDir(intention)}
          rows={2}
          value={intention}
          {...edits.type((event) => setIntention(event.target.value))}
        />
      </label>
      {!valid ? <p id={durationErrorId} className="w-note w-note--loud ed-held-error" role="alert">Enter a duration greater than zero.</p> : null}
      <div className="ed-held-actions">
        <button type="submit" disabled={!valid} {...edits.marks}>{initial ? 'Save changes' : 'Add Held Beat'}</button>
        <button type="button" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  )
}
