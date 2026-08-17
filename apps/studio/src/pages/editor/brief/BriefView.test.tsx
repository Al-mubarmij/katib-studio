import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  briefOf,
  exportDocument,
  type DocumentRepository,
  type DocumentSummary,
  type Project,
  type ProjectRepository,
  type StudioDocument,
} from '@katib/core'
import { LONG_VIDEO_BRIEF_PROFILE } from '@katib/packs'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { EditorPage } from '../EditorPage'

/**
 * The Brief node (ADR 0026), driven the way a writer drives it: mount the real editor
 * page, make a Long video project, click the tree's Brief row, then only touch the DOM.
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

async function openBrief() {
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
  act(() => treeRow('Brief').click())
}

describe('the Brief node (ADR 0026)', () => {
  it('opens from the project tree and names the document it is for', async () => {
    await openBrief()
    expect(q('.br-head__title').textContent).toBe('Brief')
    expect(q('.br-head__meta').textContent).toContain('Script')
    // The page's own name takes the ONE page-title role (type.css: "exactly one size
    // for it"); the strapline underneath is a fact ABOUT the page, not the page's name.
    expect(q('.br-head__title').classList.contains('w-page-title')).toBe(true)
    expect(q('.br-head__meta').classList.contains('w-meta')).toBe(true)
  })

  it('shows exactly the fields the PACK declares, in the pack’s order', async () => {
    await openBrief()
    const titles = all<HTMLElement>('.br-field__title')
    const labels = titles.map((el) => el.textContent?.trim())
    expect(labels).toEqual(LONG_VIDEO_BRIEF_PROFILE.fields.map((field) => field.label))
    // Each field's own title is one level down from the page's name (`.w-view-title`),
    // never the page-title role itself — there is exactly one of those per page.
    expect(titles.every((el) => el.classList.contains('w-view-title'))).toBe(true)
  })

  it('names the trade’s own word for a field rather than inventing one', async () => {
    await openBrief()
    const help = all<HTMLElement>('.br-field__help').map((el) => el.textContent ?? '')
    expect(help[0]).toContain('single-minded proposition')
    expect(help[1]).toContain('target audience')
    expect(help[2]).toContain('call to action')
  })

  it('writes what the writer types onto the document, keyed by the pack’s field id', async () => {
    await openBrief()
    setValue(q<HTMLTextAreaElement>('#br-key-message'), 'Nuclear power is boring.')
    setValue(q<HTMLInputElement>('#br-call-to-action'), 'Read the report.')
    expect(briefOf(studio().activeDocument!).fields).toEqual({
      'key-message': 'Nuclear power is boring.',
      'call-to-action': 'Read the report.',
    })
  })

  it('leaves no residue on a document nobody has briefed', async () => {
    await openBrief()
    expect(studio().activeDocument?.brief).toBeUndefined()
    const field = q<HTMLTextAreaElement>('#br-angle')
    setValue(field, 'A way in')
    expect(studio().activeDocument?.brief).toBeDefined()
    setValue(field, '')
    expect(studio().activeDocument?.brief).toBeUndefined()
  })

  it('is never a gate: ⌘Z in a field undoes the brief, and the script is untouched', async () => {
    await openBrief()
    setValue(q<HTMLTextAreaElement>('#br-key-message'), 'The one idea')
    const sectionsBefore = studio().activeDocument?.sections
    act(() => studio().undo())
    expect(briefOf(studio().activeDocument!).fields['key-message']).toBeUndefined()
    expect(studio().activeDocument?.sections).toEqual(sectionsBefore)
  })

  it('pins the one idea to the promise strip, live, beside the title and the hook', async () => {
    await openBrief()
    setValue(q<HTMLTextAreaElement>('#br-key-message'), 'Nuclear power is boring.')
    expect(q('.promise-strip__idea').textContent).toContain('Nuclear power is boring.')
    // It says where it comes from, in the field, rather than leaving it to be found.
    expect(q('#br-key-message-help').textContent).toContain('promise strip')
  })

  it('never travels into a content export — a brief is not the manuscript', async () => {
    await openBrief()
    setValue(q<HTMLTextAreaElement>('#br-key-message'), 'Nuclear power is boring.')
    const exported = exportDocument(studio().activeDocument!, 'export.markdown')
    expect(exported.content).not.toContain('Nuclear power is boring.')
  })
})
