/**
 * THE COMMENTS TAB (ADR 0237 C-4): one list of every comment in the document, a tab of the
 * right dock (`PropertiesPanel.tsx`), each row the same card that stands in the margin
 * (`CommentCard.tsx`).
 *
 * Precedent: `reference/patterns/comments-in-a-document.md`, rows 29 to 35 and Steps 8 — the
 * list named Comments (row 29, the tab's own name); All comments and For you (rows 31 and 32);
 * the filter, All types or Resolved (rows 33 and 34); one row per thread, newest first, and a
 * click on a row going to its words on the page (row 35). Its Differences: row 1, the list is a
 * tab of the dock, opened by choosing the tab; row 6, a comment whose words were deleted stays
 * here with the words it was left on quoted under its head, and nothing on the page; row 9,
 * All comments and For you stand only in a shared project; the row for rows 20, 21 and 35, the
 * picked row holds the Reply field only when the writer last picked the comment here. Not
 * built, no source giving its words: the search field (row 30) and the New dot (row 14).
 */
import { lazy, Suspense, useMemo, useState } from 'react'
import type { CommentAuthor, RangeComment } from '@katib/core'
import { useStudio } from '@/features/session/StudioProvider'
import { useKebabMenu } from '@/shared/overflowCollapse'
import { ContextMenu } from '../ContextMenu'
import type { MenuBarItem } from '../MenuBar'
import { TabPanel, TabStrip, type TabSpec } from '../TabStrip'
import './comments.css'

// The card comes from its own chunk on demand, as the margin's does: the phone's comment sheet
// reads `commentRows` from this file and never draws this card.
const CommentCardLazy = lazy(() => import('./commentParts').then((parts) => ({ default: parts.CommentCard })))

type Who = 'all' | 'you'
type Kind = 'all' | 'resolved'

const WHO_TABS: TabSpec<Who>[] = [
  { id: 'all', label: 'All comments' },
  { id: 'you', label: 'For you' },
]

/** Whether a thread involves this person (row 32): they wrote it or a reply, or were named in one. */
export function commentInvolves(comment: RangeComment, personId: string): boolean {
  const names = (people: readonly CommentAuthor[] | undefined) => people?.some((person) => person.id === personId) === true
  if (comment.author?.id === personId || names(comment.mentions)) return true
  return (comment.replies ?? []).some((reply) => reply.author?.id === personId || names(reply.mentions))
}

/** The rows of the list: the filter applied, newest first (row 35). */
export function commentRows(comments: readonly RangeComment[], kind: Kind, who: Who, personId: string | null): RangeComment[] {
  return comments
    .filter((comment) => kind === 'all' || comment.state === 'resolved')
    .filter((comment) => who === 'all' || (personId !== null && commentInvolves(comment, personId)))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export interface CommentsTabProps {
  comments: readonly RangeComment[]
  pickedId: string | null
  /** A row was picked: go to its words on the page (row 35). */
  onPick: (id: string) => void
  /** Let go of the picked row's comment: its Reply field's Cancel. */
  onRelease?: () => void
  /** Whether the picked row holds the comment's Reply field; false while its card in the margin does. */
  replyHere?: boolean
  linkTo?: (commentId: string) => string | null
}

export function CommentsTab({ comments, pickedId, onPick, onRelease, replyHere = true, linkTo }: CommentsTabProps) {
  const { liveRole, liveMe } = useStudio()
  const [who, setWho] = useState<Who>('all')
  const [kind, setKind] = useState<Kind>('all')
  const filter = useKebabMenu(true)
  const shared = liveRole !== null
  const rows = useMemo(() => commentRows(comments, kind, shared ? who : 'all', liveMe?.id ?? null), [comments, kind, who, shared, liveMe?.id])
  const filterRows: MenuBarItem[] = [
    { kind: 'action', id: 'all', label: 'All types', checked: kind === 'all', run: () => setKind('all') },
    { kind: 'action', id: 'resolved', label: 'Resolved', checked: kind === 'resolved', run: () => setKind('resolved') },
  ]
  const list = (
    <div className="ed-comments-rows">
      {rows.map((comment) => (
        <Suspense key={comment.id} fallback={null}>
          <CommentCardLazy
            comment={comment}
            picked={pickedId === comment.id}
            onPick={onPick}
            onRelease={onRelease}
            replyHere={replyHere}
            linkTo={linkTo?.(comment.id) ?? null}
            showQuote={comment.anchor.state !== 'attached'}
          />
        </Suspense>
      ))}
    </div>
  )
  return (
    <div className="ed-comments-tab">
      <div className="ed-comments-bar">
        {shared && <TabStrip container="Comments" tabs={WHO_TABS} active={who} onChange={setWho} />}
        <button
          type="button"
          className="ed-control ed-comments-filter"
          ref={filter.buttonRef}
          aria-haspopup="menu"
          aria-expanded={filter.at !== null}
          onMouseDown={filter.onKebabMouseDown}
          onClick={filter.onKebabClick}
        >
          {kind === 'all' ? 'All types' : 'Resolved'}
        </button>
        {filter.at && <ContextMenu key={`filter-${filter.at.x}-${filter.at.y}`} label="All types" items={filterRows} x={filter.at.x} y={filter.at.y} onClose={filter.close} />}
      </div>
      {shared ? (
        <TabPanel container="Comments" active={who} flush>
          {list}
        </TabPanel>
      ) : (
        list
      )}
    </div>
  )
}
