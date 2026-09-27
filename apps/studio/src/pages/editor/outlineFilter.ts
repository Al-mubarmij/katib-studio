/**
 * THE OUTLINE'S FILTER ON A PHONE (ADR 0247; the phone design's §6.10): which sections it
 * keeps. The same answer dims the others on the page (`ProseCanvas.tsx`) and hides them in the
 * Outline's list (`OutlineSheet.tsx`), so the list and the page cannot disagree. It stands in
 * for the desk's Skim, Coverage and Shorts lenses and its Keywords filter over the page. The
 * page holds the filter, or null while every section shows ("All sections").
 *
 * The rule is the phone's own code: it reaches the canvas with a heading's small line
 * (`pages/phone/sectionLine.ts`), so the desk never loads it.
 */
import type { Section } from '@katib/core'

/** The marked Shorts, the linked, the bare, or one keyword's. */
export type OutlineFilter = { kind: 'short' } | { kind: 'linked' } | { kind: 'bare' } | { kind: 'keyword'; keyword: string }

/** Whether the filter keeps this section, given how many sources it is linked to. */
export function keptByFilter(filter: OutlineFilter, section: Pick<Section, 'reel' | 'threads'>, sources: number): boolean {
  switch (filter.kind) {
    case 'short':
      return section.reel === true
    case 'linked':
      return sources > 0
    case 'bare':
      return sources === 0
    case 'keyword':
      return (section.threads ?? []).includes(filter.keyword)
  }
}
