import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { listFormats } from '@katib/packs'
import {
  DEFAULT_PROJECT_ID,
  type DocumentRepository,
  type DocumentSummary,
  type Project,
  type ProjectRepository,
  type StudioDocument,
} from '@katib/core'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'
import { lazyViewReady } from '@/testLazyReady'
import { AppShell } from './AppShell'

declare global { var IS_REACT_ACT_ENVIRONMENT: boolean | undefined }

class MemoryDocuments implements DocumentRepository {
  readonly docs = new Map<string, StudioDocument>()
  list(): Promise<DocumentSummary[]> {
    return Promise.resolve([...this.docs.values()].map((doc) => ({
      id: doc.id,
      title: doc.title,
      formatId: doc.formatId,
      status: doc.status,
      updatedAt: doc.updatedAt,
      wordCount: 0,
    })))
  }
  get(id: string): Promise<StudioDocument | undefined> { return Promise.resolve(this.docs.get(id)) }
  save(doc: StudioDocument): Promise<void> { this.docs.set(doc.id, doc); return Promise.resolve() }
  delete(id: string): Promise<void> { this.docs.delete(id); return Promise.resolve() }
}

const noProjects: ProjectRepository = {
  list: () => Promise.resolve([] as Project[]),
  save: () => Promise.resolve(),
  delete: () => Promise.resolve(),
}

let root: Root | null = null
let host: HTMLElement | null = null
let latest: StudioValue | null = null

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  vi.stubGlobal('IntersectionObserver', class {
    observe() {}
    unobserve() {}
    disconnect() {}
  })
})

afterEach(() => {
  act(() => root?.unmount())
  root = null
  host?.remove()
  host = null
  latest = null
  vi.unstubAllGlobals()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

function studio(): StudioValue {
  if (!latest) throw new Error('Studio did not mount')
  return latest
}

function mount() {
  function Probe() { latest = useStudio(); return null }
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
  act(() => root?.render(
    <StudioProvider storage={createBrowserStorage({ documents: new MemoryDocuments(), projects: noProjects })}>
      <Probe />
      <AppShell />
    </StudioProvider>,
  ))
}

describe('Rhythm shelf render stability', () => {
  it.each(['format.long-video', 'format.newsletter'])(
    'opens Rhythm for %s without a command-bridge update loop',
    async (formatId) => {
      const error = vi.spyOn(console, 'error').mockImplementation(() => undefined)
      mount()
      expect(listFormats().some((format) => format.id === formatId)).toBe(true)
      await act(async () => { await studio().createDocument(formatId, DEFAULT_PROJECT_ID) })
      // The editor page is a lazy chunk (ADR 0130) — wait for it to really mount.
      await lazyViewReady(() => host)
      const sectionId = studio().activeDocument!.sections[0]!.id
      act(() => studio().editSection(sectionId, { body: 'One short line. A longer second line follows.' }))

      act(() => {
        window.dispatchEvent(new KeyboardEvent('keydown', {
          key: 'j',
          code: 'KeyJ',
          ctrlKey: true,
          bubbles: true,
        }))
      })
      // The Shelf is fetched on demand now (ADR 0188) — wait for it to really mount.
      await lazyViewReady(() => host, '.ed-shelf')
      const rhythm = host?.querySelector<HTMLButtonElement>('#ed-tab-shelf-rhythm')
      expect(rhythm).not.toBeNull()
      act(() => rhythm?.click())

      expect(host?.querySelector('[aria-label="Shelf"]')).not.toBeNull()
      expect(host?.querySelector('.ed-rhythm')).not.toBeNull()
      expect(host?.querySelectorAll('.ed-rhythm-section')).toHaveLength(
        studio().activeDocument!.sections.length,
      )
      expect(error).not.toHaveBeenCalled()
      error.mockRestore()
    },
  )
})
