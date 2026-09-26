/**
 * A SCREEN'S TOP BAR ON A PHONE (ADR 0247 points 1 and 2): Back at the leading corner, the
 * screen's title, and the screen's own acts at the trailing end, More last.
 *
 * Back is the studio's one back control (`BackControl`, ADR 0147) in the phone's form: a
 * leading chevron with the previous screen's title beside it where it fits, and the whole
 * sentence as its accessible name ("Back to [previous title]"); no word "Back" on screen
 * (HIG Toolbars, "don't use a text label that says Back"). On the root screen, the Library,
 * there is no Back. The title is the screen's name ("Library", a project's, a document's),
 * isolated, since a project's name is the writer's own words in either language.
 *
 * Not a `<header>`: a header outside `article`/`aside`/`main`/`nav`/`section` is the page's
 * `banner` landmark (ARIA in HTML), and each screen has its own bar.
 *
 * Precedent: `reference/patterns/the-navigation-stack.md` (Elements rows 1 and 2) and
 * `reference/patterns/the-overflow-menu.md` (row 1, More at the bar's trailing end).
 */
import { type ReactNode } from 'react'
import { Bidi, cn } from '@katib/ui'
import { BackControl } from '@/shared/BackControl'
import { ChevronLeftIcon } from '@/shared/icons'
import './phone.css'

export interface TopBarBack {
  /** The previous screen's title, beside the chevron. */
  label: string
  /** The whole sentence: "Back to the Library", "Back to your projects". */
  accessibleName: string
  onBack: () => void
}

export interface TopBarProps {
  /** This screen's name. */
  title: string
  /** A field in the title's place while the name is being typed: Rename… turns the title
   *  into a field holding the name (`a-document-menu-in-the-title.md`, row 2). */
  titleField?: ReactNode
  /** Back to the previous screen; absent on the root. */
  back?: TopBarBack
  /** A control at the leading end after Back: the tablet's sidebar button
   *  (`the-tablet-sidebar-and-split-layouts.md`, element 2). */
  lead?: ReactNode
  /** The screen's acts, trailing, its More last. */
  actions?: ReactNode
  className?: string
}

export function TopBar({ title, titleField, back, lead, actions, className }: TopBarProps) {
  return (
    <div className={cn('phone-bar', className)}>
      {back ? (
        <BackControl
          className="phone-bar__back"
          accessibleName={back.accessibleName}
          onBack={back.onBack}
          glyph={<ChevronLeftIcon size={22} />}
        >
          <Bidi className="phone-bar__back-label">{back.label}</Bidi>
        </BackControl>
      ) : null}
      {lead}
      {titleField ?? (
        <h1 className="phone-bar__title">
          <Bidi>{title}</Bidi>
        </h1>
      )}
      {actions ? <div className="phone-bar__acts">{actions}</div> : null}
    </div>
  )
}
