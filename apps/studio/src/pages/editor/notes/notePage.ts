/**
 * A NOTE ON THE PAGE (ADR 0262): words, with no heading over them. Its first line is its name, so the
 * document's name (a node of the manuscript the page never draws, `canvas/titleOffPage.ts`) follows that
 * line as it is typed, in the same step of Undo.
 *
 * Precedent: `reference/patterns/a-notebook-and-its-notes.md`.
 */
import { TextSelection, type EditorState, type Transaction } from 'prosemirror-state'
import { Decoration } from 'prosemirror-view'
import { firstLineAsName, linesToNameBy, namedByFirstLine, type Format } from '@katib/core'
import { SYNC_META } from '../canvas/syncMeta'
import { attrString } from '../canvas/schema'
import type { TypeOnPage, TypeParts } from '../typeParts'
import './notes.css'

type Node = EditorState['doc']

/** A part whose title is not drawn: the first, while it has none. One added under it is a part like any. */
const headless = (section: Node, index: number) => index === 0 && section.type.name === 'section' && section.firstChild?.content.size === 0

function* linesIn(section: Node): Generator<string> {
  for (let line = 1; line < section.childCount; line += 1) yield section.child(line).textContent
}
function* linesOf(doc: Node, format: Format): Generator<string> {
  const parts = Array.from({ length: doc.childCount - 1 }, (_none, at) => doc.child(at + 1)).filter(({ type }) => type.name === 'section')
  yield* linesToNameBy(parts.map((part) => ({ role: attrString(part, 'role'), title: part.firstChild!.textContent, lines: () => linesIn(part) })), format)
}

/** The name as its first line now has it, changed by no more than what differs. */
export function nameFollows(state: EditorState, format: Format): Transaction | null {
  const title = state.doc.firstChild
  if (title?.type.name !== 'title') return null
  const was = title.textContent
  const is = firstLineAsName(linesOf(state.doc, format))
  if (was === is) return null
  let from = 0
  while (from < was.length && was[from] === is[from]) from += 1
  let end = 0
  while (end < was.length - from && end < is.length - from && was[was.length - 1 - end] === is[is.length - 1 - end]) end += 1
  const words = is.slice(from, is.length - end)
  return state.tr.replaceWith(1 + from, 1 + was.length - end, words ? state.schema.text(words) : [])
}

const theirs = (step: Transaction) => step.docChanged && step.getMeta('rebased') !== undefined
/** Does the name follow now? With what is written here, and with what was typed before this drawing was
 *  fetched. What another device wrote, and what an act or an Undo put on the page, brought its name with
 *  it, and may be of a kind this drawing is not of. */
export const nameIsHere = (state: EditorState, steps: readonly Transaction[]) => !steps.some(theirs) && (steps.some((step) => step.docChanged && step.getMeta(SYNC_META) !== true) || !state.doc.firstChild?.content.size)

/** The caret in the title that is not drawn goes to the words under it. */
export function outOfTheTitle(state: EditorState): Transaction | null {
  const { $from, empty } = state.selection
  if (!empty || $from.depth !== 2 || $from.parent.type.name !== 'heading' || !headless($from.node(1), $from.index(0) - 1)) return null
  return state.tr.setSelection(TextSelection.create(state.doc, $from.after(2) + 1)).setMeta('addToHistory', false)
}

export const notePage: NonNullable<TypeParts['page']> = ({ format, project }): TypeOnPage => {
  const follows = namedByFirstLine(format, project)
  return {
    key: `note:${follows}`,
    draw: ({ doc }) => {
      const first = doc.childCount > 1 ? doc.child(1) : null
      const at = doc.firstChild!.nodeSize
      return first && headless(first, 0) ? [Decoration.node(at, at + first.nodeSize, { class: 'nt-note' })] : []
    },
    settle: (_was, state, steps) => (follows && nameIsHere(state, steps) ? nameFollows(state, format) : null) ?? outOfTheTitle(state),
  }
}
