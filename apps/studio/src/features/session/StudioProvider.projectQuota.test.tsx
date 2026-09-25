/**
 * ADR 0128 — the project-save quota gap.
 *
 * `writeProject` (the background half of `commitEdit`'s project delta, e.g. an edit
 * to the job's own Brief — `editProjectBrief`, below) used to catch every failure
 * with the SAME fixed message, even a `QuotaExceededError` — while the document-save
 * path right beside it (ADR 0112, `StudioProvider.storagePersistence.test.tsx`)
 * already told a quota failure apart from every other one. This file proves the two
 * paths now share the SAME check and text (`isQuotaExceededError`/
 * `QUOTA_EXCEEDED_MESSAGE`, module scope in `StudioProvider.tsx`) rather than the
 * document path alone.
 *
 * Same harness SHAPE as `StudioProvider.storagePersistence.test.tsx` — each
 * integration test file keeps its own small copy rather than sharing one, per this
 * repo's own convention (that file's own header states it) — but the failure
 * injection lives on the PROJECT repository here, not the document one.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { listFormats } from '@katib/packs'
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

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

/** A plain in-memory documents store — nothing under test fails on this side. */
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

/** A project repository whose next `save()` can be made to reject with a chosen
 *  error — the project-side twin of `storagePersistence.test.tsx`'s `MemoryDocuments`. */
class MemoryProjects implements ProjectRepository {
  readonly records = new Map<string, Project>()
  failNextSaveWith: Error | null = null

  list(): Promise<Project[]> {
    return Promise.resolve([...this.records.values()])
  }

  save(project: Project): Promise<void> {
    if (this.failNextSaveWith) {
      const error = this.failNextSaveWith
      this.failNextSaveWith = null
      return Promise.reject(error)
    }
    this.records.set(project.id, project)
    return Promise.resolve()
  }

  delete(id: string): Promise<void> {
    this.records.delete(id)
    return Promise.resolve()
  }
}

interface Harness {
  studio: () => StudioValue
  projects: MemoryProjects
  root: Root
  container: HTMLElement
}

function mountStudio(): Harness {
  let latest: StudioValue | null = null

  function Probe() {
    latest = useStudio()
    return null
  }

  const projects = new MemoryProjects()
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  act(() => {
    root.render(
      <StudioProvider storage={createBrowserStorage({ documents: new MemoryDocuments(), projects: projects })}>
        <Probe />
      </StudioProvider>,
    )
  })

  return {
    studio: () => {
      if (!latest) throw new Error('the studio never rendered')
      return latest
    },
    projects,
    root,
    container,
  }
}

async function flush(): Promise<void> {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0))
  })
}

async function openDocument(harness: Harness): Promise<void> {
  const format = listFormats()[0]
  if (!format) throw new Error('no formats')
  await act(async () => {
    await harness.studio().createDocument(format.id, DEFAULT_PROJECT_ID)
  })
}

let harness: Harness | null = null

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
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

describe('quota resilience on the project-save path (ADR 0128)', () => {
  it('answers a QuotaExceededError with the SAME full-storage notice the document path uses', async () => {
    harness = mountStudio()
    await openDocument(harness)
    harness.projects.failNextSaveWith = new DOMException(
      'The quota has been exceeded.',
      'QuotaExceededError',
    )

    act(() => {
      harness?.studio().editProjectBrief((brief) => ({
        fields: { ...brief.fields, 'key-message': 'A new one idea' },
      }))
    })
    await flush()

    // Work at risk is a banner, kept until a later write works (ADR 0237 C-4).
    const banner = harness.studio().banner
    expect(banner?.kind).toBe('error')
    expect(banner?.text).toMatch(/browser's storage for Katib Studio is full/)
    expect(banner?.text).toMatch(/Download a copy \(\.ktb\)…/)
  })

  it('keeps the existing generic message for every other project-save failure', async () => {
    harness = mountStudio()
    await openDocument(harness)
    harness.projects.failNextSaveWith = new Error('the disk was unplugged')

    act(() => {
      harness?.studio().editProjectBrief((brief) => ({
        fields: { ...brief.fields, 'key-message': 'A different one idea' },
      }))
    })
    await flush()

    expect(harness.studio().banner).toMatchObject({
      kind: 'error',
      text: 'Sorry, that change to the project could not be saved.',
    })

    // The next change to the project writes, and the banner comes down with its problem.
    act(() => {
      harness?.studio().editProjectBrief((brief) => ({
        fields: { ...brief.fields, 'key-message': 'The one idea, kept' },
      }))
    })
    await flush()
    expect(harness.studio().banner).toBeNull()
  })

  it('a DOMException with a DIFFERENT name still gets the generic message', async () => {
    harness = mountStudio()
    await openDocument(harness)
    harness.projects.failNextSaveWith = new DOMException('aborted', 'AbortError')

    act(() => {
      harness?.studio().editProjectBrief((brief) => ({
        fields: { ...brief.fields, 'key-message': 'Yet another one idea' },
      }))
    })
    await flush()

    expect(harness.studio().banner?.text).toBe(
      'Sorry, that change to the project could not be saved.',
    )
  })
})
