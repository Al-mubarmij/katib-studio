/**
 * WRITE TOGETHER — the writer's own window: start, copy the invitation, see who is
 * here, end (ADR 0235, T1-4). A `StudioWindow` variant, the idiom Preferences, Help and
 * About already share (`shared/StudioWindow.tsx`'s own `variant` union gains
 * `'cowriting'`).
 *
 * TWO RENDERED STATES, not three. Before a session exists: the name field and Start.
 * While one is live: the invitation, the sentence, the people here, End for everyone.
 * "After" draws nothing of its own — ending a session drops `useCoWritingHost`'s own
 * `snapshot` straight back to `null` the instant it happens (`useCoWritingHost.ts`'s
 * `end()`), so the window is already back at the SAME before state it started from
 * (T1-4 brief: "After: nothing but the before state").
 *
 * Precedent: Frame.io's and Google Docs' own share dialog, reduced to what two links
 * with no levels need — a name, a link, who is here, one way to end it
 * (`docs/studio/reference/co-writing-grounding-2026-09-17.md` §A8 names `StudioWindow`
 * as the nearest existing shell, since `packages/ui` has no dialog of its own; the T1-4
 * brief names the two products directly).
 */
import { useId, useState, type FormEvent } from 'react'
import { StudioWindow } from '@/shared/StudioWindow'
import { useStudio } from '@/features/session/StudioProvider'
import { errorNotice, infoNotice } from '@/features/session/notice'
import { useCoWritingHostContext } from '@/features/cowriting/react/CoWritingHostContext'
import { useCoWritingNotices } from '@/features/cowriting/react/useCoWritingNotices'
import { PeopleList } from '@/features/cowriting/react/PeopleList'

export interface CoWritingWindowProps {
  open: boolean
  onClose: () => void
}

export function CoWritingWindow({ open, onClose }: CoWritingWindowProps) {
  const host = useCoWritingHostContext()
  const { showNotice } = useStudio()
  // Runs for the session's whole life, not only while this window happens to be open —
  // this component mounts on first open and stays mounted after, the same latch
  // Preferences and Help use (`AppShell.tsx`).
  useCoWritingNotices(host, showNotice)

  const [name, setName] = useState('')
  const [starting, setStarting] = useState(false)
  const fieldId = useId()

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (starting) return
    setStarting(true)
    host
      .start(name.trim())
      .catch(() => showNotice(errorNotice('Something went wrong. Try again.')))
      .finally(() => setStarting(false))
  }

  const copyInvitation = () => {
    const link = host.link
    if (!link) return
    // `navigator.clipboard` itself can be absent (an insecure context) — a plain
    // property read on it must not throw past this handler into the error boundary
    // for what is, to the writer, a small failure with an obvious retry (select the
    // field's own text instead).
    try {
      void navigator.clipboard
        .writeText(link)
        .then(() => showNotice(infoNotice('Invitation copied.')))
        .catch(() => showNotice(errorNotice('The invitation could not be copied.')))
    } catch {
      showNotice(errorNotice('The invitation could not be copied.'))
    }
  }

  return (
    <StudioWindow open={open} title="Write together" onClose={onClose} variant="cowriting">
      {host.snapshot ? (
        <div className="cw-form">
          <p className="w-note">Anyone who has this invitation can write on this page until you end it.</p>
          <div className="cw-invitation-row">
            <input
              className="ed-input ed-input--well cw-invitation-field"
              type="text"
              readOnly
              value={host.link ?? ''}
              onFocus={(event) => event.currentTarget.select()}
              aria-label="The invitation"
            />
            <button type="button" className="ed-control" onClick={copyInvitation}>
              Copy invitation
            </button>
          </div>
          <div className="cw-people">
            <PeopleList people={host.snapshot.people} />
          </div>
          <div className="cw-end-row">
            <button type="button" className="ed-control" onClick={() => host.end()}>
              End for everyone
            </button>
          </div>
        </div>
      ) : (
        <form className="cw-form" onSubmit={submit}>
          <label className="w-label" htmlFor={fieldId}>
            Your name
          </label>
          <input
            id={fieldId}
            className="ed-input ed-input--well"
            type="text"
            value={name}
            autoComplete="off"
            onChange={(event) => setName(event.target.value)}
          />
          {/* Connecting takes a few seconds on a real network; the button says so, since
              a Start that sits unchanged reads as a Start that did nothing. */}
          <button type="submit" className="ed-control" disabled={starting || name.trim() === ''}>
            {starting ? 'Starting…' : 'Start'}
          </button>
        </form>
      )}
    </StudioWindow>
  )
}
