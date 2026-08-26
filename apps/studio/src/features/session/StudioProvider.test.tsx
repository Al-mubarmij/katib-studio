/**
 * The studio's side of the ONE-undo bargain (ADR 0014 stage 3).
 *
 * When the writing canvas is on, the canvas remembers what was typed in it. So the
 * studio must record those edits WITHOUT putting a step on its own stack — or ⌘Z would
 * take the same keystroke back twice, once from each stack. What must NOT change is
 * everything else about an edit: the words land, the document goes dirty, the save
 * works. That bargain is what these tests hold in place.
 *
 * They run the real provider in a real (headless) React tree, because the thing being
 * checked is exactly the wiring between the two.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { listFormats } from '@katib/packs'
import {
  DEFAULT_PROJECT_ID,
  createDocument,
  createProject,
  serializeKtb,
  type DocumentVersion,
  type DocumentRepository,
  type DocumentSummary,
  type Project,
  type ProjectRepository,
  type StudioDocument,
} from '@katib/core'
import {
  persistBackCatalogueDocument,
  StudioProvider,
  useStudio,
  type StudioValue,
} from './StudioProvider'
import { type CanvasHistory } from './undoRoute'
import { readTakes } from '@/shared/persistence/takesStore'
import { listVersions } from '@/shared/persistence/versionsStore'
import { readBackup, writeBackup } from '@/shared/persistence/crashBackup'
import { appendCut, CUTS_KEY, listCuts, makeCut, replaceCutsVerified } from '@/shared/persistence/cutsStore'
import { exportLibraryToKtb, importKtbIntoLibrary } from '@/shared/persistence/ktbArchive'

declare global {
  // React's own flag for "act() is available here" — set once, for this file.
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

/** A repository that keeps everything in a Map. Real enough; no IndexedDB in sight. */
class MemoryDocuments implements DocumentRepository {
  readonly docs = new Map<string, StudioDocument>()

  list(): Promise<DocumentSummary[]> {
    return Promise.resolve(
      [...this.docs.values()].map((doc) => ({
        id: doc.id,
        title: doc.title,
        formatId: doc.formatId,
        status: doc.status,
        updatedAt: doc.updatedAt,
        wordCount: 0,
        // The real repositories carry membership into the summary, and the provider
        // reads it for every "which documents are in this project?" question. A stub
        // that dropped it made every document look unfiled, which quietly disabled the
        // project-shaped behaviour these tests are here to check.
        projectId: doc.projectId,
      })),
    )
  }

  get(id: string): Promise<StudioDocument | undefined> {
    return Promise.resolve(this.docs.get(id))
  }

  save(doc: StudioDocument): Promise<void> {
    this.docs.set(doc.id, doc)
    return Promise.resolve()
  }

  delete(id: string): Promise<void> {
    this.docs.delete(id)
    return Promise.resolve()
  }
}

const projectRecords = new Map<string, Project>()
const noProjects: ProjectRepository = {
  list: () => Promise.resolve([...projectRecords.values()]),
  save: (project) => { projectRecords.set(project.id, project); return Promise.resolve() },
  delete: (id) => { projectRecords.delete(id); return Promise.resolve() },
}

interface Harness {
  /** The live context value — read it fresh on every line, it changes each render. */
  studio: () => StudioValue
  repository: MemoryDocuments
  root: Root
  container: HTMLElement
}

function mountStudio(repository: MemoryDocuments = new MemoryDocuments()): Harness {
  let latest: StudioValue | null = null

  function Probe() {
    latest = useStudio()
    return null
  }

  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  act(() => {
    root.render(
      <StudioProvider repository={repository} projectRepository={noProjects}>
        <Probe />
      </StudioProvider>,
    )
  })

  return {
    studio: () => {
      if (!latest) throw new Error('the studio never rendered')
      return latest
    },
    repository,
    root,
    container,
  }
}

/** Open a fresh document and hand back its first section's id. */
async function openDocument(harness: Harness): Promise<string> {
  const format = listFormats()[0]
  if (!format) throw new Error('no formats')
  await act(async () => {
    await harness.studio().createDocument(format.id, DEFAULT_PROJECT_ID)
  })
  const first = harness.studio().activeDocument?.sections[0]
  if (!first) throw new Error('the new document has no sections')
  return first.id
}

/** A stand-in for the canvas's history, as deep as the test needs it to be. */
function fakeCanvas(undoDepth: number, redoDepth = 0): CanvasHistory & {
  branched: number
  undone: number
  redone: number
} {
  const handle = {
    branched: 0,
    undone: 0,
    redone: 0,
    undoDepth: () => undoDepth,
    redoDepth: () => redoDepth,
    startBranch: () => {
      handle.branched += 1
    },
    undo: () => {
      handle.undone += 1
    },
    redo: () => {
      handle.redone += 1
    },
  }
  return handle
}

/**
 * The smallest live model of the canvas ledger needed for provider integration tests.
 * Unlike `fakeCanvas`, its depths and document body actually move as undo/redo runs.
 */
interface TimelineCanvas extends CanvasHistory {
  branched: number
  undone: number
  redone: number
  typeBody: (body: string) => void
}

function timelineCanvas(harness: Harness, sectionId: string, initialBody: string): TimelineCanvas {
  let body = initialBody
  const past: string[] = []
  const future: string[] = []
  let invalidRedo = 0

  const writeBody = (historyNavigation: boolean): void => {
    harness.studio().editSection(
      sectionId,
      { body },
      { record: false, historyNavigation },
    )
    // The real canvas reports after every history-changing transaction. Re-registering
    // the same live handle gives the headless provider the same render nudge.
    harness.studio().registerCanvasHistory(handle)
  }

  const handle: TimelineCanvas = {
    branched: 0,
    undone: 0,
    redone: 0,
    undoDepth: () => past.length,
    redoDepth: () => Math.max(0, future.length - invalidRedo),
    startBranch: () => {
      handle.branched += 1
      invalidRedo = future.length
    },
    undo: () => {
      const previous = past.pop()
      if (previous === undefined) return
      future.push(body)
      body = previous
      handle.undone += 1
      writeBody(true)
    },
    redo: () => {
      if (future.length <= invalidRedo) return
      const next = future.pop()
      if (next === undefined) return
      past.push(body)
      body = next
      handle.redone += 1
      writeBody(true)
    },
    typeBody: (next) => {
      past.push(body)
      body = next
      future.length = 0
      invalidRedo = 0
      writeBody(false)
    },
  }
  return handle
}

let harness: Harness | null = null

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  projectRecords.clear()
})

