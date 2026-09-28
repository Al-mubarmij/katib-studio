/**
 * ONE PROJECT IN THE LIBRARY ON A PHONE (ADR 0247 point 4; the phone design's §4.1, mocks 01 and
 * 05): a row of the phone's one list (`shared/phone/rows.tsx`, §3.4), not the desk's card. 64px:
 * line 1 the name at 17, in its own direction; line 2 the card's own facts in the card's own
 * order at 15, "YouTube video · 3 documents · just now". A tap anywhere on it opens the project.
 * Trailing, the row's ⋯ (48×48).
 *
 * Its acts are the desk card's (`the-library.md` rows 5 and 6): "Rename…", "Duplicate",
 * "Download a copy (.ktb)…" | "Move to trash", no shortcut in any row. They open from the ⋯ and
 * from a finger held on the row, as the row's menu (§3.3): the row lifted over the dimmed screen
 * and the menu beside it. Move to trash acts at once, and the provider's notice offers Undo,
 * since the project goes to the Trash with its work. A swipe towards the leading edge shows
 * "Move to trash", and a full swipe runs it. The fallback project, which can never go, keeps its
 * row's Move to trash dimmed with its reason and takes no swipe.
 *
 * "Rename…" edits the name in the row, in place, with the keyboard up and its Done key.
 *
 * A PROJECT ON THE ACCOUNT (`PhoneSharedRow`, below) is the same row: its name, then every
 * card's facts (`cardFacts`, ACCT-3), the owner among them when it is someone else's, and,
 * while someone else is in it, a people glyph before its ⋯: a project on the account with its
 * owner alone in it carries no sharing mark (ADR 0248; the grounding's J2.3). Its menu is the
 * desk card's (`sharedProjectMenu`), from the ⋯ and from a held finger; its Move to trash or
 * Leave asks first, in the row's own corner, in the card's words ("Move project to trash",
 * "Remove my access"), since neither has an Undo. It takes no swipe: its one act is not a single
 * step.
 *
 * Its own module, loaded with the phone's library (`PhoneLibrary.tsx`), so the desk never
 * downloads it (the entry's budget, `.size-limit.json`).
 *
 * Precedent: `reference/patterns/journeys/the-library-on-a-phone.md`,
 * `reference/patterns/rows-and-lists-on-a-phone.md`, `reference/patterns/a-long-press-menu-on-a-row.md`
 * and `reference/patterns/swipe-actions-on-a-row.md`; for a shared project,
 * `reference/patterns/a-shared-item-in-the-file-list.md`, with
 * `reference/patterns/leaving-a-shared-item.md` and
 * `reference/patterns/deleting-a-shared-item.md` for the two confirmations.
 */
import { useId, useState, type ReactNode } from 'react'
import { Bidi, cn, autoDir } from '@katib/ui'
import { PeopleIcon } from '@/shared/phone/icons'
import { FactsDot } from '@/shared/phone/rows'
import { SwipeRow, type SwipeAct } from '@/shared/phone/SwipeRow'
import { useLongPress } from '@/shared/phone/useLongPress'
import { useInlineConfirm } from '@/shared/useInlineConfirm'
import { useInlineRename } from '@/shared/useInlineRename'
import { MoreButton } from '@/pages/phone/MoreButton'
import { ContextMenu } from '@/pages/editor/ContextMenu'
import { type MenuBarItem } from '@/pages/editor/MenuBar'
import { relativeTime } from './library-format'
import { cardFacts, type CardFact } from './projectsView'
import { type ProjectRowProps } from './ProjectRow'
import { sharedProjectMenu, type SharedProjectCardProps } from './SharedProjectCard'
import './phoneLibrary.css'

/** The words of a row's facts (`cardFacts`, every card's), parted by middle dots drawn and not
 *  read (`FactsDot`), each part in its own direction. */
function Facts({ id, facts }: { id: string; facts: readonly CardFact[] }) {
  return (
    <span id={id} className="phone-item__line2 phone-project__facts">
      {facts.map((fact, index) => (
        <span key={fact.kind}>
          {index > 0 ? <FactsDot /> : null}
          <Bidi>{fact.kind === 'time' ? relativeTime(fact.at) : fact.text}</Bidi>
        </span>
      ))}
    </span>
  )
}

interface ProjectRowFrameProps {
  title: string
  facts: readonly CardFact[]
  /** The name's field while it is renamed, in its own words. */
  rename: ReturnType<typeof useInlineRename>
  renameLabel: string
  onOpen: () => void
  acts: readonly SwipeAct[]
  fullSwipe: boolean
  menuItems: readonly MenuBarItem[]
  destructive?: readonly string[]
  /** What stands before the ⋯: a shared project's people glyph. */
  before?: ReactNode
  /** What stands in the ⋯'s place for a moment: a shared project's confirmation. */
  corner?: ReactNode
}

