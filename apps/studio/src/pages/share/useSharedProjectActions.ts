/**
 * What a person does to a shared project as a whole, from its card in the library or from the
 * Share dialog (S-8, rebuilt by S-12 from `docs/studio/reference/patterns/a-shared-item-in-the-
 * file-list.md`, `leaving-a-shared-item.md` and `deleting-a-shared-item.md`). Each act runs one
 * way wherever it is started.
 *
 *  - LEAVE (anyone but the owner): the project closes here if it is open, the server takes the
 *    person out, and this device's copy of it goes (`live.forget`). Nothing is kept for them:
 *    to have it again they are invited again.
 *  - MOVE TO TRASH (the owner): the project goes to the owner's Trash on the server; everyone
 *    else keeps their access until it is deleted forever. Nothing on this device changes.
 *  - RESTORE and DELETE FOREVER (the owner, from the Trash): out of the Trash, shared as it was;
 *    or gone for everyone, and this device's copy with it.
 *  - DUPLICATE: a copy of the project as the person's own, through the studio's one copy of a
 *    project (`.ktb`'s export and import, which mint fresh ids for everything), with what the
 *    person chose to bring, and with its materials' files, fetched first
 *    where this device never held them.
 *  - RENAME: the project's own record, through the server, which tells every library.
 *  - COPY LINK: the project's link, as the Share dialog copies it.
 *
 * A project not open in this studio is opened through the server for an act that needs its
 * content (Duplicate, Rename), and let go again once the act has reached the server.
 *
 * Nothing heavy rides here: the server calls and the copy come in by `import()`, ADR 0188's
 * idiom, so the library carries only this file for a writer who never shares.
 */
import { useRef } from 'react'
import { renameProject } from '@katib/core'
import { useStudio } from '@/features/session/StudioProvider'
import { errorNotice, infoNotice } from '@/features/session/notice'
import type { AskWhatComes } from '@/features/session/duplicateProject'
import { useAccountContext } from '@/features/account/react/AccountContext'
import { useStudioStorage } from '@/shared/persistence/studioStorage'
import { projectLink } from '@/features/sharing/projectLink'

const client = () => import('@/features/sharing/sharingClient')

/** How long an act waits for its change to reach the server before it lets the project go. */
export const SETTLE_MS = 5000

/** How often the saving state is asked while waiting. */
const SETTLE_EVERY_MS = 50

export interface SharedProjectActions {
  /** Leave a project someone else owns; `true` once the person is out. */
  leave: (sharedId: string) => Promise<boolean>
  /** The owner's Move to trash; `true` once the server has it there. */
  moveToTrash: (sharedId: string) => Promise<boolean>
  /** The owner's Restore, from the Trash. */
  restore: (sharedId: string) => Promise<boolean>
  /** The owner's Delete forever, from the Trash: gone for everyone. */
  deleteForever: (sharedId: string) => Promise<boolean>
  /** A copy of the project as this person's own. */
  duplicate: (sharedId: string, ask: AskWhatComes) => Promise<boolean>
  rename: (sharedId: string, title: string) => Promise<boolean>
  copyLink: (sharedId: string) => Promise<void>
}

