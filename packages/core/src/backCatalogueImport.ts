/**
 * Pure preparation for a small, honest import of writing that already exists. Browser
 * file reading and persistence belong above core; this module only turns already-read
 * content into a fresh StudioDocument or a factual per-file failure.
 *
 * THE ONE IMPORT ROUTE (ADR 0174). `.txt` and Markdown arrive here as text. A Word
 * file arrives as BLOCKS, because reading OOXML needs a ZIP reader and an XML parser,
 * which are platform APIs and belong above core beside the Word encoder they mirror
 * (`apps/studio/src/shared/importDocx.ts`). What both branches share is this module:
 * one set of failure words, one shape of result, one `importRecord` — so a writer sees
 * the same panel and the same sentences whichever kind of file they picked.
 */
import { isDefaultProject } from './project'
import { type Section, type StudioDocument } from './document'
import { normaliseTextMarks, type TextMark, type TextRun } from './textMarks'

export type BackCatalogueSourceFormat = 'txt' | 'markdown' | 'docx'

export type BackCatalogueImportFailure =
  | 'unsupported-file'
  | 'unreadable-file'
  | 'empty-file'

export interface BackCatalogueTextFile {
  filename: string
  text: string
}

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

export interface BackCatalogueImportChoices {
  formatId: string
  projectId: string
  importedAt: string
}

export interface PrepareBackCatalogueOptions extends BackCatalogueImportChoices {
  newId: () => string
}

export interface PreparedBackCatalogueDocument {
  kind: 'prepared'
  filename: string
  document: StudioDocument
}

export interface RejectedBackCatalogueFile {
  kind: 'rejected'
  filename: string
  reason: BackCatalogueImportFailure
}

export type BackCataloguePreparation = PreparedBackCatalogueDocument | RejectedBackCatalogueFile

export function backCatalogueFailureMessage(reason: BackCatalogueImportFailure): string {
  switch (reason) {
    case 'unsupported-file':
      return 'Not a .txt, Markdown or Word (.docx) file.'
    case 'unreadable-file':
      return 'Could not read this file.'
    case 'empty-file':
      return 'The file is empty.'
  }
}

function sourceFormatFor(filename: string): BackCatalogueSourceFormat | null {
  const lower = filename.toLowerCase()
  if (lower.endsWith('.txt')) return 'txt'
  if (lower.endsWith('.md') || lower.endsWith('.markdown')) return 'markdown'
  if (lower.endsWith('.docx')) return 'docx'
  return null
}

/** True for a name this route reads at all — the file input's `accept` list, in code. */
export function isImportableFilename(filename: string): boolean {
  return sourceFormatFor(filename) !== null
}

/** The filename is a fallback title only; no filename metadata is inferred. */
export function backCatalogueTitleFromFilename(filename: string): string {
  const leaf = filename.replace(/^.*[\\/]/, '')
  const base = leaf.replace(/\.(?:txt|md|markdown|docx)$/iu, '').trim()
  return base || 'Untitled import'
}

