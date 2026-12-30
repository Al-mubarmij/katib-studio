/**
 * A COMMENT'S CARD (ADR 0237 C-4): beside its words in the margin (`CommentMargin.tsx`) and as
 * a row of the Comments tab (`CommentsTab.tsx`). One card, two places, so the two cannot drift.
 *
 * Precedent: `reference/patterns/comments-in-a-document.md`, rows 10 to 21 and 26 — the card
 * beside the words (row 10); the writer's picture and name (rows 6 and 11), the time under it
 * (row 12), the text read, never an open field (row 13); Resolve in the top corner (row 15),
 * Re-open on a resolved one (row 26); More (row 16) holding Edit, Delete and Link to comment
 * (rows 17 to 19); Cancel (row 8) closes an edit and keeps nothing; the replies under the
 * thread, each with its own More, and the Reply field with its Reply button once the card is
 * picked (rows 20 and 21; Steps 5: `@` names one of the project's people through the field's
 * list, `MentionField.tsx`). Its Differences: row 2, a control a role cannot use stays greyed
 * with `roleLimits.ts`' reason (ADR 0236 §2a); row 4, a comment written signed out has no
 * account behind it, so its card shows no name or picture, only the time; row 6, a comment whose words were
 * deleted shows the words it was left on. The picture is the studio's face for a person with
 * no photo: their initial in a circle (`faces-of-who-is-here.md` row 3; `initialOf`).
 *
 * PICKING. The card is picked when the writer's focus lands in it — a click anywhere on it, or
 * the keyboard reaching one of its controls — and the page lights its words (row 10). `tabIndex`
 * -1 is what lets a click on the card's own text focus it without adding a tab stop. It is let
 * go by a press away from it and its words, by Escape, and by its Reply field's Cancel; one
 * holding a typed reply is kept until Reply or Cancel (`commentRelease.ts`).
 *
 * EDITING. Edit (row 17) opens the text in a field with the caret at its end; ⌘/Ctrl+Enter or
 * leaving the field keeps the change, Escape or Cancel throws it away, and the focus returns to
 * the text (Google Accessibility Help, row 17's source). No source gives a Save button's word,
 * so there is none. A reply edits the same way (row 16: Word's "More comment actions" on a
 * reply). Resolving closes the thread to replies until Re-open (row 15, Steps 7).
 */
