/** ANOTHER PAGE OF THE SAME KIND, READ AGAINST THE OPEN ONE (ADR 0259 point 11): two versions of an ad, two
 *  emails with one idea. Part by part in the open one's order, with the words that differ. */
import { partTitle, type Format, type StudioDocument } from '@katib/core'
import { bothReadings, type Stretch } from '@katib/core/answers'

export interface ComparedPart {
  /** The other page's own part. */
  id: string
  title: string
  words: Stretch[]
}

export function comparedParts(open: StudioDocument, other: StudioDocument, format: Format | null): ComparedPart[] {
  const waiting = [...open.sections]
  const its = other.sections.map((section) => {
    // The first of the same kind that no part before this one stands against; one with no kind, by its name.
    const at = waiting.findIndex(({ role, title }) => (section.role ? role === section.role : !role && title.trim() === section.title.trim()))
    const against = at < 0 ? undefined : waiting.splice(at, 1)[0]
    return { section, body: against?.body.trim() ?? '' }
  })
  return its.flatMap(({ section, body }) => {
    const words = bothReadings(body, section.body.trim()).after.filter(({ text }) => text)
    return words.length > 0 ? [{ id: section.id, title: partTitle(section, other.sections, format), words }] : []
  })
}
