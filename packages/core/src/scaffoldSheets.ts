/**
 * Katib core — A TICKED SCAFFOLD SHEET, stored per document (ADR 0192).
 *
 * The half of the copy-scaffold instrument the DOCUMENT needs: which steps of which
 * sheet the writer has ticked, and the two pure operations over them. It is the same
 * checklist the fifteen-step story sheet keeps in `craft.ts` (`doc.beatSheet`), for a
 * catalogue that has more than one sheet in it.
 *
 * WHY IT IS ITS OWN MODULE, apart from the catalogue it belongs to, and this is the
 * whole reason: `StudioProvider` opens the door a tick goes through, and the provider
 * is in the first file a writer downloads. A bundler assigns whole MODULES, so if these
 * three functions sat beside the catalogue, every credit, every step note and both
 * ladders would be downloaded before a writer had opened anything — which is exactly
 * the measurement ADR 0188 made and ADR 0187 §9 acted on. So the catalogue lives in
 * `copyScaffolds.ts`, on its own subpath, reached only by the craft drawer that shows
 * it; and this file, which the entry does need, knows nothing about it.
 *
 * That is why `toggleScaffoldStep` is HANDED the sheet's step order rather than looking
 * it up: looking it up is what would drag the catalogue back in. The caller that ticks
 * a step is the drawer, and the drawer has the sheet in its hand.
 *
 * PURE: every function returns a NEW record, returns the SAME reference on a no-op, and
 * never mutates its input.
 */

/** The narrow shape these operations need of a document — its sheets, and nothing else. */
export interface ScaffoldSheetCarrier {
  scaffoldSheets?: Record<string, string[]>
}

/** Is this step ticked on this document's sheet for this scaffold? */
export function scaffoldStepMarked(
  doc: ScaffoldSheetCarrier,
  scaffoldId: string,
  stepId: string,
): boolean {
  return (doc.scaffoldSheets?.[scaffoldId] ?? []).includes(stepId)
}

/**
 * How many of these steps are ticked. Ids stored by another build are not counted —
 * the same tolerance `markedBeatCount` has, and for the same reason: a sheet a later
 * build added a step to must still read honestly here.
 */
export function markedStepCount(
  doc: ScaffoldSheetCarrier,
  scaffoldId: string,
  stepIds: readonly string[],
): number {
  const marked = new Set(doc.scaffoldSheets?.[scaffoldId] ?? [])
  return stepIds.filter((id) => marked.has(id)).length
}

/**
 * Tick a step, or untick it, storing the sheet in `stepIds` order so a saved sheet
 * reads the same way whatever order the writer ticked in.
 *
 * Residue-free in both directions, the posture `toggleBeat` and `Section.reel` already
 * take: unticking the last step of a sheet removes that sheet, and removing the last
 * sheet removes the whole field — so a document that has been ticked and cleared again
 * is byte-identical to one that never was. Returns the SAME reference (a no-op) for a
 * step the sheet does not have, and never mutates the input.
 */
export function toggleScaffoldStep<T extends ScaffoldSheetCarrier>(
  doc: T,
  scaffoldId: string,
  stepId: string,
  stepIds: readonly string[],
): T {
  if (!stepIds.includes(stepId)) return doc
  const marked = new Set(doc.scaffoldSheets?.[scaffoldId] ?? [])
  if (marked.has(stepId)) marked.delete(stepId)
  else marked.add(stepId)
  const sheets = { ...doc.scaffoldSheets }
  if (marked.size === 0) delete sheets[scaffoldId]
  else sheets[scaffoldId] = stepIds.filter((id) => marked.has(id))
  if (Object.keys(sheets).length === 0) {
    if (doc.scaffoldSheets === undefined) return doc
    const next = { ...doc }
    delete next.scaffoldSheets
    return next
  }
  return { ...doc, scaffoldSheets: sheets }
}
