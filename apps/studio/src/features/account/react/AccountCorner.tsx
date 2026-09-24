/**
 * THE ACCOUNT CORNER (S-4) — "Sign in" at the top right when signed out, the person's
 * initial in a circle when signed in; clicking the initial opens the account menu (the
 * name and email at the head, then "Account…", "Notifications…" (S-9, which comment emails
 * come), then "Sign out"). Mounted twice, once as
 * `MenuBar`'s trailing corner and once in the library's `library__controls` — both read
 * the SAME `useAccountContext()`, so a sign-in on one screen shows on the other the
 * moment the writer navigates there.
 *
 * Renders nothing at all while `status.kind` is `'hidden'` or `'loading'` — the switch
 * closed, no `?preview=shared`, or the one answer still in flight — exactly the studio's
 * existing rule for a command whose precondition is not yet known (never a flash of the
 * wrong state).
 *
 * TWO SIZES, one component (`size`, undefined vs `'library'`) — the codebase's own idiom
 * for a shared surface that varies by host (`ProjectRow.tsx`'s `cn('project-card',
 * rename.isEditing && …)`). The account is the last item at the far edge of an app's top
 * bar, apart from the page's own actions, drawn at THE BAR'S OWN SIZE: GitHub's and
 * Vercel's top bars (the create button, then the avatar at the far right, the same
 * height), Google Docs' home (the avatar at the far right of its bar). The menu bar's own
 * corner (no `size`) keeps its small `.ed-control` shape — right there, Google Docs' own
 * document bar holds Share and the avatar at the bar's smaller size, which the editor's
 * menu bar already matches. The library's corner (`size="library"`) instead takes the
 * header row's own `.library__import` look for "Sign in", and a `--w-space-12` (48px)
 * avatar — closer to the row's own 44px control height than the menu bar's 32px
 * (`--w-space-8`) ever was (|48-44| = 4px vs |32-44| = 12px) — so it reads as the account
 * at the header's OWN size, not a small control borrowed from the editor's menu bar.
 *
 * Precedent: Google Docs' own account control at the top right and its sign-in; Notion's
 * and Figma's own account settings for the name, data export and deletion — the owner's
 * ruling of 2026-09-23 (ADR 0236 §1 point 1, §5; checkpoint screens 1–2,
 * `reference/shared-projects-grounding-2026-09-23.md` part B). The menu itself reuses the
 * studio's own floating-menu machinery (`shared/floatingMenu.ts`), the exact shape the
 * Keywords picker already carries (`pages/editor/ManuscriptMasthead.tsx`'s `LanesMenuDrop`).
 */
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { cn } from '@katib/ui'
import { Tooltip } from '@/shared/Tooltip'
import { floatingMenuStyle, isWithinFloatingMenu, useFloatingMenuStyle } from '@/shared/floatingMenu'
import { useAccountContext } from './AccountContext'
import { initialOf } from '../initialOf'

const FLOAT_CLASS = 'acct-menu--float'

function AccountMenuDrop({
  anchorEl,
  children,
}: {
  anchorEl: HTMLButtonElement | null
  children: ReactNode
}) {
  const dropRef = useRef<HTMLDivElement>(null)
  const placed = useFloatingMenuStyle(anchorEl, dropRef)
  return createPortal(
    <div ref={dropRef} className={`acct-menu ${FLOAT_CLASS}`} role="menu" aria-label="Account" style={floatingMenuStyle(placed)}>
      {children}
    </div>,
    document.body,
  )
}


export interface AccountCornerProps {
  /** `'library'` for the library's own header-row size (`.library__import`'s look, a
   *  `--w-space-12` avatar); undefined for the editor menu bar's small `.ed-control`
   *  shape, unchanged. See this file's own header for why. */
  size?: 'library'
}

export function AccountCorner({ size }: AccountCornerProps = {}) {
  const account = useAccountContext()
  const [open, setOpen] = useState(false)
  const wrapRef = useRef<HTMLDivElement>(null)
  const avatarRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (!isWithinFloatingMenu(wrapRef.current, e.target as Node, FLOAT_CLASS)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  if (account.status.kind === 'hidden' || account.status.kind === 'loading') return null

  if (account.status.kind === 'signed-out') {
    return (
      <button
        type="button"
        className={cn('acct-signin', size === 'library' ? 'library__import' : 'ed-control')}
        onClick={account.openSignIn}
      >
        Sign in
      </button>
    )
  }

  const { person } = account.status

  return (
    <div className="acct-corner" ref={wrapRef}>
      <Tooltip label={person.name}>
        <button
          ref={avatarRef}
          type="button"
          className={cn('acct-avatar', size === 'library' && 'acct-avatar--library')}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-label="Account"
          onClick={() => setOpen((on) => !on)}
        >
          {initialOf(person.name)}
        </button>
      </Tooltip>
      {open && (
        <AccountMenuDrop anchorEl={avatarRef.current}>
          <div className="acct-menu-head">
            <p className="w-note acct-menu-name" dir="auto">
              {person.name}
            </p>
            <p className="w-meta acct-menu-email">{person.email}</p>
          </div>
          <button
            type="button"
            role="menuitem"
            className="ed-menuitem acct-menu-item"
            onClick={() => {
              setOpen(false)
              account.openAccount()
            }}
          >
            Account…
          </button>
          <button
            type="button"
            role="menuitem"
            className="ed-menuitem acct-menu-item"
            onClick={() => {
              setOpen(false)
              account.openNotifications()
            }}
          >
            Notifications…
          </button>
          <button
            type="button"
            role="menuitem"
            className="ed-menuitem acct-menu-item"
            onClick={() => {
              setOpen(false)
              void account.signOut()
            }}
          >
            Sign out
          </button>
        </AccountMenuDrop>
      )}
    </div>
  )
}
