/**
 * The studio's one icon set (F5; C-054). Before this file, every icon was redrawn
 * inline, one-off, wherever a component needed one — 35 separate `<svg>` literals
 * across 14 files, several of them the identical path data copied by hand. The guard
 * that keeps it that way is the `elements: ['svg']` row in `app/patterns.test.ts`,
 * which fails the build on any `<svg` written outside this file: the same table shape
 * this project already uses for a reserved word (`vocabulary.test.ts`) or an
 * interactive pattern, applied to a drawn glyph.
 *
 * Every icon is presentational only — `aria-hidden="true"` on the root — because the
 * NAME belongs to the control that wears it (a `button`'s `aria-label`, a `title` for
 * the hover tooltip), never to the glyph. A caller that needs to rotate a disclosure
 * triangle or otherwise hook the root element still can, through `className`.
 *
 * ── EVERY ICON HAS A SIZE, AND THAT IS FIXED HERE RATHER THAN AT THE CALL SITE ─────
 *
 * An `<svg>` with a `viewBox` and no width or height is a replaced element with no
 * intrinsic size, and a browser gives it the CSS default of 300×150. So an icon that
 * arrives somewhere with no sizing rule does not render slightly wrong — it renders
 * enormous. When this file replaced the inline literals, eight call sites lost the
 * `width="15"` they had been carrying and did exactly that.
 *
 * The rule, and it is the only one: **a `size` prop with a sane default of 16**, written
 * out as the `width`/`height` ATTRIBUTES. The convention is the one lucide, Feather and
 * Heroicons all ship, and the reason to prefer it here over `width: 1em` plus a
 * font-size is the cascade: presentation attributes lose to every stylesheet rule, so
 * the studio's thirteen existing host rules (`.ed-find-btn svg`, `.pt-move-btn svg`, …)
 * keep winning exactly as they do today, and nothing has to be migrated. A `1em` icon
 * would instead be at the mercy of whatever font-size its host happened to set, which
 * for `.icon-btn` is the 12px meta face — not the 15px those buttons actually want.
 *
 * A caller may therefore say `size={15}`, or say nothing and get 16. It cannot get 300.
 */
interface IconProps {
  className?: string
  /**
   * Edge length in CSS pixels. A host stylesheet rule still overrides it, because these
   * are attributes and that is the point — see the note above.
   */
  size?: number
}

/** The size an icon renders at when nobody says otherwise: the studio's chrome glyph. */
const DEFAULT_ICON_SIZE = 16

const STROKE = {
  fill: 'none',
  stroke: 'currentColor',
  'aria-hidden': true as const,
}

export function ChevronUpIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.8" className={className} width={size} height={size} {...STROKE}>
      <path d="M6 15l6-6 6 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function ChevronDownIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.8" className={className} width={size} height={size} {...STROKE}>
      <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/** The disclosure/collapse glyph. Rotated by CSS when a caller needs the flipped state. */
export function ChevronRightIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.8" className={className} width={size} height={size} {...STROKE}>
      <path d="M9 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function ChevronLeftIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.8" className={className} width={size} height={size} {...STROKE}>
      <path d="M15 6l-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function CloseIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.8" className={className} width={size} height={size} {...STROKE}>
      <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
    </svg>
  )
}

/**
 * A lighter, more inset close glyph for a dense control cluster (Find/Replace's own
 * bar) — kept apart from {@link CloseIcon} rather than forced to match it, because the
 * two are a deliberate weight difference, not an accidental redraw (C-054's inventory).
 */
export function CloseSmallIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.8" className={className} width={size} height={size} {...STROKE}>
      <path d="M7 7l10 10M17 7L7 17" strokeLinecap="round" />
    </svg>
  )
}

export function PlusIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.8" className={className} width={size} height={size} {...STROKE}>
      <path d="M12 5v14M5 12h14" strokeLinecap="round" />
    </svg>
  )
}

