/**
 * A SENTENCE PUT INTO A PIECE WITH WHAT IT RESTS ON (ADR 0261): at the end of the piece's first part, the
 * proof among the piece's materials, and the two linked as any words are linked to a source, so a press on
 * the sentence opens the proof. The first part is the first of the piece's own: one an episode takes from
 * its template is the show's.
 *
 * What was already put in is not put in twice: the same proof is one material, linked again.
 */
import { addMaterial, addMaterialPassageLink, updateSection, type MaterialItem, type StudioDocument } from '@katib/core'

/** What somebody found, and the words that say it. */
export interface Found {
  sentence: string
  proof: Pick<MaterialItem, 'title' | 'body' | 'proof'>
  /** The words of the proof the sentence stands on. */
  on: { start: number; end: number }
}

export interface Landed {
  doc: StudioDocument
  materialId: string
  sectionId: string
  start: number
  end: number
}

export function withProof(doc: StudioDocument, { sentence, proof, on }: Found): Landed | null {
  const id = () => crypto.randomUUID()
  const section = doc.sections.find((one) => !doc.sectionLinks?.[one.id]) ?? doc.sections[0]
  if (!section) return null
  const before = section.body.trimEnd()
  const start = before === '' ? 0 : before.length + 2
  const end = start + sentence.length
  const held = doc.materials?.find(({ body, proof: lines }) => lines === proof.proof && body === proof.body)
  const material: MaterialItem = held ?? { id: id(), sources: [], ...proof }
  const written = updateSection(held ? doc : addMaterial(doc, material), section.id, { body: before === '' ? sentence : `${before}\n\n${sentence}` })
  const linked = addMaterialPassageLink(written, material.id, on.start, on.end, section.id, start, end, {
    linkId: id(),
    materialAnchorId: id(),
    manuscriptAnchorId: id(),
    now: new Date().toISOString(),
  })
  return { doc: linked, materialId: material.id, sectionId: section.id, start, end }
}
