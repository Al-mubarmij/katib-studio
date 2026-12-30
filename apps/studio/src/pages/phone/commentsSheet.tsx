/**
 * COMMENTS ON A PHONE (ADR 0247 P2B; the phone design's §6.11, mocks 20, 21 and 22): the one
 * way a phone reaches a document's comments. A panel sheet over the lower half of the page,
 * the page live above it, and nothing floating over the writing (no card beside the words, no
 * margin icon: a comment on the page is its wash).
 *
 * ALL OF THEM (mock 20): the bar's count, or More ▸ Comments, opens the sheet titled "Comments".
 * Under its bar, "All types" is a pop-up (All types, Resolved) in every project, and in a shared
 * project the segmented control "All comments · For you" joins it. One row a thread, newest
 * first, as the desk's list is: its author and time, the comment in two lines, the words it was
 * left on in quotes. A tap on a row pushes the thread.
 *
 * A THREAD (mock 21): a page pushed inside the sheet, titled "Comment", Back to the list at its
 * leading end, "Resolve" (or "Re-open") at its trailing end before the close. The card: the
 * author and time with the thread's ⋯ (Edit, Delete, Link to comment), the text, each reply,
 * then a "Reply" field at its foot. "Previous" and "Next" in a docked toolbar at the sheet's foot
 * walk the threads in page order. The page above scrolls only as far as it must to show the
 * thread's words above the sheet, washed stronger (the picked comment). With the keyboard up the
 * sheet takes the large height and the field and its "Reply" stay above the keyboard. The
 * system's Back goes from the thread to the list, then closes the sheet. Resolving keeps the
 * thread on screen, with "Re-open", as the desk's list keeps a resolved row.
 *
 * A NEW COMMENT (mock 22): words selected, "Add comment" opens a sheet standing on the keyboard,
 * its field focused, "Cancel" leading and "Comment" last (dimmed while empty), no title and no
 * grabber. The field grows a line at a time; the words stay washed above it. Only Cancel throws
 * typed words away: a swipe down, the system's Back or a tap on the page closes the sheet and
 * keeps them for the same words (`commentDrafts.ts`).
 *
 * MENTIONS. Typing `@` in the Reply field or the new comment's field lists the project's people
 * (`MentionField.tsx`, the desk's own list and its own people) in the phone's form: as wide as
 * the field, above it, over the keyboard, each person the phone's own row with their initial,
 * name and address; a choice puts the name in the text and the person is emailed as the desk's
 * mention emails them. A comment added says nothing: the list and the lit words are the answer.
 *
 * ROLES. A viewer and a commenter get the desk's rules (`roleLimits.ts`) and its sentences. A
 * touch has no hover, so a control a role cannot use is dimmed and its sentence stands in view:
 * under the thread for the Reply field and Resolve, as the second line of a ⋯ row.
 *
 * Fetched only where it is drawn, the first time a phone opens its comments (ADR 0129).
 *
 * Precedent: `reference/patterns/a-comment-on-a-phone.md` (the phone's sheet, thread, arrows and
 * box on the keyboard: Docs, Pages and Word on iPhone, Figma's mobile mentions) over
 * `reference/patterns/comments-in-a-document.md` (the desk's words and rules), laid out by the
 * phone design's §6.11 (`reference/phone-design-2026-09-26/phone-design.md`).
 */
