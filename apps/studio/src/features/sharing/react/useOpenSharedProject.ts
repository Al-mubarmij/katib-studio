/**
 * Opening a shared project (S-6a; ADR 0236 §1 point 4): from the library's shared projects,
 * from a project this machine shared (S-5 kept the server's id on it, and from then on it
 * opens through the server, never from its local copy), and from a project's link. Signed
 * out, the person is asked to sign in first (S-4's window), and the project opens once they
 * are in, as Google Docs opens a shared file after sign-in; the press is remembered until
 * then, never stored anywhere.
 *
 * The studio joins the project through the storage door (`live.open`), which opens the
 * socket and waits for the project to arrive, then lands on the document the writer last had
 * open in it, or its first (`openDocument`, the provider's own opening, reading the shared
 * document through the door); a caller that is already in one of its documents (the Share
 * dialog, the moment a project first moves to the server) stays in it. Only the project just
 * opened is kept open; any other is closed once its changes have reached the server.
 *
 * A comment email's link (S-9) opens the project on its comment instead: the document that
 * holds it, with the comment selected (`openComment`); a comment no longer there opens the
 * project as any link does.
 */
import { useCallback, useEffect, useRef } from 'react'
import type { AccountState } from '@/features/account/react/useAccountState'
import { shownName } from '@/features/account/shownName'
import { useStudio } from '@/features/session/StudioProvider'
import { errorNotice } from '@/features/session/notice'
import { useStudioStorage } from '@/shared/persistence/studioStorage'
import type { CommentLink } from './useProjectLink'

export function useOpenSharedProject(
  account: Pick<AccountState, 'status' | 'openSignIn'>,
): (sharedId: string, documentId?: string, comment?: CommentLink | null) => void {
  const studio = useStudio()
  const { live } = useStudioStorage()
  // The latest of each, read by the callbacks below without re-making them on every render.
  const studioRef = useRef(studio)
  studioRef.current = studio
  const accountRef = useRef(account)
  accountRef.current = account
  const waiting = useRef<{ sharedId: string; documentId?: string; comment?: CommentLink | null } | null>(null)

  const open = useCallback(
    async (sharedId: string, person: { id: string; name: string }, documentId?: string, comment?: CommentLink | null) => {
      const outcome = await live.open(sharedId, person.id, person.name)
      if (!outcome.ok) {
        studioRef.current.showNotice(errorNotice('This project could not be opened. Try again.'))
        return
      }
      live.keepOnly(sharedId)
      if (comment) {
        const holding = live.content(sharedId)?.documents.find((document) => (document.comments ?? []).some((one) => one.id === comment.commentId))
        if (holding) {
          await studioRef.current.openComment(holding.id, comment.commentId, comment.reply)
          return
        }
      }
      const landing = documentId ?? outcome.documentId
      if (landing !== null) await studioRef.current.openDocument(landing)
      else await studioRef.current.openProject(outcome.projectId)
    },
    [live],
  )

  const person = account.status.kind === 'signed-in' ? account.status.person : null
  const personId = person?.id ?? null
  // The name the others see, the address while the account has none (S-18, `shownName.ts`).
  const personName = person ? shownName(person) : ''
  useEffect(() => {
    const pending = waiting.current
    if (pending === null || personId === null) return
    waiting.current = null
    void open(pending.sharedId, { id: personId, name: personName }, pending.documentId, pending.comment)
  }, [personId, personName, open])

  return useCallback(
    (sharedId: string, documentId?: string, comment?: CommentLink | null) => {
      const { status, openSignIn } = accountRef.current
      if (status.kind === 'signed-in') {
        void open(sharedId, { id: status.person.id, name: shownName(status.person) }, documentId, comment)
      } else if (status.kind === 'signed-out') {
        waiting.current = { sharedId, documentId, comment }
        openSignIn()
      }
    },
    [open],
  )
}
