/**
 * THE CONTROLS ON A PHONE (the phone design's Part 0 and §3.5): a field, a choice and the
 * option list it pushes, a yes or no, and a whole number that moves by one.
 *
 *  · A FIELD: its label above at 15 (secondary); the field the full width, 48px for one line
 *    and growing 22px a line as the text wraps; the text at 17; a 1px control edge, radius 10,
 *    on the card's colour. Its own help shows under it at 13 only while it has focus. A count
 *    against a cap sits under it (the caller's `CharacterCount`), and a field that shows a
 *    count keeps that line even while the count is quiet, so nothing jumps. Return moves to the
 *    next field (`enterKeyHint`), "done" on the last; a field of several lines takes Return as
 *    a new line. The text takes its own direction.
 *  · A CHOICE is a row: the label leading and the answer trailing (17, secondary) with a
 *    chevron when both fit one line, otherwise the answer is the row's second line. A tap pushes
 *    its OPTION LIST: rows of 48, 64 with a one-line help, 88 with two; a checkmark at the
 *    trailing end of the chosen one; a tap chooses (the caller then goes back). The list is a
 *    group of the browser's own radio buttons, so the keyboard and a screen reader meet a real
 *    single choice (ADR 0044 finding 2).
 *  · A FACT, read and not changed, is a row by the choice's rule without its chevron: the value
 *    trailing, or its second line when the two do not fit one (Properties' Time, §6.12).
 *  · A YES OR NO is a switch, 51×31, in its row, on in the accent; the row's label is its name.
 *  · A WHOLE NUMBER THAT MOVES BY ONE is a stepper: two 44×32 halves (− +) beside its value, in
 *    the row's trailing end, each named by its caller in the desk's words.
 *
 * Precedent: `reference/patterns/controls-on-a-phone.md` (Apple HIG Toggles, Steppers, Text
 * fields, Lists and tables; Material 3 Text fields; GOV.UK's character count), as the phone
 * design's Part 0 and §3.5 lay them out (`reference/phone-design-2026-09-26/phone-design.md`).
 */
import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ChangeEvent,
  type HTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  type Ref,
  type RefObject,
} from 'react'
import { cn, fieldDir, Words, quotesApart } from '@katib/ui'
import { CheckIcon, ChevronRightIcon } from '@/shared/icons'
import { LIMIT_REASON_ID, useWrites } from '../projectLimit'
import { ownDirection } from './rows'
import './phone.css'

export interface PhoneFieldProps {
  label: string
  value: string
  onChange: (value: string) => void
  /** Several lines: Return is a new line, and the field grows a line at a time. */
  multiline?: boolean
  /** Shown under the field while it has focus. */
  help?: ReactNode
  /** The count against a cap, under the field; its line is kept while the count is quiet. */
  count?: ReactNode
  /** The id of the count's own description (the cap), for the field's description. */
  countId?: string
  placeholder?: string
  /** What Return does: "next" to the next field, "done" on the last, "search". */
  enterKeyHint?: 'next' | 'done' | 'search' | 'send' | 'go' | 'enter'
  inputMode?: HTMLAttributes<HTMLInputElement>['inputMode']
  type?: 'text' | 'email' | 'url' | 'search'
  autoComplete?: string
  onBlur?: () => void
  className?: string
  /**
   * The direction the field is written in when the studio knows it better than the text
   * does: a translation's field takes its language's direction even while it is empty
   * (`translationDir`). Absent, the field follows what it holds (`fieldDir`).
   */
  dir?: 'ltr' | 'rtl'
  /** The language of what is typed, with `dir`. */
  lang?: string
  /**
   * The label is read to a screen reader and not drawn: the words above the field already
   * say what it is (a translation's field under its source paragraph).
   */
  labelHidden?: boolean
  /**
   * What Return does instead of its own act: on a record's run of fields it moves to the
   * next field, and on the last it is done (the keyboard's `enterKeyHint` says which).
   * Absent, Return is the field's own: a new line in a field of several lines, unless the
   * keyboard says "done" there, for a sentence that may be longer than the field is wide.
   */
  onReturn?: () => void
  /** The text control itself, for a caller that moves focus to it. */
  inputRef?: Ref<HTMLInputElement | HTMLTextAreaElement>
}

