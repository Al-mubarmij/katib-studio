/**
 * The glyphs of a player: Preview, the teleprompter, Rehearse, Read aloud and a kept recording. Each of
 * those is fetched when it is opened, so their glyphs are too (ADR 0129), in the form of `shared/icons.tsx`.
 */
import { DEFAULT_ICON_SIZE, STROKE, type IconProps } from '@/shared/icons'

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

/** Back ten seconds and on ten: the turning arrow round its figure, as Apple's `gobackward.10` and Material's
 *  `replay_10` draw it. Neither turns round in a right-to-left page: a recording runs one way. */
export function BackTenIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.6" className={className} width={size} height={size} {...STROKE}>
      <path d="M12 4.5a8.25 8.25 0 1 1-8.25 8.25" strokeLinecap="round" />
      <path d="M14.75 1.5L11.5 4.5l3.25 3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M8.6 10.6l1.4-.9v6.1" strokeLinecap="round" strokeLinejoin="round" />
      <ellipse cx="14.4" cy="12.75" rx="1.75" ry="3" />
    </svg>
  )
}

export function OnTenIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.6" className={className} width={size} height={size} {...STROKE}>
      <path d="M12 4.5a8.25 8.25 0 1 0 8.25 8.25" strokeLinecap="round" />
      <path d="M9.25 1.5l3.25 3-3.25 3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M8.6 10.6l1.4-.9v6.1" strokeLinecap="round" strokeLinejoin="round" />
      <ellipse cx="14.4" cy="12.75" rx="1.75" ry="3" />
    </svg>
  )
}
