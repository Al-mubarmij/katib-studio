import { useEffect, useState, type KeyboardEvent as ReactKeyboardEvent, type MouseEvent as ReactMouseEvent, type RefObject } from 'react'
import { replaceAll, writtenAfter, type StudioDocument } from '@katib/core'
import { cn, fieldDir } from '@katib/ui'
import { answerKey, keyAnswered } from '@/shared/answeredKeys'
import { ChevronDownIcon, ChevronRightIcon, ChevronUpIcon, CloseSmallIcon, MoreIcon, SearchIcon } from '@/shared/icons'
import { useKebabMenu } from '@/shared/overflowCollapse'
import { Tooltip } from '@/shared/Tooltip'
import { ContextMenu } from './ContextMenu'
import type { MenuBarItem } from './MenuBar'
import { useWrites } from '@/shared/projectLimit'
import { toastFoot } from '@/shared/phone/toastFoot'

/**
 * The Find and replace bar — the familiar editor pattern (browser Ctrl+F, VS Code,
 * Google Docs / Word): a compact bar pinned to the top of the manuscript, NOT a
 * modal or a slide-in panel. By default it is ONE row (query · match count ·
 * previous/next · match-case · close); the Replace row is folded away behind the
 * chevron at its start, exactly as VS Code does it — most searches are just looking.
 *
 * Purely presentational: every value and action is owned by the editor shell, which
 * knows the document and the on-screen fields. Enter jumps to the next match,
 * Shift+Enter to the previous, and Escape closes the bar from ANYWHERE — including
 * from the middle of the manuscript, where the writer's cursor usually is.
 *
 * ── ON A PHONE: DOCKED ON THE KEYBOARD, IN THE BAR'S PLACE (§6.8) ──────────────────
 *
 * `phone` swaps the desk's disclose chevron and its inline "Aa" match-case toggle for
 * one "Find options" button (the same `ContextMenu`/`useKebabMenu` pair every other
 * phone menu opens with, ADR 0046): "Match case" and "Show replace" as its two checked
 * rows, Pass B's design (`find-on-a-phone.md`) taken whole. The query field becomes a
 * search field (`type="search"`, `enterKeyHint="search"`), so the phone's own keyboard
 * offers a search key. `canvas/FormattingToolbar.css` docks the row on the keyboard at
 * 48px; the desk's own row (`editor.css`) is untouched.
 *
 * REPLACE ALL LEAVES EXACT QUOTES (ADR 0257 VD-5): a document that has one gets "Include quotes",
 * InDesign's "Include Locked Stories" for the same job, as a toggle in the Replace field where
 * Match case is one in the Find field, and as a row of Find options on a phone. Find still finds
 * the words in a quote, and Replace still replaces the one the writer stands on
 * (`reference/patterns/an-exact-quote-against-its-source.md`).
 */
interface FindReplaceBarProps {
  query: string
  onQueryChange: (value: string) => void
  replacement: string
  onReplacementChange: (value: string) => void
  caseSensitive: boolean
  onToggleCase: () => void
  /** Total matches across the whole document. */
  matchCount: number
  /** Zero-based index of the current match, or -1 when there is none. */
  currentIndex: number
  onNext: () => void
  onPrev: () => void
  /** `written` is how the new words are written after what stands before the place. */
  onReplace: (written: typeof writtenAfter) => void
  /** What Replace all reads, and the door its one change goes through: one press, one undo. */
  document: StudioDocument | null
  onChangeDocument: (change: (document: StudioDocument) => StudioDocument) => void
  onClose: () => void
  /** The shell focuses this on open so the writer can type straight away. */
  inputRef: RefObject<HTMLInputElement | null>
  /** Docked on the keyboard, in the bar's place (head comment; §6.8). */
  phone?: boolean
}

