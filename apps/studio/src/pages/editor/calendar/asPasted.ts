/** A post's words as they are pasted, and counted as the platform counts them (ADR 0258): what Copy
 *  gives, the feed draws and the counts are made of. */
import { capCount, inShownNumerals, outgoingOf, type CapCount, type LengthCap, type Project, type Section, type StudioDocument } from '@katib/core'
import { postText } from '@katib/core/postText'
import { xCount } from '@katib/core/xCount'

type Holder = Pick<Project, 'metadata'> | null | undefined

/** The document as it goes out, its digits as the project writes them. */
export const asItGoesOut = (doc: StudioDocument, project: Holder): StudioDocument => inShownNumerals(doc, outgoingOf(project).numerals)

export const countPasted = (doc: StudioDocument, project: Holder, { id }: Pick<Section, 'id'>, cap: LengthCap): CapCount => {
  const out = asItGoesOut(doc, project)
  const section = out.sections.find((one) => one.id === id)
  return capCount(section ? postText(out, section) : '', cap, xCount)
}

export { postText, xCount }
