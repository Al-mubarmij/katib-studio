import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { listFormats } from '@katib/packs'
import { DEFAULT_PROJECT_ID, type DocumentRepository, type DocumentSummary, type Project, type ProjectRepository, type StudioDocument } from '@katib/core'
import { EditorPage, type EditorCommandBridge } from './EditorPage'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'
import { lazyViewReady } from '@/testLazyReady'

declare global { var IS_REACT_ACT_ENVIRONMENT: boolean | undefined }

class CountingDocuments implements DocumentRepository {
  readonly docs = new Map<string, StudioDocument>()
  readonly save = vi.fn((document: StudioDocument) => { this.docs.set(document.id, structuredClone(document)); return Promise.resolve() })
  readonly delete = vi.fn((id: string) => { this.docs.delete(id); return Promise.resolve() })
  list(): Promise<DocumentSummary[]> {
    return Promise.resolve([...this.docs.values()].map((document) => ({ id: document.id, title: document.title, formatId: document.formatId, status: document.status, updatedAt: document.updatedAt, wordCount: 0 })))
  }
  get(id: string): Promise<StudioDocument | undefined> { return Promise.resolve(this.docs.get(id)) }
}
const noProjects: ProjectRepository = { list: () => Promise.resolve([] as Project[]), save: () => Promise.resolve(), delete: () => Promise.resolve() }

let root: Root | null = null
let host: HTMLElement | null = null
let latest: StudioValue | null = null
let bridge: EditorCommandBridge | null = null

