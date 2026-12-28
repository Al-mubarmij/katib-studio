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
 *
 * WHY THE SIGN-IN OPENED, when that changes it (S-18; `journeys/invited-by-email.md`): an
 * invitation whose own Open could not sign in opens it at the code step for the invited address
 * (`useProjectLink.ts`), and Share pressed signed out opens it so that "Continue with Google"
 * carries the Share back in its return address, `?share=<document>`, read here once, as
 * `?notifications` is, and opened by `AppShell.tsx` once the person is signed in (tldraw keeps
 * the page it signs in from; `sign-in-with-google.md` step 3).
 *
 * WITH NO CONNECTION (S-12; `working-offline-on-a-shared-item.md`: a shared project opens and
 * edits from the device): when the server cannot be reached at all, the studio opens as the
 * person last signed in on this device (`device`, this device's record of them, kept beside
 * their copies of shared projects), so their copies open; `offline` says so, and the server is
 * asked again the moment the browser says the connection is back. Signing out forgets them.
 * A server that does not answer at all, as on a dead wifi, is the same after `NO_ANSWER_MS`: a
 * request like that ends by itself only after minutes, and the Notebook and the place the writer
 * left wait to know who is signed in. Its answer still counts when it comes.
 *
 * AN INVITATION'S OPEN (PH-0, ADR 0247 point 10; `journeys/the-phone-wall.md`, step 2): the Open
 * lands on the project's link carrying its link, `&token=`, and spends nothing on the way, so a
 * phone behind the wall (ADR 0150), which never mounts this hook, and a mail scanner leave it
 * whole. This hook hands the address to its first session read (`fetchSession`), which spends it
 * with a request of its own (`openInvitation`, `invitationOpen.ts`, loaded only when the address
 * carries `token=`) before it asks who is signed in, once the server says accounts are on, so
 * the first answer is the invited person's; a link used already signs nobody in, and
 * `useProjectLink.ts` then sends the code to the address the landing names, as S-18's used link
 * did.
 *
 * SIGNING OUT WITH OFFLINE CHANGES (S-12b; `working-offline-on-a-shared-item.md` rows 24 to 28,
 * Figma's "Sync your offline changes"): the menu's Sign out asks first while this device holds
 * work not yet on the server (`unsentWork`), and the shell shows the question
 * (`signOutAsked`); with none, it signs out at once, as before.
 *
 * WHO SIGNED OUT (ACCT-4; ADR 0248 point 8, `signing-out-where-the-account-keeps-a-copy.md`):
 * `leftBy` names the person who signed out by their own act, here or in another tab of this
 * browser, so the shell lets every copy of their projects go, as tldraw deletes the account's
 * data at sign-out. A session that ended any other way (it ran out, or ended on another device)
 * leaves `leftBy` empty, and a copy still holding work not yet on the server stays for the
 * person's next sign-in to send. The other tabs hear of a sign-out on a channel of their own
 * (`BroadcastChannel`), as tldraw's tabs drop theirs "once Clerk propagates sign-out".
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import type { DevicePerson, SharedCopies } from '@/shared/persistence/studioStorage'
import type { AccountPerson } from '../accountClient'

export type AccountStatus =
  | { kind: 'hidden' }
  | { kind: 'loading' }
  | { kind: 'signed-out' }
  | { kind: 'signed-in'; person: AccountPerson }

/** Why the sign-in window was opened, when the reason changes what it shows (S-18). */
export type SignInReason =
  /** An invitation's Open could not sign in (used, out of date, forwarded): a code went to the
   *  invited address, and the window opens at the code step for it. `codeSent` false: the code
   *  could not be sent, and the window opens at the address with the service's two lines. */
  | { kind: 'invited'; email: string; codeSent: boolean }
  /** Share was pressed signed out, in this document: Google's return opens it again, and Share. */
  | { kind: 'share'; documentId: string }

export interface AccountState {
  status: AccountStatus
  /** Who is signed in, or that nobody is, has been answered: what waits for it waits no more. */
  known: boolean
  /** Signed in as the person last seen on this device, with the server out of reach (S-12). */
  offline: boolean
  /** Whether "Continue with Google" belongs in the sign-in window (`GET /api/switch`). */
  google: boolean
  signInOpen: boolean
  accountOpen: boolean
  /** Where the Account window opens: at its Notifications section when a comment email's foot
   *  linked there (`?notifications`, S-9; `notification-settings.md` step 2, "which opens the
   *  same choice"), otherwise at its top. */
  accountSection: 'notifications' | null
  /** Why the sign-in window is open, when the reason changes it; `null` for a plain Sign in. */
  signInReason: SignInReason | null
  /** The document whose Share Google's return carries (`?share=`, read once), or `null`. */
  heldShare: string | null
  openSignIn: () => void
  /** Opens the sign-in window for a reason that changes it (S-18). */
  openSignInFor: (reason: SignInReason) => void
  closeSignIn: () => void
  openAccount: () => void
  closeAccount: () => void
  /** Re-reads the session — after a sign-in succeeds, after the name changes. */
  refresh: () => void
  /** Ends the session and returns the corner to "Sign in". */
  signOut: () => Promise<void>
  /** The account was deleted (ACCT-8): this browser leaves it as it leaves at Sign out, its
   *  other tabs too, with no call to the server, which has no session left to end. */
  deleted: () => Promise<void>
  /** The menu's Sign out (S-12b): asks first while this device holds work not yet on the
   *  server, otherwise signs out. */
  askSignOut: () => Promise<void>
  /** The question is showing ("Sync your offline changes"). */
  signOutAsked: boolean
  /** Closes the question, still signed in. */
  closeSignOutAsk: () => void
  /** The person who signed out by their own act, in this tab or another of this browser, until
   *  someone signs in again; `null` otherwise (ACCT-4). */
  leftBy: string | null
}

/** The channel the tabs of this browser tell each other a sign-out on (ACCT-4): each message is
 *  the id of the person who signed out. */
const SIGN_OUT_CHANNEL = 'katib-signed-out'

/** How long the studio waits for the server to say who is signed in, before it opens as it does
 *  with no connection. */
export const NO_ANSWER_MS = 3000

/** Tells this browser's other tabs that `userId` signed out. */
function tellOtherTabs(userId: string): void {
  try {
    const channel = new BroadcastChannel(SIGN_OUT_CHANNEL)
    channel.postMessage(userId)
    channel.close()
  } catch {
    // A browser with no channel: the other tabs learn at their next read of the session.
  }
}

export interface UseAccountStateOptions {
  /** `window.location.search` by default; a parameter so a test can hand in `?preview=shared`
   *  without touching the real address. */
  search?: string
  /** This device's record of who is signed in (S-12), for a studio opened with no connection. */
  device?: Pick<SharedCopies, 'rememberPerson' | 'lastPerson' | 'forgetPerson'> | null
  /** Whether this device holds work of this person's not yet on the server (S-12b). */
  unsentWork?: ((userId: string) => Promise<boolean>) | null
}

function previewRequested(search: string): boolean {
  return new URLSearchParams(search).get('preview') === 'shared'
}

/** A comment email's foot links to the choice of comment emails: `?notifications` (S-9), the
 *  Account window's Notifications section since ADR 0237 C-2. */
function notificationsRequested(search: string): boolean {
  return new URLSearchParams(search).has('notifications')
}

/** The document a Share pressed before Google's sign-in was pressed in (S-18): `?share=`. */
export function readShareReturn(search: string): string | null {
  const value = new URLSearchParams(search).get('share')
  return value && value.trim() !== '' && value.length <= 200 ? value : null
}

/** The address Google returns to after a sign-in Share asked for: this page, carrying the
 *  document it was pressed in (S-18). */
export function shareReturnAddress(href: string, documentId: string): string {
  const url = new URL(href)
  url.searchParams.set('share', documentId)
  return url.toString()
}

export function useAccountState({
  search = typeof window !== 'undefined' ? window.location.search : '',
  device = null,
  unsentWork = null,
}: UseAccountStateOptions = {}): AccountState {
  const preview = useRef(previewRequested(search)).current
  const notificationsLink = useRef(notificationsRequested(search)).current
  const heldShare = useRef(readShareReturn(search)).current
  // PH-0: the address the tab opened on, handed to the first session read, which spends the
  // invitation's link it carries, if any (`fetchSession`).
  const landing = useRef(search)
  const deviceRef = useRef(device)
  deviceRef.current = device
  const unsentRef = useRef(unsentWork)
  unsentRef.current = unsentWork

  const [status, setStatus] = useState<AccountStatus>(preview ? { kind: 'loading' } : { kind: 'hidden' })
  const [offline, setOffline] = useState(false)
  const [known, setKnown] = useState(false)
  const [google, setGoogle] = useState(false)
  const [signInOpen, setSignInOpen] = useState(false)
  const [signInReason, setSignInReason] = useState<SignInReason | null>(null)
  const [accountOpen, setAccountOpen] = useState(false)
  const [accountSection, setAccountSection] = useState<'notifications' | null>(null)
  const [signOutAsked, setSignOutAsked] = useState(false)
  const [leftBy, setLeftBy] = useState<string | null>(null)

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

  /** Opens as the person last signed in here, if any: no answer came (see the file head). */
  const asLastHere = useCallback(async (isOver: () => boolean): Promise<boolean> => {
    const person: DevicePerson | null = (await deviceRef.current?.lastPerson().catch(() => null)) ?? null
    if (isOver() || !person) return false
    setStatus({ kind: 'signed-in', person })
    setOffline(true)
    return true
  }, [])

  const loadSession = useCallback(async () => {
    const { fetchSession } = await import('../accountClient')
    const person = await fetchSession(landing.current)
    landing.current = ''
    if (person === undefined && (await asLastHere(() => false))) return
    setStatus(person ? { kind: 'signed-in', person } : { kind: 'signed-out' })
    setOffline(false)
    if (person) setLeftBy(null)
    if (person) void deviceRef.current?.rememberPerson(person).catch(() => {})
  }, [asLastHere])

  /** Asks the server whether accounts are on, and who is signed in. */
  const start = useCallback(async (isCancelled: () => boolean) => {
    const { fetchSwitch } = await import('../accountClient')
    const switchState = await fetchSwitch()
    if (isCancelled()) return
    setGoogle(switchState.google)
    if (switchState.signIn === 'unreachable' && ((await asLastHere(isCancelled)) || isCancelled())) return
    if (!preview && switchState.signIn !== 'open') {
      setStatus({ kind: 'hidden' })
      return
    }
    // Whoever is signed in here stays so until the server says otherwise.
    setStatus((now) => (now.kind === 'signed-in' ? now : { kind: 'loading' }))
    await loadSession()
  }, [preview, asLastHere, loadSession])

  const startedRef = useRef(false)
  useEffect(() => {
    if (startedRef.current) return
    startedRef.current = true
    let cancelled = false
    let answered = false
    const late = setTimeout(() => void asLastHere(() => cancelled || answered).then(() => setKnown(true)), NO_ANSWER_MS)
    void start(() => cancelled).finally(() => {
      answered = true
      clearTimeout(late)
      setKnown(true)
    })
    return () => {
      cancelled = true
      clearTimeout(late)
    }
  }, [start, asLastHere])

  // The connection is back: the server is asked again, and the person is who it says.
  useEffect(() => {
    if (!offline) return
    let cancelled = false
    const again = () => void start(() => cancelled)
    window.addEventListener('online', again)
    return () => {
      cancelled = true
      window.removeEventListener('online', again)
    }
  }, [offline, start])

  /** The person signed out by their own act, here or in another tab of this browser. */
  const signedOut = (leaving: string | null) => {
    setStatus({ kind: 'signed-out' })
    setLeftBy(leaving)
    setOffline(false)
    setSignOutAsked(false)
  }

  const signOut = useCallback(async () => {
    const { signOut: doSignOut } = await import('../accountClient')
    const leaving = status.kind === 'signed-in' ? status.person.id : null
    await doSignOut()
    if (leaving !== null) await deviceRef.current?.forgetPerson(leaving).catch(() => {})
    signedOut(leaving)
    if (leaving !== null) tellOtherTabs(leaving)
  }, [status])

  const deleted = useCallback(async () => {
    const leaving = status.kind === 'signed-in' ? status.person.id : null
    if (leaving !== null) await deviceRef.current?.forgetPerson(leaving).catch(() => {})
    signedOut(leaving)
    if (leaving !== null) tellOtherTabs(leaving)
  }, [status])

  // Another tab of this browser signed this person out: this tab is signed out too, and lets
  // their projects go as the tab that signed out does.
  const signedInId = status.kind === 'signed-in' ? status.person.id : null
  useEffect(() => {
    if (signedInId === null) return
    let channel: BroadcastChannel
    try {
      channel = new BroadcastChannel(SIGN_OUT_CHANNEL)
    } catch {
      return
    }
    channel.onmessage = (event: MessageEvent<unknown>) => {
      if (event.data === signedInId) signedOut(signedInId)
    }
    return () => channel.close()
  }, [signedInId])

  const askSignOut = useCallback(async () => {
    const me = status.kind === 'signed-in' ? status.person.id : null
    const unsent = me !== null && (await unsentRef.current?.(me).catch(() => false)) === true
    if (unsent) setSignOutAsked(true)
    else await signOut()
  }, [status, signOut])

  return {
    status,
    offline,
    known,
    google,
    signInOpen,
    accountOpen,
    signInReason,
    heldShare,
    openSignIn: () => {
      setSignInReason(null)
      setSignInOpen(true)
    },
    openSignInFor: (reason) => {
      setSignInReason(reason)
      setSignInOpen(true)
    },
    closeSignIn: () => {
      setSignInOpen(false)
      setSignInReason(null)
    },
    accountSection,
    openAccount: () => {
      setAccountSection(null)
      setAccountOpen(true)
    },
    closeAccount: () => setAccountOpen(false),
    refresh: () => void loadSession(),
    signOut,
    deleted,
    askSignOut,
    signOutAsked,
    closeSignOutAsk: () => setSignOutAsked(false),
    leftBy,
  }
}
