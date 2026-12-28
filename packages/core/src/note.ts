/**
 * A NOTE'S NAME IS ITS FIRST LINE (ADR 0262). It is stored in the document's title, written as the line
 * is, so every list, search, file and version that names a document names a note with nothing of its own.
 */
import type { StudioDocument } from './document'
import { isOnlyItsKind } from './numberedRows'
import { isHomeProject, type Project } from './project'
import type { Format } from './types'

/** The Format of a note. Its record is in the packs. */
export const NOTE_FORMAT_ID = 'format.note'

/** A line is a paragraph, and a paragraph may be a page: a name is as much of it as a list can show. */
const LONGEST = 100

/** The first of these lines with anything in it, cut at a word. */
export function firstLineAsName(lines: Iterable<string>): string {
  for (const line of lines) {
    const words = line.replace(/\s+/g, ' ').trim()
    if (!words) continue
    if (words.length <= LONGEST) return words
    const cut = words.slice(0, LONGEST + 1)
    const at = cut.lastIndexOf(' ')
    return `${(at > 0 ? cut.slice(0, at) : words.slice(0, LONGEST)).trim()}…`
  }
  return ''
}

type Words = Pick<Format, 'plainWords' | 'structureTemplate'> | null | undefined

/** The lines a page is named by, in the order they are asked: a post's own words before what stands
 *  beside them, and a title only where somebody wrote it. */
export function* linesToNameBy(parts: Iterable<{ role?: string; title: string; lines: () => Iterable<string> }>, format: Words): Generator<string> {
  const all = [...parts]
  const words = format?.plainWords
  if (words) for (const part of all) if (part.role === words.role || part.role === words.first) yield* part.lines()
  for (const { role, title, lines } of all) {
    const slot = format?.structureTemplate.find((one) => one.role === role)
    if (!slot || !isOnlyItsKind(title, slot)) yield title
    yield* lines()
  }
}

/** What a document is called when its first line is its name. */
export const nameOfNote = (doc: Pick<StudioDocument, 'sections'>, format?: Words): string =>
  firstLineAsName(linesToNameBy(doc.sections.map(({ role, title, body }) => ({ role, title, lines: () => body.split('\n') })), format))

/** Does its name follow its first line? What is written in the Notebook and has no headings: a note, and
 *  a note turned into a post. Moved to a project it keeps the name it had, for its writer to change. */
export const namedByFirstLine = (format: Pick<Format, 'drawnBy' | 'stages'> | null | undefined, project: Pick<Project, 'metadata'> | null | undefined): boolean =>
  !!format && !!project && (format.drawnBy !== undefined || format.stages !== undefined) && isHomeProject(project)

export const named = <D extends Pick<StudioDocument, 'sections' | 'title'>>(doc: D, format?: Words): D => {
  const title = nameOfNote(doc, format)
  return title === doc.title ? doc : { ...doc, title }
}
