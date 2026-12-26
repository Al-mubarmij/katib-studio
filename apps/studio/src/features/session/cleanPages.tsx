/**
 * WHAT WAS DELETED FOR GOOD LEAVES WHAT THIS TAB HOLDS IN MEMORY (C9-4; ADR 0259 point 2): the page
 * on the screen, the pages left open, and every step of Undo and Redo of both, which would
 * otherwise bring it back. The writing itself is not touched, so nothing becomes unsaved.
 *
 * Drawn while a project that has deleted something is open, whoever deleted it: this tab, another
 * tab of the same project, or somebody else in a shared one. A project of the writer's own has its
 * stores gone over as well (`deletedMaterials.ts`), when it opens and once more a moment later, for
 * a save that was on its way when the deletion came.
 */
import { useEffect, useMemo, type RefObject } from 'react'
import { projectIdOf, type Project, type StudioDocument } from '@katib/core'
import { goneMaterials, withoutMaterials, type DeletedMaterial } from '@katib/core/deleteForGood'
import type { StudioStorage } from '@/shared/persistence/studioStorage'
import { goOver, rememberDeleted } from './deletedMaterials'
import type { OpenPages } from './openPages'
import type { EditSnapshot } from './StudioProvider'
import type { UndoStack } from './undoStack'

/** A save begun before the deletion was heard of has landed by then. */
const ONCE_MORE_MS = 10_000

export interface CleanPagesProps {
  /** The stores themselves: the pages left open stand before them in the provider's own door. */
  storage: StudioStorage
  project: Project
  /** Kept on this device only. */
  own: boolean
  page: StudioDocument
  /** The page as every act reads it, and how a new one is shown. */
  at: RefObject<StudioDocument | null>
  show: (doc: StudioDocument) => void
  undo: RefObject<UndoStack<EditSnapshot>>
  /** What each step changed, in a shared project (`ownChange.ts`). */
  changes: RefObject<WeakMap<EditSnapshot, { from: EditSnapshot; to: EditSnapshot }>>
  pages: OpenPages
}

export default function CleanPages({ storage, project, own, page, at, show, undo, changes, pages }: CleanPagesProps) {
  // The record is read again with every change to the project; it is the same until it says more.
  const said = JSON.stringify(project.deletedMaterials)
  const deleted = useMemo(() => JSON.parse(said) as DeletedMaterial[], [said])
  const projectId = project.id

  useEffect(() => {
    const gone = goneMaterials(deleted)
    // In place: a step's own object is what `changes` knows it by.
    const clean = (step: EditSnapshot) => {
      const { doc, cuts, project: record } = step
      Object.assign(step, { doc: withoutMaterials(doc, gone), cuts: withoutMaterials(cuts, gone), project: record && { ...withoutMaterials(record, gone), deletedMaterials: deleted } })
    }
    const cleanSteps = ({ past, future }: UndoStack<EditSnapshot>) => {
      for (const step of [...past, ...future]) {
        clean(step)
        const change = changes.current.get(step)
        if (change) for (const side of [change.from, change.to]) if (side !== step) clean(side)
      }
    }
    cleanSteps(undo.current)
    for (const left of pages.all()) {
      if (projectIdOf(left.doc) !== projectId) continue
      cleanSteps(left.undo)
      left.doc = withoutMaterials(left.doc, gone)
    }
    const now = at.current
    const next = withoutMaterials(now, gone)
    if (next && next !== now) {
      at.current = next
      show(next)
    }
    // A page's material lists are new objects when it holds another material than it did.
  }, [deleted, projectId, page.id, page.materials, page.passageLinks, page.markedPassages, at, changes, pages, show, undo])

  useEffect(() => {
    if (!own) return rememberDeleted(storage, deleted)
    const go = () => void goOver(storage, { id: projectId, deletedMaterials: deleted }).catch((error: unknown) => console.error('A deleted material could not be taken out of a store', error))
    go()
    const again = setTimeout(go, ONCE_MORE_MS)
    return () => clearTimeout(again)
  }, [deleted, own, projectId, storage])

  return null
}
