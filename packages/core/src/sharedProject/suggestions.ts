/**
 * SUGGESTIONS (S-17; ADR 0236 §6; `reference/suggesting-mode-grounding-2026-10-16.md`): Google
 * Docs' Suggesting mode, in a shared project's manuscript. What a person types or deletes while
 * suggesting stays on the page as a suggestion until someone who may edit accepts or rejects it.
 *
 * THE SHAPE (part C §1). Text suggested in carries the `insertion` mark, text suggested out the
 * `deletion` mark (`canvasSchema.ts`), and the blank line after a paragraph carries the
 * paragraph's `split` (a suggested new paragraph) or `join` (a suggestion to take it away). Each
 * holds one value naming its suggestion: the id, the person's account id and name, and the time
 * (`suggestionValue`). Everything with one id is one suggestion: a replacement is a deletion and
 * an insertion with the same id.
 *
 * THE REWRITE (part C §2, `withSuggestChanges` in `@handlewithcare/prosemirror-suggest-changes`,
 * Fidus Writer's `dispatchTransaction`): `suggestTransaction` turns what the page did into the
 * same thing as a suggestion, before it is applied and sent. Deleted text is marked, never
 * removed, unless it is the person's own suggested text, which goes (oXygen's rule, the library's
 * `suggestReplaceStep`); deleting text already marked as deleted does nothing. Typing beside one's
 * own suggestion joins it and keeps its time. A change it cannot express (formatting, a title or
 * a section heading, anything across sections) is not made.
 *
 * THE CHECK (part C §3): `onlySuggestionsBy` is what the server asks of a commenter's steps, and
 * what the rewrite asks first of the page's own change: with that person's suggestions taken out
 * as rejecting them would, the document is the same before and after.
 *
 * THE DOCUMENT AS IT STANDS (part C §4): `withoutSuggestions` is the document with suggestions
 * rejected, which is what everything but the page reads (`sync.ts` reads it the same way).
 *
 * Pure: no DOM, no clock, no network. The server and the studio's shared projects' door import it.
 */
import { Fragment, Mark, Slice, type Node as PMNode } from 'prosemirror-model'
import { TextSelection, type EditorState, type Transaction } from 'prosemirror-state'
import { Mapping, ReplaceStep } from 'prosemirror-transform'
import { canvasSchema, PARAGRAPH_BREAK } from '../canvasSchema'

/** Who a suggestion is by, and when it was made. */
export interface SuggestionMeta {
  id: string
  /** The person's account id. */
  by: string
  /** Their name as it showed when they made it. */
  name: string
  /** ISO time it was first made. */
  at: string
}

/** The person suggesting. */
export interface Suggester {
  id: string
  name: string
}

const INSERTION = canvasSchema.marks.insertion
const DELETION = canvasSchema.marks.deletion
const PARAGRAPH = canvasSchema.nodes.paragraph

/** The value a suggestion's marks and boundaries carry. */
export function suggestionValue(meta: SuggestionMeta): string {
  return JSON.stringify([meta.id, meta.by, meta.name, meta.at])
}

const read = new Map<string, SuggestionMeta | null>()

/** A suggestion's value read back; `null` for anything that is not one. */
export function readSuggestion(value: unknown): SuggestionMeta | null {
  if (typeof value !== 'string' || value === '') return null
  const known = read.get(value)
  if (known !== undefined) return known
  let meta: SuggestionMeta | null = null
  try {
    const parsed: unknown = JSON.parse(value)
    if (Array.isArray(parsed) && parsed.length === 4 && parsed.every((part) => typeof part === 'string') && parsed[0] !== '' && parsed[1] !== '') {
      const [id, by, name, at] = parsed as string[]
      meta = { id: id!, by: by!, name: name!, at: at! }
    }
  } catch {
    meta = null
  }
  if (read.size > 2000) read.clear()
  read.set(value, meta)
  return meta
}

function markValue(mark: Mark): SuggestionMeta | null {
  return readSuggestion(mark.attrs.value)
}

function insertionOf(node: PMNode): SuggestionMeta | null {
  const mark = INSERTION.isInSet(node.marks)
  return mark ? markValue(mark) : null
}

function deletionOf(node: PMNode): SuggestionMeta | null {
  const mark = DELETION.isInSet(node.marks)
  return mark ? markValue(mark) : null
}

