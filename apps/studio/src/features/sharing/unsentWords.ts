/**
 * WORDS THAT CANNOT BE SENT ANY MORE (C9-12; ADR 0259 points 1 and 10). Somebody wrote with no
 * connection, and by the time they were back the page had been taken from them, or their day had
 * passed. The page goes from this device and the server takes nothing of theirs, so what they wrote is
 * put in their own Notebook: a note to a page, with the page's name in its first line.
 *
 * Only the paragraphs they wrote in, and the words of what they added beside them (a comment, a
 * material's). What the page said around them was somebody else's and is no longer theirs to read.
 *
 * Precedent: `reference/patterns/some-pages-until-a-day.md` (Google Drive for desktop puts an edited copy
 * its person may no longer send in their own My Drive).
 */
import type { Node as PMNode } from 'prosemirror-model'
import { createDocument, NOTE_FORMAT_ID, withDefaultProject, type Format, type StudioDocument } from '@katib/core'
import { canvasSchema } from '@katib/core/canvasSchema'
import { SharedProjectClient, type ClientSnapshot, type RecordOp } from '@katib/core/sharedProject'

export interface UnsentPage {
  /** The page's own title; empty where there is no page to name. */
  readonly title: string
  readonly lines: readonly string[]
}

/** What a record holds that nobody wrote as words, or that is somebody else's: the words a comment
 *  stands on, who said it, and the ids and days. */
const NOT_THEIRS = new Set(['id', 'documentId', 'quote', 'anchor', 'author', 'for', 'by', 'at', 'order', 'state', 'kind', 'key', 'type', 'createdAt', 'updatedAt', 'manuscript'])
/** Where one word alone is still what somebody said. */
const SAID = new Set(['body', 'title', 'text', 'words', 'note', 'notes', 'name', 'why', 'condition', 'label'])

function wordsIn(value: unknown, key = ''): string[] {
  if (typeof value === 'string') return value.trim() !== '' && (SAID.has(key) || /\S\s+\S/.test(value)) ? [value.trim()] : []
  if (typeof value !== 'object' || value === null) return []
  return Object.entries(value).flatMap(([name, one]) => (NOT_THEIRS.has(name) ? [] : wordsIn(one, Array.isArray(value) ? key : name)))
}

const wordsOf = (op: RecordOp): string[] => (op.op === 'delete' ? [] : wordsIn(op.properties))
const pageOf = ({ collection, id }: RecordOp): string | null => (id.includes(':') ? id.slice(0, id.indexOf(':')) : collection === 'document' ? id : null)

const titleOf = (doc: PMNode | undefined): string => (doc?.firstChild?.type.name === 'title' ? doc.firstChild.textContent.trim() : '')

function linesOf(doc: PMNode | undefined): string[] {
  const lines: string[] = []
  doc?.descendants((node) => {
    if (!node.isTextblock) return true
    const words = node.textContent.trim()
    if (words !== '') lines.push(words)
    return false
  })
  return lines
}

/** The lines that are not among these, each counted as often as it stands. */
function notAmong(lines: readonly string[], known: readonly string[]): string[] {
  const left = new Map<string, number>()
  for (const line of known) left.set(line, (left.get(line) ?? 0) + 1)
  return lines.filter((line) => {
    const count = left.get(line) ?? 0
    if (count > 0) left.set(line, count - 1)
    return count === 0
  })
}

/** The documents of a device's copy, with this person's own steps in them or without. */
function documentsOf(snapshot: ClientSnapshot, own: boolean): (id: string) => PMNode | undefined {
  const client = new SharedProjectClient({ clientId: own ? snapshot.clientId : `${snapshot.clientId}:read` })
  client.restore({ ...snapshot, outbox: [] })
  return (id) => client.documentState(id)?.doc
}

/** What somebody wrote that has not reached the server, page by page. */
export function unsentWords(snapshot: ClientSnapshot): UnsentPage[] {
  const pages = new Map<string | null, { title: string; lines: string[] }>()
  const on = (page: string | null, title: string, lines: readonly string[]) => {
    if (lines.length === 0) return
    const has = pages.get(page)
    if (has) has.lines.push(...lines)
    else pages.set(page, { title, lines: [...lines] })
  }
  const [with_, without] = [documentsOf(snapshot, true), documentsOf(snapshot, false)]
  for (const { documentId, steps } of snapshot.documents) {
    if (steps.length > 0) on(documentId, titleOf(with_(documentId)), notAmong(linesOf(with_(documentId)), linesOf(without(documentId))))
  }
  for (const frame of snapshot.outbox) {
    if (frame.t === 'add-document') {
      const doc = canvasSchema.nodeFromJSON(frame.doc)
      on(frame.documentId, titleOf(doc), linesOf(doc))
    } else if (frame.t === 'records') {
      for (const op of frame.ops) on(pageOf(op), titleOf(with_(pageOf(op) ?? '')), wordsOf(op))
    }
  }
  return [...pages.values()]
}

/** Notes of them, for the Notebook of this browser, which goes to the account as every note does. */
export function notesOfUnsent(pages: readonly UnsentPage[], project: string, now: string): StudioDocument[] {
  const home = withDefaultProject([])[0]!.id
  const note = { id: NOTE_FORMAT_ID, label: 'Note', structureTemplate: [], drawnBy: 'note' } as unknown as Format
  return pages.map(({ title, lines }) => {
    const first = title || project
    return { ...createDocument(note, { now, title: first, content: { sections: [{ title: '', body: [first, ...lines].join('\n\n') }] } }), projectId: home }
  })
}
