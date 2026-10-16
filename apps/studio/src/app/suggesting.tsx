/**
 * A SHARED PROJECT'S MODES AND ITS SUGGESTIONS' CONTROLS (S-17; ADR 0236 §6), in the corner of
 * the top bar, where Google Docs puts its mode button. Loaded only in a shared project
 * (`AppShell`, `.size-limit.json`).
 *
 * Precedent: `reference/patterns/suggesting-edits.md`.
 *  - The mode button (row 1): the mode's icon and name, opening the menu of rows 2 to 7, each
 *    mode with its line under it. A mode this person's role cannot use stays in the menu, greyed,
 *    with the reason (Steps 2 and 3).
 *  - View ▸ Mode (row 8) with Docs' three shortcuts (rows 9 to 11), and in Edit the rows Docs keeps
 *    in Tools and in Accessibility ▸ Comments (rows 27 to 31). The studio has neither menu.
 *  - The review box (rows 32 to 41), at the top right of the page: its heading, the arrows, Accept
 *    all, Reject all, Preview suggestions and the close button, with a notice once all are settled
 *    (Steps 8).
 *  - A viewer sees "View only" and "Request edit access", and a commenter "Request edit access"
 *    beside the mode button: S-16's button and window (`pages/editor/RolePill.tsx`).
 */
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import { cn } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { infoNotice } from '@/features/session/notice'
import { EyeIcon, SuggestIcon } from '@/features/sharing/icons'
import { roleLimit } from '@/features/sharing/roleLimits'
import { suggestionBoard, tellSuggestions, useSuggestionBoard, type SuggestionBoard } from '@/features/sharing/suggestionBoard'
import { ContextMenu } from '@/pages/editor/ContextMenu'
import { RequestEditAccess, RolePill } from '@/pages/editor/RolePill'
import type { MenuBarItem } from '@/pages/editor/MenuBar'
import type { ProjectRole } from '@katib/core/sharedProject/roles'
import type { SuggestingMode, SuggestionPreview } from '@/shared/persistence/studioStorage'
import { ChevronDownIcon, ChevronUpIcon, CloseIcon, PencilIcon } from '@/shared/icons'
import { Tooltip } from '@/shared/Tooltip'
import type { Command } from './commands'
import './suggesting.css'

const MODES: readonly { mode: SuggestingMode; label: string; detail: string; shortcut: string; icon: () => ReactNode }[] = [
  { mode: 'editing', label: 'Editing', detail: 'Edit document directly', shortcut: 'Mod+Alt+Shift+Z', icon: () => <PencilIcon size={16} /> },
  { mode: 'suggesting', label: 'Suggesting', detail: 'Edits become suggestions', shortcut: 'Mod+Alt+Shift+X', icon: () => <SuggestIcon size={16} /> },
  { mode: 'viewing', label: 'Viewing', detail: 'Read or print final document', shortcut: 'Mod+Alt+Shift+C', icon: () => <EyeIcon size={16} /> },
]

const NONE = 'There are no suggested edits.'
const NOT_AT_CARET = 'Put the cursor in a suggestion first.'
const SIGN_IN_TO_SUGGEST = 'Sign in to suggest.'

/** Why this mode is greyed for this role, or null. With no account, a suggestion needs one
 *  (S-13), as a comment does. */
function modeLimit(board: SuggestionBoard, mode: SuggestingMode, role: ProjectRole | null, withoutAccount: boolean): string | null {
  if (board.suggesting.modes.includes(mode)) return null
  return (mode === 'suggesting' && withoutAccount && roleLimit(role, 'comment') === null ? SIGN_IN_TO_SUGGEST : null) ?? roleLimit(role, 'edit') ?? roleLimit(role, 'comment')
}

/** Why Accept all or Reject all is greyed, or null: none to settle, or none this person may. */
function allLimit(board: SuggestionBoard, accept: boolean): string | null {
  const limits = board.cards.map((card) => board.suggesting.settleLimit(card.id, accept))
  return limits.length === 0 ? NONE : limits.includes(null) ? null : limits[0]!
}

/** Why Accept suggestion or Reject suggestion is greyed at the caret, or null. */
function caretLimit(board: SuggestionBoard, accept: boolean): string | null {
  const id = board.suggesting.atCaret()
  if (id === null) return board.cards.length === 0 ? NONE : NOT_AT_CARET
  return board.suggesting.settleLimit(id, accept)
}