afterEach(() => {
  const live = harness
  harness = null
  if (live) {
    act(() => live.root.unmount())
    live.container.remove()
  }
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

describe('an edit the canvas is already remembering (record: false)', () => {
  it('lands the words and marks the document unsaved, like any other edit', async () => {
    harness = mountStudio()
    const sectionId = await openDocument(harness)

    act(() => {
      harness?.studio().editSection(sectionId, { body: 'typed on the canvas' }, { record: false })
    })

    const section = harness.studio().activeDocument?.sections.find((s) => s.id === sectionId)
    expect(section?.body).toBe('typed on the canvas')
    expect(harness.studio().dirty).toBe(true)
  })

  it('puts NO step on the studio stack — the canvas is holding that one', async () => {
    harness = mountStudio()
    const sectionId = await openDocument(harness)

    act(() => {
      harness?.studio().editSection(sectionId, { body: 'one' }, { record: false })
      harness?.studio().editSection(sectionId, { body: 'one two' }, { record: false })
      harness?.studio().renameActive('A canvas title', { record: false })
    })

    expect(harness.studio().canUndo).toBe(false)
    expect(harness.studio().canRedo).toBe(false)
  })

  it('still records an edit that did NOT come from the canvas', async () => {
    harness = mountStudio()
    const sectionId = await openDocument(harness)

    act(() => {
      harness?.studio().editSection(sectionId, { body: 'a replace-all rewrote this' })
    })
    expect(harness.studio().canUndo).toBe(true)

    act(() => {
      harness?.studio().undo()
    })
    const section = harness.studio().activeDocument?.sections.find((s) => s.id === sectionId)
    expect(section?.body).not.toBe('a replace-all rewrote this')
  })

  it('saves what was typed, and comes back clean', async () => {
    harness = mountStudio()
    const sectionId = await openDocument(harness)

    act(() => {
      harness?.studio().editSection(sectionId, { body: 'saved from the canvas' }, { record: false })
    })
    await act(async () => {
      await harness?.studio().save()
    })

    expect(harness.studio().dirty).toBe(false)
    const stored = harness.repository.docs.get(harness.studio().activeDocument?.id ?? '')
    expect(stored?.sections.find((s) => s.id === sectionId)?.body).toBe('saved from the canvas')
  })

  it('starts a new branch: a canvas edit drops the redo pile', async () => {
    harness = mountStudio()
    const sectionId = await openDocument(harness)

    // Something outside the canvas, taken back — there is now a way forward.
    act(() => {
      harness?.studio().editSection(sectionId, { body: 'from the find bar' })
    })
    act(() => {
      harness?.studio().undo()
    })
    expect(harness.studio().canRedo).toBe(true)

    // Typing after an undo is a new branch, whichever stack recorded it. Redoing the
    // old step now would drop the words that were just typed.
    act(() => {
      harness?.studio().editSection(sectionId, { body: 'typed instead' }, { record: false })
    })
    expect(harness.studio().canRedo).toBe(false)
  })
})

describe('the canvas history, once it is registered', () => {
  it('makes Edit ▸ Undo honest even when the studio stack is empty', async () => {
    harness = mountStudio()
    await openDocument(harness)
    expect(harness.studio().canUndo).toBe(false)

    act(() => {
      harness?.studio().registerCanvasHistory(fakeCanvas(1, 2))
    })
    expect(harness.studio().canUndo).toBe(true)
    expect(harness.studio().canRedo).toBe(true)

    act(() => {
      harness?.studio().registerCanvasHistory(null)
    })
    expect(harness.studio().canUndo).toBe(false)
    expect(harness.studio().canRedo).toBe(false)
  })

  it('sends ⌘Z to the canvas when the canvas holds the newest edit', async () => {
    harness = mountStudio()
    await openDocument(harness)
    const canvas = fakeCanvas(2)
    act(() => {
      harness?.studio().registerCanvasHistory(canvas)
    })

    act(() => {
      harness?.studio().undo()
    })
    expect(canvas.undone).toBe(1)
  })

  it('sends it to the studio when the studio move came last', async () => {
    harness = mountStudio()
    const sectionId = await openDocument(harness)
    // The canvas is 1 deep; the studio move happens now, so it is the newer of the two.
    const canvas = fakeCanvas(1)
    act(() => {
      harness?.studio().registerCanvasHistory(canvas)
      harness?.studio().editSection(sectionId, { body: 'swapped in from a take' })
    })

    act(() => {
      harness?.studio().undo()
    })
    expect(canvas.undone).toBe(0)
    const section = harness.studio().activeDocument?.sections.find((s) => s.id === sectionId)
    expect(section?.body).not.toBe('swapped in from a take')
  })

  it('goes back to the canvas for the step underneath that one', async () => {
    harness = mountStudio()
    const sectionId = await openDocument(harness)
    const canvas = fakeCanvas(1)
    act(() => {
      harness?.studio().registerCanvasHistory(canvas)
      harness?.studio().editSection(sectionId, { body: 'swapped in from a take' })
    })

    act(() => {
      harness?.studio().undo() // the swap (studio)
    })
    act(() => {
      harness?.studio().undo() // the typing underneath it (canvas)
    })
    expect(canvas.undone).toBe(1)
  })

  it('does nothing at all, quietly, when there is nothing to take back', async () => {
    harness = mountStudio()
    await openDocument(harness)
    const canvas = fakeCanvas(0)
    const before = harness.studio().activeDocument
    act(() => {
      harness?.studio().registerCanvasHistory(canvas)
      harness?.studio().undo()
      harness?.studio().redo()
    })
    expect(canvas.undone).toBe(0)
    expect(canvas.redone).toBe(0)
    expect(harness.studio().activeDocument).toBe(before)
  })

  it('undoes and redoes type A · provider move · type B in exact timeline order', async () => {
    harness = mountStudio()
    const sectionId = await openDocument(harness)
    const original =
      harness.studio().activeDocument?.sections.find((section) => section.id === sectionId)?.body ??
      ''
    const canvas = timelineCanvas(harness, sectionId, original)

    act(() => {
      harness?.studio().registerCanvasHistory(canvas)
      canvas.typeBody('A')
    })
    act(() => {
      harness?.studio().setStatus('revised')
    })
    act(() => {
      canvas.typeBody('AB')
    })
    expect(canvas.branched).toBe(1)

    act(() => harness?.studio().undo())
    expect(harness.studio().activeDocument?.sections[0]?.body).toBe('A')
    expect(harness.studio().activeDocument?.status).toBe('revised')

    act(() => harness?.studio().undo())
    expect(harness.studio().activeDocument?.sections[0]?.body).toBe('A')
    expect(harness.studio().activeDocument?.status).toBe('draft')

    act(() => harness?.studio().undo())
    expect(harness.studio().activeDocument?.sections[0]?.body).toBe(original)
    expect(harness.studio().activeDocument?.status).toBe('draft')

    act(() => harness?.studio().redo())
    expect(harness.studio().activeDocument?.sections[0]?.body).toBe('A')
    expect(harness.studio().activeDocument?.status).toBe('draft')

    act(() => harness?.studio().redo())
    expect(harness.studio().activeDocument?.sections[0]?.body).toBe('A')
    expect(harness.studio().activeDocument?.status).toBe('revised')

    act(() => harness?.studio().redo())
    expect(harness.studio().activeDocument?.sections[0]?.body).toBe('AB')
    expect(harness.studio().activeDocument?.status).toBe('revised')
  })

  it('abandons canvas redo when a new provider action follows a canvas undo', async () => {
    harness = mountStudio()
    const sectionId = await openDocument(harness)
    const original =
      harness.studio().activeDocument?.sections.find((section) => section.id === sectionId)?.body ??
      ''
    const canvas = timelineCanvas(harness, sectionId, original)

    act(() => {
      harness?.studio().registerCanvasHistory(canvas)
      canvas.typeBody('A')
    })
    act(() => harness?.studio().undo())
    expect(harness.studio().canRedo).toBe(true)

    act(() => harness?.studio().setStatus('revised'))
    expect(canvas.branched).toBe(1)
    expect(harness.studio().canRedo).toBe(false)

    act(() => harness?.studio().undo())
    expect(harness.studio().activeDocument?.status).toBe('draft')
    act(() => harness?.studio().redo())
    expect(harness.studio().activeDocument?.status).toBe('revised')
    expect(harness.studio().activeDocument?.sections[0]?.body).toBe(original)
    expect(canvas.redone).toBe(0)
    expect(harness.studio().canRedo).toBe(false)
  })

  it('links a matched paste once, then undoes its text before its Material↔Section link', async () => {
    harness = mountStudio()
    const sectionId = await openDocument(harness)
    const original =
      harness.studio().activeDocument?.sections.find((section) => section.id === sectionId)?.body ??
      ''
    const pasted = 'Rainfall fell by a third across the delta'

    act(() => harness?.studio().addMaterial())
    const materialId = harness.studio().activeDocument?.materials?.[0]?.id
    if (!materialId) throw new Error('the material was not added')
    act(() => {
      harness?.studio().editMaterial(materialId, {
        title: 'The report',
        body: 'Rainfall fell by a third across the delta last year, the report found.',
      })
    })

    const canvas = timelineCanvas(harness, sectionId, original)
    act(() => {
      harness?.studio().registerCanvasHistory(canvas)
      // The paste observer runs before ProseMirror performs its standard insertion.
      harness?.studio().capturePaste(sectionId, pasted)
      harness?.studio().capturePaste(sectionId, pasted)
      canvas.typeBody(pasted)
    })

    expect(harness.studio().activeDocument?.links).toHaveLength(1)
    expect(harness.studio().activeDocument?.links?.[0]).toMatchObject({
      materialId,
      sectionId,
    })
    expect(harness.studio().activeDocument?.sections[0]?.body).toBe(pasted)

    act(() => harness?.studio().undo())
    expect(harness.studio().activeDocument?.sections[0]?.body).toBe(original)
    expect(harness.studio().activeDocument?.links).toHaveLength(1)

    act(() => harness?.studio().undo())
    expect(harness.studio().activeDocument?.sections[0]?.body).toBe(original)
    expect(harness.studio().activeDocument?.links ?? []).toHaveLength(0)
  })
})

describe('nothing else moved', () => {
  it('reports the owning Section and exact Held Beat duration in bidi-safe notices', async () => {
    harness = mountStudio()
    const sectionId = await openDocument(harness)
    const title = 'المقدمة Hook'
    const isolatedTitle = `\u2068${title}\u2069`

    act(() => harness?.studio().editSection(sectionId, { title }))
    act(() => harness?.studio().addHeldBeat(sectionId, 2.5, 'first'))
    expect(harness.studio().notice?.text).toBe(
      `Added 2.5 sec Held Beat to Section ${isolatedTitle}.`,
    )
    const firstId = harness.studio().activeDocument!.heldBeats![0]!.id

    act(() => harness?.studio().editHeldBeat(firstId, { durationSeconds: 3.25 }))
    expect(harness.studio().notice?.text).toBe(
      `Edited Held Beat in Section ${isolatedTitle} to 3.25 sec.`,
    )

    act(() => harness?.studio().addHeldBeat(sectionId, 4, 'second'))
    const secondId = harness.studio().activeDocument!.heldBeats![1]!.id
    act(() => harness?.studio().reorderHeldBeat(firstId, secondId))
    expect(harness.studio().notice?.text).toBe(
      `Reordered 3.25 sec Held Beat in Section ${isolatedTitle}.`,
    )

    act(() => harness?.studio().removeHeldBeat(firstId))
    expect(harness.studio().notice?.text).toBe(
      `Removed 3.25 sec Held Beat from Section ${isolatedTitle}.`,
    )
  })

  it('owns Held Beat add/edit/reorder/remove, undo, explicit Save and History restore', async () => {
    harness = mountStudio()
    const sectionId = await openDocument(harness)
    act(() => harness?.studio().addHeldBeat(sectionId, 2, 'first'))
    const firstId = harness.studio().activeDocument!.heldBeats![0]!.id
    act(() => harness?.studio().addHeldBeat(sectionId, 4, 'الثانية'))
    const secondId = harness.studio().activeDocument!.heldBeats![1]!.id
    act(() => {
      harness?.studio().editHeldBeat(firstId, { durationSeconds: 3, intention: 'updated' })
      harness?.studio().reorderHeldBeat(secondId, firstId)
      harness?.studio().removeHeldBeat(firstId)
    })
    expect(harness.studio().dirty).toBe(true)
    expect(harness.studio().activeDocument?.heldBeats?.map((beat) => beat.id)).toEqual([secondId])

    act(() => harness?.studio().undo())
    expect(harness.studio().activeDocument?.heldBeats?.map((beat) => beat.id)).toEqual([secondId, firstId])
    expect(harness.studio().activeDocument?.heldBeats?.find((beat) => beat.id === firstId))
      .toMatchObject({ durationSeconds: 3, intention: 'updated' })

    await act(async () => { await harness?.studio().save() })
    expect(harness.studio().dirty).toBe(false)
    const docId = harness.studio().activeDocument!.id
    const savedVersion = harness.studio().versions(docId)[0]!
    expect(savedVersion.snapshot.heldBeats?.map((beat) => beat.id)).toEqual([secondId, firstId])

    act(() => harness?.studio().editHeldBeat(secondId, { durationSeconds: 9 }))
    expect(harness.studio().activeDocument?.heldBeats?.[0]?.durationSeconds).toBe(9)
    act(() => harness?.studio().restoreVersion(savedVersion.id))
    expect(harness.studio().activeDocument?.heldBeats?.[0]?.durationSeconds).toBe(4)
    expect(harness.studio().dirty).toBe(true)
  })

  it('owns range comments as one undoable edit and preserves them through Save and Cuts restore without changing runtime', async () => {
    const harness = mountStudio()
    const sectionId = await openDocument(harness)
    act(() => harness.studio().editSection(sectionId, { body: 'قبل مرحبًا بعد' }))
    const runtime = harness.studio().runtimeMinutes
    act(() => harness.studio().addRangeComment(sectionId, 4, 10, 'راجع هذه العبارة'))
    expect(harness.studio().activeDocument?.comments?.[0]).toMatchObject({
      body: 'راجع هذه العبارة', state: 'open', anchor: { quote: 'مرحبًا', state: 'attached' },
    })
    expect(harness.studio().runtimeMinutes).toBe(runtime)
    act(() => harness.studio().undo())
    expect(harness.studio().activeDocument?.comments).toBeUndefined()
    act(() => harness.studio().redo())
    await act(async () => { await harness.studio().save() })
    expect(harness.repository.docs.get(harness.studio().activeDocument!.id)?.comments).toHaveLength(1)
    act(() => harness.studio().removeSection(sectionId))
    expect(harness.studio().activeDocument?.comments).toBeUndefined()
    expect(listCuts(harness.studio().activeDocument!.id)[0]?.comments).toHaveLength(1)
    const cutId = listCuts(harness.studio().activeDocument!.id)[0]!.id
    act(() => harness.studio().restoreCut(cutId))
    expect(harness.studio().activeDocument?.comments?.[0]?.anchor.sectionId).toBe(sectionId)
  })

  it('owns exact passage links through undo, Save, coarse+exact Cuts, restore, and Material removal refusal', async () => {
    const harness = mountStudio()
    const sectionId = await openDocument(harness)
    act(() => {
      harness.studio().editSection(sectionId, { body: 'before rainfall fell after' })
      harness.studio().addMaterial()
    })
    const materialId = harness.studio().activeDocument!.materials![0]!.id
    act(() => harness.studio().editMaterial(materialId, { title: 'Report', body: 'source rainfall fell evidence' }))
    act(() => {
      harness.studio().linkMaterial(materialId, sectionId)
      harness.studio().linkMaterialPassage(materialId, 7, 20, sectionId, 7, 20)
    })
    expect(harness.studio().activeDocument?.passageLinks).toHaveLength(1)
    act(() => harness.studio().undo())
    expect(harness.studio().activeDocument?.passageLinks).toBeUndefined()
    act(() => harness.studio().redo())
    await act(async () => { await harness.studio().save() })
    expect(harness.repository.docs.get(harness.studio().activeDocument!.id)?.passageLinks).toHaveLength(1)
    const savedVersion = harness.studio().versions(harness.studio().activeDocument!.id)[0]!
    const passageId = harness.studio().activeDocument!.passageLinks![0]!.id
    act(() => harness.studio().unlinkMaterialPassage(passageId))
    expect(harness.studio().activeDocument?.passageLinks).toBeUndefined()
    act(() => harness.studio().restoreVersion(savedVersion.id))
    expect(harness.studio().activeDocument?.passageLinks?.[0]?.id).toBe(passageId)
    act(() => harness.studio().removeMaterial(materialId))
    expect(harness.studio().activeDocument?.materials).toHaveLength(1)
    expect(harness.studio().notice?.text).toMatch(/Unlink this Material/)
    act(() => harness.studio().removeSection(sectionId))
    const cut = listCuts(harness.studio().activeDocument!.id)[0]!
    expect(cut.links).toHaveLength(1)
    expect(cut.passageLinks).toHaveLength(1)
    expect(harness.studio().activeDocument?.links).toBeUndefined()
    expect(harness.studio().activeDocument?.passageLinks).toBeUndefined()
    act(() => harness.studio().removeMaterial(materialId))
    expect(harness.studio().activeDocument?.materials).toHaveLength(1)
    expect(listCuts(harness.studio().activeDocument!.id)).toHaveLength(1)
    act(() => harness.studio().restoreCut(cut.id))
    expect(harness.studio().activeDocument?.links?.[0]?.id).toBe(cut.links?.[0]?.id)
    expect(harness.studio().activeDocument?.passageLinks?.[0]?.id).toBe(cut.passageLinks?.[0]?.id)
  })

  it('keeps a Cut intact when its comment identities conflict with the live document', async () => {
    const harness = mountStudio()
    const firstSectionId = await openDocument(harness)
    act(() => {
      harness.studio().editSection(firstSectionId, { body: 'first words' })
      harness.studio().addRangeComment(firstSectionId, 0, 5, 'first comment')
      harness.studio().addSection(firstSectionId)
    })
    const secondSectionId = harness.studio().activeDocument!.sections[1]!.id
    act(() => {
      harness.studio().editSection(secondSectionId, { body: 'second words' })
      harness.studio().addRangeComment(secondSectionId, 0, 6, 'second comment')
      harness.studio().removeSection(firstSectionId)
    })
    const doc = harness.studio().activeDocument!
    const liveCommentId = doc.comments![0]!.id
    const cut = listCuts(doc.id)[0]!
    replaceCutsVerified(doc.id, [{
      ...cut,
      comments: cut.comments!.map((comment) => ({ ...comment, id: liveCommentId })),
    }])
    const sectionCountBeforeRestore = doc.sections.length

    act(() => harness.studio().restoreCut(cut.id))

    expect(harness.studio().activeDocument?.sections).toHaveLength(sectionCountBeforeRestore)
    expect(harness.studio().activeDocument?.sections.some((section) => section.id === firstSectionId)).toBe(false)
    expect(listCuts(doc.id)).toHaveLength(1)
    expect(harness.studio().notice?.text).toBe(
      'This Cut was not restored because its comment identities conflict.',
    )
  })

  it('keeps the Section and its Held Beats live when the verified Cut write fails', async () => {
    harness = mountStudio()
    const sectionId = await openDocument(harness)
    act(() => harness?.studio().addHeldBeat(sectionId, 4, 'دعها تتنفس'))
    const before = structuredClone(harness.studio().activeDocument)
    const nativeSetItem = Storage.prototype.setItem.bind(localStorage)
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation((key, value) => {
      if (key === CUTS_KEY) throw new Error('quota full')
      return nativeSetItem(key, value)
    })

    act(() => harness?.studio().removeSection(sectionId))

    expect(harness.studio().activeDocument).toEqual(before)
    expect(harness.studio().activeDocument?.heldBeats).toHaveLength(1)
    expect(listCuts(before!.id)).toEqual([])
    expect(harness.studio().notice?.text).toMatch(/not removed/i)
    setItem.mockRestore()
  })

  it('moves Held Beats through Cuts and keeps global undo/redo free of duplicate identities', async () => {
    harness = mountStudio()
    const sectionId = await openDocument(harness)
    act(() => {
      harness?.studio().addHeldBeat(sectionId, 2, 'first')
      harness?.studio().addHeldBeat(sectionId, 4, 'الثانية')
    })
    const docId = harness.studio().activeDocument!.id
    const beatIds = harness.studio().activeDocument!.heldBeats!.map((beat) => beat.id)

    act(() => harness?.studio().removeSection(sectionId))
    expect(harness.studio().activeDocument?.sections.some((section) => section.id === sectionId)).toBe(false)
    expect(harness.studio().activeDocument?.heldBeats ?? []).toHaveLength(0)
    expect(listCuts(docId)[0]?.heldBeats?.map((beat) => beat.id)).toEqual(beatIds)

    act(() => harness?.studio().undo())
    expect(harness.studio().activeDocument?.heldBeats?.map((beat) => beat.id)).toEqual(beatIds)
    expect(listCuts(docId)).toEqual([])

    act(() => harness?.studio().redo())
    expect(harness.studio().activeDocument?.heldBeats ?? []).toHaveLength(0)
    expect(listCuts(docId)[0]?.heldBeats?.map((beat) => beat.id)).toEqual(beatIds)

    const cutId = listCuts(docId)[0]!.id
    act(() => harness?.studio().restoreCut(cutId))
    expect(harness.studio().activeDocument?.heldBeats?.map((beat) => beat.id)).toEqual(beatIds)
    expect(listCuts(docId)).toEqual([])

    act(() => harness?.studio().undo())
    expect(harness.studio().activeDocument?.heldBeats ?? []).toHaveLength(0)
    expect(listCuts(docId)[0]?.heldBeats?.map((beat) => beat.id)).toEqual(beatIds)
  })

  it('removes only conflicting Cuts on History restore, with Cut-aware undo/redo and a valid Project round-trip', async () => {
    harness = mountStudio()
    const sectionId = await openDocument(harness)
    act(() => harness?.studio().addHeldBeat(sectionId, 4, 'history beat'))
    const beatId = harness.studio().activeDocument!.heldBeats![0]!.id
    await act(async () => { await harness?.studio().save() })
    const docId = harness.studio().activeDocument!.id
    const version = harness.studio().versions(docId)[0]!
    act(() => harness?.studio().removeSection(sectionId))
    const cutId = listCuts(docId)[0]!.id
    const unrelated = makeCut(
      docId,
      { id: 'unrelated-cut-section', title: 'Unrelated', body: 'Keep this Cut.' },
      '2026-08-13T09:00:00.000Z', 0,
    )
    appendCut(unrelated)

    act(() => harness?.studio().restoreVersion(version.id))
    expect(harness.studio().activeDocument?.sections.some((section) => section.id === sectionId)).toBe(true)
    expect(harness.studio().activeDocument?.heldBeats?.map((beat) => beat.id)).toEqual([beatId])
    expect(listCuts(docId).some((cut) => cut.id === cutId)).toBe(false)
    expect(listCuts(docId).some((cut) => cut.id === unrelated.id)).toBe(true)

    act(() => harness?.studio().undo())
    expect(harness.studio().activeDocument?.sections.some((section) => section.id === sectionId)).toBe(false)
    expect(listCuts(docId).map((cut) => cut.id)).toContain(cutId)
    expect(listCuts(docId).map((cut) => cut.id)).toContain(unrelated.id)
    act(() => harness?.studio().redo())
    expect(harness.studio().activeDocument?.heldBeats?.map((beat) => beat.id)).toEqual([beatId])
    expect(listCuts(docId).some((cut) => cut.id === cutId)).toBe(false)
    expect(listCuts(docId).some((cut) => cut.id === unrelated.id)).toBe(true)

    await act(async () => { await harness?.studio().save() })
    const bundle = await exportLibraryToKtb(harness.repository, {
      now: '2026-08-13T10:00:00.000Z',
      appVersion: 'test',
      listCuts,
    })
    const destination = new MemoryDocuments()
    await expect(importKtbIntoLibrary(serializeKtb(bundle), destination)).resolves.toMatchObject({ imported: 1 })
  })

  it('removes conflicting Cuts on crash restore and reverses both halves through undo/redo', async () => {
    harness = mountStudio()
    const sectionId = await openDocument(harness)
    act(() => harness?.studio().addHeldBeat(sectionId, 3, 'backup beat'))
    const backupDoc = structuredClone(harness.studio().activeDocument!)
    expect(writeBackup(backupDoc, '2026-08-13T10:00:00.000Z')).toBe(true)
    const beatId = backupDoc.heldBeats![0]!.id
    const docId = backupDoc.id
    act(() => harness?.studio().removeSection(sectionId))
    const cutId = listCuts(docId)[0]!.id

    act(() => harness?.studio().crashRestore.onRestore())
    expect(harness.studio().activeDocument?.heldBeats?.map((beat) => beat.id)).toEqual([beatId])
    expect(listCuts(docId).some((cut) => cut.id === cutId)).toBe(false)
    act(() => harness?.studio().undo())
    expect(harness.studio().activeDocument?.heldBeats ?? []).toHaveLength(0)
    expect(listCuts(docId).map((cut) => cut.id)).toContain(cutId)
    act(() => harness?.studio().redo())
    expect(harness.studio().activeDocument?.heldBeats?.map((beat) => beat.id)).toEqual([beatId])
    expect(listCuts(docId).some((cut) => cut.id === cutId)).toBe(false)
  })

  it.each(['History', 'crash backup'] as const)(
    're-anchors retained Cut source endpoints to %s Material prose and remains exportable',
    async (route) => {
      harness = mountStudio()
      const sectionId = await openDocument(harness)
      act(() => {
        harness?.studio().editSection(sectionId, { body: 'lead manuscript quote tail' })
        harness?.studio().addMaterial()
      })
      const materialId = harness.studio().activeDocument!.materials![0]!.id
      act(() => harness?.studio().editMaterial(materialId, { title: 'Interview', body: 'lead source quote tail' }))
      act(() => { harness?.studio().linkMaterialPassage(materialId, 5, 11, sectionId, 5, 15) })
      act(() => harness?.studio().removeSection(sectionId))
      await act(async () => { await harness?.studio().save() })
      const docId = harness.studio().activeDocument!.id
      const target = structuredClone(harness.studio().activeDocument!)
      const versionId = harness.studio().versions(docId)[0]!.id
      if (route === 'crash backup') expect(writeBackup(target, '2026-08-13T10:30:00.000Z')).toBe(true)

      act(() => harness?.studio().editMaterial(materialId, { body: 'prefix lead source quote tail' }))
      expect(listCuts(docId)[0]?.passageLinks?.[0]?.material.start).toBe(12)
      act(() => {
        if (route === 'History') harness?.studio().restoreVersion(versionId)
        else harness?.studio().crashRestore.onRestore()
      })
      expect(harness.studio().activeDocument?.materials?.[0]?.body).toBe('lead source quote tail')
      expect(listCuts(docId)[0]?.passageLinks?.[0]?.material).toMatchObject({ start: 5, state: 'attached' })

      await act(async () => { await harness?.studio().save() })
      const bundle = await exportLibraryToKtb(harness.repository, {
        now: '2026-08-13T10:31:00.000Z', appVersion: 'test', listCuts,
      })
      await expect(importKtbIntoLibrary(serializeKtb(bundle), new MemoryDocuments())).resolves.toMatchObject({ imported: 1 })
    },
  )

  it.each([
    ['History', 'exact'],
    ['History', 'coarse'],
    ['crash backup', 'exact'],
    ['crash backup', 'coarse'],
  ] as const)(
    'atomically refuses %s when a retained Cut %s source owner was removed, preserving an exportable current state',
    async (route, dependency) => {
      harness = mountStudio()
      const sectionId = await openDocument(harness)
      act(() => harness?.studio().removeSection(sectionId))
      await act(async () => { await harness?.studio().save() })
      const docId = harness.studio().activeDocument!.id
      const target = structuredClone(harness.studio().activeDocument!)
      const versionId = harness.studio().versions(docId)[0]!.id
      if (route === 'crash backup') expect(writeBackup(target, '2026-08-13T10:40:00.000Z')).toBe(true)

      const emptyCutId = listCuts(docId)[0]!.id
      act(() => harness?.studio().restoreCut(emptyCutId))
      act(() => {
        harness?.studio().editSection(sectionId, { body: 'lead manuscript quote tail' })
        harness?.studio().addMaterial()
      })
      const materialId = harness.studio().activeDocument!.materials![0]!.id
      act(() => harness?.studio().editMaterial(materialId, { title: 'Interview', body: 'lead source quote tail' }))
      act(() => {
        if (dependency === 'exact') harness?.studio().linkMaterialPassage(materialId, 5, 11, sectionId, 5, 15)
        else harness?.studio().linkMaterial(materialId, sectionId)
      })
      act(() => harness?.studio().removeSection(sectionId))
      const beforeDoc = structuredClone(harness.studio().activeDocument)
      const beforeCuts = structuredClone(listCuts(docId))

      act(() => {
        if (route === 'History') harness?.studio().restoreVersion(versionId)
        else harness?.studio().crashRestore.onRestore()
      })
      expect(harness.studio().activeDocument).toEqual(beforeDoc)
      expect(listCuts(docId)).toEqual(beforeCuts)
      expect(harness.studio().notice?.text).toMatch(/retained Cut refers to source Material/i)

      await act(async () => { await harness?.studio().save() })
      const bundle = await exportLibraryToKtb(harness.repository, {
        now: '2026-08-13T10:41:00.000Z', appVersion: 'test', listCuts,
      })
      await expect(importKtbIntoLibrary(serializeKtb(bundle), new MemoryDocuments())).resolves.toMatchObject({ imported: 1 })
    },
  )

  it.each(['History', 'crash backup'] as const)(
    'aborts %s restore when conflicting Cuts cannot be verified, leaving document and Cuts unchanged',
    async (route) => {
      harness = mountStudio()
      const sectionId = await openDocument(harness)
      act(() => harness?.studio().addHeldBeat(sectionId, 5, `${route} beat`))
      await act(async () => { await harness?.studio().save() })
      const docId = harness.studio().activeDocument!.id
      const target = structuredClone(harness.studio().activeDocument!)
      const versionId = harness.studio().versions(docId)[0]!.id
      if (route === 'crash backup') expect(writeBackup(target, '2026-08-13T11:00:00.000Z')).toBe(true)
      act(() => harness?.studio().removeSection(sectionId))
      const beforeDoc = structuredClone(harness.studio().activeDocument)
      const beforeCuts = structuredClone(listCuts(docId))
      const nativeSetItem = Storage.prototype.setItem.bind(localStorage)
      const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation((key, value) => {
        if (key === CUTS_KEY) throw new Error('cut store unavailable')
        return nativeSetItem(key, value)
      })

      act(() => {
        if (route === 'History') harness?.studio().restoreVersion(versionId)
        else harness?.studio().crashRestore.onRestore()
      })

      expect(harness.studio().activeDocument).toEqual(beforeDoc)
      expect(listCuts(docId)).toEqual(beforeCuts)
      expect(harness.studio().notice?.text).toMatch(/restore was stopped/i)
      setItem.mockRestore()
    },
  )

  it('protects dirty visible work before Open replaces it and offers it on reopen', async () => {
    const first = createDocument(listFormats()[0]!, { id: 'first', now: '2026-08-13T00:00:00.000Z' })
    const second = createDocument(listFormats()[0]!, { id: 'second', now: '2026-08-13T00:00:01.000Z' })
    harness = mountStudio(new MemoryDocuments())
    harness.repository.docs.set(first.id, first)
    harness.repository.docs.set(second.id, second)
    await act(async () => { await harness?.studio().refreshLibrary(); await harness?.studio().openDocument(first.id) })
    act(() => harness?.studio().editSection(first.sections[0]!.id, { body: 'غير محفوظ unsaved' }))
    await act(async () => { await harness?.studio().openDocument(second.id) })
    expect(readBackup(first.id)?.doc.sections[0]?.body).toBe('غير محفوظ unsaved')
    await act(async () => { await harness?.studio().openDocument(first.id) })
    expect(harness.studio().crashRestore.available).toBe(true)
  })

  it('keeps an active Rename dirty instead of silently saving unrelated visible prose', async () => {
    harness = mountStudio()
    const sectionId = await openDocument(harness)
    const id = harness.studio().activeDocument!.id
    act(() => {
      harness?.studio().editSection(sectionId, { body: 'visible but not explicitly saved' })
    })
    await act(async () => { await harness?.studio().renameDocument(id, 'اسم جديد New name') })
    expect(harness.studio().dirty).toBe(true)
    expect(harness.studio().activeDocument?.title).toBe('اسم جديد New name')
    expect(harness.repository.docs.get(id)?.sections[0]?.body).not.toBe('visible but not explicitly saved')
  })

  it('duplicates visible state in the same scope with fresh attachments, ancestry, and a fresh History root', async () => {
    const source = createDocument(listFormats()[0]!, { id: 'source', now: '2026-08-13T00:00:00.000Z', title: 'الأصل Source' })
    source.projectId = 'series'
    harness = mountStudio(new MemoryDocuments())
    harness.repository.docs.set(source.id, source)
    await act(async () => { await harness?.studio().refreshLibrary(); await harness?.studio().openDocument(source.id) })
    const sectionId = source.sections[0]!.id
    act(() => {
      harness?.studio().editSection(sectionId, { body: 'visible English وعربي' })
      harness?.studio().addTake(sectionId)
    })
    await act(async () => { await harness?.studio().duplicateDocument(source.id) })
    const copy = harness.studio().activeDocument!
    expect(copy.id).not.toBe(source.id)
    expect(copy.projectId).toBe('series')
    expect(copy.sections[0]?.body).toBe('visible English وعربي')
    expect(copy.ancestry).toMatchObject({ kind: 'duplicate', sourceDocumentId: source.id })
    expect(harness.studio().takes.takes).toHaveLength(1)
    expect(harness.studio().takes.takes[0]?.id).not.toBe(readTakes(source.id).takes[0]?.id)
    expect(listVersions(copy.id)).toHaveLength(1)
    expect(harness.repository.docs.get(source.id)).toEqual(source)
  })

  it('clears the original\'s crash backup once its dirty text is safely saved in the copy, and announces the switch (C-025)', async () => {
    const source = createDocument(listFormats()[0]!, { id: 'source-c025', now: '2026-08-13T00:00:00.000Z', title: 'Original' })
    harness = mountStudio(new MemoryDocuments())
    harness.repository.docs.set(source.id, source)
    await act(async () => { await harness?.studio().refreshLibrary(); await harness?.studio().openDocument(source.id) })
    const sectionId = source.sections[0]!.id
    act(() => { harness?.studio().editSection(sectionId, { body: 'dirty text not yet saved' }) })
    // `protectVisibleWork` writes the ORIGINAL's crash backup synchronously as the first
    // thing `duplicateDocument` does (it is dirty and visible) — so it exists, however
    // briefly, before the switch clears it below.
    await act(async () => { await harness?.studio().duplicateDocument(source.id) })
    const copy = harness.studio().activeDocument!
    // The dirty text travelled into the copy and was saved there...
    expect(copy.sections[0]?.body).toBe('dirty text not yet saved')
    expect(harness.repository.docs.get(copy.id)?.sections[0]?.body).toBe('dirty text not yet saved')
    // ...so the ORIGINAL's now-redundant backup must be gone, or reopening it later
    // would raise a false "unsaved changes from a previous session" banner.
    expect(readBackup(source.id)).toBeNull()
    expect(harness.studio().notice).toEqual({
      kind: 'info',
      text: `Now editing "${copy.title}". "Original" keeps its last save.`,
    })
  })

  it('announces the switch and writes no backup at all when there was nothing dirty to protect', async () => {
    const source = createDocument(listFormats()[0]!, { id: 'source-clean', now: '2026-08-13T00:00:00.000Z', title: 'Clean source' })
    harness = mountStudio(new MemoryDocuments())
    harness.repository.docs.set(source.id, source)
    await act(async () => { await harness?.studio().refreshLibrary(); await harness?.studio().openDocument(source.id) })
    expect(readBackup(source.id)).toBeNull()
    await act(async () => { await harness?.studio().duplicateDocument(source.id) })
    expect(readBackup(source.id)).toBeNull()
    const copy = harness.studio().activeDocument!
    expect(harness.studio().notice).toEqual({
      kind: 'info',
      text: `Now editing "${copy.title}". "Clean source" keeps its last save.`,
    })
  })

  it('moves ordinary Delete to durable Trash, then restores after a reload-shaped refresh', async () => {
    harness = mountStudio()
    await openDocument(harness)
    const id = harness.studio().activeDocument!.id
    await act(async () => { await harness?.studio().deleteDocument(id) })
    expect(harness.repository.docs.has(id)).toBe(false)
    expect(harness.studio().trashedDocuments.map((document) => document.id)).toContain(id)
    // NOT sticky (C-027): the toast fades on its own now — the Undo it offers stays
    // permanently available from the Trash view, so nothing is lost by it fading.
    expect(harness.studio().notice?.sticky).not.toBe(true)
    expect(harness.studio().notice?.action?.label).toBe('Undo')
    await act(async () => { await harness?.studio().refreshLibrary(); await harness?.studio().restoreDocument(id) })
    expect(harness.repository.docs.has(id)).toBe(true)
    expect(harness.studio().trashedDocuments).toEqual([])
  })

  it('blocks a cross-Project Move while a Project-shared dependency is unresolved', async () => {
    const sourceProject = { ...createProject({ id: 'source-project', now: '2026-08-13T00:00:00.000Z' }), sharedMaterials: [{ id: 'shared', title: 'Shared', source: '', body: 'context' }] }
    const destination = createProject({ id: 'destination', now: '2026-08-13T00:00:00.000Z' })
    projectRecords.set(sourceProject.id, sourceProject)
    projectRecords.set(destination.id, destination)
    const document = createDocument(listFormats()[0]!, { id: 'shared-doc', now: '2026-08-13T00:00:00.000Z' })
    document.projectId = sourceProject.id
    document.links = [{ id: 'shared-link', materialId: 'shared', sectionId: document.sections[0]!.id, createdAt: document.createdAt }]
    harness = mountStudio(new MemoryDocuments())
    harness.repository.docs.set(document.id, document)
    await act(async () => { await harness?.studio().refreshLibrary(); await Promise.resolve() })
    expect(harness.studio().projects.map((project) => project.id)).toContain(sourceProject.id)
    expect((await noProjects.list()).find((project) => project.id === sourceProject.id)?.sharedMaterials).toHaveLength(1)
    expect(harness.repository.docs.get(document.id)?.links).toHaveLength(1)
    await act(async () => { await harness?.studio().moveDocumentToProject(document.id, destination.id) })
    expect(harness.repository.docs.get(document.id)?.projectId).toBe(sourceProject.id)
    expect(harness.studio().notice?.text).toMatch(/Project-shared material/)
  })

  it('keeps identity and membership unchanged when the Move destination write fails', async () => {
    class FailingMoveDocuments extends MemoryDocuments {
      override save(document: StudioDocument): Promise<void> {
        if (document.projectId === 'destination') return Promise.reject(new Error('destination failed'))
        return super.save(document)
      }
    }
    const sourceProject = createProject({ id: 'source-project', now: '2026-08-13T00:00:00.000Z' })
    const destination = createProject({ id: 'destination', now: '2026-08-13T00:00:00.000Z' })
    projectRecords.set(sourceProject.id, sourceProject)
    projectRecords.set(destination.id, destination)
    const document = createDocument(listFormats()[0]!, { id: 'move-failure', now: '2026-08-13T00:00:00.000Z' })
    document.projectId = sourceProject.id
    harness = mountStudio(new FailingMoveDocuments())
    harness.repository.docs.set(document.id, document)
    await act(async () => { await harness?.studio().refreshLibrary(); await Promise.resolve() })
    await act(async () => { await harness?.studio().moveDocumentToProject(document.id, destination.id) })
    expect(harness.repository.docs.get(document.id)).toEqual(document)
    expect(harness.studio().notice?.text).toMatch(/could not be moved/i)
  })

  it('says so when the Move’s own Undo write fails, rather than an unhandled rejection (ADR 0128)', async () => {
    // The Undo button's `run()` fires long after `moveDocumentToProject`'s own `try`
    // has already returned — reached this pass while auditing the async-save gap: it
    // had no catch of its own, so a failed write there was genuinely invisible to the
    // writer (Excalidraw-shaped "silent failure", not the honest notice every other
    // save failure in this file already gets).
    class FailingUndoDocuments extends MemoryDocuments {
      failNextSourceWrite = false
      override save(document: StudioDocument): Promise<void> {
        if (this.failNextSourceWrite && document.projectId === 'source-project') {
          this.failNextSourceWrite = false
          return Promise.reject(new Error('undo write failed'))
        }
        return super.save(document)
      }
    }
    const sourceProject = createProject({ id: 'source-project', now: '2026-08-13T00:00:00.000Z' })
    const destination = createProject({ id: 'destination', now: '2026-08-13T00:00:00.000Z' })
    projectRecords.set(sourceProject.id, sourceProject)
    projectRecords.set(destination.id, destination)
    const document = createDocument(listFormats()[0]!, { id: 'undo-failure', now: '2026-08-13T00:00:00.000Z' })
    document.projectId = sourceProject.id
    const documents = new FailingUndoDocuments()
    harness = mountStudio(documents)
    harness.repository.docs.set(document.id, document)
    await act(async () => { await harness?.studio().refreshLibrary(); await Promise.resolve() })

    await act(async () => { await harness?.studio().moveDocumentToProject(document.id, destination.id) })
    expect(harness.repository.docs.get(document.id)?.projectId).toBe(destination.id)
    const moved = harness.studio().notice
    expect(moved?.action?.label).toBe('Undo')

    documents.failNextSourceWrite = true
    await act(async () => {
      moved?.action?.run()
      await new Promise((resolve) => setTimeout(resolve, 0))
    })
    // The write failed, so the document stays in the project Undo was trying to leave —
    // and the writer is told, rather than the button silently doing nothing.
    expect(harness.repository.docs.get(document.id)?.projectId).toBe(destination.id)
    expect(harness.studio().notice?.text).toBe('Sorry, that document could not be moved.')
  })

  it('blocks Close when dirty visible work cannot be synchronously protected', async () => {
    harness = mountStudio()
    const sectionId = await openDocument(harness)
    act(() => harness?.studio().editSection(sectionId, { body: 'must stay visible' }))
    const write = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('blocked') })
    act(() => harness?.studio().closeDocument())
    write.mockRestore()
    expect(harness.studio().view).toBe('editor')
    expect(harness.studio().activeDocument?.sections[0]?.body).toBe('must stay visible')
  })

  it('rolls back both stores when making the initial History version fails', async () => {
    const document = createDocument(listFormats()[0]!, { id: 'history-make-failure' })
    const documents = new Map<string, StudioDocument>()
    const versions: DocumentVersion[] = [{ id: 'old', docId: document.id, label: '', createdAt: '', wordCount: 0, snapshot: document }]
    const result = await persistBackCatalogueDocument(document, {
      saveDocument: (next) => { documents.set(next.id, next); return Promise.resolve() },
      getDocument: (id) => Promise.resolve(documents.get(id)),
      deleteDocument: (id) => { documents.delete(id); return Promise.resolve() },
      makeInitialVersion: () => { throw new Error('make failed') },
      appendVersion: () => undefined,
      listVersions: () => Promise.resolve(versions),
      clearVersions: () => { versions.length = 0; return Promise.resolve() },
    })
    expect(result.imported).toBe(false)
    expect(result.reason).toContain('were removed')
    expect(documents.get(document.id)).toBeUndefined()
    expect(versions).toEqual([])
  })

  it('removes an appended orphan when History verification fails', async () => {
    const document = createDocument(listFormats()[0]!, { id: 'history-verify-failure' })
    const documents = new Map<string, StudioDocument>()
    const storedVersions: DocumentVersion[] = []
    let clearCount = 0
    const result = await persistBackCatalogueDocument(document, {
      saveDocument: (next) => { documents.set(next.id, next); return Promise.resolve() },
      getDocument: (id) => Promise.resolve(documents.get(id)),
      deleteDocument: (id) => { documents.delete(id); return Promise.resolve() },
      makeInitialVersion: (next) => ({ id: 'appended', docId: next.id, label: '', createdAt: '', wordCount: 0, snapshot: next }),
      appendVersion: (version) => { storedVersions.push(version) },
      listVersions: () => Promise.resolve(clearCount === 0 ? [] : storedVersions),
      clearVersions: () => { clearCount += 1; storedVersions.length = 0; return Promise.resolve() },
    })
    expect(result.imported).toBe(false)
    expect(result.reason).toContain('were removed')
    expect(storedVersions).toEqual([])
    expect(documents.get(document.id)).toBeUndefined()
  })

  it('says imported data may remain when rollback cannot be verified', async () => {
    const document = createDocument(listFormats()[0]!, { id: 'history-rollback-failure' })
    const documents = new Map<string, StudioDocument>()
    const result = await persistBackCatalogueDocument(document, {
      saveDocument: (next) => { documents.set(next.id, next); return Promise.resolve() },
      getDocument: (id) => Promise.resolve(documents.get(id)),
      deleteDocument: () => Promise.resolve(),
      makeInitialVersion: () => { throw new Error('make failed') },
      appendVersion: () => undefined,
      listVersions: () => Promise.resolve([]),
      clearVersions: () => Promise.resolve(),
    })
    expect(result.imported).toBe(false)
    expect(result.reason).toContain('may remain')
    expect(documents.get(document.id)).toEqual(document)
  })

  it('imports a mixed batch in order, verifies each document, and starts History only after verification', async () => {
    harness = mountStudio()
    const files = [
      { name: 'one.txt', text: () => Promise.resolve('قبل إنسان بعد') },
      { name: 'bad.pdf', text: () => Promise.resolve('not accepted') },
      { name: 'two.md', text: () => Promise.resolve('# Two\n## Part\ntext') },
    ] as unknown as File[]
    let result: Awaited<ReturnType<StudioValue['importBackCatalogue']>> = []
    await act(async () => {
      result = await harness?.studio().importBackCatalogue(files, { formatId: 'format.long-video', projectId: 'default' }) ?? []
    })
    expect(result).toEqual([
      { filename: 'one.txt', imported: true },
      { filename: 'bad.pdf', imported: false, reason: 'Not a .txt or Markdown file.' },
      { filename: 'two.md', imported: true },
    ])
    expect(harness.repository.docs.size).toBe(2)
    for (const document of harness.repository.docs.values()) {
      expect(document.importRecord?.sourceTrail).toBe('unknown')
      expect(harness.studio().versions(document.id)).toHaveLength(1)
    }
  })

  it('does not count a file whose durable read-back cannot be verified', async () => {
    class UnverifiableDocuments extends MemoryDocuments {
      override get(): Promise<StudioDocument | undefined> { return Promise.resolve(undefined) }
    }
    harness = mountStudio(new UnverifiableDocuments())
    let result: Awaited<ReturnType<StudioValue['importBackCatalogue']>> = []
    await act(async () => {
      result = await harness?.studio().importBackCatalogue(
        [{ name: 'one.txt', text: () => Promise.resolve('words') } as unknown as File],
        { formatId: 'format.long-video', projectId: 'default' },
      ) ?? []
    })
    expect(result[0]?.imported).toBe(false)
    expect(harness.repository.docs.size).toBe(0)
  })

  it('shows Saved Lines from an imported archive without requiring a reload', async () => {
    harness = mountStudio()
    const format = listFormats()[0]
    if (!format) throw new Error('no format available for archive fixture')
    const document = createDocument(format, {
      id: 'imported-saved-line-document',
      now: '2026-08-13T00:00:00.000Z',
      title: 'Imported memory source',
    })
    const section = document.sections[0]
    if (!section) throw new Error('archive fixture needs one section')
    const archive = serializeKtb({
      ktbFormatVersion: 1,
      app: 'katib-studio',
      appVersion: '0.0.0',
      project: createProject({ id: 'archive-project', now: '2026-08-13T00:00:00.000Z' }),
      documents: [document],
      materials: [],
      versions: {},
      savedLines: [
        {
          id: 'imported-saved-line',
          text: 'Remember this after import.',
          docId: document.id,
          docTitle: document.title,
          sectionId: section.id,
          sectionTitle: section.title,
          savedAt: '2026-08-13T00:00:00.000Z',
        },
      ],
    })
    const priorPicker = Object.getOwnPropertyDescriptor(window, 'showOpenFilePicker')
    Object.defineProperty(window, 'showOpenFilePicker', {
      configurable: true,
      value: () => Promise.resolve([{ getFile: () => Promise.resolve({ text: () => Promise.resolve(archive) }) }]),
    })

    try {
      await act(async () => {
        await harness?.studio().importProject()
      })
    } finally {
      if (priorPicker) Object.defineProperty(window, 'showOpenFilePicker', priorPicker)
      else delete (window as Window & { showOpenFilePicker?: unknown }).showOpenFilePicker
    }

    expect(harness.studio().savedLines).toHaveLength(1)
    expect(harness.studio().savedLines[0]).toMatchObject({ text: 'Remember this after import.' })
  })

  it('keeps a thread assignment as one ordinary undoable provider step', async () => {
    harness = mountStudio()
    const sectionId = await openDocument(harness)

    act(() => harness?.studio().setSectionThreads(sectionId, ['Plot']))
    expect(harness.studio().activeDocument?.sections[0]?.threads).toEqual(['Plot'])

    act(() => harness?.studio().undo())
    expect(harness.studio().activeDocument?.sections[0]?.threads ?? []).toEqual([])

    act(() => harness?.studio().redo())
    expect(harness.studio().activeDocument?.sections[0]?.threads).toEqual(['Plot'])
  })

  it('leaves an ordinary structural edit undoable exactly as before', async () => {
    harness = mountStudio()
    await openDocument(harness)
    const before = harness.studio().activeDocument?.sections.length ?? 0

    act(() => {
      harness?.studio().addSection()
    })
    expect(harness.studio().activeDocument?.sections.length).toBe(before + 1)
    expect(harness.studio().canUndo).toBe(true)

    act(() => {
      harness?.studio().undo()
    })
    expect(harness.studio().activeDocument?.sections.length).toBe(before)
    expect(harness.studio().canRedo).toBe(true)
  })

  it('still coalesces a run of typing into ONE step outside the canvas', async () => {
    harness = mountStudio()
    const sectionId = await openDocument(harness)
    const clock = vi.spyOn(Date, 'now')
    clock.mockReturnValue(1_000)

    act(() => {
      harness?.studio().editSection(sectionId, { body: 'a' })
      harness?.studio().editSection(sectionId, { body: 'ab' })
      harness?.studio().editSection(sectionId, { body: 'abc' })
    })
    act(() => {
      harness?.studio().undo()
    })
    clock.mockRestore()

    const section = harness.studio().activeDocument?.sections.find((s) => s.id === sectionId)
    expect(section?.body).toBe('')
    expect(harness.studio().canUndo).toBe(false)
  })
})

