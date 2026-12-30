/**
 * ROWS AND LISTS ON A PHONE (the phone design's Part 0 and §3.4): the one row every phone list
 * is made of, and its two list styles.
 *
 * A ROW is 48px for one line, 64 for two, 88 for three (top-aligned). Line 1 at 17 in the ink;
 * lines 2 and 3 at 15 in the secondary ink; the text starts 16px from the edge (or from the
 * card's edge), and a hairline parts rows, inset to the text. Trailing, in this order: a value
 * at 17 (secondary), a count at 15 (secondary), a checkmark, and a chevron (an 18px glyph in
 * the faint ink, 16px from the edge) on a row that opens a screen. A control the row holds (a
 * switch, a stepper, a row's ⋯) stands after its main part, never inside it. The row that is
 * the current one (the document last open, the section in view) wears the accent's tint and a
 * 3px accent bar at its leading edge, and is read as "current" (HIG: the selected row stays
 * highlighted "to clarify the path"). An act row ("Add another title") is text in the accent
 * with no chevron; a destructive one is red. A dimmed row gives its reason as its second line.
 *
 * WHERE THE CHECKMARK GOES: at the trailing end where a tap only chooses (an option list);
 * at the leading end where the row also opens something or many rows can be ticked (iOS's
 * Wi-Fi list and its edit lists).
 *
 * The words a writer typed take their own direction and alignment in the row (`dir="auto"`):
 * an Arabic title is right-aligned in its line, while the row keeps the chrome's layout.
 *
 * TWO LIST STYLES (HIG Lists and tables names both): PLAIN, rows edge to edge on the screen's
 * colour, for a list of one kind of thing (and inside a sheet over the page); GROUPED, rows in
 * rounded cards 16px from the screen's edges, a heading above each card (Footnote 13, in
 * capitals in English and as typed in Arabic) and an optional footer under it, for a screen of
 * groups and for forms.
 *
 * Precedent: `reference/patterns/rows-and-lists-on-a-phone.md` (Apple HIG Lists and tables;
 * Material 3 Lists), as the phone design lays them out
 * (`reference/phone-design-2026-09-26/phone-design.md` Part 0 and §3.4).
 */
import { type ReactNode } from 'react'
import { directionOfText } from '@katib/core'
import { Bidi, autoDir, cn, quotesApart, sideOf, Words } from '@katib/ui'
import { FactsDot, factsLine, outsideQuotes } from '@/shared/FactsDot'
import { CheckIcon, ChevronRightIcon } from '@/shared/icons'
import { useWrites } from '@/shared/projectLimit'
import './phone.css'

/**
 * A line's direction and language, read from its own words (`autoDir`; facts parted by the dot
 * each have their own, and the line has the side of most of them), so a screen reader
 * reads an Arabic title with Arabic rules. A line drawn from more than a string says its
 * words beside it (`titleText`, `detailText`); a `<Bidi>` around them would hide them from
 * the line's own direction (`languageOfParts.test.ts`).
 */
export const ownDirection = (text: ReactNode) => (typeof text !== 'string' ? {} : text.includes(' · ') ? { dir: sideOf(text.split(' · ')) } : autoDir(outsideQuotes(text)))

/** The dot between a row's facts, drawn and not read (`shared/FactsDot.tsx`). */
export { FactsDot }

/** Facts in a row, parted by the dot, each in its own direction: an Arabic name among them does not
 *  turn the numbers before it round. */
export function Facts({ facts }: { facts: readonly string[] }) {
  return facts.map((fact, index) => (
    <span key={`${index}-${fact}`}>
      {index > 0 ? <FactsDot /> : null}
      <Bidi text={outsideQuotes(fact)}>{withItsQuote(fact)}</Bidi>
    </span>
  ))
}

/** "Still “…”": words that run the other way at the end of a fact are one piece with their marks
 *  (`fact-quote`), which a line that breaks gives a line of their own. */