/** The menus' rows (rows 8 to 11, 27 to 31), made once: each reads the page as it is when drawn or run. */
function suggestionCommands(openReview: () => void): Command[] {
  const live = suggestionBoard
  type Seen = { projectRole?: ProjectRole | null; projectWithoutAccount?: boolean }
  const greyed = (why: (board: SuggestionBoard, role: ProjectRole | null, withoutAccount: boolean) => string | null) => ({
    enabled: (c: Seen) => {
      const board = live()
      return board !== null && why(board, c.projectRole ?? null, c.projectWithoutAccount === true) === null
    },
    whyDisabled: (c: Seen) => {
      const board = live()
      return board === null ? 'Open a document first.' : (why(board, c.projectRole ?? null, c.projectWithoutAccount === true) ?? '')
    },
  })
  const modes: Command[] = MODES.map(({ mode, label, shortcut }) => ({
    id: `view.mode.${mode}`,
    label,
    menu: ['View', 'Mode'],
    group: 'mode',
    shortcut,
    checked: () => live()?.suggesting.mode === mode,
    ...greyed((board, role, withoutAccount) => modeLimit(board, mode, role, withoutAccount)),
    run: () => live()?.suggesting.setMode(mode),
  }))
  const edit: Command[] = [
    {
      id: 'edit.suggestions.review',
      label: 'Review suggested edits',
      menu: ['Edit'],
      group: 'suggestions',
      ...greyed(() => null),
      run: openReview,
    },
    {
      id: 'edit.suggestions.next',
      label: 'Move to next suggestion',
      menu: ['Edit'],
      group: 'suggestions',
      ...greyed((board) => (board.cards.length === 0 ? NONE : null)),
      run: () => live()?.suggesting.step(1),
    },
    {
      id: 'edit.suggestions.previous',
      label: 'Move to previous suggestion',
      menu: ['Edit'],
      group: 'suggestions',
      ...greyed((board) => (board.cards.length === 0 ? NONE : null)),
      run: () => live()?.suggesting.step(-1),
    },
    {
      id: 'edit.suggestions.accept',
      label: 'Accept suggestion',
      menu: ['Edit'],
      group: 'suggestions',
      ...greyed((board) => caretLimit(board, true)),
      run: () => {
        const id = live()?.suggesting.atCaret()
        if (id) live()?.suggesting.settle([id], true)
      },
    },
    {
      id: 'edit.suggestions.reject',
      label: 'Reject suggestion',
      menu: ['Edit'],
      group: 'suggestions',
      ...greyed((board) => caretLimit(board, false)),
      run: () => {
        const id = live()?.suggesting.atCaret()
        if (id) live()?.suggesting.settle([id], false)
      },
    },
  ]
  return [...modes, ...edit]
}

/** The mode button and its menu (rows 1 to 7). */
function ModeButton({ board, role, withoutAccount, buttonRef }: { board: SuggestionBoard; role: ProjectRole | null; withoutAccount: boolean; buttonRef: RefObject<HTMLButtonElement | null> }) {
  const [menuAt, setMenuAt] = useState<{ x: number; y: number } | null>(null)
  const suppressReopen = useRef(false)
  const current = MODES.find((one) => one.mode === board.suggesting.mode) ?? MODES[2]!
  const items: MenuBarItem[] = MODES.map(({ mode, label, detail, icon }) => {
    const limit = modeLimit(board, mode, role, withoutAccount)
    return {
      kind: 'action',
      id: `mode-${mode}`,
      label,
      detail,
      icon: icon(),
      checked: board.suggesting.mode === mode,
      ...(limit !== null ? { disabled: true, disabledReason: limit } : {}),
      run: () => board.suggesting.setMode(mode),
    }
  })
  return (
    <>
      <button
        type="button"
        ref={buttonRef}
        className="ed-control mode-button"
        aria-haspopup="menu"
        aria-expanded={menuAt !== null}
        onMouseDown={() => {
          if (menuAt !== null) suppressReopen.current = true
        }}
        onClick={() => {
          if (suppressReopen.current) {
            suppressReopen.current = false
            return
          }
          const rect = buttonRef.current?.getBoundingClientRect()
          if (!rect) return
          const rtl = getComputedStyle(document.documentElement).direction === 'rtl'
          setMenuAt({ x: rtl ? rect.left : rect.right, y: rect.bottom + 4 })
        }}
      >
        {current.icon()}
        <span>{current.label}</span>
        <ChevronDownIcon size={14} />
      </button>
      {menuAt && <ContextMenu label="Mode" items={items} x={menuAt.x} y={menuAt.y} onClose={() => setMenuAt(null)} />}
    </>
  )
}

/** An icon button of the review box, live or greyed with the reason on hover. */
function BoxButton({ label, limit, run, children }: { label: string; limit: string | null; run: () => void; children: ReactNode }) {
  return (
    <Tooltip label={limit ?? label}>
      <button type="button" className="ed-comment-more" aria-label={label} aria-disabled={limit !== null || undefined} onClick={limit === null ? run : () => {}}>
        {children}
      </button>
    </Tooltip>
  )
}

