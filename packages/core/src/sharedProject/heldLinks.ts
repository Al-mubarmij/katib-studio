/**
 * Katib core: the writing's source links as someone else's typing arrives (ADR 0257 VD-5).
 *
 * The manuscript travels as steps and a link as a record of its own, so between the two, and for
 * good where two people typed in one section at once, a link's place can be that of a body this
 * studio no longer has. The next letter typed here would then look for the link's words, not find
 * them, and let the link go for everyone: a quote could never be said to have changed.
 *
 * So a link that does not stand in the body as it is now is moved from the last document read, in
 * which it did, by the change between the two. One that stands is left alone: its record is right.
 * What a section keeps on its own words (`pins.ts`) is held in place the same way, and the take of a
 * line that is told is the one whose words are there.
 */
import type { StudioDocument } from '../document'
import { isLine, isPin, pinAfterEdit, pinAt, placeBetween, placePins, toldBy } from '../pins'
import { reanchorDurableTextRangeAfterEdit } from '../textRange'

export function linksHeldInPlace(previous: StudioDocument | undefined, next: StudioDocument): StudioDocument {
  if (!previous) return next
  const sectionOf = (doc: StudioDocument, id: string) => doc.sections.find((section) => section.id === id)
  let moved = false
  const sections = next.sections.map((section) =>
    placePins(section, (pin, key) => {
      const was = sectionOf(previous, section.id)
      const before: unknown = was?.[key]
      if (pin.state !== 'attached' || section.body.slice(pin.start, pin.end) === pin.quote || !isPin(before)) return pin
      // Other words where a line stands are the line's, whoever typed them, between what stood round it.
      const place = isLine(pin) ? placeBetween(pin, section.body) : null
      const held = (place && pinAt(pin, section.body, ...place)) ?? pinAfterEdit(before, was?.body, section.body, key)
      if (held.state !== 'attached') return pin
      moved = true
      return { ...pin, ...held, ...(isLine(pin) && { told: toldBy(section, pin, held.quote) }) }
    }),
  )
  const passageLinks = next.passageLinks?.map((link) => {
    const { sectionId, state, start, end, quote } = link.manuscript
    const body = sectionOf(next, sectionId)?.body
    if (state !== 'attached' || body === undefined || body.slice(start, end) === quote) return link
    const before = previous.passageLinks?.find(({ id }) => id === link.id)?.manuscript
    const old = sectionOf(previous, sectionId)?.body
    if (before?.sectionId !== sectionId || old === undefined) return link
    const held = reanchorDurableTextRangeAfterEdit(before, old, body, { cut: link.exact ? 'keep' : 'detach' })
    if (held.state !== 'attached') return link
    moved = true
    return { ...link, manuscript: { ...held, sectionId } }
  })
  return moved ? { ...next, sections, ...(passageLinks && { passageLinks }) } : next
}
