/**
 * FIND IN PROJECT, for every type of project (ADR 0258 point 13): a view that joins the open type's
 * own at their one seam (`typeParts.ts`), fetched when Edit ▸ Find in project is first pressed.
 */
import type { TypeViewId } from '../projectTreeModel'
import type { TypeParts } from '../typeParts'
import { FindFacts } from './FindFacts'
import { FindView } from './FindView'

export const FIND: TypeViewId = 'type.find'

/** The type's parts, or none, and the view with them. */
export const withFind = (parts: TypeParts | null): TypeParts => ({
  ...parts,
  views: { ...parts?.views, [FIND]: { title: 'Find in project', View: FindView, Facts: FindFacts } },
})
