/**
 * Katib core: A PLACE THAT SAYS THE OLD WORDS ON PURPOSE (ADR 0259 point 5). "We told you 89" is right as it
 * stands, though the price is 109 by now. Ignore, pressed on that place, is the judgement Checks already keeps on
 * the page (`findingDismissals.ts`, ADR 0177): these words, here, stay. It names the fact too, and nothing is
 * stored beside it.
 *
 * ABOUT THAT PLACE. The words themselves and the 32 characters each side of them in their paragraph, by content
 * and not by where they are, so whatever is written elsewhere on the page changes nothing. (Words that are a
 * paragraph by themselves, a price on its own line, are known by the lines round them.) Where the writer writes
 * the words round it again it is asked about again, since the sentence they judged is not the one that stands there.
 *
 * ABOUT THAT FACT. Another fact with the same number asks for itself. The same fact said in a third way does not
 * ask again: what was judged is that this place says 89, and it says it still.
 *
 * WHAT THE STUDIO CHANGES BESIDE IT ("now 109") is no writing of the writer's, so the judgement goes along with it
 * (`carryIgnored`): for every check's Ignore, and back again with Undo.
 *
 * Pure.
 */
import type { StudioDocument } from './document'
import type { FindingDismissal } from './findingDismissals'
import type { TextEdit } from './textEdits'
import { pathKey, type Path } from './textPaths'
import { TEXT_RANGE_CONTEXT } from './textRange'

const CHECK = 'fact'
/** Words of one text of a page: which text, all of it, and where in it. */
export interface WordsAt {
  text: { path: Path; text: string; sectionId?: string }
  start: number
  end: number
}

const isBody = (path: Path) => path[0] === 'sections' && path[2] === 'body'
/** A part's own words go by the part's id, as every finding's do; any other text by its path. */
const nameOf = ({ path, sectionId }: WordsAt['text']): string => (isBody(path) && sectionId !== undefined ? sectionId : pathKey(path))

const fold = (text: string) => text.replace(/\s+/g, ' ')
/** What stands each side of the words. A fact's is without the space at its ends, which a hand-over does not keep. */
function round(ofFact: boolean, text: string, start: number, end: number): { before: string; after: string } {
  const [before, after] = [text.slice(Math.max(0, start - TEXT_RANGE_CONTEXT), start), text.slice(end, end + TEXT_RANGE_CONTEXT)]
  if (!ofFact) return { before: fold(before), after: fold(after) }
  const [own, its] = [before.slice(before.lastIndexOf('\n') + 1), after.split('\n', 1)[0]!]
  const alone = !own.trim() && !its.trim()
  return { before: fold(alone ? before : own).trimStart(), after: fold(alone ? after : its).trimEnd() }
}

const judged = (factId: string, { text, start, end }: WordsAt): FindingDismissal => ({ grain: 'instance', check: CHECK, fact: factId, text: text.text.slice(start, end), sectionId: nameOf(text), ...round(true, text.text, start, end) })

/** One judgement of a fact from another: which fact, in which text, and the words with what stands round them. */
const keyOf = ({ fact, sectionId, before, text, after }: FindingDismissal) => JSON.stringify([fact, sectionId, before, text, after])

const keys = new WeakMap<readonly FindingDismissal[], ReadonlySet<string>>()
/** The judgements of a page, to ask of; made once for as long as they stay the same. */
function keysOf(ignored: readonly FindingDismissal[]): ReadonlySet<string> {
  const held = keys.get(ignored) ?? new Set(ignored.flatMap((one) => (one.check === CHECK ? [keyOf(one)] : [])))
  keys.set(ignored, held)
  return held
}
/** Is this fact, at these words, one the writer said stands as it is? */
export function isIgnored(ignored: readonly FindingDismissal[] | undefined, factId: string, at: WordsAt): boolean {
  const all = ignored && keysOf(ignored)
  return !!all && all.size > 0 && all.has(keyOf(judged(factId, at)))
}

export function ignorePlace(doc: StudioDocument, factId: string, at: WordsAt): StudioDocument {
  const one = judged(factId, at)
  return isIgnored(doc.dismissedFindings, factId, at) ? doc : { ...doc, dismissedFindings: [...(doc.dismissedFindings ?? []), one] }
}
export function restorePlace(doc: StudioDocument, factId: string, at: WordsAt): StudioDocument {
  const key = keyOf(judged(factId, at))
  const { dismissedFindings: all = [], ...rest } = doc
  const left = all.filter((one) => one.check !== CHECK || keyOf(one) !== key)
  return left.length === all.length ? doc : left.length > 0 ? { ...rest, dismissedFindings: left } : rest
}

/** Where the words of a judgement stand in a text. */
function* spansOf(one: FindingDismissal, text: string): Generator<{ start: number; end: number }> {
  if (one.text === '') return
  for (let start = text.indexOf(one.text); start !== -1; start = text.indexOf(one.text, start + 1)) {
    const end = start + one.text.length
    const { before, after } = round(one.fact !== undefined, text, start, end)
    if (before === one.before && after === one.after) yield { start, end }
  }
}
/** The stretches of a text that stand as they are, whichever fact they say. */
export function ignoredIn(ignored: readonly FindingDismissal[] | undefined, text: WordsAt['text']): { start: number; end: number }[] {
  const name = nameOf(text)
  return (ignored ?? []).flatMap((one) => (one.check === CHECK && one.sectionId === name ? [...spansOf(one, text.text)] : []))
}

/** The page's judgements after the studio changed words of these texts: one whose own words it left goes on
 *  standing on them, whatever stands beside them now. */
export function carryIgnored(doc: StudioDocument, changes: readonly { path: Path; sectionId?: string; before: string; after: string; edits: readonly TextEdit[] }[]): StudioDocument {
  const stored = doc.dismissedFindings
  if (!stored?.some(({ grain }) => grain === 'instance')) return doc
  const by = new Map(changes.map((change) => [nameOf({ ...change, text: change.before }), change]))
  let moved = false
  const next = stored.map((one) => {
    const change = one.grain === 'instance' ? by.get(one.sectionId ?? '') : undefined
    if (!change) return one
    for (const { start, end } of spansOf(one, change.before)) {
      if (change.edits.some((edit) => edit.start < end && start < edit.end)) continue
      const by = change.edits.reduce((sum, edit) => (edit.end <= start ? sum + edit.replacement.length - (edit.end - edit.start) : sum), 0)
      const around = round(one.fact !== undefined, change.after, start + by, end + by)
      if (around.before === one.before && around.after === one.after) return one
      moved = true
      return { ...one, ...around }
    }
    return one
  })
  return moved ? { ...doc, dismissedFindings: next } : doc
}
