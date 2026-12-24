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
import {
  normaliseTextMarks,
  paragraphSettings,
  paragraphSpanAt,
  readParagraphDirections,
  sameTextMarks,
  textRuns,
  type ParagraphDirectionSpan,
  type TextMark,
  type TextMarkKind,
} from '@katib/core'
import { type Mark as PMMark, type Node as PMNode } from 'prosemirror-model'
import { attrString, boundaryLength, canvasSchema, isSuggested, PARAGRAPH_BREAK } from './schema'

/** What a section looks like going IN (the studio's own Section shape, loosely typed). */
export interface CanvasSectionInput {
  id: string
  role?: string
  title: string
  body: string
  /** The writer's formatting, as spans over `body` (ADR 0035). Absent means none. */
  marks?: readonly TextMark[]
  /**
   * The paragraphs the writer set something on (ADR 0175, VD-18), as spans over `body`.
   * Absent means every paragraph infers its own direction.
   */
  paragraphDirections?: readonly ParagraphDirectionSpan[]
}

/** What a section looks like coming OUT — exactly the fields the provider can patch. */
export interface CanvasSection {
  id: string
  title: string
  body: string
  /**
   * The formatting spans this section came back holding. Always present (possibly
   * empty), because the canvas is the one place that KNOWS where every span landed
   * after a keystroke — a body pushed out without its marks would make the provider
   * fall back to the conservative remap (ADR 0035 §5) for an edit nothing had to guess
   * about.
   */
  marks: TextMark[]
  /**
   * The per-paragraph directions this section came back holding (ADR 0175). Always
   * present, possibly empty, for the same reason `marks` is: the canvas is the one place
   * that knows which paragraph each override ended up on after a split, a join or a
   * paste, and a body pushed out without them would hand every set paragraph back to the
   * browser's guess.
   */
  paragraphDirections: ParagraphDirectionSpan[]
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

/**
 * The inline content of one paragraph: the writer's formatting applied as real
 * ProseMirror marks, and every lone `\n` turned into a `hardBreak` node (ADR 0036 §4).
 *
 * `offset` is where this chunk starts inside the stored body, because the marks are
 * recorded against the WHOLE body and a chunk is a slice of it.
 */
export function paragraphContent(
  text: string,
  marks: readonly TextMark[],
  offset: number,
): PMNode[] {
  const { nodes, marks: markTypes } = canvasSchema
  const local = marks
    .map((mark) => ({ ...mark, start: mark.start - offset, end: mark.end - offset }))
    .filter((mark) => mark.end > 0 && mark.start < text.length)
  const out: PMNode[] = []
  for (const run of textRuns(text, local)) {
    const applied = run.marks
      .map((mark) => {
        const type = markTypes[mark.kind]
        if (!type) return null
        return mark.value === undefined ? type.create() : type.create({ value: mark.value })
      })
      .filter((mark): mark is PMMark => mark !== null)
    // A soft break is a NODE, not a character: the browser collapses a `\n` inside a
    // <p>, so storing it as text would render as a space and the writer's break would
    // vanish on the way to the screen while still sitting in the file.
    const pieces = run.text.split('\n')
    pieces.forEach((piece, index) => {
      // The break CARRIES the run's marks. It has to: the `\n` is one character of the
      // stored body, so a mark covering "one\ntwo" covers that character too — and a
      // break with no marks read back as two spans with a hole where the newline was,
      // which is a lossy round trip (found by this phase's own canvas test).
      if (index > 0) out.push(nodes.hardBreak.create(null, null, applied))
      if (piece.length > 0) out.push(canvasSchema.text(piece, applied))
    })
  }
  return out
}

/** The paragraph nodes one stored body becomes. Shared by the builder and the patcher. */
export function bodyParagraphs(
  body: string,
  marks: readonly TextMark[] = [],
  directions: readonly ParagraphDirectionSpan[] = [],
): PMNode[] {
  const { nodes } = canvasSchema
  const spans = normaliseTextMarks(marks, body)
  const dirs = readParagraphDirections(directions, body)
  const paragraphs: PMNode[] = []
  let offset = 0
  for (const chunk of splitBody(body)) {
    paragraphs.push(
      nodes.paragraph.create(
        { sep: chunk.sep, ...paragraphSettings({ ...paragraphSpanAt(dirs, offset) }) },
        paragraphContent(chunk.text, spans, offset),
      ),
    )
    offset += chunk.text.length + chunk.sep.length
  }
  return paragraphs
}

/** One whole section, built from the stored shape. Exported for the incremental patch. */
export function sectionNode(section: CanvasSectionInput, opts: DocToProseOptions): PMNode {
  const { nodes } = canvasSchema
  const marker = opts.marker?.({ role: section.role, title: section.title }) ?? ''
  const heading = nodes.heading.create({ marker }, textOrNull(section.title))
  return nodes.section.create({ id: section.id, role: section.role ?? '' }, [
    heading,
    ...bodyParagraphs(section.body, section.marks ?? [], section.paragraphDirections ?? []),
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

/**
 * Read one paragraph's inline content back out as the stored string plus the spans over
 * it — the exact inverse of `paragraphContent`.
 *
 * `node.textContent` cannot be used any more: it returns '' for a `hardBreak`, so a
 * writer's soft break would be silently swallowed on the way back to the file. Every
 * inline child is walked instead, which is also where the marks are read from.
 */
export function readParagraph(node: PMNode, offset: number): { text: string; marks: TextMark[] } {
  let text = ''
  const marks: TextMark[] = []
  node.forEach((child) => {
    // Suggested text is not in the writing until someone accepts it, and the mark on text
    // suggested for removal is no formatting (S-17).
    if (isSuggested(child) || !(child.isText || child.type.name === 'hardBreak')) return
    const piece = child.isText ? (child.text ?? '') : '\n'
    const start = offset + text.length
    for (const mark of child.marks) {
      const kind = mark.type.name as TextMarkKind
      if ((kind as string) === 'deletion') continue
      const value = typeof mark.attrs.value === 'string' ? mark.attrs.value : ''
      marks.push(
        value
          ? { kind, start, end: start + piece.length, value }
          : { kind, start, end: start + piece.length },
      )
    }
    text += piece
  })
  return { text, marks }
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
    const marks: TextMark[] = []
    const directions: ParagraphDirectionSpan[] = []
    let offset = 0
    let split = false
    child.forEach((block) => {
      if (block.type.name === 'heading') {
        heading = block.textContent
        marker = attrString(block, 'marker')
        return
      }
      if (block.type.name !== 'paragraph') return
      const read = readParagraph(block, offset)
      const sep = attrString(block, 'sep') || PARAGRAPH_BREAK
      // After a suggested new paragraph the writing goes on in the paragraph before (S-17).
      if (split) {
        const last = chunks.at(-1)!
        last.text += read.text
        last.sep = sep
      } else chunks.push({ text: read.text, sep })
      split = !!attrString(block, 'split')
      marks.push(...read.marks)
      // One with nothing set is dropped where the spans are read, below.
      directions.push({ start: offset, end: offset + read.text.length, ...paragraphSettings(block.attrs) })
      offset += read.text.length + boundaryLength(block)
    })

    const body = joinBody(chunks)
    sections.push({
      id: attrString(child, 'id'),
      role: attrString(child, 'role'),
      marker,
      title: heading,
      body,
      // Normalised here, once, so two pages that mean the same formatting always
      // fingerprint the same and the echo guard below cannot be tripped by run
      // boundaries the engine happened to split differently.
      marks: normaliseTextMarks(marks, body),
      // Snapped to this body's paragraphs the same way and for the same reason the marks
      // above are normalised: two pages meaning the same directions must fingerprint the
      // same, or the echo guard trips on a boundary the engine drew differently.
      paragraphDirections: readParagraphDirections(directions, body),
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
  return canvasDocFromSnapshot(snapshotProse(pmDoc), opts)
}

/**
 * The provider-facing document derived from an ALREADY-TAKEN snapshot — split out of
 * `proseToSections` (ADR 0153, Unit 3) so a caller that needs both the snapshot and
 * the outgoing document walks the ProseMirror tree ONCE. `dispatchTransaction` used to
 * run `snapshotProse` twice per keystroke over the identical document: once inside
 * `proseToSections`, once for the echo fingerprint.
 */
export function canvasDocFromSnapshot(
  snapshot: CanvasSnapshot,
  opts: ProseToSectionsOptions = {},
): CanvasDoc {
  const mint = opts.mintId ?? (() => crypto.randomUUID())
  return {
    title: snapshot.title,
    sections: snapshot.sections.map((section) => ({
      id: section.id || mint(),
      title: section.title,
      body: section.body,
      marks: section.marks,
      paragraphDirections: section.paragraphDirections,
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
  sections: readonly {
    id: string
    title: string
    body: string
    role?: string
    marks?: readonly TextMark[]
    paragraphDirections?: readonly ParagraphDirectionSpan[]
  }[]
}): string {
  return JSON.stringify([
    doc.title,
    doc.sections.map((s) => [
      s.id,
      s.title,
      s.body,
      s.role ?? '',
      // The MARKS are a rendered field too (ADR 0035). Leaving them out would make a
      // formatting change invisible to the guard — the signature would match, the patch
      // would be skipped, and the page would keep the old emphasis. Exactly the defect
      // the role caused before ADR 0026 put it in here, one field along.
      normaliseTextMarks(s.marks ?? [], s.body),
      // And the per-paragraph DIRECTION is a rendered field too (ADR 0175) — the same
      // argument one line up: a paragraph flipped to rtl changes what the page draws, so
      // a signature blind to it would match, the patch would be skipped, and the writer's
      // press would appear to do nothing.
      readParagraphDirections(s.paragraphDirections ?? [], s.body),
    ]),
  ])
}

/**
 * A cheap, EXACT (not approximate) equivalent of `canvasSignature(a) ===
 * canvasSignature(b)`, without serializing either document (ADR 0153, Unit 3). Field
 * by field, over the SAME set `canvasSignature` fingerprints — title, and per section
 * id/title/body/role/marks — so it can never disagree with the signature it stands in
 * for. KEEP THE TWO FIELD SETS IN STEP: a field added to `canvasSignature` above must
 * be added here in the same edit (the equivalence tests in `sync.test.ts` are the
 * mechanical guard), exactly as `role` once had to be added to the signature itself.
 *
 * Strings compare by `===` — content equality for JS primitives, so a body rebuilt by
 * a different layer still matches. Marks compare by `sameTextMarks` (both sides
 * normalised) because `updateSection` re-normalises the canvas's own already-normalised
 * marks into a NEW array on every round trip — reference equality would never fire for
 * any section carrying real formatting.
 *
 * It only ever answers "definitely unchanged" when it is SURE; any mismatch — a
 * section count, an id, a role — returns false and the caller patches the document in,
 * so a needed patch can never be skipped. It is the page's whole echo guard
 * (`useProseCanvas.ts`); `canvasSignature` stays as the definition it is tested against.
 */
export function canvasSnapshotsMatch(
  a: CanvasSnapshot,
  b: {
    title: string
    sections: readonly {
      id: string
      title: string
      body: string
      role?: string
      marks?: readonly TextMark[]
      paragraphDirections?: readonly ParagraphDirectionSpan[]
    }[]
  },
): boolean {
  if (a.title !== b.title) return false
  if (a.sections.length !== b.sections.length) return false
  for (let i = 0; i < a.sections.length; i += 1) {
    const left = a.sections[i]
    const right = b.sections[i]
    if (!left || !right) return false
    if (left.id !== right.id || left.title !== right.title) return false
    if ((left.role ?? '') !== (right.role ?? '')) return false
    // Kept in step with `canvasSignature`'s own field set, as the comment there insists.
    if (!sameBody(left, right)) return false
  }
  return true
}

/** Do the page and a document hold the same body: its words, their formatting, and each
 *  paragraph's direction, dialect and "Do not check"? */
export function sameBody(left: CanvasSection, right: CanvasSectionInput): boolean {
  return (
    left.body === right.body &&
    sameTextMarks(left.marks, right.marks ?? [], left.body) &&
    JSON.stringify(left.paragraphDirections) === JSON.stringify(readParagraphDirections(right.paragraphDirections ?? [], right.body))
  )
}