import { lazy, Suspense, useEffect, useRef, useState, type FormEvent, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from 'react'
import type { CommentAuthor, CommentReply, RangeComment } from '@katib/core'
import { autoDir, cn, fieldDir, sideOf, Words } from '@katib/ui'
import { initialOf } from '@/features/account/initialOf'
import { infoNotice } from '@/features/session/notice'
import { useStudio } from '@/features/session/StudioProvider'
import { commentChangeLimit } from '@/features/sharing/commentLimits'
import { roleLimit } from '@/features/sharing/roleLimits'
import { SignInToComment } from '@/features/sharing/react/SignInToComment'
import { useAutoGrow } from '@/shared/autoGrow'
import { MoreIcon } from '@/shared/icons'
import { FailedLine } from '@/shared/NoticeToast'
import { useKebabMenu } from '@/shared/overflowCollapse'
import { Tooltip } from '@/shared/Tooltip'
import { ContextMenu } from '../ContextMenu'
import type { MenuBarItem } from '../MenuBar'
import { MentionField, mentionsIn } from '../MentionField'
import { replyDraftKey, useCommentDrafts, useDraft } from './commentDrafts'
import { commentTime, commentWhen } from './commentTime'
import { useMayAsk } from './mayAsk'

const AskedLine = lazy(() => import('../answers/answerParts').then((m) => ({ default: m.AskedLine })))

const NO_ONE: readonly CommentAuthor[] = []

export { commentTime }

/** Who and when — the card's accessible name is its own head, never a label of its own. */
export function commentSubject(item: Parameters<typeof commentWhen>[0] & { author?: { name: string } }): string {
  const time = commentWhen(item)
  return item.author ? `${item.author.name}, ${time}` : time
}

/** One of the card's buttons: live, or unavailable with the reason on hover (Differences row 2). */
export function CommentAction({ limit, label, run }: { limit: string | null; label: string; run: () => void }) {
  if (limit === null) {
    return (
      <button type="button" className="ed-control" onClick={run}>
        {label}
      </button>
    )
  }
  return (
    <Tooltip label={limit}>
      <button type="button" className="ed-control" aria-disabled onClick={() => {}}>
        {label}
      </button>
    </Tooltip>
  )
}

/** The three dots (row 16) and the menu they open: the studio's one kebab-and-popover pair. */
export function MoreMenu({ items }: { items: MenuBarItem[] }) {
  const menu = useKebabMenu(true)
  return (
    <>
      <Tooltip label="More">
        <button
          type="button"
          className="ed-comment-more"
          ref={menu.buttonRef}
          aria-label="More"
          aria-haspopup="menu"
          aria-expanded={menu.at !== null}
          onMouseDown={menu.onKebabMouseDown}
          onClick={menu.onKebabClick}
        >
          <MoreIcon size={15} />
        </button>
      </Tooltip>
      {menu.at && (
        <ContextMenu key={`more-${menu.at.x}-${menu.at.y}`} label="More" items={items} x={menu.at.x} y={menu.at.y} onClose={menu.close} />
      )}
    </>
  )
}

/** The head of a card or a reply: the face and name in a shared project, the time always; a
 *  suggestion's face is ringed in its suggester's colour (`colour`), as their face at the top
 *  right is: the same `people-face` ring (`sharing.css`). */
export function CommentHead({ author, createdAt, when = commentTime(createdAt), colour = null, children }: { author?: { name: string }; createdAt: string; when?: string; colour?: number | null; children?: ReactNode }) {
  return (
    <header className="ed-comment-head">
      {author && (
        <span className={cn('acct-avatar ed-comment-face', colour !== null && 'people-face')} data-color-index={colour ?? undefined} aria-hidden="true">
          {initialOf(author.name)}
        </span>
      )}
      <div className="ed-comment-who">
        {author && <Words className="w-value ed-comment-name">{author.name}</Words>}
        <time className="w-meta ed-comment-time" dir="ltr" dateTime={createdAt}>
          {when}
        </time>
      </div>
      {children}
    </header>
  )
}

/** The text opened for editing (row 17), and Cancel (row 8). */
export function EditBox({ initial, onSave, onCancel }: { initial: string; onSave: (text: string) => void; onCancel: () => void }) {
  const [text, setText] = useState(initial)
  const fieldRef = useRef<HTMLTextAreaElement>(null)
  useAutoGrow(fieldRef, [text])
  // The caret lands at the end of the words being changed, where a change most often goes.
  useEffect(() => {
    const field = fieldRef.current
    if (!field) return
    field.focus()
    field.setSelectionRange(field.value.length, field.value.length)
  }, [])
  const save = () => {
    const trimmed = text.trim()
    if (trimmed && trimmed !== initial) onSave(trimmed)
    else onCancel()
  }
  const onKeyDown = (event: ReactKeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      onCancel()
    } else if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
      event.preventDefault()
      save()
    }
  }
  return (
    <div className="ed-comment-edit">
      <textarea
        ref={fieldRef}
        className="ed-input"
        {...fieldDir(text)}
        aria-label="Edit"
        value={text}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={onKeyDown}
        onBlur={save}
      />
      <div className="ed-comment-buttons">
        {/* Pressed before the field blurs, so the blur's own save never runs first. */}
        <button type="button" className="ed-control" onMouseDown={(event) => event.preventDefault()} onClick={onCancel}>
          Cancel
        </button>
      </div>
    </div>
  )
}

