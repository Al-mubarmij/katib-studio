/**
 * Pure preparation for a small, honest back-catalogue import. Browser file reading
 * and persistence belong above core; this module only turns already-read text into
 * a fresh StudioDocument or a factual per-file failure.
 */
import { isDefaultProject } from './project'
import { type Section, type StudioDocument } from './document'

export type BackCatalogueSourceFormat = 'txt' | 'markdown'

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
      return 'Not a .txt or Markdown file.'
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
  return null
}

/** The filename is a fallback title only; no filename metadata is inferred. */
export function backCatalogueTitleFromFilename(filename: string): string {
  const leaf = filename.replace(/^.*[\\/]/, '')
  const base = leaf.replace(/\.(?:txt|md|markdown)$/iu, '').trim()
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

/** Prepare one already-read text file. This never performs I/O and never throws for a bad file. */
export function prepareBackCatalogueFile(
  file: BackCatalogueTextFile,
  options: PrepareBackCatalogueOptions,
): BackCataloguePreparation {
  const sourceFormat = sourceFormatFor(file.filename)
  if (!sourceFormat) return { kind: 'rejected', filename: file.filename, reason: 'unsupported-file' }
  if (file.text.trim().length === 0) return { kind: 'rejected', filename: file.filename, reason: 'empty-file' }

  const fallbackTitle = backCatalogueTitleFromFilename(file.filename)
  const content = sourceFormat === 'txt'
    ? { title: fallbackTitle, sections: [{ id: options.newId(), title: fallbackTitle, body: file.text }] }
    : markdownSections(file.text, fallbackTitle, options.newId)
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
      originalFilename: file.filename,
      sourceFormat,
      importedAt: options.importedAt,
    },
  }
  if (!isDefaultProject(options.projectId)) document.projectId = options.projectId
  return { kind: 'prepared', filename: file.filename, document }
}

/** Prepare each file independently; a rejected file cannot prevent later preparation. */
export function prepareBackCatalogueBatch(
  files: readonly BackCatalogueTextFile[],
  options: PrepareBackCatalogueOptions,
): BackCataloguePreparation[] {
  return files.map((file) => prepareBackCatalogueFile(file, options))
}