/** A project's row, its own or a shared one's: the parts both draw. */
function ProjectRowFrame({ title, facts, rename, renameLabel, onOpen, acts, fullSwipe, menuItems, destructive, before, corner }: ProjectRowFrameProps) {
  const [row, setRow] = useState<HTMLLIElement | null>(null)
  const [held, setHeld] = useState(false)
  const holdRef = useLongPress(() => setHeld(true))
  const factsId = useId()
  return (
    <SwipeRow className={cn('phone-item phone-item--2 phone-project', rename.isEditing && 'is-editing')} fullSwipe={fullSwipe} acts={acts} rowRef={setRow}>
      {rename.isEditing ? (
        <div className="phone-item__main">
          <span className="phone-item__text">
            <input
              ref={rename.inputRef}
              className="phone-item__line1 phone-project__rename"
              {...autoDir(rename.draft)}
              enterKeyHint="done"
              value={rename.draft}
              onChange={(event) => rename.setDraft(event.target.value)}
              onKeyDown={rename.onKeyDown}
              onBlur={rename.commit}
              aria-label={renameLabel}
            />
            <Facts id={factsId} facts={facts} />
          </span>
        </div>
      ) : (
        // The name and its facts in one button, so the control is the row's height; the facts
        // describe it.
        <button type="button" className="phone-item__main" aria-label={`Open ${title}`} aria-describedby={factsId} ref={holdRef} onClick={onOpen}>
          <span className="phone-item__text">
            <Bidi className="phone-item__line1 phone-project__title">{title}</Bidi>
            <Facts id={factsId} facts={facts} />
          </span>
        </button>
      )}
      <span className="phone-item__trailing">
        {before}
        {corner ?? (
          <MoreButton
            place="row"
            items={menuItems}
            label={`More actions for ${title}`}
            hint="More actions"
            menuLabel="Project"
            destructive={destructive}
          />
        )}
      </span>
      {held ? (
        <ContextMenu label="Project" items={menuItems} x={0} y={0} lift={row} destructive={destructive} onClose={() => setHeld(false)} />
      ) : null}
    </SwipeRow>
  )
}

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
  const menuItems: MenuBarItem[] = [
    { kind: 'action', id: 'project-rename', label: 'Rename…', run: rename.start },
    { kind: 'action', id: 'project-duplicate', label: 'Duplicate', run: onDuplicate },
    { kind: 'action', id: 'project-export', label: 'Download a copy (.ktb)…', run: onExport },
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
  return (
    <ProjectRowFrame
      title={project.title}
      facts={cardFacts({ typeLabel, documentCount, at: documentCount > 0 ? lastWorkedAt : null })}
      rename={rename}
      renameLabel="Project name"
      onOpen={onOpen}
      fullSwipe
      acts={deleteBlockedReason === null ? [{ id: 'trash', label: 'Move to trash', onAct: onDelete, destructive: true }] : []}
      menuItems={menuItems}
      destructive={['project-trash']}
    />
  )
}

/** A shared project in the phone's list (the head comment). */
export function PhoneSharedRow(props: SharedProjectCardProps) {
  const { listing, mine, facts, onOpen, onRename, onMoveToTrash, onLeave } = props
  const withOthers = !mine || (listing.members ?? 1) > 1
  const rename = useInlineRename(listing.name, onRename)
  const trashing = useInlineConfirm(onMoveToTrash)
  const leaving = useInlineConfirm(onLeave)
  const items = sharedProjectMenu(props, { rename: rename.start, moveToTrash: trashing.request, leave: leaving.request })
  const confirming = trashing.isConfirming ? trashing : leaving.isConfirming ? leaving : null
  return (
    <ProjectRowFrame
      title={listing.name}
      facts={facts}
      rename={rename}
      renameLabel={listing.name}
      onOpen={onOpen}
      fullSwipe={false}
      acts={[]}
      menuItems={items}
      before={
        withOthers ? (
          <span className="phone-project__shared" aria-hidden="true">
            <PeopleIcon size={18} />
          </span>
        ) : undefined
      }
      corner={
        confirming ? (
          <span className="phone-project__confirm" ref={confirming.ref}>
            <button type="button" className="icon-btn icon-btn--danger" onClick={confirming.confirm}>
              {trashing.isConfirming ? 'Move project to trash' : 'Remove my access'}
            </button>
          </span>
        ) : undefined
      }
    />
  )
}