import { lazy, Suspense, useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import type { CommentAuthor, RangeComment } from '@katib/core'
import { autoDir, Bidi, cn, fieldDir, sideOf, Words, whole } from '@katib/ui'
import { initialOf } from '@/features/account/initialOf'
import { useStudio } from '@/features/session/StudioProvider'
import { commentChangeLimit } from '@/features/sharing/commentLimits'
import { roleLimit } from '@/features/sharing/roleLimits'
import { SignInToComment } from '@/features/sharing/react/SignInToComment'
import type { ProjectPerson } from '@/features/sharing/sharingClient'
import { commentRows } from '@/pages/editor/comments/CommentsTab'
import { CommentHead, EditableText, ReplyItem, commentSubject, threadRows, useAsk, useLinkToComment, useReplyDraft, type MoreOf } from '@/pages/editor/comments/CommentCard'
import { composeDraftKey, holdsWords, useCommentDrafts, useDraft, type CommentDraft } from '@/pages/editor/comments/commentDrafts'
import { commentWhen } from '@/pages/editor/comments/commentTime'
import { useMayAsk } from '@/pages/editor/comments/mayAsk'
import { ContextMenu } from '@/pages/editor/ContextMenu'
import type { CanvasBodySelection } from '@/pages/editor/canvas/useProseCanvas'
import { MentionField, mentionsIn } from '@/pages/editor/MentionField'
import type { MenuBarItem } from '@/pages/editor/MenuBar'
import { TabPanel } from '@/pages/editor/TabStrip'
import { useAutoGrow } from '@/shared/autoGrow'
import { ChevronDownIcon } from '@/shared/icons'
import { DockedToolbar } from '@/shared/phone/DockedToolbar'
import { HistoryLayer } from '@/shared/phone/historyStack'
import { backTo } from '@/shared/phone/phoneWords'
import { Sheet, type SheetHeight } from '@/shared/phone/Sheet'
import { MoreButton } from './MoreButton'
import { SegmentedControl } from './SegmentedControl'
import './commentsSheet.css'

const AskFields = lazy(() => import('@/pages/editor/answers/answerParts').then((m) => ({ default: m.AskFields })))

/** Where the phone's comments stand: the list, one thread, or the box for a new comment. */
export type PhoneCommentsAt =
  | { page: 'list' }
  | { page: 'thread'; id: string; reply?: boolean }
  | { page: 'new'; selection: CanvasBodySelection }

type Who = 'all' | 'you'
type Kind = 'all' | 'resolved'

/** A panel's heights: half the screen first, then the full height (§3.2). */
const PANEL_HEIGHTS: readonly SheetHeight[] = ['medium', 'large']
/** The gap kept between the thread's words and the bar above or the sheet below. */
const WORDS_GAP = 16

/**
 * The threads in page order (§6.11: Previous and Next "walk the threads in page order", Word's
 * Review ▸ Previous and Next): by their section's place, then where their words start, then
 * when they were written.
 */
export function inPageOrder(comments: readonly RangeComment[], order: readonly string[]): RangeComment[] {
  const place = new Map(order.map((id, index) => [id, index]))
  const at = (comment: RangeComment) => place.get(comment.anchor.sectionId) ?? Number.MAX_SAFE_INTEGER
  return [...comments].sort((a, b) => at(a) - at(b) || a.anchor.start - b.anchor.start || a.createdAt.localeCompare(b.createdAt))
}

/**
 * How far the window must scroll for words to stand between the bar and the sheet: nothing
 * when they already do; up to the sheet when they are under it; their top under the bar when
 * they are above it or taller than the room.
 */
export function scrollToShow(words: { top: number; bottom: number }, room: { top: number; bottom: number }): number {
  const top = room.top + WORDS_GAP
  const bottom = room.bottom - WORDS_GAP
  if (words.top >= top && words.bottom <= bottom) return 0
  const down = words.bottom > bottom ? words.bottom - bottom : words.top - top
  return words.top - down < top ? words.top - top : down
}

/** The room between the document's bar (while it shows) and the sheet's top edge, now. */
function roomAboveSheet(): { top: number; bottom: number } | null {
  const sheet = document.querySelector('.phone-comments-sheet')
  if (!sheet) return null
  const bar = document.querySelector('.phone-document-bar:not([data-away]) .phone-bar')
  return { top: bar ? bar.getBoundingClientRect().bottom : 0, bottom: sheet.getBoundingClientRect().top }
}

/** The phone's own field (`shared/phone/phone.css`, Part 0): the box carries the edge, the text box is flat. */
const FIELD = 'phone-field__input phone-field__input--multiline phone-comment-card__field'

/**
 * A person in the list a field's `@` opens, in the phone's form: the phone's own row
 * (`shared/phone/rows.tsx`), 48 tall and 64 with their address under the name, their initial
 * in the circle a thread's author wears, and the row the keys stand on marked as the current
 * row is on the project's screen.
 */
function personRow(person: ProjectPerson, active: boolean) {
  return {
    className: cn('phone-item', person.email ? 'phone-item--2' : 'phone-item--1', 'phone-person', active && 'is-current'),
    content: (
      <span className="phone-item__main">
        <span className="acct-avatar ed-comment-face" aria-hidden="true">
          {initialOf(person.name)}
        </span>
        <span className="phone-item__text">
          <Words className="phone-item__line1">
            {person.name}
          </Words>
          {person.email ? (
            <span className="phone-item__line2" dir="ltr">
              {person.email}
            </span>
          ) : null}
        </span>
      </span>
    ),
  }
}

/** A row's or a reply's ⋯ on a phone: the phone's More (`MoreButton`), its rows the desk's. */
const phoneMore: MoreOf = (items) => <MoreButton items={items} place="row" />

export interface PhoneCommentsProps {
  at: PhoneCommentsAt
  comments: readonly RangeComment[]
  /** The document's sections' ids, in page order. */
  order: readonly string[]
  /** Where a comment's words stand in the viewport now, or null when they have no place. */
  measure: (comment: RangeComment) => { top: number; bottom: number } | null
  /** The address a link to a comment opens the project at, in a shared project. */
  linkTo: (commentId: string) => string | null
  onShowList: () => void
  onShowThread: (id: string) => void
  /** The sheet goes: its close, a swipe down, the system's Back. */
  onClose: () => void
  onCompose: (selection: CanvasBodySelection, text: string, mentions: readonly CommentAuthor[], asked?: CommentDraft['asked']) => void
  onCancelCompose: (selection: CanvasBodySelection) => void
}

/** The phone's comments: the Comments sheet (list and thread), or the box for a new one. */
export function PhoneComments(props: PhoneCommentsProps) {
  return props.at.page === 'new' ? (
    <NewComment selection={props.at.selection} onCompose={props.onCompose} onCancel={props.onCancelCompose} onClose={props.onClose} />
  ) : (
    <CommentsSheet {...props} />
  )
}

function CommentsSheet({ at, comments, order, measure, linkTo, onShowList, onShowThread, onClose }: PhoneCommentsProps) {
  const { liveRole, liveWithoutAccount, liveMe, mayChangeComment, resolveRangeComment, reopenRangeComment } = useStudio()
  const shared = liveRole !== null
  const [who, setWho] = useState<Who>('all')
  const [kind, setKind] = useState<Kind>('all')
  const rows = useMemo(() => commentRows(comments, kind, shared ? who : 'all', liveMe?.id ?? null), [comments, kind, who, shared, liveMe?.id])
  const threadId = at.page === 'thread' ? at.id : null
  const thread = threadId === null ? null : (comments.find((comment) => comment.id === threadId) ?? null)
  // A thread that has gone (deleted here or by someone else) leaves the list in its place.
  useEffect(() => {
    if (threadId !== null && thread === null) onShowList()
  }, [threadId, thread, onShowList])

  // Previous and Next walk the list's own threads in page order; a thread opened from a link
  // that the list's filter leaves out is walked from where it stands among all of them.
  const walk = useMemo(() => {
    const listed = inPageOrder(rows, order)
    return thread && !listed.some((comment) => comment.id === thread.id) ? inPageOrder([...listed, thread], order) : listed
  }, [rows, order, thread])
  const index = thread ? walk.findIndex((comment) => comment.id === thread.id) : -1
  const previous = index > 0 ? walk[index - 1] : undefined
  const next = index >= 0 && index < walk.length - 1 ? walk[index + 1] : undefined

  // The thread's words above the sheet: once the sheet stands, and for each thread shown.
  useEffect(() => {
    if (!thread) return
    const frame = requestAnimationFrame(() => {
      const room = roomAboveSheet()
      if (!room) return
      const words =
        measure(thread) ??
        (() => {
          const section = document.querySelector(`.ProseMirror [data-section-id="${thread.anchor.sectionId}"]`)
          const box = section?.getBoundingClientRect()
          return box ? { top: box.top, bottom: box.top } : null
        })()
      if (!words) return
      const by = scrollToShow(words, room)
      if (by !== 0) window.scrollBy({ top: by, behavior: 'instant' })
    })
    return () => cancelAnimationFrame(frame)
    // The words are brought into view when the thread changes, not as it is edited.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [thread?.id])

  // A commenter changes only their own threads and a viewer none (ADR 0236 §1.8): Resolve and
  // the ⋯'s Edit and Delete stay, dimmed, with the sentence in view.
  const limit = thread === null || mayChangeComment(thread) ? null : commentChangeLimit(liveRole, liveWithoutAccount)
  return (
    <>
      <Sheet
        open
        onClose={onClose}
        title={thread ? 'Comment' : 'Comments'}
        modal={false}
        heights={PANEL_HEIGHTS}
        className={cn('phone-comments-sheet', thread && 'phone-comments-sheet--card')}
        back={thread ? { accessibleName: backTo('Comments'), onBack: onShowList } : undefined}
        act={
          thread === null || thread.verdict?.said === 'approved'
            ? undefined
            : thread.state === 'open'
              ? { label: 'Resolve', disabled: limit !== null, reason: limit, onAct: () => resolveRangeComment(thread.id) }
              : { label: 'Re-open', disabled: limit !== null, reason: limit, onAct: () => reopenRangeComment(thread.id) }
        }
        foot={
          thread ? (
            <DockedToolbar
              inSheet
              start={{ label: 'Previous', disabled: !previous, onPress: () => previous && onShowThread(previous.id) }}
              end={{ label: 'Next', disabled: !next, onPress: () => next && onShowThread(next.id) }}
            />
          ) : undefined
        }
      >
        {thread ? (
          <Thread key={thread.id} thread={thread} limit={limit} linkTo={linkTo(thread.id)} reply={at.page === 'thread' && at.reply === true} />
        ) : (
          <List rows={rows} kind={kind} onKind={setKind} who={shared ? who : null} onWho={setWho} onShowThread={onShowThread} />
        )}
      </Sheet>
      {/* After the sheet's own entry, so the system's Back leaves the thread before the sheet. */}
      {thread ? <HistoryLayer onBack={onShowList} /> : null}
    </>
  )
}

/** The list (mock 20): the filter under the bar, then a row a thread, newest first. */
function List({
  rows,
  kind,
  onKind,
  who,
  onWho,
  onShowThread,
}: {
  rows: readonly RangeComment[]
  kind: Kind
  onKind: (kind: Kind) => void
  /** All comments or For you, in a shared project; null in a writer's own. */
  who: Who | null
  onWho: (who: Who) => void
  onShowThread: (id: string) => void
}) {
  const list = (
    <ul className="phone-items phone-items--plain phone-comments-rows">
      {rows.map((comment) => (
        <li key={comment.id} className="phone-item phone-comments-row">
          <button type="button" className="phone-item__main phone-comments-row__main" onClick={() => onShowThread(comment.id)}>
            <span className="phone-comments-row__who">
              {comment.author ? (
                <>
                  <Bidi>{comment.author.name}</Bidi> · {commentWhen(comment)}
                </>
              ) : (
                commentWhen(comment)
              )}
              {comment.state === 'resolved' && comment.verdict?.said !== 'approved' && ' · Resolved'}
            </span>
            <Words className="w-cut phone-comments-row__text">
              {comment.body}
            </Words>
            <q className="phone-comments-row__quote" {...autoDir(comment.anchor.quote)}>
              {whole(comment.anchor.quote)}
            </q>
          </button>
        </li>
      ))}
    </ul>
  )
  return (
    <div className="phone-comments-list">
      <div className="phone-comments-filters">
        {who !== null ? (
          <SegmentedControl
            container="Comments"
            segments={[
              { id: 'all', label: 'All comments' },
              { id: 'you', label: 'For you' },
            ]}
            active={who}
            onChange={onWho}
          />
        ) : null}
        <KindPopUp kind={kind} onKind={onKind} />
      </div>
      {who !== null ? (
        <TabPanel container="Comments" active={who} flush>
          {list}
        </TabPanel>
      ) : (
        list
      )}
    </div>
  )
}

/** "All types" (§6.11): a pop-up button in the accent, its menu the desk's two rows. */
function KindPopUp({ kind, onKind }: { kind: Kind; onKind: (kind: Kind) => void }) {
  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null)
  const [open, setOpen] = useState(false)
  const rows: MenuBarItem[] = [
    { kind: 'action', id: 'all', label: 'All types', checked: kind === 'all', run: () => onKind('all') },
    { kind: 'action', id: 'resolved', label: 'Resolved', checked: kind === 'resolved', run: () => onKind('resolved') },
  ]
  return (
    <>
      <button
        ref={setAnchor}
        type="button"
        className="phone-comments-popup"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((was) => !was)}
      >
        {kind === 'all' ? 'All types' : 'Resolved'}
        <ChevronDownIcon size={18} />
      </button>
      {open ? <ContextMenu label="All types" items={rows} x={0} y={0} anchor={anchor} onClose={() => setOpen(false)} /> : null}
    </>
  )
}

/** One thread (mock 21): the card, its replies, and the Reply field at its foot. */
function Thread({ thread, limit, linkTo, reply }: { thread: RangeComment; limit: string | null; linkTo: string | null; reply: boolean }) {
  const { editRangeComment, removeRangeComment, liveRole, liveWithoutAccount } = useStudio()
  const [editing, setEditing] = useState(false)
  const { copy, notCopied } = useLinkToComment(linkTo)
  const { ask, line } = useAsk(thread, limit, true)
  const replyLimit = roleLimit(liveRole, 'comment')
  const signInFirst = liveWithoutAccount && replyLimit === null
  const open = thread.state === 'open'
  // The sentence a dimmed control stands for: a viewer's, else a commenter's on another's; with
  // no account, "Sign in to comment" stands in the field's place and says it.
  const standing = signInFirst ? null : (replyLimit ?? limit)
  return (
    <article className="phone-comment-card" dir={sideOf([thread.body])} data-comment-id={thread.id} aria-label={commentSubject(thread)}>
      <CommentHead author={thread.author} createdAt={thread.createdAt} when={commentWhen(thread)}>
        {phoneMore(threadRows(limit, copy, thread.verdict ? null : () => setEditing(true), () => removeRangeComment(thread.id), ask))}
      </CommentHead>
      {notCopied}
      {thread.anchor.state !== 'attached' ? (
        <q className="phone-comment-card__quote" {...autoDir(thread.anchor.quote)}>
          {thread.anchor.quote}
        </q>
      ) : null}
      <EditableText body={thread.body} editing={editing} onSave={(text) => editRangeComment(thread.id, text)} onClose={() => setEditing(false)} />
      {line}
      {(thread.replies ?? []).length > 0 ? (
        <ol className="ed-comment-replies phone-comment-card__replies">
          {(thread.replies ?? []).map((item) => (
            <ReplyItem key={item.id} commentId={thread.id} reply={item} more={phoneMore} />
          ))}
        </ol>
      ) : null}
      {open && signInFirst ? <SignInToComment className="phone-comment-card__post" /> : null}
      {open && !signInFirst ? <ReplyField thread={thread} limit={replyLimit} focus={reply} /> : null}
      {standing !== null ? <p className="phone-comment-card__limit">{standing}</p> : null}
    </article>
  )
}

/**
 * The Reply field at the thread's foot (§6.11; the desk's rows 20 and 21), its "Reply" under it
 * while it has the keyboard or holds words. A viewer's is dimmed and takes no typing.
 */
function ReplyField({ thread, limit, focus }: { thread: RangeComment; limit: string | null; focus: boolean }) {
  const { draft, setDraft, onMention, post } = useReplyDraft(thread)
  const fieldRef = useRef<HTMLTextAreaElement>(null)
  const [typing, setTyping] = useState(false)
  useAutoGrow(fieldRef, [draft])
  // A comment email's Reply (`&reply=1`): the field takes the keyboard as the thread opens.
  useEffect(() => {
    if (focus && limit === null) fieldRef.current?.focus()
  }, [focus, limit])
  if (limit !== null) {
    return (
      <div className="phone-field__box">
        <textarea className={FIELD} aria-label="Reply" placeholder="Reply" aria-disabled readOnly rows={1} value="" />
      </div>
    )
  }
  const submit = (event: FormEvent) => {
    event.preventDefault()
    // Posted, the keyboard goes and the reply stands in the thread above the field.
    if (post()) fieldRef.current?.blur()
  }
  return (
    <form className="phone-comment-card__reply" onSubmit={submit}>
      <div className="phone-field__box">
        <MentionField
          ref={fieldRef}
          className={FIELD}
          {...fieldDir(draft)}
          aria-label="Reply"
          placeholder="Reply"
          rows={1}
          value={draft}
          onValueChange={setDraft}
          onMention={onMention}
          personRow={personRow}
          onFocus={() => setTyping(true)}
          onBlur={() => setTyping(false)}
        />
      </div>
      {typing || draft.trim() !== '' ? (
        // Pressed before the field blurs, so the keyboard stays until the reply is posted.
        <button type="submit" className="phone-comment-card__post" aria-disabled={draft.trim() === '' || undefined} onMouseDown={(event) => event.preventDefault()}>
          Reply
        </button>
      ) : null}
    </form>
  )
}

/**
 * The box for a new comment (mock 22): a sheet on the keyboard, Cancel and Comment in its bar,
 * the field focused. The draft is the words' (`commentDrafts.ts`), so only Cancel forgets it.
 */
function NewComment({
  selection,
  onCompose,
  onCancel,
  onClose,
}: {
  selection: CanvasBodySelection
  onCompose: PhoneCommentsProps['onCompose']
  onCancel: PhoneCommentsProps['onCancelCompose']
  onClose: () => void
}) {
  const drafts = useCommentDrafts()
  const key = composeDraftKey(selection)
  const draft = useDraft(drafts, key)
  const text = draft?.text ?? ''
  const chosen = draft?.mentions ?? []
  const asked = draft?.asked
  const mayAsk = useMayAsk()
  const setAsked = (next: NonNullable<CommentDraft['asked']>) => drafts.set(key, { text: '', mentions: [], ...drafts.get(key), asked: next })
  const fieldRef = useRef<HTMLTextAreaElement>(null)
  useAutoGrow(fieldRef, [text])
  const post = () => {
    const words = text.trim()
    if (!words) return
    drafts.set(key, null)
    onCompose(selection, words, mentionsIn(words, chosen), draft?.asked)
  }
  return (
    <Sheet
      open
      onClose={onClose}
      title="Comment"
      heading={false}
      modal={false}
      grabber={false}
      close={null}
      holdOnSwipe={holdsWords(draft)}
      cancel={() => {
        drafts.set(key, null)
        onCancel(selection)
      }}
      act={{ label: 'Comment', disabled: text.trim() === '', onAct: post }}
      className="phone-comments-sheet phone-comments-sheet--new"
    >
      <div className="phone-comments-new">
        <div className="phone-field__box">
          <MentionField
            ref={fieldRef}
            className={FIELD}
            // The sheet opens because the writer asked to comment; the field is what they asked for.
            // eslint-disable-next-line jsx-a11y/no-autofocus
            autoFocus
            {...fieldDir(text)}
            aria-label="Comment"
            rows={1}
            value={text}
            onValueChange={(value) => drafts.set(key, { mentions: [], ...drafts.get(key), text: value })}
            onMention={(person) => drafts.set(key, { text: '', ...drafts.get(key), mentions: [...(drafts.get(key)?.mentions ?? []), person] })}
            personRow={personRow}
          />
        </div>
        {asked ? (
          <Suspense fallback={null}>
            <AskFields asked={asked} onAsk={setAsked} />
          </Suspense>
        ) : !mayAsk ? null : (
          <button type="button" className="phone-comment-card__post" onClick={() => setAsked(chosen[0] ? { for: chosen[0] } : {})}>
            Ask somebody
          </button>
        )}
      </div>
    </Sheet>
  )
}
