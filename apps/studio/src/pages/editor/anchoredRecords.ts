/**
 * A click on stacked marks → the chooser's rows (ADR 0054).
 *
 * When several anchored records share the same words, the canvas reports them all and
 * the page raises the ONE ContextMenu implementation at the pointer, one row per
 * record. This module is the pure middle of that: given the refs the canvas resolved
 * and the open document, produce the rows — each worded exactly as the Findings panel
 * words the same record (`anchoredRecordRowLabel`), because the overlap is
 * disambiguated on the record side and one record must read one way everywhere
 * (`research/annotated-text-interaction.md`: Final Draft counts them in one marker,
 * Confluence shows "the related comment(s)"; no surveyed tool re-words per surface).
 *
 * Pure and window-free on purpose (the house pattern, per `scrollSpy.ts`): jsdom
 * cannot click through ProseMirror, so what a click MEANS is tested here directly.
 */
import { deliverablesOf, type StudioDocument } from '@katib/core'
import { type AnchoredRecordRef } from './canvas/chrome'
import { anchoredRecordRowLabel } from './FindingsPanel'

/** One chooser row: the record it opens, and the Findings-worded line it shows. */
export interface AnchoredChooserRow {
  /** Stable per record — the menu's row key. */
  id: string
  label: string
  record: AnchoredRecordRef
}

/**
 * Resolve each ref to its record's own quote and word the row. A ref whose record is
 * gone (the click raced an undo) is dropped rather than shown as an empty line — the
 * mark it came from is about to vanish with the same render.
 */
export function anchoredChooserRows(
  records: readonly AnchoredRecordRef[],
  document: StudioDocument,
): AnchoredChooserRow[] {
  const deliverables = deliverablesOf(document)
  const rows: AnchoredChooserRow[] = []
  for (const record of records) {
    const quote =
      record.kind === 'comment'
        ? (document.comments ?? []).find((comment) => comment.id === record.id)?.anchor.quote
        : record.kind === 'sourceLink'
          ? (document.passageLinks ?? []).find((link) => link.id === record.id)?.manuscript.quote
          : record.kind === 'screenNote'
            ? (deliverables.screenNotes ?? []).find((note) => note.id === record.id)?.anchor.quote
            : (deliverables.shots ?? []).find((shot) => shot.id === record.id)?.anchor.quote
    if (quote === undefined) continue
    rows.push({
      id: `${record.kind}:${record.id}`,
      label: anchoredRecordRowLabel(record.kind, quote),
      record,
    })
  }
  return rows
}
