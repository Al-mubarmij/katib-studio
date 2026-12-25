import type { TypeParts } from '../typeParts'
import { PartRows, partsPage } from './PartCard'

/** A podcast's own parts of the page (ADR 0238), one line for each unit's. */
export const PARTS: TypeParts = {
  page: partsPage,
  rows: [{ at: 'section', Row: PartRows }],
}
