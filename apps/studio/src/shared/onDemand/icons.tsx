/**
 * Glyphs drawn only by a desk surface that loads on demand. A module ships in one chunk, so a
 * glyph in `shared/icons.tsx` loads with the entry for every writer (ADR 0129). Each glyph here
 * ships in the chunk of the surface that draws it. Same form as `shared/icons.tsx`; a phone's
 * own glyphs are in `shared/phone/icons.tsx`.
 */
import { DEFAULT_ICON_SIZE, STROKE, type IconProps } from '@/shared/icons'

/** Last edit's clock, at the top right of the editor (`version-history-in-a-document.md` row 1). */
export function ClockIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.7" className={className} width={size} height={size} {...STROKE}>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 8v4l3 2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
