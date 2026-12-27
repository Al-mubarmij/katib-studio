/**
 * ANSWERS TO A PAGE, for every type of project (ADR 0259 point 3): Approve and Request a change, who
 * answered and what has changed since, and some of the project's pages sent as one link. They join
 * the open type's own parts at its one seam (`typeParts.ts`), fetched once there is somebody to
 * answer, an answer, or a link sent (`EditorPage`).
 *
 * Precedent: `docs/studio/reference/patterns/an-approval.md` (Google Docs' approvals).
 */
import type { TypeParts } from '../typeParts'
import { AnswersCard } from './AnswersCard'
import { commands } from './commands'
import { AnswersOver } from './AnswersOver'
import { answersOnPage } from './page'
import { PictureAnswers } from './PictureAnswers'
import { SectionAnswers } from './SectionAnswers'

/** The type's parts, or none, and the answers with them. */
export const withAnswers = (parts: TypeParts | null): TypeParts => ({
  ...parts,
  Over: AnswersOver,
  Material: PictureAnswers,
  rows: [...(parts?.rows ?? []), { at: 'section-end', Row: SectionAnswers }, { at: 'card', Row: AnswersCard }],
  commands: (acts, studio) => [...(parts?.commands?.(acts, studio) ?? []), ...commands(acts, studio)],
  page: (read) => {
    const own = parts?.page?.(read)
    const mine = answersOnPage(read)
    if (!own || !mine) return own ?? mine
    return { ...own, key: `${own.key}|${mine.key}`, draw: (state) => [...(own.draw?.(state) ?? []), ...mine.draw!(state)] }
  },
})
