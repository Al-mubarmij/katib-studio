/**
 * Footage-type frame illustrations (ADR 0085, richer redraw 2026-08-23). Their own file, in the
 * form of `shared/icons.tsx`, so that they ship in the lenses' chunk and not at the start
 * (ADR 0129).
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
import type { IconProps } from '@/shared/icons'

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