describe('editSection speaks up when it silently detaches an anchored record (C-018)', () => {
  it('detaches a quote card rather than deleting it, and announces the loss once', async () => {
    harness = mountStudio()
    const sectionId = await openDocument(harness)
    act(() => harness?.studio().editSection(sectionId, { body: 'Hello brave new world' }))
    act(() => { harness?.studio().addScreenNote(sectionId, 12, 21, 'quote-card') })
    const before = harness.studio().activeDocument!
    expect(before.deliverables?.screenNotes?.[0]?.anchor.state).toBe('attached')

    act(() => harness?.studio().editSection(sectionId, { body: 'Totally rewritten line' }))

    const after = harness.studio().activeDocument!
    // Never deleted — the record persists, just marked detached (ADR 0019).
    expect(after.deliverables?.screenNotes).toHaveLength(1)
    expect(after.deliverables?.screenNotes?.[0]?.anchor.state).toBe('detached')
    expect(harness.studio().notice).toEqual({
      kind: 'info',
      text: '1 quote card lost its place — see Findings',
    })
  })

  it('stays silent on an ordinary edit that detaches nothing', async () => {
    harness = mountStudio()
    const sectionId = await openDocument(harness)
    act(() => harness?.studio().editSection(sectionId, { body: 'Hello brave new world' }))
    act(() => harness?.studio().addRangeComment(sectionId, 6, 11, 'nice word'))
    // The confirmation from adding the comment itself — proves the slot is not simply
    // empty going into the edit under test.
    expect(harness.studio().notice?.text).toBe('Comment added to the selected words.')

    // Keeps every captured phrase intact.
    act(() => harness?.studio().editSection(sectionId, { body: 'Hello brave new world!' }))

    expect(harness.studio().activeDocument?.comments?.[0]?.anchor.state).toBe('attached')
    // Unchanged: an edit that detaches nothing never touches the notice.
    expect(harness.studio().notice?.text).toBe('Comment added to the selected words.')
  })
})

