import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { WAIT_MS } from '@/testWaits'
import { listFormats } from '@katib/packs'
import { createProject, type DocumentRepository, type DocumentSummary, type ProjectRepository, type StudioDocument } from '@katib/core'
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
/** A project of the writer's own: the Notebook has a page of its own (ADR 0262). */
const OWN = createProject({ id: 'own', now: '2026-01-01T00:00:00.000Z' })
const kept = new Map([[OWN.id, OWN]])
afterEach(() => void kept.set(OWN.id, OWN))
const oneProject: ProjectRepository = { list: () => Promise.resolve([...kept.values()]), save: (project) => Promise.resolve(void kept.set(project.id, project)), delete: () => Promise.resolve() }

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
    root?.render(<StudioProvider storage={createBrowserStorage({ documents: repository, projects: oneProject })}><Probe /><EditorPage onCommandBridge={(next) => { bridge = next }} /></StudioProvider>)
  })
}

/**
 * VERSION HISTORY'S PAGE AS IT WAS, ACCEPTED (S-7, S-14). It replaced the History comparison,
 * and what that comparison's acceptance proved holds for it: showing a past version touches
 * neither the live manuscript nor its stores, every other read lens closes it through the one
 * transition seam, Back at the top left is the way back and brings the dock back, and naming a
 * draft leaves the version on screen alone. While it is open the list stands in the dock's
 * place, and the newest version is on the page as it opens.
 */
