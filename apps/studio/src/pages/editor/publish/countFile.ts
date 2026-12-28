/**
 * THE COUNT A PIECE RESTS ON, IN ITS FOLDER (ADR 0261): one page, with every count written into the
 * piece's documents, as it stood on its day. It goes with the script, after the sources, whatever the
 * project's type is, so no type's recipe names it; where nothing was counted there is no such row.
 *
 * Fetched once a document that goes holds one (ADR 0129).
 */
import type { MaterialItem, PublishLanguage, PublishMade, PublishRecipe } from '@katib/core'
import { proofPage } from '@katib/core/countProof'
import { COUNT_ITEM, COUNT_ITEM_ARABIC } from '@katib/packs/count'

const FILE = COUNT_ITEM.files[0]!.artifactId

/** The folder's items with the count among them, last of its script's folder. */
export function withCount(recipe: PublishRecipe, arabic: boolean): PublishRecipe {
  const folder = recipe.items.find(({ id }) => id === 'sources-table')?.folder ?? recipe.items[0]?.folder
  if (folder === undefined) return recipe
  const at = recipe.items.findLastIndex((item) => item.folder === folder) + 1
  return { ...recipe, items: recipe.items.toSpliced(at, 0, { ...COUNT_ITEM, ...(arabic && COUNT_ITEM_ARABIC), folder }) }
}

/** What the type made for the folder, and the page of the counts. The same count in two documents of the
 *  project is there once. */
export function withCountFile(made: PublishMade | undefined, proofs: readonly MaterialItem[], name: string, { code, dir }: PublishLanguage): PublishMade {
  const once = proofs.filter(({ body }, at) => proofs.findIndex((other) => other.body === body) === at)
  return { ...made, files: { ...made?.files, [FILE]: proofPage(once, name, { code, dir }) } }
}
