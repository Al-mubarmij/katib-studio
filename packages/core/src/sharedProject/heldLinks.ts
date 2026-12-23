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
 */
import type { StudioDocument } from '../document'
import { reanchorDurableTextRangeAfterEdit } from '../textRange'

export function linksHeldInPlace(previous: StudioDocument | undefined, next: StudioDocument): StudioDocument {
  if (!previous?.passageLinks || !next.passageLinks) return next
  const bodyOf = (doc: StudioDocument, id: string) => doc.sections.find((section) => section.id === id)?.body
  let moved = false
  const passageLinks = next.passageLinks.map((link) => {
    const { sectionId, state, start, end, quote } = link.manuscript
    const body = bodyOf(next, sectionId)
    if (state !== 'attached' || body === undefined || body.slice(start, end) === quote) return link
    const before = previous.passageLinks?.find(({ id }) => id === link.id)?.manuscript
    const old = bodyOf(previous, sectionId)
    if (before?.sectionId !== sectionId || old === undefined) return link
    const held = reanchorDurableTextRangeAfterEdit(before, old, body, { cut: link.exact ? 'keep' : 'detach' })
    if (held.state !== 'attached') return link
    moved = true
    return { ...link, manuscript: { ...held, sectionId } }
  })
  return moved ? { ...next, passageLinks } : next
}
