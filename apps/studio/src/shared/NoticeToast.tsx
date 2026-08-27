import { useEffect, type ReactNode } from 'react'
import { cn } from '@katib/ui'
import { withPathSeparators } from './PathSeparator'
import { Tooltip } from './Tooltip'
import './noticeToast.css'

/**
 * THE STUDIO'S ONE TOAST (C-027, F2 wave 2).
 *
 * `notice` lives in `StudioProvider` — shared session state — but until now it was
 * rendered TWICE: near-duplicate JSX and near-duplicate auto-dismiss logic in
 * `EditorPage.tsx` and `LibraryPage.tsx`. Two copies of the same timer is exactly why a
 * toast used to survive navigating from one screen to the other: each page ran its own
 * clock against the same shared notice. This is the one JSX tree and the one timer, so
 * both pages render the SAME toast rather than two of it.
 *
 * The shape it accepts is structural (not the provider's `Notice` type) on purpose:
 * `shared/` sits below `features/` in this repo's layering (ADR 0002) and may not import
 * from it, so this file states the three fields it actually reads. Anything shaped like
 * `{ kind, text, action?, sticky? }` — which is exactly what `Notice` is — satisfies it.
 */

export interface ToastNotice {
  kind: 'info' | 'error'
  text: string
  action?: { label: string; run: () => void }
  /** Kept on screen until dismissed, even for an `info` (e.g. a delete's Undo). */
  sticky?: boolean
}

/** How long a passing (non-sticky) notice stays before it clears on its own. */
const NOTICE_WINDOW_MS = 10_000

export interface NoticeToastProps {
  notice: ToastNotice | null
  onDismiss: () => void
  /**
   * Extra toast rows stacked below the notice, in the SAME fixed stack — the editor's
   * per-removal Undo rows are the one caller that needs this; the library has none.
   */
  children?: ReactNode
}

export function NoticeToast({ notice, onDismiss, children }: NoticeToastProps) {
  const isSticky = notice ? notice.kind === 'error' || notice.sticky === true : false
  useEffect(() => {
    if (!notice || isSticky) return
    const t = window.setTimeout(() => onDismiss(), NOTICE_WINDOW_MS)
    return () => window.clearTimeout(t)
  }, [notice, isSticky, onDismiss])

  if (!notice && !children) return null

  return (
    <div className="toast-stack" role="status" aria-live="polite">
      {notice && (
        <div className={cn('toast', notice.kind === 'error' && 'is-error')}>
          {/* Notices are studio-authored chrome, and several name a menu path
              ("Added under Deliverables > …", "Use File > …") — wrapped at render
              so the live region announces "and then" instead of running the words
              together (ADR 0147). Visible text is exactly `notice.text`. */}
          <span className="toast__text">{withPathSeparators(notice.text)}</span>
          {/* The way back out, when the message carries one (Undo, Retry). The notice's
              owner decides what it does — and when it goes away. */}
          {notice.action && (
            <button type="button" className="toast__undo" onClick={notice.action.run}>
              {notice.action.label}
            </button>
          )}
          <Tooltip label="Dismiss">
            <button type="button" className="toast__dismiss" aria-label="Dismiss" onClick={onDismiss}>
              ✕
            </button>
          </Tooltip>
        </div>
      )}
      {children}
    </div>
  )
}
