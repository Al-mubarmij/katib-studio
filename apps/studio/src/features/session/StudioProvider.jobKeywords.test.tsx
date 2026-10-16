/**
 * ADR 0229 — the Keywords board's two seams on the provider, over a real job.
 *
 * What only a JOB can show, and what no view test can: the reading reaches a document
 * nobody has open, and the write forks the way ADR 0225 made it fork. The OPEN document
 * changes through the edit door, so ⌘Z reaches it and it stays dirty until an explicit
 * save (ADR 0011); every OTHER document in the job is read, changed, saved and given a
 * restorable version, because ⌘Z cannot reach a document that is not open.
 *
 * The loop under both acts is the same one `renameTermEverywhere` uses — one write loop,
 * two acts — so what is proved here is proved for the term rename's durability too.
 *
 * Same harness SHAPE as `StudioProvider.projectQuota.test.tsx`, which keeps its own
 * small copy rather than sharing one, per this repo's own convention.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import {
  DEFAULT_PROJECT_ID,
  type DocumentRepository,
  type DocumentSummary,
  type Project,
  type ProjectRepository,
  type StudioDocument,
} from '@katib/core'
import { StudioProvider, useStudio, type StudioValue } from './StudioProvider'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'
import { listVersions } from '@/shared/persistence/versionsStore'

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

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
const projects: ProjectRepository = {
  list: () => Promise.resolve([...projectRecords.values()]),
  save: (project) => {
    projectRecords.set(project.id, project)
    return Promise.resolve()
  },
  delete: (id) => {
    projectRecords.delete(id)
    return Promise.resolve()
  },
}

const INTERVIEW = 'They said the price is what stopped them.'

function doc(over: Partial<StudioDocument> & Pick<StudioDocument, 'id' | 'title'>): StudioDocument {
  return {
    formatId: 'format.message',
    status: 'draft',
    projectId: DEFAULT_PROJECT_ID,
    sections: [],
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
    ...over,
  }
}

/** The open document: a section keyword and a marked passage carrying the same word. */
const MESSAGE = doc({
  id: 'message',
  title: 'Message',
  sections: [
    { id: 's1', title: 'Hook', body: 'The objection is the price.', threads: ['price'] },
    { id: 's2', title: 'Proof', body: '', threads: ['cost'] },
  ],
  materials: [{ id: 'm1', title: 'Interview 1', sources: [], body: INTERVIEW }],
  markedPassages: [
    {
      id: 'p1',
      material: {
        id: 'a1',
        materialId: 'm1',
        start: 14,
        end: 19,
        quote: 'price',
        prefix: 'They said the ',
        suffix: ' is what stopped them.',
        state: 'attached',
      },
      keywords: ['price'],
      createdAt: '2026-01-01T00:00:00Z',
    },
  ],
})

/** The document nobody has open — in the store, never in memory. */
const EMAIL = doc({
  id: 'email',
  title: 'Launch email',
  sections: [{ id: 's1', title: 'Subject', body: 'Ships today.', threads: ['price'] }],
})

interface Harness {
  studio: () => StudioValue
  repository: MemoryDocuments
  root: Root
  container: HTMLElement
}

function mountStudio(): Harness {
  let latest: StudioValue | null = null

  function Probe() {
    latest = useStudio()
    return null
  }

  const repository = new MemoryDocuments()
  repository.docs.set(MESSAGE.id, structuredClone(MESSAGE))
  repository.docs.set(EMAIL.id, structuredClone(EMAIL))
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  act(() => {
    root.render(
      <StudioProvider storage={createBrowserStorage({ documents: repository, projects: projects })}>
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

async function flush(): Promise<void> {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0))
  })
}

