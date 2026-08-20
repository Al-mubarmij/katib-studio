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
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { EditorPage } from './EditorPage'

/**
 * USED and UNUSED research (ADR 0026), and the two light fields a source carries.
 *
 * The mark and the filter used to live on the dock's own compact row (ADR 0040
 * Addendum); ADR 0040's SECOND addendum removed the dock's Materials section outright,
 * so both moved again: the usage FILTER (All · Used · Unused) now lives on the
 * companion pane's own header, and the used/unused MARK now states itself on every
 * surface that lists a material — the pane's own accordion header row AND the project
 * tree's material child row. This file drives all three the way a writer actually
 * reaches them: mount the real editor page, make a YouTube video project, and touch the
 * DOM — the tree, the pane, then (for the fields neither list holds) the material's own
 * full page, reached the same way a writer reaches it: click its tree row.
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

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  vi.stubGlobal('IntersectionObserver', class {
    observe() {}
    unobserve() {}
    disconnect() {}
  })
  // The read/edit surfaces' shared auto-grow observer, and the font-ready promise it
  // waits on: neither exists in jsdom.
  vi.stubGlobal('ResizeObserver', class {
    observe() {}
    unobserve() {}
    disconnect() {}
  })
  Object.defineProperty(window.document, 'fonts', {
    configurable: true,
    value: { ready: Promise.resolve() },
  })
  // Opening the Materials branch row now opens the pane, which reveals a freshly
  // expanded material by scrolling its header into view — jsdom has no layout engine
  // and implements no `scrollIntoView` at all.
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
  delete (HTMLElement.prototype as { scrollIntoView?: unknown }).scrollIntoView
  vi.unstubAllGlobals()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

function studio(): StudioValue {
  if (!latest) throw new Error('Studio did not mount')
  return latest
}

function treeRow(label: string): HTMLElement {
  const rows = [...(host?.querySelectorAll<HTMLElement>('[role="treeitem"]') ?? [])]
  const row = rows.find((el) => el.querySelector('.pt-label')?.textContent === label)
  if (!row) throw new Error(`tree row "${label}" not found`)
  return row
}

function q<T extends Element>(selector: string): T {
  const el = host?.querySelector<T>(selector)
  if (!el) throw new Error(`no element for "${selector}"`)
  return el
}

function all<T extends Element>(selector: string): T[] {
  return [...(host?.querySelectorAll<T>(selector) ?? [])]
}

/** The usage filter's chip is a real `<input type="radio">` wrapped in its `<label>`. */
function radio(label: string): HTMLInputElement {
  const found = all<HTMLLabelElement>('label').find((el) => el.textContent?.trim() === label)
  if (!found) throw new Error(`no radio "${label}"`)
  return found.querySelector<HTMLInputElement>('input[type="radio"]')!
}

async function openScript() {
  function Probe() { latest = useStudio(); return null }
  host = window.document.createElement('div')
  window.document.body.append(host)
  root = createRoot(host)
  act(() => root?.render(
    <StudioProvider repository={new MemoryDocuments()} projectRepository={new MemoryProjects()}>
      <Probe />
      <EditorPage />
    </StudioProvider>,
  ))
  await act(async () => { await studio().createProjectOfType('project.long-video') })
}

describe('the tree\'s Materials branch row opens the pane now (ADR 0040 second addendum)', () => {
  /** Add `count` materials, then click the tree's Materials branch row. */
  async function openMaterialsBeside(count = 2) {
    await openScript()
    for (let i = 0; i < count; i += 1) act(() => studio().addMaterial())
    act(() => treeRow('Materials').click())
  }

  it('opens the companion pane, never a dock section — the dock has no Materials section any more', async () => {
    await openMaterialsBeside()
    expect(q('.mr-pane')).toBeTruthy()
    expect(all('.ed-nav-section__toggle').some((el) => el.textContent?.trim() === 'Materials')).toBe(false)
  })

  it('states how many are used/unused as a mark on EACH accordion header row, not a summary count', async () => {
    await openMaterialsBeside()
    const material = studio().activeDocument!.materials![0]!
    const section = studio().activeDocument!.sections[0]!
    act(() => studio().linkMaterial(material.id, section.id))
    const marks = all('.mr-pane-section__usage').map((el) => el.textContent)
    expect(marks).toEqual(['Used', 'Unused'])
  })

  it('filters the accordion to just the unused ones, and back — the exact All/Used/Unused chips the dock used to carry', async () => {
    await openMaterialsBeside()
    const material = studio().activeDocument!.materials![0]!
    act(() => studio().linkMaterial(material.id, studio().activeDocument!.sections[0]!.id))

    act(() => radio('Unused').click())
    expect(all('.mr-pane-section')).toHaveLength(1)
    expect(all('.mr-pane-section__usage').map((el) => el.textContent)).toEqual(['Unused'])

    act(() => radio('Used').click())
    expect(all('.mr-pane-section__usage').map((el) => el.textContent)).toEqual(['Used'])

    act(() => radio('All').click())
    expect(all('.mr-pane-section')).toHaveLength(2)
  })

  it('says so plainly when the filter has nothing to show', async () => {
    await openMaterialsBeside()
    act(() => radio('Used').click())
    expect(q('.mr-pane__filter-empty').textContent).toBe('No sources are used yet.')
  })
})