/** A menu row, greyed with its reason when the person's role cannot use it (Differences row 2). */
export function limitedRow(id: string, label: string, limit: string | null, run: () => void): MenuBarItem {
  return limit === null
    ? { kind: 'action', id, label, run }
    : { kind: 'action', id, label, disabled: true, disabledReason: limit, run: () => {} }
}

/**
 * The text of a comment or a reply, read (row 13) or, from More ▸ Edit, in a field; the focus
 * comes back to the text when the edit closes (row 17).
 */
export function EditableText({ body, editing, onSave, onClose }: { body: string; editing: boolean; onSave: (text: string) => void; onClose: () => void }) {
  const textRef = useRef<HTMLElement>(null)
  const returnFocus = useRef(false)
  const close = () => {
    returnFocus.current = true
    onClose()
  }
  useEffect(() => {
    if (editing || !returnFocus.current) return
    returnFocus.current = false
    textRef.current?.focus()
  }, [editing])
  if (editing) {
    return (
      <EditBox
        initial={body}
        onSave={(text) => {
          onSave(text)
          close()
        }}
        onCancel={close}
      />
    )
  }
  return (
    // `tabIndex` -1 so the focus can come back here after an edit without the text being a
    // tab stop.
    <Words className="w-prose ed-comment-text" text={body}>
      <span ref={textRef} tabIndex={-1}>
        {body}
      </span>
    </Words>
  )
}

/** The desk's More on a card or a reply; a phone hands in its own (`pages/phone/commentsSheet.tsx`). */
export type MoreOf = (items: MenuBarItem[]) => ReactNode
const deskMore: MoreOf = (items) => <MoreMenu items={items} />

/** One reply under the thread: its head, its More (Edit, Delete) and its text. */
export function ReplyItem({ commentId, reply, more = deskMore }: { commentId: string; reply: CommentReply; more?: MoreOf }) {
  const { editCommentReply, removeCommentReply, mayChangeReply, liveRole, liveWithoutAccount } = useStudio()
  const limit = mayChangeReply(reply) ? null : commentChangeLimit(liveRole, liveWithoutAccount)
  const [editing, setEditing] = useState(false)
  return (
    <li className="ed-comment-reply" data-reply-id={reply.id} dir={sideOf([reply.body])}>
      <CommentHead author={reply.author} createdAt={reply.createdAt}>
        {more([
          limitedRow('edit', 'Edit', limit, () => setEditing(true)),
          limitedRow('delete', 'Delete', limit, () => removeCommentReply(commentId, reply.id)),
        ])}
      </CommentHead>
      <EditableText body={reply.body} editing={editing} onSave={(text) => editCommentReply(commentId, reply.id, text)} onClose={() => setEditing(false)} />
    </li>
  )
}

/**
 * The Reply field and its button (rows 20 and 21), under the thread of a picked open comment.
 * What is typed is the page's (`commentDrafts.ts`), keyed by the comment: it moves with the
 * pick to the comment's other home, and waits for it when the card closes. Cancel (row 8, as
 * the box has it) throws the typed reply away and lets go of the comment (the record's
 * Differences row for rows 5, 8, 20 and 21).
 */
export function useReplyDraft(comment: RangeComment, postTo?: ReplyTo) {
  const { addCommentReply } = useStudio()
  const drafts = useCommentDrafts()
  const key = replyDraftKey(comment.id)
  const saved = useDraft(drafts, key)
  const draft = saved?.text ?? ''
  const chosen = saved?.mentions ?? NO_ONE
  return {
    draft,
    setDraft: (text: string) => drafts.set(key, { text, mentions: chosen }),
    onMention: (person: CommentAuthor) => drafts.set(key, { text: drafts.get(key)?.text ?? '', mentions: [...(drafts.get(key)?.mentions ?? []), person] }),
    /** Posts the reply; answers whether there was one to post. */
    post: (): boolean => {
      const text = draft.trim()
      if (!text) return false
      if (postTo) postTo(text, mentionsIn(text, chosen))
      else addCommentReply(comment.id, text, mentionsIn(text, chosen))
      drafts.set(key, null)
      return true
    },
    forget: () => drafts.set(key, null),
  }
}

