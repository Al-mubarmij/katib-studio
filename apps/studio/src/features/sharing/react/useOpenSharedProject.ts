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
 *
 * A link open to anyone opens without an account (S-13, `withoutAccount`), for this tab's visit.
 * Once the visitor signs in, the project opens again as them, on the document they were in, so
 * their comments carry their name (`a-link-visitor-without-an-account.md` step 5).
 */
import { useCallback, useEffect, useRef } from 'react'
import type { AccountState } from '@/features/account/react/useAccountState'
import { shownName } from '@/shared/shownName'
import { useStudio } from '@/features/session/StudioProvider'
import { errorNotice } from '@/features/session/notice'
import { useStudioStorage } from '@/shared/persistence/studioStorage'
import type { CommentLink } from './useProjectLink'

export function useOpenSharedProject(
  account: Pick<AccountState, 'status' | 'openSignIn'>,
): (sharedId: string, documentId?: string, comment?: CommentLink | null, withoutAccount?: boolean) => void {
  const studio = useStudio()
  const { live } = useStudioStorage()
  // The latest of each, read by the callbacks below without re-making them on every render.
  const studioRef = useRef(studio)
  studioRef.current = studio
  const accountRef = useRef(account)
  accountRef.current = account
  const waiting = useRef<{ sharedId: string; documentId?: string; comment?: CommentLink | null } | null>(null)

  const open = useCallback(
    // `userId` null: by the link, with no account (S-13).
    async (sharedId: string, userId: string | null, name: string, documentId?: string, comment?: CommentLink | null) => {
      const outcome = await live.open(sharedId, userId, name)
      if (!outcome.ok) {
        if (outcome.reason === 'failed') studioRef.current.showNotice(errorNotice('This project could not be opened. Try again.'))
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
      if (documentId !== undefined) await studioRef.current.openDocument(documentId)
      else await studioRef.current.openProject(outcome.projectId, outcome.documentId ?? undefined)
    },
    [live],
  )

  const person = account.status.kind === 'signed-in' ? account.status.person : null
  const personId = person?.id ?? null
  // The name the others see, the address while the account has none (S-18, `shownName.ts`).
  const personName = person ? shownName(person) : ''
  useEffect(() => {
    if (personId === null) return
    // The project open without an account opens again as the person who just signed in.
    const { activeDocument, activeProject, liveWithoutAccount } = studioRef.current
    if (liveWithoutAccount && activeProject?.sharedId) waiting.current ??= { sharedId: activeProject.sharedId, documentId: activeDocument?.id }
    const pending = waiting.current
    if (pending === null) return
    waiting.current = null
    void open(pending.sharedId, personId, personName, pending.documentId, pending.comment)
  }, [personId, personName, open])

  return useCallback(
    (sharedId: string, documentId?: string, comment?: CommentLink | null, withoutAccount = false) => {
      const { status, openSignIn } = accountRef.current
      if (status.kind === 'signed-in') {
        void open(sharedId, status.person.id, shownName(status.person), documentId, comment)
      } else if (status.kind !== 'signed-out') {
        return
      } else if (withoutAccount) {
        void open(sharedId, null, '', documentId, comment)
      } else {
        waiting.current = { sharedId, documentId, comment }
        openSignIn()
      }
    },
    [open],
  )
}
