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

/** The Outline's glyph on a phone: a list of three rows, each a dot and its line, as the
 *  outline buttons of Docs and Ulysses draw it (the phone design's §6.2). */
export function OutlineIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.8" className={className} width={size} height={size} {...STROKE}>
      <path d="M9 6.5h11M9 12h11M9 17.5h11" strokeLinecap="round" />
      <path d="M4.5 6.5h.01M4.5 12h.01M4.5 17.5h.01" strokeLinecap="round" strokeWidth="2.6" />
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

/**
 * The two paragraph-direction glyphs (ADR 0175) — a pilcrow with the arrow the text
 * flows toward. Transcribed verbatim from lucide-static 1.40.0's `pilcrow-left.svg` and
 * `pilcrow-right.svg` (ISC), the same source every other action glyph on the formatting
 * toolbar comes from. Word draws its own pair the same way, a paragraph mark carrying a
 * direction arrow.
 */
export function DirectionRtlIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.8" className={className} width={size} height={size} {...STROKE}>
      <path d="M14 3v11" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M14 9h-3a3 3 0 0 1 0-6h9" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M18 3v11" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M22 18H2l4-4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="m6 22-4-4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function DirectionLtrIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.8" className={className} width={size} height={size} {...STROKE}>
      <path d="M10 3v11" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M10 9H7a1 1 0 0 1 0-6h8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M14 3v11" strokeLinecap="round" strokeLinejoin="round" />
      <path d="m18 14 4 4H2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="m22 18-4 4" strokeLinecap="round" strokeLinejoin="round" />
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

/**
 * Restart — back to the start of the read (owner register 2026-08-27, issue 3). Plyr
 * ships `restart` as its own control, SEPARATE from rewind ("Restart" is its tooltip
 * word), and the conventional glyph family is the counter-clockwise circular arrow
 * (lucide/Feather `rotate-ccw`) — not the double-triangle skip-to-start, which belongs
 * to track lists this lens does not have.
 */
export function RestartIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.8" className={className} width={size} height={size} {...STROKE}>
      <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M3 3v5h5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/**
 * The internationally recognised CC glyph: a rounded rectangle with short bars (lucide
 * `captions`). Two wearers: the Preview player's captions toggle (ADR 0074 addendum),
 * and the formatting toolbar's "Add on-screen text" button (ADR 0136 addendum, G12).
 * The second is an HONEST REACH, named as such in the corpus rather than passed off as
 * a convention: no glyph anywhere in Lucide, Feather or Material Symbols is drawn
 * specifically for "lower third / on-screen text" as distinct from closed captioning,
 * so `captions` is the nearest real glyph — which is why that button must keep its
 * `title` tooltip carrying the words (research/icon-systems.md, G12 section).
 */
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
 * The status bar's view rail (ADR 0137) wears these three — the standard stroke-icon
 * vocabulary's own glyphs, transcribed from the Feather/Lucide set this file already
 * follows for its sizing convention (see the head comment), never composed from taste:
 *
 *  · Brief — `file-text`, the document-with-lines pictogram: a sheet with a folded
 *    corner and text rules, the near-universal "the written brief" glyph.
 *  · Packaging — `tag`, the label/metadata pictogram: titles, thumbnail text,
 *    description and tags are exactly the labelling a piece is met by.
 *  · Deliverables — `package`, the sealed-box pictogram: what gets handed onward,
 *    the same glyph npm and GitHub Packages wear for the identical noun.
 */
export function BriefIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.8" className={className} width={size} height={size} {...STROKE}>
      <path
        d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M14 3v5h5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M9 13h6M9 17h6" strokeLinecap="round" />
    </svg>
  )
}

export function PackagingIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.8" className={className} width={size} height={size} {...STROKE}>
      <path
        d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8Z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="7.5" cy="7.5" r="0.5" fill="currentColor" stroke="none" />
    </svg>
  )
}

export function DeliverablesIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.8" className={className} width={size} height={size} {...STROKE}>
      <path
        d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M3.3 7 12 12l8.7-5M12 22V12" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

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

/** The bottom member of the same family — the LOWER third filled: VS Code's own Panel
 *  toggle in its title-bar layout controls draws this shape (same citation as
 *  {@link PanelLeftIcon}). The merged Shelf toggle wears it — one toggle per panel
 *  since the Findings toggle folded into it (ADR 0137 addendum, register row 54). */
