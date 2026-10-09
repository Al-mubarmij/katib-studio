/**
 * THE ACCOUNT MENU (S-4; rebuilt from its pattern record by ADR 0237 C-2) — the person's
 * initial in a circle at the far end of the bar, named "Open user menu"; pressing it opens the
 * menu: the name and the email address at its head ("Account" in place of a name the account
 * does not have), then "Manage account", then "Sign out" in a group of its own. The record's
 * "Add account" and "Sign out of all accounts" are cut: one account per browser (the C-2
 * brief). Which comment emails come is in the account's settings now (`AccountWindow.tsx`,
 * `notification-settings.md`'s placement), not in this menu. Mounted twice, once as
 * `MenuBar`'s trailing corner and once in the library's `library__controls` — both read
 * the SAME `useAccountContext()`, so a sign-in on one screen shows on the other the
 * moment the writer navigates there. Sign out asks first while this device holds work not yet
 * on the server (S-12b, `askSignOut`; the question is the shell's, `OfflineChangesWindow.tsx`).
 *
 * SIGNED OUT, the editor's corner shows nothing of its own: the Share button beside it holds
 * "Sign in to share" there (`ShareButton.tsx`; this record's step 1, tldraw). The library's
 * corner shows "Sign in", the words of `sign-in-when-an-app-works-signed-out.md` row 5 (a
 * button that opens the dialog), which no record places in a library's header; kept as it
 * landed and named in the C-2 report for the main session.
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
 * Precedent: the account menu of Google, Clerk and tldraw, copied from
 * `docs/studio/reference/patterns/account-menu.md`, with the library's "Sign in" from
 * `docs/studio/reference/patterns/sign-in-when-an-app-works-signed-out.md` (ADR 0237). The
 * menu itself reuses the studio's own floating-menu machinery (`shared/floatingMenu.ts`), the
 * exact shape the Keywords picker already carries (`pages/editor/ManuscriptMasthead.tsx`'s
 * `LanesMenuDrop`), and the button's name on hover is the studio's one tooltip, as every
 * icon-only control carries it.
 */
import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { cn, autoDir } from '@katib/ui'
import { Tooltip } from '@/shared/Tooltip'
import { BELOW_END, floatingMenuStyle, isWithinFloatingMenu, useFloating } from '@/shared/floatingMenu'
import { useAccountContext } from './AccountContext'
import { initialOf } from '../initialOf'
import { shownName } from '@/shared/shownName'

const FLOAT_CLASS = 'acct-menu--float'

function AccountMenuDrop({
  anchorEl,
  labelledBy,
  children,
}: {
  anchorEl: HTMLButtonElement | null
  /** The button that opened it, whose name the menu takes (the APG menu button pattern). */
  labelledBy: string
  children: ReactNode
}) {
  const dropRef = useRef<HTMLDivElement>(null)
  const placed = useFloating(anchorEl, dropRef, BELOW_END)
  return createPortal(
    <div ref={dropRef} className={`acct-menu ${FLOAT_CLASS}`} role="menu" aria-labelledby={labelledBy} style={floatingMenuStyle(placed)}>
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
  const avatarId = useId()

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
    // The editor's corner holds "Sign in to share" instead (`ShareButton.tsx`).
    if (size !== 'library') return null
    return (
      <button
        type="button"
        className="acct-signin library__import"
        onClick={account.openSignIn}
      >
        Sign in
      </button>
    )
  }

  const { person } = account.status

  return (
    <div className="acct-corner" ref={wrapRef}>
      <Tooltip label="Open user menu">
        <button
          ref={avatarRef}
          id={avatarId}
          type="button"
          className={cn('acct-avatar', size === 'library' && 'acct-avatar--library')}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-label="Open user menu"
          onClick={() => setOpen((on) => !on)}
        >
          {/* The address's first letter while the account has no name (S-18, `shownName.ts`). */}
          {initialOf(shownName(person))}
        </button>
      </Tooltip>
      {open && (
        <AccountMenuDrop anchorEl={avatarRef.current} labelledBy={avatarId}>
          <div className="acct-menu-head">
            <p className="w-note acct-menu-name" {...autoDir(person.name.trim() !== '' ? person.name : 'Account')}>
              {person.name.trim() !== '' ? person.name : 'Account'}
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
            Manage account
          </button>
          <button
            type="button"
            role="menuitem"
            className="ed-menuitem acct-menu-item acct-menu-item--own-group"
            onClick={() => {
              setOpen(false)
              void account.askSignOut()
            }}
          >
            Sign out
          </button>
        </AccountMenuDrop>
      )}
    </div>
  )
}
