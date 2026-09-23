/**
 * What a member does to a shared project as a whole (S-8; ADR 0236 §1 point 9): any member but
 * the owner leaves it; the owner alone stops sharing it or deletes it for everyone. The Share
 * dialog and the library's cards both act through here, so each act runs one way wherever it
 * is started. Google Docs is the precedent for each (`reference/shared-projects-grounding-
 * 2026-09-23.md` part A §2 and §8), as the owner passed them on the checkpoint's screen 13.
 *
 *  - LEAVE: the project closes here if it is open, the studio lets it go (`live.release`), the
 *    server takes the person out, and the copy this machine holds of it goes
 *    (`forgetLocalCopy`).
 *  - STOP SHARING: first this studio's last changes reach the server (the footer's "Saved"),
 *    waiting `SETTLE_MS` at most; then the server's latest of every document and record, and
 *    its history as far as the versions store keeps it (`serverHistory`), are kept on this
 *    machine as an ordinary project of the owner's (`live.content`, `keepProjectHere`),
 *    without its link to the server; only then does the server take everyone else out and
 *    delete what it holds. If the changes do not arrive in time, or the copy or its history
 *    cannot be kept, nothing on the server is touched; if the server cannot finish, the
 *    project is linked again, as it was. A document that was open opens again, from the copy
 *    or, while the project is still shared, through the server.
 *  - DELETE: the same, and then the owner's copy goes to their Trash like any deleted project,
 *    with Undo.
 *
 * Nothing heavy rides here: the server calls and the copy come in by `import()`, ADR 0188's
 * idiom, so the library carries only this file for a writer who never shares.
 */
import { useRef } from 'react'
import { useStudio } from '@/features/session/StudioProvider'
import { errorNotice, infoNotice } from '@/features/session/notice'
import { useAccountContext } from '@/features/account/react/AccountContext'
import { useOpenSharedProject } from '@/features/sharing/react/useOpenSharedProject'
import { useStudioStorage } from '@/shared/persistence/studioStorage'

const client = () => import('@/features/sharing/sharingClient')
const copies = () => import('./moveProjectToServer')

/** How long the last changes may take to reach the server before the act gives up. */
export const SETTLE_MS = 5000

/** How often the saving state is asked while waiting. */
const SETTLE_EVERY_MS = 50

export interface SharedProjectActions {
  /** Leave a project someone else owns; `true` once the person is out. */
  leave: (sharedId: string, title: string) => Promise<boolean>
  /** The owner stops sharing: the project stays on this machine as theirs. */
  stopSharing: (sharedId: string, title: string) => Promise<boolean>
  /** The owner deletes it for everyone: their copy goes to their Trash. */
  deleteForEveryone: (sharedId: string, title: string) => Promise<boolean>
}

