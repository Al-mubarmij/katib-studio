import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { listFormats } from '@katib/packs'
import {
  createDocument,
  createProject,
  withProjectType,
  type DocumentRepository,
  type DocumentSummary,
  type Project,
  type ProjectRepository,
  type StudioDocument,
} from '@katib/core'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { lazyViewReady } from '@/testLazyReady'
import { AppShell } from './AppShell'

/**
 * "MOVE TO" HAS A HOME AGAIN (ADR 0049 §2) — driven through the real menu bar.
 *
 * The act (`moveDocumentToProject`) has been in the provider since ADR 0016 and its own
 * rules are already covered by provider tests: the Undo, the destination-write failure,
 * and the Project-shared dependency block. What this file covers is the thing that went
 * missing and came back — the SURFACE. The old document-first library carried a
 * "Move to ▸" pull-down on every document row; the front door lists projects, not
 * documents, so that row went with it, and for one step the studio asked writers to
 * empty the fallback project with no way to do it.
 *
 * So these run the whole path a writer runs: open the File menu, open Move to, click a
 * project. Nothing is called directly — a test that called the provider would have
 * passed the whole time the surface was missing.
 */

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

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
      projectId: doc.projectId,
    })))
  }
  get(id: string): Promise<StudioDocument | undefined> { return Promise.resolve(this.docs.get(id)) }
  save(doc: StudioDocument): Promise<void> { this.docs.set(doc.id, doc); return Promise.resolve() }
  delete(id: string): Promise<void> { this.docs.delete(id); return Promise.resolve() }
}

class MemoryProjects implements ProjectRepository {
  readonly items = new Map<string, Project>()
  list(): Promise<Project[]> { return Promise.resolve([...this.items.values()]) }
  save(project: Project): Promise<void> { this.items.set(project.id, project); return Promise.resolve() }
  delete(id: string): Promise<void> { this.items.delete(id); return Promise.resolve() }
}

let root: Root | null = null
let host: HTMLElement | null = null
let latest: StudioValue | null = null
let documents = new MemoryDocuments()
let projects = new MemoryProjects()

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  documents = new MemoryDocuments()
  projects = new MemoryProjects()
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
    <StudioProvider repository={documents} projectRepository={projects}>
      <Probe />
      <AppShell />
    </StudioProvider>,
  ))
}

/**
 * The menu drops render through a PORTAL onto `document.body` (that is what stopped the
 * bar clipping its own menus), so every row lookup searches the document rather than
 * the mount host — the same thing `MenuBar.reachability.test.tsx` does.
 */
function menuRow(label: string): HTMLButtonElement | undefined {
  return [...document.querySelectorAll<HTMLButtonElement>('.ed-menuitem')].find(
    (button) => button.querySelector('.ed-menu-label')?.textContent === label,
  )
}

function topMenu(label: string): HTMLButtonElement {
  const button = [...document.querySelectorAll<HTMLButtonElement>('.ed-menu-top')].find(
    (candidate) => candidate.textContent === label,
  )
  if (!button) throw new Error(`no "${label}" menu`)
  return button
}

/** Open File ▸ Move to and hand back its rows, in order. */
function openMoveTo(): HTMLButtonElement[] {
  act(() => topMenu('File').click())
  const trigger = menuRow('Move to')
  if (!trigger) throw new Error('File ▸ Move to is not in the menu')
  act(() => trigger.click())
  // The flyout's rows are the only `.ed-menuitem`s inside the beside-placed drop.
  const flyout = document.querySelector('.ed-menu-flyout')
  return [...(flyout?.querySelectorAll<HTMLButtonElement>('.ed-menuitem') ?? [])]
}

async function settle(): Promise<void> {
  await act(async () => { await Promise.resolve() })
}

