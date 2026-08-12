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
  type DocumentRepository,
  type DocumentSummary,
  type Project,
  type ProjectRepository,
  type StudioDocument,
} from '@katib/core'
import { StudioProvider, useStudio, type StudioValue } from './StudioProvider'
import { type CanvasHistory } from './undoRoute'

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

const noProjects: ProjectRepository = {
  list: () => Promise.resolve([] as Project[]),
  save: () => Promise.resolve(),
  delete: () => Promise.resolve(),
}

interface Harness {
  /** The live context value — read it fresh on every line, it changes each render. */
  studio: () => StudioValue
  repository: MemoryDocuments
  root: Root
  container: HTMLElement
}

function mountStudio(): Harness {
  const repository = new MemoryDocuments()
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
    await harness.studio().createDocument(format.id)
  })
  const first = harness.studio().activeDocument?.sections[0]
  if (!first) throw new Error('the new document has no sections')
  return first.id
}

/** A stand-in for the canvas's history, as deep as the test needs it to be. */
function fakeCanvas(undoDepth: number, redoDepth = 0): CanvasHistory & {
  undone: number
  redone: number
} {
  const handle = {
    undone: 0,
    redone: 0,
    undoDepth: () => undoDepth,
    redoDepth: () => redoDepth,
    undo: () => {
      handle.undone += 1
    },
    redo: () => {
      handle.redone += 1
    },
  }
  return handle
}

let harness: Harness | null = null

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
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
})

describe('nothing else moved', () => {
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