export function CheckIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="2" className={className} width={size} height={size} {...STROKE}>
      <path d="M5 12l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function PencilIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.7" className={className} width={size} height={size} {...STROKE}>
      <path d="M4 20h4L18.5 9.5a2.1 2.1 0 0 0-3-3L5 17v3Z" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  )
}

export function TrashIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.7" className={className} width={size} height={size} {...STROKE}>
      <path
        d="M5 7h14M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2m-8 0 1 13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1l1-13"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function DuplicateIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.7" className={className} width={size} height={size} {...STROKE}>
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function SearchIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.7" className={className} width={size} height={size} {...STROKE}>
      <circle cx="11" cy="11" r="7" />
      <path d="M21 21l-4-4" strokeLinecap="round" />
    </svg>
  )
}

/** Skim's lens glyph: the open eye every reading-mode icon set uses. */
export function EyeIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.8" className={className} width={size} height={size} {...STROKE}>
      <path
        d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="12" r="3" />
    </svg>
  )
}

export function FocusIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.8" className={className} width={size} height={size} {...STROKE}>
      <path
        d="M4 9V6a2 2 0 0 1 2-2h3M15 4h3a2 2 0 0 1 2 2v3M20 15v3a2 2 0 0 1-2 2h-3M9 20H6a2 2 0 0 1-2-2v-3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function LanesIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.8" className={className} width={size} height={size} {...STROKE}>
      <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
    </svg>
  )
}

/** Shorts' film-strip glyph. */
export function ClipIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.8" className={className} width={size} height={size} {...STROKE}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M8 5v14M16 5v14" strokeLinecap="round" />
    </svg>
  )
}

/**
 * The chain-link glyph: Coverage's "which parts rest on a source" lens, and the
 * formatting toolbar's "Link source passage" command (`edit.linkSourcePassage`,
 * ADR 0020) — the same idea, a manuscript passage linked to where it came from.
 */
export function LinkIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.8" className={className} width={size} height={size} {...STROKE}>
      <path
        d="M10 13a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1.5 1.5M14 11a4 4 0 0 0-5.66 0l-3 3A4 4 0 0 0 11 19.66l1.5-1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function PrompterIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.8" className={className} width={size} height={size} {...STROKE}>
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M12 16v4M8 20h8" strokeLinecap="round" />
    </svg>
  )
}

/**
 * The Preview lens (ADR 0074): the universal video-player play triangle inside a frame —
 * the script played through as a video mockup.
 */
export function PlayIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.8" className={className} width={size} height={size} {...STROKE}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M10 9.5l4.5 2.5-4.5 2.5z" strokeLinejoin="round" />
    </svg>
  )
}

/**
 * The Preview player's transport glyphs (ADR 0074 addendum, 2026-08-22). A real video
 * player's control bar wears ICONS with the accessible name on the button, never the word
 * "Play" printed on the face — the icon-only pattern the studio already ships on
 * MaterialReader's Add/Close. These five transcribe real players' own glyphs rather than
 * being composed here: the bare play triangle and two-bar pause of native `<video>` / Plyr
 * / Video.js `PlayToggle`, the CC rectangle, the settings cog, and the maximise/minimise
 * corner brackets (lucide's `captions`, `settings`, `maximize` / `minimize`). This is a
 * DIFFERENT glyph from {@link PlayIcon}, the framed "this is a video" mark that ENTERS the
 * lens from the status bar — that one is untouched.
 */
export function PlayTriangleIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.8" className={className} width={size} height={size} {...STROKE}>
      <path d="M7 5l12 7-12 7z" strokeLinejoin="round" />
    </svg>
  )
}

export function PauseIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="2" className={className} width={size} height={size} {...STROKE}>
      <path d="M9 5v14M15 5v14" strokeLinecap="round" />
    </svg>
  )
}

