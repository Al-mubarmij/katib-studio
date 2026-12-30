/**
 * A SCREEN'S TOP BAR ON A PHONE (ADR 0247 point 2; the phone design's §1.5 and §3.1): one bar
 * of 48px, never two. Leading, Back as the chevron alone; then the screen's title, leading-
 * aligned, one line, with a second line only while there is a state to say; trailing, in this
 * order, at most one standing icon, More, and the screen's one primary act last, as text in
 * the accent.
 *
 * Back is the studio's one back control (`BackControl`, ADR 0147) in the phone's form: a 24px
 * chevron in the accent inside a 48×48 target, named with the whole sentence, "Back to
 * [previous title]" (HIG Toolbars, "Use the standard Back and Close buttons"; no word "Back"
 * on screen). The Library, the root, has none. The title is the screen's name, isolated in its
 * own direction (a line no wider than its words): an Arabic title sits in the same leading
 * place and reads right to left, so it never drifts to the icons' side (mock 46), and one too
 * long for the bar is cut at its end, on its left. The
 * second line (13, the secondary ink) holds the screen's state words ("View only",
 * "Commenting", "Offline", "Unsaved changes"), joined by the caller; the two lines share the
 * 48px.
 *
 * The bar takes its screen's colour (`surface`): the page's on a list screen, the card's on the
 * document. It is sticky on a list screen, which scrolls the window (§1.7), and shows a
 * hairline under it once the screen has scrolled. "Rename…" turns the title into a field in
 * the bar (`titleField`, `a-document-menu-in-the-title.md` row 2).
 *
 * Not a `<header>`: a header outside `article`/`aside`/`main`/`nav`/`section` is the page's
 * `banner` landmark (ARIA in HTML), and each screen has its own bar.
 *
 * Precedent: `reference/patterns/the-navigation-stack.md` (Elements rows 1 and 2),
 * `reference/patterns/the-overflow-menu.md` (row 1, More at the bar's trailing end) and the
 * phone design (`reference/phone-design-2026-09-26/phone-design.md` §3.1: Material's top app
 * bar, HIG Toolbars' one primary action on the trailing side, Docs for Android's second line).
 */
import { useEffect, useState, type ReactNode } from 'react'
import { cn, Words } from '@katib/ui'
import { BackControl } from '@/shared/BackControl'
import { sayDimmedReason } from '@/shared/dimmedReason'
import { ChevronLeftIcon } from '@/shared/icons'
import { factsLine } from '@/shared/FactsDot'
import { Tooltip } from '@/shared/Tooltip'
import './phone.css'

export interface TopBarBack {
  /** The whole sentence: "Back to Library", "Back to [project]". */
  accessibleName: string
  onBack: () => void
  /** The previous screen's title beside the chevron, on a tablet only: a phone shows the
   *  chevron alone (§3.1), and the tablet keeps the desk's Back until its own design. */
  label?: string
}

/** The screen's one primary act: "Done", "Hand off", "Edit", "Make the folder". */
export interface TopBarPrimary {
  label: string
  onPress: () => void
  /** Dimmed while it cannot run; the reason is its name on hover and to a screen reader. */
  disabled?: boolean
  reason?: string
}

export interface TopBarProps {
  /** This screen's name. */
  title: string
  /** The second line: the screen's state words, joined " · ", only while there are any. */
  subtitle?: string
  /** The title is read on this screen: whole on three lines, and cut only after them. */
  titleWraps?: boolean
  /** A field in the title's place while the name is being typed (Rename…). */
  titleField?: ReactNode
  /** Back to the previous screen; absent on the root. */
  back?: TopBarBack
  /** A control at the leading end after Back: the tablet's sidebar button
   *  (`the-tablet-sidebar-and-split-layouts.md`, element 2). */
  lead?: ReactNode
  /** The trailing controls before the primary act: at most one standing icon, the document's
   *  comment count while it has open threads, then More. */
  actions?: ReactNode
  /** The screen's one primary act, last. */
  primary?: TopBarPrimary
  /** The screen's own colour: the page's on a list screen, the card's on the document. */
  surface?: 'page' | 'card'
  className?: string
}

/** Whether the window has scrolled from its top: the hairline under a sticky bar. */
function useWindowScrolled(): boolean {
  const [scrolled, setScrolled] = useState(() => typeof window !== 'undefined' && window.scrollY > 0)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 0)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  return scrolled
}

export function TopBar({
  title,
  subtitle,
  titleWraps = false,
  titleField,
  back,
  lead,
  actions,
  primary,
  surface = 'page',
  className,
}: TopBarProps) {
  const scrolled = useWindowScrolled()
  return (
    <div
      className={cn(
        'phone-bar',
        `phone-bar--${surface}`,
        !back && 'phone-bar--root',
        scrolled && 'is-scrolled',
        className,
      )}
    >
      {back ? (
        <BackControl
          className="phone-bar__back"
          accessibleName={back.accessibleName}
          onBack={back.onBack}
          glyph={<ChevronLeftIcon size={24} />}
        >
          {back.label ? <Words className="phone-bar__back-label">{back.label}</Words> : null}
        </BackControl>
      ) : null}
      {lead}
      {titleField ?? (
        <h1 className={cn('phone-bar__title', subtitle && 'phone-bar__title--two-lines')}>
          <Words className={cn('phone-bar__title-line', titleWraps && 'w-cut')}>{title}</Words>
          {subtitle ? <span className="phone-bar__state">{factsLine(subtitle)}</span> : null}
        </h1>
      )}
      {actions || primary ? (
        <div className="phone-bar__acts">
          {actions}
          {primary ? <PrimaryAct {...primary} /> : null}
        </div>
      ) : null}
    </div>
  )
}

/** The primary act: text in the accent, 17 semibold, 48 tall; dimmed while it cannot run, its
 *  reason the tooltip's description (`Tooltip` wires `aria-describedby`) and said on a tap
 *  (`shared/dimmedReason.ts`). */
function PrimaryAct({ label, onPress, disabled = false, reason }: TopBarPrimary) {
  const button = (
    <button
      type="button"
      className="phone-bar__primary"
      aria-disabled={disabled || undefined}
      onClick={() => {
        if (disabled) sayDimmedReason(reason)
        else onPress()
      }}
    >
      {label}
    </button>
  )
  return disabled && reason ? <Tooltip label={reason}>{button}</Tooltip> : button
}

export interface BarIconButtonProps {
  /** Its name, on hover and to a screen reader. */
  label: string
  /** A 24px glyph from `shared/icons`. */
  icon: ReactNode
  onPress: () => void
  /** Words beside the glyph: the document's comment count. */
  count?: number
  /** The pressed state of a toggle (a filter on, a sheet up). */
  pressed?: boolean
  expanded?: boolean
  haspopup?: 'dialog' | 'menu'
}

/**
 * A bar's standing icon (§3.1): a 24px glyph in the accent inside a 48×48 target, named on
 * hover and to screen readers ("Outline", "Sources and passages"); with a count, as wide as it
 * needs (the document's open threads).
 */
export function BarIconButton({ label, icon, onPress, count, pressed, expanded, haspopup }: BarIconButtonProps) {
  return (
    <Tooltip label={label}>
      <button
        type="button"
        className={cn('phone-bar__icon', count !== undefined && 'phone-bar__icon--count')}
        aria-label={count !== undefined ? `${label}, ${count}` : label}
        aria-pressed={pressed}
        aria-expanded={expanded}
        aria-haspopup={haspopup}
        onClick={onPress}
      >
        {icon}
        {count !== undefined ? <span aria-hidden="true">{count}</span> : null}
      </button>
    </Tooltip>
  )
}
