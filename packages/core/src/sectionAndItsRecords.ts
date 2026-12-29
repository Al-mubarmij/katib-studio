/**
 * Katib core: A SECTION TAKEN OFF ITS PAGE WITH EVERYTHING THAT IS KEPT ABOUT IT. A Cut does it, and an
 * Undo that takes back a part that was brought in. Nothing keyed to a section that has gone is left, its
 * birth record included (ADR 0149). A new record kept by section joins this list. Pure.
 */
import {
  removeBreathMarksForSection,
  removeDeliverablesForSection,
  removeHeldBeatsForSection,
  removePassageLinksForSection,
  removeRangeCommentsForSection,
  removeSection,
  removeSectionLink,
  type StudioDocument,
} from './document'
import { removeLinksForSection } from './lineage'

const SWEEPS = [
  removeHeldBeatsForSection,
  removeRangeCommentsForSection,
  removeBreathMarksForSection,
  removeLinksForSection,
  removePassageLinksForSection,
  removeDeliverablesForSection,
  removeSectionLink,
  removeSection,
]

export const removeSectionAndItsRecords = (doc: StudioDocument, sectionId: string): StudioDocument => SWEEPS.reduce((left, sweep) => sweep(left, sectionId), doc)