/** Whose suggestions a reading takes out: everyone's, or one person's. */
export type SuggestionFilter = (meta: SuggestionMeta) => boolean

const everyone: SuggestionFilter = () => true

/** One person's suggestions. */
export function suggestionsBy(userId: string): SuggestionFilter {
  return (meta) => meta.by === userId
}

/** Inline content with adjacent text of the same marks joined, so two readings compare alike. */
function joinedInline(children: readonly PMNode[]): Fragment {
  const out: PMNode[] = []
  for (const child of children) {
    const last = out[out.length - 1]
    if (last && last.isText && child.isText && Mark.sameSet(last.marks, child.marks)) {
      out[out.length - 1] = canvasSchema.text((last.text ?? '') + (child.text ?? ''), last.marks)
    } else out.push(child)
  }
  return Fragment.fromArray(out)
}

/** A paragraph's inline content with the chosen suggestions rejected. */
function rejectedInline(block: PMNode, who: SuggestionFilter): PMNode[] {
  const kept: PMNode[] = []
  block.forEach((child) => {
    const inserted = insertionOf(child)
    if (inserted && who(inserted)) return
    const deleted = DELETION.isInSet(child.marks)
    const deletedMeta = deleted ? markValue(deleted) : null
    kept.push(deleted && deletedMeta && who(deletedMeta) ? child.mark(deleted.removeFromSet(child.marks)) : child)
  })
  return kept
}

/** A section's paragraphs with the chosen suggestions rejected: their text, and their boundaries. */
function rejectedSection(section: PMNode, who: SuggestionFilter): PMNode {
  const blocks: PMNode[] = []
  // A paragraph whose boundary is being taken out waits here for the one after it.
  let open: { attrs: Record<string, unknown>; content: PMNode[] } | null = null
  section.forEach((block) => {
    if (block.type.name !== 'paragraph') {
      blocks.push(block)
      return
    }
    const content = rejectedInline(block, who)
    const attrs: Record<string, unknown> = { ...block.attrs }
    const join = readSuggestion(attrs.join)
    if (join && who(join)) attrs.join = ''
    const current: { attrs: Record<string, unknown>; content: PMNode[] } = open
      ? { attrs: { ...open.attrs, sep: attrs.sep, split: attrs.split, join: attrs.join }, content: [...open.content, ...content] }
      : { attrs, content }
    const split = readSuggestion(current.attrs.split)
    if (split && who(split)) {
      open = { attrs: { ...current.attrs, split: '' }, content: current.content }
      return
    }
    open = null
    blocks.push(canvasSchema.nodes.paragraph.create(current.attrs, joinedInline(current.content)))
  })
  if (open !== null) {
    const last: { attrs: Record<string, unknown>; content: PMNode[] } = open
    blocks.push(canvasSchema.nodes.paragraph.create({ ...last.attrs, sep: PARAGRAPH_BREAK }, joinedInline(last.content)))
  }
  return section.type.create(section.attrs, blocks)
}

/**
 * A top-level node of the manuscript (the title or a section) with the chosen suggestions
 * rejected: everyone's by default. Only a section's paragraphs hold suggestions; a title or a
 * heading never does, so one that carries a suggestion mark reads with it and compares unequal.
 */
export function withoutSuggestions(node: PMNode, who: SuggestionFilter = everyone): PMNode {
  return node.type.name === 'section' ? rejectedSection(node, who) : node
}

/** The whole manuscript with the chosen suggestions rejected. */
export function documentWithoutSuggestions(doc: PMNode, who: SuggestionFilter = everyone): PMNode {
  const children: PMNode[] = []
  doc.forEach((child) => children.push(withoutSuggestions(child, who)))
  return doc.type.create(doc.attrs, children)
}

/**
 * THE CHECK (part C §3): whether `after` differs from `before` only in `userId`'s own
 * suggestions — added, grown, shrunk or withdrawn — and in nothing else: not the text, not its
 * formatting, not anyone else's suggestion, not a title or a heading. A top-level node the steps
 * did not touch is the very same node, and is not read again.
 */
export function onlySuggestionsBy(before: PMNode, after: PMNode, userId: string): boolean {
  if (before.childCount !== after.childCount) return false
  const who = suggestionsBy(userId)
  for (let i = 0; i < before.childCount; i += 1) {
    const a = before.child(i)
    const b = after.child(i)
    if (a === b) continue
    if (!withoutSuggestions(a, who).eq(withoutSuggestions(b, who))) return false
  }
  return true
}

