/** What the sheets a Campaign hands over share in saying a number (ADR 0258). */
import { outgoingOf, type Project } from '@katib/core'

const RULES = new Intl.PluralRules('ar')
/** A thing after its number, in the form `Intl.PluralRules` says: one and two have words of their own, three to
 *  ten are its plural, eleven to ninety-nine the thing with its تنوين, and a hundred the thing alone. `shown` is
 *  the number in the project's digits. */
export const countedInArabic = (count: number, shown: string, [one, two, few, many]: readonly [string, string, string, string]) => {
  const form = RULES.select(count)
  return form === 'one' ? one : form === 'two' ? two : `${shown} ${form === 'few' ? few : form === 'many' ? many : many.replace(/ًا$/, '')}`
}

/** The digits a sheet's own numbers are in: the project's, or, where those follow the words, the sheet's. */
export function sheetNumerals(project: Pick<Project, 'metadata'> | null, arabic: boolean) {
  const chosen = outgoingOf(project).numerals ?? 'latn'
  return chosen === 'context' ? (arabic ? 'arab' : 'latn') : chosen
}
