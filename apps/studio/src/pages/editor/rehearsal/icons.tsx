/**
 * The rehearsal's glyphs: the stopwatch (Rehearse timings) and the microphone (Record the read) in
 * the Teleprompter's controls, and the dot that says it records. Their own file, in the form of
 * `shared/icons.tsx`, so that they ship in the lenses' chunk and not at the start (ADR 0129).
 */
import { DEFAULT_ICON_SIZE, STROKE, type IconProps } from '@/shared/icons'

export function StopwatchIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.7" className={className} width={size} height={size} {...STROKE}>
      <circle cx="12" cy="13.5" r="7" />
      <path d="M12 10v3.5M10 3.5h4M12 3.5v3M17.5 7l1.5 1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function MicrophoneIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.7" className={className} width={size} height={size} {...STROKE}>
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3M9 21h6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/** Red while it records, grey while it does not (`reference/patterns/recording-a-read.md`). The
 *  word beside it says the same, on its line: the app's icons are blocks of their own. */
export function RecordingDot({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 10 10" width="10" height="10" style={{ display: 'inline' }} aria-hidden="true" data-recording={on}>
      <circle cx="5" cy="5" r="5" fill={on ? 'var(--w-mark-red)' : 'var(--w-ink-secondary)'} />
    </svg>
  )
}
