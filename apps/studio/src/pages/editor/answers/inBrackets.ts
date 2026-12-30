/** What a page that goes by link still has in square brackets, a line for each, in the words of the Hand off page
 *  (ADR 0259 point 9); '' where the type's folder does not look for them, as a video's, whose cues they are. */
import { isolateAuto, projectTypeIdOf, type Project, type StudioDocument } from '@katib/core'
import { wordsInBrackets } from '@katib/core/inBrackets'
import { findPublishRecipe, projectTypeFor } from '@katib/packs'
import { titleOf } from '../find/placeRows'

export function saidInBrackets(pages: readonly StudioDocument[], project: Project | null): string {
  const recipe = project && findPublishRecipe(projectTypeFor(projectTypeIdOf(project)).publishRecipeId)
  if (!recipe?.handoffChecks?.some(({ id }) => id === 'in-brackets')) return ''
  return pages
    .flatMap((page) => {
      const words = wordsInBrackets(page.sections.flatMap(({ title, body }) => [title, body]))
      return words.length > 0 ? [`“${isolateAuto(titleOf(page))}” still has ${words.map((one) => `“${isolateAuto(one)}”`).join(', ')} in it.`] : []
    })
    .join('\n')
}
