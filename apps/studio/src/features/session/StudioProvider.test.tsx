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
import { StudioProvider, useStudio, type StudioValue } from './StudioProvider'
import { persistBackCatalogueDocument } from '@/shared/fileImports'
import { createBrowserStorage, type StudioStorage } from '@/shared/persistence/studioStorage'
import { type CanvasHistory } from './undoRoute'
import { readBackup, writeBackup } from '@/shared/persistence/crashBackup'
import { appendCut, CUTS_KEY, listCuts, makeCut, replaceCutsVerified } from '@/shared/persistence/cutsStore'
import { VERSIONS_KEY } from '@/shared/persistence/versionsStore'
import { exportLibraryToKtb, exportProjectToKtb, importKtbIntoLibrary } from '@/shared/persistence/ktbArchive'

/** T1-8 (ADR 0235 §4): `ktbArchive.ts` no longer defaults to the real store modules —
 *  every direct call below now hands it the door explicitly. A fresh
 *  `createBrowserStorage()` wraps the SAME real, localStorage-backed modules this file
 *  already imports by name (`listCuts`, `readBackup`, `writeBackup`), so this changes
 *  nothing about what these calls read or write. */
const testStore = createBrowserStorage()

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
  /** The door the provider reads, for what the account tells it. */
  storage: StudioStorage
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
  const storage = createBrowserStorage({ documents: repository, projects: noProjects })
  act(() => {
    root.render(
      <StudioProvider storage={storage}>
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
    storage,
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
    forgotten: () => 0,
    land: () => false,
    goTo: () => false,
    keep: () => null,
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
  let closed = true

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
    forgotten: () => 0,
    land: (document) => {
      const next = document.sections.find((section) => section.id === sectionId)?.body ?? ''
      if (next === body) return false
      if (closed) past.push(body)
      closed = false
      body = next
      future.length = 0
      invalidRedo = 0
      return true
    },
    goTo: (position) => {
      const from = past.length
      while (past.length > position) {
        future.push(body)
        body = past.pop()!
      }
      while (past.length < position && future.length > invalidRedo) {
        past.push(body)
        body = future.pop()!
      }
      return past.length !== from
    },
    keep: () => null,
    startBranch: () => {
      handle.branched += 1
      closed = true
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

  it('undoes and redoes typing on both sides of an act that rewrote the same section', async () => {
    harness = mountStudio()
    const sectionId = await openDocument(harness)
    const body = () => harness!.studio().activeDocument!.sections[0]!.body
    const original = body()
    const canvas = timelineCanvas(harness, sectionId, original)
    act(() => {
      harness?.studio().registerCanvasHistory(canvas)
      canvas.typeBody('one')
    })
    act(() => canvas.typeBody('one two'))
    act(() => harness?.studio().editSection(sectionId, { body: 'ONE TWO' }))
    act(() => harness?.studio().setStatus('revised'))
    act(() => canvas.typeBody('ONE TWO three'))
    // The act is a step of the page's history like the typing round it; the status is not.
    expect(canvas.undoDepth()).toBe(4)

    const back = ['ONE TWO', 'ONE TWO', 'one two', 'one', original]
    for (const words of back) {
      act(() => harness?.studio().undo())
      expect(body()).toBe(words)
    }
    expect(harness.studio().canUndo).toBe(false)
    for (const words of ['one', 'one two', 'ONE TWO', 'ONE TWO', 'ONE TWO three']) {
      act(() => harness?.studio().redo())
      expect(body()).toBe(words)
    }
    expect(harness.studio().activeDocument?.status).toBe('revised')
    expect(harness.studio().canRedo).toBe(false)
  })

  it('takes a name typed letter by letter in a field back as one step, on the page too', async () => {
    harness = mountStudio()
    const sectionId = await openDocument(harness)
    const body = () => harness!.studio().activeDocument!.sections[0]!.body
    const original = body()
    const canvas = timelineCanvas(harness, sectionId, original)
    act(() => {
      harness?.studio().registerCanvasHistory(canvas)
      canvas.typeBody('typed')
    })
    for (const letters of ['N', 'Na', 'Nam']) act(() => harness?.studio().editSection(sectionId, { body: letters }))
    expect(canvas.undoDepth()).toBe(2)
    act(() => harness?.studio().undo())
    expect(body()).toBe('typed')
    act(() => harness?.studio().undo())
    expect(body()).toBe(original)
  })

  it('lets a step go with the typing the page has let go of, and keeps the ones above it', async () => {
    harness = mountStudio()
    await openDocument(harness)
    let [undoDepth, forgotten] = [0, 0]
    const canvas = { ...fakeCanvas(0), undoDepth: () => undoDepth, forgotten: () => forgotten }
    act(() => {
      harness?.studio().registerCanvasHistory(canvas)
      harness?.studio().setStatus('revised')
    })
    undoDepth = 50
    act(() => harness?.studio().setStatus('final'))
    ;[undoDepth, forgotten] = [100, 21]
    act(() => harness?.studio().registerCanvasHistory(canvas))
    undoDepth = 0
    act(() => harness?.studio().undo())
    expect(harness.studio().activeDocument?.status).toBe('revised')
    expect(harness.studio().canUndo).toBe(false)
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

    act(() => void harness?.studio().addMaterial())
    const materialId = harness.studio().projectMaterials[0]?.id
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

/**
 * Save records a version every time and reads the version history once to do it. It used
 * to read the history first, to skip a Save with nothing changed, by comparing the newest
 * snapshot with the document just stamped with this Save's own time; the two never
 * matched, so nothing was ever skipped, and each Save paid for two whole-document
 * serializations and a second parse of every document's history.
 */
describe('Save records a version, reading the history once', () => {
  it('appends one version per Save, chained to the one before, with one read of the history each', async () => {
    harness = mountStudio()
    const sectionId = await openDocument(harness)
    const docId = harness.studio().activeDocument!.id
    const getItem = vi.spyOn(Storage.prototype, 'getItem')
    const historyReads = () => getItem.mock.calls.filter(([key]) => key === VERSIONS_KEY).length
    const saveCountingReads = async () => {
      const before = historyReads()
      await act(async () => { await harness?.studio().save() })
      return historyReads() - before
    }

    act(() => harness?.studio().editSection(sectionId, { body: 'First words.' }))
    expect(await saveCountingReads()).toBe(1)
    act(() => harness?.studio().editSection(sectionId, { body: 'First words, then more.' }))
    expect(await saveCountingReads()).toBe(1)
    getItem.mockRestore()

    const [second, first] = harness.studio().versions(docId)
    expect(harness.studio().versions(docId)).toHaveLength(2)
    expect(first!.snapshot.sections[0]!.body).toBe('First words.')
    expect(second!.snapshot.sections[0]!.body).toBe('First words, then more.')
    expect(second!.parentId).toBe(first!.id)
    expect(harness.studio().dirty).toBe(false)
  })
})

describe('nothing else moved', () => {
  it('reports the owning Section and exact Held Beat duration in bidi-safe notices', async () => {
    harness = mountStudio()
    const sectionId = await openDocument(harness)
    const title = 'المقدمة Hook'
    // In both scripts, as many words in each: the first settles it, and the notice says so (ADR 0243 point 6).
    const isolatedTitle = `\u2067${title}\u2069`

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
    act(() => { harness?.studio().restoreVersion(savedVersion.id) })
    expect(harness.studio().activeDocument?.heldBeats?.[0]?.durationSeconds).toBe(4)
    expect(harness.studio().dirty).toBe(true)
  })

  it('says one removal in one toast, whose Undo puts the section back where it stood (ADR 0237 C-4)', async () => {
    const harness = mountStudio()
    const sectionId = await openDocument(harness)
    const order = harness.studio().activeDocument!.sections.map((section) => section.id)
    act(() => harness.studio().removeSection(sectionId))
    const notice = harness.studio().notice
    expect(notice?.text).toBe('Section and its attached records moved to Cuts.')
    expect(notice?.action?.label).toBe('Undo')
    // It passes on the common clock: the Cuts tray and Edit ▸ Undo reach the same act.
    expect(notice?.kind).toBe('info')
    expect(notice?.sticky).toBeUndefined()
    act(() => notice!.action!.run())
    expect(harness.studio().activeDocument!.sections.map((section) => section.id)).toEqual(order)
    expect(harness.studio().notice?.text).toBe('Section and its attached records restored from Cuts.')
  })

  it('draws that one toast in the one region it mounts above every page, there before any toast (ADR 0237 C-4)', async () => {
    const harness = mountStudio()
    expect(harness.container.querySelectorAll('.toast-region')).toHaveLength(1)
    expect(harness.container.querySelector('.toast')).toBeNull()
    const sectionId = await openDocument(harness)
    act(() => harness.studio().removeSection(sectionId))
    const toasts = harness.container.querySelectorAll('.toast')
    expect(toasts).toHaveLength(1)
    expect(toasts[0]?.querySelector('.toast__text')?.textContent).toBe('Section and its attached records moved to Cuts.')
    expect(toasts[0]?.querySelector('.toast__action')?.textContent).toBe('Undo')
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
    act(() => { harness.studio().restoreCut(cutId) })
    expect(harness.studio().activeDocument?.comments?.[0]?.anchor.sectionId).toBe(sectionId)
  })

  it('owns exact passage links through undo, Save, coarse+exact Cuts, restore, and Material removal that always acts (ADR 0244 §6)', async () => {
    const harness = mountStudio()
    const sectionId = await openDocument(harness)
    act(() => {
      harness.studio().editSection(sectionId, { body: 'before rainfall fell after' })
      harness.studio().addMaterial()
    })
    const materialId = harness.studio().projectMaterials[0]!.id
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
    act(() => { harness.studio().restoreVersion(savedVersion.id) })
    expect(harness.studio().activeDocument?.passageLinks?.[0]?.id).toBe(passageId)
    // Removing a linked material acts, it never refuses after the choice: the writing's
    // passage link stays with its source end detached, the section link goes, and one ⌘Z
    // brings the material back with both.
    await act(async () => { await harness.studio().removeMaterial(materialId) })
    expect(harness.studio().projectMaterials).toHaveLength(0)
    expect(harness.studio().activeDocument?.passageLinks?.[0]?.id).toBe(passageId)
    expect(harness.studio().activeDocument?.passageLinks?.[0]?.material.state).toBe('detached')
    expect(harness.studio().activeDocument?.passageLinks?.[0]?.manuscript.state).toBe('attached')
    expect(harness.studio().activeDocument?.links).toBeUndefined()
    act(() => harness.studio().undo())
    expect(harness.studio().projectMaterials).toHaveLength(1)
    expect(harness.studio().activeDocument?.passageLinks?.[0]?.material.state).toBe('attached')
    expect(harness.studio().activeDocument?.links).toHaveLength(1)

    act(() => harness.studio().removeSection(sectionId))
    const cut = listCuts(harness.studio().activeDocument!.id)[0]!
    expect(cut.links).toHaveLength(1)
    expect(cut.passageLinks).toHaveLength(1)
    expect(harness.studio().activeDocument?.links).toBeUndefined()
    expect(harness.studio().activeDocument?.passageLinks).toBeUndefined()
    // A Cut holding the links lets go of them the same way, in the same undo step.
    await act(async () => { await harness.studio().removeMaterial(materialId) })
    expect(harness.studio().projectMaterials).toHaveLength(0)
    const letGo = listCuts(harness.studio().activeDocument!.id)[0]!
    expect(letGo.links).toHaveLength(0)
    expect(letGo.passageLinks?.[0]?.material.state).toBe('detached')
    act(() => harness.studio().undo())
    expect(harness.studio().projectMaterials).toHaveLength(1)
    expect(listCuts(harness.studio().activeDocument!.id)[0]!.links).toHaveLength(1)
    act(() => { harness.studio().restoreCut(cut.id) })
    expect(harness.studio().activeDocument?.links?.[0]?.id).toBe(cut.links?.[0]?.id)
    expect(harness.studio().activeDocument?.passageLinks?.[0]?.id).toBe(cut.passageLinks?.[0]?.id)
    expect(harness.studio().activeDocument?.passageLinks?.[0]?.material.state).toBe('attached')
  })

  it('adds a material kept as a link to a web address, and says which one it added (ADR 0244 §2)', async () => {
    const harness = mountStudio()
    await openDocument(harness)
    let pasted: string | null = null
    let linked: string | null = null
    act(() => {
      pasted = harness.studio().addMaterial()
    })
    act(() => {
      linked = harness.studio().addMaterial({ address: '' })
    })
    const [first, second] = harness.studio().projectMaterials
    expect(first?.id).toBe(pasted)
    expect(first && 'address' in first).toBe(false)
    expect(second?.id).toBe(linked)
    expect(second?.address).toBe('')

    // Typed a letter at a time, the address is one undo step, as a title or a body is.
    act(() => harness.studio().editMaterial(linked!, { address: 'w' }))
    act(() => harness.studio().editMaterial(linked!, { address: 'www.iaea.org' }))
    expect(harness.studio().projectMaterials[1]?.address).toBe('www.iaea.org')
    act(() => harness.studio().undo())
    expect(harness.studio().projectMaterials[1]?.address).toBe('')
  })

  it('removes a material whose passages carry keywords, and ⌘Z brings the keywords back (ADR 0244 §6)', async () => {
    const harness = mountStudio()
    await openDocument(harness)
    act(() => void harness.studio().addMaterial())
    const materialId = harness.studio().projectMaterials[0]!.id
    act(() => harness.studio().editMaterial(materialId, { title: 'Interview', body: 'we lost the harvest that year' }))
    act(() => harness.studio().markMaterialPassage(materialId, 3, 7, 'loss'))
    expect(harness.studio().activeDocument?.markedPassages).toHaveLength(1)
    await act(async () => { await harness.studio().removeMaterial(materialId) })
    expect(harness.studio().projectMaterials).toHaveLength(0)
    expect(harness.studio().activeDocument?.markedPassages).toBeUndefined()
    act(() => harness.studio().undo())
    expect(harness.studio().projectMaterials).toHaveLength(1)
    expect(harness.studio().activeDocument?.markedPassages?.[0]?.keywords).toEqual(['loss'])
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

    let why: string | null = null
    act(() => {
      why = harness.studio().restoreCut(cut.id)
    })

    expect(harness.studio().activeDocument?.sections).toHaveLength(sectionCountBeforeRestore)
    expect(harness.studio().activeDocument?.sections.some((section) => section.id === firstSectionId)).toBe(false)
    expect(listCuts(doc.id)).toHaveLength(1)
    // Said under the cut's row in the tray, never as a notice (ADR 0237 C-4).
    expect(why).toBe('This Cut was not restored because its comment identities conflict.')
    expect(harness.studio().notice?.text).not.toBe(why)
  })

  /** A Cut of the first section whose breath mark restores and whose source link cannot: a link of
   *  the page has its id. */
  async function cutWithBreathMarkAndBrokenLink(harness: ReturnType<typeof mountStudio>) {
    const firstSectionId = await openDocument(harness)
    act(() => {
      harness.studio().editSection(firstSectionId, { body: 'first words' })
      harness.studio().addSection(firstSectionId)
    })
    act(() => harness.studio().removeSection(firstSectionId))
    const undo = harness.studio().notice?.action
    act(() => harness.studio().linkMaterial(harness.studio().addMaterial()!, harness.studio().activeDocument!.sections[0]!.id))
    const doc = harness.studio().activeDocument!
    const cut = listCuts(doc.id)[0]!
    const live = doc.links![0]!
    replaceCutsVerified(doc.id, [{
      ...cut,
      breathMarks: [{ id: 'breath-1', sectionId: firstSectionId, position: 5 }],
      links: [{ ...live, sectionId: firstSectionId }],
    }])
    return { doc, cut, firstSectionId, undo }
  }

  it("keeps a Cut whose source link cannot come back, after its breath marks did (ADR 0237)", async () => {
    const harness = mountStudio()
    const { doc, cut, firstSectionId } = await cutWithBreathMarkAndBrokenLink(harness)

    let why: string | null = null
    act(() => {
      why = harness.studio().restoreCut(cut.id)
    })

    expect(why).toBe('This Cut was not restored because its source-link identities conflict.')
    expect(harness.studio().activeDocument?.sections.some((section) => section.id === firstSectionId)).toBe(false)
    expect(listCuts(doc.id)).toHaveLength(1)
  })

  it("keeps the same Cut when the removal's Undo brings it back (ADR 0237)", async () => {
    const harness = mountStudio()
    const { doc, firstSectionId, undo } = await cutWithBreathMarkAndBrokenLink(harness)

    act(() => undo?.run())

    expect(harness.studio().notice?.text).toBe('This Cut was not restored because its source-link identities conflict.')
    expect(harness.studio().activeDocument?.sections.some((section) => section.id === firstSectionId)).toBe(false)
    expect(listCuts(doc.id)).toHaveLength(1)
  })

  it('brings back from the Cuts tray the screen notes a section was cut with', async () => {
    const harness = mountStudio()
    const sectionId = await openDocument(harness)
    act(() => {
      harness.studio().editSection(sectionId, { body: 'first words' })
      harness.studio().addSection(sectionId)
      harness.studio().addScreenNote(sectionId, 0, 5, 'lower-third')
    })
    const before = harness.studio().activeDocument!.deliverables
    expect(before?.screenNotes).toHaveLength(1)
    act(() => harness.studio().removeSection(sectionId))
    const doc = harness.studio().activeDocument!
    expect(doc.deliverables?.screenNotes ?? []).toHaveLength(0)
    act(() => void harness.studio().restoreCut(listCuts(doc.id)[0]!.id))
    expect(harness.studio().activeDocument!.deliverables?.screenNotes).toEqual(before?.screenNotes)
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
    act(() => { harness?.studio().restoreCut(cutId) })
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

    act(() => { harness?.studio().restoreVersion(version.id) })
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
      store: testStore,
    })
    const destination = new MemoryDocuments()
    await expect(importKtbIntoLibrary(serializeKtb(bundle), destination, { store: testStore })).resolves.toMatchObject({ imported: 1 })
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
    'keeps the Material, and a retained Cut’s link into it, through a %s restore, and remains exportable (ADR 0259 point 2)',
    async (route) => {
      harness = mountStudio()
      const sectionId = await openDocument(harness)
      act(() => {
        harness?.studio().editSection(sectionId, { body: 'lead manuscript quote tail' })
        harness?.studio().addMaterial()
      })
      const materialId = harness.studio().projectMaterials[0]!.id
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
      expect(harness.studio().projectMaterials[0]?.body).toBe('prefix lead source quote tail')
      expect(listCuts(docId)[0]?.passageLinks?.[0]?.material).toMatchObject({ start: 12, state: 'attached' })

      await act(async () => { await harness?.studio().save() })
      const bundle = await exportProjectToKtb(harness.repository, {
        project: harness.studio().activeProject!, now: '2026-08-13T10:31:00.000Z', appVersion: 'test', listCuts, store: testStore,
      })
      await expect(importKtbIntoLibrary(serializeKtb(bundle), new MemoryDocuments(), { store: testStore })).resolves.toMatchObject({ imported: 1 })
    },
  )

  it.each([
    ['History', 'exact'],
    ['History', 'coarse'],
    ['crash backup', 'exact'],
    ['crash backup', 'coarse'],
  ] as const)(
    'restores %s from before a Material was there, and keeps the Material and a retained Cut’s %s link to it (ADR 0259 point 2)',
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
      act(() => { harness?.studio().restoreCut(emptyCutId) })
      act(() => {
        harness?.studio().editSection(sectionId, { body: 'lead manuscript quote tail' })
        harness?.studio().addMaterial()
      })
      const materialId = harness.studio().projectMaterials[0]!.id
      act(() => harness?.studio().editMaterial(materialId, { title: 'Interview', body: 'lead source quote tail' }))
      act(() => {
        if (dependency === 'exact') harness?.studio().linkMaterialPassage(materialId, 5, 11, sectionId, 5, 15)
        else harness?.studio().linkMaterial(materialId, sectionId)
      })
      act(() => harness?.studio().removeSection(sectionId))
      const beforeCuts = structuredClone(listCuts(docId))

      let why: string | null = null
      act(() => {
        if (route === 'History') why = harness?.studio().restoreVersion(versionId) ?? null
        else harness?.studio().crashRestore.onRestore()
      })
      expect(why).toBeNull()
      expect(harness.studio().activeDocument?.sections).toEqual(target.sections)
      expect(harness.studio().projectMaterials.map(({ title }) => title)).toEqual(['Interview'])
      expect(listCuts(docId)).toEqual(beforeCuts)
      act(() => { why = harness?.studio().restoreCut(beforeCuts[0]!.id) ?? null })
      expect(why).toBeNull()
      const { links, passageLinks } = harness.studio().activeDocument!
      expect(dependency === 'exact' ? passageLinks?.[0]?.material.state : links?.[0]?.materialId).toBe(dependency === 'exact' ? 'attached' : materialId)

      await act(async () => { await harness?.studio().save() })
      const bundle = await exportProjectToKtb(harness.repository, {
        project: harness.studio().activeProject!, now: '2026-08-13T10:41:00.000Z', appVersion: 'test', listCuts, store: testStore,
      })
      await expect(importKtbIntoLibrary(serializeKtb(bundle), new MemoryDocuments(), { store: testStore })).resolves.toMatchObject({ imported: 1 })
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

      let why: string | null = null
      act(() => {
        if (route === 'History') why = harness?.studio().restoreVersion(versionId) ?? null
        else harness?.studio().crashRestore.onRestore()
      })
      setItem.mockRestore()

      expect(harness.studio().activeDocument).toEqual(beforeDoc)
      expect(listCuts(docId)).toEqual(beforeCuts)
      expect(route === 'History' ? why : harness.studio().notice?.text).toMatch(/restore was stopped/i)
    },
  )

  it('protects dirty visible work before Open replaces it and shows it on reopen', async () => {
    // In a project of the writer's own: the Notebook saves as it changes (ADR 0262).
    const own = createProject({ id: 'own', now: '2026-08-13T00:00:00.000Z' })
    const listed = vi.spyOn(noProjects, 'list').mockResolvedValue([own])
    const first = { ...createDocument(listFormats()[0]!, { id: 'first', now: '2026-08-13T00:00:00.000Z' }), projectId: own.id }
    const second = { ...createDocument(listFormats()[0]!, { id: 'second', now: '2026-08-13T00:00:01.000Z' }), projectId: own.id }
    harness = mountStudio(new MemoryDocuments())
    harness.repository.docs.set(first.id, first)
    harness.repository.docs.set(second.id, second)
    await act(async () => { await harness?.studio().refreshLibrary(); await harness?.studio().openDocument(first.id) })
    act(() => harness?.studio().editSection(first.sections[0]!.id, { body: 'غير محفوظ unsaved' }))
    await act(async () => { await harness?.studio().openDocument(second.id) })
    expect(readBackup(first.id)?.doc.sections[0]?.body).toBe('غير محفوظ unsaved')
    await act(async () => { await harness?.studio().openDocument(first.id) })
    expect(harness.studio().activeDocument?.sections[0]?.body).toBe('غير محفوظ unsaved')
    expect(harness.studio()).toMatchObject({ dirty: true, crashRestore: { available: false } })
    listed.mockRestore()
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
    const versions: DocumentVersion[] = [{ id: 'old', docId: document.id, label: '', createdAt: '', wordCount: 0, note: '', snapshot: document }]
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
      makeInitialVersion: (next) => ({ id: 'appended', docId: next.id, label: '', createdAt: '', wordCount: 0, note: '', snapshot: next }),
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
      { filename: 'bad.pdf', imported: false, reason: 'Not a .txt, Markdown or Word (.docx) file.' },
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
 * TRASH IS PART OF THE PROJECT (acceptance walkthrough, 2026-08-20; re-formed by
 * ADR 0141).
 *
 * The invariant is unchanged and these tests still hold it: a document in Trash must
 * always have a home to land in, because Trash is durable and Restore has no expiry.
 *
 * WHAT CHANGED IS THE MECHANISM. Until 2026-08-27 the only way to hold that invariant
 * was to REFUSE the delete, because delete was permanent — so a project holding
 * anything, live or trashed, simply could not be removed at all (§G15's found defect).
 * Now the project goes to Trash too: its trashed documents are recorded on its own
 * Trash record and stay exactly where the writer put them, the project comes back with
 * Restore, and only Erase — the explicit, confirmed, irreversible act — takes both.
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

  it('the delete goes through — and the trashed document goes with the project', async () => {
    const { live, projectId, docId } = await aProjectHoldingOnlyTrash()
    expect(live.studio().trashedDocuments.map((d) => d.id)).toContain(docId)
    // The live count really is zero — this is exactly the state the old guard refused on.
    expect(live.studio().documents.filter((d) => d.projectId === projectId)).toHaveLength(0)

    await act(async () => { await live.studio().deleteProject(projectId) })

    expect(live.studio().notice?.text).toBe('Moved "\u2068Chernobyl\u2069" and its document to Trash')
    expect(live.studio().projects.map((p) => p.id)).not.toContain(projectId)
    expect(live.studio().trashedProjects.map((p) => p.id)).toContain(projectId)
    // The document is still in Trash, and now counted under the project it belonged to.
    expect(live.studio().trashedProjects[0]?.documentCount).toBe(1)
    expect(live.studio().trashedDocuments.map((d) => d.id)).toContain(docId)
  })

  it('so Restore always has a home to land in', async () => {
    const { live, projectId, docId } = await aProjectHoldingOnlyTrash()
    await act(async () => { await live.studio().deleteProject(projectId) })

    // Restoring the PROJECT brings the home back and leaves the document exactly where
    // the writer put it — they deleted that one on purpose, and nothing undoes that.
    await act(async () => { await live.studio().restoreProject(projectId) })
    expect(live.studio().projects.map((p) => p.id)).toContain(projectId)
    expect(live.studio().trashedDocuments.map((d) => d.id)).toContain(docId)

    // And now the document's own Restore has a project to land in, as it always must.
    await act(async () => { await live.studio().restoreDocument(docId) })
    expect(live.repository.docs.get(docId)?.projectId).toBe(projectId)
    expect(live.studio().projects.map((p) => p.id)).toContain(projectId)
  })

  it('Erase is the only act that takes both — and it takes them together', async () => {
    const { live, projectId, docId } = await aProjectHoldingOnlyTrash()
    await act(async () => { await live.studio().deleteProject(projectId) })

    await act(async () => { await live.studio().eraseProjectPermanently(projectId) })

    expect(live.studio().trashedProjects).toEqual([])
    // Nothing is stranded: a document left in Trash naming a project that can never come
    // back is precisely the orphan this whole guard exists to prevent.
    expect(live.studio().trashedDocuments.map((d) => d.id)).not.toContain(docId)
  })

  it('a recorded read stays through the Trash, and goes with its document or its project for good (ADR 0257 VD-9)', async () => {
    const { live, projectId, docId } = await aProjectHoldingOnlyTrash()
    await act(async () => { await live.studio().createDocument(FORMAT().id, projectId) })
    const other = live.studio().activeDocument!.id
    const kept = await live.storage.recordings.open()
    for (const documentId of [docId, other, 'elsewhere']) await kept.keep({ documentId, sharedId: null, sections: { s: { seconds: 5, mark: 1, type: 'audio/webm', pieces: [] } } })
    const left = async () => (await Promise.all([docId, other, 'elsewhere'].map((id) => kept.get(id)))).map((recording) => recording?.documentId)

    act(() => { live.studio().eraseDocumentPermanently(docId) })
    await expect.poll(left).toEqual([undefined, other, 'elsewhere'])

    await act(async () => { await live.studio().deleteProject(projectId) })
    expect(await left()).toEqual([undefined, other, 'elsewhere'])
    await act(async () => { await live.studio().eraseProjectPermanently(projectId) })
    await expect.poll(left).toEqual([undefined, undefined, 'elsewhere'])
  })

  it('a project holding LIVE documents is deletable too — the dead end is gone (§G15)', async () => {
    const project = createProject({ id: 'p-live', now: '2026-08-13T00:00:00.000Z', title: 'Live work' })
    projectRecords.set(project.id, project)
    const live = mountStudio()
    harness = live
    await act(async () => { await live.studio().refreshLibrary() })
    await act(async () => { await live.studio().createDocument(FORMAT().id, project.id) })
    const docId = live.studio().activeDocument!.id

    await act(async () => { await live.studio().deleteProject(project.id) })

    expect(live.studio().projects.map((p) => p.id)).not.toContain(project.id)
    expect(live.studio().trashedProjects.map((p) => p.id)).toContain(project.id)
    expect(live.repository.docs.has(docId)).toBe(false)

    // And Restore brings the whole job back — project and the work that went with it.
    await act(async () => { await live.studio().restoreProject(project.id) })
    expect(live.studio().projects.map((p) => p.id)).toContain(project.id)
    expect(live.repository.docs.get(docId)?.projectId).toBe(project.id)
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
      text: 'Marked as a setup.',
    })
    const promiseId = harness.studio().activeDocument!.promises![0]!.id

    act(() => harness?.studio().markPromisePayoff(promiseId, sectionId))
    expect(harness.studio().notice).toEqual({
      kind: 'info',
      text: 'Payoff marked.',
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

describe('who wrote a comment (the owner, 2026-09-25: "just like Google Docs")', () => {
  it("stamps the account signed in here on a comment and a reply in the writer's own project; signed out, no one", async () => {
    const harness = mountStudio()
    const sectionId = await openDocument(harness)
    act(() => harness.studio().editSection(sectionId, { body: 'alpha beta gamma delta' }))
    act(() => harness.studio().addRangeComment(sectionId, 0, 5, 'signed out'))
    expect(harness.studio().activeDocument?.comments?.[0]?.author).toBeUndefined()

    // The account tells the device who signed in (`useAccountState`: `rememberPerson`).
    await act(async () => {
      await harness.storage.sharedCopies.rememberPerson({ id: 'ana', name: 'Ana', email: 'ana@example.com' })
    })
    act(() => harness.studio().addRangeComment(sectionId, 6, 10, 'signed in'))
    const [first, second] = harness.studio().activeDocument!.comments!
    expect(second?.author).toEqual({ id: 'ana', name: 'Ana' })
    act(() => harness.studio().addCommentReply(first!.id, 'a reply, signed in'))
    expect(harness.studio().activeDocument?.comments?.[0]?.replies?.[0]?.author).toEqual({ id: 'ana', name: 'Ana' })

    // Signed out (`forgetPerson`), a comment carries no one again.
    await act(async () => {
      await harness.storage.sharedCopies.forgetPerson('ana')
    })
    act(() => harness.studio().addRangeComment(sectionId, 11, 16, 'signed out again'))
    expect(harness.studio().activeDocument?.comments?.[2]?.author).toBeUndefined()
  })

  it('names an account that has no name by its address, as the others see it', async () => {
    const harness = mountStudio()
    const sectionId = await openDocument(harness)
    act(() => harness.studio().editSection(sectionId, { body: 'alpha beta' }))
    await act(async () => {
      await harness.storage.sharedCopies.rememberPerson({ id: 'ben', name: '', email: 'ben@example.com' })
    })
    act(() => harness.studio().addRangeComment(sectionId, 0, 5, 'from Ben'))
    expect(harness.studio().activeDocument?.comments?.[0]?.author).toEqual({ id: 'ben', name: 'ben@example.com' })
  })
})
