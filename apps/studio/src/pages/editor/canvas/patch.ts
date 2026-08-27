/**
 * Bringing an OUTSIDE change into the page without throwing the writer's cursor away
 * (ADR 0014, stage 3).
 *
 * Stages 1–2 did the simple, always-correct thing: any change that did not come from the
 * canvas rebuilt the whole page from the document. Correct, and unusable — adding a
 * section, replacing a word from the find bar or dragging a row in the binder all threw
 * the caret back to the top, because every paragraph on the page was a brand-new node.
 *
 * So this file works out the SMALLEST set of moves that turns the page on screen into the
 * document that just arrived, section by section:
 *
 *   · a section whose title or body changed  → only that section's nodes are replaced
 *   · a section that is gone                 → only it is deleted
 *   · a section that is new                  → only it is inserted, in its place
 *   · sections that merely moved             → only the ones that actually moved are moved
 *                                              (the longest run that is already in the
 *                                              right order is left alone)
 *   · nothing changed                        → no transaction at all
 *
 * THE CARET RULE. The caret is put back exactly where it was whenever its own section
 * came through the change UNTOUCHED — including when that section merely moved, which is
 * the binder-drag case. If the caret's section had its words REWRITTEN, we do not pretend
 * to know where the writer meant to be inside words they did not type — but the caret
 * still stays in that section, parked at the start of the words that arrived (ADR 0140).
 * If the section is GONE, the editor's ordinary position mapping decides where it lands.
 *
 * That middle case used to be left to the mapping too, and it was wrong in a way a
 * writer felt: replacing a whole body maps the caret onto the END of the replaced range,
 * which is not a text position, so ProseMirror's `Selection.near` searched FORWARD and
 * dropped the caret into the NEXT section's heading. The Inspector's selection follows
 * the caret, so choosing a take re-aimed every selection-driven card at a section nobody
 * had asked for — the "switching takes throws the section out of focus" defect. Neither
 * precedent for alternate versions moves the writer out of the unit they are editing
 * (research/alternate-versions-and-takes-across-tools.md), so neither does this.
 *
 * THE FALLBACK. Some changes are not worth patching: nothing on the page survives (a
 * restored version of a different draft), the ids cannot be trusted (blank or repeated),
 * or so much moved that we would be rebuilding most of the page anyway. Those say
 * `rebuild`, and the caller re-parses the page in one go — the stage-1 behaviour, kept
 * deliberately as the safe floor.
 *
 * The planner is PURE — plain data in, a list of moves out — so every rule above is
 * proved by tests rather than by clicking around. The builder below turns that list into
 * ONE ProseMirror transaction.
 */
import { sameTextMarks, type TextMark } from '@katib/core'
import { Fragment, type Node as PMNode } from 'prosemirror-model'
import { TextSelection, type EditorState, type Transaction } from 'prosemirror-state'
import { attrString } from './schema'
import {
  bodyParagraphs,
  docToProse,
  sectionNode,
  textOrNull,
  type CanvasSectionInput,
  type CanvasSnapshot,
  type DocToProseOptions,
} from './sync'

/**
 * The transaction meta that says "this change came from OUTSIDE the canvas". The editor
 * uses it to keep such a change out of its own undo history and to not push it straight
 * back at the studio it just came from. See `useProseCanvas.ts`.
 */
export const SYNC_META = 'katib.canvasSync'

/** What the document looks like coming in. `StudioDocument` satisfies it as-is. */
export interface PatchSource {
  title: string
  sections: readonly CanvasSectionInput[]
}

/** One move. Everything the builder needs is on the op — it looks nothing else up. */
export type CanvasPatchOp =
  | { kind: 'title'; text: string }
  | { kind: 'heading'; id: string; text: string; marker: string; role: string }
  | { kind: 'body'; id: string; body: string; marks: readonly TextMark[] }
  | { kind: 'remove'; id: string }
  /** `after` is the id this section must follow, or null for "first, under the title". */
  | { kind: 'insert'; section: CanvasSectionInput; marker: string; after: string | null }
  | { kind: 'move'; id: string; after: string | null }

export interface CanvasPatch {
  /** The moves, in the order they must be applied. Empty when nothing changed. */
  ops: readonly CanvasPatchOp[]
  /** True when patching is not worth it — the caller re-parses the whole page instead. */
  rebuild: boolean
  /** Sections whose WORDS changed (or vanished): the caret cannot be trusted in these. */
  touched: ReadonlySet<string>
  /** The document that arrived, kept for the rebuild path. */
  next: PatchSource
}

