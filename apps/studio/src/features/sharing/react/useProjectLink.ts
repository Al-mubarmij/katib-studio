/**
 * A shared project's link, `?project=<id>` (S-5, ADR 0236 §1 point 2): read once at start, the
 * way `?preview=shared` is (`useAccountState.ts`), and held in memory for the tab. Nothing of it
 * is written to the browser's storage.
 *
 * Someone signed in who has access is taken into the project (`onAccess`, S-6a, which opens it
 * through the server); someone signed in who opens it without a role, and without the link's
 * access, is told "You need access" and can ask for it, Google Docs' own answer. Someone signed
 * out who opens a link set to "Anyone with the link" is taken in without an account, at the
 * link's role (S-13; `a-link-visitor-without-an-account.md` step 2: "nothing asks them to sign
 * in"); at any other link they are asked to sign in first, as Docs asks; only when accounts are
 * shown at all.
 *
 * A comment email's link names a comment too (S-9): `&comment=<id>`, and `&reply=1` for its
 * Reply. The project then opens on that comment (`onAccess`'s second argument).
 *
 * An invitation's Open (S-18; `docs/studio/reference/patterns/journeys/invited-by-email.md`)
 * lands on the project's link naming the invited address, `&invited=<address>`, carrying its
 * link (PH-0), which the account state spends before it reads the session
 * (`useAccountState.ts`), so the project opens here with nothing asked. When the link could not
 * sign in (used already, out of date, or forwarded), someone signed out is sent a code at that
 * address and the sign-in opens at the code step for it (`sign-in-with-an-emailed-code.md` step
 * 7, Google's visitor path), never the address field, so only the invited inbox gets in.
 * Someone signed in as another person meets "You need access", as before.
 *
 * Once the link has taken the person into the project, it is spent (ACCT-4, ADR 0248 point 8):
 * when they sign out, no one is asked to sign in for it, and the next person to sign in here is
 * neither taken to it nor told "You need access" to it. A link that met "You need access" stays
 * held, so the right account can still sign in for it, as Docs keeps its page for another
 * account.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import type { AccountState } from '@/features/account/react/useAccountState'

export interface ProjectLinkState {
  /** The project the address named at start, or `null`. */
  heldProjectId: string | null
  /** The project to say "You need access" about, while that window is open. */
  noAccessProjectId: string | null
  closeNoAccess: () => void
}

export function readProjectLink(search: string): string | null {
  const value = new URLSearchParams(search).get('project')
  return value && value.trim() !== '' && value.length <= 200 ? value : null
}

/** The comment a comment email's link names, and whether it was its Reply (S-9). */
export interface CommentLink {
  commentId: string
  reply: boolean
}

export function readCommentLink(search: string): CommentLink | null {
  const params = new URLSearchParams(search)
  const value = params.get('comment')
  if (!value || value.trim() === '' || value.length > 200) return null
  return { commentId: value, reply: params.get('reply') === '1' }
}

/** The address an invitation went to (S-18): `&invited=`, on every invitation's landing since
 *  PH-0, and used when its Open could not sign in. A plain address or nothing. */
export function readInvitedAddress(search: string): string | null {
  const value = new URLSearchParams(search).get('invited')?.trim() ?? ''
  return value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? value : null
}

export function useProjectLink(
  account: Pick<AccountState, 'status' | 'openSignIn' | 'openSignInFor'>,
  search: string = typeof window !== 'undefined' ? window.location.search : '',
  onAccess?: (projectId: string, comment: CommentLink | null, withoutAccount: boolean) => void,
): ProjectLinkState {
  const heldProjectId = useRef(readProjectLink(search)).current
  const heldComment = useRef(readCommentLink(search)).current
  const invited = useRef(heldProjectId === null ? null : readInvitedAddress(search)).current
  const [noAccessProjectId, setNoAccessProjectId] = useState<string | null>(null)
  const askedToSignIn = useRef(false)
  const checkedFor = useRef<string | null>(null)
  const entered = useRef(false)
  // `openSignIn` is a fresh function on every render; the effect reads the latest through a ref
  // so that it runs only when the person changes, never again mid-question.
  const openSignIn = useRef(account.openSignIn)
  openSignIn.current = account.openSignIn
  const openSignInFor = useRef(account.openSignInFor)
  openSignInFor.current = account.openSignInFor
  const enter = useRef(onAccess)
  enter.current = onAccess
  const kind = account.status.kind
  const personId = account.status.kind === 'signed-in' ? account.status.person.id : null
  const mounted = useRef(true)
  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  useEffect(() => {
    if (heldProjectId === null || entered.current) return
    const signedOut = kind === 'signed-out'
    if (signedOut) {
      if (askedToSignIn.current) return
      askedToSignIn.current = true
      if (invited !== null) {
        // The code goes to the invited address first, so the window opens on a sentence that
        // is already true ("We’ve sent an email with your code to [address]").
        void (async () => {
          const { sendSignInCode } = await import('@/features/account/accountClient')
          const sent = await sendSignInCode(invited)
          if (!mounted.current) return
          openSignInFor.current({ kind: 'invited', email: invited, codeSent: sent.ok })
        })()
        return
      }
    } else {
      if (personId === null || checkedFor.current === personId) return
      checkedFor.current = personId
    }
    void (async () => {
      const { fetchLinkAccess } = await import('../sharingClient')
      const answer = await fetchLinkAccess(heldProjectId)
      if (!mounted.current) return
      if (answer.kind === 'access') {
        entered.current = true
        enter.current?.(heldProjectId, heldComment, signedOut)
      } else if (signedOut) openSignIn.current()
      else if (answer.kind === 'no-access') setNoAccessProjectId(heldProjectId)
    })()
  }, [heldProjectId, heldComment, invited, kind, personId])

  const closeNoAccess = useCallback(() => setNoAccessProjectId(null), [])
  return { heldProjectId, noAccessProjectId, closeNoAccess }
}