/** Where a reply goes instead of under `comment`: a suggestion's first message (`SuggestionCard.tsx`). */
export type ReplyTo = (text: string, mentions: readonly CommentAuthor[]) => void

export function ReplyForm({ comment, onCancel, postTo }: { comment: RangeComment; onCancel?: () => void; postTo?: ReplyTo }) {
  const { draft, setDraft, onMention, post, forget } = useReplyDraft(comment, postTo)
  const fieldRef = useRef<HTMLTextAreaElement>(null)
  useAutoGrow(fieldRef, [draft])
  const submit = (event: FormEvent) => {
    event.preventDefault()
    post()
  }
  const cancel = () => {
    forget()
    onCancel?.()
  }
  const onKeyDown = (event: ReactKeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
      event.preventDefault()
      post()
    }
  }
  return (
    <form className="ed-comment-reply-form" onSubmit={submit}>
      <MentionField
        ref={fieldRef}
        className="ed-input"
        {...fieldDir(draft)}
        aria-label="Reply"
        value={draft}
        onValueChange={setDraft}
        onMention={onMention}
        onKeyDown={onKeyDown}
      />
      <div className="ed-comment-buttons">
        <button type="submit" className="ed-control" disabled={!draft.trim()}>
          Reply
        </button>
        <button type="button" className="ed-control" onClick={cancel}>
          Cancel
        </button>
      </div>
    </form>
  )
}

/** Link to comment, and how it went, as Share's Copy link says it (`notices-that-pass.md`): done in
 *  the notice, a failure on the comment itself. `copy` is null in a writer's own project. */
export function useLinkToComment(linkTo: string | null) {
  const { showNotice } = useStudio()
  const [failed, setFailed] = useState(false)
  const copy = async () => {
    setFailed(false)
    try {
      await navigator.clipboard.writeText(linkTo!)
      showNotice(infoNotice('Link copied.'))
    } catch {
      // Refused, or absent on a page with no secure address.
      setFailed(true)
    }
  }
  return { copy: linkTo === null ? null : () => void copy(), notCopied: <FailedLine why={failed && 'The link could not be copied.'} /> }
}

/** A thread's More (rows 16 to 19): Edit and Delete, greyed with the role's reason, and Link to
 *  comment in a shared project. */
/** `edit` is null for an answer, which is kept as it was given (ADR 0259 point 3). */
export function threadRows(limit: string | null, copyLink: (() => void) | null, edit: (() => void) | null, remove: () => void, ask?: () => void): MenuBarItem[] {
  return [
    ...(edit ? [limitedRow('edit', 'Edit', limit, edit)] : []),
    ...(ask ? [limitedRow('ask', 'Ask somebody', limit, ask)] : []),
    limitedRow('delete', 'Delete', limit, remove),
    ...(copyLink ? [{ kind: 'action' as const, id: 'link', label: 'Link to comment', run: copyLink }] : []),
  ]
}

/** A question's line under its words, and More's row that gives a comment one (`catchUp/AskFields.tsx`, fetched with the answers). */
export function useAsk(comment: RangeComment, limit: string | null, open: boolean) {
  const [asking, setAsking] = useState(false)
  const mayAsk = useMayAsk()
  const asked = Boolean(comment.for || comment.by)
  return {
    ask: !mayAsk || asked || comment.verdict || comment.state !== 'open' ? undefined : () => setAsking(true),
    line:
      asked || asking ? (
        <Suspense fallback={null}>
          <AskedLine comment={comment} edits={limit === null && comment.state === 'open' && (open || asking)} focus={asking} />
        </Suspense>
      ) : null,
  }
}

