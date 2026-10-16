/**
 * LAST EDIT (S-14) — the clock at the top right of the editor, before the faces and Share:
 * the pointer on it says when the open document was last changed, and pressing it opens
 * Version history, as File ▸ Version history ▸ See version history does. Its own chunk, fetched
 * with the editor.
 *
 * Precedent: Google Docs' "Last edit", the clock icon in the top right corner (its 2023
 * refresh), which opens version history, copied from
 * `docs/studio/reference/patterns/version-history-in-a-document.md` row 1 and its
 * Differences rows (ADR 0237).
 */
import { useStudio } from '@/features/session/StudioProvider'
import { ClockIcon } from '@/shared/onDemand/icons'
import { Tooltip } from '@/shared/Tooltip'


/** "Last edit [time]", the time in the version history's form (`whenLabel`, which a test holds
 *  this to). Written here rather than imported, so this chunk does not split the history's model
 *  out of the editor's chunk into a chunk of its own (ADR 0129). */
export function lastEditLabel(at: number): string {
  return `Last edit ${new Date(at).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}`
}

export function LastEditButton({ onOpen }: { onOpen: () => void }) {
  const { activeDocument, liveWithoutAccount } = useStudio()
  // A visitor with no account has no version history to open (S-13), so no clock either.
  if (!activeDocument || liveWithoutAccount) return null
  const at = Date.parse(activeDocument.updatedAt)
  return (
    <Tooltip label={Number.isNaN(at) ? undefined : lastEditLabel(at)}>
      <button type="button" className="ed-control last-edit" aria-label="Last edit" onClick={onOpen}>
        <ClockIcon />
      </button>
    </Tooltip>
  )
}
