/** Katib core: the same words in other capitals, "89 Riyals a Month, All In" for "89 riyals a month, all in"
 *  (ADR 0259 point 8). A capital on the first letter alone is a sentence's, and says nothing. New words take
 *  the capitals of the ones they replace, as Word's Replace does with Match case off. Pure. */

const plain = (text: string) => text.normalize('NFC')

/** Not the capitals these words were typed in, leaving out their first letter. */
export function hasOtherCapitals(found: string, typed: string): boolean {
  const [one, other] = [plain(found), plain(typed)]
  return one.slice(1) !== other.slice(1) && one.toLowerCase() === other.toLowerCase()
}

const WORD = /[\p{L}\p{M}\p{N}'’]+/gu
const upper = (word: string) => word.toLocaleUpperCase('en')
const isUpper = (word: string) => word !== word.toLowerCase() && word === upper(word)
const capital = (word: string) => upper(word.charAt(0)) + word.slice(1)
const isCapital = (word: string) => /^\p{Lu}/u.test(word)
/** The small words a title leaves small. */
const SMALL = /^(?:an?|the|and|or|of|to|in|on|at|by|for|per|as|with|from)$/i

/** The new words in the capitals of the ones they replace, where those are not as they were typed. */
export function inTheCapitalsOf(found: string, typed: string, to: string): string {
  // With no capital of its own it takes the new words as they were typed.
  if (found === found.toLowerCase() || plain(found) === plain(typed) || plain(found).toLowerCase() !== plain(typed).toLowerCase()) return to
  const was = found.match(WORD) ?? []
  const said = typed.match(WORD) ?? []
  const lettered = was.filter((word) => word.toLowerCase() !== upper(word))
  if (lettered.length > 0 && lettered.every(isUpper) && lettered.join('').length > 1) return upper(to)
  const own = new Map(was.slice(1).map((word) => [word.toLowerCase(), word]))
  // Capitals the writer did not type, on more than the first word: a title's.
  const isTitle = was.some((word, index) => index > 0 && isCapital(word) && !isCapital(said[index] ?? ''))
  let first = true
  return to.replace(WORD, (word) => {
    const [starts, same] = [first, own.get(word.toLowerCase())]
    first = false
    if (same) return same
    return (starts && isCapital(was[0] ?? '')) || (isTitle && !SMALL.test(word)) ? capital(word) : word
  })
}
