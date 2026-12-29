/** ON THE PAGE OF A PHONE MESSAGE (ADR 0259 point 11): under each wording what it is charged as, and in it
 *  the words that go into a second message, marked from where the first one ends, as X marks what is over a
 *  post's length. Pattern: `reference/patterns/a-phone-message-and-its-count.md`. */
import { Decoration } from 'prosemirror-view'
import { matchRanges } from '../canvas/find'
import { attrString } from '../canvas/schema'
import type { TypeOnPage, TypeParts } from '../typeParts'
import { lineUnder } from '../typeViews/underPart'
import { chargedAs, readMessage } from './message'
import './message.css'

export const messageOnPage: NonNullable<TypeParts['page']> = ({ document, format, project }): TypeOnPage | null => {
  if (format.sentAs !== 'sms') return null
  const wordings = readMessage(document, project).filter(({ messages }) => messages > 0)
  const byId = new Map(wordings.map((wording) => [wording.section.id, wording]))
  return {
    key: `charged:${wordings.map((wording) => `${wording.section.id}:${chargedAs(wording)}:${wording.endsAt}:${wording.section.body.length}`).join('|')}`,
    draw: (state) => {
      const drawn: Decoration[] = []
      state.doc.forEach((part, offset) => {
        const wording = byId.get(attrString(part, 'id'))
        if (!wording) return
        drawn.push(lineUnder(state, part, offset, wording.section.id, chargedAs(wording), wording.messages > 1))
        if (wording.endsAt === null) return
        for (const { from, to } of matchRanges(state.doc, { sectionId: wording.section.id, field: 'body', start: wording.endsAt, end: wording.section.body.length }))
          drawn.push(Decoration.inline(from, to, { class: 'ms-second' }))
      })
      return drawn
    },
  }
}
