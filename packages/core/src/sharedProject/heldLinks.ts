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
 * Words that still need a source (VD-15) are held in place the same way.
 */
import type { StudioDocument } from '../document'
import { placeSourceNeeds, sourceNeedAfterEdit } from '../sourceNeeds'
import { reanchorDurableTextRangeAfterEdit } from '../textRange'

export function linksHeldInPlace(previous: StudioDocument | undefined, next: StudioDocument): StudioDocument {
  if (!previous) return next
  const sectionOf = (doc: StudioDocument, id: string) => doc.sections.find((section) => section.id === id)
  let moved = false
  const sections = next.sections.map((section) =>
    placeSourceNeeds(section, (need) => {
      const was = sectionOf(previous, section.id)
      const before = was?.[`need:${need.id}`]
      if (need.state !== 'attached' || section.body.slice(need.start, need.end) === need.quote || !before) return need
      const held = sourceNeedAfterEdit(before, was?.body, section.body)
      if (held.state !== 'attached') return need
      moved = true
      return { ...need, ...held }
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