/**
 * TRASH IS PART OF THE PROJECT (acceptance walkthrough, 2026-08-20).
 *
 * `deleteProjectAction` already refused while a project held live documents — including
 * one inside its delete-undo window, because "that document can still come back, so its
 * shelf must still be there" was already the written reasoning. It just never looked at
 * Trash, which is durable and whose Restore has no expiry. So the project could be
 * deleted out from under a perfectly restorable document, and restoring it then put it
 * back pointing at a project that no longer existed.
 */
describe('a project is not empty while its documents are in Trash', () => {
  const FORMAT = () => listFormats()[0]!

  /** Returns the live harness so each test reads it without a null dance. */
  async function aProjectHoldingOnlyTrash(): Promise<{ live: Harness; projectId: string; docId: string }> {
    const project = createProject({ id: 'p-trash', now: '2026-08-13T00:00:00.000Z', title: 'Chernobyl' })
    projectRecords.set(project.id, project)
    const live = mountStudio()
    harness = live // so `afterEach` unmounts it
    await act(async () => { await live.studio().refreshLibrary() })
    await act(async () => { await live.studio().createDocument(FORMAT().id, project.id) })
    const docId = live.studio().activeDocument!.id
    await act(async () => { await live.studio().deleteDocument(docId) })
    return { live, projectId: project.id, docId }
  }

  it('refuses the delete, says why, and leaves the project standing', async () => {
    const { live, projectId, docId } = await aProjectHoldingOnlyTrash()
    expect(live.studio().trashedDocuments.map((d) => d.id)).toContain(docId)
    // The live count really is zero — this is exactly the state the old guard waved through.
    expect(live.studio().documents.filter((d) => d.projectId === projectId)).toHaveLength(0)

    await act(async () => { await live.studio().deleteProject(projectId) })

    expect(live.studio().notice?.text).toMatch(/still has 1 document in Trash/)
    expect(live.studio().notice?.text).toMatch(/Restore or erase it first/)
    expect(live.studio().projects.map((p) => p.id)).toContain(projectId)
  })

  it('lets it go once Trash is empty again — the guard is the documents, not the project', async () => {
    const { live, projectId, docId } = await aProjectHoldingOnlyTrash()
    act(() => live.studio().eraseDocumentPermanently(docId))
    await act(async () => { await live.studio().refreshLibrary() })
    await act(async () => { await live.studio().deleteProject(projectId) })
    expect(live.studio().projects.map((p) => p.id)).not.toContain(projectId)
  })

  it('so Restore always has a home to land in', async () => {
    const { live, projectId, docId } = await aProjectHoldingOnlyTrash()
    await act(async () => { await live.studio().deleteProject(projectId) })
    await act(async () => { await live.studio().restoreDocument(docId) })
    const restored = live.repository.docs.get(docId)
    expect(restored?.projectId).toBe(projectId)
    expect(live.studio().projects.map((p) => p.id)).toContain(projectId)
  })
})

