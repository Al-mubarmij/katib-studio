/**
 * OFFLINE CHANGES (S-12b) — two `StudioWindow` variants, each titled "Sync your offline changes"
 * as Figma titles both of its own (`working-offline-on-a-shared-item.md` rows 24 and 32):
 *
 *  - SIGNING OUT WITH THEM (rows 24 to 28): the account menu's Sign out, while this device holds
 *    work not yet on the server (`askSignOut`, `useAccountState.ts`). Row 25's sentence and row
 *    26's button take the studio's "Sign out" for Figma's "Log out" (their Differences rows).
 *    Discard & Sign out clears the copies here that hold such work and signs out, which cannot be
 *    undone; Cancel keeps the person signed in; Show changes opens the list instead.
 *  - THE LIST (rows 32 to 36): each project whose copy here holds such work, by its name, with
 *    Open to sync, which opens it in this tab, where it sends the work as it opens and "Your
 *    offline changes were synced" follows (`offlineNotice.ts`); Later closes the list. Opened
 *    from Show changes, and from the library's banner (`OfflineChangesBanner.tsx`, "Tap to
 *    review").
 *
 * The question's form is the account windows' (`account.css`): a column, the sentence, then the
 * buttons on one line. The list is the Share dialog's form and list (`sharing.css`): each name,
 * then its button at the far end, described by the name, as the Trash's rows are.
 *
 * Precedent: Figma's "Sync your offline changes", on logging out and from the file browser,
 * copied from `docs/studio/reference/patterns/working-offline-on-a-shared-item.md` (ADR 0237).
 */
import { useId } from 'react'
import { Bidi } from '@katib/ui'
import { useStudioStorage } from '@/shared/persistence/studioStorage'
import { StudioWindow } from '@/shared/StudioWindow'
import { useUnsentProjects } from './useUnsentProjects'

/** A project whose copy on this device holds work not yet on the server. */
export interface UnsyncedProject {
  id: string
  name: string
}

export interface SignOutWithChangesWindowProps {
  open: boolean
  /** Cancel, the window's Close and Escape: still signed in. */
  onClose: () => void
  onDiscard: () => void
  onShowChanges: () => void
}

export function SignOutWithChangesWindow({ open, onClose, onDiscard, onShowChanges }: SignOutWithChangesWindowProps) {
  return (
    <StudioWindow open={open} title="Sync your offline changes" onClose={onClose} variant="offline-changes">
      <div className="acct-form">
        <p className="w-note acct-value">Signing out will discard your offline changes. Select “Show changes” to sync them before you sign out.</p>
        <div className="acct-actions">
          <button type="button" className="ed-control" onClick={onDiscard}>
            Discard &amp; Sign out
          </button>
          <button type="button" className="ed-control" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="ed-control ed-control--primary" onClick={onShowChanges}>
            Show changes
          </button>
        </div>
      </div>
    </StudioWindow>
  )
}

export interface OfflineChangesWindowProps {
  open: boolean
  /** Later, the window's Close and Escape. */
  onClose: () => void
  projects: readonly UnsyncedProject[]
  onOpen: (id: string) => void
}

export function OfflineChangesWindow({ open, onClose, projects, onOpen }: OfflineChangesWindowProps) {
  const baseId = useId()
  return (
    <StudioWindow open={open} title="Sync your offline changes" onClose={onClose} variant="offline-changes">
      <div className="share-form">
        <p className="w-note acct-value">There are unsynced changes from when you were offline. Open these projects to sync these changes.</p>
        <ul className="share-list">
          {projects.map((project) => {
            const nameId = `${baseId}-${project.id}`
            return (
              <li key={project.id} className="share-person">
                <span id={nameId} className="share-grow">
                  <Bidi>{project.name}</Bidi>
                </span>
                <button type="button" className="ed-control" aria-describedby={nameId} onClick={() => onOpen(project.id)}>
                  Open to sync
                </button>
              </li>
            )
          })}
        </ul>
        <div className="acct-actions">
          <button type="button" className="ed-control" onClick={onClose}>
            Later
          </button>
        </div>
      </div>
    </StudioWindow>
  )
}

/** The list as this device's copies hold it now, read again while it shows (`useUnsentProjects`). */
export function LiveOfflineChangesWindow({ userId, ...props }: Omit<OfflineChangesWindowProps, 'projects'> & { userId: string | null }) {
  const projects = useUnsentProjects(useStudioStorage().sharedCopies, userId, props.open)
  return <OfflineChangesWindow {...props} projects={projects} />
}
