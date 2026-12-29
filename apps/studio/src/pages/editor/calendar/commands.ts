/**
 * The Campaign's rows in the menus and the palette (ADR 0258): New post with File's other new things,
 * Start post where the Message has "Make this a…", while a pillar is the part the writer is in, and
 * Insert's rows for the parts of a post. A phone's create button takes `type.new.`, a heading's menu
 * there `type.section.`, and its Insert `type.insert.`.
 *
 * Precedent: `reference/patterns/a-month-of-posts.md`.
 */
import { insertSectionAt, projectIdOf } from '@katib/core'
import { bioOf, MESSAGE_PAGE, placeOf, POST_FORMATS, PROFILE_PAGE } from '@katib/packs/posts'
import { bringSheet, isAdPage } from '../ads/adsHere'
import type { TypeParts } from '../typeParts'
import { pageRows, partOn, partRows, type Context } from './partRows'
import { toSameIdea } from './monthActs'
import { newPost } from './startPost'

/** Why a post cannot start from this pillar, or null where it can. */
export const NAME_FIRST = 'Name this pillar first.'

export const commands: NonNullable<TypeParts['commands']> = (acts, studio) => {
  const pillarIn = (c: Context) => {
    const part = partOn(studio, c)
    return part?.role === MESSAGE_PAGE.laneRole ? part : undefined
  }
  /** The names a post carries, of which one is its pillar. */
  const carried = () => studio().activeDocument?.sections.flatMap(({ threads }) => threads ?? []) ?? []
  const same = { needs: 'read', label: 'Same idea', menu: ['View'], group: 'lenses' }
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
    ...partRows(acts, studio),
    ...pageRows(acts, studio),
    {
      id: 'type.project.ads',
      needs: 'edit',
      label: 'Bring in an ad sheet…',
      menu: ['File'],
      group: 'export',
      visible: () => studio().documents.some((doc) => projectIdOf(doc) === studio().activeProject?.id && isAdPage(doc.formatId)),
      run: () => bringSheet(acts),
    },
  ]
}
