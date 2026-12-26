/**
 * Katib core — THE COUNTED SLOT: a place a writer puts one piece of text that
 * somewhere else has already decided the maximum length of (ADR 0208).
 *
 * A title of a hundred characters. A search-ad headline of thirty. A subject line.
 * A button label inside a fixed box. Every one of them is the same fact wearing a
 * different name, and until this file the studio spelled that fact three ways: a
 * `PackagingFieldRule` in the packs, a `Format.hardCap` no surface ever showed, and
 * a sentence inside a slot's `hint` ("About 280 characters") that nothing counted.
 * One pattern, one implementation (ADR 0046) — so there is one shape here, and one
 * function that counts against it.
 *
 * FOUR RULES, and they decide everything below.
 *
 *  1. **A cap is somebody else's number, so it is cited.** `limitSource` is not
 *     optional and never a paraphrase: it is the sentence the destination publishes,
 *     quoted, so the writer reads their rule and not ours. A number we cannot cite
 *     is not a cap, and the honest thing is to have none (ADR 0004).
 *  2. **A count is a count.** Being near a cap is not a fault and being under one is
 *     not a merit. Nothing here scores, grades, colours or advises, and nothing
 *     truncates: going over is a FACT the writer is told, in words, and the keystroke
 *     is never refused (ADR 0003 — the page is always editable).
 *  3. **Characters are what a reader counts.** The default is grapheme clusters, so
 *     an Arabic letter carrying a diacritic is one character and an emoji is one
 *     character, the way the writer's own eyes count them. A destination that counts
 *     something else — UTF-16 code units, UTF-8 bytes — says so in `countedIn`, and
 *     then the studio counts ITS way and says which; X's way is `xCount.ts`. Both other counts are carried
 *     alongside regardless, because YouTube states one field's limit in characters on
 *     its Help page and in bytes in its API reference, and for Arabic those are very
 *     different numbers.
 *  4. **What the destination DOES at the cap is a separate fact from the cap.**
 *     Some destinations refuse the text outright; some accept the whole thing and
 *     fold it behind "See more". A writer needs to know which, because one is a wall
 *     and the other is a choice. So `posture` is its own field with its own citation,
 *     and it is absent — not guessed — where the destination does not say. YouTube,
 *     the only destination profile that exists today, does NOT say: the 2026-09-04
 *     pass could not reach a first-party page stating it, so YouTube declares no
 *     posture and no surface claims one (`research/destination-caps-and-counting.md`).
 *
 * PURE: no clock, no DOM, no storage, no allocation of an encoder per call.
 */
import { type CountedIn, type LengthCap, type LengthUnit } from './types'
import { countGraphemes } from './textRange'
import { chromeCount } from './numerals'

/** Everything one counted slot's readout states. Numbers and facts, never a verdict. */
export interface CapCount {
  /** The count in the unit the destination itself counts in. */
  used: number
  /** The destination's maximum. */
  max: number
  /** How many are left. Negative once the slot is over. */
  remaining: number
  over: boolean
  /** How many past the cap, or 0. The number the over-limit sentence says. */
  overBy: number
  /** Which of the three counts `used` is. */
  countedIn: CountedIn
  /** Characters as a reader counts them, always, whatever `countedIn` says. */
  graphemes: number
  /** UTF-16 code units — `text.length`. Carried because some destinations count it. */
  utf16: number
  /** UTF-8 bytes. Very different from characters for Arabic; never silently swapped. */
  bytes: number
}

/** One shared encoder, rather than one per call in a typing hot path, made at the first count:
 *  made when the module loads, it kept this module in the studio's start though only on-demand
 *  surfaces count against caps (ADR 0129's method). */
let utf8: TextEncoder | null = null

/**
 * Count `text` against `cap`, in whatever the destination counts in.
 *
 * All three counts come back every time. That costs one encode and one segmentation
 * per keystroke on a field, which is the same work the shipped packaging counter has
 * always done, and it is what lets a surface say "3,412 characters, 6,180 bytes" for
 * an Arabic description without counting the text a second time.
 *
 * X's own count is a file of its own, fetched where a post is counted (`xCount.ts`), and a caller
 * hands it over as `byX`: in the studio `useCapSentence` does, and says nothing until it is there.
 */
export function capCount(text: string, cap: LengthCap, byX?: (text: string) => number): CapCount {
  const graphemes = countGraphemes(text)
  const utf16 = text.length
  const bytes = (utf8 ??= new TextEncoder()).encode(text).length
  const countedIn = cap.countedIn ?? 'graphemes'
  const used = countedIn === 'x' && byX ? byX(text) : countedIn === 'bytes' ? bytes : countedIn === 'utf16' ? utf16 : graphemes
  const remaining = cap.max - used
  return {
    used,
    max: cap.max,
    remaining,
    over: used > cap.max,
    overBy: used > cap.max ? used - cap.max : 0,
    countedIn,
    graphemes,
    utf16,
    bytes,
  }
}

