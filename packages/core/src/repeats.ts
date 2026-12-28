/**
 * Katib core: TWO EXAMPLES THAT LOOK LIKE THE SAME THING (ADR 0261). A count puts two such lines beside
 * each other at its end, among those answered Yes, and the writer says whether they are. Nothing is
 * joined by itself: two headlines can be about one event and deserve two answers.
 *
 * WHAT IS ALIKE. Most of what is particular in the shorter line is in the other: the words they share
 * against all the words they have, a word weighing more the fewer lines of the pile it is in, so what
 * every advert says weighs little. Arabic words are read in one spelling and without «ال», and without a
 * «و» or a «ب» written on to their front where the pile has the word by itself. Two lines that each give numbers, and none the same, are two
 * things: two flats at two prices.
 *
 * It is weak in Arabic, as it was tried (`docs/studio/reference/two-instruments-design-2026-12-27.md`),
 * which is why it only asks. Pure.
 */
import { foldLine } from './broughtList'
import { yesOnce, type Counted } from './count'

const WORD = /[\p{L}\p{N}][\p{L}\p{M}\p{N}]*/gu
const AFFIX = /^(?:[وف]?(?:ال|بال|كال|لل))(?=\p{L}{3})/u
/** The site's name after the last bar of a headline. */
const SITE = /\s[-–|]\s[^-–|]{2,40}$/u

const wordsOf = (text: string): Set<string> => {
  // 6,000 is one number.
  const line = foldLine(text.replace(SITE, '')).replace(/(\d)[,٬](?=\d{3})/g, '$1')
  return new Set((line.match(WORD) ?? []).map((word) => (/\p{Script=Arabic}/u.test(word) ? word.replace(AFFIX, '') : word.replace(/(?<=[^s]{3})s$/, ''))).filter((word) => word.length > 1 || /\d/.test(word)))
}

/** More than this much of two lines, by weight, is the same words. */
const ALIKE = 0.5

/** The next two to look at: the first of a group and a later example, or null with none left. */
export function nextRepeat(examples: readonly Counted[]): [Counted, Counted] | null {
  const written = examples.map(({ text }) => wordsOf(text))
  const known = new Set(written.flatMap((has) => [...has]))
  const bare = (word: string) => (/^[وفبكل]\p{Script=Arabic}{3}/u.test(word) && known.has(word.slice(1)) ? word.slice(1) : word)
  const words = new Map(examples.map(({ id }, at) => [id, new Set([...written[at]!].map(bare))]))
  const lines = new Map<string, number>()
  for (const has of words.values()) for (const word of has) lines.set(word, (lines.get(word) ?? 0) + 1)
  const weight = (word: string) => Math.log((examples.length + 1) / lines.get(word)!) + 0.15
  const sum = (some: Iterable<string>) => [...some].reduce((all, word) => all + weight(word), 0)
  const alike = (a: Counted, b: Counted) => {
    const [one, other] = [words.get(a.id)!, words.get(b.id)!]
    const both = [...one].filter((word) => other.has(word))
    const numbers = (of: Set<string>) => [...of].some((word) => /\d/.test(word))
    if (both.filter((word) => !/\d/.test(word)).length < 2 || (numbers(one) && numbers(other) && !both.some((word) => /\d/.test(word)))) return false
    return (2 * sum(both)) / (sum(one) + sum(other)) > ALIKE
  }
  const groups = yesOnce(examples)
  for (const [at, later] of groups.entries())
    for (const earlier of groups.slice(0, at)) {
      const all = [earlier.one, ...earlier.with]
      const said = [later.one, ...later.with].some((one) => all.some((other) => one.apart?.includes(other.id) || other.apart?.includes(one.id)))
      if (!said && all.some((one) => alike(one, later.one))) return [earlier.one, later.one]
    }
  return null
}
