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
 *   · a section whose title or body changed  → only the words in it that differ are replaced
 *                                              (`replaceChanged`), so everything a position in
 *                                              the words around them holds comes through: what
 *                                              someone else is typing there, a composition, the
 *                                              editor's own history
 *   · another take told of a line (ADR 0262) → its words are replaced whole, whatever they have in
 *                                              common: where two people each choose one, the later is
 *                                              told, and never half of each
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
 *
 * UNDO. A change that is one of the studio's own undoable acts goes into the editor's history as
 * a step of its own (`act`), like the typing before and after it; any other change is kept out
 * of it (`addToHistory: false`). The difference is the whole of what undo can promise: the history
 * takes a change it was told nothing about by moving its own steps over it, and a step whose words
 * that change replaced has nowhere to go and is dropped, with the typing it held. An act in the
 * history is taken back from it in its turn, and the typing before the act then stands on the very
 * page it was made on (`features/session/undoRoute.ts`).
 */
import type { Node as PMNode } from 'prosemirror-model'
import { TextSelection, type EditorState, type Transaction } from 'prosemirror-state'
import { bodyPointPosition } from './find'
import { attrString, canvasSchema } from './schema'
import {
  bodyParagraphs,
  docToProse,
  sameBody,
  sectionNode,
  textOrNull,
  type CanvasSectionInput,
  type CanvasSnapshot,
  type DocToProseOptions,
} from './sync'
import { SYNC_META } from './syncMeta'

/** What the document looks like coming in. `StudioDocument` satisfies it as-is. */
export interface PatchSource {
  title: string
  sections: readonly CanvasSectionInput[]
}

/** One move. Everything the builder needs is on the op — it looks nothing else up. */
export type CanvasPatchOp =
  | { kind: 'title'; text: string }
  | { kind: 'heading'; id: string; text: string; marker: string; role: string }
  | { kind: 'body'; section: CanvasSectionInput; line?: { start: number; end: number; was: number } }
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
  return ids.every(Boolean) && new Set(ids).size === ids.length
}

/**
 * The longest run of ids that is already in the right order — everything else is what
 * actually moved. A plain longest-common-subsequence, so dragging ONE row in the binder
 * produces exactly ONE move instead of shuffling everything below it.
 */
export function stableRun(before: readonly string[], after: readonly string[]): Set<string> {
  // table[i][j] = length of the longest common run of before[i…] and after[j…]
  const table = Array.from({ length: before.length + 1 }, () => new Array<number>(after.length + 1).fill(0))
  for (let i = before.length; i--; ) {
    for (let j = after.length; j--; ) {
      table[i]![j] = before[i] === after[j] ? table[i + 1]![j + 1]! + 1 : Math.max(table[i + 1]![j]!, table[i]![j + 1]!)
    }
  }
  const keep = new Set<string>()
  let i = 0
  let j = 0
  while (i < before.length && j < after.length) {
    if (before[i] === after[j]) {
      keep.add(before[i]!)
      i += 1
      j += 1
    } else if (table[i + 1]![j]! >= table[i]![j + 1]!) i += 1
    else j += 1
  }
  return keep
}

/** The line whose words are all that differs, where one is: its place now, and where it ended (`was`). */
function lineSwapped(was: string, section: CanvasSectionInput): { start: number; end: number; was: number } | undefined {
  const { body } = section
  if (was === body) return undefined
  for (const [key, pin] of Object.entries(section) as [string, { start: number; end: number }][]) {
    if (!key.startsWith('line:')) continue
    const end = was.length - body.length + pin.end
    if (end >= pin.start && was.slice(0, pin.start) === body.slice(0, pin.start) && was.slice(end) === body.slice(pin.end)) return { start: pin.start, end: pin.end, was: end }
  }
  return undefined
}

/**
 * Work out the smallest set of moves that turns `prev` (the page as it stands) into
 * `next` (the document that arrived).
 */