describe('Version history acceptance', () => {
  it('shows an older version\'s page without touching the live manuscript or its stores', async () => {
    const repository = new CountingDocuments()
    mount(repository)
    const format = listFormats()[0]
    if (!format) throw new Error('A format is required')
    await act(async () => { await studio().refreshLibrary(); await studio().createDocument(format.id, OWN.id); await studio().refreshLibrary() })
    const sectionId = studio().activeDocument?.sections[0]?.id
    if (!sectionId) throw new Error('A section is required')

    // Three saves, the oldest restored and saved again: the oldest is not the one before the
    // newest, and picking it still shows its own page.
    act(() => studio().editSection(sectionId, { body: 'root' }))
    await act(async () => { await studio().save() })
    const rootVersion = studio().versions(studio().activeDocument!.id)[0]!
    act(() => studio().editSection(sectionId, { body: 'main branch' }))
    await act(async () => { await studio().save() })
    act(() => { studio().restoreVersion(rootVersion.id) })
    act(() => studio().editSection(sectionId, { body: 'other branch' }))
    await act(async () => { await studio().save() })
    act(() => studio().addRangeComment(sectionId, 0, 5, 'Review this exact line'))

    act(() => bridge?.versionHistory())
    await lazyViewReady(() => host, '.vh-pick')
    const picks = () => [...(host?.querySelectorAll<HTMLButtonElement>('.vh-pick') ?? [])]
    expect(picks()).toHaveLength(3)
    // The list in the dock's place, with no tab strip, and the newest version on the page.
    expect(host?.querySelector('aside[aria-label="Version history"]')).not.toBeNull()
    expect(host?.querySelector('aside[aria-label="Properties"]')).toBeNull()
    expect(host?.querySelector('[role="tab"]')).toBeNull()
    await lazyViewReady(() => host, '.vh-lens .pc-editor')
    expect(host?.querySelector('.vh-lens .pc-editor')?.textContent).toContain('other branch')
    expect(picks()[0]!.getAttribute('aria-pressed')).toBe('true')

    const liveBefore = structuredClone(studio().activeDocument)
    const dirtyBefore = studio().dirty
    const undoBefore = studio().canUndo
    const redoBefore = studio().canRedo
    const saveCallsBefore = repository.save.mock.calls.length
    const versionsBefore = JSON.stringify(studio().versions(liveBefore!.id))
    const showOldest = async () => {
      act(() => picks()[2]!.click())
      await lazyViewReady(() => host, '.vh-lens .pc-editor')
    }
    await showOldest()

    const lens = host!.querySelector('.vh-lens')!
    expect(lens.querySelector('.pc-editor')?.textContent).toContain('root')
    expect(host?.querySelector<HTMLElement>('.pc-mount')?.hidden).toBe(true)
    expect(host?.querySelector('[contenteditable="true"]')?.closest('[hidden]')).not.toBeNull()
    expect(studio().activeDocument).toEqual(liveBefore)
    expect(studio().dirty).toBe(dirtyBefore)
    expect(studio().canUndo).toBe(undoBefore)
    expect(studio().canRedo).toBe(redoBefore)
    expect(repository.save).toHaveBeenCalledTimes(saveCallsBefore)
    expect(JSON.stringify(studio().versions(liveBefore!.id))).toBe(versionsBefore)

    // Any ordinary read lens closes it through the same transition seam, the list with it.
    act(() => bridge?.toggleReelsLens())
    expect(host?.querySelector('.vh-lens')).toBeNull()
    expect(host?.querySelector('aside[aria-label="Properties"]')).not.toBeNull()
    expect(host?.querySelector<HTMLElement>('.pc-mount')?.hidden).toBe(true)
    act(() => bridge?.toggleReelsLens())
    expect(host?.querySelector<HTMLElement>('.pc-mount')?.hidden).toBe(false)

    // Back, at the top left, uses that same seam: the page is the live one, the dock is back.
    act(() => bridge?.versionHistory())
    await lazyViewReady(() => host, '.vh-pick')
    await showOldest()
    act(() => host?.querySelector<HTMLButtonElement>('.vh-back')?.click())
    expect(host?.querySelector('.vh-lens')).toBeNull()
    expect(host?.querySelector('aside[aria-label="Version history"]')).toBeNull()
    expect(host?.querySelector('aside[aria-label="Properties"]')).not.toBeNull()
    expect(host?.querySelector<HTMLElement>('.pc-mount')?.hidden).toBe(false)
    expect(studio().activeDocument).toEqual(liveBefore)
    expect(studio().dirty).toBe(dirtyBefore)
    expect(repository.save).toHaveBeenCalledTimes(saveCallsBefore)

    /**
     * A NEW VERSION LEAVES THE VERSION ON SCREEN ALONE (F4, C-033): an unrelated control must
     * not lose its state because a neighbour was used. Naming a draft adds a version; the one
     * being shown stays shown and picked, and the naming says so.
     */
    act(() => bridge?.versionHistory())
    await lazyViewReady(() => host, '.vh-pick')
    await showOldest()
    act(() => studio().lockDraft('A new History node'))
    expect(host?.querySelector('.vh-lens')).not.toBeNull()
    expect(host?.querySelector('.vh-pick[aria-pressed="true"]')?.textContent).not.toContain('A new History node')
    expect(document.querySelector('.toast__text')?.textContent).toBe('Named \u2068A new History node\u2069.')
  })

  it('opens Name current version as a window with the caret in its field, without opening the list', async () => {
    const repository = new CountingDocuments()
    mount(repository)
    const format = listFormats()[0]
    if (!format) throw new Error('A format is required')
    await act(async () => { await studio().refreshLibrary(); await studio().createDocument(format.id, OWN.id); await studio().refreshLibrary() })
    act(() => bridge?.lockDraft())
    // The window is fetched on demand; its field takes the caret once it is there.
    const field = () => document.querySelector<HTMLInputElement>('input[aria-label="Name current version"]')
    await lazyViewReady(() => document.body, 'input[aria-label="Name current version"]')
    expect(document.querySelectorAll('input[aria-label="Name current version"]')).toHaveLength(1)
    const deadline = Date.now() + WAIT_MS
    while (document.activeElement !== field() && Date.now() < deadline) {
      await act(async () => { await new Promise((resolve) => setTimeout(resolve, 5)) })
    }
    expect(document.activeElement).toBe(field())
    // Row 4: the document is named without the list being opened.
    expect(host?.querySelector('.vh-pick')).toBeNull()
    expect(host?.querySelector('aside[aria-label="Properties"]')).not.toBeNull()
  })

  it('leaves the Outline and picks the comment when a row of the Comments tab is opened, its words deleted', async () => {
    const repository = new CountingDocuments()
    mount(repository)
    const format = listFormats()[0]
    if (!format) throw new Error('A format is required')
    await act(async () => { await studio().refreshLibrary(); await studio().createDocument(format.id, OWN.id); await studio().refreshLibrary() })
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
