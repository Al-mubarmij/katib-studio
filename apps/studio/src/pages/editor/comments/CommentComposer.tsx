/**
 * THE BOX FOR A NEW COMMENT (ADR 0237 C-4): beside the selected words, in the margin
 * (`CommentMargin.tsx`), where the card will stand once the comment is posted.
 *
 * Precedent: `reference/patterns/comments-in-a-document.md`, rows 5 to 8 and Steps 1 and 2 —
 * the field beside the words, under the writer's own name and picture (rows 5 and 6); Comment
 * posts it, and Ctrl + Enter or ⌘ + Enter does the same (row 7); Cancel closes the box and
 * keeps nothing (row 8); the box opens with the caret in the field (Steps 1). `@` names one
 * of the project's people through the field's own list (row 22; `MentionField.tsx`). Its
 * "Ask somebody" opens one line, For and By (`patterns/ask-and-catch-up.md`), fetched with its
 * first press; a comment without them is what it was. The record's
 * Differences: row 4, signed out there is no account, so the box shows no name or
 * picture. The field's name is the act's word, Comment: no source read gives a placeholder
 * (row 5), so there is none.
 *
 * The draft is not this box's: it belongs to the words it was typed about and is held in the
 * page's drafts (`commentDrafts.ts`), so a route out that is not Comment or Cancel keeps the
 * typing (F4, C-038). Escape closes an empty box and leaves one holding words open, words and
 * all (the record's Differences row for rows 5, 8, 20 and 21).
 */
import { lazy, Suspense, useLayoutEffect, useRef, type FormEvent, type KeyboardEvent as ReactKeyboardEvent } from 'react'
import type { CommentAuthor } from '@katib/core'
import { fieldDir, Words } from '@katib/ui'
import { initialOf } from '@/features/account/initialOf'
import { useStudio } from '@/features/session/StudioProvider'
import { SignInToComment } from '@/features/sharing/react/SignInToComment'
import { useAutoGrow } from '@/shared/autoGrow'
import { MentionField, mentionsIn } from '../MentionField'
import { holdsWords, useDraft, type CommentDraft, type CommentDrafts } from './commentDrafts'
import { useMayAsk } from './mayAsk'

const AskFields = lazy(() => import('../answers/answerParts').then((m) => ({ default: m.AskFields })))

export interface CommentComposerProps {
  /** What is typed is the page's, kept under this key, so a route out that is not Comment or Cancel
   *  loses nothing (`commentDrafts.ts`). */
  drafts: CommentDrafts
  draftKey: string
  onComment: (text: string, mentions: readonly CommentAuthor[], asked?: CommentDraft['asked']) => void
  onCancel: () => void
}

export function CommentComposer({ drafts, draftKey, onComment, onCancel }: CommentComposerProps) {
  const kept = useDraft(drafts, draftKey)
  const draft = kept?.text ?? ''
  // The people chosen from the field's list so far; the ones still named in the text go with it.
  const chosen = kept?.mentions ?? []
  // Whom it is asked of, by when, once "Ask somebody" has opened its line (ADR 0259 point 7).
  const asked = kept?.asked
  const keep = (change: Partial<CommentDraft>) => drafts.set(draftKey, { text: '', mentions: [], ...drafts.get(draftKey), ...change })
  const cancel = () => {
    drafts.set(draftKey, null)
    onCancel()
  }
  const { liveMe, liveWithoutAccount } = useStudio()
  const mayAsk = useMayAsk()
  const fieldRef = useRef<HTMLTextAreaElement>(null)
  useAutoGrow(fieldRef, [draft])
  // The caret is in the field as the box opens. The box may not stand in its place yet, so the page is not
  // to go after it: `autoFocus` threw it to its top.
  useLayoutEffect(() => fieldRef.current?.focus({ preventScroll: true }), [])
  const post = () => {
    const text = draft.trim()
    if (!text) return
    drafts.set(draftKey, null)
    onComment(text, mentionsIn(text, chosen), asked)
  }
  const submit = (event: FormEvent) => {
    event.preventDefault()
    post()
  }
  const onKeyDown = (event: ReactKeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
      event.preventDefault()
      post()
    } else if (event.key === 'Escape') {
      // An empty box closes on Escape; one holding typed words stays, words and all, until
      // Comment or Cancel (the record's Differences row for rows 5, 8, 20 and 21). The key is
      // the box's either way, so nothing behind it closes instead.
      event.preventDefault()
      if (!holdsWords({ text: draft, mentions: chosen })) cancel()
    }
  }
  // With no account, the box is "Sign in to comment" and Cancel (S-13; tldraw: the comment
  // tool opens the sign-in too). The box opens only for a role that comments (`needs`).
  return (
    <form className="ed-comment ed-comment-compose" onSubmit={submit}>
      {liveMe && !liveWithoutAccount && (
        <header className="ed-comment-head">
          <span className="acct-avatar ed-comment-face" aria-hidden="true">
            {initialOf(liveMe.name)}
          </span>
          <div className="ed-comment-who">
            <Words className="w-value ed-comment-name">{liveMe.name}</Words>
          </div>
        </header>
      )}
      {/* The box opens because the writer just asked for it, and the field is what they
          asked for (Steps 1: "with the caret in the field"). */}
      {liveWithoutAccount ? null : (
        <MentionField ref={fieldRef} className="ed-input" {...fieldDir(draft)} aria-label="Comment" value={draft} onValueChange={(text) => keep({ text })} onMention={(person) => keep({ mentions: [...(drafts.get(draftKey)?.mentions ?? []), person] })} onKeyDown={onKeyDown} />
      )}
      {asked ? (
        <Suspense fallback={null}>
          <AskFields asked={asked} onAsk={(next) => keep({ asked: next })} />
        </Suspense>
      ) : null}
      <div className="ed-comment-buttons">
        {liveWithoutAccount ? (
          <SignInToComment />
        ) : (
          <button type="submit" className="ed-control" disabled={!draft.trim()}>
            Comment
          </button>
        )}
        <button type="button" className="ed-control" onClick={cancel}>
          Cancel
        </button>
        {asked || liveWithoutAccount || !mayAsk ? null : (
          <button type="button" className="ed-control" onClick={() => keep({ asked: chosen[0] ? { for: chosen[0] } : {} })}>
            Ask somebody
          </button>
        )}
      </div>
    </form>
  )
}