export function PhoneField({
  label,
  value,
  onChange,
  multiline = false,
  help,
  count,
  countId,
  placeholder,
  enterKeyHint,
  inputMode,
  type = 'text',
  autoComplete,
  onBlur,
  className,
  dir,
  lang,
  labelHidden = false,
  onReturn,
  inputRef,
}: PhoneFieldProps) {
  const id = useId()
  const helpId = useId()
  const { limit, type: typed } = useWrites()
  const [focused, setFocused] = useState(false)
  const areaRef = useRef<HTMLTextAreaElement>(null)
  const setRef = (element: HTMLInputElement | HTMLTextAreaElement | null) => {
    if (element instanceof HTMLTextAreaElement || element === null) areaRef.current = element
    if (typeof inputRef === 'function') inputRef(element)
    else if (inputRef) (inputRef as { current: HTMLInputElement | HTMLTextAreaElement | null }).current = element
  }
  // Return moves on where the caller says so; a shifted Return, or one that ends a
  // composition, stays the field's own.
  const returned = onReturn ?? (multiline && enterKeyHint === 'done' ? () => areaRef.current?.blur() : undefined)
  const onKeyDown = returned
    ? (event: ReactKeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return
        event.preventDefault()
        returned()
      }
    : undefined
  // A field of several lines grows with its text, a line at a time (no inner scroll).
  useLayoutEffect(() => {
    const area = areaRef.current
    if (!area) return
    area.style.blockSize = 'auto'
    area.style.blockSize = `${area.scrollHeight}px`
  }, [value])
  const described = [focused && help ? helpId : null, countId ?? null, limit && LIMIT_REASON_ID].filter(Boolean).join(' ') || undefined
  const common = {
    id,
    value,
    placeholder,
    ...(dir ? { dir, lang } : fieldDir(value, placeholder)),
    enterKeyHint,
    'aria-describedby': described,
    onKeyDown,
    onFocus: () => setFocused(true),
    onBlur: () => {
      setFocused(false)
      if (limit === null) onBlur?.()
    },
  }
  return (
    <div className={cn('phone-field', labelHidden && 'phone-field--label-hidden', className)}>
      <label className={cn('phone-field__label', labelHidden && 'w-visually-hidden')} htmlFor={id} {...ownDirection(label)}>
        {label}
      </label>
      {/* The field's box carries its edge and fill (Material's outlined field: the outline is
          the container's); the text control inside stays flat (R-D4). */}
      <div className="phone-field__box">
        {multiline ? (
          <textarea
            ref={setRef}
            className="phone-field__input phone-field__input--multiline"
            rows={1}
            {...typed((event: ChangeEvent<HTMLTextAreaElement>) => onChange(event.target.value))}
            {...common}
          />
        ) : (
          <input
            ref={setRef}
            className="phone-field__input"
            type={type}
            inputMode={inputMode}
            autoComplete={autoComplete}
            {...typed((event: ChangeEvent<HTMLInputElement>) => onChange(event.target.value))}
            {...common}
          />
        )}
      </div>
      {help && focused ? (
        <p id={helpId} className="phone-field__help">
          {help}
        </p>
      ) : null}
      {count !== undefined ? <div className="phone-field__count">{count}</div> : null}
    </div>
  )
}

export interface SwitchProps {
  checked: boolean
  onChange: (checked: boolean) => void
  /** Its name, when no row label wraps it. */
  label?: string
  disabled?: boolean
  id?: string
}

