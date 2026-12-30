/**
 * WHAT THE START KNOWS OF A TYPE'S HAND-OFF (ADR 0129): that there is one, what a part's Notes are for, and
 * whether a folder is of one document. The video's items and their words are `publishRecipes.ts`'s and arrive with
 * Hand off; another type's recipe arrives whole with its records (`lateTypes.ts`).
 */
import type { PublishRecipe } from '@katib/core'
import { arrivedTypes } from './lateTypes'

export type PublishRecipeHead = Pick<PublishRecipe, 'id' | 'sectionNote' | 'oneDocument' | 'handoffChecks'>
const LONG_VIDEO: PublishRecipeHead = { id: 'publish.long-video' }

/** Strict lookup. An unknown or absent id means this project has nothing to publish. */
export const findPublishRecipe = (id: string | null | undefined): PublishRecipeHead | undefined =>
  id === LONG_VIDEO.id ? LONG_VIDEO : id ? arrivedTypes().find(({ recipe }) => recipe?.id === id)?.recipe : undefined
