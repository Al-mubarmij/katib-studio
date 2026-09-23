/**
 * Order keys — fractional indexing. Where records have an order a person can change, the
 * order is a property holding one of these: a plain string that always sorts between its
 * two neighbours, so inserting or reordering a record only ever writes THAT record's own
 * `order` property — nobody else's key moves, and two people reordering at once converge
 * the same way every other property does (last value wins).
 *
 * Written for T1-9 (ADR 0235 §4 item 5) and taken as it was from the branch
 * `salvage/t1-9-engine-2026-09-23` by S-3 (ADR 0236 §3: "the salvaged records by id, order
 * keys and pieces" stay; grounding part C §6 found this file fits a server authority
 * unchanged). Only this header moved; the code and its tests are the salvaged ones.
 *
 * The algorithm is David Greenspan's "Implementing Fractional Indexing"
 * (https://observablehq.com/@dgreensp/implementing-fractional-indexing), the one the
 * `fractional-indexing` package (rocicorp) ships. ONE TARGETED CHECK, per the brief: this
 * file was written after fetching that package's own published source directly (`src/index.ts`
 * at `github.com/rocicorp/fractional-indexing`) rather than working from memory or a
 * paraphrase — see the build report for what was checked and where. Reimplemented here, in
 * this file's own words and shape, rather than adding the package: the brief asks for a
 * small helper with its own tests, not a new dependency.
 *
 * THE SHAPE OF A KEY: an INTEGER part followed by a FRACTIONAL part, written in base 62
 * (`0-9A-Za-z`, in that ascending character-code order) so plain string comparison alone
 * sorts keys correctly — nothing here ever needs to parse a key to compare two of them.
 *
 * The integer part is self-describing: its first character (the "head") says how many
 * characters the WHOLE integer part is, so two integers of different lengths still compare
 * correctly as plain strings. A head in `a`-`z` gives an integer 2-27 characters long, and
 * every `a`-headed integer sorts before every `b`-headed one before every `c`-headed one —
 * so a LONGER positive integer always sorts after a shorter one, which is exactly "a bigger
 * number sorts later." A head in `A`-`Z` is the mirror image for integers that must sort
 * BEFORE the very first key this module ever hands out (`Z` is closest to zero, `A`
 * furthest below it) — `A`-`Z` sorts before `a`-`z` in ASCII, so the whole negative range
 * sorts before the whole positive range, as it must. This lets the key space grow without
 * bound in either direction — appending after the last key ever handed out, or prepending
 * before the first — while any two keys of the SAME integer length still compare purely on
 * their digits, left to right.
 */

const DIGITS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'
const DIGIT_ZERO = DIGITS[0]!
const DIGIT_LAST = DIGITS[DIGITS.length - 1]!

function digitValue(char: string): number {
  return DIGITS.indexOf(char)
}

/** How many characters long the integer part starting with this head is. `a`-`z` (2-27,
 *  ascending): positive-length heads. `A`-`Z` (2-27, DESCENDING): negative-length heads —
 *  `Z` is the shortest (closest to the positive range), `A` the longest. */
function integerLength(head: string): number {
  if (head >= 'a' && head <= 'z') return head.charCodeAt(0) - 'a'.charCodeAt(0) + 2
  if (head >= 'A' && head <= 'Z') return 'Z'.charCodeAt(0) - head.charCodeAt(0) + 2
  throw new Error(`orderKey: not a valid integer head: ${head}`)
}

/** The integer part at the front of `key` — everything else is the fractional part. */
function integerPart(key: string): string {
  const length = integerLength(key[0]!)
  if (length > key.length) throw new Error(`orderKey: truncated integer part: ${key}`)
  return key.slice(0, length)
}

/** `x`, one step up, in the SAME digit width — or `null` once that width is exhausted (the
 *  head must change, one length category up, which the caller handles: see `orderKeyBetween`). */
function incrementInteger(x: string): string | null {
  const head = x[0]!
  const digits = x.slice(1).split('')
  let carry = true
  for (let i = digits.length - 1; carry && i >= 0; i -= 1) {
    const next = digitValue(digits[i]!) + 1
    if (next === DIGITS.length) {
      digits[i] = DIGIT_ZERO
    } else {
      digits[i] = DIGITS[next]!
      carry = false
    }
  }
  if (!carry) return head + digits.join('')
  // The digits alone overflowed — the head must move one length category.
  if (head === 'Z') return `a${DIGIT_ZERO}` // the boundary: shortest negative to shortest positive
  if (head === 'z') return null // the longest positive integer this scheme can express
  const nextHead = String.fromCharCode(head.charCodeAt(0) + 1)
  return nextHead > 'a' ? nextHead + digits.join('') + DIGIT_ZERO : nextHead + digits.slice(0, -1).join('')
}

