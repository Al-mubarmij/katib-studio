/**
 * NOTIFICATIONS (S-9; ADR 0236 §1 point 10) — a `StudioWindow` variant, opened from the account
 * menu's "Notifications…" row and from the line at the foot of every comment email
 * (`?notifications`). Three choices of which emails about comments come: all comments in the
 * projects the person owns or edits, only replies and mentions (the default), or none. The
 * choice is saved the moment it is made, as Preferences saves, and read from the server each
 * time the window opens; nothing of it is kept in the browser.
 *
 * Every call is a dynamic `import('@/features/account/accountClient')`, the same on-demand
 * idiom `AccountWindow.tsx` uses beside it. The choices are native radios beside their own text,
 * the vertical list Preferences' `ChoiceGroup` draws, in its classes (`patterns.test.ts`'s
 * single-choice row).
 *
 * Precedent: Google Docs' comment notification settings — "All comments", "Comments for you"
 * ("Only yours") and "None" — and Figma's own three levels of comment email ("Everything",
 * "Just mentions and replies", "Nothing"), both read in the grounding's part A §10
 * (`reference/shared-projects-grounding-2026-09-23.md`); the owner passed it as the checkpoint's
 * screen 14 (ADR 0236 §6).
 */
import { useEffect, useState } from 'react'
import { StudioWindow } from '@/shared/StudioWindow'
import type { CommentEmails } from '@/features/account/accountClient'

export interface NotificationsWindowProps {
  open: boolean
  onClose: () => void
}

const CHOICES: readonly { id: CommentEmails; label: string; blurb: string }[] = [
  { id: 'all', label: 'All comments', blurb: 'New comments in the projects you own or edit, plus replies and mentions.' },
  { id: 'replies', label: 'Replies and mentions', blurb: 'Replies to your comments and to comments you replied to, and when someone mentions you.' },
  { id: 'none', label: 'None', blurb: 'No emails about comments.' },
]

const LEGEND = 'Email me about comments'

export function NotificationsWindow({ open, onClose }: NotificationsWindowProps) {
  const [choice, setChoice] = useState<CommentEmails | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return
    let cancelled = false
    setError(null)
    void (async () => {
      const { fetchNotifications } = await import('@/features/account/accountClient')
      const read = await fetchNotifications()
      if (cancelled) return
      if (read === null) setError('Your choice could not be loaded. Try again.')
      else setChoice(read)
    })()
    return () => {
      cancelled = true
    }
  }, [open])

  const choose = async (next: CommentEmails) => {
    const before = choice
    setChoice(next)
    setError(null)
    const { saveNotifications } = await import('@/features/account/accountClient')
    const outcome = await saveNotifications(next)
    if (!outcome.ok) {
      setChoice(before)
      setError(outcome.message)
    }
  }

  return (
    <StudioWindow open={open} title="Notifications" onClose={onClose} variant="notifications">
      <div className="acct-form">
        <fieldset className="pw-fieldset">
          <legend className="w-label pw-legend">{LEGEND}</legend>
          <ul className="pw-choices" role="radiogroup" aria-label={LEGEND}>
            {CHOICES.map((option) => (
              <li key={option.id} className="pw-choice">
                <label className="pw-choice-label">
                  <input
                    type="radio"
                    name="comment-emails"
                    value={option.id}
                    checked={choice === option.id}
                    disabled={choice === null}
                    onChange={() => void choose(option.id)}
                  />
                  <span className="pw-choice-text">
                    <span className="w-value pw-choice-name">{option.label}</span>
                    <span className="w-note pw-choice-blurb">{option.blurb}</span>
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </fieldset>
        {error && (
          <p className="w-note w-note--loud is-error" role="alert">
            {error}
          </p>
        )}
      </div>
    </StudioWindow>
  )
}
