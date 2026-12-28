import type { MaterialFile } from '@katib/core'
import { humanBytes } from '@/shared/download'
import { soundLength } from '@/shared/soundLength'

/**
 * WHAT A KEPT FILE IS: its kind and its size ("PNG image · 240 KB"), the line under a file's
 * name. The name is the row's title, or the page's, so it is said here only where it is not the
 * material's own name any more (a renamed material keeps its file's name; ADR 0244 §1), and a
 * line never says the same name twice (ADR 0247 P2G).
 */

/** Kinds a media type names without its subtype. */
const KINDS: Readonly<Record<string, string>> = {
  'application/pdf': 'PDF document',
  'application/msword': 'Word document',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'Word document',
  'application/rtf': 'Rich text document',
  'text/plain': 'Plain text',
  'text/markdown': 'Markdown text',
  'text/html': 'HTML document',
  'text/csv': 'CSV table',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'Excel workbook',
}

/** The file's kind: from its media type ("PNG image"), else its name's extension ("KTB file"). */
export function fileKind(file: Pick<MaterialFile, 'name' | 'type'>): string | null {
  const known = KINDS[file.type]
  if (known) return known
  const [family, subtype] = file.type.split('/')
  const noun = family === 'image' ? 'image' : family === 'audio' ? 'audio' : family === 'video' ? 'video' : null
  if (noun && subtype) return `${subtype.replace(/^x-/, '').replace(/\+.*$/, '').toUpperCase()} ${noun}`
  const extension = /\.([a-z0-9]{1,5})$/i.exec(file.name)?.[1]
  return extension ? `${extension.toUpperCase()} file` : null
}

/** The facts a file's line shows, in order: its own name when `shownAs` is not it, its kind, a recording's
 *  length, its size. */
export function fileFacts(file: MaterialFile, shownAs?: string): string[] {
  return [shownAs !== undefined && shownAs !== file.name ? file.name : null, fileKind(file), file.seconds === undefined ? null : soundLength(file.seconds), humanBytes(file.size)].filter(
    (fact): fact is string => fact !== null,
  )
}
