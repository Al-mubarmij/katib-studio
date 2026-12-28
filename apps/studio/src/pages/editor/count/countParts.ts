/** What a count brings to the page, whatever its project is (`Format.ownPage`; ADR 0261). */
import type { TypeParts } from '../typeParts'
import { CountVersion } from './CountVersion'
import { CountView } from './CountView'

export const PARTS: TypeParts = {
  views: { 'type.count': { title: 'Count', View: CountView, Version: CountVersion } },
}