export interface CommentCardProps {
  comment: RangeComment
  picked: boolean
  onPick: (id: string) => void
  /**
   * Let go of the comment: its Reply field's Cancel. A press away and Escape let go too, read
   * by the page for every home at once (`commentRelease.ts`).
   */
  onRelease?: () => void
  /**
   * Whether this card holds the Reply field once picked. The comment has two homes, its card
   * in the margin and its row in the Comments tab, and one Reply field on screen: it stands in
   * the home the writer last picked the comment in, and the other shows the thread without it
   * (the comments record's Differences row for rows 20, 21 and 35).
   */
  replyHere?: boolean
  /**
   * The address a link to this comment opens the project at (row 19), in a shared project.
   * Null in a writer's own project, which has no address to give.
   */
  linkTo?: string | null
  /** Show the words the comment was left on: a comment whose words were deleted, in the Comments tab. */
  showQuote?: boolean
}

export function CommentCard({ comment, picked, onPick, onRelease, replyHere = true, linkTo = null, showQuote = false }: CommentCardProps) {
  const { editRangeComment, resolveRangeComment, reopenRangeComment, removeRangeComment, mayChangeComment, liveRole, liveWithoutAccount } = useStudio()
  // A commenter changes only their own comments and a viewer none (ADR 0236 §1.8): the
  // controls stay, unavailable, with the reason on hover.
  const limit = mayChangeComment(comment) ? null : commentChangeLimit(liveRole, liveWithoutAccount)
  // Anyone who may comment may reply; a viewer sees Reply greyed with the reason; someone with
  // no account sees "Sign in to comment" in the field's place (S-13).
  const replyLimit = roleLimit(liveRole, 'comment')
  const signInFirst = liveWithoutAccount && replyLimit === null
  const [editing, setEditing] = useState(false)
  const { copy, notCopied } = useLinkToComment(linkTo)
  const { ask, line } = useAsk(comment, limit, picked)
  const more = threadRows(limit, copy, comment.verdict ? null : () => setEditing(true), () => removeRangeComment(comment.id), ask)
  const replies = comment.replies ?? []
  return (
    <article
      className={cn('ed-comment', picked && 'is-picked')}
      dir={sideOf([comment.body])}
      data-comment-id={comment.id}
      tabIndex={-1}
      aria-label={commentSubject(comment)}
      onFocus={() => onPick(comment.id)}
    >
      <CommentHead author={comment.author} createdAt={comment.createdAt} when={commentWhen(comment)}>
        {comment.verdict?.said === 'approved' ? null : comment.state === 'open' ? (
          <CommentAction limit={limit} label="Resolve" run={() => resolveRangeComment(comment.id)} />
        ) : (
          <CommentAction limit={limit} label="Re-open" run={() => reopenRangeComment(comment.id)} />
        )}
        <MoreMenu items={more} />
      </CommentHead>
      {notCopied}
      {showQuote && (
        <q className="w-meta ed-comment-quote" {...autoDir(comment.anchor.quote)}>
          {comment.anchor.quote}
        </q>
      )}
      <EditableText body={comment.body} editing={editing} onSave={(text) => editRangeComment(comment.id, text)} onClose={() => setEditing(false)} />
      {line}
      {replies.length > 0 && (
        <ol className="ed-comment-replies">
          {replies.map((reply) => (
            <ReplyItem key={reply.id} commentId={comment.id} reply={reply} />
          ))}
        </ol>
      )}
      {/* The Reply field opens once the card is picked (row 20: "Click the comment. Click
          Reply and type your reply."), in the one home that holds it (`replyHere`); a
          resolved thread is closed to replies (Steps 7). */}
      {picked &&
        replyHere &&
        comment.state === 'open' &&
        (signInFirst ? <SignInToComment /> : replyLimit === null ? <ReplyForm comment={comment} onCancel={onRelease} /> : <CommentAction limit={replyLimit} label="Reply" run={() => {}} />)}
    </article>
  )
}