/** The mirror of `incrementInteger`, one step down. */
function decrementInteger(x: string): string | null {
  const head = x[0]!
  const digits = x.slice(1).split('')
  let borrow = true
  for (let i = digits.length - 1; borrow && i >= 0; i -= 1) {
    const next = digitValue(digits[i]!) - 1
    if (next === -1) {
      digits[i] = DIGIT_LAST
    } else {
      digits[i] = DIGITS[next]!
      borrow = false
    }
  }
  if (!borrow) return head + digits.join('')
  if (head === 'a') return `Z${DIGIT_LAST}`
  if (head === 'A') return null // the longest negative integer this scheme can express
  const nextHead = String.fromCharCode(head.charCodeAt(0) - 1)
  return nextHead < 'Z' ? nextHead + digits.join('') + DIGIT_LAST : nextHead + digits.slice(0, -1).join('')
}

/**
 * One character strictly between two fractional parts `a` and `b` (`b` may be empty, meaning
 * "no upper bound"). Walks past whatever prefix the two already share, then either splits
 * the gap between their next digit in half, or — when there is no room to split — borrows
 * one more digit of precision and recurses. `a` may be empty (meaning "start of the digits"),
 * `b` may not be empty AND less than or equal to `a`; the caller guarantees that.
 */
function fractionalMidpoint(a: string, b: string): string {
  const digitA = a.length > 0 ? digitValue(a[0]!) : 0
  const digitB = b.length > 0 ? digitValue(b[0]!) : DIGITS.length
  if (a.length > 0 && b.length > 0 && a[0] === b[0]) {
    // Same leading digit on both sides: it is part of the answer verbatim, and the real
    // work is one level deeper.
    return a[0] + fractionalMidpoint(a.slice(1), b.slice(1))
  }
  if (digitB - digitA > 1) {
    const middle = Math.round((digitA + digitB) / 2)
    return DIGITS[middle]!
  }
  // The two digits are adjacent (or `b` has run out) — no room between them at this depth.
  // If `b` still has more after its first digit, its own prefix is already a valid answer
  // (it sorts after `a`'s prefix and before `b` itself, since it's a strict prefix of `b`).
  if (b.length > 1) return b[0]!
  // Otherwise go one digit deeper still, carrying `a`'s own leading digit (or zero) forward.
  return DIGITS[digitA] + fractionalMidpoint(a.slice(1), '')
}

/**
 * The order key at the very start (both `before` and `after` are `null`), or strictly
 * between two neighbours, or before the first / after the last of an existing list. `null`
 * on either side means "no neighbour there" — the very ends of the list.
 *
 * Throws only on a genuinely impossible request: `before` and `after` in the wrong order,
 * equal, or (astronomically unlikely in practice) the key space on that side is exhausted.
 */
export function orderKeyBetween(before: string | null, after: string | null): string {
  if (before !== null && after !== null && before >= after) {
    throw new Error(`orderKey: "${before}" is not before "${after}"`)
  }

  if (before === null && after === null) return `a${DIGIT_ZERO}`

  if (before === null) {
    // Before the first key that exists.
    const ib = integerPart(after!)
    const fb = after!.slice(ib.length)
    // `after` has a fractional part of its own: `after`'s bare integer prefix is already
    // strictly less than `after` (a proper prefix always sorts before the string it is a
    // prefix of) — reuse it rather than manufacture a shorter integer needlessly.
    if (ib < after!) return ib
    const decremented = decrementInteger(ib)
    if (decremented !== null) return decremented
    // The integer part is already at the very bottom of the scheme — make room in the
    // fractional part instead, below whatever `after` itself holds there.
    return ib + fractionalMidpoint('', fb)
  }

  if (after === null) {
    // After the last key that exists.
    const ib = integerPart(before)
    const fb = before.slice(ib.length)
    const incremented = incrementInteger(ib)
    if (incremented !== null) return incremented
    return ib + fractionalMidpoint(fb, '')
  }

  const ia = integerPart(before)
  const fa = before.slice(ia.length)
  const ib = integerPart(after)
  const fb = after.slice(ib.length)
  if (ia === ib) return ia + fractionalMidpoint(fa, fb)
  const incremented = incrementInteger(ia)
  if (incremented !== null && incremented < after) return incremented
  return ia + fractionalMidpoint(fa, '')
}
