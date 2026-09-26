/**
 * ONE PROJECT IN THE LIBRARY ON A PHONE (ADR 0247 point 4; `journeys/the-library-on-a-phone.md`):
 * a full-width row, not the desk's card. The name, and under it the type, how much is in it and
 * when it was last written in, the card's own facts in the card's own order; a tap anywhere on it
 * opens the project (the name's button, stretched over the row, the card's own rule).
 *
 * Its acts are the desk card's, the library journey's rows (`the-library.md` rows 5 and 6; the
 * main session's ruling, 2026-09-26): "Rename…", "Duplicate", "Download a copy (.ktb)…" and
 * "Move to trash", no shortcut in any row. Move to trash acts at once, and the provider's notice
 * offers Undo, since the project goes to the Trash with its work, at every width. They open
 * from the row's ⋮ (below it) and from a finger held on the row
 * (beside the finger); a swipe towards the leading edge shows "Move to trash", and a full swipe
 * runs it. The fallback project, which can never go, keeps the row dimmed with its reason and
 * takes no swipe.
 *
 * Renaming is the card's own field ("Project name"), with the keyboard's Done key.
 *
 * A SHARED PROJECT (`PhoneSharedRow`, below) is the same full-width row, not the desk's card:
 * its name, then its owner, when it was shared and its type, the desk card's own facts in its
 * order; its menu is the desk card's (`sharedProjectMenu`), from the ⋮ and from a held
 * finger; and its Move to trash or Leave asks first, in the row's own corner, in the card's
 * words ("Move project to trash", "Remove my access"), since neither has an Undo. It takes
 * no swipe: its one act is not a single step.
 *
 * Its own module, loaded with the phone's library (`PhoneLibrary.tsx`), so the desk never
 * downloads it (the entry's budget, `.size-limit.json`).
 *
 * Precedent: `reference/patterns/journeys/the-library-on-a-phone.md`,
 * `reference/patterns/a-long-press-menu-on-a-row.md` and
 * `reference/patterns/swipe-actions-on-a-row.md`; for a shared project,
 * `reference/patterns/a-shared-item-in-the-file-list.md`, with
 * `reference/patterns/leaving-a-shared-item.md` and
 * `reference/patterns/deleting-a-shared-item.md` for the two confirmations.
 */
import { useId, useState, type RefObject } from 'react'
import { Bidi, cn, autoDir } from '@katib/ui'
import { DownloadIcon } from '@/shared/icons'
import { SwipeRow } from '@/shared/phone/SwipeRow'
import { useLongPress } from '@/shared/phone/useLongPress'
import { useInlineConfirm } from '@/shared/useInlineConfirm'
import { useInlineRename } from '@/shared/useInlineRename'
import { MoreButton } from '@/pages/phone/MoreButton'
import { ContextMenu } from '@/pages/editor/ContextMenu'
import { type MenuBarItem } from '@/pages/editor/MenuBar'
import { relativeTime } from './library-format'
import { projectCountLabel } from './projectsView'
import { type ProjectRowProps } from './ProjectRow'
import { sharedProjectMenu, type SharedProjectCardProps } from './SharedProjectCard'
import './phoneLibrary.css'

