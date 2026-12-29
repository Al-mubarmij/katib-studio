/** Where each project type's own parts are, by the type's `partsId`, those of a Format whose page is its
 *  own, by its `ownPage`, and those of one drawn its own way in any project, by its `drawnBy`
 *  (`typeParts.ts`). */
import type { TypeParts } from './typeParts'

const PARTS: Readonly<Record<string, () => Promise<{ PARTS: TypeParts }>>> = {
  notebook: () => import('./notes/notebookParts'),
  campaign: () => import('./calendar/campaignParts'),
  podcast: () => import('./podcast/podcastParts'),
  jokes: () => import('./jokes/jokesParts'),
}
const PAGES: typeof PARTS = {
  count: () => import('./count/countParts'),
  // The gig after it comes with it: a club's basement may have no connection.
  set: () => {
    void import('./gigs/gigParts').catch(() => undefined)
    return import('./sets/setParts')
  },
  gig: () => import('./gigs/gigParts'),
}

const DRAWN: typeof PARTS = {
  note: () => import('./notes/noteParts'),
  post: () => import('./notes/postParts'),
}

/** The type's parts, with the page's views and menu rows among them, and the Format's drawing of it. */
export async function partsOf(partsId: string | undefined, page: string | undefined, drawnBy: string | undefined): Promise<TypeParts> {
  const [type, own, drawn] = await Promise.all([
    partsId === undefined ? undefined : PARTS[partsId]!(),
    page === undefined ? undefined : PAGES[page]!(),
    drawnBy === undefined ? undefined : DRAWN[drawnBy]!(),
  ])
  const parts = type && own ? {
    ...type.PARTS,
    // A page's own list beside it, and what it draws over itself, stand in place of the type's.
    ...own.PARTS,
    views: { ...type.PARTS.views, ...own.PARTS.views },
    commands: (acts, studio) => [...(type.PARTS.commands?.(acts, studio) ?? []), ...(own.PARTS.commands?.(acts, studio) ?? [])],
  } satisfies TypeParts : (type ?? own)?.PARTS
  return { ...parts, ...drawn?.PARTS }
}
