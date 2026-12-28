/**
 * The Campaign's rows in the menus and the palette (ADR 0258): New post with File's other new things,
 * Start post where the Message has "Make this a…", while a pillar is the part the writer is in, and
 * Insert's rows for the parts of a post. A phone's create button takes `type.new.`, a heading's menu
 * there `type.section.`, and its Insert `type.insert.`.
 *
 * Precedent: `reference/patterns/a-month-of-posts.md`.
 */
import { insertSectionAt, rowSlotOf, unitAt } from '@katib/core'
import { tableOf } from '@katib/core/tableRows'
import { bioOf, MESSAGE_PAGE, placeOf, POST_FORMATS, POST_PART_ROLES, PROFILE_PAGE } from '@katib/packs/posts'
import { formatFor } from '@katib/packs'
import type { TypeParts } from '../typeParts'
import { addTableRow } from './rowActs'
import { toSameIdea } from './month'
import { newPost } from './startPost'

/** What these rows read of the registry's context (`app/commands.ts`). */
interface Context {
  formatId: string | null
  editor: { selectedSection: { id: string } | null } | null
}

/** Why a post cannot start from this pillar, or null where it can. */
export const NAME_FIRST = 'Name this pillar first.'

export const commands: NonNullable<TypeParts['commands']> = (acts, studio) => {
  const partIn = (c: Context) => studio().activeDocument?.sections.find(({ id }) => id === c.editor?.selectedSection?.id)
  const pillarIn = (c: Context) => {
    const part = partIn(c)
    return part?.role === MESSAGE_PAGE.laneRole ? part : undefined
  }
  /** The names a post carries, of which one is its pillar. */
  const carried = () => studio().activeDocument?.sections.flatMap(({ threads }) => threads ?? []) ?? []
  const same = { needs: 'view', label: 'Same idea', menu: ['View'], group: 'lenses' }
  const on = (names: readonly string[]) => toSameIdea(acts, studio().activeProject?.id ?? null, names)
  return [
    {
      ...same,
      id: 'type.document.idea',
      visible: (c: Context) => acts.view === null && c.formatId !== null && placeOf(c.formatId) !== null,
      enabled: () => carried().length > 0,
      whyDisabled: () => 'This post has no idea yet.',
      run: () => on(carried()),
    },
    {
      ...same,
      id: 'type.section.idea',
      visible: (c: Context) => acts.view === null && c.formatId === MESSAGE_PAGE.id,
      enabled: (c: Context) => Boolean(pillarIn(c)?.title.trim()),
      whyDisabled: (c: Context) => (pillarIn(c) ? NAME_FIRST : 'Put the cursor in a pillar first.'),
      run: (c: Context) => on([pillarIn(c)!.title.trim()]),
    },
    ...POST_FORMATS.map(({ id, label }) => ({
      id: `type.new.${id}`,
      needs: 'edit',
      label,
      menu: ['File', 'New post'],
      group: 'new',
      run: () => void newPost(studio(), acts.goToSection, id),
    })),
    ...POST_FORMATS.map(({ id, label }) => ({
      id: `type.section.${id}`,
      needs: 'edit',
      label,
      menu: ['Markers', 'Start post'],
      group: 'shorts',
      visible: (c: Context) => c.formatId === MESSAGE_PAGE.id,
      enabled: (c: Context) => Boolean(pillarIn(c)?.title.trim()),
      whyDisabled: (c: Context) => (pillarIn(c) ? NAME_FIRST : 'Put the cursor in a pillar first.'),
      run: (c: Context) => void newPost(studio(), acts.goToSection, id, { idea: pillarIn(c)?.title.trim() }),
    })),
    // Another wording for an account, after the last one it has.
    ...PROFILE_PAGE.structureTemplate.map(({ role, label }) => ({
      id: `type.insert.${role}`,
      needs: 'edit',
      label,
      menu: ['Insert', 'New bio'],
      group: 'sections',
      visible: (c: Context) => c.formatId === PROFILE_PAGE.id,
      run: () => {
        const { activeDocument, changeDocument } = studio()
        if (!activeDocument) return
        const id = crypto.randomUUID()
        const last = activeDocument.sections.findLastIndex((section) => bioOf(section.role) && section.role === role)
        void changeDocument(activeDocument.id, (doc) => insertSectionAt(doc, { id, role, title: label, body: '' }, last < 0 ? doc.sections.length : last + 1)).then((done) => done && acts.landed(id, { start: 0, end: 0 }))
      },
    })),
    ...POST_PART_ROLES.map((role) => {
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
          const here = unitAt(sections, activeFormat, partIn(c)?.id ?? null)?.unit
          if (slot(c)?.rows?.across) return acts.landed(addTableRow(studio(), here && rowSlotOf(activeFormat, here[0]!)?.rows.across && here[0]!.id), { start: 0, end: 0 })
          const id = crypto.randomUUID()
          const title = activeFormat.structureIn?.[projectLanguage.language ?? '']?.find((part) => part.role === role)?.title ?? slot(c)?.label ?? ''
          const at = here ? sections.indexOf(here.at(-1)!) : -1
          void changeDocument(activeDocument.id, (doc) => insertSectionAt(doc, { id, role, title, body: '' }, at < 0 ? doc.sections.length : at + 1)).then((done) => done && acts.landed(id, { start: 0, end: 0 }))
        },
      }
    }),
  ]
}
