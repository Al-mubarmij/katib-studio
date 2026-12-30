/**
 * A SUGGESTION'S CARD (S-17; ADR 0236 §6), in the margin beside its words, where a comment's
 * card stands (`CommentMargin.tsx`), from the shared project's page (`suggestionBoard.ts`).
 *
 * Precedent: `reference/patterns/suggesting-edits.md`, rows 18 to 26: the suggester's initial
 * and name (row 18) and the time under it (row 19), then what the suggestion does: "Replace:"
 * in bold with the quoted words in italics (row 20), "Add:" (row 21) or "Delete:" (row 22); a
 * tick for Accept (row 23) and a cross for Reject (row 24), each named on hover; and once the
 * card is picked, the Reply field and its button (rows 25, 26). A reply under a suggestion is a
 * comment on it, its thread (`RangeComment.suggestion`), so its replies, its emails and its row
 * in the Comments tab are a comment's. Its Differences: a control this person's role cannot use
 * stays, greyed, with the reason on hover, as a comment's does; a commenter may reject only
 * their own.
 */
import { useState } from 'react'
import type { RangeComment } from '@katib/core'
import { autoDir, cn, sideOf } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { commentChangeLimit } from '@/features/sharing/commentLimits'
import { SignInToComment } from '@/features/sharing/react/SignInToComment'
import { roleLimit } from '@/features/sharing/roleLimits'
import { useSuggestionBoard, type SuggestionCardItem } from '@/features/sharing/suggestionBoard'
import { CheckIcon, CloseIcon } from '@/shared/icons'
import { Tooltip } from '@/shared/Tooltip'
import { CommentAction, CommentCard, CommentHead, commentSubject, EditableText, MoreMenu, ReplyForm, ReplyItem, threadRows, useLinkToComment, type CommentCardProps } from './CommentCard'

/** The card in the margin: a suggestion's, or a comment's. */
export function MarginCard(props: CommentCardProps) {
  return 'suggested' in props.comment ? <SuggestionCard {...props} item={props.comment as SuggestionCardItem} /> : <CommentCard {...props} />
}

/** The words as the card quotes them: without the spaces at either end, which stay on the page
 *  and in the mark; a suggestion of spaces alone is quoted as it is. */
const quoted = (words: string): string => words.trim() || words

/** "Replace: “old” with “new”", "Add: “new”" or "Delete: “old”" (rows 20 to 22). */
export function SuggestionLine({ added: page, removed: gone }: { added: string; removed: string }) {
  const added = quoted(page)
  const removed = quoted(gone)
  if (added && removed) {
    return (
      <p className="w-prose ed-suggestion-line">
        <strong>Replace:</strong> “<em {...autoDir(removed)}>{removed}</em>” with “<em {...autoDir(added)}>{added}</em>”
      </p>
    )
  }
  return (
    <p className="w-prose ed-suggestion-line">
      <strong>{added ? 'Add:' : 'Delete:'}</strong> “<em {...autoDir(added || removed)}>{added || removed}</em>”
    </p>
  )
}

/** The tick or the cross, live, or greyed with the reason on hover. */
function SettleButton({ label, limit, run, children }: { label: 'Accept' | 'Reject'; limit: string | null; run: () => void; children: React.ReactNode }) {
  return (
    <Tooltip label={limit ?? label}>
      <button type="button" className="ed-comment-more ed-suggestion-settle" aria-label={label} aria-disabled={limit !== null || undefined} onClick={limit === null ? run : () => {}}>
        {children}
      </button>
    </Tooltip>
  )
}

function SuggestionCard({ item, picked, onPick, onRelease, replyHere = true, linkTo = null }: CommentCardProps & { item: SuggestionCardItem }) {
  const { activeDocument, liveRole, liveWithoutAccount, mayChangeComment, editRangeComment, removeRangeComment } = useStudio()
  const board = useSuggestionBoard()
  const suggesting = board?.suggesting
  const { suggested } = item
  const thread: RangeComment | undefined = activeDocument?.comments?.find((comment) => comment.suggestion === item.id && comment.state === 'open')
  const [editing, setEditing] = useState(false)
  const { copy, notCopied } = useLinkToComment(linkTo)
  const settleLimit = (accept: boolean): string | null => (suggesting ? suggesting.settleLimit(item.id, accept) : roleLimit(liveRole, 'edit'))
  // As on a comment's card: a viewer sees Reply greyed with the reason, and someone with no
  // account sees "Sign in to comment" in the field's place (S-13).
  const replyLimit = roleLimit(liveRole, 'comment')
  const signInFirst = liveWithoutAccount && replyLimit === null
  const threadLimit = thread && mayChangeComment(thread) ? null : commentChangeLimit(liveRole, liveWithoutAccount)
  const replies = thread?.replies ?? []
  return (
    <article
      className={cn('ed-comment ed-suggestion', picked && 'is-picked')}
      dir={sideOf([suggested.added || suggested.removed])}
      data-comment-id={item.id}
      tabIndex={-1}
      aria-label={commentSubject(item)}
      onFocus={() => onPick(item.id)}
    >
      <CommentHead author={item.author} createdAt={item.createdAt} colour={item.colour}>
        <SettleButton label="Accept" limit={settleLimit(true)} run={() => suggesting?.settle([item.id], true)}>
          <CheckIcon size={16} />
        </SettleButton>
        <SettleButton label="Reject" limit={settleLimit(false)} run={() => suggesting?.settle([item.id], false)}>
          <CloseIcon size={16} />
        </SettleButton>
      </CommentHead>
      <SuggestionLine added={suggested.added} removed={suggested.removed} />
      {thread && (
        <ol className="ed-comment-replies">
          <li className="ed-comment-reply" data-reply-id={thread.id} dir={sideOf([thread.body])}>
            <CommentHead author={thread.author} createdAt={thread.createdAt}>
              <MoreMenu items={threadRows(threadLimit, copy, () => setEditing(true), () => removeRangeComment(thread.id))} />
            </CommentHead>
            {notCopied}
            <EditableText body={thread.body} editing={editing} onSave={(text) => editRangeComment(thread.id, text)} onClose={() => setEditing(false)} />
          </li>
          {replies.map((reply) => (
            <ReplyItem key={reply.id} commentId={thread.id} reply={reply} />
          ))}
        </ol>
      )}
      {picked &&
        replyHere &&
        (signInFirst ? (
          <SignInToComment />
        ) : replyLimit !== null ? (
          <CommentAction limit={replyLimit} label="Reply" run={() => {}} />
        ) : thread ? (
          <ReplyForm comment={thread} onCancel={onRelease} />
        ) : (
          <ReplyForm comment={item} onCancel={onRelease} postTo={(text, mentions) => suggesting?.startThread(item.id, text, mentions)} />
        ))}
    </article>
  )
}
