/** Where each project type's own parts are, by the type's `partsId`, and those of a Format whose page
 *  is its own, by its `ownPage` (`typeParts.ts`). */
import type { TypeParts } from './typeParts'

const PARTS: Readonly<Record<string, () => Promise<{ PARTS: TypeParts }>>> = {
  campaign: () => import('./calendar/campaignParts'),
  podcast: () => import('./podcast/podcastParts'),
}
const PAGES: typeof PARTS = {
  count: () => import('./count/countParts'),
}

/** The type's parts, with the page's views and menu rows among them. */
export async function partsOf(partsId: string | undefined, page: string | undefined): Promise<TypeParts> {
  const [type, own] = await Promise.all([partsId === undefined ? undefined : PARTS[partsId]!(), page === undefined ? undefined : PAGES[page]!()])
  if (!type || !own) return (type ?? own)!.PARTS
  return {
    ...type.PARTS,
    views: { ...type.PARTS.views, ...own.PARTS.views },
    commands: (acts, studio) => [...(type.PARTS.commands?.(acts, studio) ?? []), ...(own.PARTS.commands?.(acts, studio) ?? [])],
  }
}