/**
 * How much structural churn is still worth patching. Past this the page is mostly being
 * rebuilt anyway, and one clean re-parse is both cheaper and easier to reason about. Four
 * is the floor so a small page (where half of two sections is one) is never re-parsed for
 * an ordinary add-and-reorder.
 */
const MIN_CHURN_ALLOWANCE = 4
const churnAllowance = (sections: number): number =>
  Math.max(MIN_CHURN_ALLOWANCE, Math.ceil(sections / 2))

/** Are all the ids present and distinct? Anything else, and the diff cannot be trusted. */
function idsAreSound(ids: readonly string[]): boolean {
  if (ids.some((id) => !id)) return false
  return new Set(ids).size === ids.length
}

/**
 * The longest run of ids that is already in the right order — everything else is what
 * actually moved. A plain longest-common-subsequence, so dragging ONE row in the binder
 * produces exactly ONE move instead of shuffling everything below it.
 */
export function stableRun(before: readonly string[], after: readonly string[]): Set<string> {
  const n = before.length
  const m = after.length
  // table[i][j] = length of the longest common run of before[i…] and after[j…]
  const table: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0))
  for (let i = n - 1; i >= 0; i -= 1) {
    const row = table[i]
    const nextRow = table[i + 1]
    if (!row || !nextRow) continue
    for (let j = m - 1; j >= 0; j -= 1) {
      row[j] =
        before[i] === after[j]
          ? (nextRow[j + 1] ?? 0) + 1
          : Math.max(nextRow[j] ?? 0, row[j + 1] ?? 0)
    }
  }
  const keep = new Set<string>()
  let i = 0
  let j = 0
  while (i < n && j < m) {
    const here = before[i]
    if (here !== undefined && here === after[j]) {
      keep.add(here)
      i += 1
      j += 1
    } else if ((table[i + 1]?.[j] ?? 0) >= (table[i]?.[j + 1] ?? 0)) {
      i += 1
    } else {
      j += 1
    }
  }
  return keep
}

/**
 * Work out the smallest set of moves that turns `prev` (the page as it stands) into
 * `next` (the document that arrived).
 */
export function planCanvasPatch(
  prev: CanvasSnapshot,
  next: PatchSource,
  opts: DocToProseOptions = {},
): CanvasPatch {
  const ops: CanvasPatchOp[] = []
  const touched = new Set<string>()
  const rebuild = (): CanvasPatch => ({ ops: [], rebuild: true, touched, next })

  const nextIds = next.sections.map((s) => s.id)
  const prevIds = prev.sections.map((s) => s.id)
  // The schema insists on at least one section, and untrustworthy ids would move the
  // wrong words: both are the re-parse's job, not the patcher's.
  if (next.sections.length === 0) return rebuild()
  if (!idsAreSound(nextIds) || !idsAreSound(prevIds)) return rebuild()

  const prevById = new Map(prev.sections.map((s) => [s.id, s]))
  const nextIdSet = new Set(nextIds)
  const survivors = prevIds.filter((id) => nextIdSet.has(id))
  // Nothing on the page survives, so there is no caret worth saving and no node worth
  // keeping — a re-parse is the cheaper way to say the same thing.
  if (survivors.length === 0) return rebuild()

  const markerFor = (section: CanvasSectionInput): string =>
    opts.marker?.({ role: section.role, title: section.title }) ?? ''

  if (prev.title !== next.title) ops.push({ kind: 'title', text: next.title })

  // ---- what changed inside the sections that are still here -----------------
  for (const section of next.sections) {
    const before = prevById.get(section.id)
    if (!before) continue
    const marker = markerFor(section)
    const role = section.role ?? ''
    if (before.title !== section.title || before.marker !== marker || before.role !== role) {
      ops.push({ kind: 'heading', id: section.id, text: section.title, marker, role })
      touched.add(section.id)
    }
    // The FORMATTING is part of what a paragraph renders (ADR 0035), so a mark change
    // with no text change is still a body op: same string, different marks, one rebuild
    // of that section's paragraphs. `sameTextMarks` normalises both sides first, so two
    // lists that mean the same thing never produce a patch.
    const marks = section.marks ?? []
    if (before.body !== section.body || !sameTextMarks(before.marks, marks, section.body)) {
      ops.push({ kind: 'body', id: section.id, body: section.body, marks })
      touched.add(section.id)
    }
  }

  // ---- what left ------------------------------------------------------------
  let churn = 0
  for (const id of prevIds) {
    if (nextIdSet.has(id)) continue
    ops.push({ kind: 'remove', id })
    touched.add(id)
    churn += 1
  }

  // ---- what arrived, and what merely moved ----------------------------------
  // Walked in the NEW order, so every op's `after` names a section that is already in
  // its final place by the time the op runs.
  const keep = stableRun(
    survivors,
    nextIds.filter((id) => prevById.has(id)),
  )
  next.sections.forEach((section, index) => {
    const after = index > 0 ? (nextIds[index - 1] ?? null) : null
    if (!prevById.has(section.id)) {
      ops.push({ kind: 'insert', section, marker: markerFor(section), after })
      churn += 1
    } else if (!keep.has(section.id)) {
      ops.push({ kind: 'move', id: section.id, after })
      churn += 1
    }
  })

  if (churn > churnAllowance(next.sections.length)) return rebuild()
  return { ops, rebuild: false, touched, next }
}