function markdownSections(text: string, fallbackTitle: string, newId: () => string): { title: string; sections: Section[] } {
  const lines = text.split(/\r?\n/u)
  const h1Index = lines.findIndex((line) => /^#(?!#)\s+\S/u.test(line))
  const h1 = h1Index === -1 ? undefined : lines[h1Index]?.replace(/^#\s+/u, '').trim()
  const bodyLines = h1Index === -1 ? lines : lines.filter((_, index) => index !== h1Index)
  const h2Indexes = bodyLines
    .map((line, index) => (/^##(?!#)\s+\S/u.test(line) ? index : -1))
    .filter((index) => index !== -1)

  if (h2Indexes.length === 0) {
    return { title: h1 || fallbackTitle, sections: [{ id: newId(), title: h1 || fallbackTitle, body: bodyLines.join('\n') }] }
  }

  const sections: Section[] = []
  const prelude = bodyLines.slice(0, h2Indexes[0]).join('\n')
  if (prelude.trim()) sections.push({ id: newId(), title: h1 || fallbackTitle, body: prelude })
  for (let index = 0; index < h2Indexes.length; index += 1) {
    const at = h2Indexes[index]
    if (at === undefined) continue
    const next = h2Indexes[index + 1] ?? bodyLines.length
    const heading = bodyLines[at]?.replace(/^##\s+/u, '').trim() || fallbackTitle
    sections.push({ id: newId(), title: heading, body: bodyLines.slice(at + 1, next).join('\n') })
  }
  return { title: h1 || fallbackTitle, sections }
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

/** The one document shape both branches produce, so an import records the same facts. */
function importedDocument(
  content: { title: string; sections: Section[] },
  filename: string,
  sourceFormat: BackCatalogueSourceFormat,
  options: PrepareBackCatalogueOptions,
): StudioDocument {
  const document: StudioDocument = {
    id: options.newId(),
    title: content.title,
    formatId: options.formatId,
    status: 'draft',
    sections: content.sections,
    createdAt: options.importedAt,
    updatedAt: options.importedAt,
    importRecord: {
      kind: 'back-catalogue',
      sourceTrail: 'unknown',
      originalFilename: filename,
      sourceFormat,
      importedAt: options.importedAt,
    },
  }
  if (!isDefaultProject(options.projectId)) document.projectId = options.projectId
  return document
}

/**
 * A text file's own sections — the shared piece, so the two things that read a file
 * agree about what its sections ARE.
 *
 * The document import below builds a `StudioDocument` from it. The BRIEF import
 * (`briefImport.ts`, ADR 0182) builds passages from the very same sections, which is
 * why this is exported rather than living inside the one caller: a client's brief and
 * an old script are the same bytes read for two purposes, and a second splitter would
 * be a second answer to "what are this file's sections".
 *
 * Returns null for a filename this route does not read, and for `.docx` — a Word file
 * is not text and its sections come from `sectionsFromBlocks` above.
 */
export function sectionsFromTextFile(
  file: BackCatalogueTextFile,
  newId: () => string,
): { title: string; sections: Section[] } | null {
  const sourceFormat = sourceFormatFor(file.filename)
  if (sourceFormat === null || sourceFormat === 'docx') return null
  const fallbackTitle = backCatalogueTitleFromFilename(file.filename)
  if (sourceFormat === 'txt') {
    return { title: fallbackTitle, sections: [{ id: newId(), title: fallbackTitle, body: file.text }] }
  }
  return markdownSections(file.text, fallbackTitle, newId)
}

/** Prepare one already-read text file. This never performs I/O and never throws for a bad file. */
export function prepareBackCatalogueFile(
  file: BackCatalogueTextFile,
  options: PrepareBackCatalogueOptions,
): BackCataloguePreparation {
  const sourceFormat = sourceFormatFor(file.filename)
  if (sourceFormat === null || sourceFormat === 'docx') {
    // A `.docx` is not text and never reaches this branch: it goes through
    // `prepareBackCatalogueWordFile` below, having been unzipped and parsed above core.
    return { kind: 'rejected', filename: file.filename, reason: 'unsupported-file' }
  }
  if (file.text.trim().length === 0) return { kind: 'rejected', filename: file.filename, reason: 'empty-file' }

  const content = sectionsFromTextFile(file, options.newId)
  if (!content) return { kind: 'rejected', filename: file.filename, reason: 'unsupported-file' }
  return {
    kind: 'prepared',
    filename: file.filename,
    document: importedDocument(content, file.filename, sourceFormat, options),
  }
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

/** Prepare each file independently; a rejected file cannot prevent later preparation. */
export function prepareBackCatalogueBatch(
  files: readonly BackCatalogueTextFile[],
  options: PrepareBackCatalogueOptions,
): BackCataloguePreparation[] {
  return files.map((file) => prepareBackCatalogueFile(file, options))
}