// ---------------------------------------------------------------------------
// Reading the page's suggestions, for the cards in the margin and the review box
// ---------------------------------------------------------------------------

/** One suggestion on the page, as its card names it. */
export interface PageSuggestion extends SuggestionMeta {
  sectionId: string
  /** What it adds and what it takes away, a new paragraph as `¶`. */
  added: string
  removed: string
  /** Where it stands on the page: its first piece's start and its last piece's end. */
  from: number
  to: number
}

/**
 * Every suggestion on the page, in the order it first appears. A suggestion of another person's
 * deletion over someone's insertion is two suggestions on the same words, each with its card.
 */
export function pageSuggestions(doc: PMNode): PageSuggestion[] {
  const found = new Map<string, PageSuggestion>()
  const note = (meta: SuggestionMeta, sectionId: string, from: number, to: number, piece: { added?: string; removed?: string }) => {
    const known = found.get(meta.id)
    if (!known) {
      found.set(meta.id, { ...meta, sectionId, added: piece.added ?? '', removed: piece.removed ?? '', from, to })
      return
    }
    known.added += piece.added ?? ''
    known.removed += piece.removed ?? ''
    known.from = Math.min(known.from, from)
    known.to = Math.max(known.to, to)
  }
  doc.forEach((section, sectionOffset) => {
    if (section.type.name !== 'section') return
    const sectionId = typeof section.attrs.id === 'string' ? section.attrs.id : ''
    section.forEach((block, blockOffset) => {
      if (block.type.name !== 'paragraph') return
      const start = sectionOffset + 1 + blockOffset + 1
      block.forEach((child, childOffset) => {
        const text = child.isText ? (child.text ?? '') : '\n'
        const from = start + childOffset
        const to = from + child.nodeSize
        const inserted = insertionOf(child)
        if (inserted) note(inserted, sectionId, from, to, { added: text })
        const deleted = deletionOf(child)
        if (deleted) note(deleted, sectionId, from, to, { removed: text })
      })
      const end = start + block.content.size
      const split = readSuggestion(block.attrs.split)
      if (split) note(split, sectionId, end, end, { added: '¶' })
      const join = readSuggestion(block.attrs.join)
      if (join) note(join, sectionId, end, end, { removed: '¶' })
    })
  })
  return [...found.values()]
}

// ---------------------------------------------------------------------------
// Accept and Reject (part C §5): plain edits by someone who may edit
// ---------------------------------------------------------------------------

/**
 * Accepts (`accept`) or rejects every suggestion `ids` names, or all of them when `ids` is
 * `null`, in `tr`: an accepted insertion loses its mark and an accepted deletion's text goes; a
 * rejected insertion's text goes and a rejected deletion loses its mark; a boundary is kept or
 * taken away the same way. One transaction, so Undo takes it back whole.
 */
export function settleSuggestions(tr: Transaction, ids: ReadonlySet<string> | null, accept: boolean): Transaction {
  const chosen = (meta: SuggestionMeta | null): meta is SuggestionMeta => meta !== null && (ids === null || ids.has(meta.id))
  const removals: { from: number; to: number }[] = []
  const joins: number[] = []
  const doc = tr.doc
  doc.descendants((node, pos) => {
    if (node.type.name === 'paragraph') {
      const split = readSuggestion(node.attrs.split)
      const join = readSuggestion(node.attrs.join)
      // The boundary after the paragraph stays (an accepted split, a rejected join: the
      // attribute goes) or goes (a rejected split, an accepted join).
      if (chosen(split)) {
        if (accept) tr.setNodeAttribute(pos, 'split', '')
        else joins.push(pos)
      }
      if (chosen(join)) {
        if (accept) joins.push(pos)
        else tr.setNodeAttribute(pos, 'join', '')
      }
      return true
    }
    if (!node.isInline) return true
    const to = pos + node.nodeSize
    const inserted = INSERTION.isInSet(node.marks)
    if (inserted && chosen(markValue(inserted))) {
      if (accept) tr.removeMark(pos, to, inserted)
      else removals.push({ from: pos, to })
    }
    const deleted = DELETION.isInSet(node.marks)
    if (deleted && chosen(markValue(deleted))) {
      if (accept) removals.push({ from: pos, to })
      else tr.removeMark(pos, to, deleted)
    }
    return false
  })
  applyRemovalsAndJoins(tr, removals, joins)
  return tr
}

