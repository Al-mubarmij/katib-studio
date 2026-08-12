import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { listFormats } from '@katib/packs'
import { type DocumentRepository, type DocumentSummary, type Project, type ProjectRepository, type StudioDocument } from '@katib/core'
import { EditorPage, type EditorCommandBridge } from './EditorPage'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'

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
})
afterEach(() => { act(() => root?.unmount()); root = null; host?.remove(); host = null; latest = null; bridge = null; vi.unstubAllGlobals(); globalThis.IS_REACT_ACT_ENVIRONMENT = false })

function mount(repository: CountingDocuments) {
  function Probe() { latest = useStudio(); return null }
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
  act(() => {
    root?.render(<StudioProvider repository={repository} projectRepository={noProjects}><Probe /><EditorPage onCommandBridge={(next) => { bridge = next }} /></StudioProvider>)
  })
}

describe('History comparison acceptance', () => {
  it('compares non-adjacent branch snapshots without touching the live manuscript or its stores', async () => {
    const repository = new CountingDocuments()
    mount(repository)
    const format = listFormats()[0]
    if (!format) throw new Error('A format is required')
    await act(async () => { await studio().createDocument(format.id) })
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

    // Open it again, then Return must reveal the manuscript rather than the Reels lens.
    act(() => bridge?.compareVersions?.())
    act(() => host?.querySelector<HTMLButtonElement>('.ed-version-compare-return')?.click())
    expect(host?.querySelector('[aria-label="Version comparison"]')).toBeNull()
    expect(host?.querySelector<HTMLElement>('.pc-mount')?.hidden).toBe(false)
    expect(studio().activeDocument).toEqual(liveBefore)
    expect(studio().dirty).toBe(dirtyBefore)
    expect(repository.save).toHaveBeenCalledTimes(saveCallsBefore)

    // This version write is intentional test setup: identity changes invalidate A/B.
    act(() => studio().lockDraft('A new History node'))
    expect(host?.textContent).toContain('A: not chosen')
    expect(host?.querySelector<HTMLButtonElement>('.ed-versions-compare-btn')?.disabled).toBe(true)
  })
})
