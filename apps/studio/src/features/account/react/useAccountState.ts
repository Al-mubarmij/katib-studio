/**
 * One account state for the whole studio (S-4, ADR 0236 §1 point 1, §5) — read by the two
 * corners (`MenuBar`'s trailing end, the library's `library__controls`) through
 * `AccountContext.tsx`. Mounted once, at the app root (`App.tsx`), so it asks the server
 * exactly once per tab, the same "held in memory for the tab" rule the brief states for
 * the switch.
 *
 * NOTHING SHOWS UNLESS THE SERVER SAYS SO, OR THE ADDRESS CARRIES `?preview=shared`. That
 * flag is read once, here, at the hook's first mount — never re-read, so it is exactly as
 * "held for the tab" as the switch answer is. With neither, `status` stays `'hidden'` and
 * this hook makes no second call: `GET /api/auth/get-session` is only worth asking once
 * something has already said accounts are on.
 *
 * THE ONLY THING THIS FILE TOUCHES EAGERLY IS `fetch`, through a dynamic
 * `import('../accountClient')` — never a static import of it — the on-demand idiom of ADR
 * 0188 (the co-writing link's host hook used it for its engine): this hook is mounted for every writer, so
 * the heavier client module (every endpoint the two windows call) must not ride along in
 * the entry chunk for a writer who never sees the corner at all.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import type { AccountPerson } from '../accountClient'

export type AccountStatus =
  | { kind: 'hidden' }
  | { kind: 'loading' }
  | { kind: 'signed-out' }
  | { kind: 'signed-in'; person: AccountPerson }

export interface AccountState {
  status: AccountStatus
  /** Whether "Continue with Google" belongs in the sign-in window (`GET /api/switch`). */
  google: boolean
  signInOpen: boolean
  accountOpen: boolean
  /** Where the Account window opens: at its Notifications section when a comment email's foot
   *  linked there (`?notifications`, S-9; `notification-settings.md` step 2, "which opens the
   *  same choice"), otherwise at its top. */
  accountSection: 'notifications' | null
  openSignIn: () => void
  closeSignIn: () => void
  openAccount: () => void
  closeAccount: () => void
  /** Re-reads the session — after a sign-in succeeds, after the name changes. */
  refresh: () => void
  /** Ends the session and returns the corner to "Sign in". */
  signOut: () => Promise<void>
}

export interface UseAccountStateOptions {
  /** `window.location.search` by default; a parameter so a test can hand in `?preview=shared`
   *  without touching the real address. */
  search?: string
}

function previewRequested(search: string): boolean {
  return new URLSearchParams(search).get('preview') === 'shared'
}

/** A comment email's foot links to the choice of comment emails: `?notifications` (S-9), the
 *  Account window's Notifications section since ADR 0237 C-2. */
function notificationsRequested(search: string): boolean {
  return new URLSearchParams(search).has('notifications')
}

export function useAccountState({
  search = typeof window !== 'undefined' ? window.location.search : '',
}: UseAccountStateOptions = {}): AccountState {
  const preview = useRef(previewRequested(search)).current
  const notificationsLink = useRef(notificationsRequested(search)).current

  const [status, setStatus] = useState<AccountStatus>(preview ? { kind: 'loading' } : { kind: 'hidden' })
  const [google, setGoogle] = useState(false)
  const [signInOpen, setSignInOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const [accountSection, setAccountSection] = useState<'notifications' | null>(null)

  // The address named the choice of comment emails (a comment email's foot): the Account
  // window opens at it once the person is signed in, and asks them to sign in first, as a
  // project's link does.
  const linkAnswered = useRef(false)
  const linkAskedSignIn = useRef(false)
  useEffect(() => {
    if (!notificationsLink || linkAnswered.current) return
    if (status.kind === 'signed-in') {
      linkAnswered.current = true
      setAccountSection('notifications')
      setAccountOpen(true)
    } else if (status.kind === 'signed-out' && !linkAskedSignIn.current) {
      linkAskedSignIn.current = true
      setSignInOpen(true)
    }
  }, [notificationsLink, status.kind])

  const loadSession = useCallback(async () => {
    const { fetchSession } = await import('../accountClient')
    const person = await fetchSession()
    setStatus(person ? { kind: 'signed-in', person } : { kind: 'signed-out' })
  }, [])

  const startedRef = useRef(false)
  useEffect(() => {
    if (startedRef.current) return
    startedRef.current = true
    let cancelled = false
    async function start() {
      const { fetchSwitch } = await import('../accountClient')
      const switchState = await fetchSwitch()
      if (cancelled) return
      setGoogle(switchState.google)
      if (!preview && switchState.signIn !== 'open') {
        setStatus({ kind: 'hidden' })
        return
      }
      setStatus({ kind: 'loading' })
      await loadSession()
    }
    void start()
    return () => {
      cancelled = true
    }
  }, [preview, loadSession])

  const signOut = useCallback(async () => {
    const { signOut: doSignOut } = await import('../accountClient')
    await doSignOut()
    setStatus({ kind: 'signed-out' })
  }, [])

  return {
    status,
    google,
    signInOpen,
    accountOpen,
    openSignIn: () => setSignInOpen(true),
    closeSignIn: () => setSignInOpen(false),
    accountSection,
    openAccount: () => {
      setAccountSection(null)
      setAccountOpen(true)
    },
    closeAccount: () => setAccountOpen(false),
    refresh: () => void loadSession(),
    signOut,
  }
}
