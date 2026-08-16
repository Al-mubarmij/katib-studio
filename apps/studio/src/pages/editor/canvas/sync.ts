/**
 * The translation between the two ways of holding the same manuscript (ADR 0014):
 *
 *   docToProse       StudioDocument  →  ProseMirror document   (what the writer sees)
 *   proseToSections  ProseMirror doc →  title + sections       (what gets saved)
 *
 * Everything here is PURE — no React, no editor, no clock — so the round trip can be
 * proved by tests rather than by clicking around.
 *
 * The rules it keeps:
 *  - IDS SURVIVE. A section's id rides in a node attribute and comes back out unchanged,
 *    so the binder, the takes and the saved file keep pointing at the same section.
 *  - NOTHING IS QUIETLY REFORMATTED. A body is one stored string; it is split into
 *    paragraphs on blank lines and joined back with the very same blank runs, so a
 *    writer who left three blank lines still has three blank lines afterwards.
 *  - THE MODEL DOESN'T CHANGE SHAPE. Sections stay `{id, title, body}` strings. The new
 *    canvas is a different way of EDITING the same document, not a new file format.
 */
import { type Node as PMNode } from 'prosemirror-model'
import { attrString, canvasSchema, PARAGRAPH_BREAK } from './schema'

/** What a section looks like going IN (the studio's own Section shape, loosely typed). */
export interface CanvasSectionInput {
  id: string
  role?: string
  title: string
  body: string
}

/** What a section looks like coming OUT — exactly the fields the provider can patch. */
export interface CanvasSection {
  id: string
  title: string
  body: string
}

export interface CanvasDoc {
  title: string
  sections: CanvasSection[]
}

/** One paragraph of a body, plus the exact blank run that separated it from the next. */
export interface BodyChunk {
  text: string
  sep: string
}

/**
 * Cut a stored body into paragraphs on blank lines, remembering each separator so the
 * join below can put the string back exactly as it was. An empty body is ONE empty
 * paragraph — the schema requires at least one, and a blank section should still have a
 * line to type on.
 */
export function splitBody(body: string): BodyChunk[] {
  // The capturing group keeps the separators in the result, so `parts` alternates
  // text, separator, text, separator, … text.
  const parts = body.split(/(\n{2,})/)
  const chunks: BodyChunk[] = []
  for (let i = 0; i < parts.length; i += 2) {
    chunks.push({ text: parts[i] ?? '', sep: parts[i + 1] ?? PARAGRAPH_BREAK })
  }
  return chunks.length > 0 ? chunks : [{ text: '', sep: PARAGRAPH_BREAK }]
}

/** Put the paragraphs back together into the one stored body string. */
export function joinBody(chunks: readonly BodyChunk[]): string {
  let out = ''
  for (let i = 0; i < chunks.length; i += 1) {
    const chunk = chunks[i]
    if (!chunk) continue
    out += chunk.text
    if (i < chunks.length - 1) out += chunk.sep
  }
  return out
}

export interface DocToProseOptions {
  /**
   * The scene marker to print before a section's heading (HOOK, COLD OPEN). Returning
   * an empty string prints none — which is what the caller does when the writer's own
   * title already says the same thing.
   */
  marker?: (section: { role?: string; title: string }) => string
  /** Mints an id for a section that somehow has none. Injected so tests stay deterministic. */
  mintId?: () => string
}

/** A text node, or nothing at all — ProseMirror refuses to make an EMPTY text node. */
export function textOrNull(value: string): PMNode | null {
  return value.length > 0 ? canvasSchema.text(value) : null
}

/** The paragraph nodes one stored body becomes. Shared by the builder and the patcher. */
export function bodyParagraphs(body: string): PMNode[] {
  const { nodes } = canvasSchema
  return splitBody(body).map((chunk) =>
    nodes.paragraph.create({ sep: chunk.sep }, textOrNull(chunk.text)),
  )
}

/** One whole section, built from the stored shape. Exported for the incremental patch. */
export function sectionNode(section: CanvasSectionInput, opts: DocToProseOptions): PMNode {
  const { nodes } = canvasSchema
  const marker = opts.marker?.({ role: section.role, title: section.title }) ?? ''
  const heading = nodes.heading.create({ marker }, textOrNull(section.title))
  return nodes.section.create({ id: section.id, role: section.role ?? '' }, [
    heading,
    ...bodyParagraphs(section.body),
  ])
}

