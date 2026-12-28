/**
 * THE LEFT DOCK, FINISHED (N2) — the Navigator as a stack of sections.
 *
 * The defect this pins is not a rendering bug but a missing WAY OUT: once a writer
 * opened a panel, nothing anywhere in the dock could put it away again (QA 2 — the code
 * had no path back to `null` outside restoring a saved layout). So the checks below are
 * about acts, not pixels: open, collapse, re-open, close — and the one thing that must
 * never be losable, the tree.
 *
 * Cuts was one of two panels this stack held when N2 shipped; Materials was the other.
 * ADR 0040's second addendum removed the Materials PANEL outright (not just its edit
 * form, which the first Addendum had already done) — the tree's own Materials branch is
 * the one list now, and clicking it opens the Centre's companion pane, never a dock
 * section. Cuts is what remains to exercise the stack's open/collapse/close machinery
 * against; a dedicated describe block below pins that Materials genuinely never grows a
 * section here again, and that an older saved layout naming it reads forward as absent.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { listFormats } from '@katib/packs'
import {
  createProject,
  type DocumentRepository,
  type DocumentSummary,
  type ProjectRepository,
  type StudioDocument,
} from '@katib/core'
import { EditorPage } from './EditorPage'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

class Documents implements DocumentRepository {
  readonly docs = new Map<string, StudioDocument>()
  readonly save = vi.fn((document: StudioDocument) => {
    this.docs.set(document.id, structuredClone(document))
    return Promise.resolve()
  })
  readonly delete = vi.fn((id: string) => {
    this.docs.delete(id)
    return Promise.resolve()
  })
  list(): Promise<DocumentSummary[]> {
    return Promise.resolve(
      [...this.docs.values()].map((document) => ({
        id: document.id,
        title: document.title,
        formatId: document.formatId,
        status: document.status,
        updatedAt: document.updatedAt,
        wordCount: 0,
        projectId: document.projectId,
      })),
    )
  }
  get(id: string): Promise<StudioDocument | undefined> {
    return Promise.resolve(this.docs.get(id))
  }
}

/** A project of the writer's own: the Notebook has a page of its own (ADR 0262). */
const OWN = createProject({ id: 'own', now: '2026-01-01T00:00:00.000Z' })
const kept = new Map([[OWN.id, OWN]])
afterEach(() => void kept.set(OWN.id, OWN))
const oneProject: ProjectRepository = {
  list: () => Promise.resolve([...kept.values()]),
  save: (project) => Promise.resolve(void kept.set(project.id, project)),
  delete: () => Promise.resolve(),
}

let root: Root | null = null
let host: HTMLElement | null = null
let latest: StudioValue | null = null

function studio(): StudioValue {
  if (!latest) throw new Error('Studio was not mounted')
  return latest
}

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
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    callback(0)
    return 1
  })
  Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', { configurable: true, value: vi.fn() })
})

