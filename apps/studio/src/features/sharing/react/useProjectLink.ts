/**
 * A shared project's link, `?project=<id>` (S-5, ADR 0236 §1 point 2): read once at start, the
 * way `?preview=shared` is (`useAccountState.ts`), and held in memory for the tab. Nothing of it
 * is written to the browser's storage.
 *
 * Someone signed in who has access is taken into the project (`onAccess`, S-6a, which opens it
 * through the server); someone signed in who opens it without a role, and without the link's
 * access, is told "You need access" and can ask for it, Google Docs' own answer. Someone signed
 * out who opens the link is asked to sign in first, as Docs asks; only when accounts are shown
 * at all.
 *
 * A comment email's link names a comment too (S-9): `&comment=<id>`, and `&reply=1` for its
 * Reply. The project then opens on that comment (`onAccess`'s second argument).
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

export function useProjectLink(
  account: Pick<AccountState, 'status' | 'openSignIn'>,
  search: string = typeof window !== 'undefined' ? window.location.search : '',
  onAccess?: (projectId: string, comment: CommentLink | null) => void,
): ProjectLinkState {
  const heldProjectId = useRef(readProjectLink(search)).current
  const heldComment = useRef(readCommentLink(search)).current
  const [noAccessProjectId, setNoAccessProjectId] = useState<string | null>(null)
  const askedToSignIn = useRef(false)
  const checkedFor = useRef<string | null>(null)
  // `openSignIn` is a fresh function on every render; the effect reads the latest through a ref
  // so that it runs only when the person changes, never again mid-question.
  const openSignIn = useRef(account.openSignIn)
  openSignIn.current = account.openSignIn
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
    if (heldProjectId === null) return
    if (kind === 'signed-out' && !askedToSignIn.current) {
      askedToSignIn.current = true
      openSignIn.current()
      return
    }
    if (personId === null || checkedFor.current === personId) return
    checkedFor.current = personId
    void (async () => {
      const { fetchLinkAccess } = await import('../sharingClient')
      const answer = await fetchLinkAccess(heldProjectId)
      if (!mounted.current) return
      if (answer.kind === 'no-access') setNoAccessProjectId(heldProjectId)
      else if (answer.kind === 'access') enter.current?.(heldProjectId, heldComment)
    })()
  }, [heldProjectId, heldComment, kind, personId])

  const closeNoAccess = useCallback(() => setNoAccessProjectId(null), [])
  return { heldProjectId, noAccessProjectId, closeNoAccess }
}