/** The internationally recognised CC glyph: a rounded rectangle with short bars (lucide `captions`). */
export function CaptionsIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.8" className={className} width={size} height={size} {...STROKE}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M7 11h2M13 11h4M7 15h4M15 15h2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/** The settings cog — a toothed circle around a hub (lucide `settings`); YouTube's gear. */
export function SettingsIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.8" className={className} width={size} height={size} {...STROKE}>
      <path
        d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2Z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="12" r="3" />
    </svg>
  )
}

/** Enter full screen — four corner brackets pointing outward (lucide `maximize`). */
export function FullscreenIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.8" className={className} width={size} height={size} {...STROKE}>
      <path
        d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** {@link FullscreenIcon}'s mirror — brackets pointing inward, for the exit state (lucide `minimize`). */
export function FullscreenExitIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.8" className={className} width={size} height={size} {...STROKE}>
      <path
        d="M8 3v3a2 2 0 0 1-2 2H3M21 8h-3a2 2 0 0 1-2-2V3M3 16h3a2 2 0 0 1 2 2v3M16 21v-3a2 2 0 0 1 2-2h3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function BookIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.8" className={className} width={size} height={size} {...STROKE}>
      <path
        d="M12 6c-1.5-1.3-3.5-2-6-2v14c2.5 0 4.5.7 6 2 1.5-1.3 3.5-2 6-2V4c-2.5 0-4.5.7-6 2Z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M12 6v14" strokeLinecap="round" />
    </svg>
  )
}

/**
 * The panel-toggle glyph: a rectangle with its LEADING third filled — VS Code's title-bar
 * Primary Side Bar button and Xcode's Navigator button (the left of its three-button
 * toolbar cluster) both draw this exact shape for "the panel on this side, on or off"
 * (docs/studio/research/view-switchers-and-window-chrome.md, "Where dock and panel
 * toggles live — checked 2026-08-21"). This studio's chrome is LTR, so leading = left —
 * the Navigator status-bar toggle wears this one. {@link PanelRightIcon} is its mirror.
 */
export function PanelLeftIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.8" className={className} width={size} height={size} {...STROKE}>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M9 4v16" />
      <rect x="4" y="5" width="4" height="14" rx="1" fill="currentColor" stroke="none" />
    </svg>
  )
}

/** {@link PanelLeftIcon}'s mirror — the TRAILING third filled, for a right-hand panel
 *  toggle. The Properties status-bar toggle wears this one (same citation). */
export function PanelRightIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.8" className={className} width={size} height={size} {...STROKE}>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M15 4v16" />
      <rect x="16" y="5" width="4" height="14" rx="1" fill="currentColor" stroke="none" />
    </svg>
  )
}

export function LockIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.8" className={className} width={size} height={size} {...STROKE}>
      <rect x="5" y="11" width="14" height="9" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" strokeLinecap="round" />
    </svg>
  )
}

export function CommentIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.8" className={className} width={size} height={size} {...STROKE}>
      <path
        d="M20 4H4a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h4v3l4-3h8a1 1 0 0 0 1-1V5a1 1 0 0 0-1-1Z"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/**
 * The highlighter's chisel-tip marker — a distinct silhouette from {@link PencilIcon}'s
 * thin nib, so Bold/Italic/Underline's plain letterforms (already styled via CSS, not
 * drawn — Docs' and Word's own convention) sit beside a mark that reads as "a wide
 * stroke of colour" rather than "handwriting" (research base: F5, FIX-PHASES.md).
 */
export function HighlightIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.8" className={className} width={size} height={size} {...STROKE}>
      <path
        d="M11.5 17.5 4 21l1.8-6.8L15.6 4.4a2 2 0 0 1 2.8 0l1.2 1.2a2 2 0 0 1 0 2.8Z"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <path d="M13.5 6.3l4.2 4.2" />
    </svg>
  )
}

/** Text colour's "A" over a colour bar — the convention Word, Docs and Pages all share. */
export function ColourIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.8" className={className} width={size} height={size} {...STROKE}>
      <path d="M6 15l4.5-10 4.5 10M7.5 11.5h6" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="4" y="18" width="16" height="3" rx="1" fill="currentColor" stroke="none" />
    </svg>
  )
}