/**
 * Build the editable document from the studio's document.
 *
 * A document with no sections at all still has to be editable, and the schema insists
 * on at least one section — so one blank section is minted for it. (The canvas itself
 * shows the calm "no sections yet" state instead of mounting in that case, so this is a
 * safety net, not the normal path.)
 */
export function docToProse(
  doc: { title: string; sections: readonly CanvasSectionInput[] },
  opts: DocToProseOptions = {},
): PMNode {
  const { nodes } = canvasSchema
  const mint = opts.mintId ?? (() => crypto.randomUUID())
  const list: readonly CanvasSectionInput[] =
    doc.sections.length > 0 ? doc.sections : [{ id: mint(), title: '', body: '' }]
  return nodes.doc.create(null, [
    nodes.title.create(null, textOrNull(doc.title)),
    ...list.map((section) => sectionNode(section, opts)),
  ])
}

export interface ProseToSectionsOptions {
  /** Mints an id for a section the editor produced without one. */
  mintId?: () => string
}

/**
 * What the page on screen currently HOLDS — the same fields the stored document has,
 * plus the two display-only ones (`role`, `marker`) the page was built with.
 *
 * This is what the incremental patch compares an incoming document against (see
 * `patch.ts`): it is read straight off the live page, so it accounts for words the
 * writer has typed that have not been round-tripped yet.
 */
export interface CanvasSnapshotSection extends CanvasSection {
  role: string
  marker: string
}

export interface CanvasSnapshot {
  title: string
  sections: CanvasSnapshotSection[]
}

/** Read the page as it stands, ids and display attributes included, minting nothing. */
export function snapshotProse(pmDoc: PMNode): CanvasSnapshot {
  let title = ''
  const sections: CanvasSnapshotSection[] = []

  pmDoc.forEach((child) => {
    if (child.type.name === 'title') {
      title = child.textContent
      return
    }
    if (child.type.name !== 'section') return

    let heading = ''
    let marker = ''
    const chunks: BodyChunk[] = []
    child.forEach((block) => {
      if (block.type.name === 'heading') {
        heading = block.textContent
        marker = attrString(block, 'marker')
        return
      }
      if (block.type.name !== 'paragraph') return
      chunks.push({
        text: block.textContent,
        sep: attrString(block, 'sep') || PARAGRAPH_BREAK,
      })
    })

    sections.push({
      id: attrString(child, 'id'),
      role: attrString(child, 'role'),
      marker,
      title: heading,
      body: joinBody(chunks),
    })
  })

  return { title, sections }
}

/**
 * Read the editable document back out as the title plus the plain sections the provider
 * knows how to patch. Ids come straight back off the nodes; anything the editor somehow
 * produced without one gets a fresh id rather than being dropped.
 */
export function proseToSections(pmDoc: PMNode, opts: ProseToSectionsOptions = {}): CanvasDoc {
  const mint = opts.mintId ?? (() => crypto.randomUUID())
  const snapshot = snapshotProse(pmDoc)
  return {
    title: snapshot.title,
    sections: snapshot.sections.map((section) => ({
      id: section.id || mint(),
      title: section.title,
      body: section.body,
    })),
  }
}

/**
 * A cheap fingerprint of "the writing", used as the FEEDBACK-LOOP GUARD: after the
 * canvas pushes an edit out, the provider hands the document straight back, and the
 * canvas must recognise its own echo instead of rebuilding itself on top of the writer's
 * cursor. Only the fields the canvas actually renders are in it, so a change to threads,
 * status or materials never disturbs the page.
 *
 * The ROLE is one of those rendered fields: it decides the marker printed beside a
 * heading ("SPONSOR READ"), so leaving it out made a role change invisible to the guard
 * — the signature matched, the patch was skipped, and the page kept the old marker.
 * That could not happen while roles were fixed at creation; it can now that a writer can
 * say what a beat IS (ADR 0026). A section with no role reads as `''`, so nothing about
 * an existing document's fingerprint changes.
 */
export function canvasSignature(doc: {
  title: string
  sections: readonly { id: string; title: string; body: string; role?: string }[]
}): string {
  return JSON.stringify([
    doc.title,
    doc.sections.map((s) => [s.id, s.title, s.body, s.role ?? '']),
  ])
}