/**
 * Every cap the destination states on one field, counted — the declared cap first,
 * then each of `alsoCapped` in declaration order.
 *
 * The text is segmented and encoded ONCE for all of them, so a field stating its limit
 * two ways costs no more than a field stating it one way.
 */
export function capCounts(text: string, cap: LengthCap): CapCount[] {
  const first = capCount(text, cap)
  if (!cap.alsoCapped || cap.alsoCapped.length === 0) return [first]
  return [first, ...cap.alsoCapped.map((other) => recount(first, other))]
}

/** The same measured text, read against a second cap. Nothing is counted twice. */
function recount(measured: CapCount, cap: LengthCap): CapCount {
  const countedIn = cap.countedIn ?? 'graphemes'
  const used = countedIn === 'bytes' ? measured.bytes : countedIn === 'utf16' ? measured.utf16 : measured.graphemes
  return {
    used,
    max: cap.max,
    remaining: cap.max - used,
    over: used > cap.max,
    overBy: used > cap.max ? used - cap.max : 0,
    countedIn,
    graphemes: measured.graphemes,
    utf16: measured.utf16,
    bytes: measured.bytes,
  }
}

/**
 * Which of a field's caps the writer is actually up against — the one with the least
 * room left, over ones first.
 *
 * This is the whole point of carrying more than one. An Arabic description that is
 * 2,600 characters is comfortably inside YouTube's 5,000-character Help limit and
 * already past the 5,000-BYTE limit its API states, so the sentence under the field
 * has to be about the bytes. Ties go to the first declared cap, which is the one the
 * destination's own writer-facing page states.
 */
export function bindingCount(counts: readonly CapCount[]): CapCount {
  let binding = counts[0]!
  for (const count of counts) if (count.remaining < binding.remaining) binding = count
  return binding
}

/**
 * The plain word for a unit, singular and plural, for the sentences that state a cap.
 *
 * `'chars'` reads as "characters" and not as "graphemes": the writer is being told
 * about their own text, and nobody outside a Unicode annex calls them graphemes. The
 * counting RULE is stated where the source is, not smuggled into the noun.
 */
export function capUnitWord(unit: LengthUnit | undefined, count: number): string {
  const one = count === 1
  switch (unit ?? 'chars') {
    case 'sec':
      return one ? 'second' : 'seconds'
    case 'run-min':
    case 'read-min':
      return one ? 'minute' : 'minutes'
    case 'words':
      return one ? 'word' : 'words'
    case 'posts':
      return one ? 'post' : 'posts'
    case 'lines':
      return one ? 'line' : 'lines'
    default:
      return one ? 'character' : 'characters'
  }
}

/**
 * "Six characters left of thirty" — the one sentence a counted slot's readout says,
 * and its over-the-cap twin.
 *
 * The WORDS carry the state, never a colour: USWDS added visible error text to their
 * own character-count component precisely because screen-magnifier and screen-reader
 * users could not tell "near the limit" from "over it" by colour alone. So over reads
 * as "N characters too many", which is a different sentence and not a red one.
 */
export function capSentence(count: CapCount, unit?: LengthUnit): string {
  if (count.over) {
    const word = capUnitWord(unit, count.overBy)
    return `${chromeCount(count.overBy)} ${word} too many of ${chromeCount(count.max)}.`
  }
  const word = capUnitWord(unit, count.remaining)
  return `${chromeCount(count.remaining)} ${word} left of ${chromeCount(count.max)}.`
}

/**
 * What the destination does at the cap, in one sentence, or `null` where it does not
 * say. Never invented: an absent posture produces no sentence at all.
 */
export function capPostureSentence(cap: LengthCap, destination: string): string | null {
  if (!cap.posture) return null
  const unit = capUnitWord(cap.unit, cap.max)
  return cap.posture === 'refuses'
    ? `${destination} will not accept more than ${chromeCount(cap.max)} ${unit}.`
    : `${destination} accepts the whole thing and shows about the first ${chromeCount(cap.visibleEstimate ?? cap.max)} ${unit}.`
}

/**
 * How a character cap was counted, in one sentence — the label that has to ride with
 * any measure (ADR 0004). `null` for a cap that is not in characters, where the
 * question does not arise.
 */
export function capCountingSentence(cap: LengthCap): string | null {
  if ((cap.unit ?? 'chars') !== 'chars') return null
  switch (cap.countedIn ?? 'graphemes') {
    case 'bytes':
      return 'Counted in UTF-8 bytes, the way this destination states its own limit. An Arabic letter is two bytes and an emoji is four.'
    case 'utf16':
      return 'Counted in UTF-16 code units, the way this destination states its own limit. An emoji counts as two.'
    default:
      return 'Counted the way you read them: a letter carrying a diacritic is one character, and so is an emoji.'
  }
}
