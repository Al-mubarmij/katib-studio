/**
 * A ROW OF A TABLE, TAKEN WHOLE (ADR 0258): what the page's own acts do where the caret is in a film's
 * shot or in a story. The rules are core's (`tableRows.ts`); this gives them the open document.
 */
import { rowSlotOf } from '@katib/core'
import { addRow, rowsDivided, rowsJoined, setRowSeconds, setSaidBy, tableReadout, type RowStamp } from '@katib/core/tableRows'
import type { useStudio } from '@/features/session/StudioProvider'
import type { TypeParts } from '../typeParts'

type Studio = ReturnType<typeof useStudio>

/** New ids for a row's parts, the first of them known beforehand, so that the caret can go to it. */
export function stampFor(studio: Pick<Studio, 'projectLanguage'>, first?: string): RowStamp {
  let given = first
  const mintId = () => {
    const id = given ?? crypto.randomUUID()
    given = undefined
    return id
  }
  return { mintId, language: studio.projectLanguage.language }
}

/** An empty row after the one a part is in, or after the last. The id is of its first part. */
export function addTableRow(studio: Studio, afterId?: string | false | null): string {
  const { activeDocument, activeFormat, changeDocument } = studio
  const first = crypto.randomUUID()
  if (activeDocument && activeFormat) void changeDocument(activeDocument.id, (doc) => addRow(doc, activeFormat, afterId || null, stampFor(studio, first)))
  return first
}

export const row: NonNullable<TypeParts['row']> = (studio, sectionId) => {
  const { activeDocument, activeFormat: format } = studio
  const part = activeDocument?.sections.find(({ id }) => id === sectionId)
  if (!part || !format || !rowSlotOf(format, part)?.rows.across) return null
  return {
    add: () => addTableRow(studio, part.id),
    divide: (between) => {
      const land = between ? crypto.randomUUID() : null
      return { land, arrange: (divided, newId) => rowsDivided(divided, format, part.id, newId, { ...stampFor(studio, land ?? undefined), between }) }
    },
    join: (doc, join) => rowsJoined(doc, format, part.id, join),
  }
}

export const readout: NonNullable<TypeParts['readout']> = tableReadout

export const keepSeconds = (studio: Studio, partId: string, seconds: number | null) =>
  void studio.changeDocument(studio.activeDocument!.id, (doc) => setRowSeconds(doc, studio.activeFormat!, partId, seconds, stampFor(studio)))

export const keepSaidBy = (studio: Studio, partId: string, name: string) =>
  void studio.changeDocument(studio.activeDocument!.id, (doc) => setSaidBy(doc, studio.activeFormat!, partId, name, stampFor(studio)))