/**
 * Removes inline ranges and takes away paragraph boundaries, last first, so each position
 * still stands where it was read. `joins` holds the position of each paragraph whose boundary
 * goes; the joined paragraph keeps its own direction and takes the blank line, and any
 * suggestion on it, that followed the paragraph after it.
 */
function applyRemovalsAndJoins(tr: Transaction, removals: readonly { from: number; to: number }[], joins: readonly number[]): void {
  type Work = { at: number; run: () => void }
  const work: Work[] = []
  for (const range of removals) work.push({ at: range.from, run: () => tr.delete(range.from, range.to) })
  for (const pos of new Set(joins)) {
    work.push({
      at: pos + 0.5,
      run: () => {
        const left = tr.doc.nodeAt(pos)
        if (!left || left.type.name !== 'paragraph') return
        const boundary = pos + left.nodeSize
        const right = tr.doc.nodeAt(boundary)
        if (!right || right.type.name !== 'paragraph') {
          tr.setNodeMarkup(pos, undefined, { ...left.attrs, split: '', join: '' })
          return
        }
        tr.join(boundary)
        tr.setNodeMarkup(pos, undefined, { ...left.attrs, sep: right.attrs.sep, split: right.attrs.split, join: right.attrs.join })
      },
    })
  }
  // Last first. A join at a paragraph's position sorts after the removals inside it that start
  // at the same place, and before everything to its right.
  work.sort((a, b) => b.at - a.at)
  for (const item of work) item.run()
}

// ---------------------------------------------------------------------------
// The rewrite (part C §2)
// ---------------------------------------------------------------------------

interface PlainReplace {
  from: number
  to: number
  slice: Slice
}

/** The one replacement a transaction made of `before`: its own step when it has one, otherwise
 *  the stretch between where the two documents first and last differ. */
function oneReplacement(before: PMNode, tr: Transaction): PlainReplace | null {
  if (tr.steps.length === 1 && tr.steps[0] instanceof ReplaceStep) {
    const step = tr.steps[0] as ReplaceStep & { structure?: boolean }
    return { from: step.from, to: step.to, slice: step.slice }
  }
  if (!tr.steps.every((step) => step instanceof ReplaceStep)) return null
  const start = before.content.findDiffStart(tr.doc.content)
  if (start === null) return null
  const end = before.content.findDiffEnd(tr.doc.content)
  if (!end) return null
  let { a: endA, b: endB } = end
  const overlap = start - Math.min(endA, endB)
  if (overlap > 0) {
    endA += overlap
    endB += overlap
  }
  return { from: start, to: endA, slice: tr.doc.slice(start, endB) }
}

/** The section a position is in, and the paragraph, or `null` outside a section's body text. */
function bodyPlace(doc: PMNode, pos: number): { sectionStart: number } | null {
  const $pos = doc.resolve(pos)
  if ($pos.depth < 2 || $pos.parent.type.name !== 'paragraph' || $pos.node(1).type.name !== 'section') return null
  return { sectionStart: $pos.before(1) }
}

/** The pasted or typed content marked as `value`'s insertion, any suggestion it carried gone. */
function markedSlice(slice: Slice, value: string): Slice {
  const mark = INSERTION.create({ value })
  const mapNode = (node: PMNode): PMNode => {
    if (node.isInline) {
      const marks = node.marks.filter((m) => m.type !== INSERTION && m.type !== DELETION)
      return node.mark(mark.addToSet(marks))
    }
    const children: PMNode[] = []
    node.forEach((child) => children.push(mapNode(child)))
    const attrs = node.type.name === 'paragraph' ? { ...node.attrs, split: '', join: '' } : node.attrs
    return node.type.create(attrs, children, node.marks)
  }
  const children: PMNode[] = []
  slice.content.forEach((child) => children.push(mapNode(child)))
  return new Slice(Fragment.fromArray(children), slice.openStart, slice.openEnd)
}

/** Whether a slice holds only inline content or paragraphs of it. */
function sliceFits(slice: Slice): boolean {
  if (slice.openStart > 1 || slice.openEnd > 1) return false
  let fits = true
  slice.content.forEach((node) => {
    if (!node.isInline && node.type.name !== 'paragraph') fits = false
  })
  return fits
}