function studio(): StudioValue { if (!latest) throw new Error('Studio was not mounted'); return latest }

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  vi.stubGlobal('IntersectionObserver', class {
    observe() {}
    unobserve() {}
    disconnect() {}
  })
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    callback(0)
    return 1
  })
  Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', {
    configurable: true,
    value: vi.fn(),
  })
})
afterEach(() => {
  act(() => root?.unmount())
  root = null
  host?.remove()
  host = null
  latest = null
  bridge = null
  delete (HTMLElement.prototype as { scrollIntoView?: unknown }).scrollIntoView
  vi.unstubAllGlobals()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

function mount(repository: CountingDocuments) {
  function Probe() { latest = useStudio(); return null }
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
  act(() => {
    root?.render(<StudioProvider storage={createBrowserStorage({ documents: repository, projects: noProjects })}><Probe /><EditorPage onCommandBridge={(next) => { bridge = next }} /></StudioProvider>)
  })
}

describe('History comparison acceptance', () => {
  it('compares non-adjacent branch snapshots without touching the live manuscript or its stores', async () => {
    const repository = new CountingDocuments()
    mount(repository)
    const format = listFormats()[0]
    if (!format) throw new Error('A format is required')
    await act(async () => { await studio().createDocument(format.id, DEFAULT_PROJECT_ID) })
    const sectionId = studio().activeDocument?.sections[0]?.id
    if (!sectionId) throw new Error('A section is required')

    // Make a root and two sibling branches: the root and the older sibling are not
    // adjacent in the rendered History graph.
    act(() => studio().editSection(sectionId, { body: 'root' }))
    await act(async () => { await studio().save() })
    const rootVersion = studio().versions(studio().activeDocument!.id)[0]!
    act(() => studio().editSection(sectionId, { body: 'main branch' }))
    await act(async () => { await studio().save() })
    const mainVersion = studio().versions(studio().activeDocument!.id)[0]!
    act(() => studio().restoreVersion(rootVersion.id))
    act(() => studio().editSection(sectionId, { body: 'other branch' }))
    await act(async () => { await studio().save() })
    act(() => studio().addRangeComment(sectionId, 0, 5, 'Review this exact line'))

    act(() => bridge?.versionHistory())
    const choices = () => [...(host?.querySelectorAll<HTMLInputElement>('input[type="checkbox"]') ?? [])]
    expect(choices()).toHaveLength(3)
    // Graph order is root → newest child → older child: 0 and 2 are non-adjacent.
    act(() => choices()[0]?.click())
    act(() => choices()[2]?.click())
    expect(host?.querySelector<HTMLButtonElement>('.ed-versions-compare-btn')?.disabled).toBe(false)

    const liveBefore = structuredClone(studio().activeDocument)
    const dirtyBefore = studio().dirty
    const undoBefore = studio().canUndo
    const redoBefore = studio().canRedo
    const saveCallsBefore = repository.save.mock.calls.length
    const versionsBefore = JSON.stringify(studio().versions(liveBefore!.id))
    act(() => bridge?.compareVersions?.())

    expect(host?.querySelector('[aria-label="Version comparison"]')).not.toBeNull()
    expect(host?.querySelector<HTMLElement>('.pc-mount')?.hidden).toBe(true)
    expect(host?.querySelector('[contenteditable="true"]')?.closest('[hidden]')).not.toBeNull()
    expect(host?.textContent).toContain(rootVersion.label)
    expect(host?.textContent).toContain(mainVersion.label)
    expect(studio().activeDocument).toEqual(liveBefore)
    expect(studio().dirty).toBe(dirtyBefore)
    expect(studio().canUndo).toBe(undoBefore)
    expect(studio().canRedo).toBe(redoBefore)
    expect(repository.save).toHaveBeenCalledTimes(saveCallsBefore)
    expect(JSON.stringify(studio().versions(liveBefore!.id))).toBe(versionsBefore)

    // Any ordinary read lens closes comparison through the same transition seam.
    act(() => bridge?.toggleReelsLens())
    expect(host?.querySelector('[aria-label="Version comparison"]')).toBeNull()
    expect(host?.querySelector<HTMLElement>('.pc-mount')?.hidden).toBe(true)
    act(() => bridge?.toggleReelsLens())
    expect(host?.querySelector<HTMLElement>('.pc-mount')?.hidden).toBe(false)

    // Open it again, then an attached comment jump must reveal and select the live manuscript.
    act(() => bridge?.compareVersions?.())
    act(() => bridge?.review())
    // The Shelf is fetched on demand now (ADR 0188) — wait for it to really mount.
    await lazyViewReady(() => host, '.ed-shelf')
    const commentJump = [...(host?.querySelectorAll<HTMLButtonElement>('.ed-findings-row') ?? [])]
      .find((button) => button.textContent?.includes('Review this exact line'))
    act(() => commentJump?.click())
    expect(host?.querySelector('[aria-label="Version comparison"]')).toBeNull()
    expect(host?.querySelector<HTMLElement>('.pc-mount')?.hidden).toBe(false)
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Manuscript')
    expect(bridge?.canAddComment).toBe(true)

    // Return from comparison uses that same manuscript transition seam.
    act(() => bridge?.compareVersions?.())
    act(() => host?.querySelector<HTMLButtonElement>('.ed-version-compare-return')?.click())
    expect(host?.querySelector('[aria-label="Version comparison"]')).toBeNull()
    expect(host?.querySelector<HTMLElement>('.pc-mount')?.hidden).toBe(false)
    expect(studio().activeDocument).toEqual(liveBefore)
    expect(studio().dirty).toBe(dirtyBefore)
    expect(repository.save).toHaveBeenCalledTimes(saveCallsBefore)

    /**
     * A NEW VERSION LEAVES THE A/B PICKS ALONE (F4, C-033) — this used to assert the
     * opposite, and the opposite was the defect. Adding a version changed the identity
     * set, and the guard cleared BOTH picks on any identity change, so every ordinary
     * save and every "Lock draft" silently threw away a comparison the writer had set
     * up. The production run reported it at Lock draft ("an unrelated control lost its
     * state because a neighbour was used"); it was never about Lock draft. The rule is
     * now "a pick survives as long as the version it names does", and neither picked
     * version goes anywhere when a third one is added.
     */
    act(() => bridge?.versionHistory())
    act(() => studio().lockDraft('A new History node'))
    expect(host?.textContent).not.toContain('A: not chosen')
    expect(host?.textContent).not.toContain('B: not chosen')
    expect(host?.querySelector<HTMLButtonElement>('.ed-versions-compare-btn')?.disabled).toBe(false)
    // And it says it happened, which is the other half of C-033.
    expect(host?.textContent).toContain('It is in History, at the end.')
  })

  it('leaves Skim and focuses the owning Section when a detached comment is opened', async () => {
    const repository = new CountingDocuments()
    mount(repository)
    const format = listFormats()[0]
    if (!format) throw new Error('A format is required')
    await act(async () => { await studio().createDocument(format.id, DEFAULT_PROJECT_ID) })
    const sectionId = studio().activeDocument?.sections[0]?.id
    if (!sectionId) throw new Error('A section is required')
    act(() => {
      studio().editSection(sectionId, { body: 'alpha beta' })
      studio().addRangeComment(sectionId, 0, 5, 'Detached note')
      studio().editSection(sectionId, { body: 'completely rewritten' })
    })
    expect(studio().activeDocument?.comments?.[0]?.anchor.state).toBe('detached')

    act(() => bridge?.toggleSkimLens())
    // Skim is a read lens, fetched on demand now (ADR 0188) — wait for it to really mount.
    await lazyViewReady(() => host, '.ed-skim')
    expect(host?.querySelector<HTMLElement>('.pc-mount')?.hidden).toBe(true)
    act(() => bridge?.review())
    // The Shelf is fetched on demand now (ADR 0188) — wait for it to really mount.
    await lazyViewReady(() => host, '.ed-shelf')
    const commentJump = [...(host?.querySelectorAll<HTMLButtonElement>('.ed-findings-row') ?? [])]
      .find((button) => button.textContent?.includes('Detached note'))
    expect(commentJump?.textContent).toContain('Detached comment')
    act(() => commentJump?.click())

    expect(host?.querySelector<HTMLElement>('.pc-mount')?.hidden).toBe(false)
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Manuscript')
    expect(host?.textContent).toContain('Detached — the original words no longer have one clear place')
    expect(bridge?.canAddComment).toBe(false)
  })
})
