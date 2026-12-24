/**
 * A click on stacked marks → the chooser's rows (ADR 0054).
 *
 * When several anchored records share the same words, the canvas reports them all and
 * the page raises the ONE ContextMenu implementation at the pointer, one row per
 * record. This module is the pure middle of that: given the refs the canvas resolved
 * and the open document, produce the rows.
 *
 * A row names the record's OWN KIND, never its Findings category — the owner found why
 * on day one (2026-08-21): an on-screen text and a quote card are both category
 * "Screen notes", so two stacked records read as two identical rows and the chooser
 * could not do the one job it exists for. The kind words come in from the caller so
 * they are the pack's own labels — the same words the menu rows and the tree use —
 * and the composition keeps the Findings voice (the `“…”` quote, the studio's
 * standing em-dash joiner). The quote is display-trimmed: an anchor may store the
 * writer's trailing space, and a menu row ending “word ” reads as a typo.
 *
 * Pure and window-free on purpose (the house pattern, per `scrollSpy.ts`): jsdom
 * cannot click through ProseMirror, so what a click MEANS is tested here directly.
 */
import { deliverablesOf, type StudioDocument } from '@katib/core'
import { type AnchoredRecordRef } from './canvas/chrome'

/** The writer-facing kind words, supplied by the caller from the pack's own labels. */
export interface AnchoredRecordKindLabels {
  comment: string
  sourcePassage: string
  sourceNeed: string
  onScreenText: string
  quoteCard: string
  shotList: string
  doNotTranslate: string
}

/** One chooser row: the record it opens, and the kind-worded line it shows. */
export interface AnchoredChooserRow {
  /** Stable per record — the menu's row key. */
  id: string
  label: string
  record: AnchoredRecordRef
}

/**
 * Resolve each ref to its record's own kind and quote and word the row. A ref whose
 * record is gone (the click raced an undo) is dropped rather than shown as an empty
 * line — the mark it came from is about to vanish with the same render.
 */
export function anchoredChooserRows(
  records: readonly AnchoredRecordRef[],
  document: StudioDocument,
  labels: AnchoredRecordKindLabels,
): AnchoredChooserRow[] {
  const deliverables = deliverablesOf(document)
  const rows: AnchoredChooserRow[] = []
  for (const record of records) {
    let kindLabel: string
    let quote: string | undefined
    if (record.kind === 'comment') {
      kindLabel = labels.comment
      quote = (document.comments ?? []).find((comment) => comment.id === record.id)?.anchor.quote
    } else if (record.kind === 'sourceLink') {
      kindLabel = labels.sourcePassage
      quote = (document.passageLinks ?? []).find((link) => link.id === record.id)?.manuscript
        .quote
    } else if (record.kind === 'sourceNeed') {
      kindLabel = labels.sourceNeed
      quote = document.sections.flatMap((section) => section[`need:${record.id}`] ?? [])[0]?.quote
    } else if (record.kind === 'screenNote') {
      const note = (deliverables.screenNotes ?? []).find((item) => item.id === record.id)
      // The note's own kind decides the word — the whole reason this module names
      // kinds: two screen notes over one range must read as two different things.
      kindLabel = note?.kind === 'quote-card' ? labels.quoteCard : labels.onScreenText
      quote = note?.anchor.quote
    } else if (record.kind === 'shotRow') {
      kindLabel = labels.shotList
      quote = (deliverables.shots ?? []).find((shot) => shot.id === record.id)?.anchor.quote
    } else {
      kindLabel = labels.doNotTranslate
      quote = (deliverables.doNotTranslate ?? []).find((mark) => mark.id === record.id)?.anchor.quote
    }
    if (quote === undefined) continue
    rows.push({
      id: `${record.kind}:${record.id}`,
      label: `${kindLabel} — “${quote.trim()}”`,
      record,
    })
  }
  return rows
}
