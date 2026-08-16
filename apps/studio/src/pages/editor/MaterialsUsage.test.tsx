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
 * USED and UNUSED research, and the two light fields a source now carries (ADR 0026) —
 * driven the way a writer drives them: mount the real editor page, make a Long video
 * project, open the Materials panel from the tree, and then only touch the DOM.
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
  // The material cards' shared auto-grow observer, and the font-ready promise it waits
  // on: neither exists in jsdom.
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
  vi.unstubAllGlobals()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

function studio(): StudioValue {
  if (!latest) throw new Error('Studio did not mount')
  return latest
}

function setValue(field: HTMLInputElement | HTMLTextAreaElement, value: string): void {
  const proto =
    field instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype
  const descriptor = Object.getOwnPropertyDescriptor(proto, 'value')
  if (!descriptor?.set) throw new Error('value setter is unavailable')
  act(() => {
    descriptor.set?.call(field, value)
    field.dispatchEvent(new InputEvent('input', { bubbles: true, data: value }))
  })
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

function button(label: string): HTMLButtonElement {
  const found = all<HTMLButtonElement>('button').find((el) => el.textContent?.trim() === label)
  if (!found) throw new Error(`no button "${label}"`)
  return found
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

describe('used and unused research (ADR 0026)', () => {
  /** Open the Materials panel with `count` sources on the script. */
  async function openMaterials(count = 2) {
    await openScript()
    for (let i = 0; i < count; i += 1) act(() => studio().addMaterial())
    act(() => treeRow('Materials').click())
  }

  it('states how many sources there are, and how many have and have not been used', async () => {
    await openMaterials()
    expect(q('.ed-materials-usage-count').textContent).toBe('2 sources · 0 used · 2 unused')
  })

  it('counts a source as used the moment it is linked to a section — derived, never ticked', async () => {
    await openMaterials()
    const material = studio().activeDocument!.materials![0]!
    const section = studio().activeDocument!.sections[0]!
    act(() => studio().linkMaterial(material.id, section.id))
    expect(q('.ed-materials-usage-count').textContent).toBe('2 sources · 1 used · 1 unused')
    expect(all('.ed-material-usage').map((el) => el.textContent)).toEqual(['Used', 'Unused'])
  })

  it('filters the list to just the unused ones, and back', async () => {
    await openMaterials()
    const material = studio().activeDocument!.materials![0]!
    act(() => studio().linkMaterial(material.id, studio().activeDocument!.sections[0]!.id))
    act(() => button('Unused').click())
    expect(all('.ed-material')).toHaveLength(1)
    expect(all('.ed-material-usage').map((el) => el.textContent)).toEqual(['Unused'])
    act(() => button('Used').click())
    expect(all('.ed-material-usage').map((el) => el.textContent)).toEqual(['Used'])
    act(() => button('All').click())
    expect(all('.ed-material')).toHaveLength(2)
  })

  it('says what "used" means, and that unused is not a fault (ADR 0004)', async () => {
    await openMaterials()
    const note = q('.ed-materials-usage-note').textContent ?? ''
    expect(note).toContain('linked to a section in this script')
    expect(note).toContain('not a fault')
  })

  it('says so plainly when the filter has nothing to show', async () => {
    await openMaterials()
    act(() => button('Used').click())
    expect(q('.ed-materials-empty').textContent).toContain('No sources are used yet')
  })
})

describe('what a source said, and what may be done with it (ADR 0026)', () => {
  async function openMaterials() {
    await openScript()
    act(() => studio().addMaterial())
    act(() => treeRow('Materials').click())
  }

  it('keeps the source’s own words apart from the writer’s notes', async () => {
    await openMaterials()
    const id = studio().activeDocument!.materials![0]!.id
    setValue(q<HTMLTextAreaElement>(`#mat-${id}-body`), 'My reading of it')
    setValue(q<HTMLTextAreaElement>(`#mat-${id}-quotation`), 'It was 3:00am exactly.')
    expect(studio().activeDocument!.materials![0]).toMatchObject({
      body: 'My reading of it',
      quotation: 'It was 3:00am exactly.',
    })
  })

  it('records rights as free text, and blanking either field leaves no residue', async () => {
    await openMaterials()
    const id = studio().activeDocument!.materials![0]!.id
    const rights = q<HTMLInputElement>(`#mat-${id}-rights`)
    setValue(rights, 'CC BY 4.0 — credit the author')
    expect(studio().activeDocument!.materials![0]).toMatchObject({
      rights: 'CC BY 4.0 — credit the author',
    })
    setValue(rights, '')
    expect('rights' in studio().activeDocument!.materials![0]!).toBe(false)
  })

  it('uses the standard field names rather than inventing new ones', async () => {
    await openMaterials()
    const labels = all<HTMLElement>('.ed-field-label').map((el) => el.textContent)
    expect(labels).toContain('Direct quotation')
    expect(labels).toContain('Rights')
  })
})
