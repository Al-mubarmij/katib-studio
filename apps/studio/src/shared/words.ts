/**
 * THE WRITER'S WORDS LOOKED FOR, PUT IN ORDER, AND SAID IN A ROW (ADR 0243 point 9). A list with a search field asks
 * here what to keep, so Arabic is found as Find finds it: with or without its marks, whichever hamza an
 * alef carries, and its own figures as the others'. A list in alphabetical order asks here for the
 * order, which is the language's own.
 *
 * `arabicLaws.test.ts` fails on a search or an order made anywhere else.
 */
import { directionOfText, foldedText, isolateAuto } from '@katib/core'
import { sideOf } from '@katib/ui'

/** Whether one of these texts holds what was typed; with nothing typed, each does. */
export const holdsTyped = (typed: string, ...texts: readonly string[]): boolean => {
  const wanted = foldedText(typed.trim())
  return wanted === '' || texts.some((text) => foldedText(text).includes(wanted))
}

/** Whether two names are one, as they are read. */
export const sameName = (one: string, other: string): boolean => foldedText(one.trim()) === foldedText(other.trim())

/** The alphabetical order of these texts, in the language most of them are written in. */
export const alphabetical = (texts: readonly string[]): ((a: string, b: string) => number) =>
  new Intl.Collator(sideOf(texts) === 'rtl' ? 'ar' : 'en', { numeric: true, sensitivity: 'base' }).compare

/** Names in a row, "Lina, أمل, Sami": each set apart where one of them is Arabic, so they stand in their
 *  order whichever way the line runs. */
export const apart = (names: readonly (string | false | null | undefined)[], between = ', '): string => {
  const said = names.filter((name): name is string => Boolean(name))
  return (said.some((name) => directionOfText(name) === 'rtl') ? said.map(isolateAuto) : said).join(between)
}