/** A yes or no: 51×31, on in the accent. A checkbox the platform reads as a switch. */
export function Switch({ checked, onChange, label, disabled = false, id }: SwitchProps) {
  const { tick } = useWrites()
  return (
    <span className="phone-switch">
      <input
        id={id}
        className="phone-switch__input"
        type="checkbox"
        role="switch"
        checked={checked}
        aria-label={label}
        {...tick((event: ChangeEvent<HTMLInputElement>) => onChange(event.target.checked), disabled)}
      />
      <span className="phone-switch__track" aria-hidden="true">
        <span className="phone-switch__thumb" />
      </span>
    </span>
  )
}

export interface SwitchRowProps {
  label: string
  /** A second line under the label. */
  detail?: ReactNode
  checked: boolean
  onChange: (checked: boolean) => void
  disabled?: boolean
}

/** A row whose label names its switch: a tap anywhere on the row turns it. */
export function SwitchRow({ label, detail, checked, onChange, disabled = false }: SwitchRowProps) {
  const id = useId()
  const { limit } = useWrites()
  return (
    <li className={cn('phone-item', detail !== undefined ? 'phone-item--2' : 'phone-item--1', (disabled || limit) && 'is-disabled')}>
      <label className="phone-item__main phone-item__main--switch" htmlFor={id}>
        <span className="phone-item__text">
          <span className="phone-item__line1">{label}</span>
          {detail !== undefined ? <span className="phone-item__line2">{detail}</span> : null}
        </span>
        <Switch id={id} checked={checked} onChange={onChange} disabled={disabled} />
      </label>
    </li>
  )
}

export interface StepperProps {
  /** The value as the row shows it: "24 pt", "5 seconds". */
  value: ReactNode
  onDecrement: () => void
  onIncrement: () => void
  /** The two halves' names, the caller's (the desk's) words. */
  decrementLabel: string
  incrementLabel: string
  canDecrement?: boolean
  canIncrement?: boolean
}

/** A whole number that moves by one: its value, then − and + as two 44×32 halves. */
export function Stepper({
  value,
  onDecrement,
  onIncrement,
  decrementLabel,
  incrementLabel,
  canDecrement = true,
  canIncrement = true,
}: StepperProps) {
  const { limit, marks } = useWrites()
  return (
    <span className="phone-stepper">
      <span className="phone-stepper__value" aria-live="polite">
        {value}
      </span>
      <span className="phone-stepper__halves">
        <button
          type="button"
          className="phone-stepper__half"
          aria-label={decrementLabel}
          aria-disabled={!canDecrement || undefined}
          {...marks}
          onClick={() => {
            if (canDecrement && limit === null) onDecrement()
          }}
        >
          <span aria-hidden="true">−</span>
        </button>
        <button
          type="button"
          className="phone-stepper__half"
          aria-label={incrementLabel}
          aria-disabled={!canIncrement || undefined}
          {...marks}
          onClick={() => {
            if (canIncrement && limit === null) onIncrement()
          }}
        >
          <span aria-hidden="true">+</span>
        </button>
      </span>
    </span>
  )
}

export interface ChoiceRowProps {
  label: string
  /** The answer in force: "Automatic", "Not decided yet". */
  answer: ReactNode
  /** Push the option list. */
  onPress: () => void
}

/**
 * Whether a row's label and its answer overflow one line, measured on the screen so the rule
 * holds in either language and size. `reserve` is what else the line holds: the row's padding,
 * a chevron, the gaps.
 */
