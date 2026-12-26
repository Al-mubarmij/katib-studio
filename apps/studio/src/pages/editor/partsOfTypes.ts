/** Where each project type's own parts are, by the type's `partsId` (`typeParts.ts`). */
import type { TypeParts } from './typeParts'

const PARTS: Readonly<Record<string, () => Promise<{ PARTS: TypeParts }>>> = {
  campaign: () => import('./calendar/campaignParts'),
  podcast: () => import('./podcast/podcastParts'),
}

export const partsOf = (partsId: string) => PARTS[partsId]!()
