/**
 * UNDO TAKES BACK ONLY YOUR OWN CHANGE (S-6b; ADR 0236 §4). The studio's edit ledger keeps
 * whole snapshots (`undoStack.ts`), and landing on one replaces the document whole, which in a
 * shared project would also take back everything anyone else changed since. So in a shared
 * document an undo sets back only what the one step changed, as it was before it, and leaves
 * every other change in place; redo the same way. This is Figma's multiplayer undo, whose
 * rule is that undo and redo change only the properties your own change set
 * (`research/live-records-by-id.md`), taken to the studio's own shapes:
 *
 *  - a value the step did not change is whatever it is now;
 *  - a value it changed is put to what the step moves to (a string, a number, a list with no
 *    ids: the value whole, the last value winning, as the records do);
 *  - an object is taken property by property;
 *  - a list whose every element has an `id` (sections, comments, takes, cuts) is taken element
 *    by element, by id, as the server holds it (one record per element): an element the step
 *    removed goes, one it added comes back after the element before it, one it changed is
 *    taken property by property, and the rest keep their place. A list the step reordered takes
 *    the step's order for the elements it knew, around anyone else's.
 *
 * The writing itself is finer than a value whole while its page is up: the step's words go back
 * through the page's own history (`undoRoute.ts`), word by word among anyone else's, and what the
 * page then reads stands over the title and the bodies here.
 *
 * `from` is the state the move leaves (the step's after, for an undo) and `to` the state it
 * goes to. Pure; answers `current` itself when there is nothing to change, so a caller that
 * compares by reference (as the ledger does) writes nothing.
 */
import type { StudioDocument } from '@katib/core'

type Keyed = { readonly id: string } & Readonly<Record<string, unknown>>

function isObject(value: unknown): value is Readonly<Record<string, unknown>> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isKeyedList(value: unknown): value is readonly Keyed[] {
  return Array.isArray(value) && value.every((element) => isObject(element) && typeof element.id === 'string' && element.id !== '')
}

function same(a: unknown, b: unknown): boolean {
  return a === b || JSON.stringify(a) === JSON.stringify(b)
}

export function rebaseChange<T>(current: T, from: T, to: T): T {
  if (same(from, to)) return current
  if (isObject(from) && isObject(to) && isObject(current)) {
    let out: Record<string, unknown> | null = null
    for (const key of new Set([...Object.keys(from), ...Object.keys(to)])) {
      const next = rebaseChange(current[key], from[key], to[key])
      if (next === current[key]) continue
      out ??= { ...current }
      if (next === undefined) delete out[key]
      else out[key] = next
    }
    return (out ?? current) as T
  }
  if (isKeyedList(from) && isKeyedList(to) && isKeyedList(current)) return rebaseList(current, from, to) as T
  return to
}

function rebaseList(current: readonly Keyed[], from: readonly Keyed[], to: readonly Keyed[]): readonly Keyed[] {
  const before = new Map(from.map((element) => [element.id, element]))
  const after = new Map(to.map((element) => [element.id, element]))
  let changed = false
  let out: Keyed[] = []
  for (const element of current) {
    const next = rebaseChange<Keyed | undefined>(element, before.get(element.id), after.get(element.id))
    if (next !== element) changed = true
    if (next !== undefined) out.push(next)
  }
  // What the step brings back, after the element before it in the step's own list.
  const here = new Set(out.map((element) => element.id))
  to.forEach((element, index) => {
    if (here.has(element.id) || before.has(element.id)) return
    const earlier = to.slice(0, index).findLast(({ id }) => here.has(id))
    out.splice(earlier ? out.findIndex(({ id }) => id === earlier.id) + 1 : 0, 0, element)
    here.add(element.id)
    changed = true
  })
  // A step that reordered: its order for the elements it knew, in the places they hold.
  const known = (list: readonly Keyed[], other: ReadonlyMap<string, Keyed>) => list.flatMap(({ id }) => (other.has(id) ? id : [])).join('\u0000')
  if (known(from, after) !== known(to, before)) {
    const order = new Map(to.map((element, index) => [element.id, index]))
    const placed = out.filter((element) => order.has(element.id)).sort((a, b) => order.get(a.id)! - order.get(b.id)!)
    let next = 0
    const reordered = out.map((element) => (order.has(element.id) ? placed[next++]! : element))
    if (reordered.some((element, index) => element !== out[index])) {
      out = reordered
      changed = true
    }
  }
  return changed ? out : current
}

/** The Undo of one person's own step. A page with something in it that no Undo may change puts its own here (`count/countParts.ts`). */
export const ownUndo = { of: rebaseChange<StudioDocument> }
