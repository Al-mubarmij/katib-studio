/** ON THE PAGE, under a string that is over its room (ADR 0259 point 11): by how much, in each language it is
 *  over in. One that fits says nothing here. Pattern: `reference/patterns/room-for-a-string.md`. */
import type { Decoration } from 'prosemirror-view'
import { attrString } from '../canvas/schema'
import type { TypeOnPage, TypeParts } from '../typeParts'
import { lineUnder } from '../typeViews/underPart'
import { lengthsOf } from './strings'

export const roomsOnPage: NonNullable<TypeParts['page']> = ({ document, format }): TypeOnPage | null => {
  if (!format.givesRoom) return null
  const over = new Map(
    document.sections.flatMap((section) => {
      const lines = lengthsOf(document, section).filter((one) => one.over)
      return lines.length > 0 ? [[section.id, lines.map(({ language, said }) => (language ? `${language}: ${said}` : said)).join(' ')] as const] : []
    }),
  )
  if (over.size === 0) return null
  return {
    key: `rooms:${JSON.stringify([...over])}`,
    draw: (state) => {
      const drawn: Decoration[] = []
      state.doc.forEach((part, offset) => {
        const id = attrString(part, 'id')
        const said = over.get(id)
        if (said) drawn.push(lineUnder(state, part, offset, id, said, true))
      })
      return drawn
    },
  }
}
