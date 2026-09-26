/**
 * A SHARED PROJECT IN THE LIBRARY (S-12) — one card per shared project on every device, read
 * from the person's list on the server, with the menu of the person's role. A project someone
 * else shared with the person shows, in the record's order, its name, its owner's name, when it
 * was shared with them and its type; the person's own shared project stays in their own list,
 * as Drive keeps the owner's own file in the owner's own list, with its name and type. The type
 * is the one the server's list names (S-12b); a project shared before the list named types shows
 * the one this device's copy holds, and none when it was never open here.
 *
 * Its menu, in the record's order: Open, Copy link, Share, Duplicate, Rename, then, for the
 * owner, Move to trash, confirmed by "Move project to trash" (`deleting-a-shared-item.md`); for
 * anyone else, Leave in its place, confirmed by "Remove my access" (`leaving-a-shared-item.md`,
 * the act that gives up access, which the owner has no way to do). Rename stays in the menu for
 * a viewer or a commenter, unavailable with the reason on hover, the studio's rule for a role's
 * limits (ADR 0236 §1 point 8). A confirmation waits in the card's corner (`useInlineConfirm`):
 * the one button, and Escape or a click elsewhere keeps the project as it was. The menu opens
 * from the card's ⋯ button, the library's one card menu (`CardMenu`, ADR 0136), and by a right
 * click on the card, as Drive and Figma open a file's menu.
 *
 * Renaming is the card's own name field (`useInlineRename`), as the writer's own cards rename.
 *
 * Precedent: Google Drive's "Shared with me" and Figma's file menu, copied from
 * `docs/studio/reference/patterns/a-shared-item-in-the-file-list.md`, with
 * `docs/studio/reference/patterns/leaving-a-shared-item.md` and
 * `docs/studio/reference/patterns/deleting-a-shared-item.md` for the two confirmations (ADR 0237).
 */
import { useRef, type RefObject } from 'react'
import { Bidi, autoDir } from '@katib/ui'
import { type MenuBarItem } from '@/pages/editor/MenuBar'
import { useInlineConfirm } from '@/shared/useInlineConfirm'
import { useInlineRename } from '@/shared/useInlineRename'
import { relativeTime } from './library-format'
import { CardMenu, type CardMenuHandle } from './ProjectRow'
import type { SharedListing } from './projectsView'

export interface SharedProjectCardProps {
  listing: SharedListing
  /** The person owns it: their own item, with the owner's menu. */
  mine: boolean
  /** The project type's own label, from the pack (ADR 0002), when this device knows it. */
  typeLabel: string | null
  /** Why this person may not rename it (their role), or `null` when they may. */
  renameBlockedReason: string | null
  onOpen: () => void
  onCopyLink: () => void
  onShare: () => void
  onDuplicate: () => void
  onRename: (title: string) => void
  /** The owner's Move to trash. */
  onMoveToTrash: () => void
  /** Anyone else's Leave. */
  onLeave: () => void
}

/**
 * The card's menu, in the record's order, the person's role deciding its last row. Shared
 * with the phone's row for a shared project (`PhoneProjectRow.tsx`), so one project has one
 * menu at every width.
 */
export function sharedProjectMenu(
  { mine, renameBlockedReason, onOpen, onCopyLink, onShare, onDuplicate }: SharedProjectCardProps,
  acts: { rename: () => void; moveToTrash: () => void; leave: () => void },
): MenuBarItem[] {
  return [
    { kind: 'action', id: 'shared-open', label: 'Open', run: onOpen },
    { kind: 'action', id: 'shared-copy-link', label: 'Copy link', run: onCopyLink },
    { kind: 'action', id: 'shared-share', label: 'Share', run: onShare },
    { kind: 'action', id: 'shared-duplicate', label: 'Duplicate', run: onDuplicate },
    {
      kind: 'action',
      id: 'shared-rename',
      label: 'Rename',
      disabled: renameBlockedReason !== null,
      disabledReason: renameBlockedReason ?? undefined,
      run: acts.rename,
    },
    { kind: 'separator', id: 'shared-menu-sep' },
    mine
      ? { kind: 'action', id: 'shared-move-to-trash', label: 'Move to trash', run: acts.moveToTrash }
      : { kind: 'action', id: 'shared-leave', label: 'Leave', run: acts.leave },
  ]
}

export function SharedProjectCard(props: SharedProjectCardProps) {
  const { listing, mine, typeLabel, onOpen, onRename, onMoveToTrash, onLeave } = props
  const rename = useInlineRename(listing.name, onRename)
  const trashing = useInlineConfirm(onMoveToTrash)
  const leaving = useInlineConfirm(onLeave)
  const menu = useRef<CardMenuHandle | null>(null)

  const items = sharedProjectMenu(props, {
    rename: rename.start,
    moveToTrash: trashing.request,
    leave: leaving.request,
  })

  const confirming = trashing.isConfirming ? trashing : leaving.isConfirming ? leaving : null

  return (
    <li
      className="project-card"
      onContextMenu={(event) => {
        if (rename.isEditing) return
        event.preventDefault()
        // The keyboard's own menu key reports no pointer: the menu opens under the card's name.
        const at = event.clientX === 0 && event.clientY === 0 ? (event.target as HTMLElement).getBoundingClientRect() : null
        menu.current?.openAt(at ? at.left : event.clientX, at ? at.bottom + 4 : event.clientY)
      }}
    >
      <div className="project-card__head">
        {rename.isEditing ? (
          <input
            ref={rename.inputRef}
            className="w-subject project-name-input"
            {...autoDir(rename.draft)}
            value={rename.draft}
            aria-label={listing.name}
            onChange={(event) => rename.setDraft(event.target.value)}
            onKeyDown={rename.onKeyDown}
            onBlur={rename.commit}
          />
        ) : (
          <h2 className="w-subject project-name">
            <button type="button" className="project-open" onClick={onOpen}>
              <Bidi>{listing.name}</Bidi>
            </button>
          </h2>
        )}
        {confirming ? (
          <div className="project-actions project-actions--confirm" ref={confirming.ref as RefObject<HTMLDivElement>}>
            <button type="button" className="icon-btn icon-btn--danger" onClick={confirming.confirm}>
              {trashing.isConfirming ? 'Move project to trash' : 'Remove my access'}
            </button>
          </div>
        ) : (
          <div className="project-actions">
            <CardMenu ref={menu} title={listing.name} items={items} />
          </div>
        )}
      </div>
      <span className="w-meta project-meta project-meta--dotted">
        {!mine && (
          <span className="project-owner">
            <Bidi>{listing.ownerName}</Bidi>
          </span>
        )}
        {!mine && <span className="project-updated">{relativeTime(new Date(listing.sharedAt).toISOString())}</span>}
        {typeLabel !== null && <span className="w-stamp w-stamp--accent tag">{typeLabel}</span>}
      </span>
    </li>
  )
}