describe('File ▸ Move to — the document changes job', () => {
  it('moves the open document, and both the project you left and the one you joined agree', async () => {
    mount()
    await settle()
    let destinationId = ''
    await act(async () => { destinationId = (await studio().createProject("Rome's roads")) ?? '' })
    await act(async () => { await studio().createProjectOfType('project.long-video') })
    // The editor page is a lazy chunk (ADR 0130) — wait for it to really mount.
    await lazyViewReady(() => host)
    const docId = studio().activeDocument?.id ?? ''
    const from = studio().activeProject?.id ?? ''
    expect(docId).not.toBe('')
    expect(from).not.toBe(destinationId)

    const rows = openMoveTo()
    expect(rows.map((row) => row.querySelector('.ed-menu-label')?.textContent)).toEqual([
      "Rome's roads",
    ])
    act(() => rows[0]?.click())
    await settle()

    // The record moved…
    expect(documents.docs.get(docId)?.projectId).toBe(destinationId)
    // …the open document moved WITH it, so a later save cannot put it back…
    expect(studio().activeDocument?.projectId).toBe(destinationId)
    // …the chrome names the project you are now in…
    expect(host?.querySelector('.ed-project-name')?.textContent).toBe("Rome's roads")
    // …and the move says so, reversibly (ADR 0003 — no ceremony on a reversible act).
    expect(studio().notice?.text).toMatch(/Moved .* to Rome's roads/)

    // The front door agrees with the tree: the destination holds it, the source is empty.
    act(() => studio().closeDocument())
    await settle()
    const rowFor = (title: string) =>
      [...(host?.querySelectorAll('.project-row') ?? [])].find(
        (li) => li.querySelector('.project-name')?.textContent === title,
      )
    expect(rowFor("Rome's roads")?.querySelector('.project-count')?.textContent).toBe('1 document')
    expect(rowFor('YouTube video')?.querySelector('.project-count')?.textContent).toBe('No documents')
  })

  it('refuses the move while a Project-shared dependency is unresolved (ADR 0016), and says why', async () => {
    const source = {
      ...createProject({ id: 'source', now: '2026-08-13T00:00:00.000Z', title: 'Chernobyl' }),
      sharedMaterials: [{ id: 'shared', title: 'Shared', source: '', body: 'context' }],
    }
    projects.items.set(source.id, source)
    projects.items.set('destination', createProject({ id: 'destination', now: '2026-08-13T00:00:00.000Z', title: 'Somewhere else' }))
    const doc = createDocument(listFormats()[0]!, { id: 'shared-doc', now: '2026-08-13T00:00:00.000Z' })
    doc.projectId = source.id
    doc.links = [{ id: 'shared-link', materialId: 'shared', sectionId: doc.sections[0]!.id, createdAt: doc.createdAt }]
    documents.docs.set(doc.id, doc)

    mount()
    await settle()
    await act(async () => { await studio().openProject('source') })
    await settle()

    const rows = openMoveTo()
    const target = rows.find((row) => row.querySelector('.ed-menu-label')?.textContent === 'Somewhere else')
    expect(target).toBeDefined()
    act(() => target?.click())
    await settle()

    expect(documents.docs.get('shared-doc')?.projectId).toBe('source')
    expect(studio().notice?.text).toMatch(/Project-shared material/)
  })

  it('never offers the fallback project as a destination — it is somewhere work comes OUT of', async () => {
    // A studio mid-migration: writing still sitting in "Writing", and one real project.
    const legacy = createDocument(listFormats()[0]!, { id: 'legacy', now: '2026-08-13T00:00:00.000Z' })
    documents.docs.set(legacy.id, legacy) // no projectId at all — reads as the fallback
    projects.items.set('rome', createProject({ id: 'rome', now: '2026-08-13T00:00:00.000Z', title: "Rome's roads" }))

    mount()
    await settle()
    await act(async () => { await studio().openDocument('legacy') })
    await settle()
    // It really is in the fallback, and the front door really does show it (that is the
    // honest half — nothing is hidden while it still holds the writer's work).
    expect(studio().activeProject?.title).toBe('Writing')

    const labels = openMoveTo().map((row) => row.querySelector('.ed-menu-label')?.textContent)
    expect(labels).toEqual(["Rome's roads"])
    expect(labels).not.toContain('Writing')
  })

  /**
   * ONE PROJECT, ONE SCRIPT — ON THE WAY IN (ADR 0029/D1).
   *
   * `File ▸ Add document` has greyed the Script row on a project that already has one
   * since N3. Move to shipped without the same check, so the rule held against MAKING a
   * second Script and not at all against carrying one in — and the acceptance
   * walkthrough's own migration promptly put two Video scripts in one job.
   */
  function aProjectAlreadyHoldingAScript(id: string, title: string): void {
    projects.items.set(
      id,
      withProjectType(createProject({ id, now: '2026-08-13T00:00:00.000Z', title }), 'project.long-video'),
    )
    const script = createDocument(listFormats().find((f) => f.id === 'format.long-video')!, {
      id: `${id}-script`,
      now: '2026-08-13T00:00:00.000Z',
      title: 'Script',
    })
    script.projectId = id
    documents.docs.set(script.id, script)
  }

  it('greys a destination that already has its Script, in the Add-document sentence', async () => {
    aProjectAlreadyHoldingAScript('taken', 'Already filmed')
    // A second, unblocked destination, so the submenu opens at all — with only blocked
    // rows the whole submenu greys instead, which the next test covers.
    projects.items.set('blank', createProject({ id: 'blank', now: '2026-08-13T00:00:00.000Z', title: 'Untitled project' }))
    mount()
    await settle()
    await act(async () => { await studio().createProjectOfType('project.long-video') })
    expect(studio().activeDocument?.formatId).toBe('format.long-video')

    const rows = openMoveTo()
    const byLabel = new Map(
      rows.map((row) => [row.querySelector('.ed-menu-label')?.textContent, row] as const),
    )
    expect(byLabel.get('Already filmed')?.getAttribute('aria-disabled')).toBe('true')
    expect(byLabel.get('Already filmed')?.getAttribute('title')).toBe(
      'That project already has its Video script.',
    )
    // A blank project's type caps nothing, so it takes any format.
    expect(byLabel.get('Untitled project')?.getAttribute('aria-disabled')).toBeNull()
  })

  it('greys the whole submenu, with that same reason, when every destination is at its limit', async () => {
    aProjectAlreadyHoldingAScript('taken', 'Already filmed')
    mount()
    await settle()
    await act(async () => { await studio().createProjectOfType('project.long-video') })

    act(() => topMenu('File').click())
    const trigger = menuRow('Move to')
    expect(trigger?.getAttribute('aria-disabled')).toBe('true')
    expect(trigger?.getAttribute('title')).toBe('That project already has its Video script.')
  })

  it('still offers a YouTube video project that has no Script of its own yet', async () => {
    projects.items.set(
      'empty-typed',
      withProjectType(
        createProject({ id: 'empty-typed', now: '2026-08-13T00:00:00.000Z', title: 'Next video' }),
        'project.long-video',
      ),
    )
    mount()
    await settle()
    await act(async () => { await studio().createProjectOfType('project.long-video') })

    const rows = openMoveTo()
    const target = rows.find((row) => row.querySelector('.ed-menu-label')?.textContent === 'Next video')
    expect(target).toBeDefined()
    expect(target?.getAttribute('aria-disabled')).toBeNull()
  })

  it('greys itself with a reason rather than dropping an empty menu (ADR 0047)', async () => {
    mount()
    await settle()
    await act(async () => { await studio().createProjectOfType('project.long-video') })
    // The editor page is a lazy chunk (ADR 0130) — the menu context reads the editor's
    // command bridge, which only exists once the page has really mounted.
    await lazyViewReady(() => host)

    // One project, so there is nowhere to move to. The row is STILL THERE — a writer who
    // goes looking for Move to is told what is missing, which a vanished row cannot do —
    // and because its single child is unavailable, the whole submenu greys out and takes
    // that child's own sentence as its reason (the F4/C-041 rule in `buildMenus`).
    act(() => topMenu('File').click())
    const trigger = menuRow('Move to')
    expect(trigger).toBeDefined()
    expect(trigger?.getAttribute('aria-disabled')).toBe('true')
    expect(trigger?.getAttribute('title')).toBe('Make another project first — File > New project.')
    // Greyed means it cannot be opened, not that it cannot be read or focused.
    act(() => trigger?.click())
    expect(document.querySelector('.ed-menu-flyout')).toBeNull()
  })
})