function withItsQuote(fact: string) {
  const [, own, quote] = /^([^“]+)(“[^“”]+”)$/u.exec(fact) ?? []
  return own && quote && directionOfText(quote) !== directionOfText(own) ? <>{own}<Words className="fact-quote">{quote}</Words></> : quotesApart(fact)
}

/** A row's facts on its line 2. */
export function RowFacts({ id, facts }: { id?: string; facts: readonly string[] }) {
  return (
    <span id={id} className="phone-item__line2" dir={sideOf(facts)}>
      <Facts facts={facts} />
    </span>
  )
}

export interface PlainListProps {
  /** The list's name, where the screen does not already say what it holds. */
  label?: string
  className?: string
  children: ReactNode
}

/** Rows edge to edge on the screen's colour: a list of one kind of thing. */
export function PlainList({ label, className, children }: PlainListProps) {
  return (
    <ul className={cn('phone-items phone-items--plain', className)} aria-label={label}>
      {children}
    </ul>
  )
}

export interface ListGroupProps {
  /** The heading over the card: the studio's words, or a title the writer typed. */
  heading?: ReactNode
  /** Footnote 13 under the card. */
  footer?: ReactNode
  className?: string
  children: ReactNode
}

/** A card of rows with its heading and footer: a group on a screen of groups, or a form. */
export function ListGroup({ heading, footer, className, children }: ListGroupProps) {
  return (
    <section className={cn('phone-group', className)}>
      {heading ? (
        <h2 className="phone-group__heading" {...ownDirection(heading)}>
          {factsLine(heading)}
        </h2>
      ) : null}
      <ul className="phone-items phone-items--grouped">{children}</ul>
      {footer ? <p className="phone-group__footer">{footer}</p> : null}
    </section>
  )
}

export interface ListRowProps {
  /** Line 1. */
  title: ReactNode
  /**
   * Line 1's words, where it is drawn from more than a string (a quote with the flagged words
   * in semibold): the line takes their direction, as a string title does.
   */
  titleText?: string
  /** Line 2. */
  detail?: ReactNode
  /** Line 2's words, where it is drawn from more than a string, as `titleText` is line 1's. */
  detailText?: string
  /** The way line 2 runs, where a few words cut out of a page do not say it. */
  detailWay?: 'ltr' | 'rtl' | null
  /** Line 3. */
  extra?: ReactNode
  /** Line 2 may wrap onto a second line (a kind's one-line description): the row is 88. */
  detailWraps?: boolean
  /** Line 1 may wrap onto a second line (a long act's name, mock 73): the row grows to 64. */
  titleWraps?: boolean
  /** A value trailing at 17, one line: "Automatic", "5 min". */
  value?: ReactNode
  /** A count trailing at 15, before the chevron: "8". */
  count?: ReactNode
  /** The row opens a screen: a chevron trails. */
  chevron?: boolean
  /** Ticked (true) or tickable and not (false); undefined for a row with no tick. */
  checked?: boolean
  /** Where the tick sits (the head comment's rule). */
  checkAt?: 'trailing' | 'leading'
  /** The current row: the accent's tint and bar, read as current. */
  current?: boolean
  /** An act row in the accent, or a destructive one in red. */
  tone?: 'act' | 'destructive'
  /** Dimmed; its reason shows as line 2 unless the label already says why. */
  disabled?: boolean
  reason?: string
  /** The row changes the project: a role that may not sees it dimmed, and a tap says why
   *  (`shared/projectLimit.ts`). */
  writes?: boolean
  /** A glyph before the text (the Trash row's). */
  glyph?: ReactNode
  /** A control after the row's main part: a switch, a stepper, a row's ⋯. */
  trailing?: ReactNode
  /** What a tap does; with none, the row is a plain item. */
  onPress?: () => void
  /** The row's name for a screen reader, where its lines alone would not say it. */
  label?: string
  /** A menu or a window opens from the row. */
  haspopup?: 'menu' | 'dialog'
  className?: string
  /** A ref to the row's list item (a menu hangs beside it; a long press lifts it). */
  rowRef?: (element: HTMLLIElement | null) => void
  /**
   * The row's own direction, where the whole row mirrors its words rather than keeping the
   * chrome's layout: the Outline's rows read as the page's headings do (§6.10).
   */
  dir?: 'ltr' | 'rtl'
}