export function useSharedProjectActions(): SharedProjectActions {
  const studio = useStudio()
  const storage = useStudioStorage()
  const account = useAccountContext()
  // The latest of each, read when an act runs rather than when it was started.
  const studioRef = useRef(studio)
  studioRef.current = studio
  const accountRef = useRef(account)
  accountRef.current = account

  const person = () => (accountRef.current.status.kind === 'signed-in' ? accountRef.current.status.person : null)

  /** Closes the page when it shows this project. */
  const closeIfOpen = (sharedId: string) => {
    const current = studioRef.current
    if (current.activeProject?.sharedId === sharedId) current.closeDocument()
  }

  /** Every change of this studio's to a project has reached the server, within `SETTLE_MS`:
   *  what waits for its batch goes now (ADR 0249 point 2). */
  const settled = async (documentId: string | undefined): Promise<boolean> => {
    if (documentId === undefined) return true
    await storage.live.sendNow()
    for (let waited = 0; ; waited += SETTLE_EVERY_MS) {
      if (storage.live.saveState(documentId) !== 'offline' && storage.live.saveDetail(documentId)?.waiting === 0) return true
      if (waited >= SETTLE_MS) return false
      await new Promise((resolve) => setTimeout(resolve, SETTLE_EVERY_MS))
    }
  }

  /** Runs `act` with the project open through the server, and lets it go afterwards when it
   *  was not open before. `null` when it could not be opened. */
  const withOpen = async <T>(sharedId: string, act: () => Promise<T>): Promise<T | null> => {
    const signedIn = person()
    if (!signedIn) return null
    const wasOpen = storage.live.content(sharedId) !== null
    if (!wasOpen && !(await storage.live.open(sharedId, signedIn.id, signedIn.name)).ok) return null
    try {
      return await act()
    } finally {
      if (!wasOpen && studioRef.current.activeProject?.sharedId !== sharedId) storage.live.release(sharedId)
    }
  }

  const failed = (message: string) => {
    studioRef.current.showNotice(errorNotice(message))
    return false
  }

  const refresh = async () => {
    await studioRef.current.refreshProjects()
    await studioRef.current.refreshLibrary()
  }

  const leave = async (sharedId: string): Promise<boolean> => {
    const signedIn = person()
    if (!signedIn) return false
    closeIfOpen(sharedId)
    storage.live.release(sharedId)
    const outcome = await (await client()).leaveProject(sharedId)
    if (!outcome.ok) return failed(outcome.message)
    await storage.live.forget(sharedId, signedIn.id)
    await refresh()
    return true
  }

  const moveToTrash = async (sharedId: string): Promise<boolean> => {
    const outcome = await (await client()).trashSharedProject(sharedId)
    return outcome.ok ? true : failed(outcome.message)
  }

  const restore = async (sharedId: string): Promise<boolean> => {
    const outcome = await (await client()).restoreSharedProject(sharedId)
    return outcome.ok ? true : failed(outcome.message)
  }

  const deleteForever = async (sharedId: string): Promise<boolean> => {
    const signedIn = person()
    if (!signedIn) return false
    closeIfOpen(sharedId)
    const outcome = await (await client()).deleteSharedProject(sharedId)
    if (!outcome.ok) return failed(outcome.message)
    await storage.live.forget(sharedId, signedIn.id)
    await refresh()
    return true
  }

  const duplicate = async (sharedId: string, ask: AskWhatComes): Promise<boolean> => {
    const copied = await withOpen(sharedId, async () => {
      const held = storage.live.content(sharedId)
      if (!held) return false
      // The one Duplicate a writer's own project takes too, "[name] (Copy)"; the history
      // stays with the shared project. The copy carries its materials' files whole: one this
      // device never fetched comes from the project's place first, so the copy's own place
      // has it once the copy moves (`projectFiles.ts`).
      const [{ duplicateProject }, { filesFromServer }] = await Promise.all([import('@/features/session/duplicateProject'), import('@/features/sharing/projectFiles')])
      const store = { ...storage, materialFiles: filesFromServer(storage.materialFiles, sharedId) }
      const made = await duplicateProject({ ...held.project, sharedId }, storage.documents, storage.projects, store, new Date().toISOString(), ask)
      if (!made) return true
      const { imported, projectId } = made
      if (projectId !== null) studioRef.current.keepOnAccount(projectId)
      return imported > 0 || held.documents.length === 0
    })
    await refresh()
    return copied ?? false
  }

  const rename = async (sharedId: string, title: string): Promise<boolean> => {
    const renamed = await withOpen(sharedId, async () => {
      const held = storage.live.content(sharedId)
      if (!held) return false
      const next = renameProject(held.project, title, new Date().toISOString())
      if (next === held.project) return true
      await storage.projects.save({ ...next, sharedId })
      return settled(held.documents[0]?.id)
    })
    await refresh()
    return renamed ?? false
  }

  const copyLink = async (sharedId: string): Promise<void> => {
    // Said as Share's Copy link says it. `navigator.clipboard` can be absent (an insecure context).
    try {
      await navigator.clipboard.writeText(projectLink(sharedId))
      studioRef.current.showNotice(infoNotice('Link copied.'))
    } catch {
      failed('The link could not be copied.')
    }
  }

  return { leave, moveToTrash, restore, deleteForever, duplicate, rename, copyLink }
}
