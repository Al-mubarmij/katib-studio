/**
 * THE SAME PROJECT OPEN TWICE (T0, ADR 0256), for a project kept on this device. Fetched when
 * such a project opens, never at the studio's start. Both tabs keep working; nothing is locked
 * against the writer.
 *
 * THE SECOND TAB KNOWS. While the project is open in a tab, the tab holds a shared Web Lock
 * named for it. A tab that opens the project while another tab holds one is told, as Word and
 * Scrivener tell whoever opens a file already open. A lock goes when its tab closes, crashes or
 * opens another project, so a closed tab leaves none behind, the failure Scrivener's lock file
 * has (`reference/same-project-open-twice-grounding-2026-10-16.md` §4).
 *
 * A SAVE OVER NEWER WORK STOPS AND ASKS. Before Save writes (`StudioProvider`'s `saveFor`), it
 * asks this module's check: if the stored document's time is not the one this page last read or
 * wrote (`lastSavedAt`), another tab saved it since, so nothing is written and the question
 * shows, as VS Code and JupyterLab check a file's time before writing over it. A save on the
 * way out of the document asks nobody and writes nothing. Three answers. Cancel keeps both as
 * they are and the page unsaved. Revert shows the other tab's document and keeps this page's as
 * a version first. Save anyway writes this page over it and keeps the other tab's as a version
 * first, if it is not one already. Either way nothing is lost, as macOS keeps both copies. On
 * the desk the question's form is the account windows' (`account.css`): the sentence, then the
 * buttons on one line, as signing out with offline changes asks (`OfflineChangesWindow.tsx`).
 * On a phone it is the phone's alert, as a save that failed is, with Cancel last.
 *
 * All of it is here, so the studio's start carries only Save's call to the check and the line
 * that draws this module (ADR 0256 point 5).
 *
 * Precedent: JupyterLab's "File Changed" and macOS's alert for a file changed by another
 * application, copied from `docs/studio/reference/patterns/a-project-open-in-two-tabs.md`.
 */
import { lazy, Suspense, useEffect, useRef, useState, type RefObject } from 'react'
import { projectIdOf, type StudioDocument } from '@katib/core'
import { StudioWindow } from '@/shared/StudioWindow'
import { useCompactShell } from '@/shared/useCompactShell'
import { infoNotice, type Notice } from './notice'
import { useStudio } from './StudioProvider'

// The phone's alert, fetched only when a phone asks. This module then has nothing to fetch with
// it, and the studio's start lists nothing for it (ADR 0256 point 5).
const Alert = lazy(() => import('@/shared/phone/Alert').then((module) => ({ default: module.Alert })))

/** The lock a tab holds while it has the project open. */
export const openLockName = (projectId: string) => `katib-open-project:${projectId}`

/**
 * Holds the project's lock until the answer is called, and tells the writer if another tab
 * already held it: a lock's `clientId` names the tab that took it, so two ids are two tabs. A
 * browser with no locks holds nothing and tells nothing.
 */
export function holdOpen(projectId: string, tell: (notice: Notice) => void): () => void {
  const locks = typeof navigator === 'undefined' ? undefined : navigator.locks
  let release: (() => void) | null = null
  let done = false
  if (locks) {
    const name = openLockName(projectId)
    locks
      .request(name, { mode: 'shared' }, async () => {
        if (done) return
        const { held = [] } = await locks.query()
        const tabs = new Set(held.filter((lock) => lock.name === name).map((lock) => lock.clientId))
        if (!done && tabs.size > 1) tell(infoNotice('This project is open in another tab.'))
        if (!done) await new Promise<void>((resolve) => (release = resolve))
      })
      .catch(() => {})
  }
  return () => {
    done = true
    release?.()
  }
}

/**
 * Save's check: true when another tab saved `doc` after this page last read or wrote it, so
 * the save must not write. `reason` is Save's own; a save on the way out (`leaving`) asks nobody.
 */
export type SaveCheck = (doc: StudioDocument, reason: string) => Promise<boolean>