export function PanelBottomIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.8" className={className} width={size} height={size} {...STROKE}>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M3 15h18" />
      <rect x="4" y="16" width="16" height="3" rx="1" fill="currentColor" stroke="none" />
    </svg>
  )
}

/**
 * Two columns side by side — the Side by side lens's own chip (ADR 0232). Lucide's
 * `columns-2` is this glyph in the house set this file already draws from
 * (research/icon-systems.md, G10: the studio's icons follow the Lucide stroke family):
 * the same rounded plate the three panel toggles above draw, with the divider down the
 * MIDDLE and neither side filled — nothing is on or off here, the plate is simply in
 * two. Kept at their geometry rather than Lucide's own `x=3 y=3 18×18`, so the four sit
 * on one baseline in the status bar.
 */
export function ColumnsIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.8" className={className} width={size} height={size} {...STROKE}>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M12 4v16" />
    </svg>
  )
}

/**
 * The universal padlock — "protected, do not change". The formatting toolbar's
 * "Keep as-is (do not translate)" button wears it (ADR 0136 addendum, G12): every icon
 * set uses this glyph for the meaning, no genre-specific research needed
 * (research/icon-systems.md, G12 section).
 */
export function LockIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.8" className={className} width={size} height={size} {...STROKE}>
      <rect x="5" y="11" width="14" height="9" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" strokeLinecap="round" />
    </svg>
  )
}

/**
 * Two people, one behind the other — the mark on a shared project's card in the library (S-5).
 * Google Drive marks a shared file with the same people glyph; the path data is Lucide's own
 * `users` (research/icon-systems.md, the studio's glyph source).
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

/**
 * The kebab (⋮), one of the two glyphs PatternFly's own Toolbar/Overflow-menu
 * guidelines name for "the rest of the actions live behind one button" (the other is
 * a double-chevron; the kebab is also what Docs' own toolbar overflow wears).
 * Transcribed for ADR 0136; research/toolbars-and-formatting-controls.md, seventh
 * pass. Since the ADR 0136 addendum (owner register row 30) its toolbar job is
 * narrowed to the RESPONSIVE overflow — it renders only when the bar is too narrow
 * for its own buttons; the library card's ⋯ menu (ADR 0138) is its other wearer.
 */
export function MoreIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} width={size} height={size} {...STROKE}>
      <circle cx="12" cy="5.5" r="1.5" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
      <circle cx="12" cy="18.5" r="1.5" fill="currentColor" stroke="none" />
    </svg>
  )
}

/**
 * A square with an arrow out of its corner (lucide `external-link`): the pane's "Open in
 * full", which is Scrivener's own "square with an arrow, near the right of the
 * copyholder's header bar" (`reference/patterns/the-reading-pane-beside-the-editor.md`,
 * Elements row 3; ADR 0244 §3). Decorative: the button wearing it carries the name.
 */
export function OpenInFullIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} width={size} height={size} {...STROKE}>
      <path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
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
 * The download glyph — the "arrow into a tray" form near-universally recognised for
 * the act. Path data transcribed verbatim from Lucide's own `download` icon source
 * (tagged "import · export · save"); transcribed for ADR 0138's library card menu;
 * research/icon-systems.md, 2026-08-27 (G10) section. Decorative like every glyph
 * here: the NAME lives on the menu row's own text or the wearing control's label.
 */
export function DownloadIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.8" className={className} width={size} height={size} {...STROKE}>
      <path d="M12 15V3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="m7 10 5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/*
 * ── THE TOOLBAR'S FIVE SELECTION-ACTION GLYPHS (ADR 0136 addendum, G12) ────────────
 *
 * The owner's register-row-30 correction: the five selection actions are ICON buttons
 * on the formatting bar, not text rows behind a kebab. Each glyph below is transcribed
 * VERBATIM from Lucide's own published path data (lucide.dev, fetched 2026-08-27;
 * research/icon-systems.md, G12 section) — the same house vocabulary `MoreIcon` and
 * `DownloadIcon` already draw from, never composed here. Two of the five reuse glyphs
 * this file already had: {@link CaptionsIcon} (on-screen text — the honest reach, see
 * its own comment) and {@link LockIcon} (keep as-is / do not translate).
 */

/**
 * A literal quotation mark (lucide `quote`) — the formatting toolbar's "Add quote
 * card". The most direct match of the five: the glyph IS the object the action makes.
 */