/** Can the caret be put back exactly where it was after this patch? */
export function caretSurvives(patch: CanvasPatch, sectionId: string | null): boolean {
  if (sectionId === null || patch.rebuild || patch.touched.has(sectionId)) return false
  return patch.next.sections.some((s) => s.id === sectionId)
}

/**
 * The weaker promise, for the case `caretSurvives` refuses (ADR 0140): the section is
 * still here, but its words were replaced from outside — a take swapped in, a section
 * restored, a find-and-replace over this one body. The exact offset is not worth
 * keeping; the SECTION is, because everything selection-driven in the studio reads the
 * caret's section, and letting it drift into the neighbour moves the writer's whole
 * Inspector to a section they never picked.
 */
export function caretStaysInSection(patch: CanvasPatch, sectionId: string | null): boolean {
  if (sectionId === null || patch.rebuild || !patch.touched.has(sectionId)) return false
  return patch.next.sections.some((s) => s.id === sectionId)
}

// ---- turning the plan into one transaction --------------------------------

interface Found {
  node: PMNode
  pos: number
}

/** Where a section sits in the document right now, or null if it is not there. */
function findSection(doc: PMNode, id: string): Found | null {
  const hits: Found[] = []
  doc.forEach((node, offset) => {
    if (hits.length === 0 && node.type.name === 'section' && attrString(node, 'id') === id) {
      hits.push({ node, pos: offset })
    }
  })
  return hits[0] ?? null
}

/** Which section a position is inside, and where that section starts. */
function sectionAt(doc: PMNode, pos: number): { id: string; start: number } | null {
  const $pos = doc.resolve(Math.max(0, Math.min(pos, doc.content.size)))
  for (let depth = $pos.depth; depth > 0; depth -= 1) {
    const node = $pos.node(depth)
    if (node.type.name === 'section') {
      return { id: attrString(node, 'id'), start: $pos.before(depth) }
    }
  }
  return null
}

/** The selection, remembered as offsets INSIDE one section so a move cannot lose it. */
interface CaretHold {
  id: string
  from: number
  to: number
}

function holdCaret(state: EditorState): CaretHold | null {
  const { from, to } = state.selection
  const head = sectionAt(state.doc, from)
  const tail = sectionAt(state.doc, to)
  if (!head || !tail || !head.id || head.id !== tail.id) return null
  return { id: head.id, from: from - head.start, to: to - head.start }
}

const clamp = (n: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, n))

function restoreCaret(tr: Transaction, hold: CaretHold): void {
  const found = findSection(tr.doc, hold.id)
  if (!found) return
  const lo = found.pos + 1
  const hi = found.pos + found.node.nodeSize - 1
  const from = clamp(found.pos + hold.from, lo, hi)
  const to = clamp(found.pos + hold.to, from, hi)
  tr.setSelection(TextSelection.between(tr.doc.resolve(from), tr.doc.resolve(to)))
}