/**
 * DELETING A DOCUMENT IS NOT LEAVING THE PROJECT (acceptance walkthrough, 2026-08-20).
 *
 * A project is a workspace you are INSIDE (ADR 0023). Deleting the open document used to
 * eject the writer all the way out to the front door even when the project still held
 * other documents — the studio treating one document as the whole reason to be there.
 */
describe('where you land after deleting the open document', () => {
  const FORMAT = () => listFormats()[0]!

  it('opens the project’s next document and stays inside the project', async () => {
    const project = createProject({ id: 'p-two', now: '2026-08-13T00:00:00.000Z', title: 'Two documents' })
    projectRecords.set(project.id, project)
    harness = mountStudio()
    await act(async () => { await harness?.studio().refreshLibrary() })
    await act(async () => { await harness?.studio().createDocument(FORMAT().id, project.id) })
    const first = harness.studio().activeDocument!.id
    await act(async () => { await harness?.studio().createDocument(FORMAT().id, project.id) })
    const second = harness.studio().activeDocument!.id
    expect(second).not.toBe(first)

    await act(async () => { await harness?.studio().deleteDocument(second) })

    expect(harness.studio().view).toBe('editor')
    expect(harness.studio().activeDocument?.id).toBe(first)
    expect(harness.studio().activeProject?.id).toBe(project.id)
    // The delete still says what it did, and still offers the way back.
    expect(harness.studio().notice?.action?.label).toBe('Undo')
  })

  it('opens a fallback-resolved document — a project row that COUNTS one can open it', async () => {
    // The live find: a document whose project has been deleted is counted into the
    // fallback row by the front door. `openProject('default')` has to agree, or the row
    // says "1 document" and refuses to open.
    harness = mountStudio()
    const orphan = createDocument(FORMAT(), { id: 'orphan', now: '2026-08-13T00:00:00.000Z', title: 'Rescued' })
    orphan.projectId = 'a-project-that-was-deleted'
    harness.repository.docs.set(orphan.id, orphan)
    await act(async () => { await harness?.studio().refreshLibrary() })

    await act(async () => { await harness?.studio().openProject(DEFAULT_PROJECT_ID) })

    expect(harness.studio().view).toBe('editor')
    expect(harness.studio().activeDocument?.id).toBe('orphan')
    // And the chrome names the project it really resolves to, not a constant.
    expect(harness.studio().activeProject?.id).toBe(DEFAULT_PROJECT_ID)
  })

  it('goes out to the front door only when the project has nothing left', async () => {
    const project = createProject({ id: 'p-one', now: '2026-08-13T00:00:00.000Z', title: 'One document' })
    projectRecords.set(project.id, project)
    harness = mountStudio()
    await act(async () => { await harness?.studio().refreshLibrary() })
    await act(async () => { await harness?.studio().createDocument(FORMAT().id, project.id) })
    const only = harness.studio().activeDocument!.id

    await act(async () => { await harness?.studio().deleteDocument(only) })

    expect(harness.studio().view).toBe('library')
    expect(harness.studio().activeDocument).toBeNull()
  })

  it('leaves no crash backup behind for the document it just trashed', async () => {
    const project = createProject({ id: 'p-backup', now: '2026-08-13T00:00:00.000Z', title: 'Backups' })
    projectRecords.set(project.id, project)
    harness = mountStudio()
    await act(async () => { await harness?.studio().refreshLibrary() })
    await act(async () => { await harness?.studio().createDocument(FORMAT().id, project.id) })
    const keep = harness.studio().activeDocument!.id
    await act(async () => { await harness?.studio().createDocument(FORMAT().id, project.id) })
    const doomed = harness.studio().activeDocument!
    // Dirty, so the open below would otherwise try to "protect" a document that has
    // just been trashed and write its backup straight back.
    act(() => harness?.studio().editSection(doomed.sections[0]!.id, { body: 'unsaved words' }))

    await act(async () => { await harness?.studio().deleteDocument(doomed.id) })

    expect(readBackup(doomed.id)).toBeNull()
    expect(harness.studio().activeDocument?.id).toBe(keep)
  })
})

