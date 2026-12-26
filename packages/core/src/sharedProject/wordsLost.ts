/**
 * WHOSE WORDS A RETURN FROM OFFLINE WOULD TAKE OUT (C9-1; ADR 0259 point 1, ADR 0236 §4
 * "Offline"). Somebody wrote with no connection on a page as it stood at one version; others have
 * written since; and the steps, rebased over theirs, are about to be applied. `prosemirror-collab`
 * carries a selection's two ends over what was written between them, so a paragraph replaced
 * offline takes with it the sentence somebody else put in it meanwhile, and nothing says so.
 *
 * Answered from the steps alone, with ProseMirror's own position maps, the way
 * `prosemirror-changeset` follows its spans: each stretch written since is followed, step by step,
 * to where it stands on the page now, and then through the returning person's steps, which either
 * leave it or delete some of it. No text is compared, so the same words typed twice are never
 * taken for each other. A section moved since is followed to its new place and is not new words
 * (`receiveMove.ts`).
 *
 * The server alone asks this, at the moment it applies the steps: it alone holds the words that
 * are about to go. A folder of its own in the package's exports, so no studio carries it.
 */
import type { Node as PMNode } from 'prosemirror-model'
import type { Step, StepMap } from 'prosemirror-transform'
import { moveOf } from './receiveMove'

/** A step taken since, and the person it is: `null` where the server no longer knows. */
export interface StepSince {
  readonly step: Step
  readonly author: string | null
}

interface Written {
  readonly from: number
  readonly to: number
  readonly author: string | null
}

/** Letters or figures of any script: a space, a line's end or a comma alone is nobody's words. */
const WORDS = /[\p{L}\p{N}]/u

/**
 * The stretches carried over one step: what the step deleted is gone from them, and what it put
 * in between two halves belongs to neither. With `author`, what it put in is a stretch too.
 */
function carry(written: readonly Written[], map: StepMap): Written[] {
  const cuts: { start: number; end: number }[] = []
  map.forEach((start, end) => void cuts.push({ start, end }))
  const out: Written[] = []
  for (const stretch of written) {
    let from = stretch.from
    const keep = (to: number) => {
      if (to > from) out.push({ from: map.map(from, 1), to: map.map(to, -1), author: stretch.author })
    }
    for (const { start, end } of cuts) {
      if (end < from || start >= stretch.to || (start === end && start === from)) continue
      keep(start)
      from = Math.max(from, end)
    }
    keep(stretch.to)
  }
  return out
}

/** What others have written in `since`, each stretch where it stands once all of it is applied. */
function writtenSince(since: readonly StepSince[], self: string): Written[] {
  let written: Written[] = []
  for (let index = 0; index < since.length; index += 1) {
    const { step, author } = since[index]!
    const next = since[index + 1]
    const move = moveOf(step, next?.step)
    if (move && next) {
      // The section goes to its new place, and what was written in it goes with it.
      const put = carry(written, step.getMap())
      const end = move.from + move.size
      const by = next.step.getMap().map(move.at, 1) - move.from
      const taken = put.filter((stretch) => stretch.from < end && stretch.to > move.from)
      written = [
        ...carry(put, next.step.getMap()),
        ...taken.map(({ from, to, author: whose }) => ({ from: Math.max(from, move.from) + by, to: Math.min(to, end) + by, author: whose })),
      ]
      index += 1
      continue
    }
    const map = step.getMap()
    written = carry(written, map)
    if (author === self) continue
    map.forEach((_oldStart, _oldEnd, start, end) => {
      if (end > start) written.push({ from: start, to: end, author })
    })
  }
  return written
}

/**
 * The people whose words, written in `since`, the returning person's `steps` would take off
 * `doc` (the page as it stands with `since` applied), each once; `null` among them for words whose
 * author is no longer known. Nobody when the steps leave everyone else's words where they are.
 */
export function wordsLost(doc: PMNode, since: readonly StepSince[], steps: readonly Step[], self: string): (string | null)[] {
  let written = writtenSince(since, self)
  const lost = new Set<string | null>()
  let page = doc
  for (const step of steps) {
    if (written.length === 0) break
    const map = step.getMap()
    map.forEach((start, end) => {
      for (const stretch of written) {
        const from = Math.max(start, stretch.from)
        const to = Math.min(end, stretch.to)
        if (to > from && !lost.has(stretch.author) && WORDS.test(page.textBetween(from, to, ' ', ' '))) lost.add(stretch.author)
      }
    })
    written = carry(written, map)
    const applied = step.apply(page).doc
    if (!applied) break
    page = applied
  }
  return [...lost]
}