/**
 * Park the caret at the start of a section's new words (ADR 0140) — the answer for a
 * section whose body was rewritten from outside. Deliberately collapsed and at the
 * beginning: an offset carried over from words that no longer exist would be a guess,
 * and the first line is where a reader of a freshly-swapped version starts anyway.
 *
 * NO `scrollIntoView`. The change came from a panel, so the page must not lurch under a
 * writer who is looking somewhere else — the same restraint `restoreCaret` keeps.
 */
function parkCaretInSection(tr: Transaction, sectionId: string): void {
  const found = findSection(tr.doc, sectionId)
  if (!found) return
  // Past the heading, into the first paragraph of the body.
  const at = found.pos + 1 + found.node.child(0).nodeSize + 1
  const limit = found.pos + found.node.nodeSize - 1
  tr.setSelection(TextSelection.near(tr.doc.resolve(clamp(at, found.pos + 1, limit)), 1))
}

/** Right after the section named, or right under the title when nothing is named. */
function insertPos(doc: PMNode, after: string | null): number {
  if (after === null) return doc.child(0).nodeSize
  const found = findSection(doc, after)
  return found ? found.pos + found.node.nodeSize : doc.content.size
}

function buildSection(section: CanvasSectionInput, marker: string): PMNode {
  return sectionNode(section, { marker: () => marker })
}

/**
 * Turn a plan into ONE transaction, or null when there is nothing to do.
 *
 * Every op re-finds its own section in the transaction's CURRENT document, so the ops
 * can be applied one after another without any position arithmetic between them.
 *
 * The transaction is marked twice over: `addToHistory: false`, because the canvas's undo
 * history holds what the writer did INSIDE the canvas and nothing else (the studio's own
 * history already holds this change — see ADR 0014 stage 3), and `SYNC_META`, so the
 * editor does not push a change it was just handed straight back out again.
 */
export function buildCanvasPatch(
  state: EditorState,
  patch: CanvasPatch,
  opts: DocToProseOptions = {},
): Transaction | null {
  const tr = state.tr

  if (patch.rebuild) {
    tr.replaceWith(0, state.doc.content.size, docToProse(patch.next, opts).content)
    return tr.docChanged ? tr.setMeta('addToHistory', false).setMeta(SYNC_META, true) : null
  }

  if (patch.ops.length === 0) return null

  const hold = holdCaret(state)
  const keepCaret = hold ? caretSurvives(patch, hold.id) : false

  for (const op of patch.ops) {
    if (op.kind === 'title') {
      const title = tr.doc.child(0)
      tr.replaceWith(1, title.nodeSize - 1, textOrNull(op.text) ?? Fragment.empty)
      continue
    }

    if (op.kind === 'insert') {
      tr.insert(insertPos(tr.doc, op.after), buildSection(op.section, op.marker))
      continue
    }

    const found = findSection(tr.doc, op.id)
    if (!found) continue

    switch (op.kind) {
      case 'heading': {
        const headingPos = found.pos + 1
        const heading = found.node.child(0)
        if (heading.textContent !== op.text) {
          tr.replaceWith(
            headingPos + 1,
            headingPos + heading.nodeSize - 1,
            textOrNull(op.text) ?? Fragment.empty,
          )
        }
        if (attrString(heading, 'marker') !== op.marker) {
          tr.setNodeMarkup(headingPos, undefined, { marker: op.marker })
        }
        if (attrString(found.node, 'role') !== op.role) {
          tr.setNodeMarkup(found.pos, undefined, { id: op.id, role: op.role })
        }
        break
      }
      case 'body': {
        const from = found.pos + 1 + found.node.child(0).nodeSize
        const to = found.pos + 1 + found.node.content.size
        tr.replaceWith(from, to, bodyParagraphs(op.body, op.marks))
        break
      }
      case 'remove':
        tr.delete(found.pos, found.pos + found.node.nodeSize)
        break
      case 'move': {
        // The node itself is reused, so the words (and therefore the caret's offsets
        // inside them) come through the move untouched.
        const moved = found.node
        tr.delete(found.pos, found.pos + moved.nodeSize)
        tr.insert(insertPos(tr.doc, op.after), moved)
        break
      }
    }
  }

  if (!tr.docChanged) return null
  if (keepCaret && hold) restoreCaret(tr, hold)
  else if (hold && caretStaysInSection(patch, hold.id)) parkCaretInSection(tr, hold.id)
  return tr.setMeta('addToHistory', false).setMeta(SYNC_META, true)
}