/** The value a piece next to `pos` already carries, when it is this person's own suggestion. */
function ownValueNear(doc: PMNode, from: number, to: number, userId: string): string | null {
  const before = doc.resolve(from).nodeBefore
  const after = doc.resolve(to).nodeAfter
  for (const node of [before, after]) {
    if (!node) continue
    for (const mark of node.marks) {
      if (mark.type !== INSERTION && mark.type !== DELETION) continue
      if (markValue(mark)?.by === userId) return mark.attrs.value as string
    }
  }
  return null
}

/** The page's own transaction's meta, carried to the rewritten one (the input it came from). */
function carryMeta(from: Transaction, to: Transaction): void {
  const meta = (from as unknown as { meta?: Record<string, unknown> }).meta
  if (meta) for (const key of Object.keys(meta)) to.setMeta(key, meta[key])
}

/**
 * What the page's transaction `tr` (made from `state`) becomes in Suggesting, by `me` at `now`:
 * `tr` itself when it changes nothing, or changes only `me`'s own suggestions already; the same
 * change as a suggestion; or `null` when it cannot be one, and nothing is made.
 */
export function suggestTransaction(state: EditorState, tr: Transaction, me: Suggester, now: string, newId: () => string): Transaction | null {
  if (!tr.docChanged) return tr
  if (onlySuggestionsBy(state.doc, tr.doc, me.id)) return tr
  const replace = oneReplacement(state.doc, tr)
  if (!replace || !sliceFits(replace.slice)) return null
  const doc = state.doc
  const { from, to } = replace
  const start = bodyPlace(doc, from)
  const end = bodyPlace(doc, to)
  if (!start || !end || start.sectionStart !== end.sectionStart) return null

  const value = ownValueNear(doc, from, to, me.id) ?? suggestionValue({ id: newId(), by: me.id, name: me.name, at: now })
  const out = state.tr
  carryMeta(tr, out)

  // The deletion: own suggested text and own suggested boundaries go; the rest is marked.
  const removals: { from: number; to: number }[] = []
  const joins: number[] = []
  const deletion = DELETION.create({ value })
  doc.nodesBetween(from, to, (node, pos) => {
    if (node.type.name === 'paragraph') {
      const contentEnd = pos + 1 + node.content.size
      const next = doc.resolve(pos).index() + 1
      const hasNext = next < doc.resolve(pos).parent.childCount
      if (hasNext && from <= contentEnd && to >= contentEnd + 2) {
        if (readSuggestion(node.attrs.split)?.by === me.id) joins.push(pos)
        else if (!readSuggestion(node.attrs.join)) out.setNodeAttribute(pos, 'join', value)
      }
      return true
    }
    if (!node.isInline) return true
    const pieceFrom = Math.max(pos, from)
    const pieceTo = Math.min(pos + node.nodeSize, to)
    if (pieceTo <= pieceFrom) return false
    if (insertionOf(node)?.by === me.id) removals.push({ from: pieceFrom, to: pieceTo })
    else if (!DELETION.isInSet(node.marks)) out.addMark(pieceFrom, pieceTo, deletion)
    return false
  })
  applyRemovalsAndJoins(out, removals, joins)

  // The insertion, after what was marked as deleted.
  let caret: number
  if (replace.slice.size > 0) {
    const at = out.mapping.map(to, -1)
    const holder = out.doc.resolve(at).parent
    const holderAttrs = { ...holder.attrs }
    const holderPos = out.doc.resolve(at).before()
    out.replace(at, at, markedSlice(replace.slice, value))
    const map = out.steps.length > 0 ? out.mapping.maps[out.mapping.maps.length - 1]! : null
    let insertedEnd = at
    map?.forEach((_oldStart, _oldEnd, _newStart, newEnd) => {
      insertedEnd = newEnd
    })
    // Each new boundary inside what was put in is this suggestion's split; the paragraph after
    // the last one takes the blank line, and anything on it, the first paragraph had.
    const created: number[] = []
    out.doc.nodesBetween(holderPos, insertedEnd, (node, pos) => {
      if (node.type.name !== 'paragraph') return node.type.name === 'section'
      created.push(pos)
      return false
    })
    if (created.length > 1) {
      for (let i = 0; i < created.length; i += 1) {
        const pos = created[i]!
        const node = out.doc.nodeAt(pos)!
        const last = i === created.length - 1
        out.setNodeMarkup(pos, undefined, last
          ? { ...node.attrs, dir: holderAttrs.dir, sep: holderAttrs.sep, split: holderAttrs.split, join: holderAttrs.join }
          : { ...node.attrs, dir: holderAttrs.dir, sep: PARAGRAPH_BREAK, split: value, join: '' })
      }
    }
    caret = insertedEnd
  } else {
    const was = state.selection
    const backward = was.empty && was.from === to
    caret = backward ? out.mapping.map(from, -1) : out.mapping.map(to, 1)
  }
  out.setSelection(TextSelection.near(out.doc.resolve(Math.min(caret, out.doc.content.size))))
  if (tr.scrolledIntoView) out.scrollIntoView()
  return out
}

