import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { LONG_VIDEO_FORMAT } from '@katib/packs'
import { SALES_PAGE_FORMAT } from '@katib/packs/campaign'
import type {
  DocumentRepository,
  Format,
  DocumentSummary,
  Project,
  ProjectRepository,
  Section,
  StudioDocument,
} from '@katib/core'
import { SectionStageRow } from './InspectorTab'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'

/**
 * WHO THIS BLOCK IS WRITTEN FOR — the Inspector control the awareness-ladder ribbon reads
 * (ADR 0216).
 *
 * The four things a test can honestly hold here: the control appears for a Format that
 * declares a ladder and NOWHERE else (availability is data per kind of writing); the way
 * back to unmarked is reachable and is the FIRST option, because every mark is optional;
 * choosing writes the rung's stored id and clearing deletes the key; and a rung this build
 * cannot resolve is kept as its own option rather than silently dropped.
 */

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

let root: Root | null = null
let container: HTMLElement | null = null

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    callback(0)
    return 1
  })
})

afterEach(() => {
  if (root) act(() => root?.unmount())
  root = null
  container?.remove()
  container = null
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
  vi.unstubAllGlobals()
})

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

function mount(section: Section, format: Format | null = SALES_PAGE_FORMAT) {
  let latest: StudioValue | null = null
  function Harness() {
    latest = useStudio()
    return <SectionStageRow section={section} format={format} />
  }
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  act(() => root?.render(
    <StudioProvider storage={createBrowserStorage({ documents: new MemoryDocuments(), projects: noProjects })}>
      <Harness />
    </StudioProvider>,
  ))
  const studio = (): StudioValue => {
    if (!latest) throw new Error('studio did not mount')
    return latest
  }
  return { studio, host: container }
}

const block = (over: Partial<Section> = {}): Section => ({
  id: 'lead',
  title: 'Lead',
  body: 'The problem, in their words.',
  role: 'lead',
  ...over,
})

function options(host: HTMLElement): { value: string; label: string }[] {
  return [...host.querySelectorAll('option')].map((node) => ({
    value: node.getAttribute('value') ?? '',
    label: node.textContent ?? '',
  }))
}

describe('the rung control appears only where the Format declares a ladder', () => {
  it('renders for the sales page, with the ladder’s five rungs behind an empty first row', () => {
    const { host } = mount(block())
    expect(host.querySelector('select')).not.toBeNull()
    expect(host.textContent).toContain('Awareness')
    expect(options(host)).toEqual([
      { value: '', label: 'Not marked' },
      { value: 'unaware', label: 'Nothing at all' },
      { value: 'problem-aware', label: 'That something is wrong' },
      { value: 'solution-aware', label: 'That fixes like this exist' },
      { value: 'product-aware', label: 'Yours, but not convinced' },
      { value: 'most-aware', label: 'Everything, and they want it' },
    ])
  })

  it('renders NOTHING for a Video script — a beat has no reader-stage to be written for', () => {
    const { host } = mount(block(), LONG_VIDEO_FORMAT)
    expect(host.querySelector('select')).toBeNull()
    expect(host.textContent).toBe('')
  })

  it('renders nothing when there is no Format at all', () => {
    const { host } = mount(block(), null)
    expect(host.textContent).toBe('')
  })
})

describe('marking a block, and taking the mark back off', () => {
  it('starts on the empty row when nothing is marked', () => {
    const { host } = mount(block())
    expect(host.querySelector('select')?.value).toBe('')
  })

  it('shows the rung a block already carries', () => {
    const { host } = mount(block({ stage: 'product-aware' }))
    expect(host.querySelector('select')?.value).toBe('product-aware')
  })

  it('keeps a rung id it cannot resolve as its own row rather than dropping it', () => {
    // A page marked by a later build opens here. Silently selecting nothing would read as
    // "unmarked" and the writer's own decision would be gone at the next save.
    const { host } = mount(block({ stage: 'a-rung-from-a-later-build' }))
    expect(host.querySelector('select')?.value).toBe('a-rung-from-a-later-build')
    expect(options(host).map((option) => option.value)).toContain('a-rung-from-a-later-build')
  })

  it('the way back to unmarked is the FIRST row, reachable by the same arrow keys', () => {
    // Every mark is optional, and a `<select>` whose empty answer sits at the bottom is a
    // control a writer has to hunt in to undo something (the brief's radio rule, ADR 0192).
    const { host } = mount(block({ stage: 'unaware' }))
    expect(options(host)[0]).toEqual({ value: '', label: 'Not marked' })
  })
})