export interface SameProjectTwiceProps {
  /** Where Save finds the check while this module is drawn. */
  check: RefObject<SaveCheck | null>
  /** Keep a document as a version on the one the page sits on, which the page then sits on. */
  keep: (doc: StudioDocument) => void
  /** Show a document as it was read, with nothing waiting for Save. */
  show: (doc: StudioDocument) => void
  /** The version the page sits on: the next save's parent. */
  at: RefObject<string | null>
}

/** How the writer answered: `null` is Cancel. */
export type ChangedInAnotherTabAnswer = 'revert' | 'save' | null

/**
 * Drawn while a project kept on this device is open (`StudioProvider`): holds the project's
 * lock, gives Save its check, and asks the question when the check stops a save.
 */
export default function SameProjectTwice({ check, keep, show, at }: SameProjectTwiceProps) {
  const { activeDocument, lastSavedAt, save, showNotice, crashRestore, readDocument, versions } = useStudio()
  const project = activeDocument ? projectIdOf(activeDocument) : null
  const shown = activeDocument?.id
  // The two copies while the question is up: the other tab's, as stored, and this page's.
  const [asked, setAsked] = useState<{ theirs: StudioDocument; mine: StudioDocument } | null>(null)
  // Save anyway's own save is not checked again.
  const anyway = useRef(false)

  useEffect(() => {
    if (project) return holdOpen(project, showNotice)
  }, [project, showNotice])

  useEffect(() => {
    check.current = async (doc, reason) => {
      // `lastSavedAt` is the shown document's; one saved in the act that opened it (an episode's
      // template, `startEpisode.ts`) was read a moment ago and is not shown yet.
      if (anyway.current || lastSavedAt === null || doc.id !== shown) {
        anyway.current = false
        return false
      }
      const stored = await readDocument(doc.id)
      if (!stored || stored.updatedAt === lastSavedAt) return false
      if (reason !== 'leaving') setAsked({ theirs: stored, mine: doc })
      return true
    }
    return () => {
      check.current = null
    }
  }, [check, readDocument, lastSavedAt, shown])

  if (!asked) return null
  const answer = (said: ChangedInAnotherTabAnswer) => {
    const { theirs, mine } = asked
    setAsked(null)
    if (!said) return
    const kept = versions(theirs.id).find((version) => version.createdAt === theirs.updatedAt)?.id
    if (said === 'save') {
      if (kept) at.current = kept
      else keep(theirs)
      anyway.current = true
      void save()
    } else {
      keep({ ...mine, updatedAt: new Date().toISOString() })
      show(theirs)
      // This page's words are a version now, so its crash backup is not offered back.
      crashRestore.onDismiss()
      at.current = kept ?? null
    }
  }
  return <ChangedInAnotherTabWindow onAnswer={answer} />
}

function ChangedInAnotherTabWindow({ onAnswer }: { onAnswer: (answer: ChangedInAnotherTabAnswer) => void }) {
  const phone = useCompactShell()
  if (phone)
    return (
      <Suspense fallback={null}>
        <Alert
          open
          title="Document changed"
          message="This document has been changed in another tab since you opened or saved it."
          buttons={[
            { label: 'Save anyway', onPress: () => onAnswer('save') },
            { label: 'Revert', onPress: () => onAnswer('revert') },
            { label: 'Cancel', onPress: () => onAnswer(null), cancel: true },
          ]}
        />
      </Suspense>
    )
  return (
    <StudioWindow open title="Document changed" onClose={() => onAnswer(null)} variant="changed-in-another-tab">
      <div className="acct-form">
        <p className="w-note acct-value">This document has been changed in another tab since you opened or saved it.</p>
        <div className="acct-actions">
          <button type="button" className="ed-control" onClick={() => onAnswer(null)}>
            Cancel
          </button>
          <button type="button" className="ed-control ed-control--primary" onClick={() => onAnswer('revert')}>
            Revert
          </button>
          <button type="button" className="ed-control" onClick={() => onAnswer('save')}>
            Save anyway
          </button>
        </div>
      </div>
    </StudioWindow>
  )
}
