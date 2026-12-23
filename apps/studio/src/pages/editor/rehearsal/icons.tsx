/**
 * The stopwatch: Rehearse timings in the Teleprompter's controls. Its own file, in the form of
 * `shared/icons.tsx`, so that it ships in the lenses' chunk and not at the start (ADR 0129).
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