export function QuoteIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.8" className={className} width={size} height={size} {...STROKE}>
      <path
        d="M16 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/**
 * The clapperboard slate (lucide `clapperboard`, tagged movie/film/camera) — the
 * formatting toolbar's "Add to shot list". The one glyph of the five with a single,
 * unambiguous real-world referent: the standard film-production mark.
 */
export function ClapperboardIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.8" className={className} width={size} height={size} {...STROKE}>
      <path
        d="M20.2 6 3 11l-.9-2.4c-.3-1.1.3-2.2 1.3-2.5l13.5-4c1.1-.3 2.2.3 2.5 1.3Z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="m6.2 5.3 3.1 3.9" strokeLinecap="round" strokeLinejoin="round" />
      <path d="m12.4 3.4 3.1 4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M3 11h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/**
 * The speaker-with-soundwaves "hear it" glyph (lucide `volume-2`) — the formatting
 * toolbar's "Add pronunciation guide". It also means "turn up volume" generically;
 * the ACTION context (a button attached to one selected word, its name in the
 * tooltip) does the disambiguating, the same way the corpus's own B/I/U pass found
 * context does the work for reused letterform glyphs.
 */
export function VolumeIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.8" className={className} width={size} height={size} {...STROKE}>
      <path
        d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M16 9a5 5 0 0 1 0 6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M19.364 18.364a9 9 0 0 0 0-12.728" strokeLinecap="round" strokeLinejoin="round" />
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

/*
 * ── FOOTAGE-TYPE FRAME ILLUSTRATIONS (ADR 0085, richer redraw 2026-08-23) ─────────────
 *
 * These are NOT chrome glyphs — they are storyboard-style ILLUSTRATIONS that fill the
 * Preview lens's mock frame (`FrameSlot`), so a footage type reads as the KIND OF SHOT it
 * is at a glance, the way a storyboard panel does, rather than a small icon plus a word
 * (the owner's own correction, 2026-08-23). Each is a `192×108` (16:9) composition in the
 * studio's own line-drawing hand — stroke in `currentColor` (the frame sets it to a faint
 * ink), with a few very-faint `currentColor` fills for depth — and stays an obvious
 * DRAWING, never a finished graphic and never a file (ADR 0025). They size to their
 * container via CSS (`.pv-frame__art`), so no `size` prop is read here.
 *
 * The four PROVENANCE types (original / stock / archival / re-enactment) share {@link
 * FootageIcon}'s one cinematic scene and are told apart by the pack LABEL beneath — they
 * have no distinct appearance in the trade, only a different source (research entry
 * `shot-type-depiction-and-prompter-font-size.md`).
 */

/** `footage.talking-head` — a presenter framed in shot: figure, a desk mic, a soft backdrop light. */
export function FootageTalkingHeadIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 192 108" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <circle cx="140" cy="42" r="30" fill="currentColor" opacity="0.08" stroke="none" />
      <path d="M18 91 H174" />
      <circle cx="80" cy="46" r="14" />
      <path d="M56 91 Q58 67 80 65 Q102 67 104 91" />
      <path d="M126 91 V75" />
      <rect x="120" y="60" width="12" height="15" rx="6" />
    </svg>
  )
}

/** `footage.screen-recording` — a real app/browser window: chrome bar, sidebar, content, a cursor. */
export function FootageScreenRecordingIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 192 108" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <rect x="18" y="16" width="156" height="76" rx="6" />
      <path d="M18 34 H174" />
      <circle cx="28" cy="25" r="2.4" fill="currentColor" stroke="none" />
      <circle cx="37" cy="25" r="2.4" fill="currentColor" stroke="none" />
      <circle cx="46" cy="25" r="2.4" fill="currentColor" stroke="none" />
      <rect x="58" y="21" width="100" height="8" rx="4" />
      <rect x="26" y="42" width="34" height="42" rx="3" fill="currentColor" opacity="0.08" stroke="none" />
      <rect x="26" y="42" width="34" height="42" rx="3" />
      <path d="M72 49 H154 M72 60 H140 M72 71 H154" />
      <path d="M144 66 L144 86 L149 81 L156 81 Z" fill="currentColor" stroke="none" />
    </svg>
  )
}