/**
 * PROMISE MARKS CONFIRM THEMSELVES (ADR 0133, owner register issue 6).
 *
 * "Mark as setup" / "Payoff here" land their edit in the Properties panel's Promises
 * card — away from where the writer clicked — and used to show nothing at all. The
 * confirmation fires at the provider seam, so every route (menu, context menu, command
 * palette, the card itself) gets it. What is pinned here is the writer-visible sentence,
 * that it fades on its own (plain info, not sticky, no button), and that a mark that
 * lands nothing says nothing.
 */
describe('promise marks confirm themselves', () => {
  it('says what marking a setup and marking a payoff each did', async () => {
    harness = mountStudio()
    const sectionId = await openDocument(harness)

    act(() => harness?.studio().markPromiseSetup(sectionId))
    expect(harness.studio().notice).toEqual({
      kind: 'info',
      text: 'Marked as a setup. It is listed under Promises in Properties, and stays open until a later section pays it off.',
    })
    const promiseId = harness.studio().activeDocument!.promises![0]!.id

    act(() => harness?.studio().markPromisePayoff(promiseId, sectionId))
    expect(harness.studio().notice).toEqual({
      kind: 'info',
      text: 'Payoff marked. That promise is closed — both ends are listed under Promises in Properties.',
    })
  })

  it('stays silent when the mark lands nothing', async () => {
    harness = mountStudio()
    const sectionId = await openDocument(harness)

    // An unknown section is a no-op in @katib/core — no edit, so no confirmation.
    act(() => harness?.studio().markPromiseSetup('no-such-section'))
    expect(harness.studio().notice).toBeNull()

    // Same for a payoff aimed at a promise that does not exist.
    act(() => harness?.studio().markPromisePayoff('no-such-promise', sectionId))
    expect(harness.studio().notice).toBeNull()
  })
})
