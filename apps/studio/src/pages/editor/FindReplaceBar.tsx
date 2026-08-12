import { type KeyboardEvent as ReactKeyboardEvent, type RefObject } from 'react'

/**
 * The Find and replace bar — the familiar editor pattern (browser Ctrl+F, VS Code,
 * Google Docs / Word): a compact bar pinned to the top of the manuscript, NOT a
 * modal or a slide-in panel. A "Find" row (query · match count · previous/next ·
 * match-case · close) over a "Replace" row (replacement · Replace · Replace all).
 *
 * Purely presentational: every value and action is owned by the editor shell, which
 * knows the document and the on-screen fields. Enter jumps to the next match,
 * Shift+Enter to the previous, Escape closes — the universal find-bar keys.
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

  // The familiar "N of M" readout: blank when not searching, "No results" when a
  // query finds nothing, "3 of 12" once matches exist.
  const readout =
    query.length === 0 ? '' : hasMatches ? `${currentIndex + 1} of ${matchCount}` : 'No results'

  const onFindKeyDown = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      if (e.shiftKey) onPrev()
      else onNext()
    } else if (e.key === 'Escape') {
      e.preventDefault()
      onClose()
    }
  }

  const onReplaceKeyDown = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      onClose()
    }
  }

  return (
    <div className="ed-find" role="search" aria-label="Find and replace">
      <div className="ed-find-row">
        <div className="ed-find-field">
          <input
            ref={inputRef}
            type="text"
            className="ed-find-input"
            aria-label="Find in document"
            placeholder="Find in document"
            dir="auto"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            onKeyDown={onFindKeyDown}
          />
          {/* Count + match-case toggle sit INSIDE the field's trailing edge (the
              VS Code find-widget shape), not as outlined chips floating outside. */}
          <span className="ed-find-count" aria-live="polite">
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

      <div className="ed-find-row">
        <div className="ed-find-field">
          <input
            type="text"
            className="ed-find-input"
            aria-label="Replace with"
            placeholder="Replace with"
            dir="auto"
            value={replacement}
            onChange={(e) => onReplacementChange(e.target.value)}
            onKeyDown={onReplaceKeyDown}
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
    </div>
  )
}
