/**
 * Glyphs that only a shared project's page draws. They follow `shared/icons.tsx` (a size prop,
 * the stroke, hidden from screen readers) but live here, beside the shared project's code. A
 * module goes into one chunk, so a glyph in `icons.tsx` is downloaded by every writer at start
 * (ADR 0129's budget). `shared/phone/icons.tsx` does the same for a phone's glyphs. */
import { DEFAULT_ICON_SIZE, STROKE, type IconProps } from '@/shared/icons'

/** Suggesting, on the mode button and its menu (`suggesting-edits.md` rows 1 and 4): Docs' speech
 *  box with a pencil in it, drawn from the studio's comment box (`CommentIcon`) and pencil. */
export function SuggestIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.8" className={className} width={size} height={size} {...STROKE}>
      <path d="M20 4H4a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h4v3l4-3h8a1 1 0 0 0 1-1V5a1 1 0 0 0-1-1Z" strokeLinejoin="round" />
      <path d="M8.5 13.5h1.6l5.3-5.3a1.1 1.1 0 0 0-1.6-1.6l-5.3 5.3v1.6Z" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  )
}

/** Viewing (rows 1 and 6): an eye, Docs' glyph for it; the path data is Lucide's own `eye`
 *  (research/icon-systems.md, the studio's glyph source). */
export function EyeIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.8" className={className} width={size} height={size} {...STROKE}>
      <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" strokeLinejoin="round" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  )
}
