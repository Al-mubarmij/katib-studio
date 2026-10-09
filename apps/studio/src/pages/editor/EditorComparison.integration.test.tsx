import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { WAIT_MS } from '@/testWaits'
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

/**
 * VERSION HISTORY'S PAGE AS IT WAS, ACCEPTED (S-7). It replaced the History comparison, and
 * what that comparison's acceptance proved holds for it: showing a past version touches
 * neither the live manuscript nor its stores, every other read lens closes it through the one
 * transition seam, a comment jump reveals the live page, "Return to manuscript" is the way
 * back, and naming a draft leaves the version on screen alone.
 */
describe('Version history acceptance', () => {
  it('shows an older version\'s page without touching the live manuscript or its stores', async () => {
    const repository = new CountingDocuments()
    mount(repository)
    const format = listFormats()[0]
    if (!format) throw new Error('A format is required')
    await act(async () => { await studio().createDocument(format.id, DEFAULT_PROJECT_ID) })
    const sectionId = studio().activeDocument?.sections[0]?.id
    if (!sectionId) throw new Error('A section is required')

    // Three saves, the oldest restored and saved again: the oldest is not the one before the
    // newest, and picking it still shows its own page.
    act(() => studio().editSection(sectionId, { body: 'root' }))
    await act(async () => { await studio().save() })
    const rootVersion = studio().versions(studio().activeDocument!.id)[0]!
    act(() => studio().editSection(sectionId, { body: 'main branch' }))
    await act(async () => { await studio().save() })
    act(() => studio().restoreVersion(rootVersion.id))
    act(() => studio().editSection(sectionId, { body: 'other branch' }))
    await act(async () => { await studio().save() })
    act(() => studio().addRangeComment(sectionId, 0, 5, 'Review this exact line'))

    act(() => bridge?.versionHistory())
    await lazyViewReady(() => host, '.vh-pick')
    const picks = () => [...(host?.querySelectorAll<HTMLButtonElement>('.vh-pick') ?? [])]
    expect(picks()).toHaveLength(3)

    const liveBefore = structuredClone(studio().activeDocument)
    const dirtyBefore = studio().dirty
    const undoBefore = studio().canUndo
    const redoBefore = studio().canRedo
    const saveCallsBefore = repository.save.mock.calls.length
    const versionsBefore = JSON.stringify(studio().versions(liveBefore!.id))
    const showOldest = async () => {
      act(() => picks()[2]!.click())
      await lazyViewReady(() => host, '[aria-label="Past version"] .pc-editor')
    }
    await showOldest()

    const lens = host!.querySelector('[aria-label="Past version"]')!
    expect(lens.querySelector('.pc-editor')?.textContent).toContain('root')
    expect(host?.querySelector<HTMLElement>('.pc-mount')?.hidden).toBe(true)
    expect(host?.querySelector('[contenteditable="true"]')?.closest('[hidden]')).not.toBeNull()
    expect(studio().activeDocument).toEqual(liveBefore)
    expect(studio().dirty).toBe(dirtyBefore)
    expect(studio().canUndo).toBe(undoBefore)
    expect(studio().canRedo).toBe(redoBefore)
    expect(repository.save).toHaveBeenCalledTimes(saveCallsBefore)
    expect(JSON.stringify(studio().versions(liveBefore!.id))).toBe(versionsBefore)

    // Any ordinary read lens closes it through the same transition seam.
    act(() => bridge?.toggleReelsLens())
    expect(host?.querySelector('[aria-label="Past version"]')).toBeNull()
    expect(host?.querySelector<HTMLElement>('.pc-mount')?.hidden).toBe(true)
    act(() => bridge?.toggleReelsLens())
    expect(host?.querySelector<HTMLElement>('.pc-mount')?.hidden).toBe(false)

    // Open it again, then a row of the Comments tab must reveal the live manuscript and pick
    // the comment's words on it (ADR 0237 C-4; the comments record's row 35).
    await showOldest()
    const commentsTab = [...(host?.querySelectorAll<HTMLButtonElement>('[aria-label="Properties"] [role="tab"]') ?? [])]
      .find((button) => button.textContent === 'Comments')
    act(() => commentsTab?.click())
    await lazyViewReady(() => host, '.ed-comments-rows')
    const commentRow = [...(host?.querySelectorAll<HTMLElement>('.ed-comments-rows .ed-comment') ?? [])]
      .find((card) => card.textContent?.includes('Review this exact line'))
    act(() => commentRow?.focus())
    expect(host?.querySelector('[aria-label="Past version"]')).toBeNull()
    expect(host?.querySelector<HTMLElement>('.pc-mount')?.hidden).toBe(false)
    expect(commentRow?.classList.contains('is-picked')).toBe(true)
    expect(host?.querySelector('.pc-mount .pc-comment.is-picked')).not.toBeNull()

    // Return to manuscript uses that same transition seam.
    act(() => bridge?.versionHistory())
    await showOldest()
    act(() => host?.querySelector<HTMLButtonElement>('.ed-version-compare-return')?.click())
    expect(host?.querySelector('[aria-label="Past version"]')).toBeNull()
    expect(host?.querySelector<HTMLElement>('.pc-mount')?.hidden).toBe(false)
    expect(studio().activeDocument).toEqual(liveBefore)
    expect(studio().dirty).toBe(dirtyBefore)
    expect(repository.save).toHaveBeenCalledTimes(saveCallsBefore)

    /**
     * A NEW VERSION LEAVES THE VERSION ON SCREEN ALONE (F4, C-033): an unrelated control must
     * not lose its state because a neighbour was used. Naming a draft adds a version; the one
     * being shown stays shown and picked, and the naming says so.
     */
    await showOldest()
    act(() => studio().lockDraft('A new History node'))
    expect(host?.querySelector('[aria-label="Past version"]')).not.toBeNull()
    expect(host?.querySelector('.vh-pick[aria-pressed="true"]')?.textContent).not.toContain('A new History node')
    expect(document.querySelector('.toast__text')?.textContent).toBe('Named \u2068A new History node\u2069.')
  })

  it('opens Version history with the caret in "Name this draft" for File ▸ Name this draft…', async () => {
    const repository = new CountingDocuments()
    mount(repository)
    const format = listFormats()[0]
    if (!format) throw new Error('A format is required')
    await act(async () => { await studio().createDocument(format.id, DEFAULT_PROJECT_ID) })
    act(() => bridge?.lockDraft())
    // The panel is fetched on demand: it takes the caret itself once it is there.
    await lazyViewReady(() => host, '.ed-versions-lock-input')
    const deadline = Date.now() + WAIT_MS
    while (document.activeElement !== host?.querySelector('.ed-versions-lock-input') && Date.now() < deadline) {
      await act(async () => { await new Promise((resolve) => setTimeout(resolve, 5)) })
    }
    expect(document.activeElement).toBe(host?.querySelector('.ed-versions-lock-input'))
    // Version history is not a tab of the dock (ADR 0237 C-4; its record's Differences
    // row 6): it shows under the strip with no tab lit.
    expect(host?.querySelector('[role="tab"][aria-selected="true"]')).toBeNull()
    expect(host?.querySelector('[aria-label="Version history"] .ed-versions-lock-input')).not.toBeNull()
  })

  it('leaves the Outline and picks the comment when a row of the Comments tab is opened, its words deleted', async () => {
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

    act(() => bridge?.toggleOutlineLens())
    // The Outline is a read lens, fetched on demand now (ADR 0188) — wait for it to really mount.
    await lazyViewReady(() => host, '.ed-outline')
    expect(host?.querySelector<HTMLElement>('.pc-mount')?.hidden).toBe(true)
    // The Comments tab of the Properties dock (ADR 0237 C-4): the comment's row keeps the
    // words it was left on, quoted, and no label (its record's Differences row 6).
    const tab = [...(host?.querySelectorAll<HTMLButtonElement>('[aria-label="Properties"] [role="tab"]') ?? [])]
      .find((button) => button.textContent === 'Comments')
    act(() => tab?.click())
    await lazyViewReady(() => host, '.ed-comments-rows')
    const row = host?.querySelector<HTMLElement>('.ed-comments-rows .ed-comment') ?? null
    expect(row?.textContent).toContain('Detached note')
    expect(row?.querySelector('q')?.textContent).toBe('alpha')
    expect(row?.textContent).not.toMatch(/Detached (comment|—)/)
    act(() => row?.focus())

    expect(host?.querySelector<HTMLElement>('.pc-mount')?.hidden).toBe(false)
    expect(row?.classList.contains('is-picked')).toBe(true)
    expect(bridge?.canAddComment).toBe(false)
  })
})
