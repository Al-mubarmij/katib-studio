/**
 * THE GLYPHS ONLY A PHONE DRAWS: the studio's one icon set (`shared/icons.tsx`), in its form
 * (the size prop, the stroke, hidden from assistive tech), kept in the phone's parts so the
 * desk's entry does not carry them. A module lives in one chunk, so a glyph in `icons.tsx` is
 * downloaded by every desk writer at start even when only a phone screen draws it (ADR 0129's
 * budget; ADR 0247 point 8, the desk never downloads the phone's parts). A glyph the desk also
 * draws stays in `icons.tsx`; one that only a phone draws comes here.
 */
import { DEFAULT_ICON_SIZE, STROKE, type IconProps } from '@/shared/icons'

/**
 * Undo — a hooked arrow turning back to the leading side, Lucide's `undo-2` in this set's
 * stroke: the glyph Notes and Pages on iPhone and Google Docs on Android put in a document's
 * top bar (ADR 0247; `every-command-on-a-phone.md`, the top bar's rows). The button that wears
 * it is named "Undo" and says so on hover. Like the back arrow, it would mirror under an RTL
 * chrome, which the studio does not have (`BackControl.tsx`'s note).
 */
export function UndoIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.8" className={className} width={size} height={size} {...STROKE}>
      <path d="M9 14 4 9l5-5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/** {@link UndoIcon}'s mirror, Lucide's `redo-2`: the held Undo's Redo row wears it. */
export function RedoIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.8" className={className} width={size} height={size} {...STROKE}>
      <path d="m15 14 5-5-5-5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/**
 * Two people, one behind the other: the mark on a shared project's row in the phone's Library
 * (S-5). Google Drive marks a shared file with the same people glyph; the path data is Lucide's
 * own `users` (research/icon-systems.md, the studio's glyph source).
 */
export function PeopleIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.8" className={className} width={size} height={size} {...STROKE}>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/**
 * A folder (lucide `folder`, path data as published): a new project, at the head of the phone
 * Library's New menu (the phone design's mock 05b, Drive's New). Decorative: the row's words
 * name it.
 */
export function FolderIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.8" className={className} width={size} height={size} {...STROKE}>
      <path
        d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/**
 * A page with its corner turned (lucide `file`, path data as published): what comes in from a
 * file, in the phone Library's New menu (mock 05b). Decorative, like every glyph here.
 */
export function DocumentIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.8" className={className} width={size} height={size} {...STROKE}>
      <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M14 2v4a2 2 0 0 0 2 2h4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