/** `footage.graphic` (Graphic / motion graphic) — a title-card composition of bold shapes and a headline. */
export function FootageGraphicIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 192 108" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d="M16 22 H34 M16 31 H46" opacity="0.7" />
      {/* The shape cluster (ADR 0090) — breathes gently, out of sync with the bar below,
          via `.pv-graphic-shapes` in preview.css. Frozen under reduced motion. */}
      <g className="pv-graphic-shapes">
        <circle cx="60" cy="55" r="30" />
        <path d="M42 82 L66 34 L90 82 Z" fill="currentColor" opacity="0.1" stroke="none" />
        <path d="M42 82 L66 34 L90 82 Z" />
      </g>
      <rect x="108" y="42" width="66" height="14" rx="2" fill="currentColor" opacity="0.15" stroke="none" />
      {/* The headline bar (ADR 0090) — the real motion-graphics "build" convention: a slow
          draw-in, a hold, a fade, then it redraws, via `.pv-graphic-bar` in preview.css. */}
      <path d="M108 68 H162" className="pv-graphic-bar" />
    </svg>
  )
}

/**
 * `footage.animation` — a professional MOTION STUDY, not a character: an element moving
 * along a dashed motion path with an onion-skin trail (fading past positions), the way
 * animation software actually depicts motion. Deliberately serious and abstract — no face,
 * no cartoon — so the frame never reads as a toy (owner direction, 2026-08-23).
 *
 * The three faded circles stay exactly as shipped — the onion-skin trail, "where the dot
 * has been." The fourth, solid circle completes the technique into real motion (ADR 0090):
 * `.pv-anim-dot` in preview.css rides the SAME dashed arc via CSS Motion Path
 * (`offset-path`/`offset-distance`), continuously, so the trail is no longer a frozen
 * chart but the visible wake of a moving dot. Frozen under reduced motion.
 */
export function FootageAnimationIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 192 108" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d="M28 92 H164" />
      <path d="M40 86 Q96 24 152 86" strokeDasharray="2.5 6" opacity="0.45" />
      <circle cx="40" cy="86" r="7" opacity="0.2" />
      <circle cx="60" cy="64" r="7.5" opacity="0.34" />
      <circle cx="78" cy="56" r="8" opacity="0.5" />
      <circle cx="96" cy="54" r="9" fill="currentColor" opacity="0.85" stroke="none" className="pv-anim-dot" />
    </svg>
  )
}

/** `footage.still` (Still or photo) — a framed landscape photo: sky, a sun, a mountain ridge. */
export function FootageStillIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 192 108" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <rect x="20" y="16" width="152" height="76" rx="4" />
      <circle cx="142" cy="38" r="10" />
      <path d="M24 88 L58 52 L86 74 L120 46 L168 88 Z" fill="currentColor" opacity="0.1" stroke="none" />
      <path d="M24 88 L58 52 L86 74 L120 46 L168 88" />
    </svg>
  )
}

/** `footage.text-on-screen` — a title card: two headline words, a subtitle, a lower-third bar. */
export function FootageTextOnScreenIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 192 108" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <rect x="40" y="34" width="50" height="15" rx="2" fill="currentColor" opacity="0.15" stroke="none" />
      <rect x="98" y="34" width="54" height="15" rx="2" fill="currentColor" opacity="0.15" stroke="none" />
      <rect x="52" y="57" width="88" height="8" rx="2" fill="currentColor" opacity="0.1" stroke="none" />
      <rect x="16" y="80" width="98" height="16" rx="2" />
      <path d="M24 88 H74" />
    </svg>
  )
}

/**
 * The shared FOOTAGE illustration — a cinematic letterboxed scene (a figure, a sun, a
 * horizon and a foreground rise). It stands for the four PROVENANCE types
 * (`footage.original`, `footage.stock`, `footage.archival`, `footage.reenactment`) and is
 * the fallback for any unknown/absent footage-type id, so the frame always draws a shot.
 * They have no distinct appearance in the trade — only a different source, carried by the
 * pack label beneath the frame.
 */
export function FootageIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 192 108" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <rect x="0" y="0" width="192" height="16" fill="currentColor" opacity="0.16" stroke="none" />
      <rect x="0" y="92" width="192" height="16" fill="currentColor" opacity="0.16" stroke="none" />
      <path d="M16 72 H176" />
      <circle cx="150" cy="40" r="9" />
      <circle cx="52" cy="42" r="7" />
      <path d="M42 72 Q44 52 52 51 Q60 52 62 72" />
      <path d="M16 84 Q70 76 118 82 Q150 85 176 80" opacity="0.5" />
    </svg>
  )
}

