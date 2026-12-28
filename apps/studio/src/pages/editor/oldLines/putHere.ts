/**
 * A LINE WRITTEN BEFORE, ONTO THE OPEN PAGE (ADR 0262 point 6): a paragraph of its own where the caret
 * is, once, as one step of Undo. What comes with it, and what does not, is `@katib/core/oldLines`.
 *
 * It is marked at its side until the writing round it changes, so it is seen where it landed.
 */
import { Decoration } from 'prosemirror-view'
import { putLine, type OldLine, type PutLine } from '@katib/core/oldLines'
import { matchRanges } from '../canvas/find'
import type { TypeActs, TypeOnPage, TypeParts } from '../typeParts'

/** The last one put in, and the part it is in as it was then. */
let landed: { docId: string; sectionId: string; start: number; end: number; body: string } | null = null

export function putHere(acts: TypeActs, line: OldLine): void {
  const caret = acts.caret()
  let put: PutLine | null = null
  acts.studio().applyDocumentOperation((doc) => (put = putLine(doc, line, caret))?.doc ?? doc)
  if (!put) return
  const { doc, sectionId, start, end } = put as PutLine
  landed = { docId: doc.id, sectionId, start, end, body: doc.sections.find(({ id }) => id === sectionId)!.body }
  acts.landed(sectionId, { start, end })
}

export const lineOnPage = ({ document: doc, phone }: Parameters<NonNullable<TypeParts['page']>>[0]): TypeOnPage | null => {
  const here = landed
  // A phone marks the words it goes to by itself.
  if (phone || here?.docId !== doc.id || doc.sections.find(({ id }) => id === here.sectionId)?.body !== here.body) return null
  return {
    key: `line:${here.sectionId}:${here.start}:${here.end}`,
    draw: (state) =>
      matchRanges(state.doc, { sectionId: here.sectionId, field: 'body', start: here.start, end: here.end }).map(({ from }) => {
        const at = state.doc.resolve(from)
        return Decoration.node(at.before(), at.after(), { class: 'ol-landed' })
      }),
  }
}