/** How many lines a row holds: its height (48, 64 or 88). */
function linesOf(props: Pick<ListRowProps, 'detail' | 'extra' | 'detailWraps' | 'disabled' | 'reason'>): 1 | 2 | 3 {
  const second = props.detail !== undefined || (props.disabled === true && props.reason !== undefined)
  if ((props.extra !== undefined || props.detailWraps === true) && second) return 3
  return second ? 2 : 1
}

export function ListRow(props: ListRowProps) {
  const {
    title,
    titleText,
    detail,
    detailText,
    detailWay,
    extra,
    detailWraps = false,
    titleWraps = false,
    value,
    count,
    chevron = false,
    checked,
    checkAt = 'trailing',
    current = false,
    tone,
    disabled = false,
    reason,
    writes = false,
    glyph,
    trailing,
    onPress,
    label,
    haspopup,
    className,
    rowRef,
    dir,
  } = props
  const { limit, marks } = useWrites()
  const limited = writes && limit !== null
  const lines = linesOf(props)
  const tick =
    checked === undefined ? null : (
      <span className={cn('phone-item__check', !checked && 'is-off')} aria-hidden="true">
        <CheckIcon size={20} />
      </span>
    )
  const second = detail ?? (disabled && reason !== undefined ? reason : undefined)
  const body = (
    <>
      {checkAt === 'leading' ? tick : null}
      {glyph ? (
        <span className="phone-item__glyph" aria-hidden="true">
          {glyph}
        </span>
      ) : null}
      <span className="phone-item__text">
        <span className={cn('phone-item__line1', titleWraps && 'w-cut')} {...ownDirection(titleText ?? title)}>
          {factsLine(title)}
        </span>
        {second !== undefined ? (
          <span className={cn('phone-item__line2', detailWraps && 'w-cut')} {...ownDirection(detailText ?? second)} {...(detailWay && { dir: detailWay })}>
            {factsLine(second)}
          </span>
        ) : null}
        {extra !== undefined ? (
          <span className="phone-item__line3" {...ownDirection(extra)}>
            {factsLine(extra)}
          </span>
        ) : null}
      </span>
      {value !== undefined ? <span className="phone-item__value" {...ownDirection(value)}>{quotesApart(value)}</span> : null}
      {count !== undefined ? <span className="phone-item__count">{count}</span> : null}
      {checkAt === 'trailing' ? tick : null}
      {chevron ? (
        <span className="phone-item__chevron" aria-hidden="true">
          <ChevronRightIcon size={18} />
        </span>
      ) : null}
    </>
  )
  const mainClass = cn('phone-item__main', tone && `phone-item__main--${tone}`)
  return (
    <li
      ref={rowRef}
      dir={dir}
      className={cn(
        'phone-item',
        `phone-item--${lines}`,
        titleWraps && 'phone-item--wraps',
        current && 'is-current',
        (disabled || limited) && 'is-disabled',
        glyph !== undefined && 'phone-item--glyph',
        className,
      )}
    >
      {onPress ? (
        <button
          type="button"
          className={mainClass}
          aria-label={label}
          aria-current={current || undefined}
          aria-disabled={disabled || undefined}
          aria-pressed={checked !== undefined && checkAt === 'leading' ? checked : undefined}
          aria-haspopup={haspopup}
          {...(limited ? marks : {})}
          onClick={() => {
            if (!disabled && !limited) onPress()
          }}
        >
          {body}
        </button>
      ) : (
        <div className={mainClass} aria-current={current || undefined}>
          {body}
        </div>
      )}
      {trailing ? <span className="phone-item__trailing">{trailing}</span> : null}
    </li>
  )
}
