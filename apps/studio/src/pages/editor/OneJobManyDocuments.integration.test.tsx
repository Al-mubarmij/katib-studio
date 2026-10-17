import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  packagingOf,
  primaryOptionText,
  type DocumentRepository,
  type DocumentSummary,
  type Project,
  type ProjectRepository,
  type StudioDocument,
} from '@katib/core'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'
import { expectAxeClean } from '@/testA11y'
import { lazyViewReady } from '@/testLazyReady'
import { EditorPage } from './EditorPage'

/**
 * N8 — ONE JOB, MANY DOCUMENTS (ADR 0037), driven the way a writer drives it: mount the
 * real editor page, make a YouTube video project, and then only touch the DOM.
 *
 * Two of the four parts live here because they are only true on screen — where the
 * Packaging and Deliverables rows SIT in the tree (§2), and what pressing the Shorts
 * lens's own button actually makes (§4). The brief's migration has its own file beside
 * the Brief view, and the archive's shape is proved in core.
 *
 * The page is mounted directly rather than through `AppShell` — this file sits in the
 * `pages` layer and may not import from `app` (the FSD boundary, ADR 0002).
 */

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
        ...(doc.ancestry === undefined ? {} : { ancestry: doc.ancestry }),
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

class MemoryProjects implements ProjectRepository {
  readonly items = new Map<string, Project>()
  list(): Promise<Project[]> {
    return Promise.resolve([...this.items.values()])
  }
  save(project: Project): Promise<void> {
    this.items.set(project.id, project)
    return Promise.resolve()
  }
  delete(id: string): Promise<void> {
    this.items.delete(id)
    return Promise.resolve()
  }
}

let root: Root | null = null
let host: HTMLElement | null = null
let latest: StudioValue | null = null

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  )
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

function rows(): HTMLElement[] {
  return [...(host?.querySelectorAll<HTMLElement>('[role="treeitem"]') ?? [])]
}

function treeRow(label: string): HTMLElement {
  const row = rows().find((el) => el.querySelector('.pt-label')?.textContent === label)
  if (!row) throw new Error(`tree row "${label}" not found`)
  return row
}

function labelsAtLevel(level: string): string[] {
  return rows()
    .filter((el) => el.getAttribute('aria-level') === level)
    .map((el) => el.querySelector('.pt-label')?.textContent ?? '')
}

function button(text: string): HTMLButtonElement {
  const found = [...(host?.querySelectorAll<HTMLButtonElement>('button') ?? [])].find(
    (el) => el.textContent?.trim() === text,
  )
  if (!found) throw new Error(`button "${text}" not found`)
  return found
}

/**
 * The Shorts lens, opened the way the writer opens it: the status bar's own icon
 * toggle (F5 relocated the six lens chips out of the masthead, C-055 — the button
 * is icon-only now, named by `aria-label` rather than by its visible text).
 */
async function openShortsLens(): Promise<void> {
  const chip = [...(host?.querySelectorAll<HTMLButtonElement>('button') ?? [])].find(
    (el) => el.getAttribute('aria-label') === 'Shorts',
  )
  if (!chip) throw new Error('the Shorts toggle is not in the status bar')
  act(() => chip.click())
  // Reels is a read lens, fetched on demand now (ADR 0188) — wait for it to really mount.
  await lazyViewReady(() => host, '.ed-reels')
}

async function openProject() {
  function Probe() {
    latest = useStudio()
    return null
  }
  const documents = new MemoryDocuments()
  const projects = new MemoryProjects()
  host = window.document.createElement('div')
  window.document.body.append(host)
  root = createRoot(host)
  act(() => {
    root?.render(
      <StudioProvider storage={createBrowserStorage({ documents: documents, projects: projects })}>
        <Probe />
        <EditorPage />
      </StudioProvider>,
    )
  })
  await act(async () => {
    await Promise.resolve()
  })
  await act(async () => {
    await studio().createProjectOfType('project.long-video')
  })
  return { documents, projects }
}

/**
 * Runtime axe over the WHOLE editor page (ADR 0123) — the cheapest way to cover a big
 * surface: extend a test file that already mounts it end-to-end (`EditorPage`, real
 * `StudioProvider`, memory repositories) rather than build a second harness. Scanned at
 * the settled point every other test in this file starts from: a real project just
 * opened, the tree rendered, nothing mid-transition.
 */
describe('the editor page (ADR 0123 — runtime axe)', () => {
  it('is axe-clean once a project is open', async () => {
    await openProject()
    await expectAxeClean(host!)
  })
})

/* ---- §2  Packaging and Deliverables sit under the document they act on -------- */

