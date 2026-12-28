/** Giving an answer in the studio, and why somebody may not (ADR 0259 point 3). */
import type { RangeComment, StudioDocument } from '@katib/core'
import { withAnswer, type AnswerOn, type Said } from '@katib/core/answers'
import { formatFor } from '@katib/packs'
import type { useStudio } from '@/features/session/StudioProvider'
import { roleLimit } from '@/features/sharing/roleLimits'
import { answeredAt } from './answeredAt'
import { keepAnswered, stagesMoved, withStageOfAnswer, type Moved } from './stageOfAnswer'

export { answeredAt }
export type Studio = ReturnType<typeof useStudio>

/** Why this person may not answer here, or null. */
export const answerLimit = ({ liveRole, liveWithoutAccount }: Pick<Studio, 'liveRole' | 'liveWithoutAccount'>): string | null =>
  roleLimit(liveRole, 'comment') ?? (liveWithoutAccount ? 'Sign in to comment.' : null)

/** What somebody answers with, by the page's or a section's words as they are at the press. */
export interface Answer {
  said: Said
  on: AnswerOn
  note?: string
  words?: { sectionId: string; start: number; end: number } | null
}

/** One act and one Undo. An answer to the page whole moves its stage with it (ADR 0258 point 15), and what
 *  came of it is the answer here; one by somebody who may not change the stage waits for a studio that may. */
export function giveAnswer({ applyDocumentOperation, keepVersion, liveMe, liveRole }: Pick<Studio, 'applyDocumentOperation' | 'keepVersion' | 'liveMe' | 'liveRole'>, { words, ...answer }: Answer): Moved | null {
  const stamp = { commentId: crypto.randomUUID(), anchorId: crypto.randomUUID(), now: new Date().toISOString(), ...(liveMe ? { author: liveMe } : {}) }
  const its = ({ id }: RangeComment) => id === stamp.commentId
  const made: { moved?: Moved; now?: StudioDocument } = {}
  applyDocumentOperation((doc) => {
    const next = withAnswer(doc, { ...answer, ...(words ? { words } : {}), format: formatFor(doc.formatId) }, stamp)
    if (next === doc || !('page' in answer.on) || !stagesMoved(doc)) return next
    if (roleLimit(liveRole, 'edit')) return { ...next, comments: next.comments!.map((one) => (its(one) ? { ...one, awaitsStage: true as const } : one)) }
    const staged = withStageOfAnswer(next, new Set([stamp.commentId]))!
    made.moved = staged.moved
    return (made.now = staged.doc)
  })
  if (made.now) keepAnswered(keepVersion, made.now, made.now.comments?.find(its))
  return made.moved ?? null
}

/** When, and that it was by link: the name there is one somebody typed, never an account's. */
export const answeredWhen = ({ createdAt, fromSentPage }: RangeComment): string => `${answeredAt(createdAt)}${fromSentPage ? ', by link' : ''}`

export const pictureOf = (doc: StudioDocument, id: string) => doc.materials?.find((material) => material.id === id && material.file?.type.startsWith('image/'))