function useAnswerBelow(mainRef: RefObject<HTMLElement | null>, reserve: number, deps: readonly unknown[]): boolean {
  const [below, setBelow] = useState(false)
  useLayoutEffect(() => {
    const main = mainRef.current
    if (!main) return
    // The words' own widths, not their boxes': the label's line fills the row's text column
    // whatever its words, so its box would say nothing about whether the two fit.
    const wordsWidth = (element: HTMLElement): number => {
      const range = document.createRange()
      range.selectNodeContents(element)
      return typeof range.getBoundingClientRect === 'function' ? range.getBoundingClientRect().width : element.scrollWidth
    }
    const measure = () => {
      const labelEl = main.querySelector<HTMLElement>('.phone-choice__label')
      const answerEl = main.querySelector<HTMLElement>('.phone-choice__answer')
      if (!labelEl || !answerEl) return
      // The answer is measured at the size it takes TRAILING (`.phone-item__value`'s own,
      // this row's inherited body size) even while it currently draws smaller, as line 2
      // below the label (`.phone-item__line2`'s own `--w-text-body-sm`): measuring its own
      // live size there reads a narrower answer, flips the decision back to trailing, and
      // the resize that follows flips it again — an infinite loop found on a Campaign's
      // objective row at 390 (ADR 0247, the coordinator's fix, 2026-09-28). A detached
      // probe in the trailing class answers "would it fit as a trailing value", the
      // question this whole measurement is for, whichever way the row draws right now.
      const probe = answerEl.cloneNode(true) as HTMLElement
      probe.className = 'phone-item__value phone-choice__answer'
      probe.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;max-inline-size:none;'
      main.appendChild(probe)
      const answerWidth = wordsWidth(probe)
      main.removeChild(probe)
      setBelow(wordsWidth(labelEl) + answerWidth > main.clientWidth - reserve)
    }
    measure()
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null
    observer?.observe(main)
    return () => observer?.disconnect()
    // The caller's words are what change what fits.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
  return below
}

/**
 * A choice as a row: the answer trailing when label and answer fit one line, else the answer
 * as line 2 (64px). Measured on the screen, so the rule holds in either language and size.
 */
export function ChoiceRow({ label, answer, onPress }: ChoiceRowProps) {
  const mainRef = useRef<HTMLButtonElement>(null)
  const { limit, press } = useWrites()
  // Room for both on one line: the row less its padding, the chevron and the gaps.
  const below = useAnswerBelow(mainRef, 16 + 16 + 18 + 8 + 12, [label, answer])
  return (
    <li className={cn('phone-item', below ? 'phone-item--2' : 'phone-item--1', limit && 'is-disabled')}>
      <button type="button" ref={mainRef} className={cn('phone-item__main phone-choice', below && 'phone-choice--below')} {...press(onPress)}>
        <span className="phone-item__text">
          <Words className="phone-item__line1 phone-choice__label">{label}</Words>
          {below ? (
            <span className="phone-item__line2 phone-choice__answer" {...ownDirection(answer)}>
              {quotesApart(answer)}
            </span>
          ) : null}
        </span>
        {below ? null : (
          <span className="phone-item__value phone-choice__answer" {...ownDirection(answer)}>
            {quotesApart(answer)}
          </span>
        )}
        <span className="phone-item__chevron" aria-hidden="true">
          <ChevronRightIcon size={18} />
        </span>
      </button>
    </li>
  )
}

export interface FactRowProps {
  label: ReactNode
  /** The fact: "140", "≈ 1 min", "Reading ≈ 3 min · Speaking ≈ 4 min". */
  value: ReactNode
  className?: string
}

/**
 * A fact as a row, read and not changed: the value trailing when label and value fit one line,
 * else the value as line 2 (64px), the choice row's rule without its chevron.
 */
export function FactRow({ label, value, className }: FactRowProps) {
  const mainRef = useRef<HTMLDivElement>(null)
  // Room for both on one line: the row less its padding and the gap.
  const below = useAnswerBelow(mainRef, 16 + 16 + 12, [label, value])
  return (
    <li className={cn('phone-item', below ? 'phone-item--2' : 'phone-item--1', className)}>
      <div ref={mainRef} className={cn('phone-item__main phone-choice', below && 'phone-choice--below')}>
        <span className="phone-item__text">
          <Words className="phone-item__line1 phone-choice__label">{label}</Words>
          {below ? (
            <span className="phone-item__line2 phone-choice__answer" {...ownDirection(value)}>
              {quotesApart(value)}
            </span>
          ) : null}
        </span>
        {below ? null : (
          <span className="phone-item__value phone-choice__answer" {...ownDirection(value)}>
            {quotesApart(value)}
          </span>
        )}
      </div>
    </li>
  )
}

export interface OptionListOption {
  id: string
  label: string
  /** The answer's help as the row's second line (and third, when it takes two). */
  help?: string
}

export interface OptionListProps {
  /** The choice's name, for the group (the pushed page's title already shows it). */
  legend: string
  /** The name stands over the rows, where they are one group of several. */
  headed?: boolean
  options: readonly OptionListOption[]
  value: string | null
  /**
   * An answer chosen, and how: a tap (the caller goes back to the form with it, as an iOS form's
   * choice list does) or the keyboard (Space or the arrows, which only move the choice).
   */
  onChoose: (id: string, how: 'tap' | 'keys') => void
  className?: string
}

/** The answers of a choice: rows of the browser's own radios, a checkmark on the chosen one. */
export function OptionList({ legend, headed = false, options, value, onChoose, className }: OptionListProps) {
  const name = useId()
  const { limit, tick, around } = useWrites()
  const listRef = useRef<HTMLFieldSetElement>(null)
  // Whether the last choice came from the keyboard: the arrows and Space choose as they move,
  // and some engines hand the radio they move to a click. The click a label hands its radio
  // carries no pointer detail in WebKit, so it is the keyboard that is recorded.
  const keyed = useRef(false)
  const how = (): 'tap' | 'keys' => (keyed.current ? 'keys' : 'tap')
  // The answers whose help takes two lines, measured on the screen: their rows are 88.
  const [tall, setTall] = useState<ReadonlySet<string>>(() => new Set())
  useLayoutEffect(() => {
    const list = listRef.current
    if (!list) return
    const measure = () => {
      const next = new Set<string>()
      for (const help of list.querySelectorAll<HTMLElement>('.phone-option__help')) {
        const line = Number.parseFloat(getComputedStyle(help).lineHeight) || 20
        if (help.getBoundingClientRect().height > line * 1.5) next.add(help.dataset.option ?? '')
      }
      setTall((was) => (was.size === next.size && [...next].every((id) => was.has(id)) ? was : next))
    }
    measure()
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null
    observer?.observe(list)
    return () => observer?.disconnect()
  }, [options])
  return (
    <fieldset ref={listRef} className={cn('phone-options', className)}>
      <legend className={headed ? 'phone-group__heading' : 'w-visually-hidden'}>{legend}</legend>
      <ul className="phone-items phone-items--grouped">
        {options.map((option) => {
          const chosen = option.id === value
          return (
            <li
              key={option.id}
              className={cn('phone-item', option.help ? 'phone-item--help' : 'phone-item--1', tall.has(option.id) && 'phone-item--tall', limit && 'is-disabled')}
            >
              <label className="phone-item__main phone-option" {...around}>
                <input
                  className="phone-option__input"
                  type="radio"
                  name={name}
                  value={option.id}
                  checked={chosen}
                  {...tick(() => onChoose(option.id, how()))}
                  // A tap on the answer already chosen changes nothing, and still answers.
                  onClick={() => {
                    if (chosen && limit === null) onChoose(option.id, how())
                  }}
                  onKeyDown={() => {
                    keyed.current = true
                  }}
                  onKeyUp={() => {
                    window.setTimeout(() => {
                      keyed.current = false
                    })
                  }}
                />
                <span className="phone-item__text">
                  <span className="phone-item__line1" {...ownDirection(option.label)}>
                    {quotesApart(option.label)}
                  </span>
                  {option.help ? (
                    <span className="phone-item__line2 w-cut phone-option__help" data-option={option.id}>
                      {option.help}
                    </span>
                  ) : null}
                </span>
                <span className={cn('phone-item__check', !chosen && 'is-off')} aria-hidden="true">
                  <CheckIcon size={20} />
                </span>
              </label>
            </li>
          )
        })}
      </ul>
    </fieldset>
  )
}
