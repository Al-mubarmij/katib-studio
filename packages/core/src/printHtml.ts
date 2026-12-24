/**
 * THE PRINT SHEET'S HTML: a script's blocks, or a prep sheet's (ADR 0257 VD-20), as the fragment the
 * app hands to `window.print()`. Out of `export.ts` so that it comes with the first print or the
 * first folder and not with the start (ADR 0129).
 */
import { langAttr } from './deliveredWords'
import type { StudioDocument } from './document'
import { escapeHtml, inlineMarkStyle, manuscriptBlocks, runsToHtml, type ManuscriptBlock, type ManuscriptBlockKind, type ManuscriptNoteOptions } from './export'

/**
 * The class every print-sheet element is keyed off, and the element each block kind
 * becomes. Declared as data so the stylesheet (`shared/printSheet.css`) and this
 * serializer cannot drift apart, and so a test can read both and compare.
 */
export const PRINT_SHEET_CLASS = 'pr-sheet'
const PRINT_BLOCK_HTML: Record<ManuscriptBlockKind, { tag: string; className: string }> = {
  title: { tag: 'h1', className: 'pr-title' },
  'section-title': { tag: 'h2', className: 'pr-section' },
  paragraph: { tag: 'p', className: 'pr-line' },
  cue: { tag: 'p', className: 'pr-cue' },
  note: { tag: 'p', className: 'pr-note' },
}

/**
 * The manuscript as a print-ready HTML fragment — the body of the sheet the app hands
 * to `window.print()` for the PDF route (ADR 0143).
 *
 * It lives in core, beside the email export, for the same reason that one does: it is a
 * pure string function over the document, so it can be tested exhaustively without a
 * DOM, and there is exactly one place that decides what a printed script looks like.
 *
 * Every block carries an explicit `dir`. That is the whole RTL story for this route:
 * the browser's own bidi algorithm and the studio's already-verified logical CSS do the
 * rest, so an Arabic script prints right-to-left with no new mechanism
 * (`research/rtl-and-localization.md`, `research/rtl-chrome-hardening-and-logical-css.md`).
 * Direction is stated per block rather than left to `dir="auto"` because a paragraph
 * that opens on a digit or a Latin brand name would otherwise be typed LTR inside an
 * otherwise Arabic script — W3C's own recommendation where the direction is known.
 *
 * Text is escaped by `runsToHtml`/`escapeHtml`, exactly as in every other file this
 * studio hands somebody, so the caller may set it as `innerHTML` safely.
 */
export function manuscriptPrintHtml(doc: StudioDocument, options?: ManuscriptNoteOptions): string {
  // The sheet stands in the studio's own page, which is in English.
  return blocksPrintHtml(manuscriptBlocks(doc, options), 'en')
}

/** Blocks as that fragment, in a page of this language: a prep sheet's as well (ADR 0257 VD-20). */
export function blocksPrintHtml(blocks: readonly ManuscriptBlock[], pageLanguage: string): string {
  return blocks
    .map((block) => {
      const { tag, className } = PRINT_BLOCK_HTML[block.kind]
      const dir = block.rtl ? 'rtl' : 'ltr'
      // A single line break inside a paragraph is the writer's own soft break (⇧⏎), and
      // it survives onto paper the same way it survives into the email export.
      const inner = runsToHtml(block.runs, inlineMarkStyle).replace(/\n/g, '<br>')
      const lang = langAttr(block.runs.map((run) => run.text).join(''), pageLanguage, block.lang)
      return `<${tag} class="${className}" dir="${dir}"${lang}>${block.href ? `<a href="${escapeHtml(block.href)}">${inner}</a>` : inner}</${tag}>`
    })
    .join('\n')
}
