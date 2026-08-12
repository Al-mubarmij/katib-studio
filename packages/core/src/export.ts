/**
 * Katib core — document export as pure serializers (plain text / markdown).
 *
 * No I/O here: turning the serialized string into a browser download (or a
 * saved file) is wired in the UI layer later. These functions only turn a
 * StudioDocument into a string, and a filename/mime pair to go with it —
 * deterministically, with no side effects.
 */
import { type Section, type StudioDocument } from './document'

export type ExportFormat = 'text' | 'markdown'

export interface ExportedFile {
  filename: string
  mime: string
  content: string
}

/**
 * Plain-text rendering: the document title, then each section as its title
 * (if any) on its own line followed by its body, sections separated by a
 * blank line. A section with no title and no body is skipped entirely; a
 * section with only one of the two renders just that part.
 */
export function toPlainText(doc: StudioDocument): string {
  const blocks = [doc.title, ...doc.sections.map(plainTextSectionBlock).filter(isNonEmpty)]
  return `${blocks.join('\n\n')}\n`
}

function plainTextSectionBlock(section: Section): string | null {
  const title = section.title.trim()
  const body = section.body.trim()
  if (!title && !body) return null
  if (!title) return body
  if (!body) return title
  return `${title}\n${body}`
}

/**
 * Markdown rendering: `# Title`, then each section as `## Section title`
 * followed by its body, blank-line separated. Same empty-section skipping
 * rule as `toPlainText`. Nothing exotic is escaped — the body is passed
 * through as-is.
 */
export function toMarkdown(doc: StudioDocument): string {
  const blocks = [`# ${doc.title}`, ...doc.sections.map(markdownSectionBlock).filter(isNonEmpty)]
  return `${blocks.join('\n\n')}\n`
}

function markdownSectionBlock(section: Section): string | null {
  const title = section.title.trim()
  const body = section.body.trim()
  if (!title && !body) return null
  if (!title) return body
  if (!body) return `## ${title}`
  return `## ${title}\n\n${body}`
}

function isNonEmpty(block: string | null): block is string {
  return block !== null
}

interface ExportFormatInfo {
  extension: string
  mime: string
  serialize: (doc: StudioDocument) => string
}

const EXPORT_FORMATS: Record<ExportFormat, ExportFormatInfo> = {
  text: { extension: 'txt', mime: 'text/plain', serialize: toPlainText },
  markdown: { extension: 'md', mime: 'text/markdown', serialize: toMarkdown },
}

/**
 * Turn a filesystem-safe filename stem out of a document title: lowercase,
 * spaces collapsed to single hyphens, anything that isn't `[a-z0-9-]` is
 * stripped. Falls back to "untitled" when nothing safe survives (empty
 * title, or a title made entirely of unsafe/non-ASCII characters).
 */
function slugify(title: string): string {
  const slug = title
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
  return slug || 'untitled'
}

/**
 * Serialize `doc` in `format` and package it with a ready-to-save filename
 * and mime type. Pure — no download is triggered here.
 */
export function exportDocument(doc: StudioDocument, format: ExportFormat): ExportedFile {
  const info = EXPORT_FORMATS[format]
  return {
    filename: `${slugify(doc.title)}.${info.extension}`,
    mime: info.mime,
    content: info.serialize(doc),
  }
}
