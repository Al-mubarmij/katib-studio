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
 * the same panel and the same sentences whichever kind of file they picked. The Word
 * branch's own conversion sits in `./backCatalogueWordImport`, a separate module so
 * that it rides in the reader's chunk instead of the entry every writer loads.
 */
import { isDefaultProject } from './project'
import { type Section, type StudioDocument } from './document'

export type BackCatalogueSourceFormat = 'txt' | 'markdown' | 'docx'

export type BackCatalogueImportFailure =
  | 'unsupported-file'
  | 'unreadable-file'
  | 'empty-file'

export interface BackCatalogueTextFile {
  filename: string
  text: string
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

export function sourceFormatFor(filename: string): BackCatalogueSourceFormat | null {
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


/** The one document shape both branches produce, so an import records the same facts. */
export function importedDocument(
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
    // `prepareBackCatalogueWordFile` in `./backCatalogueWordImport`, having been
    // unzipped and parsed above core.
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

/** Prepare each file independently; a rejected file cannot prevent later preparation. */
export function prepareBackCatalogueBatch(
  files: readonly BackCatalogueTextFile[],
  options: PrepareBackCatalogueOptions,
): BackCataloguePreparation[] {
  return files.map((file) => prepareBackCatalogueFile(file, options))
}