describe('the tree\'s material child rows carry the SAME mark (ADR 0040 second addendum)', () => {
  it('states used/unused as a plain note beside the title, derived, never ticked', async () => {
    await openScript()
    act(() => studio().addMaterial())
    act(() => studio().addMaterial())
    // The row's own click now opens the PANE (ADR 0040 second addendum); the chevron
    // is the separate act that reveals the tree's own child rows.
    act(() => treeRow('Materials').querySelector<HTMLElement>('.pt-twisty-hit')!.click())
    const material = studio().activeDocument!.materials![0]!
    act(() => studio().linkMaterial(material.id, studio().activeDocument!.sections[0]!.id))

    const notes = all('.pt-row .pt-note').map((el) => el.textContent)
    // The tree's own rows include OTHER notes too (a document's format, say), so check
    // that a "Used" and an "Unused" mark are both present rather than pinning the whole
    // list's order.
    expect(notes).toContain('Used')
    expect(notes).toContain('Unused')
  })
})

describe('the tree\'s Materials branch carries its own "+" (ADR 0040 second addendum)', () => {
  it('creates a material and opens its full page, Title focused — the addSectionAndReveal precedent', async () => {
    await openScript()
    const addButton = q<HTMLButtonElement>('.pt-add-btn')
    expect(addButton.getAttribute('aria-label')).toBe('Add material')
    act(() => addButton.click())
    const active = document.activeElement
    expect(active instanceof HTMLInputElement && /^mv-.+-title$/.test(active.id)).toBe(true)
  })
})

describe('what a source said, and what may be done with it (ADR 0026) — on its own page', () => {
  /**
   * A material is edited only on its own page (`MaterialView`) or in the pane; this
   * opens the full page the same way a writer does — clicking its tree child row.
   */
  async function openMaterialPage() {
    await openScript()
    act(() => studio().addMaterial())
    // The chevron reveals the child row; the row's OWN click opens the full page
    // (unchanged primary-row behaviour), never the pane.
    act(() => treeRow('Materials').querySelector<HTMLElement>('.pt-twisty-hit')!.click())
    const id = studio().activeDocument!.materials![0]!.id
    act(() => treeRow('Untitled material').click())
    return id
  }

  it('keeps the source’s own words apart from the writer’s notes', async () => {
    await openMaterialPage()
    const body = q<HTMLTextAreaElement>('.mr-text')
    act(() => {
      const descriptor = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')!
      descriptor.set?.call(body, 'My reading of it')
      body.dispatchEvent(new InputEvent('input', { bubbles: true, data: 'My reading of it' }))
    })
    const id = studio().activeDocument!.materials![0]!.id
    const quotation = q<HTMLTextAreaElement>(`#mv-${id}-quotation`)
    act(() => {
      const descriptor = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')!
      descriptor.set?.call(quotation, 'It was 3:00am exactly.')
      quotation.dispatchEvent(new InputEvent('input', { bubbles: true, data: 'It was 3:00am exactly.' }))
    })
    expect(studio().activeDocument!.materials![0]).toMatchObject({
      body: 'My reading of it',
      quotation: 'It was 3:00am exactly.',
    })
  })

  it('records rights as free text, and blanking either field leaves no residue', async () => {
    const id = await openMaterialPage()
    const rights = q<HTMLInputElement>(`#mv-${id}-rights`)
    const descriptor = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!
    act(() => {
      descriptor.set?.call(rights, 'CC BY 4.0 — credit the author')
      rights.dispatchEvent(new InputEvent('input', { bubbles: true, data: 'CC BY 4.0 — credit the author' }))
    })
    expect(studio().activeDocument!.materials![0]).toMatchObject({
      rights: 'CC BY 4.0 — credit the author',
    })
    act(() => {
      descriptor.set?.call(rights, '')
      rights.dispatchEvent(new InputEvent('input', { bubbles: true, data: '' }))
    })
    expect('rights' in studio().activeDocument!.materials![0]!).toBe(false)
  })

  it('uses the standard field names rather than inventing new ones', async () => {
    await openMaterialPage()
    const labels = all<HTMLElement>('.mr-field__label').map((el) => el.textContent)
    expect(labels).toContain('Direct quotation')
    expect(labels).toContain('Rights')
  })
})