/**
 * The page's transaction in Editing, in a shared project. What is typed or pasted never takes a
 * suggestion's mark from the text around it, so an editor's own words are never put down to
 * someone else. And a suggested paragraph boundary stays with its boundary: a plain Enter, a
 * Backspace or a paste across paragraphs leaves the paragraphs it made or joined with plain
 * boundaries, and the last of them keeps the boundary that followed the edit (ProseMirror copies
 * a paragraph's attributes to both halves of a split). Anything else passes as it is.
 */
export function plainTransaction(state: EditorState, tr: Transaction): Transaction {
  if (!tr.docChanged) return tr
  const out = state.tr
  let changed = false
  for (const step of tr.steps) {
    const before = out.doc
    let next = step
    if (step instanceof ReplaceStep && sliceMarked(step.slice)) {
      next = new ReplaceStep(step.from, step.to, new Slice(stripped(step.slice.content), step.slice.openStart, step.slice.openEnd))
      changed = true
    }
    if (out.maybeStep(next).failed) return tr
    if (step instanceof ReplaceStep && keepBoundaries(out, before, step)) changed = true
  }
  if (!changed) return tr
  carryMeta(tr, out)
  out.setSelection(tr.selection.map(out.doc, new Mapping()))
  if (tr.storedMarksSet) out.setStoredMarks(tr.storedMarks)
  if (tr.scrolledIntoView) out.scrollIntoView()
  return out
}

function sliceMarked(slice: Slice): boolean {
  let marked = false
  slice.content.descendants((node) => {
    if (INSERTION.isInSet(node.marks) || DELETION.isInSet(node.marks)) marked = true
    return !marked
  })
  return marked
}

function stripped(content: Fragment): Fragment {
  const children: PMNode[] = []
  content.forEach((node) => {
    children.push(node.isInline ? node.mark(node.marks.filter((m) => m.type !== INSERTION && m.type !== DELETION)) : node.copy(stripped(node.content)))
  })
  return Fragment.fromArray(children)
}

/** After one plain step, the paragraphs it made or joined: plain boundaries, the last keeping the
 *  boundary after the paragraph that held the step's end. Whether anything changed. */
function keepBoundaries(out: Transaction, before: PMNode, step: ReplaceStep): boolean {
  const $from = before.resolve(step.from)
  const $to = before.resolve(step.to)
  if ($to.parent.type !== PARAGRAPH) return false
  let paragraphs = 0
  step.slice.content.forEach((node) => {
    if (node.type === PARAGRAPH) paragraphs += 1
  })
  if ($from.sameParent($to) && paragraphs < 2) return false
  const map = out.mapping.maps[out.mapping.maps.length - 1]!
  const touched: { pos: number; node: PMNode }[] = []
  out.doc.nodesBetween(map.map(step.from, -1), map.map(step.to, 1), (node, pos) => {
    if (node.type === PARAGRAPH) touched.push({ pos, node })
    return node.type !== PARAGRAPH
  })
  let changed = false
  touched.forEach(({ pos, node }, index) => {
    const keep = index === touched.length - 1 ? ($to.parent.attrs as { split: string; join: string }) : { split: '', join: '' }
    if (node.attrs.split === keep.split && node.attrs.join === keep.join) return
    out.setNodeMarkup(pos, undefined, { ...node.attrs, split: keep.split, join: keep.join })
    changed = true
  })
  return changed
}