describe('the per-document nodes (ADR 0037 §2)', () => {
  it('are not at the project’s root any more', async () => {
    await openProject()
    // Level 1 — the TOP level — is the project's own children: Brief · Documents ·
    // Materials. It used to be level 2, under a row naming the project; that row is gone
    // and the tree roots at these three (Transcripts was cut in de-personalization #6).
    expect(labelsAtLevel('1')).toEqual([
      'Brief',
      'Documents',
      'Materials',
      'Names and terms',
      'Keywords',
    ])
  })

  it('sit among the open document’s own records, under it', async () => {
    await openProject()
    expect(labelsAtLevel('3')).toEqual([
      'Sections',
      'Shorts to cut',
      'Packaging',
      'Deliverables',
      'Cuts',
      'Versions',
    ])
  })

  it('open the same views they always did, for the document they hang under', async () => {
    await openProject()
    act(() => treeRow('Packaging').click())
    // Packaging is fetched on demand now (ADR 0188) — wait for it to really mount.
    await lazyViewReady(() => host, '.pk-view')
    expect(host?.querySelector('.pk-view')).not.toBeNull()
    // Exactly one row is current, and it is the one under the document (ADR 0023).
    const current = rows().filter((el) => el.getAttribute('aria-current') === 'page')
    expect(current).toHaveLength(1)
    expect(current[0]?.querySelector('.pt-label')?.textContent).toBe('Packaging')
  })

  it('opens Deliverables’ children from its chevron', async () => {
    await openProject()
    // The group starts closed (the tablet navigation design, §4); its chevron opens it.
    expect(labelsAtLevel('4')).not.toContain('Shot list')
    act(() => treeRow('Deliverables').querySelector<HTMLElement>('.pt-twisty-hit')?.click())
    expect(labelsAtLevel('4')).toContain('Shot list')
    act(() => treeRow('Shot list').click())
    // Deliverables is fetched on demand now (ADR 0188) — wait for it to really mount.
    await lazyViewReady(() => host, '.dl-view')
    expect(host?.querySelector('.dl-view')).not.toBeNull()
  })
})

/* ---- §4  Promoting a marked short into its own document ---------------------- */

describe('making a marked short its own document (ADR 0037 §4)', () => {
  /** Write a short, mark it, fill its plan, and open the Shorts lens on it. */
  async function markedShort() {
    const repos = await openProject()
    const doc = studio().activeDocument!
    const sectionId = doc.sections[0]!.id
    act(() => {
      studio().editSection(sectionId, { title: 'The turn', body: 'They turned it off.' })
      studio().toggleReel(sectionId)
      studio().editDeliverables((current) => ({
        ...current,
        shorts: {
          [sectionId]: {
            title: 'The test that failed',
            hook: 'They turned the safety system off.',
            coverLine: 'Reactor four, 1:23 a.m.',
            caption: 'What actually happened. #shorts',
          },
        },
      }))
    })
    await act(async () => {
      await studio().save()
    })
    await openShortsLens()
    return { ...repos, sourceId: doc.id, sectionId }
  }

  it('makes a Short document in the SAME project, carrying its words and its words about it', async () => {
    const { documents, sourceId, sectionId } = await markedShort()
    await act(async () => {
      await studio().promoteShort(sectionId)
    })
    // It does NOT leave the document you are in: a writer making three shorts in a row
    // would otherwise be thrown into each one, and unsaved script edits would go behind
    // a crash backup for no reason they asked for (the N8 walkthrough's own finding).
    expect(studio().activeDocument?.id).toBe(sourceId)
    const made = [...documents.docs.values()].find((doc) => doc.id !== sourceId)!
    expect(made.id).not.toBe(sourceId)
    expect(made.formatId).toBe('format.short-video')
    expect(made.projectId).toBe(studio().activeProject?.id)
    expect(made.title).toBe('The test that failed')
    // The hook opens it under the Short Format's OWN name for its opening beat; the
    // marked words follow, verbatim.
    expect(made.sections.map((section) => section.title)).toEqual(['Cold open', 'The turn'])
    expect(made.sections.map((section) => section.body)).toEqual([
      'They turned the safety system off.',
      'They turned it off.',
    ])
    // Its own packaging, in the fields of the same name (ADR 0024).
    const packaging = packagingOf(made)
    expect(primaryOptionText(packaging, 'title')).toBe('The test that failed')
    expect(primaryOptionText(packaging, 'thumbnailText')).toBe('Reactor four, 1:23 a.m.')
    expect(packaging.description).toBe('What actually happened. #shorts')
  })

  it('removes nothing — the script keeps its section, its mark and its plan', async () => {
    const { documents, sourceId, sectionId } = await markedShort()
    await act(async () => {
      await studio().promoteShort(sectionId)
    })
    const script = documents.docs.get(sourceId)!
    expect(script.sections.find((section) => section.id === sectionId)?.reel).toBe(true)
    expect(script.deliverables?.shorts?.[sectionId]?.caption).toBe('What actually happened. #shorts')
  })

  it('says "already a document" the second time, greyed rather than hidden', async () => {
    const { sectionId } = await markedShort()
    await act(async () => {
      await studio().promoteShort(sectionId)
    })
    // Still on the script, so the lens is still showing — and the button has changed
    // under the writer's own eyes rather than after a trip somewhere else.
    const again = button('Already a document')
    expect(again.disabled).toBe(true)
  })

  it('is refused for a section that is not marked as a Short', async () => {
    const { documents } = await openProject()
    const doc = studio().activeDocument!
    await act(async () => {
      await studio().promoteShort(doc.sections[0]!.id)
    })
    expect([...documents.docs.values()]).toHaveLength(1)
  })
})
