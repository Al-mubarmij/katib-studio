/**
 * INSERT ▸ PART OF THE POST, for a post wherever it is written: a Campaign's, and one of the Notebook's
 * (ADR 0258, ADR 0262). And INSERT ▸ PART OF THE PAGE, for the words of a page of a site that are not read on it:
 * its search result, its shared link and what its pictures say (ADR 0259 point 11).
 *
 * Precedent: `reference/patterns/a-month-of-posts.md`, `reference/patterns/a-page-in-a-search-and-as-a-link.md`.
 */
import { insertSectionAt, languageOfPage, rowSlotOf, unitAt } from '@katib/core'
import { tableOf } from '@katib/core/tableRows'
import { formatFor, previewFrameFor } from '@katib/packs'
import { ON_A_PAGE, placeOf, POST_PART_ROLES } from '@katib/packs/posts'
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
        const { activeDocument, activeFormat } = studio()
        if (!activeDocument || !activeFormat) return
        const { sections } = activeDocument
        const here = unitAt(sections, activeFormat, partOn(studio, c)?.id ?? null)?.unit
        if (slot(c)?.rows?.across) return acts.landed(addTableRow(studio(), here && rowSlotOf(activeFormat, here[0]!)?.rows.across && here[0]!.id), { start: 0, end: 0 })
        const at = here ? sections.indexOf(here.at(-1)!) : -1
        put(acts, studio, role, at < 0 ? null : at + 1)
      },
    }
  })
}

/** An empty part with its own name, in the language its page is in, and the caret under it. */
function put(acts: Parameters<Rows>[0], studio: Parameters<Rows>[1], role: string, at: number | null) {
  const { activeDocument, activeFormat, activeProject, projectLanguage, changeDocument } = studio()
  if (!activeDocument || !activeFormat) return
  const id = crypto.randomUUID()
  const language = languageOfPage(activeProject, activeDocument.id, projectLanguage.language) ?? ''
  const title = activeFormat.structureIn?.[language]?.find((part) => part.role === role)?.title ?? activeFormat.structureTemplate.find((slot) => slot.role === role)?.label ?? ''
  void changeDocument(activeDocument.id, (doc) => insertSectionAt(doc, { id, role, title, body: '' }, at ?? doc.sections.length)).then((done) => done && acts.landed(id, { start: 0, end: 0 }))
}

/** Those of a search and of a link stand after the page's own words; what a picture says, by the part it is in. */
export const pageRows: Rows = (acts, studio) =>
  ON_A_PAGE.map(({ role, label, max }) => ({
    id: `type.insert.page.${role}`,
    needs: 'edit',
    label,
    menu: ['Insert', 'Part of the page'],
    group: 'sections',
    visible: (c: Context) => c.formatId !== null && previewFrameFor(formatFor(c.formatId))?.link !== undefined,
    enabled: () => max !== 1 || studio().activeDocument?.sections.every((section) => section.role !== role) === true,
    whyDisabled: () => 'This page has one already.',
    run: (c: Context) => {
      const here = max === 1 ? -1 : (studio().activeDocument?.sections.findIndex(({ id }) => id === c.editor?.selectedSection?.id) ?? -1)
      put(acts, studio, role, here < 0 ? null : here + 1)
    },
  }))