/** Open the Message, which makes the Launch email the job's other, closed document. */
async function openTheJob(harness: Harness): Promise<void> {
  await flush()
  await act(async () => {
    await harness.studio().openDocument('message')
  })
  await flush()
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
  localStorage.clear()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

describe('the job’s keywords, read across documents nobody has open (ADR 0229)', () => {
  it('gathers both documents, the sections and the marked passages alike', async () => {
    harness = mountStudio()
    await openTheJob(harness)

    const rows = await harness.studio().readJobKeywords()
    expect(rows.map((row) => row.keyword)).toEqual(['cost', 'price'])

    const price = rows.find((row) => row.keyword === 'price')
    expect(price?.documentCount).toBe(2)
    expect(price?.places.map((place) => [place.documentId, place.kind])).toEqual([
      ['message', 'section'],
      ['message', 'passage'],
      ['email', 'section'],
    ])
    // The closed document's title comes from the library summary, which is the only
    // thing the studio holds about it until this read opens it.
    expect(price?.places[2]?.documentTitle).toBe('Launch email')
    expect(price?.places[1]?.materialTitle).toBe('Interview 1')
  })
})

describe('renaming a keyword across the job, which is also the merge (ADR 0229)', () => {
  it('changes the open document through the edit door, so Undo reaches it', async () => {
    harness = mountStudio()
    await openTheJob(harness)
    expect(harness.studio().dirty).toBe(false)

    await act(async () => {
      await harness?.studio().renameKeywordEverywhere('price', 'cost')
    })
    await flush()

    const open = harness.studio().activeDocument
    // The merge: "price" became "cost", and the section that already carried "cost" is
    // not left carrying it twice.
    expect(open?.sections[0]?.threads).toEqual(['cost'])
    expect(open?.sections[1]?.threads).toEqual(['cost'])
    expect(open?.markedPassages?.[0]?.keywords).toEqual(['cost'])
    // The prose is untouched: a keyword is not a word in the writing.
    expect(open?.sections[0]?.body).toBe('The objection is the price.')
    // An ordinary edit: dirty until an explicit save, and one ⌘Z takes it back (ADR 0011).
    expect(harness.studio().dirty).toBe(true)
    expect(harness.studio().canUndo).toBe(true)

    act(() => harness?.studio().undo())
    expect(harness.studio().activeDocument?.sections[0]?.threads).toEqual(['price'])
  })

  it('saves every other document in the job, each with a version to come back to', async () => {
    harness = mountStudio()
    await openTheJob(harness)
    expect(listVersions('email')).toHaveLength(0)

    await act(async () => {
      await harness?.studio().renameKeywordEverywhere('price', 'cost')
    })
    await flush()

    const email = harness.repository.docs.get('email')
    expect(email?.sections[0]?.threads).toEqual(['cost'])
    // ⌘Z cannot reach a document that is not open, so History is the way back.
    expect(listVersions('email')).toHaveLength(1)
    expect(listVersions('email')[0]?.snapshot.sections[0]?.threads).toEqual(['cost'])
  })

  it('answers with one row per document that changed, counting places', async () => {
    harness = mountStudio()
    await openTheJob(harness)

    let places: { id: string; title: string; count: number }[] = []
    await act(async () => {
      places = (await harness!.studio().renameKeywordEverywhere('price', 'cost')).changed
    })
    await flush()

    expect(places.map((place) => [place.id, place.title, place.count])).toEqual([
      ['message', 'Message', 2],
      ['email', 'Launch email', 1],
    ])
  })

  it('does nothing at all for a blank keyword, a blank new one, or the same word twice', async () => {
    harness = mountStudio()
    await openTheJob(harness)

    for (const [from, to] of [['', 'cost'], ['price', ''], ['price', 'price']] as const) {
      let places: unknown[] = []
      await act(async () => {
        places = (await harness!.studio().renameKeywordEverywhere(from, to)).changed
      })
      expect(places).toEqual([])
    }
    await flush()
    expect(harness.studio().dirty).toBe(false)
    expect(harness.repository.docs.get('email')?.sections[0]?.threads).toEqual(['price'])
  })

  it('reads the job again afterwards and finds one keyword where there were two', async () => {
    harness = mountStudio()
    await openTheJob(harness)

    await act(async () => {
      await harness?.studio().renameKeywordEverywhere('price', 'cost')
    })
    await flush()

    const rows = await harness.studio().readJobKeywords()
    expect(rows.map((row) => row.keyword)).toEqual(['cost'])
    expect(rows[0]?.documentCount).toBe(2)
    expect(rows[0]?.places).toHaveLength(4)
  })
})
