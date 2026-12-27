/** Giving an answer in the studio, and why somebody may not (ADR 0259 point 3). */
import type { RangeComment, StudioDocument } from '@katib/core'
import { withAnswer, type AnswerOn, type Said } from '@katib/core/answers'
import { formatFor } from '@katib/packs'
import type { useStudio } from '@/features/session/StudioProvider'
import { roleLimit } from '@/features/sharing/roleLimits'
import { DAY_AND_TIME, DAY_AND_YEAR, when } from '@/shared/when'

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

export const giveAnswer = ({ applyDocumentOperation, liveMe }: Studio, { words, ...answer }: Answer): void =>
  applyDocumentOperation((doc) =>
    withAnswer(doc, { ...answer, ...(words ? { words } : {}), format: formatFor(doc.formatId) }, { commentId: crypto.randomUUID(), anchorId: crypto.randomUUID(), now: new Date().toISOString(), ...(liveMe ? { author: liveMe } : {}) }),
  )

/** "4 Mar, 10:00", with its year once that is not this one. */
export const answeredAt = (iso: string): string =>
  when(iso, new Date(iso).getFullYear() === new Date().getFullYear() ? DAY_AND_TIME : { ...DAY_AND_YEAR, hour: 'numeric', minute: '2-digit' })

/** When, and that it was by link: the name there is one somebody typed, never an account's. */
export const answeredWhen = ({ createdAt, fromSentPage }: RangeComment): string => `${answeredAt(createdAt)}${fromSentPage ? ', by link' : ''}`

export const pictureOf = (doc: StudioDocument, id: string) => doc.materials?.find((material) => material.id === id && material.file?.type.startsWith('image/'))
