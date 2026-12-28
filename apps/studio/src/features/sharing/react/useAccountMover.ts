/**
 * The one mover, while someone is signed in (ACCT-2; ADR 0248 point 5): signed in, the studio
 * hands every project it makes to `features/sharing/moveToAccount.ts`, loaded then and never for
 * a writer who stays signed out (ADR 0188's idiom). Mounted once, by the app's shell, which holds
 * both the account and the studio. A project made in the moment the mover loads waits for it.
 * At sign-in, and at each start signed in, it moves every project of this browser's own too
 * (ACCT-3, ADR 0248 point 4: `projectsHere`).
 *
 * When a project lands on the account, a page of it that is open becomes the account's
 * (`pageToAccount`); projects the server will not take are said in one notice in the words of
 * `reference/patterns/moving-work-to-the-account.md`, with Try again, and the library lists them
 * under "On this device" (`setProjectsOnThisDevice`).
 */
import { useEffect, useRef } from 'react'
import type { AccountState } from '@/features/account/react/useAccountState'
import { useStudio, type AccountMoverHandle } from '@/features/session/StudioProvider'
import { errorNotice } from '@/features/session/notice'
import { useStudioStorage } from '@/shared/persistence/studioStorage'
import { shownName } from '@/shared/shownName'
import type { AccountMover } from '../moveToAccount'

export function useAccountMover(account: Pick<AccountState, 'status'>): void {
  const studio = useStudio()
  const storage = useStudioStorage()
  const { live, viewState } = storage
  // The latest studio, read when a move lands rather than when the mover was made.
  const studioRef = useRef(studio)
  studioRef.current = studio
  const person = account.status.kind === 'signed-in' ? account.status.person : null
  const personId = person?.id ?? null
  // The name a comment written signed out takes, the address while the account has none (S-18).
  const personName = person ? shownName(person) : ''

  useEffect(() => {
    if (personId === null) return
    let stopped = false
    let mover: AccountMover | null = null
    const early: string[] = []
    const code = import('../moveToAccount')
    const loading = code.then(({ createAccountMover, projectsHere }) => {
      if (stopped) return null
      mover = createAccountMover({
        person: { id: personId, name: personName },
        live,
        viewState,
        moved: (projectId, sharedId) => studioRef.current.pageToAccount(projectId, sharedId),
        refused: (message, tryAgain) =>
          studioRef.current.showNotice(tryAgain ? { ...errorNotice(message), action: { label: 'Try again', run: tryAgain } } : errorNotice(message)),
        nameOf: (projectId) =>
          studioRef.current.projects.find((project) => project.id === projectId)?.title ??
          studioRef.current.trashedProjects.find((project) => project.id === projectId)?.title ??
          '',
        here: () => projectsHere(storage),
        onThisDevice: (projectIds) => studioRef.current.setProjectsOnThisDevice(projectIds),
      })
      for (const projectId of early.splice(0)) mover.made(projectId)
      return mover
    })
    const handle: AccountMoverHandle = {
      made: (projectId) => {
        if (mover) mover.made(projectId)
        else early.push(projectId)
      },
      move: async (projectId) => {
        const loaded = await loading
        return loaded ? loaded.move(projectId) : { ok: false, reason: 'unreachable', message: 'The project could not be shared. Try again.' }
      },
      home: async () => {
        const { openHomeHere } = await code
        return openHomeHere(storage, { id: personId, name: personName }, (sharedId) => studioRef.current.projects.some((project) => project.sharedId === sharedId))
      },
    }
    studioRef.current.setAccountMover(handle)
    return () => {
      stopped = true
      mover?.stop()
      studioRef.current.setAccountMover(null)
      studioRef.current.setProjectsOnThisDevice([])
    }
  }, [personId, personName, live, viewState, storage])
}
