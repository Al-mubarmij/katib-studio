/**
 * The end of a guest's visit, said plainly and once (T1-3b/T1-4, ADR 0235 §5;
 * `ai-writing-signs.md`) — never an explanation nobody asked for. The wording is
 * decided (ADR 0235, T1-4 brief), one plain sentence per reason.
 *
 * THE LOOK (T1-4) is `SmallScreenGate`'s own whole-screen, centred form (see
 * `GuestArrival.tsx`'s header for why that is the reusable precedent here, and
 * `cowriting.css` for the shared rules).
 *
 * `you-ended` is never produced for a GUEST — only the writer's own side ever reaches
 * that reason, and this component is guest-only — but `CoWritingEndReason` is one type
 * for both, so the table still names every member (ADR 0039: one word, one thing).
 */
import type { CoWritingEndReason } from '../session'

const REASON_TEXT: Record<CoWritingEndReason, string> = {
  'you-ended': 'You ended this.',
  'you-left': 'You left.',
  'host-ended': 'The writer ended it.',
  'host-away': 'The writer left, so it ended.',
  'too-long': 'It ran for twelve hours and ended.',
  full: 'Five people are already writing. Try again later.',
  'no-session': 'This invitation no longer works.',
  failed: 'Something went wrong. Ask for a new invitation.',
}

export function GuestEnded({ reason }: { reason: CoWritingEndReason | null }) {
  return (
    <div className="cowriting-guest-ended">
      <p className="w-page-title" role="status">
        {reason ? REASON_TEXT[reason] : 'This ended.'}
      </p>
    </div>
  )
}
