/**
 * THE LIBRARY'S BANNER FOR OFFLINE CHANGES (S-12b) — Figma's blue notification at the foot of
 * the file browser, back online, while a project's copy on this device holds changes not yet on
 * the server (`working-offline-on-a-shared-item.md` rows 29 to 31): "Changes you made to [file
 * name] while offline haven't synced yet.", with Open to sync, which opens the project and so
 * sends them, and Later, which closes the banner. It is a row in the notice region's foot
 * (`NoticeToast`'s `footRef`), under the toast, at the foot of the screen.
 *
 * With more than one project waiting, the sentence names them all, and the banner's button is
 * Figma's "Tap to review" (the row added from Figma's help: "Click Tap to review on the banner
 * to open the offline changes modal."), which opens the list of them
 * (`OfflineChangesWindow.tsx`), since one button cannot open two projects.
 *
 * Precedent: Figma's file browser after working offline, copied from
 * `docs/studio/reference/patterns/working-offline-on-a-shared-item.md` (ADR 0237).
 */
import { Fragment, type ReactNode } from 'react'
import { Bidi } from '@katib/ui'
import type { UnsyncedProject } from '@/pages/share/OfflineChangesWindow'

export interface OfflineChangesBannerProps {
  projects: readonly UnsyncedProject[]
  onOpen: (id: string) => void
  /** Opens the list; absent where there is no list to open. */
  onReview?: () => void
  onLater: () => void
}

/** The projects' names as one list, each isolated for bidi ("A and B"). */
function namesOf(projects: readonly UnsyncedProject[]): ReactNode {
  const parts = new Intl.ListFormat('en', { style: 'long', type: 'conjunction' }).formatToParts(projects.map((project) => project.name))
  let at = 0
  return parts.map((part, index) =>
    part.type === 'element' ? <Bidi key={`${projects[at++]?.id ?? index}`}>{part.value}</Bidi> : <Fragment key={`literal-${index}`}>{part.value}</Fragment>,
  )
}

export function OfflineChangesBanner({ projects, onOpen, onReview, onLater }: OfflineChangesBannerProps) {
  const only = projects.length === 1 ? projects[0] : undefined
  if (projects.length === 0) return null
  return (
    <div className="toast offline-banner">
      <span className="w-cut toast__text">Changes you made to {namesOf(projects)} while offline haven&apos;t synced yet.</span>
      {only ? (
        <button type="button" className="toast__action" onClick={() => onOpen(only.id)}>
          Open to sync
        </button>
      ) : (
        onReview && (
          <button type="button" className="toast__action" onClick={onReview}>
            Tap to review
          </button>
        )
      )}
      <button type="button" className="toast__action" onClick={onLater}>
        Later
      </button>
    </div>
  )
}
