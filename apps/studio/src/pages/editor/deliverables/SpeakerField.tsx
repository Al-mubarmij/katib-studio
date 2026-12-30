/**
 * WHO SPEAKS A ROW, ON THE DESK (ADR 0257 VD-13; a film's shot, ADR 0258): one field in the row, with the
 * names already used under it. A name taken from the list or typed is this row's. Where the row's speaker also
 * stands elsewhere, a new name can mean another person or the name put right, so the list has both
 * acts and the writer picks. What a speaker is, is core's (`speakers.ts`).
 *
 * Precedent: `reference/patterns/who-speaks-a-line.md`: Final Draft's names offered while one is
 * typed, Descript's and Azure Video Indexer's New speaker and Rename, and the W3C's combobox for the
 * keys. The browser's own list for a field (`KeywordField`) shows only what the field already says,
 * and can hold no act, so a row with a speaker would open on nothing else.
 *
 * It looks as the "@" menu does (`canvas/AtMenu.tsx`), and is placed as every floating thing is
 * (`shared/floatingMenu.ts`). Fetched with the first shot list opened (ADR 0129).
 */
import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react'
import { createPortal, flushSync } from 'react-dom'
import { normalizeSearchText, renameSpeaker, setSpeaker, speakerName, speakerStands, type Deliverables, type ShotRow } from '@katib/core'
import { Bidi, fieldDir } from '@katib/ui'
import { useWrites } from '@/shared/projectLimit'
import { AT_CARET, floatingMenuStyle, measureFloating } from '@/shared/floatingMenu'

export { speakerOffers } from '@katib/core'

interface Option {
  id: string
  content: ReactNode
  run: () => void
}

interface NameFieldProps {
  /** Who the row has, or an empty name. */
  kept: string
  offers: readonly string[]
  /** The name stands on another row too, so a new one can mean the name put right. */
  stands: boolean
  onKeep: (name: string) => void
  onRename: (name: string) => void
  /** What the list is called, and the field where the page does not label it by its `id`. */
  label: string
  fieldLabel?: string
  id?: string
  className: string
}

export interface SpeakerFieldProps {
  row: ShotRow
  /** The column's word, in the project's language. */
  label: string
  offers: readonly string[]
  deliverables: Deliverables
  onEdit: (change: (deliverables: Deliverables) => Deliverables) => void
}

export function SpeakerField({ row, label, offers, deliverables, onEdit }: SpeakerFieldProps) {
  const kept = row.speaker ?? ''
  return (
    <NameField
      kept={kept}
      offers={offers}
      stands={kept !== '' && speakerStands(deliverables, kept, row.id) > 0}
      onKeep={(name) => onEdit((current) => setSpeaker(current, row.id, name))}
      onRename={(name) => onEdit((current) => renameSpeaker(current, kept, name))}
      label={label}
      fieldLabel={`${label} for this shot`}
      className="ed-input ed-input--well dl-input"
    />
  )
}

const fold = (name: string) => normalizeSearchText(name).text

