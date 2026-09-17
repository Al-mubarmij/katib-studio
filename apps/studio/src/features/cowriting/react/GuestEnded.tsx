/**
 * The end of a guest's visit, said plainly and once (T1-3b, ADR 0235 §5;
 * `ai-writing-signs.md`) — never an explanation nobody asked for. T1-4 finalises the
 * exact words; these are the plain fact each reason names.
 */
import type { CoWritingEndReason } from '../session'

const REASON_TEXT: Record<CoWritingEndReason, string> = {
  'you-ended': 'You ended this.',
  'you-left': 'You left.',
  'host-ended': 'The host ended this.',
  'host-away': 'The host left.',
  'too-long': 'This ran too long.',
  full: 'This was full.',
  'no-session': 'This could not be found.',
  failed: 'Something went wrong.',
}

export function GuestEnded({ reason }: { reason: CoWritingEndReason | null }) {
  return (
    <div className="cowriting-guest-ended">
      <p role="status">{reason ? REASON_TEXT[reason] : 'This ended.'}</p>
    </div>
  )
}
