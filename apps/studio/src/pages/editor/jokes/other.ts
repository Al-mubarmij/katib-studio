/** The same joke in another language, beside the one she is in (ADR 0262 SU-4). */
import { insertSectionAt, type Section } from '@katib/core'
import { setAlso } from '@katib/core/inTwoLanguages'
import type { TypeActs } from '../typeParts'

export const HEADING = 'Other language'

const PANE = 'joke:'
export const paneOf = (jokeId: string) => `${PANE}${jokeId}`
export const jokeOfPane = (pane: string) => (pane.startsWith(PANE) ? pane.slice(PANE.length) : null)

/** The caret in the joke and not in its name: it is written as it is said, and named after or never. */
export const WRITE = { start: 0, end: 0 }

/** An empty joke after this one, tied to it, with the caret in it and this one beside; on a phone it is one
 *  touch away, over the words. */
export async function writeOther(acts: TypeActs, page: string, of: Section, phone: boolean): Promise<void> {
  const joke = { id: crypto.randomUUID(), title: '', body: '' }
  const made = await acts.studio().changeDocument(page, (doc) => {
    const at = doc.sections.findIndex(({ id }) => id === of.id)
    return at < 0 ? doc : setAlso(insertSectionAt(doc, joke, at + 1), of.id, joke.id, true)
  })
  if (!made) return
  acts.goToSection(page, joke.id, WRITE)
  if (!phone) acts.showPane(paneOf(of.id))
}