export function useSharedProjectActions(): SharedProjectActions {
  const studio = useStudio()
  const storage = useStudioStorage()
  const account = useAccountContext()
  const openSharedProject = useOpenSharedProject(account)
  // The latest of each, read when an act runs rather than when it was started.
  const studioRef = useRef(studio)
  studioRef.current = studio
  const accountRef = useRef(account)
  accountRef.current = account

  /** Closes the page when it shows this project; answers the document it showed. */
  const closeIfOpen = (sharedId: string): string | null => {
    const current = studioRef.current
    if (current.activeProject?.sharedId !== sharedId) return null
    const documentId = current.activeDocument?.id ?? null
    current.closeDocument()
    return documentId
  }

  /**
   * The project off the server and onto this machine as the owner's own. `null` when it could
   * not be, and nothing changed: the project is still shared, and opens again if it was open.
   */
  /** Every change of this studio's to the project has reached the server: the footer says
   *  "Saved". `false` when it has not within `SETTLE_MS`. */
  const settled = async (documentId: string | undefined): Promise<boolean> => {
    if (documentId === undefined) return true
    for (let waited = 0; ; waited += SETTLE_EVERY_MS) {
      if (storage.live.saveState(documentId) === 'saved') return true
      if (waited >= SETTLE_MS) return false
      await new Promise((resolve) => setTimeout(resolve, SETTLE_EVERY_MS))
    }
  }

  const keepHere = async (sharedId: string): Promise<{ projectId: string; reopen: string | null } | null> => {
    const open = studioRef.current.activeProject?.sharedId === sharedId
    // Read off the copy this studio holds, or, for a project not open here (a card in the
    // library), open it through the server first.
    let held = storage.live.content(sharedId)
    if (!held) {
      const { status } = accountRef.current
      const opened = status.kind === 'signed-in' ? await storage.live.open(sharedId, status.person.id, status.person.name) : null
      held = opened?.ok ? storage.live.content(sharedId) : null
    }
    const moves = await copies()
    // The history first, the slow part, then the last changes; until both are here the page
    // stays as it is, and a failure leaves the project exactly as it was.
    const history = held ? await moves.serverHistory(sharedId, held.documents.map((document) => document.id)) : null
    if (!history || !(await settled(held!.documents[0]?.id))) {
      if (!open) storage.live.release(sharedId)
      return null
    }
    const reopen = closeIfOpen(sharedId)
    const copy = storage.live.content(sharedId)
    storage.live.release(sharedId)
    const kept = copy !== null && (await moves.keepProjectHere(copy, history, storage))
    if (!copy || !kept) {
      if (reopen !== null) openSharedProject(sharedId, reopen)
      return null
    }
    await studioRef.current.refreshProjects()
    await studioRef.current.refreshLibrary()
    return { projectId: copy.project.id, reopen }
  }

  /** The server step failed after the copy was kept: the project is linked again, as it was. */
  const undoKeep = async (sharedId: string, kept: { projectId: string; reopen: string | null }, message: string) => {
    await studioRef.current.linkProjectToServer(kept.projectId, sharedId)
    studioRef.current.showNotice(errorNotice(message))
    if (kept.reopen !== null) openSharedProject(sharedId, kept.reopen)
  }

  const leave = async (sharedId: string, title: string): Promise<boolean> => {
    closeIfOpen(sharedId)
    storage.live.release(sharedId)
    const outcome = await (await client()).leaveProject(sharedId)
    if (!outcome.ok) {
      studioRef.current.showNotice(errorNotice(outcome.message))
      return false
    }
    await (await copies()).forgetLocalCopy(storage, sharedId)
    await studioRef.current.refreshProjects()
    await studioRef.current.refreshLibrary()
    studioRef.current.showNotice(infoNotice(`You left “${title}”.`))
    return true
  }

  const stopSharing = async (sharedId: string, title: string): Promise<boolean> => {
    const kept = await keepHere(sharedId)
    if (!kept) {
      studioRef.current.showNotice(errorNotice(`“${title}” could not be copied to this computer, so it is still shared.`))
      return false
    }
    const outcome = await (await client()).stopSharing(sharedId)
    if (!outcome.ok) {
      await undoKeep(sharedId, kept, outcome.message)
      return false
    }
    studioRef.current.showNotice(infoNotice(`“${title}” is no longer shared. It is on this computer only.`))
    if (kept.reopen !== null) await studioRef.current.openDocument(kept.reopen)
    return true
  }

  const deleteForEveryone = async (sharedId: string, title: string): Promise<boolean> => {
    const kept = await keepHere(sharedId)
    if (!kept) {
      studioRef.current.showNotice(errorNotice(`“${title}” could not be copied to this computer, so it was not deleted.`))
      return false
    }
    const outcome = await (await client()).deleteSharedProject(sharedId)
    if (!outcome.ok) {
      await undoKeep(sharedId, kept, outcome.message)
      return false
    }
    // The owner's copy goes to their Trash, as any deleted project does, with Undo.
    await studioRef.current.deleteProject(kept.projectId)
    return true
  }

  return { leave, stopSharing, deleteForEveryone }
}
