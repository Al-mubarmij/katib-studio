/**
 * SOMEONE MOVED THE SECTION I AM TYPING IN (ADR 0236 §4, "Moves"; ADR 0238 P-3b). The server
 * performs a move as two steps, a copy put in the new place and the section taken out of the old
 * one, so to a position in it the section is deleted: `receiveTransaction` dropped the words not
 * yet confirmed there and left the caret in the section before. Here the same two steps are
 * applied the other way round, out and then in, and paired as `prosemirror-transform` pairs a step
 * and its inverse (`Mapping.setMirror`): a position in the section goes with it, and the words and
 * the caret with that. The page is the server's either way.
 *
 * A PLACE BETWEEN TWO SECTIONS IS ONE PLACE (ADR 0258, C10-5). The end of the section before it and the
 * start of the one after it are the same position, and a step mapped over a move sends the two ends of its
 * range each their own way: what was put in after a section somebody then moved took everything between the
 * two away. So a step that only puts something in follows what stands before it, and one that takes away
 * across several sections leaves the one that moved.
 *
 * Only a run of steps with a move in it comes here; the rest is `receiveTransaction`'s own, whose
 * form this follows line by line (`prosemirror-collab` 1.3).
 */
import { Slice, type Node as PMNode } from 'prosemirror-model'
import { TextSelection, type EditorState, type Plugin, type Transaction } from 'prosemirror-state'
import { Mapping, ReplaceStep, type Mappable, type Step } from 'prosemirror-transform'

/** `prosemirror-collab`'s record of a step not yet confirmed. */
interface Unconfirmed {
  readonly step: Step
  readonly inverted: Step
  readonly origin: unknown
}
interface CollabState {
  readonly version: number
  readonly unconfirmed: readonly Unconfirmed[]
}

/** The section a step puts in whole, or null. */
function putIn(step: Step | undefined): PMNode | null {
  if (!(step instanceof ReplaceStep) || step.from !== step.to || step.slice.openStart > 0 || step.slice.openEnd > 0) return null
  const node = step.slice.content.childCount === 1 ? step.slice.content.firstChild : null
  return node?.type.name === 'section' ? node : null
}

const mayMove = (step: Step, next: Step | undefined): next is ReplaceStep =>
  putIn(step) !== null && next instanceof ReplaceStep && next.slice.size === 0 && next.to - next.from === putIn(step)!.nodeSize

/** Is a section moved among these steps? */
export const holdsAMove = (steps: readonly Step[]): boolean => steps.some((step, at) => mayMove(step, steps[at + 1]))

/** A move's two steps, read off themselves: where the section is put in, its size, and where the
 *  old one then stands. Null where they are not a move (`wordsLost.ts`, on the server). */
export function moveOf(step: Step, next: Step | undefined): { at: number; size: number; from: number } | null {
  return mayMove(step, next) ? { at: (step as ReplaceStep).from, size: putIn(step)!.nodeSize, from: next.from } : null
}

/** The two steps of a move as the section taken out and put in, or null where they are not one. */
function outAndIn(doc: PMNode, step: Step, next: Step | undefined): [Step, Step] | null {
  if (!mayMove(step, next)) return null
  const at = (step as ReplaceStep).from
  const section = putIn(step)!
  const from = next.from > at ? next.from - section.nodeSize : next.from
  if (!doc.nodeAt(from)?.eq(section)) return null
  const to = at > from ? at - section.nodeSize : at
  return [new ReplaceStep(from, from + section.nodeSize, Slice.empty), new ReplaceStep(to, to, (step as ReplaceStep).slice)]
}

/** Does a step take away across sections, by what would put it back: more than words in one, or one whole? */
const acrossSections = ({ slice }: ReplaceStep): boolean => slice?.content.childCount > 1 && slice.content.lastChild!.type.name === 'section'

/** Two steps of `tr` that undo each other. The library's own call, which its types leave out. */
const pair = (tr: Transaction, out: number, back: number) => (tr.mapping as unknown as { setMirror: (out: number, back: number) => void }).setMirror(out, back)

/** `receiveTransaction`, with what is in a moved section moved with it. */
export function receiveMove(state: EditorState, collab: Plugin, received: readonly Step[], ours: number): Transaction {
  const held = collab.getState(state) as CollabState
  const mine = held.unconfirmed.slice(ours)
  const steps = received.slice(ours)
  const tr = state.tr
  for (const { inverted } of [...mine].reverse()) tr.step(inverted)
  for (let at = 0; at < steps.length; at += 1) {
    const move = outAndIn(tr.doc, steps[at]!, steps[at + 1])
    if (!move) {
      tr.step(steps[at]!)
      continue
    }
    tr.step(move[0]).step(move[1])
    pair(tr, tr.steps.length - 2, tr.steps.length - 1)
    at += 1
  }
  // The same, but for the moves: what was moved is there as something somebody else put in.
  const unmoved = new Mapping([...tr.mapping.maps])
  const unconfirmed: Unconfirmed[] = []
  mine.forEach(({ step, inverted, origin }, at) => {
    const from = mine.length - at
    const by = (acrossSections(inverted as ReplaceStep) ? unmoved : tr.mapping).slice(from)
    // A replacement is mapped by its two ends alone, `mapResult`.
    const mapped = step.map(step instanceof ReplaceStep && step.to === step.from ? ({ mapResult: (pos) => by.mapResult(pos, -1) } as Mappable) : by)
    if (!mapped || tr.maybeStep(mapped).failed) return
    pair(tr, from - 1, tr.steps.length - 1)
    unmoved.appendMap(tr.mapping.maps.at(-1)!, from - 1)
    unconfirmed.push({ step: mapped, inverted: mapped.invert(tr.docs.at(-1)!), origin })
  })
  if (state.selection instanceof TextSelection) {
    const at = (pos: number) => tr.doc.resolve(tr.mapping.map(pos, -1))
    tr.setSelection(TextSelection.between(at(state.selection.anchor), at(state.selection.head), -1))
    // As the library has it: the selection was carried, not chosen.
    ;(tr as unknown as { updated: number }).updated &= ~1
  }
  return tr
    .setMeta('rebased', mine.length)
    .setMeta('addToHistory', false)
    .setMeta(collab, { version: held.version + received.length, unconfirmed } satisfies CollabState)
}