export function planCanvasPatch(
  prev: CanvasSnapshot,
  next: PatchSource,
  opts: DocToProseOptions = {},
  /** Others are writing on this page: what only came or went is never worth taking theirs for. */
  shared = false,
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
    // The FORMATTING and each paragraph's DIRECTION are part of what a paragraph renders
    // (ADR 0035, ADR 0175), so a change of either with no text change is still a body op.
    if (!sameBody(before, section)) {
      const line = lineSwapped(before.body, section)
      ops.push({ kind: 'body', section, ...(line && { line }) })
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

  if (churn > churnAllowance(next.sections.length) && !(shared && ops.every(({ kind }) => kind !== 'move'))) return rebuild()
  return { ops, rebuild: false, touched, next }
}

/** Is the section on the page before this patch and after it? */
const stays = (patch: CanvasPatch, sectionId: string | null): sectionId is string =>
  !patch.rebuild && patch.next.sections.some((s) => s.id === sectionId)

/** Can the caret be put back exactly where it was after this patch? */
export function caretSurvives(patch: CanvasPatch, sectionId: string | null): boolean {
  return stays(patch, sectionId) && !patch.touched.has(sectionId)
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
  return stays(patch, sectionId) && patch.touched.has(sectionId)
}

// ---- turning the plan into one transaction --------------------------------

interface Found {
  node: PMNode
  pos: number
}

/** Where a section sits in the document right now, or null if it is not there. */
function findSection(doc: PMNode, id: string): Found | null {
  let found: Found | null = null
  doc.forEach((node, pos) => {
    if (!found && node.type.name === 'section' && attrString(node, 'id') === id) found = { node, pos }
  })
  return found
}

/** Which section a position is inside, and where that section starts. */
function sectionAt(doc: PMNode, pos: number): { id: string; start: number } | null {
  const $pos = doc.resolve(pos)
  if ($pos.depth === 0 || $pos.node(1).type.name !== 'section') return null
  return { id: attrString($pos.node(1), 'id'), start: $pos.before(1) }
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
  if (!head || head.id !== tail?.id) return null
  return { id: head.id, from: from - head.start, to: to - head.start }
}

/** Put it back in a section whose words the change did not touch, wherever that stands now. */
function restoreCaret(tr: Transaction, hold: CaretHold): void {
  const found = findSection(tr.doc, hold.id)
  if (found) tr.setSelection(TextSelection.between(tr.doc.resolve(found.pos + hold.from), tr.doc.resolve(found.pos + hold.to)))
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
  // Past the heading, into the first paragraph of the body.
  if (found) tr.setSelection(TextSelection.near(tr.doc.resolve(found.pos + found.node.child(0).nodeSize + 2), 1))
}

/** Right after the section named, or right under the title when nothing is named. */
function insertPos(doc: PMNode, after: string | null): number {
  if (after === null) return doc.child(0).nodeSize
  const found = findSection(doc, after)
  return found ? found.pos + found.node.nodeSize : doc.content.size
}

/** A textblock's content as words, the spaces between them, and whatever else stands in the line. */
function pieces(block: PMNode): PMNode[] {
  return block.children.flatMap((child) =>
    child.isText ? child.text!.match(/\s+|\S+/g)!.map((word) => canvasSchema.text(word, child.marks)) : child,
  )
}

/** Two texts are the same again after a change once this many pieces in a row are: three words and
 *  their spaces. Fewer, and one rewritten sentence would be a dozen small replacements. */
const SAME_AGAIN = 6
/** How far past a change to look for that, before the rest counts as changed. */
const LOOK_AHEAD = 400

/**
 * Turn the run of nodes `a`, which starts at `at`, into `b` by replacing only what differs, each
 * place by itself: a section's paragraphs, and within a paragraph its words. The places are found
 * from the start and replaced from the end, so none moves another.
 */
function replaceChanged(tr: Transaction, at: number, a: readonly PMNode[], b: readonly PMNode[]): void {
  const places: { from: number; to: number; old: readonly PMNode[]; now: readonly PMNode[] }[] = []
  const same = (i: number, j: number) => i < a.length && j < b.length && a[i]!.eq(b[j]!)
  const goesOn = (i: number, j: number) => {
    const until = i + SAME_AGAIN
    while (i < until && same(i, j)) [i, j] = [i + 1, j + 1]
    return i === until || (i === a.length && j === b.length)
  }
  for (let i = 0, j = 0; i < a.length || j < b.length; ) {
    let [x, y] = [i, j]
    if (same(i, j)) [x, y] = [i + 1, j + 1]
    else {
      look: for (let far = 1; ; far += 1) {
        for (x = i, y = j + far; y >= j; [x, y] = [x + 1, y - 1]) if (goesOn(x, y)) break look
        if (far === LOOK_AHEAD) {
          ;[x, y] = [a.length, b.length]
          break
        }
      }
    }
    const old = a.slice(i, x)
    const from = at
    at += old.reduce((size, node) => size + node.nodeSize, 0)
    if (!same(i, j)) places.push({ from, to: at, old, now: b.slice(j, y) })
    ;[i, j] = [x, y]
  }
  for (const { from, to, old, now } of places.reverse()) {
    if (old.length !== now.length || !old[0]?.isTextblock) tr.replaceWith(from, to, now)
    else {
      // As many paragraphs as before: each is itself still, with other words or another direction.
      let start = to
      for (let k = old.length; k--; ) {
        start -= old[k]!.nodeSize
        if (!old[k]!.sameMarkup(now[k]!)) tr.setNodeMarkup(start, undefined, now[k]!.attrs)
        replaceChanged(tr, start + 1, pieces(old[k]!), pieces(now[k]!))
      }
    }
  }
}

/**
 * Turn a plan into ONE transaction, or null when there is nothing to do.
 *
 * Every op re-finds its own section in the transaction's CURRENT document, so the ops
 * can be applied one after another without any position arithmetic between them.
 *
 * The transaction carries `SYNC_META`, so the editor does not push a change it was just handed
 * straight back out again. With `act` it is a step in the editor's history (the head comment);
 * without, it is kept out of it.
 */
export function buildCanvasPatch(
  state: EditorState,
  patch: CanvasPatch,
  opts: DocToProseOptions = {},
  act = false,
): Transaction | null {
  const tr = state.tr
  const finished = (): Transaction | null => {
    if (!tr.docChanged) return null
    if (!act) tr.setMeta('addToHistory', false)
    else {
      // The history joins a change to the one before it when they are close in time. This time is
      // long ago, so typing straight after an act is a step of its own. And a change made on
      // behalf of the one before is always joined to it, unless that one was closed
      // (`CanvasHistory.startBranch`): so a name typed letter by letter in a field is one step.
      tr.setTime(1).setMeta('appendedTransaction', tr)
    }
    return tr.setMeta(SYNC_META, true)
  }

  if (patch.rebuild) {
    tr.replaceWith(0, state.doc.content.size, docToProse(patch.next, opts).content)
    return finished()
  }

  if (patch.ops.length === 0) return null

  const hold = holdCaret(state)

  for (const op of patch.ops) {
    if (op.kind === 'title') {
      const title = tr.doc.child(0)
      replaceChanged(tr, 0, [title], [title.type.create(title.attrs, textOrNull(op.text))])
      continue
    }

    if (op.kind === 'insert') {
      tr.insert(insertPos(tr.doc, op.after), sectionNode(op.section, { marker: () => op.marker }))
      continue
    }

    const found = findSection(tr.doc, op.kind === 'body' ? op.section.id : op.id)
    if (!found) continue

    switch (op.kind) {
      case 'heading': {
        const headingPos = found.pos + 1
        const heading = found.node.child(0)
        replaceChanged(tr, headingPos, [heading], [heading.type.create({ marker: op.marker }, textOrNull(op.text))])
        if (attrString(found.node, 'role') !== op.role) {
          tr.setNodeMarkup(found.pos, undefined, { id: op.id, role: op.role })
        }
        break
      }
      case 'body': {
        const { body, marks, paragraphDirections } = op.section
        if (op.line) {
          const page = docToProse({ title: '', sections: [op.section] })
          const at = (doc: PMNode, position: number) => bodyPointPosition(doc, op.section.id, position)!
          tr.replace(at(tr.doc, op.line.start), at(tr.doc, op.line.was), page.slice(at(page, op.line.start), at(page, op.line.end)))
        }
        const [heading, ...paragraphs] = findSection(tr.doc, op.section.id)!.node.children
        replaceChanged(tr, found.pos + 1 + heading!.nodeSize, paragraphs, bodyParagraphs(body, marks, paragraphDirections))
        break
      }
      case 'remove':
        tr.delete(found.pos, found.pos + found.node.nodeSize)
        break
      case 'move': {
        // The node itself is reused, so the words (and therefore the caret's offsets
        // inside them) come through the move untouched.
        tr.delete(found.pos, found.pos + found.node.nodeSize)
        tr.insert(insertPos(tr.doc, op.after), found.node)
        break
      }
    }
  }

  if (hold && caretSurvives(patch, hold.id)) restoreCaret(tr, hold)
  else if (hold && caretStaysInSection(patch, hold.id)) parkCaretInSection(tr, hold.id)
  return finished()
}

/**
 * A plan's moves as a shared project's server makes them, one section at a time: each before the next
 * section the page has, the last of them first, so that parts moving together (a film's row, ADR 0258)
 * each go before one already in its place.
 */
export function movesOf({ ops, next }: CanvasPatch, page: CanvasSnapshot): { sectionId: string; before: string | null }[] {
  const moves: { sectionId: string; before: string | null }[] = []
  let before: string | null = null
  for (const { id } of [...next.sections].reverse()) {
    if (ops.some((op) => op.kind === 'move' && op.id === id)) moves.push({ sectionId: id, before })
    if (page.sections.some((section) => section.id === id)) before = id
  }
  return moves
}
