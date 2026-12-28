/**
 * INSERT ▸ PART OF THE POST, for a post wherever it is written: a Campaign's, and one of the Notebook's
 * (ADR 0258, ADR 0262).
 *
 * Precedent: `reference/patterns/a-month-of-posts.md`.
 */
import { insertSectionAt, rowSlotOf, unitAt } from '@katib/core'
import { tableOf } from '@katib/core/tableRows'
import { formatFor } from '@katib/packs'
import { placeOf, POST_PART_ROLES } from '@katib/packs/posts'
import type { TypeParts } from '../typeParts'
import { addTableRow } from './rowActs'

/** What these rows read of the registry's context (`app/commands.ts`). */
export interface Context {
  formatId: string | null
  editor: { selectedSection: { id: string } | null } | null
}

type Rows = NonNullable<TypeParts['commands']>
export const partOn = (studio: Parameters<Rows>[1], c: Context) => studio().activeDocument?.sections.find(({ id }) => id === c.editor?.selectedSection?.id)

export const partRows: Rows = (acts, studio) => {
  return POST_PART_ROLES.map((role) => {
    const slot = (c: Context) => (c.formatId !== null && placeOf(c.formatId) ? formatFor(c.formatId).structureTemplate.find((one) => one.role === role) : undefined)
    /** A table's row is put in whole, by its first column's role; its other columns have no row here. */
    const table = (c: Context) => slot(c) && tableOf(formatFor(c.formatId!))
    return {
      id: `type.insert.${role}`,
      needs: 'edit',
      label: (c: Context) => (slot(c)?.rows?.across?.one ?? slot(c)?.label) || role,
      menu: ['Insert', 'Part of the post'],
      group: 'sections',
      visible: (c: Context) => slot(c) !== undefined && table(c)?.rows.across.roles.includes(role) !== true,
      enabled: (c: Context) => slot(c)?.max !== 1 || studio().activeDocument?.sections.every((section) => section.role !== role) === true,
      whyDisabled: () => 'This post has one already.',
      // After the part the writer is in, with the part's own name, and the caret under it.
      run: (c: Context) => {
        const { activeDocument, activeFormat, projectLanguage, changeDocument } = studio()
        if (!activeDocument || !activeFormat) return
        const { sections } = activeDocument
        const here = unitAt(sections, activeFormat, partOn(studio, c)?.id ?? null)?.unit
        if (slot(c)?.rows?.across) return acts.landed(addTableRow(studio(), here && rowSlotOf(activeFormat, here[0]!)?.rows.across && here[0]!.id), { start: 0, end: 0 })
        const id = crypto.randomUUID()
        const title = activeFormat.structureIn?.[projectLanguage.language ?? '']?.find((part) => part.role === role)?.title ?? slot(c)?.label ?? ''
        const at = here ? sections.indexOf(here.at(-1)!) : -1
        void changeDocument(activeDocument.id, (doc) => insertSectionAt(doc, { id, role, title, body: '' }, at < 0 ? doc.sections.length : at + 1)).then((done) => done && acts.landed(id, { start: 0, end: 0 }))
      },
    }
  })
}
