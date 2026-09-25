/**
 * A COMMENT'S REPLIES (S-9; ADR 0236 §1.10), in every project, the writer's own included.
 *
 * Under a comment's own text and its buttons: each reply with its author (in a shared project)
 * and its time, its text, and Remove; then a Reply field, with `@` for the project's people
 * (`MentionField.tsx`). Resolving the comment closes it to new replies and Reopen opens it again;
 * the replies stay. A person changes and removes only their own replies, as with comments
 * (S-6b): the controls stay, unavailable, with the reason on hover.
 *
 * Precedent: Google Docs' comment thread — the replies in order under the comment, each with its
 * author and time, a Reply field at the foot, and resolve closing the whole of it; the owner
 * passed it as the checkpoint's screen 14 (ADR 0236 §6), grounded in part A §10 of
 * `reference/shared-projects-grounding-2026-09-23.md`. The fields and buttons are the comment
 * card's own (`InspectorTab.tsx`'s `CommentCard`).
 */
import { useEffect, useRef, useState, type FormEvent } from 'react'
import type { CommentAuthor, CommentReply, RangeComment } from '@katib/core'
import { Bidi, autoDir } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { OWN_COMMENTS_ONLY, roleLimit } from '@/features/sharing/roleLimits'
import { useAutoGrow } from '@/shared/autoGrow'
import { Tooltip } from '@/shared/Tooltip'
import { MentionField, mentionsIn } from './MentionField'

/** One comment's button: live, or unavailable with the reason on hover (`ProjectBar.tsx`'s
 *  greyed-with-a-reason idiom: `aria-disabled` and the reason in the tooltip). */
export function CommentAction({ limit, label, subject, run }: { limit: string | null; label: string; subject: string; run: () => void }) {
  if (limit === null) {
    return (
      <button type="button" aria-label={`${label} ${subject}`} onClick={run}>
        {label}
      </button>
    )
  }
  return (
    <Tooltip label={limit}>
      <button type="button" aria-label={`${label} ${subject}`} aria-disabled onClick={() => {}}>
        {label}
      </button>
    </Tooltip>
  )
}

/** A reply's time, as the version history shows a time with no day above it. */
function replyTime(iso: string): string {
  return new Date(iso).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
}

function ReplyItem({ commentId, reply, subject }: { commentId: string; reply: CommentReply; subject: string }) {
  const { editCommentReply, removeCommentReply, mayChangeReply, liveRole } = useStudio()
  const limit = mayChangeReply(reply) ? null : (roleLimit(liveRole, 'comment') ?? OWN_COMMENTS_ONLY)
  const [editBody, setEditBody] = useState(reply.body)
  const fieldRef = useRef<HTMLTextAreaElement>(null)
  useEffect(() => {
    setEditBody(reply.body)
  }, [reply.body, reply.updatedAt])
  useAutoGrow(fieldRef, [editBody])

  const commitBody = (): void => {
    if (limit !== null) return
    const trimmed = editBody.trim()
    if (!trimmed) {
      setEditBody(reply.body)
      return
    }
    if (trimmed !== reply.body) editCommentReply(commentId, reply.id, trimmed)
  }

  return (
    <li className="ed-comment-reply" data-reply-id={reply.id}>
      <p className="w-meta ed-comment-status">
        {reply.author && (
          <>
            <Bidi>{reply.author.name}</Bidi>{' · '}
          </>
        )}
        <time dateTime={reply.createdAt}>{replyTime(reply.createdAt)}</time>
      </p>
      <textarea
        ref={fieldRef}
        className="ed-input"
        {...autoDir(editBody)}
        aria-label={`Edit ${subject}`}
        readOnly={limit !== null}
        value={editBody}
        onChange={(event) => setEditBody(event.target.value)}
        onBlur={commitBody}
      />
      <div className="ed-comment-actions">
        <CommentAction limit={limit} label="Remove" subject={subject} run={() => removeCommentReply(commentId, reply.id)} />
      </div>
    </li>
  )
}

export function CommentReplies({ comment, subject }: { comment: RangeComment; subject: string }) {
  const { addCommentReply, liveRole } = useStudio()
  const replies = comment.replies ?? []
  const [draft, setDraft] = useState('')
  const [chosen, setChosen] = useState<CommentAuthor[]>([])
  const fieldRef = useRef<HTMLTextAreaElement>(null)
  useAutoGrow(fieldRef, [draft])
  // Resolving closes it to replies; a viewer adds none (the Edit menu's row says why).
  const mayReply = comment.state === 'open' && roleLimit(liveRole, 'comment') === null

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!draft.trim()) return
    addCommentReply(comment.id, draft, mentionsIn(draft, chosen))
    setDraft('')
    setChosen([])
  }

  return (
    <>
      {replies.length > 0 && (
        <ol className="ed-comment-replies" aria-label={`Replies to ${subject}`}>
          {replies.map((reply, index) => (
            <ReplyItem key={reply.id} commentId={comment.id} reply={reply} subject={`reply ${index + 1} to ${subject}`} />
          ))}
        </ol>
      )}
      {mayReply && (
        <form className="ed-comment-reply-form" onSubmit={submit}>
          <MentionField
            ref={fieldRef}
            className="ed-input"
            {...autoDir(draft)}
            aria-label={`Reply to ${subject}`}
            value={draft}
            onValueChange={setDraft}
            onMention={(person) => setChosen((previous) => [...previous, person])}
          />
          <div className="ed-comment-actions">
            <button type="submit" disabled={!draft.trim()}>
              Reply
            </button>
          </div>
        </form>
      )}
    </>
  )
}