export function PhoneProjectRow({
  row,
  deleteBlockedReason,
  autoRename = false,
  onOpen,
  onRename,
  onDelete,
  onDuplicate,
  onExport,
}: ProjectRowProps) {
  const { project, typeLabel, documentCount, lastWorkedAt } = row
  const rename = useInlineRename(project.title, onRename, autoRename)
  const [heldAt, setHeldAt] = useState<{ x: number; y: number } | null>(null)
  const held = useLongPress((point) => setHeldAt(point))

  const menuItems: MenuBarItem[] = [
    { kind: 'action', id: 'project-rename', label: 'Rename…', run: rename.start },
    { kind: 'action', id: 'project-duplicate', label: 'Duplicate', run: onDuplicate },
    {
      kind: 'action',
      id: 'project-export',
      label: 'Download a copy (.ktb)…',
      icon: <DownloadIcon size={15} />,
      run: onExport,
    },
    { kind: 'separator', id: 'project-menu-sep' },
    {
      kind: 'action',
      id: 'project-trash',
      label: 'Move to trash',
      disabled: deleteBlockedReason !== null,
      disabledReason: deleteBlockedReason ?? undefined,
      run: onDelete,
    },
  ]
  const destructive = ['project-trash']
  const metaId = useId()
  const meta = (
    <span id={metaId} className="w-meta phone-row__meta">
      <span>{typeLabel}</span>
      <span aria-hidden="true"> · </span>
      <span>{projectCountLabel(documentCount)}</span>
      {documentCount > 0 && (
        <>
          <span aria-hidden="true"> · </span>
          <span>{relativeTime(lastWorkedAt)}</span>
        </>
      )}
    </span>
  )

  return (
    <SwipeRow
      className={cn('phone-row', rename.isEditing && 'phone-row--editing')}
      fullSwipe
      acts={deleteBlockedReason === null ? [{ id: 'trash', label: 'Move to trash', onAct: onDelete, destructive: true }] : []}
    >
      <div className="phone-row__main">
        <div className="phone-row__text">
          {rename.isEditing ? (
            <>
              <input
                ref={rename.inputRef}
                className="w-subject phone-row__rename"
                {...autoDir(rename.draft)}
                enterKeyHint="done"
                value={rename.draft}
                onChange={(event) => rename.setDraft(event.target.value)}
                onKeyDown={rename.onKeyDown}
                onBlur={rename.commit}
                aria-label="Project name"
              />
              {meta}
            </>
          ) : (
            // The name and its facts in one button, so the control is the row's height, not
            // the name's; the facts describe it.
            <button
              type="button"
              className="phone-row__open"
              aria-label={`Open ${project.title}`}
              aria-describedby={metaId}
              ref={held}
              onClick={onOpen}
            >
              <Bidi className="w-subject phone-row__title">{project.title}</Bidi>
              {meta}
            </button>
          )}
        </div>
        <MoreButton
          className="phone-row__more"
          items={menuItems}
          label={`More actions for ${project.title}`}
          hint="More actions"
          menuLabel="Project"
          destructive={destructive}
        />
      </div>
      {heldAt ? (
        <ContextMenu
          label="Project"
          items={menuItems}
          x={heldAt.x}
          y={heldAt.y}
          opensAtPointer
          destructive={destructive}
          onClose={() => setHeldAt(null)}
        />
      ) : null}
    </SwipeRow>
  )
}

/** A shared project in the phone's list (the head comment). */
export function PhoneSharedRow(props: SharedProjectCardProps) {
  const { listing, mine, typeLabel, onOpen, onRename, onMoveToTrash, onLeave } = props
  const rename = useInlineRename(listing.name, onRename)
  const trashing = useInlineConfirm(onMoveToTrash)
  const leaving = useInlineConfirm(onLeave)
  const [heldAt, setHeldAt] = useState<{ x: number; y: number } | null>(null)
  const held = useLongPress((point) => setHeldAt(point))
  const items = sharedProjectMenu(props, { rename: rename.start, moveToTrash: trashing.request, leave: leaving.request })
  const confirming = trashing.isConfirming ? trashing : leaving.isConfirming ? leaving : null
  const metaId = useId()
  const facts = [
    ...(mine ? [] : [listing.ownerName, relativeTime(new Date(listing.sharedAt).toISOString())]),
    ...(typeLabel !== null ? [typeLabel] : []),
  ]
  const meta = (
    <span id={metaId} className="w-meta phone-row__meta">
      {facts.map((fact, index) => (
        <span key={fact}>
          {index > 0 ? <span aria-hidden="true"> · </span> : null}
          <Bidi>{fact}</Bidi>
        </span>
      ))}
    </span>
  )

  return (
    <li className={cn('phone-row', rename.isEditing && 'phone-row--editing')}>
      <div className="phone-row__main">
        <div className="phone-row__text">
          {rename.isEditing ? (
            <>
              <input
                ref={rename.inputRef}
                className="w-subject phone-row__rename"
                {...autoDir(rename.draft)}
                enterKeyHint="done"
                value={rename.draft}
                onChange={(event) => rename.setDraft(event.target.value)}
                onKeyDown={rename.onKeyDown}
                onBlur={rename.commit}
                aria-label={listing.name}
              />
              {meta}
            </>
          ) : (
            <button
              type="button"
              className="phone-row__open"
              aria-label={`Open ${listing.name}`}
              aria-describedby={metaId}
              ref={held}
              onClick={onOpen}
            >
              <Bidi className="w-subject phone-row__title">{listing.name}</Bidi>
              {meta}
            </button>
          )}
        </div>
        {confirming ? (
          <div className="phone-row__confirm" ref={confirming.ref as RefObject<HTMLDivElement>}>
            <button type="button" className="icon-btn icon-btn--danger" onClick={confirming.confirm}>
              {trashing.isConfirming ? 'Move project to trash' : 'Remove my access'}
            </button>
          </div>
        ) : (
          <MoreButton
            className="phone-row__more"
            items={items}
            label={`More actions for ${listing.name}`}
            hint="More actions"
            menuLabel="Project"
          />
        )}
      </div>
      {heldAt ? (
        <ContextMenu label="Project" items={items} x={heldAt.x} y={heldAt.y} opensAtPointer onClose={() => setHeldAt(null)} />
      ) : null}
    </li>
  )
}