/** The review box (rows 32 to 41). */
function ReviewBox({ board, top, onClose }: { board: SuggestionBoard; top: number; onClose: () => void }) {
  const { showNotice } = useStudio()
  const boxRef = useRef<HTMLElement | null>(null)
  // Escape closes the box from inside it, as it closes the find bar.
  useEffect(() => {
    const box = boxRef.current
    if (!box) return
    box.focus()
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      event.stopPropagation()
      onClose()
    }
    box.addEventListener('keydown', onKey)
    return () => box.removeEventListener('keydown', onKey)
  }, [onClose])
  const { suggesting } = board
  const moveLimit = board.cards.length === 0 ? NONE : null
  const all = (accept: boolean) => {
    suggesting.settle(null, accept)
    showNotice(infoNotice(accept ? 'Suggestions accepted.' : 'Suggestions rejected.'))
  }
  const acceptLimit = allLimit(board, true)
  const rejectLimit = allLimit(board, false)
  return createPortal(
    <section
      ref={boxRef}
      className="review-box"
      style={{ insetBlockStart: top }}
      tabIndex={-1}
      aria-labelledby="review-box-heading"
    >
      <div className="review-box__head">
        <h2 id="review-box-heading" className="w-label review-box__heading">
          Suggested edits
        </h2>
        <BoxButton label="Move to previous suggestion" limit={moveLimit} run={() => suggesting.step(-1)}>
          <ChevronUpIcon size={16} />
        </BoxButton>
        <BoxButton label="Move to next suggestion" limit={moveLimit} run={() => suggesting.step(1)}>
          <ChevronDownIcon size={16} />
        </BoxButton>
        <BoxButton label="Close" limit={null} run={onClose}>
          <CloseIcon size={16} />
        </BoxButton>
      </div>
      <select
        className="ed-control review-box__preview"
        aria-label="Preview suggestions"
        value={suggesting.preview}
        onChange={(event) => suggesting.setPreview(event.target.value as SuggestionPreview)}
      >
        <option value="show">Show suggested edits</option>
        <option value="accept">Preview "Accept all"</option>
        <option value="reject">Preview "Reject all"</option>
      </select>
      <div className="review-box__acts">
        <SettleAll label="Accept all" limit={acceptLimit} primary run={() => all(true)} />
        <SettleAll label="Reject all" limit={rejectLimit} run={() => all(false)} />
      </div>
    </section>,
    document.body,
  )
}

function SettleAll({ label, limit, primary = false, run }: { label: string; limit: string | null; primary?: boolean; run: () => void }) {
  const button = (
    <button type="button" className={cn('ed-control', primary && 'ed-control--primary')} aria-disabled={limit !== null || undefined} onClick={limit === null ? run : () => {}}>
      {label}
    </button>
  )
  return limit === null ? button : <Tooltip label={limit}>{button}</Tooltip>
}

export default function Suggesting() {
  const { liveRole, liveWithoutAccount } = useStudio()
  const board = useSuggestionBoard()
  const [reviewing, setReviewing] = useState(false)
  const [top, setTop] = useState(0)
  const buttonRef = useRef<HTMLButtonElement | null>(null)
  const commands = useMemo(() => suggestionCommands(() => setReviewing(true)), [])
  // The menus' rows join the page's board whenever a page is up, and leave with the corner. A
  // board that already holds rows keeps them, so two studios in one page (the tests') never
  // take turns replacing each other's.
  useEffect(() => {
    if (board && board.commands === undefined) tellSuggestions({ ...board, commands })
  }, [board, commands])
  useEffect(
    () => () => {
      const now = suggestionBoard()
      if (now?.commands === commands) tellSuggestions({ ...now, commands: undefined })
    },
    [commands],
  )
  useEffect(() => {
    if (!reviewing) return
    const rect = buttonRef.current?.getBoundingClientRect()
    setTop(rect ? rect.bottom + 8 : 64)
  }, [reviewing])
  // The preview belongs to the box: closing it shows the suggestions again.
  const closeReview = useCallback(() => {
    setReviewing(false)
    if (suggestionBoard()?.suggesting.preview !== 'show') suggestionBoard()?.suggesting.setPreview('show')
  }, [])
  const viewer = liveRole === 'viewer'
  return (
    <>
      {viewer && <RolePill />}
      {!viewer && board && <ModeButton board={board} role={liveRole} withoutAccount={liveWithoutAccount} buttonRef={buttonRef} />}
      {liveRole === 'commenter' && <RequestEditAccess />}
      {reviewing && board && <ReviewBox board={board} top={top} onClose={closeReview} />}
    </>
  )
}
