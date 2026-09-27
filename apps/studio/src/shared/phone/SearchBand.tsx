/**
 * THE SEARCH BAND ON A PHONE (the phone design's §1.5 and §3.7): a search field at the top of
 * a list, scrolling away with it. A 52px band holding a 36px field (radius 10, the card's
 * colour, a 17px magnifier and the placeholder in the secondary ink, the text at 17), 16px in
 * from each side. Focused, it pins under the top bar, "Cancel" appears at its trailing end,
 * and the keyboard is the search keyboard (`enterkeyhint="search"`); Cancel clears the search
 * and lowers the keyboard, as Notes' does.
 *
 * The field is the browser's own search field (`type="search"`), named by its caller in the
 * desk's words ("Search all your writing"), and the typed words take their own direction.
 *
 * Precedent: `reference/patterns/search-on-a-phone.md` (Apple HIG Search fields; Notes), laid
 * out by the phone design's §3.7 (`reference/phone-design-2026-09-26/phone-design.md`).
 */
import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type Ref } from 'react'
import { autoDir, cn } from '@katib/ui'
import { SearchIcon } from '@/shared/icons'
import { CANCEL_LABEL } from './phoneWords'
import './phone.css'

export interface SearchBandProps {
  /** The field's name: the desk's words for the search. */
  label: string
  placeholder: string
  value: string
  onChange: (value: string) => void
  /** Cancel: the search is cleared and the keyboard goes. */
  onCancel?: () => void
  /** Return on the search keyboard. */
  onSubmit?: () => void
  inputRef?: Ref<HTMLInputElement>
  /** Whether the search is on (focused, or holding words): a list screen hides its create
   *  button while it is (§4.1). */
  onActiveChange?: (active: boolean) => void
  className?: string
}

export function SearchBand({
  label,
  placeholder,
  value,
  onChange,
  onCancel,
  onSubmit,
  inputRef,
  onActiveChange,
  className,
}: SearchBandProps) {
  const [focused, setFocused] = useState(false)
  const own = useRef<HTMLInputElement | null>(null)
  const active = focused || value !== ''
  useEffect(() => onActiveChange?.(active), [active, onActiveChange])
  const cancel = () => {
    onChange('')
    onCancel?.()
    own.current?.blur()
    setFocused(false)
  }
  const onKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') onSubmit?.()
    if (event.key === 'Escape' && value === '') cancel()
  }
  return (
    <div className={cn('phone-search', active && 'is-active', className)} role="search">
      <div className="phone-search__field">
        <span className="phone-search__glyph" aria-hidden="true">
          <SearchIcon size={17} />
        </span>
        <input
          ref={(element) => {
            own.current = element
            if (typeof inputRef === 'function') inputRef(element)
            else if (inputRef) (inputRef as { current: HTMLInputElement | null }).current = element
          }}
          className="phone-search__input"
          type="search"
          {...autoDir(value)}
          aria-label={label}
          placeholder={placeholder}
          enterKeyHint="search"
          autoComplete="off"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onKeyDown={onKeyDown}
        />
      </div>
      {active ? (
        <button
          type="button"
          className="phone-search__cancel"
          // The field keeps the keyboard until the press lands, so the tap is not lost to a blur.
          // On `mousedown`, never `pointerdown`: WebKit on a touch screen drops the tap's click
          // when a pointer press is prevented, so Cancel would do nothing on an iPhone.
          onMouseDown={(event) => event.preventDefault()}
          onClick={cancel}
        >
          {CANCEL_LABEL}
        </button>
      ) : null}
    </div>
  )
}
