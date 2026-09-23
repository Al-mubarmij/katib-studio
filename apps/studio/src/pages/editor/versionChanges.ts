/**
 * WHAT CHANGED SINCE THE VERSION BEFORE, AND WHOSE EACH CHANGE IS (S-7; ADR 0236 §1 point 7).
 *
 * `prosemirror-changeset` is ProseMirror's own package for exactly this: given a starting
 * document and the steps that followed, with any data per step (here, the person whose step
 * it is), it gives back the inserted and deleted ranges, each span carrying its data, and it
 * diffs the replaced content so a change that partly undid itself shows as what really
 * changed (its README, read 2026-09-24). `simplifyChanges` widens a change inside a word to
 * the whole word, for presentation, as the package intends.
 *
 * Where the steps are known (a shared document's version, while the server's step log still
 * holds them), each change is its author's. Where they are not (a saved version, or a shared
 * one the step log has let go), the change set is built from one replacement per changed
 * part of the page, found by comparing the two documents, and carries no author: the page
 * shows what changed, without colours.
 *
 * The package diffs text by UTF-16 code unit, so a change can begin or end inside a letter
 * made of several (an emoji, a letter with its marks). Every range is widened to whole
 * letters in its own page before it is drawn, and ranges that then meet are drawn as one:
 * the studio's rule that a change is never shown splitting a letter (P10, the comparison
 * this replaces, `graphemeBoundaries` from `@katib/core`).
 */
import { graphemeBoundaries, nearestBoundaryAtOrAfter, nearestBoundaryAtOrBefore } from '@katib/core'
import { ChangeSet, simplifyChanges, type Change } from 'prosemirror-changeset'
import type { Node as PMNode } from 'prosemirror-model'
import { Step, Transform, type StepMap } from 'prosemirror-transform'
import { canvasSchema } from '@/shared/canvas/schema'

/** Inserted text, as a range of the version's page, with whose it is (`null`: not known). */
export interface AddedRange {
  readonly from: number
  readonly to: number
  readonly author: string | null
}

/** Deleted text, shown at a place in the version's page, with whose it is. */
export interface RemovedText {
  readonly at: number
  readonly text: string
  readonly author: string | null
}

export interface VersionChanges {
  readonly added: readonly AddedRange[]
  readonly removed: readonly RemovedText[]
  /** Whether each change is known to be someone's: the steps were there to say so. */
  readonly attributed: boolean
}

export const NO_CHANGES: VersionChanges = { added: [], removed: [], attributed: true }

/** The steps as sent, each applied in turn to `base`; `null` if any fails or they do not end at `target`. */
function stepMaps(base: PMNode, target: PMNode, steps: readonly unknown[]): StepMap[] | null {
  const maps: StepMap[] = []
  let doc = base
  try {
    for (const json of steps) {
      const step = Step.fromJSON(canvasSchema, json)
      const result = step.apply(doc)
      if (result.failed || !result.doc) return null
      maps.push(step.getMap())
      doc = result.doc
    }
  } catch {
    return null
  }
  return doc.eq(target) ? maps : null
}

/** The replacement of the stretch where two fragments' contents differ, inside the node at
 *  `offsetA` (in `base`) and `offsetB` (in `target`); nothing when they are the same. */
function replaceDifference(tr: Transform, a: PMNode, b: PMNode, offsetA: number, offsetB: number, target: PMNode): void {
  const start = a.content.findDiffStart(b.content)
  if (start === null) return
  const end = a.content.findDiffEnd(b.content)
  if (!end) return
  let { a: endA, b: endB } = end
  const overlap = start - Math.min(endA, endB)
  if (overlap > 0) {
    endA += overlap
    endB += overlap
  }
  tr.replace(offsetA + start, offsetA + endA, target.slice(offsetB + start, offsetB + endB))
}

/**
 * Steps that make `base` into `target`, found by comparing them: one replacement inside each
 * part of the page that changed, when the two have the same parts in the same order (the
 * common case: text edited in several sections), so each is diffed on its own; otherwise one
 * replacement of the whole stretch between the first and the last difference.
 */