/**
 * The identity symbol — the Arabic kaf and Latin K merged in one form (ADR 0152).
 *
 * The path data and its matrix transform are the delivered master's, verbatim:
 * `brand/identity/masters/symbol/` (single path, fill-only, the artwork of record —
 * "Use the supplied SVG masters. Do not redraw the mark from a font",
 * KATIB-VISUAL-IDENTITY.md). Fill is `currentColor`, so the call site's `color`
 * picks the colorway; every shipped use sets `var(--w-accent)`, which is the
 * standard's two approved terracotta values per theme (base.css). Same mechanism
 * as the site's `BrandSymbol.astro` — one artwork, never redrawn.
 *
 * `aria-hidden` like every icon here: wherever the symbol appears, the name is
 * already present in text beside it, so the glyph is decorative.
 */
export function KatibSymbolIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 512 512" className={className} width={size} height={size} fill="currentColor" aria-hidden="true">
      <path
        fillRule="evenodd"
        transform="matrix(1.6 0 0 1.6 -88.8 -116)"
        d="M193.5 318.5 C160.0 319.5 128.0 314.0 107.0 301.0 C92.0 291.0 88.0 274.0 92.0 250.5 L89.7 252.2 C81.0 269.0 75.2 288.0 75.6 304.0 C76.0 320.0 86.0 334.0 105.5 344.0 C126.0 352.0 150.0 353.0 187.0 350.5 C225.0 347.0 267.0 338.0 290.5 330.0 C300.0 321.0 308.0 305.0 312.3 296.0 C317.0 278.0 308.0 259.0 295.5 244.0 C279.0 226.0 250.0 207.0 221.5 191.0 L337.5 150.0 L355.5 113.5 L221.5 163.8 L221.5 113.5 L193.5 113.5 Z M221.5 232.3 C230.0 237.0 239.0 241.0 247.4 247.1 C268.0 261.0 287.0 278.0 298.5 294.0 C300.5 298.0 297.5 301.0 293.5 303.0 C270.0 312.0 246.0 316.0 221.5 316.5 Z"
      />
    </svg>
  )
}

/**
 * Google's own "G" mark, beside "Continue with Google" (`sign-in-with-google.md`, ADR
 * 0237 C-2): "Google's light button: ... The standard-colour Google 'G' sits at the left
 * of the words, at Google's fixed size, never recoloured or redrawn", and Google's own
 * guidelines forbid "a single-colour 'G'". So this is the one icon in this file a theme's
 * `currentColor` never repaints — fixed hex fills, Google's own four.
 *
 * The path data is fetched verbatim, not redrawn: Google's own hosted asset,
 * `https://fonts.gstatic.com/s/i/productlogos/googleg/v6/24px.svg` (`fonts.gstatic.com`,
 * Google's own domain for its product logos — the "Sign in with Google Branding
 * Guidelines" page itself links out to downloadable art rather than inline SVG source,
 * so this is Google's official download, fetched once, 2026-09-24; ADR 0237's own
 * instruction, "fetched once from Google's own page or its official download; do not
 * draw your own"), every path and colour kept exactly as served, including the inert
 * bounding path Google's own file carries.
 *
 * Google's own four, not Warraq tokens: this rule already carries one such exception,
 * for the PWA manifest's paper colour (`webManifest.ts`, ADR 0004/ADR 0113), recorded
 * beside the value rather than the rule turned off — the same here, for the one mark a
 * design token cannot stand in for because Google's own guidelines fix its colours.
 */
// eslint-disable-next-line no-restricted-syntax -- see comment above
const GOOGLE_G_BLUE = '#4285F4'
// eslint-disable-next-line no-restricted-syntax -- see comment above
const GOOGLE_G_GREEN = '#34A853'
// eslint-disable-next-line no-restricted-syntax -- see comment above
const GOOGLE_G_YELLOW = '#FBBC05'
// eslint-disable-next-line no-restricted-syntax -- see comment above
const GOOGLE_G_RED = '#EA4335'

export function GoogleGIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" className={className}>
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        fill={GOOGLE_G_BLUE}
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill={GOOGLE_G_GREEN}
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        fill={GOOGLE_G_YELLOW}
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill={GOOGLE_G_RED}
      />
      <path d="M1 1h22v22H1z" fill="none" />
    </svg>
  )
}
