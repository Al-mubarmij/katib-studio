/**
 * STARTING A POST (ADR 0258): from a day of the Calendar, from the button over it, from File, or from
 * a pillar of the Message, whose name it carries. Every way opens the same page, empty, with its own
 * parts, and the caret in the first.
 *
 * Precedent: `reference/patterns/a-month-of-posts.md` (steps 1 and 2).
 */
import type { StudioDocument } from '@katib/core'
import { setDay, withIdea, type Day } from '@katib/core/posts'
import { POST_PLATFORMS } from '@katib/packs/posts'
import { currentWindowClass } from '@/shared/useCompactShell'
import type { StudioValue } from '@/features/session/StudioProvider'
import type { useWrites } from '@/shared/projectLimit'
import type { MenuBarItem } from '../MenuBar'
import type { TypeActs } from '../typeParts'

export async function newPost({ activeProject, createDocument }: Pick<StudioValue, 'activeProject' | 'createDocument'>, goTo: TypeActs['goToSection'], formatId: string, { day = null, idea = null }: { day?: Day | null; idea?: string | null } = {}): Promise<void> {
  if (!activeProject) return
  let made: StudioDocument | undefined
  // A post is called what the writer calls it; until then the studio says Untitled of it.
  await createDocument(formatId, activeProject.id, undefined, (doc) => (made = withIdea(setDay({ ...doc, title: '' }, day), idea, [])))
  const first = made?.sections[0]
  if (made && first) goTo(made.id, first.id, currentWindowClass() === 'compact' ? undefined : { start: 0, end: 0 })
}

/** The kinds of post, a platform after a platform: one list on the desk, whose menus open no second
 *  one, and a group for each on a phone, where a group opens in place. */
export function kindRows(run: (formatId: string) => void, phone = false): MenuBarItem[] {
  return POST_PLATFORMS.flatMap(({ id, label, kinds }, index): MenuBarItem[] => {
    const rows = kinds.map(({ label: kind, format }) => ({ kind: 'action' as const, id: `post.${format.id}`, label: phone && kinds.length > 1 ? kind : format.label, run: () => run(format.id) }))
    if (phone) return kinds.length > 1 ? [{ kind: 'submenu', id: `post.${id}`, label, items: rows }] : rows
    return index === 0 ? rows : [{ kind: 'separator', id: `post.${id}` }, ...rows]
  })
}

/** The same rows for a role that may not write: there, greyed, with the reason. */
export const greyed = (rows: MenuBarItem[], edits: ReturnType<typeof useWrites>): MenuBarItem[] =>
  rows.map((row) => (row.kind === 'action' ? edits.row(row) : row.kind === 'submenu' ? { ...row, items: greyed(row.items, edits) } : row))
