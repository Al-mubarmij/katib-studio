/**
 * A WORD FILE'S OWN HALF of the import route — its blocks, and the conversion that turns
 * them into sections.
 *
 * It is a MODULE OF ITS OWN for a measured reason, not a tidiness one. Rollup assigns a
 * whole module to the entry chunk the moment anything in the entry reaches it, and the
 * text half of this route (`prepareBackCatalogueFile`) was entry code — so while the Word
 * conversion sat beside it, every writer downloaded it whether or not they ever opened a
 * `.docx`. Here, the only thing that reaches this file is the lazily-imported reader
 * above core (`apps/studio/src/shared/importDocx.ts`), so it rides in that chunk. It is
 * the same reason `arabicStems.data.ts` is its own module (ADR 0173), and the entry
 * budget (ADR 0129) is why it matters at all. The text half now rides in the same chunk
 * (`apps/studio/src/shared/fileImports.ts`), with only the failure words in the entry
 * (`./backCatalogueFailure`).
 *
 * Everything both halves share — the result shape, the `importRecord` — stays in
 * `./backCatalogueImport`, which this file imports.
 */
import {
  backCatalogueTitleFromFilename,
  importedDocument,
  sourceFormatFor,
  type BackCataloguePreparation,
  type PrepareBackCatalogueOptions,
} from './backCatalogueImport'
import { type Section } from './document'
import { normaliseTextMarks, type TextMark, type TextRun } from './textMarks'

/**
 * ONE paragraph read out of a Word file, already cut into the writer's own formatting
 * runs. The exact inverse of what `manuscriptBlocks` hands the Word encoder (ADR 0143),
 * minus the two facts an import must never take from the file:
 *
 *  · there is no `text`, because a block's words ARE its runs joined — one source, so a
 *    file whose runs and whose flattened text disagreed could not exist here; and
 *  · there is no `rtl`, because direction in this studio is READ FROM THE WORDS
 *    (`documentIsPredominantlyArabic`), never stored. An Arabic paragraph comes back
 *    right-to-left because it is still Arabic, not because the `.docx` said so.
 */
export interface ImportedBlock {
  kind: 'title' | 'section-title' | 'paragraph'
  runs: readonly TextRun[]
}

export interface BackCatalogueWordFile {
  filename: string
  blocks: readonly ImportedBlock[]
}

/**
 * A Word file's blocks as this studio's own sections — the exact inverse of
 * `manuscriptBlocks` (ADR 0174, ADR 0143 §3).
 *
 * The mapping is the shape the manuscript already has, read backwards:
 *
 *  · the **Title** block is the document's title;
 *  · every **Heading** block starts a new section and is its title;
 *  · every other paragraph is a body paragraph of the section it falls in;
 *  · paragraphs before the first heading open a section of their own, titled with the
 *    document's title — the same "prelude" rule `markdownSections` above already uses,
 *    so a headingless Word file and a headingless Markdown file land identically.
 *
 * Paragraphs are joined with a blank line because that is exactly what
 * `bodyParagraphRuns` splits on: `body.split(/(\n\s*\n)/)`. The two functions are each
 * other's inverse by construction, which is what makes the round trip a fact rather
 * than a hope, and `docxRoundTrip.test.ts` proves it on a real `.docx`.
 *
 * Formatting rides along as `TextMark` offsets over the finished body, put through
 * `normaliseTextMarks` for the same reason every other writer of marks does: adjacent
 * runs carrying the same mark become one span, so a document that arrives as forty
 * one-word bold runs is stored as the one bold sentence it reads as.
 */
export function sectionsFromBlocks(
  blocks: readonly ImportedBlock[],
  fallbackTitle: string,
  newId: () => string,
): { title: string; sections: Section[] } {
  const titleBlock = blocks.find((block) => block.kind === 'title' && blockText(block).trim())
  const title = titleBlock ? blockText(titleBlock).trim() : fallbackTitle

  const sections: Section[] = []
  let open: { title: string; paragraphs: { text: string; marks: TextMark[] }[] } | null = null
  const close = () => {
    if (!open) return
    if (open.paragraphs.length === 0 && !open.title.trim()) {
      open = null
      return
    }
    const body = open.paragraphs.map((paragraph) => paragraph.text).join('\n\n')
    const marks: TextMark[] = []
    let at = 0
    for (const paragraph of open.paragraphs) {
      for (const mark of paragraph.marks) marks.push({ ...mark, start: mark.start + at, end: mark.end + at })
      at += paragraph.text.length + 2
    }
    const section: Section = { id: newId(), title: open.title, body }
    const normalised = normaliseTextMarks(marks, body)
    if (normalised.length > 0) section.marks = normalised
    sections.push(section)
    open = null
  }

  for (const block of blocks) {
    if (block.kind === 'title') continue
    if (block.kind === 'section-title') {
      close()
      open = { title: blockText(block).trim() || fallbackTitle, paragraphs: [] }
      continue
    }
    const paragraph = paragraphOf(block)
    if (!paragraph) continue
    if (!open) open = { title, paragraphs: [] }
    open.paragraphs.push(paragraph)
  }
  close()

  if (sections.length === 0) sections.push({ id: newId(), title, body: '' })
  return { title, sections }
}

/** A block's words: its runs joined, which is the only place its text comes from. */
function blockText(block: ImportedBlock): string {
  return block.runs.map((run) => run.text).join('')
}

/** One body paragraph, trimmed the same way `bodyParagraphRuns` trims one. */
function paragraphOf(block: ImportedBlock): { text: string; marks: TextMark[] } | null {
  const raw = blockText(block)
  const text = raw.trim()
  if (!text) return null
  // Trimming moves every offset left by however much whitespace the paragraph opened
  // with, exactly as the forward direction moves them right.
  const lead = raw.length - raw.trimStart().length
  const marks: TextMark[] = []
  let at = 0
  for (const run of block.runs) {
    const start = at - lead
    at += run.text.length
    for (const mark of run.marks) {
      const span: TextMark = { kind: mark.kind, start, end: start + run.text.length }
      if (mark.value !== undefined) span.value = mark.value
      marks.push(span)
    }
  }
  return { text, marks }
}

/**
 * Prepare one already-parsed Word file. Same contract as its text sibling: no I/O, no
 * throw, and a file with nothing in it is REJECTED with the same word rather than
 * imported as an empty document a writer would have to delete.
 */
export function prepareBackCatalogueWordFile(
  file: BackCatalogueWordFile,
  options: PrepareBackCatalogueOptions,
): BackCataloguePreparation {
  if (sourceFormatFor(file.filename) !== 'docx') {
    return { kind: 'rejected', filename: file.filename, reason: 'unsupported-file' }
  }
  if (file.blocks.every((block) => blockText(block).trim().length === 0)) {
    return { kind: 'rejected', filename: file.filename, reason: 'empty-file' }
  }
  const content = sectionsFromBlocks(file.blocks, backCatalogueTitleFromFilename(file.filename), options.newId)
  return {
    kind: 'prepared',
    filename: file.filename,
    document: importedDocument(content, file.filename, 'docx', options),
  }
}
