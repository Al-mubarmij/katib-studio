import {
  PRINT_SHEET_CLASS,
  blocksPrintHtml,
  manuscriptPrintHtml,
  fileNamed,
  type ManuscriptBlock,
  type ManuscriptNoteOptions,
  type StudioDocument,
} from '@katib/core'

/**
 * PRINT THE SCRIPT — the whole of `File > Export > PDF (.pdf)` (ADR 0143).
 *
 * Precedent: MDN's own "Printing" guide — `window.print()` plus an `@media print`
 * stylesheet is the mechanism every browser ships, and "Save as PDF" is a print-driver
 * capability the browser exposes rather than something a page can produce. Checked in
 * `docs/studio/research/script-export-pdf-word.md` §b, alongside the measured reason
 * every client-side PDF library was refused (each weighs a serious fraction of the
 * studio's entire entry budget; a stylesheet weighs nothing).
 *
 * The honest limit, stated here because a writer will meet it: the studio does not own
 * the final step. The print dialog is the operating system's, the writer chooses "Save
 * as PDF" in it, and the page cannot know — or report — what they chose. What the page
 * CAN do it does: it renders exactly the manuscript (not whichever lens happens to be
 * open), it states each block's direction, and it offers a sensible filename.
 */

/** The one sheet element's id, so a second print can never leave two behind. */
export const PRINT_SHEET_ID = 'katib-print-sheet'

/**
 * If a browser never fires `afterprint`, the sheet and the swapped title would sit
 * there forever. Two minutes is far longer than any dialog and short enough that a
 * writer who left one open does not come back to a wrong tab title.
 */
const CLEANUP_FALLBACK_MS = 120_000

/**
 * `options` carries the note the writer left for the next person, when the project's
 * hand-off recipe declares one (ADR 0209), and `fileTitle` the title as typed, where `doc` shows its
 * numbers another way (ADR 0257 VD-19). `view` stays last: it is the test's injection
 * seam, not something a caller in the app ever passes.
 */
export function printScript(
  doc: StudioDocument,
  options: ManuscriptNoteOptions & { fileTitle?: string } = {},
  view: Window = window,
): void {
  // `manuscriptPrintHtml` escapes every character of the writer's text through core's
  // own `escapeHtml` — the same function every file this studio hands somebody goes
  // through — so this string is markup the studio built, not text a writer typed.
  printSheet(manuscriptPrintHtml(doc, options), options.fileTitle ?? doc.title, view)
}

/** Print another sheet of the same blocks, a prep sheet's (ADR 0257 VD-20), as a file of this name.
 *  It stands in the studio's own page, which is in English. */
export function printBlocks(blocks: readonly ManuscriptBlock[], title: string): void {
  printSheet(blocksPrintHtml(blocks, 'en'), title, window)
}

/** The sheet itself, for markup the studio made: a set list is laid out by its own (`sets/printList.ts`). */
export function printSheet(html: string, title: string, view: Window): void {
  const page = view.document

  // A previous print that was somehow not cleaned up must not produce two sheets.
  page.getElementById(PRINT_SHEET_ID)?.remove()

  const sheet = page.createElement('div')
  sheet.id = PRINT_SHEET_ID
  sheet.className = PRINT_SHEET_CLASS
  sheet.innerHTML = html
  page.body.appendChild(sheet)

  // Chrome, Edge and Safari all offer `document.title` as the suggested filename in the
  // print dialog's Save-as-PDF step, so the file lands named after the script rather
  // than after the app. Restored the moment printing is over.
  const previousTitle = page.title
  page.title = fileNamed(title, '.pdf').slice(0, -4)

  // One record rather than two `let`s: `cleanUp` has to be able to cancel the very
  // timer that would otherwise call it, and the timer cannot exist until `cleanUp`
  // does. A field the closure reads at call time settles that without a forward
  // reference to a binding that is not yet initialised.
  const run: { done: boolean; fallback?: ReturnType<Window['setTimeout']> } = { done: false }
  const cleanUp = () => {
    if (run.done) return
    run.done = true
    view.removeEventListener('afterprint', cleanUp)
    if (run.fallback !== undefined) view.clearTimeout(run.fallback)
    page.title = previousTitle
    sheet.remove()
  }

  view.addEventListener('afterprint', cleanUp)
  run.fallback = view.setTimeout(cleanUp, CLEANUP_FALLBACK_MS)
  view.print()
}