export function FindReplaceBar({
  query,
  onQueryChange,
  replacement,
  onReplacementChange,
  caseSensitive,
  onToggleCase,
  matchCount,
  currentIndex,
  onNext,
  onPrev,
  onReplace,
  document: writing,
  onChangeDocument,
  onClose,
  inputRef,
  phone = false,
}: FindReplaceBarProps) {
  const edits = useWrites()
  const hasMatches = matchCount > 0

  // Is the Replace row unfolded? It stays put for as long as the bar is open, so a
  // writer doing a run of replacements only asks for the row once.
  const [showReplace, setShowReplace] = useState(false)

  const [includeQuotes, setIncludeQuotes] = useState(false)
  const toggleQuotes = () => setIncludeQuotes((was) => !was)
  const hasQuotes = showReplace && writing?.passageLinks?.some((link) => link.exact && link.manuscript.state === 'attached') === true
  const replaceEvery = (doc: StudioDocument) => replaceAll(doc, query, replacement, { caseSensitive, quotes: includeQuotes })
  const canReplaceAll = hasMatches && (!hasQuotes || (writing !== null && replaceEvery(writing).count > 0))

  // Find options (phone only, head comment): Match case and Show replace, the desk's
  // disclose chevron and inline "Aa" toggle folded into one menu.
  const findOptions = useKebabMenu(phone)
  const findOptionsRows: MenuBarItem[] = [
    { kind: 'action', id: 'find.matchCase', label: 'Match case', checked: caseSensitive, run: onToggleCase },
    {
      kind: 'action',
      id: 'find.showReplace',
      label: 'Show replace',
      checked: showReplace,
      run: () => setShowReplace((was) => !was),
    },
    ...(hasQuotes ? [{ kind: 'action' as const, id: 'find.includeQuotes', label: 'Include quotes', checked: includeQuotes, run: toggleQuotes }] : []),
  ]

  // The bar is fetched the first time Find opens (`EditorPage.tsx`), after the shell's own
  // focus on opening has run with nothing to reach: so the bar takes the caret itself as it
  // appears, the query selected, as the shell does on every later opening.
  useEffect(() => {
    const el = inputRef.current
    if (!el) return
    el.focus()
    el.select()
  }, [inputRef])

  // Escape closes the bar from anywhere — not only when the cursor happens to be in
  // one of these two fields. Once the bar is open the writer is usually typing in the
  // manuscript, and the key that got them here has to get them back out. A
  // document-level listener while open, mirroring the Lanes menu's dismissal.
  //
  // One Escape should undo one thing, though: the small in-place editors (naming a
  // thread, renaming a version) answer the key by calling preventDefault, and so do the
  // "@" menu and a picked comment as it lets go, so when one of them has just answered it
  // we leave the bar alone — the innermost thing closes first, the way it does everywhere
  // else. Asked through `keyAnswered`, not `defaultPrevented`: in the writing ProseMirror
  // prevents every Escape's default, answered or not (`shared/answeredKeys.ts`).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || keyAnswered(e)) return
      answerKey(e)
      onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  // The familiar "N of M" readout: blank when not searching, "No results" when a
  // query finds nothing, "3 of 12" once matches exist.
  const readout =
    query.length === 0 ? '' : hasMatches ? `${currentIndex + 1} of ${matchCount}` : 'No results'

  // Previous/Next keep the query field focused, the same reason `onKebabMouseDown`
  // above already does it for Find options (ADR 0046: one pattern): on a phone this
  // row is pinned to the LIVE keyboard height (`inset-block-end: var(--visual-keyboard)`
  // below), so a press that blurred the field would start the keyboard closing —
  // moving the row, and the button, out from under the finger before the tap lands.
  const keepFieldFocus = (event: ReactMouseEvent<HTMLButtonElement>) => event.preventDefault()

  // Escape is handled once, above, for the whole document — this only adds the
  // find-field's own Enter / Shift+Enter walk through the matches.
  const onFindKeyDown = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      if (e.shiftKey) onPrev()
      else onNext()
    }
  }

  return (
    <div ref={phone ? toastFoot : undefined} className={cn('ed-find', phone && 'ed-find--phone')} role="search" aria-label="Find and replace">
      {/* The disclosure sits at the start of the bar and spans both rows, so the two
          fields stay lined up whether the Replace row is showing or not. On a phone
          "Show replace" lives in Find options instead (head comment). */}
      {!phone && (
        <Tooltip label="Replace">
          <button
            type="button"
            className={cn('ed-find-disclose', showReplace && 'is-open')}
            aria-expanded={showReplace}
            aria-controls="ed-find-replace-row"
            aria-label={showReplace ? 'Hide replace' : 'Show replace'}
            onClick={() => setShowReplace((v) => !v)}
          >
            <ChevronRightIcon />
          </button>
        </Tooltip>
      )}

      <div className="ed-find-rows">
        <div className="ed-find-row">
          <div className="ed-find-field">
            {phone && <SearchIcon className="ed-find-search-icon" size={17} />}
            <input
              ref={inputRef}
              type={phone ? 'search' : 'text'}
              className="ed-input ed-find-input"
              aria-label="Find in document"
              placeholder="Find in document"
              enterKeyHint={phone ? 'search' : undefined}
              {...fieldDir(query)}
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              onKeyDown={onFindKeyDown}
            />
            {/* Count + match-case toggle sit INSIDE the field's trailing edge (the
                VS Code find-widget shape), not as outlined chips floating outside. */}
            <span className="w-meta ed-find-count" aria-live="polite">
              {readout}
            </span>
            {!phone && (
              <Tooltip label="Match case">
                <button
                  type="button"
                  className="ed-find-btn ed-find-toggle"
                  aria-label="Match case"
                  aria-pressed={caseSensitive}
                  onClick={onToggleCase}
                >
                  Aa
                </button>
              </Tooltip>
            )}
          </div>
          <div className="ed-find-controls">
            <Tooltip label="Previous match">
              <button
                type="button"
                className="ed-find-btn"
                aria-label="Previous match"
                onMouseDown={keepFieldFocus}
                onClick={onPrev}
                disabled={!hasMatches}
              >
                <ChevronUpIcon />
              </button>
            </Tooltip>
            <Tooltip label="Next match">
              <button
                type="button"
                className="ed-find-btn"
                aria-label="Next match"
                onMouseDown={keepFieldFocus}
                onClick={onNext}
                disabled={!hasMatches}
              >
                <ChevronDownIcon />
              </button>
            </Tooltip>
            {phone && (
              <Tooltip label="Find options">
                <button
                  type="button"
                  className="ed-find-btn ed-find-more"
                  aria-label="Find options"
                  aria-haspopup="menu"
                  aria-expanded={findOptions.at !== null}
                  ref={findOptions.buttonRef}
                  onMouseDown={findOptions.onKebabMouseDown}
                  onClick={findOptions.onKebabClick}
                >
                  <MoreIcon />
                </button>
              </Tooltip>
            )}
            <Tooltip label="Close">
              <button
                type="button"
                className={cn('ed-find-btn', phone && 'ed-find-close')}
                aria-label="Close find and replace"
                onClick={onClose}
              >
                {phone ? (
                  <span className="ed-find-disc" aria-hidden="true">
                    <CloseSmallIcon size={14} />
                  </span>
                ) : (
                  <CloseSmallIcon />
                )}
              </button>
            </Tooltip>
          </div>
        </div>

        {showReplace && (
          <div className="ed-find-row" id="ed-find-replace-row">
            <div className="ed-find-field">
              <input
                type="text"
                className="ed-input ed-find-input"
                aria-label="Replace with"
                placeholder="Replace with"
                {...fieldDir(replacement)}
                value={replacement}
                {...edits.type((e) => onReplacementChange(e.target.value))}
              />
              {hasQuotes && !phone && (
                <Tooltip label="Include quotes">
                  <button type="button" className="ed-find-btn ed-find-toggle" aria-label="Include quotes" aria-pressed={includeQuotes} onClick={toggleQuotes}>
                    “ ”
                  </button>
                </Tooltip>
              )}
            </div>
            <div className="ed-find-controls">
              <button
                type="button"
                className="ed-find-text-btn"
                onMouseDown={phone ? keepFieldFocus : undefined}
                {...edits.press(() => onReplace(writtenAfter), !hasMatches)}
              >
                Replace
              </button>
              <button
                type="button"
                className="ed-find-text-btn"
                onMouseDown={phone ? keepFieldFocus : undefined}
                {...edits.press(() => onChangeDocument((doc) => replaceEvery(doc).doc), !canReplaceAll)}
              >
                Replace all
              </button>
            </div>
          </div>
        )}
      </div>
      {phone && findOptions.at && (
        <ContextMenu
          label="Find options"
          items={findOptionsRows}
          x={findOptions.at.x}
          y={findOptions.at.y}
          anchor={findOptions.buttonRef.current}
          onClose={findOptions.close}
        />
      )}
    </div>
  )
}
