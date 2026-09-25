/**
 * MOVE TO TRASH, FROM THE OPEN PROJECT (S-12b) — a `StudioWindow` variant, opened by File ▸ Move
 * to trash, the owner's, in a shared project: the confirmation the library's card asks in place
 * (`SharedProjectCard.tsx`), here from the menu, where there is no card to ask it in.
 *
 * The record's elements, in its order: the act, "Move to trash" (row 1, the window's title, as
 * the File menu names the row that opened it), and its one confirmation, "Move project to trash"
 * (row 2, with its Differences row: the studio's unit is a project). The title is a Differences
 * row of its own: a studio window has one, and the card, which asks in place, has none. The
 * window's own Close and Escape keep the project as it was, as a click elsewhere keeps the
 * card's. Confirming moves the project to the owner's Trash, still shared and open to everyone
 * else until it is deleted forever, and the project closes here, as it leaves the owner's list
 * (step 2).
 *
 * Its form is the account windows' (`account.css`): one full-width button.
 *
 * Precedent: Figma's "Trash" on the open file's menu, confirmed by "Move file to trash",
 * copied from `docs/studio/reference/patterns/deleting-a-shared-item.md` (ADR 0237).
 */
import { StudioWindow } from '@/shared/StudioWindow'

export interface MoveToTrashWindowProps {
  open: boolean
  onClose: () => void
  onConfirm: () => void
}

export function MoveToTrashWindow({ open, onClose, onConfirm }: MoveToTrashWindowProps) {
  return (
    <StudioWindow open={open} title="Move to trash" onClose={onClose} variant="move-to-trash">
      <div className="acct-form">
        <button type="button" className="ed-control acct-wide" onClick={onConfirm}>
          Move project to trash
        </button>
      </div>
    </StudioWindow>
  )
}
