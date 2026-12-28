/** Whose account a post goes out on (ADR 0258 point 19): a creator's, by the page the project has for them, or
 *  the project's own. One whose page is not here is nobody, until Restore. */
import type { StudioDocument } from '@katib/core'
import { creatorOf } from '@katib/core/posts'
import { CREATOR_PAGE } from '@katib/packs/posts'

export interface Creator {
  id: string
  /** Their page's title, or "Untitled". */
  name: string
}
export const isCreatorPage = ({ formatId }: Pick<StudioDocument, 'formatId'>): boolean => formatId === CREATOR_PAGE.id

export const creatorsIn = (job: readonly StudioDocument[]): Creator[] => job.filter(isCreatorPage).map(({ id, title }) => ({ id, name: title.trim() || 'Untitled' }))

export const creatorIn = (creators: readonly Creator[], post: StudioDocument): Creator | null => creators.find(({ id }) => id === creatorOf(post)) ?? null