export function NameField({ kept, offers, stands, onKeep, onRename, label, fieldLabel, id, className }: NameFieldProps) {
  const edits = useWrites()
  const listId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const dropRef = useRef<HTMLDivElement>(null)
  /** What is in the field while it is being changed; null while it says what the row has. */
  const [typed, setTyped] = useState<string | null>(null)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const [placed, setPlaced] = useState<CSSProperties | null>(null)
  const [moved, setMoved] = useState(0)

  const close = () => {
    setOpen(false)
    setActive(-1)
  }
  const shown = typed ?? kept
  const name = speakerName(typed ?? '')
  const putOn = (speaker: string) => {
    setTyped(null)
    close()
    onKeep(speaker)
  }
  const rename = () => {
    setTyped(null)
    close()
    onRename(name)
  }

  const query = fold(name)
  const options: Option[] = offers
    .filter((offer) => fold(offer).includes(query))
    .map((offer) => ({ id: `name:${offer}`, content: <Bidi>{offer}</Bidi>, run: () => putOn(offer) }))
  if (name && !offers.includes(name))
    options.push({ id: 'new', content: <>New speaker “<Bidi>{name}</Bidi>”</>, run: () => putOn(name) })
  if (name && kept && name !== kept && stands)
    options.push({ id: 'rename', content: <>Rename “<Bidi>{kept}</Bidi>” to “<Bidi>{name}</Bidi>”</>, run: rename })
  const showing = open && options.length > 0
  const at = showing ? options[active] : undefined

  // Placed again as the name is typed too, since the list grows and shrinks and can stand over the field.
  useLayoutEffect(() => {
    setPlaced(measureFloating(dropRef.current, showing ? inputRef.current : null, AT_CARET))
  }, [showing, options.length, shown, moved])
  // It goes with the field when the table or the page scrolls.
  useEffect(() => {
    if (!showing) return
    const follow = () => setMoved((count) => count + 1)
    window.addEventListener('scroll', follow, true)
    window.addEventListener('resize', follow)
    return () => {
      window.removeEventListener('scroll', follow, true)
      window.removeEventListener('resize', follow)
    }
  }, [showing])
  // A press on the list leaves the caret in the field; losing it would keep what is typed.
  useEffect(() => {
    const drop = dropRef.current
    if (!showing || !drop) return
    const keepCaret = (event: MouseEvent) => event.preventDefault()
    drop.addEventListener('mousedown', keepCaret)
    return () => drop.removeEventListener('mousedown', keepCaret)
  }, [showing])
  useEffect(() => {
    if (at) document.getElementById(`${listId}-${active}`)?.scrollIntoView({ block: 'nearest' })
  }, [at, active, listId])

  const move = (by: 1 | -1) => {
    if (!open) {
      setOpen(true)
      setActive(by > 0 ? 0 : options.length - 1)
    } else setActive((was) => (was < 0 ? (by > 0 ? 0 : options.length - 1) : (was + by + options.length) % options.length))
  }
  const keep = () => {
    if (typed === null) close()
    else putOn(typed)
  }
  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing) return
    if (typed !== null && (event.metaKey || event.ctrlKey)) {
      // Save keeps the name first; Undo takes the typing back before it reaches the document.
      if (event.code === 'KeyS') flushSync(keep)
      else if (event.code === 'KeyZ' && !event.shiftKey) {
        event.preventDefault()
        event.stopPropagation()
        setTyped(null)
        close()
      }
      return
    }
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp':
        event.preventDefault()
        if (options.length > 0) move(event.key === 'ArrowDown' ? 1 : -1)
        return
      case 'Enter':
        event.preventDefault()
        if (at) at.run()
        else keep()
        return
      case 'Tab':
        // The row the arrows stand on is taken; the caret goes on to the next field either way.
        at?.run()
        return
      case 'Escape':
        if (!open && typed === null) return
        event.preventDefault()
        event.stopPropagation()
        setTyped(null)
        close()
        return
      default:
    }
  }

  return (
    <>
      <input
        ref={inputRef}
        id={id}
        className={className}
        role="combobox"
        aria-label={fieldLabel}
        aria-expanded={showing}
        aria-controls={showing ? listId : undefined}
        aria-autocomplete="list"
        aria-activedescendant={at ? `${listId}-${active}` : undefined}
        autoComplete="off"
        {...fieldDir(shown)}
        value={shown}
        {...edits.type((event) => {
          setTyped(event.target.value)
          setOpen(true)
          setActive(-1)
        })}
        onClick={edits.act(() => setOpen(true))}
        onKeyDown={edits.act(onKeyDown)}
        onBlur={edits.act(keep)}
      />
      {showing
        ? createPortal(
            <div ref={dropRef} className="at-menu" style={floatingMenuStyle(placed)}>
              <div id={listId} className="at-menu__list" role="listbox" aria-label={label}>
                {options.map((option, index) => (
                  // A pointer that only rests where the list opens picks nothing, so it is its moving that
                  // counts. An option is never focused: the caret stays in the field, which names the row the
                  // arrows stand on (the APG's combobox, as `AtMenu` has it).
                  // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/interactive-supports-focus
                  <div
                    key={option.id}
                    id={`${listId}-${index}`}
                    role="option"
                    aria-selected={index === active}
                    className={index === active ? 'at-menu__row is-active' : 'at-menu__row'}
                    onMouseMove={() => setActive(index)}
                    onClick={option.run}
                  >
                    <span className="w-value at-menu__label">{option.content}</span>
                  </div>
                ))}
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  )
}