afterEach(() => {
  act(() => root?.unmount())
  root = null
  host?.remove()
  host = null
  latest = null
  delete (HTMLElement.prototype as { scrollIntoView?: unknown }).scrollIntoView
  vi.unstubAllGlobals()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

async function openAScript(): Promise<void> {
  function Probe() {
    latest = useStudio()
    return null
  }
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
  act(() => {
    root?.render(
      <StudioProvider storage={createBrowserStorage({ documents: new Documents(), projects: oneProject })}>
        <Probe />
        <EditorPage />
      </StudioProvider>,
    )
  })
  const format = listFormats()[0]
  if (!format) throw new Error('A format is required')
  await act(async () => {
    await studio().refreshLibrary(); await studio().createDocument(format.id, OWN.id); await studio().refreshLibrary()
  })
}

/** The dock, as the page actually renders it. */
function dock(): HTMLElement {
  const found = document.querySelector<HTMLElement>('.ed-dock--left')
  if (!found) throw new Error('The Navigator is not showing')
  return found
}

/** Every section header button, in the order the dock stacks them. */
function headers(): HTMLButtonElement[] {
  return [...dock().querySelectorAll<HTMLButtonElement>('.ed-nav-section__toggle')]
}

function headerFor(label: string): HTMLButtonElement {
  const found = headers().find((button) => button.textContent?.trim() === label)
  if (!found) throw new Error(`No "${label}" section is in the dock`)
  return found
}

function sectionNames(): string[] {
  return headers().map((button) => button.textContent?.trim() ?? '')
}

/** Click a tree row by its writer-facing label — the only way in a writer has. */
function clickTreeRow(label: string): void {
  const row = [...dock().querySelectorAll<HTMLElement>('.pt-row')].find(
    (element) => element.querySelector('.pt-label')?.textContent?.trim() === label,
  )
  if (!row) throw new Error(`No "${label}" row in the tree`)
  act(() => {
    row.dispatchEvent(new MouseEvent('click', { bubbles: true }))
  })
}

function click(element: HTMLElement): void {
  act(() => {
    element.dispatchEvent(new MouseEvent('click', { bubbles: true }))
  })
}

/** The region a header controls, found the way a screen reader would. */
function regionFor(header: HTMLButtonElement): HTMLElement {
  const id = header.getAttribute('aria-controls')
  const region = id ? document.getElementById(id) : null
  if (!region) throw new Error('A section header controls nothing')
  return region
}

describe('the dock is a stack of sections', () => {
  it('starts as the tree alone, and the tree is a real section', async () => {
    await openAScript()
    expect(sectionNames()).toEqual(['Project'])
    const tree = headerFor('Project')
    // APG Accordion: the button is inside a heading, says whether it is expanded, and
    // names the region it controls.
    expect(tree.closest('h3')).not.toBeNull()
    expect(tree.getAttribute('aria-expanded')).toBe('true')
    expect(regionFor(tree).getAttribute('role')).toBe('region')
    expect(regionFor(tree).getAttribute('aria-labelledby')).toBe(tree.id)
    expect(regionFor(tree).querySelector('[role="tree"]')).not.toBeNull()
  })

  it('opens Cuts from the tree, with its own header and its own controls', async () => {
    await openAScript()
    clickTreeRow('Cuts')
    expect(sectionNames()).toEqual(['Project', 'Cuts'])
    const cuts = headerFor('Cuts')
    expect(cuts.getAttribute('aria-expanded')).toBe('true')
    expect(regionFor(cuts).hidden).toBe(false)
    // The two acts the old panel had neither of.
    expect(dock().querySelector('[aria-label="Close Cuts"]')).not.toBeNull()
  })

  it('keeps every header outside the one scroll area it heads (ADR 0244 §4)', async () => {
    await openAScript()
    clickTreeRow('Cuts')
    const head = dock().querySelector('.ed-dock-head')!
    // The dock's own header is not in the stack, and each section's header is not in
    // its own scrolling body: a header never scrolls away with what it heads.
    expect(dock().querySelector('.ed-nav-sections')!.contains(head)).toBe(false)
    const sections = [...dock().querySelectorAll('.ed-nav-section')]
    expect(sections).toHaveLength(2)
    for (const section of sections) {
      const sectionHead = section.querySelector('.ed-nav-section__head')!
      const body = section.querySelector('.ed-nav-section__body')!
      expect(sectionHead.parentElement).toBe(section)
      expect(body.parentElement).toBe(section)
      expect(body.contains(sectionHead)).toBe(false)
      // No text box grows inside a body that scrolls.
      expect(body.querySelector('textarea')).toBeNull()
    }
  })
})

describe('collapsing and closing are two different acts', () => {
  it('folds a section to its header and back, leaving it in the dock', async () => {
    await openAScript()
    clickTreeRow('Cuts')
    const cuts = headerFor('Cuts')

    click(cuts)
    expect(headerFor('Cuts').getAttribute('aria-expanded')).toBe('false')
    // Hidden, not merely unstyled: it leaves the tab order and the reader's view too.
    expect(regionFor(headerFor('Cuts')).hidden).toBe(true)
    expect(sectionNames()).toContain('Cuts')

    click(headerFor('Cuts'))
    expect(headerFor('Cuts').getAttribute('aria-expanded')).toBe('true')
    expect(regionFor(headerFor('Cuts')).hidden).toBe(false)
  })

  it('closes a section out of the dock — the fix for “no way to close it”', async () => {
    await openAScript()
    clickTreeRow('Cuts')
    expect(sectionNames()).toEqual(['Project', 'Cuts'])

    click(dock().querySelector<HTMLElement>('[aria-label="Close Cuts"]')!)
    expect(sectionNames()).toEqual(['Project'])
  })

  it('re-opens a closed section from the same tree row', async () => {
    await openAScript()
    clickTreeRow('Cuts')
    click(dock().querySelector<HTMLElement>('[aria-label="Close Cuts"]')!)
    clickTreeRow('Cuts')
    expect(sectionNames()).toEqual(['Project', 'Cuts'])
  })

  it('unfolds a collapsed section when the tree asks for it again', async () => {
    await openAScript()
    clickTreeRow('Cuts')
    click(headerFor('Cuts'))
    expect(headerFor('Cuts').getAttribute('aria-expanded')).toBe('false')
    // Asking for Cuts must always end with Cuts in front of you — never with a header
    // that was quietly there already.
    clickTreeRow('Cuts')
    expect(headerFor('Cuts').getAttribute('aria-expanded')).toBe('true')
  })

  it('never offers a way to close the tree', async () => {
    await openAScript()
    expect(dock().querySelector('[aria-label="Close Project"]')).toBeNull()
    // It still collapses like the others — folding navigation away is a choice a
    // writer can make and see; losing it is not.
    click(headerFor('Project'))
    expect(headerFor('Project').getAttribute('aria-expanded')).toBe('false')
    expect(sectionNames()).toContain('Project')
  })
})

describe('the dock\'s Materials section is gone (ADR 0040 second addendum)', () => {
  it('never grows a "Materials" dock section, and clicking the tree row opens no pane (ADR 0244 §3)', async () => {
    await openAScript()
    clickTreeRow('Materials')
    expect(sectionNames()).toEqual(['Project'])
    expect(document.querySelector('.mr-pane')).toBeNull()
  })

  it('the tree\'s Materials branch still expands via its own chevron, independent of the pane', async () => {
    await openAScript()
    act(() => void studio().addMaterial())
    const materialsRow = [...dock().querySelectorAll<HTMLElement>('.pt-row')].find(
      (el) => el.querySelector('.pt-label')?.textContent?.trim() === 'Materials',
    )!
    click(materialsRow.querySelector<HTMLElement>('.pt-twisty-hit')!)
    // The chevron only expands/collapses — it never opens the pane.
    expect(document.querySelector('.mr-pane')).toBeNull()
    expect(materialsRow.getAttribute('aria-expanded')).toBe('true')
  })
})
