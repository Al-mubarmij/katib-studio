import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  type DocumentRepository,
  type DocumentSummary,
  type Project,
  type ProjectRepository,
  type StudioDocument,
} from '@katib/core'
import { NO_LIVE_DOCUMENT_WHY } from '@/shared/commandFacts'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'
import { lazyViewReady } from '@/testLazyReady'
import { EditorPage, type EditorCommandBridge } from './EditorPage'

/**
 * SIDE BY SIDE IS A LENS (ADR 0232) — proved where a lens is actually a lens: the real
 * editor page, a real campaign, and then only the DOM and the published command bridge.
 *
 * Two claims the component's own tests cannot make, because both are about the FAMILY
 * rather than about the reading:
 *
 *  1. It mounts through the one transition seam, so turning it on puts whichever other
 *     lens was up away — the exclusive family's whole rule (ADR 0013 container 2).
 *  2. Its availability is the PROJECT's, not the Format's: a campaign names the document
 *     it hands off (ADR 0231) and a video job does not, and the greyed chip says so in
 *     the sentence that already has one home.
 *
 * Mounted directly rather than through `AppShell`: this file sits in `pages` and may not
 * import from `app` (the FSD boundary, ADR 0002).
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
let bridge: EditorCommandBridge | null = null

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  vi.stubGlobal('IntersectionObserver', class {
    observe() {}
    unobserve() {}
    disconnect() {}
  })
  vi.stubGlobal('ResizeObserver', class {
    observe() {}
    unobserve() {}
    disconnect() {}
  })
  Object.defineProperty(window.document, 'fonts', {
    configurable: true,
    value: { ready: Promise.resolve() },
  })
})

afterEach(() => {
  act(() => root?.unmount())
  root = null
  host?.remove()
  host = null
  latest = null
  bridge = null
  vi.unstubAllGlobals()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

function studio(): StudioValue {
  if (!latest) throw new Error('Studio did not mount')
  return latest
}

function editor(): EditorCommandBridge {
  if (!bridge) throw new Error('EditorPage did not publish its command bridge')
  return bridge
}

function all<T extends Element>(selector: string): T[] {
  return [...(host?.querySelectorAll<T>(selector) ?? [])]
}

/** A status-bar toggle by its accessible name — the cluster is icon-only (C-055). */
function railButton(label: string): HTMLButtonElement {
  const found = all<HTMLButtonElement>('.ed-statusbar-toggle--icon').find(
    (el) => el.getAttribute('aria-label') === label,
  )
  if (!found) throw new Error(`No "${label}" button in the status bar`)
  return found
}

async function openJob(typeId: string) {
  function Probe() { latest = useStudio(); return null }
  host = window.document.createElement('div')
  window.document.body.append(host)
  root = createRoot(host)
  act(() => root?.render(
    <StudioProvider storage={createBrowserStorage({ documents: new MemoryDocuments(), projects: new MemoryProjects() })}>
      <Probe />
      <EditorPage onCommandBridge={(value) => { bridge = value }} />
    </StudioProvider>,
  ))
  await act(async () => { await studio().createProjectOfType(typeId) })
}

/** A campaign, and a second Message written from the same brief. */
async function openCampaignWithTwo() {
  await openJob('project.campaign')
  await act(async () => {
    await studio().createDocument('format.message', studio().activeProject!.id)
  })
  // Back to the first one, so the lens reads the open document from memory and its
  // sibling from the store — the split the lens is built around.
  const first = studio().documents.find((doc) => doc.id !== studio().activeDocument?.id)!
  await act(async () => { await studio().openDocument(first.id) })
}

describe('Side by side joins the exclusive lens family (ADR 0232)', () => {
  it('one press puts it up, and it puts whichever lens was up away', async () => {
    await openCampaignWithTwo()
    expect(editor().sideBySideLens).toBe(false)

    act(() => railButton('Outline').click())
    expect(editor().outlineLens).toBe(true)

    act(() => railButton('Side by side').click())
    await lazyViewReady(() => host, '.ed-sbs')
    expect(editor().sideBySideLens).toBe(true)
    // The whole point of one transition seam: nothing is left behind to reappear.
    expect(editor().outlineLens).toBe(false)
    expect(railButton('Side by side').getAttribute('aria-pressed')).toBe('true')

    // And the mirror image — another lens takes the page back off it. Waited for, not
    // asserted straight after the press: both lenses are fetched on demand (ADR 0188),
    // and while the next one is still arriving the Suspense boundary keeps the last
    // committed tree in the DOM. What the family promises is where it LANDS.
    act(() => railButton('Outline').click())
    await lazyViewReady(() => host, '.ed-outline')
    expect(editor().outlineLens).toBe(true)
    expect(editor().sideBySideLens).toBe(false)
    expect(host!.querySelector('.ed-sbs')).toBeNull()
  })

  it('runs from the registry seam too, and a second press goes back to the writing', async () => {
    await openCampaignWithTwo()
    act(() => editor().toggleSideBySideLens())
    await lazyViewReady(() => host, '.ed-sbs')
    expect(editor().sideBySideLens).toBe(true)
    act(() => editor().toggleSideBySideLens())
    expect(editor().sideBySideLens).toBe(false)
    expect(host!.querySelector('.ed-sbs')).toBeNull()
  })

  it('draws both alternatives, the open one live and its sibling read from the store', async () => {
    await openCampaignWithTwo()
    act(() => railButton('Side by side').click())
    await lazyViewReady(() => host, '.ed-sbs')
    await act(async () => {
      await Promise.resolve()
      await Promise.resolve()
      await Promise.resolve()
    })
    expect(all('.ed-sbs-head')).toHaveLength(2)
  })
})

describe('its availability is the project type’s (ADR 0231, ADR 0232)', () => {
  it('is live in a campaign, which names the document it hands off', async () => {
    await openCampaignWithTwo()
    expect(editor().liveDocumentDeclared).toBe(true)
    expect(railButton('Side by side').hasAttribute('aria-disabled')).toBe(false)
  })

  it('greys on a page that is no Message, which it would show in its place', async () => {
    await openCampaignWithTwo()
    await act(async () => {
      await studio().createDocument('format.microcopy', studio().activeProject!.id)
    })
    expect(railButton('Side by side').getAttribute('aria-disabled')).toBe('true')
  })

  it('greys in a video job, which hands off every document it holds', async () => {
    await openJob('project.long-video')
    expect(editor().liveDocumentDeclared).toBe(false)
    const chip = railButton('Side by side')
    expect(chip.getAttribute('aria-disabled')).toBe('true')
    // Greyed, never hidden — and in the one sentence that already has a home.
    expect(editor().sideBySideLens).toBe(false)
    expect(NO_LIVE_DOCUMENT_WHY).toBe('This kind of project hands off every document in it.')
  })
})
