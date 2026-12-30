/**
 * THE KEYWORD FIELD — the studio's one control for putting a keyword on something
 * (ADR 0046's "one pattern, one implementation"; extracted by ADR 0228).
 *
 * It shipped first inside the Inspector's Keywords card, where a section carries its
 * keywords: removable chips, a quiet `+ keyword` button, and an `<input list>` over a
 * `<datalist>` of the keywords already in hand. ADR 0228 gave a PASSAGE of a Material
 * the same act one level down, and a second hand-written copy of this markup would have
 * been exactly the defect ADR 0044 found ten times. So the markup, the focus rule and
 * the Enter/Escape contract live here once, and both callers pass their own subject,
 * their own list and their own two acts.
 *
 * WHY ENTER AND ESCAPE ARE HANDLED HERE (the researched answer, carried over whole from
 * the Inspector's own comment): a field with a suggestion list is a COMBOBOX, and in
 * that pattern Enter belongs to the list. WAI-ARIA's APG combobox pattern gives Enter
 * the job of accepting the highlighted suggestion, and every tag/chip input works the
 * same way — Semrush's `InputTags` spec states plainly that typed text becomes a tag on
 * Enter, Tab, Shift+Tab, blur or a punctuation separator. Implicit form submission would
 * be competing with the suggestion popup for the same key, which is why a first attempt
 * that turned this into a `<form>` was wrong.
 *
 * The `<datalist>` is the browser's own combobox, so nothing here re-describes one with
 * ARIA: the options are never focused and the browser names the active one, which is the
 * same contract `AtMenu` and `CommandPalette` write by hand because their surfaces have
 * no native equivalent. `app/patterns.test.ts` names this file as the one home.
 *
 * The class names are the ones the Inspector already shipped (`ed-thread*`), because a
 * stored id and a stylesheet are not writer-facing text and renaming them would change
 * nothing a writer reads — the label-only rename of ADR 0039 deliberately left them
 * alone, and `app/vocabulary.test.ts` licenses each one by name.
 */
import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from 'react'
import { fieldDir, Words } from '@katib/ui'
import { useWrites } from '@/shared/projectLimit'
import { Tooltip } from '@/shared/Tooltip'

export interface KeywordFieldProps {
  /** The keywords this thing carries now, in the order it holds them. */
  keywords: readonly string[]
  /** Every keyword already in hand, offered as the suggestion list. */
  suggestions: readonly string[]
  /** What the keywords are ON, said in full — every control here names it (WCAG 2.4.6). */
  subject: string
  /** The `<datalist>`'s own id, unique to this mount. */
  listId: string
  onAdd: (keyword: string) => void
  onRemove: (keyword: string) => void
  /**
   * Render the keyword's own name as something more than text — the Inspector makes it
   * the button that opens "every section this keyword is on". Absent, the name is plain
   * text, which is what a surface with nowhere to jump should show.
   */
  renderKeyword?: (keyword: string) => ReactNode
  /** No selection to mark yet, so there is nothing to add a keyword to. */
  disabled?: boolean
  /** Why the add is unavailable, said rather than left to be guessed (ADR 0047). */
  disabledReason?: string
  /** The field stands open, with no "+ keyword" before it: a phone's Keyword sheet, which
   *  opens for this one act (ADR 0247 P2G). */
  open?: boolean
  /** The four words of the field where what it holds is not a keyword: a name's other
   *  spellings (ADR 0257 VD-2), the same chips with the same keys. */
  words?: KeywordFieldWords
}

export interface KeywordFieldWords {
  /** On the chip that adds one. */
  chip: string
  /** Inside the field that chip becomes. */
  hint: string
  /** That chip's and that field's name to a screen reader. */
  add: string
  /** The name of the × on one. */
  remove: (keyword: string) => string
}

export function KeywordField({
  keywords,
  suggestions,
  subject,
  listId,
  onAdd,
  onRemove,
  renderKeyword,
  disabled,
  disabledReason,
  open = false,
  words,
}: KeywordFieldProps) {
  const edits = useWrites()
  const add = words?.add ?? `Add a keyword to ${subject}`
  const [adding, setAdding] = useState(open)
  const [draft, setDraft] = useState('')
  const addRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (adding) addRef.current?.focus()
  }, [adding])

  const commitDraft = (): void => {
    const value = draft.trim()
    setDraft('')
    setAdding(open)
    if (edits.limit !== null || !value || keywords.includes(value)) return
    onAdd(value)
  }

  const onDraftKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>): void => {
    if (event.key === 'Enter') {
      event.preventDefault()
      commitDraft()
    } else if (event.key === 'Escape') {
      event.preventDefault()
      setDraft('')
      setAdding(open)
    }
  }

  return (
    <div className="ed-threads">
      {keywords.map((keyword) => (
        <span key={keyword} className="ed-chip ed-thread">
          {renderKeyword ? (
            renderKeyword(keyword)
          ) : (
            <Words className="ed-thread-label">
              {keyword}
            </Words>
          )}
          <button
            type="button"
            className="ed-thread-remove"
            aria-label={words?.remove(keyword) ?? `Remove keyword ${keyword} from ${subject}`}
            {...edits.press(() => onRemove(keyword))}
          >
            <span aria-hidden="true">×</span>
          </button>
        </span>
      ))}
      {adding ? (
        <span className="ed-thread-add">
          <input
            ref={addRef}
            className="ed-chip ed-thread-input"
            list={listId}
            value={draft}
            {...fieldDir(draft, words?.hint ?? 'Keyword…')}
            placeholder={words?.hint ?? 'Keyword…'}
            aria-label={add}
            {...edits.type((event) => setDraft(event.target.value))}
            onKeyDown={onDraftKeyDown}
            onBlur={commitDraft}
          />
          <datalist id={listId}>
            {suggestions.map((keyword) => (
              <option key={keyword} value={keyword} />
            ))}
          </datalist>
        </span>
      ) : (
        <Tooltip label={disabled && edits.limit === null ? disabledReason : undefined}>
          <button
            type="button"
            className="ed-chip ed-chip--ghost ed-thread-plus"
            aria-label={add}
            {...edits.press(() => setAdding(true), disabled)}
          >
            {words?.chip ?? '+ keyword'}
          </button>
        </Tooltip>
      )}
    </div>
  )
}
