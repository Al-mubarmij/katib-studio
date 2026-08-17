import { useEffect, useState, type KeyboardEvent as ReactKeyboardEvent, type RefObject } from 'react'
import { cn } from '@katib/ui'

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
  onReplace: () => void
  onReplaceAll: () => void
  onClose: () => void
  /** The shell focuses this on open so the writer can type straight away. */
  inputRef: RefObject<HTMLInputElement | null>
}

function ChevronUpIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M6 15l6-6 6 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function ChevronDownIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/** The disclosure chevron: points along the text when closed, down when open. */
function ChevronRightIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M9 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M7 7l10 10M17 7L7 17" strokeLinecap="round" />
    </svg>
  )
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
  onReplaceAll,
  onClose,
  inputRef,
}: FindReplaceBarProps) {
  const hasMatches = matchCount > 0

  // Is the Replace row unfolded? It stays put for as long as the bar is open, so a
  // writer doing a run of replacements only asks for the row once.
  const [showReplace, setShowReplace] = useState(false)

  // Escape closes the bar from anywhere — not only when the cursor happens to be in
  // one of these two fields. Once the bar is open the writer is usually typing in the
  // manuscript, and the key that got them here has to get them back out. A
  // document-level listener while open, mirroring the Lanes menu's dismissal.
  //
  // One Escape should undo one thing, though: the small in-place editors (naming a
  // thread, renaming a version) claim the key by calling preventDefault, so when one
  // of them has just cancelled itself we leave the bar alone — the innermost thing
  // closes first, the way it does everywhere else.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !e.defaultPrevented) onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  // The familiar "N of M" readout: blank when not searching, "No results" when a
  // query finds nothing, "3 of 12" once matches exist.
  const readout =
    query.length === 0 ? '' : hasMatches ? `${currentIndex + 1} of ${matchCount}` : 'No results'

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
    <div className="ed-find" role="search" aria-label="Find and replace">
      {/* The disclosure sits at the start of the bar and spans both rows, so the two
          fields stay lined up whether the Replace row is showing or not. */}
      <button
        type="button"
        className={cn('ed-find-disclose', showReplace && 'is-open')}
        aria-expanded={showReplace}
        aria-controls="ed-find-replace-row"
        aria-label={showReplace ? 'Hide replace' : 'Show replace'}
        title="Replace"
        onClick={() => setShowReplace((v) => !v)}
      >
        <ChevronRightIcon />
      </button>

      <div className="ed-find-rows">
        <div className="ed-find-row">
          <div className="ed-find-field">
            <input
              ref={inputRef}
              type="text"
              className="ed-input ed-find-input"
              aria-label="Find in document"
              placeholder="Find in document"
              dir="auto"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              onKeyDown={onFindKeyDown}
            />
            {/* Count + match-case toggle sit INSIDE the field's trailing edge (the
                VS Code find-widget shape), not as outlined chips floating outside. */}
            <span className="w-meta ed-find-count" aria-live="polite">
              {readout}
            </span>
            <button
              type="button"
              className="ed-find-btn ed-find-toggle"
              aria-label="Match case"
              aria-pressed={caseSensitive}
              title="Match case"
              onClick={onToggleCase}
            >
              Aa
            </button>
          </div>
          <div className="ed-find-controls">
            <button
              type="button"
              className="ed-find-btn"
              aria-label="Previous match"
              title="Previous match"
              onClick={onPrev}
              disabled={!hasMatches}
            >
              <ChevronUpIcon />
            </button>
            <button
              type="button"
              className="ed-find-btn"
              aria-label="Next match"
              title="Next match"
              onClick={onNext}
              disabled={!hasMatches}
            >
              <ChevronDownIcon />
            </button>
            <button
              type="button"
              className="ed-find-btn"
              aria-label="Close find and replace"
              title="Close"
              onClick={onClose}
            >
              <CloseIcon />
            </button>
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
                dir="auto"
                value={replacement}
                onChange={(e) => onReplacementChange(e.target.value)}
              />
            </div>
            <div className="ed-find-controls">
              <button
                type="button"
                className="ed-find-text-btn"
                onClick={onReplace}
                disabled={!hasMatches}
              >
                Replace
              </button>
              <button
                type="button"
                className="ed-find-text-btn"
                onClick={onReplaceAll}
                disabled={!hasMatches}
              >
                Replace all
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