/**
 * ── THE PREVIEW LENS'S FOOTAGE-TYPE MOTIFS (ADR 0085) ──────────────────────────────
 *
 * Grounding: `research/shot-type-depiction-and-prompter-font-size.md`. The finding that
 * decides every shape below: there is NO standard icon language for footage type (unlike
 * the play triangle, or CC for captions), so each motif stays a plainly RECOGNISABLE
 * OBJECT — a person, a monitor, a photo — never a symbol a writer would have to learn.
 * The four PROVENANCE types (original / stock / archival / re-enactment) have no picture
 * anywhere in the trade — they differ by rights and source, not appearance — so they
 * share {@link FootageIcon} and are told apart by their pack LABEL underneath, never by an
 * invented per-type glyph. Depiction is static throughout (the trade animates only camera
 * MOVES, never a static type), matching this studio's own "a drawing, never a file" rule.
 */

/** `footage.talking-head` — the Boords framing figure: a head and a shoulders arc. */
export function FootageTalkingHeadIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.8" className={className} width={size} height={size} {...STROKE}>
      <circle cx="12" cy="9" r="3.4" />
      <path d="M5.5 19Q12 11 18.5 19" strokeLinecap="round" />
    </svg>
  )
}

/** `footage.screen-recording` — a browser/monitor window with a cursor. */
export function FootageScreenRecordingIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.8" className={className} width={size} height={size} {...STROKE}>
      <rect x="3" y="4" width="18" height="15" rx="2" />
      <path d="M3 8h18" strokeLinecap="round" />
      <path d="M10 11l6 3.2-2.6.9-.9 2.6z" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  )
}

/** `footage.graphic` (Graphic / motion graphic) — a cluster of plain overlapping shapes. */
export function FootageGraphicIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.8" className={className} width={size} height={size} {...STROKE}>
      <rect x="5" y="11" width="7" height="7" rx="1" />
      <circle cx="14" cy="9" r="3.6" />
      <path d="M12 20l5-8 5 8z" strokeLinejoin="round" />
    </svg>
  )
}

/**
 * `footage.animation` — a bouncing ball caught at the top of its arc, the reference chart
 * every animation tutorial draws. Kept deliberately distinct from {@link FootageGraphicIcon}'s
 * flat, static shape cluster.
 */
export function FootageAnimationIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.8" className={className} width={size} height={size} {...STROKE}>
      <path d="M3 18C5 10 8 6 12 6C16 6 19 10 21 18" strokeLinecap="round" />
      <circle cx="12" cy="6" r="2.1" fill="currentColor" stroke="none" />
    </svg>
  )
}

/** `footage.still` (Still or photo) — the universal image icon: a frame, a sun, a mountain. */
export function FootageStillIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.8" className={className} width={size} height={size} {...STROKE}>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <circle cx="8" cy="9" r="1.8" fill="currentColor" stroke="none" />
      <path d="M4 17L8.5 12.5 12 16 16 11.5 20 17" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/** `footage.text-on-screen` — a block of text lines, varied width so it reads as prose, not a list. */
export function FootageTextOnScreenIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.8" className={className} width={size} height={size} {...STROKE}>
      <path d="M4 7h16M4 12h11M4 17h14" strokeLinecap="round" />
    </svg>
  )
}

/**
 * The shared FOOTAGE motif — `footage.original`, `footage.stock`, `footage.archival`,
 * `footage.reenactment`, and the fallback for any unknown/absent footage-type id. It is
 * {@link PlayIcon} itself, not a redrawn duplicate: that play-triangle-in-a-frame shape
 * already means "recorded video" in this studio (its own doc comment above), which is
 * exactly the one honest picture the four provenance types can share — they have no
 * distinct appearance in the trade, only a different label and source.
 */
export const FootageIcon = PlayIcon
