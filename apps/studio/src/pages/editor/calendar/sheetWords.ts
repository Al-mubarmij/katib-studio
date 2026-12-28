/** What the sheets a Campaign hands over share in saying a number (ADR 0258). */
import { outgoingOf, type Project } from '@katib/core'

/** Three to ten of a thing are its plural in Arabic, one and two have words of their own, and any other
 *  number takes the thing itself. */
export const countedInArabic = (count: number, shown: string, [one, two, few, many]: readonly [string, string, string, string]) => (count === 1 ? one : count === 2 ? two : `${shown} ${count % 100 >= 3 && count % 100 <= 10 ? few : many}`)

/** The digits a sheet's own numbers are in: the project's, or, where those follow the words, the sheet's. */
export function sheetNumerals(project: Pick<Project, 'metadata'> | null, arabic: boolean) {
  const chosen = outgoingOf(project).numerals ?? 'latn'
  return chosen === 'context' ? (arabic ? 'arab' : 'latn') : chosen
}
