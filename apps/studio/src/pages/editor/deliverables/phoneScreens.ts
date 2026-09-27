/**
 * WHICH DELIVERABLE SCREENS THE PHONE DRAWS ITSELF (ADR 0247 P3A; the phone design's Part 7).
 * Under 600 a deliverable's screen wears its own top bar, its Back and its More, so the
 * editor's document bar stands aside for it. The two screens a later unit builds (on-screen
 * text and quote cards, P3B) show the desk's view under the document's bar until then. Read
 * by the editor page and by the deliverables view, so the two cannot disagree about it.
 */
import { SHORTS_DELIVERABLE_ID } from '@katib/packs'

const PHONE_DELIVERABLE_SCREENS: ReadonlySet<string> = new Set([
  'deliverable.shot-list',
  'deliverable.captions',
  'deliverable.translations',
  'deliverable.pronunciation',
  SHORTS_DELIVERABLE_ID,
  'deliverable.teaser',
  'deliverable.handoff',
])

/** Whether the phone's deliverables draw this screen's bar: the list itself, or a screen built. */
export function phoneDeliverableDrawsBar(activeId: string | null): boolean {
  return activeId === null || PHONE_DELIVERABLE_SCREENS.has(activeId)
}