function comparedMaps(base: PMNode, target: PMNode): StepMap[] {
  const sameParts =
    base.childCount === target.childCount &&
    Array.from({ length: base.childCount }, (_, index) => index).every((index) => {
      const a = base.child(index)
      const b = target.child(index)
      return a.type === b.type && a.attrs.id === b.attrs.id
    })
  if (sameParts) {
    try {
      const tr = new Transform(base)
      const offsets = (doc: PMNode) => {
        const out: number[] = []
        doc.forEach((_node, offset) => out.push(offset))
        return out
      }
      const offsetsA = offsets(base)
      const offsetsB = offsets(target)
      // From the last part to the first, so every earlier position in `base` stays put.
      for (let index = base.childCount - 1; index >= 0; index -= 1) {
        const a = base.child(index)
        const b = target.child(index)
        if (a.eq(b)) continue
        replaceDifference(tr, a, b, offsetsA[index]! + 1, offsetsB[index]! + 1, target)
      }
      if (tr.doc.eq(target)) return tr.mapping.maps.slice()
    } catch {
      // not a replacement that fits; the whole stretch below
    }
  }
  try {
    const tr = new Transform(base)
    replaceDifference(tr, base, target, 0, 0, target)
    if (tr.doc.eq(target)) return tr.mapping.maps.slice()
  } catch {
    // the whole content below
  }
  return new Transform(base).replaceWith(0, base.content.size, target.content).mapping.maps.slice()
}

/**
 * What changed from `base` to `target`: by the steps and their authors when they are given
 * and bring `base` to `target` exactly, otherwise by comparing the two, without authors.
 */
export function versionChanges(
  base: PMNode,
  target: PMNode,
  steps: { readonly steps: readonly unknown[]; readonly authors: readonly (string | null)[] } | null,
): VersionChanges {
  if (base.eq(target)) return NO_CHANGES
  const maps = steps ? stepMaps(base, target, steps.steps) : null
  const attributed = maps !== null
  const set = ChangeSet.create<string | null>(base).addSteps(target, maps ?? comparedMaps(base, target), maps ? steps!.authors : null)
  const added: AddedRange[] = []
  const removed: { from: number; to: number; at: number; author: string | null }[] = []
  // `simplifyChanges` is typed over any data; the spans are this set's own.
  const changes = simplifyChanges(set.changes, target) as readonly Change<string | null>[]
  for (const change of changes) {
    let from = change.fromB
    for (const span of change.inserted) {
      if (span.length > 0) added.push({ from: snap(target, from, -1), to: snap(target, from + span.length, 1), author: span.data ?? null })
      from += span.length
    }
    let at = change.fromA
    for (const span of change.deleted) {
      if (span.length > 0) removed.push({ from: snap(base, at, -1), to: snap(base, at + span.length, 1), at: snap(target, change.fromB, -1), author: span.data ?? null })
      at += span.length
    }
  }
  return {
    added: joined(added),
    removed: joined(removed).flatMap(({ from, to, at, author }) => {
      const text = base.textBetween(from, to, ' ', ' ')
      return text.trim() === '' ? [] : [{ at, text, author }]
    }),
    attributed,
  }
}

/** A position moved to the edge of the letter it falls inside, in its paragraph's text:
 *  back to its start (`-1`) or on to its end (`1`). A position between blocks stays. */
function snap(doc: PMNode, pos: number, direction: -1 | 1): number {
  const $pos = doc.resolve(pos)
  const parent = $pos.parent
  if (!parent.isTextblock) return pos
  // One character for each inline leaf (a line break), so offsets are the paragraph's own.
  const text = parent.textBetween(0, parent.content.size, undefined, '\ufffc')
  const bounds = graphemeBoundaries(text)
  const offset = $pos.parentOffset
  return $pos.start() + (direction < 0 ? nearestBoundaryAtOrBefore(bounds, offset) : nearestBoundaryAtOrAfter(bounds, offset))
}

/** Ranges in order, those that meet or overlap drawn as one (the first one's author). */
function joined<T extends { from: number; to: number }>(ranges: readonly T[]): T[] {
  const out: T[] = []
  for (const range of [...ranges].sort((a, b) => a.from - b.from)) {
    const last = out[out.length - 1]
    if (last && range.from < last.to) out[out.length - 1] = { ...last, to: Math.max(last.to, range.to) }
    else out.push(range)
  }
  return out
}
