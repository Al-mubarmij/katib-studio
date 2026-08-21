/**
 * The scroll-spy's arithmetic, kept pure so it can be tested — jsdom has no
 * IntersectionObserver and no layout, so the only honest test is of the logic
 * itself (HANDOFF working constraint 7: assert the invariant, not the outcome).
 *
 * The defect this shape exists to close: an IntersectionObserver callback reports
 * only the entries whose intersection CHANGED, not everything currently
 * intersecting. The first implementation reduced over the callback's own entries —
 * so a section leaving the band as the only change produced an empty list and a
 * stale answer that never updated again, and a lower section entering while a
 * higher one still sat in the band produced "topmost among the changes", which is
 * the wrong section. Found live on 2026-08-21, the day the restored tree highlight
 * made the answer visible on screen for the first time (it had been feeding the
 * Inspector's fallback silently since f477e6f split it from selection).
 */

/** Fold one callback's changes into the set of currently-intersecting section ids. */
export function spyUpdate(
  intersecting: Set<string>,
  changes: Iterable<{ id: string | null; isIntersecting: boolean }>,
): void {
  for (const change of changes) {
    if (!change.id) continue
    if (change.isIntersecting) intersecting.add(change.id)
    else intersecting.delete(change.id)
  }
}

/**
 * The topmost currently-intersecting section, by its live position — measured at
 * answer time, never remembered from the entry that announced it, because the
 * announcement's geometry is stale the moment the next scroll frame lands.
 * Null when nothing intersects; the caller keeps its previous answer then, which
 * reads as "the nearest section" across a momentary gap between sections.
 */
export function spyTopmost(
  intersecting: ReadonlySet<string>,
  topOf: (id: string) => number,
): string | null {
  let best: string | null = null
  let bestTop = Infinity
  for (const id of intersecting) {
    const top = topOf(id)
    if (top < bestTop) {
      bestTop = top
      best = id
    }
  }
  return best
}
