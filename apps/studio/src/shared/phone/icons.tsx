/**
 * THE GLYPHS ONLY A PHONE DRAWS: the studio's one icon set (`shared/icons.tsx`), in its form
 * (the size prop, the stroke, hidden from assistive tech), kept in the phone's parts so the
 * desk's entry does not carry them. A module lives in one chunk, so a glyph in `icons.tsx` is
 * downloaded by every desk writer at start even when only a phone screen draws it (ADR 0129's
 * budget; ADR 0247 point 8, the desk never downloads the phone's parts). A glyph the desk also
 * draws stays in `icons.tsx`; one that only a phone draws comes here.
 */
import { DEFAULT_ICON_SIZE, STROKE, type IconProps } from '@/shared/icons'

/** The reorder handle at a row's trailing end in the Outline's Edit (UIKit's reorder control:
 *  "gray, multiple horizontal bar control on the right side of the cell"). */
export function ReorderIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.6" className={className} width={size} height={size} {...STROKE}>
      <path d="M5 8.5h14M5 12h14M5 15.5h14" strokeLinecap="round" />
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

/**
 * A keyboard — Lucide's `keyboard`, transcribed whole. The phone's Format and Insert sheets
 * open in the keyboard's place (the phone design's §6.6); their bar's trailing button, "Show
 * keyboard", brings the keyboard back and wears this glyph, Pages' own face for the same act
 * (`reference/patterns/the-bar-above-the-keyboard.md`). Here, not in `icons.tsx`: only a phone
 * draws it (`keyboardSheets.tsx`).
 */
export function KeyboardIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.8" className={className} width={size} height={size} {...STROKE}>
      <rect width="20" height="16" x="2" y="4" rx="2" />
      <path d="M6 8h.01M10 8h.01M14 8h.01M18 8h.01M8 12h.01M12 12h.01M16 12h.01M7 16h10" strokeLinecap="round" />
    </svg>
  )
}

/**
 * Undo — a hooked arrow turning back to the leading side, Lucide's `undo-2` in this set's
 * stroke: the glyph Notes and Pages on iPhone and Google Docs on Android put in a document's
 * top bar and on the bar above the keyboard (ADR 0247; `every-command-on-a-phone.md`, the top
 * bar's rows). Here, not in `icons.tsx`: the bar above the keyboard is a phone-only chunk
 * (`keyboardSheets.tsx`'s `KeyboardToolbar`, ADR 0129, ADR 0247 point 8), and `editorScreens.tsx`
 * draws the same glyph for the desk's own Undo/Redo menu rows on a phone. The button that wears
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
 * A globe (lucide `globe`, path data as published): a material added from a web address, in
 * the Materials list's Add a material menu (mock 62).
 */
export function GlobeIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.8" className={className} width={size} height={size} {...STROKE}>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20M2 12h20" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/**
 * A clipboard (lucide `clipboard`, path data as published): a material made from pasted text,
 * in the same menu (mock 62).
 */
export function ClipboardIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.8" className={className} width={size} height={size} {...STROKE}>
      <rect width="8" height="4" x="8" y="2" rx="1" />
      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/**
 * A square of lines (lucide `square-menu`, path data as published): a material's "Sources and
 * passages", the one standing icon in its top bar (the phone design's §7.14, ▤ in mock 63).
 */
export function SourcesIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.8" className={className} width={size} height={size} {...STROKE}>
      <rect width="18" height="18" x="3" y="3" rx="2" />
      <path d="M7 8h10M7 12h10M7 16h10" strokeLinecap="round" />
    </svg>
  )
}

/** Two lines into one (lucide `merge`, path data as published): several notes made one, at the foot of
 *  the Notebook's list (ADR 0262, drawing 10). */
export function MergeIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.6" className={className} width={size} height={size} {...STROKE}>
      <path d="m8 6 4-4 4 4M12 2v10.3a4 4 0 0 1-1.172 2.872L4 22M20 22l-5-5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
