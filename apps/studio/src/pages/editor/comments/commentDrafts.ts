/**
 * TYPED WORDS ARE NEVER LOST (ADR 0237 C-4; the comments record's Differences row for rows 5,
 * 8, 20 and 21). The words a writer has typed into the box for a new comment, or into a comment's
 * Reply field, are held here, apart from the field that shows them, keyed by what they are
 * about: the words chosen for a new comment, or the comment replied to. So a field that
 * unmounts (its card closed, the pick moved to the comment's other home, the card's code
 * arriving late) finds them again, and only Cancel, or posting, throws them away.
 *
 * One store for the page (`EditorPage` provides it); a card rendered outside a page, as in a
 * test, keeps a store of its own. A field reads its own entry through `useDraft`, so a key
 * typed re-renders that field and nothing else (ADR 0153).
 */
import { createContext, useContext, useState, useSyncExternalStore } from 'react'
import type { CommentAuthor, RangeCommentStamp } from '@katib/core'

export interface CommentDraft {
  text: string
  /** The people chosen from the field's "@" list; the ones still named in the text go with it. */
  mentions: readonly CommentAuthor[]
  /** Whom the new comment is asked of and by when, once its line is open (ADR 0259 point 7). */
  asked?: RangeCommentStamp['asked']
}

export interface CommentDrafts {
  get: (key: string) => CommentDraft | undefined
  /** Keep a draft, or with null (or nothing typed and no one chosen) forget it. */
  set: (key: string, draft: CommentDraft | null) => void
  subscribe: (listener: () => void) => () => void
}

export function createCommentDrafts(): CommentDrafts {
  const drafts = new Map<string, CommentDraft>()
  const listeners = new Set<() => void>()
  return {
    get: (key) => drafts.get(key),
    set: (key, draft) => {
      const keep = draft !== null && (draft.text !== '' || draft.mentions.length > 0 || draft.asked !== undefined)
      if (!keep && !drafts.has(key)) return
      if (keep) drafts.set(key, draft)
      else drafts.delete(key)
      for (const listener of listeners) listener()
    },
    subscribe: (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
  }
}

/** The key of a reply being written to a comment. */
export const replyDraftKey = (commentId: string): string => `reply:${commentId}`
/** The key of a new comment being written on chosen words. */
export const composeDraftKey = (selection: { sectionId: string; start: number; end: number }): string =>
  `compose:${selection.sectionId}:${selection.start}:${selection.end}`

/** Whether a draft holds typed words: what a click away and Escape must never throw away. */
export function holdsWords(draft: CommentDraft | undefined): boolean {
  return draft !== undefined && draft.text.trim() !== ''
}

export const CommentDraftsContext = createContext<CommentDrafts | null>(null)

/** The page's drafts, or, outside a page, a store of this component's own. */
export function useCommentDrafts(): CommentDrafts {
  const shared = useContext(CommentDraftsContext)
  const [own] = useState(createCommentDrafts)
  return shared ?? own
}

/** One draft, read so that only a change to it re-renders the reader. */
export function useDraft(drafts: CommentDrafts, key: string | null): CommentDraft | undefined {
  return useSyncExternalStore(drafts.subscribe, () => (key === null ? undefined : drafts.get(key)))
}
