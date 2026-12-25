/**
 * EVERY OPENING A TYPE'S OWN PARTS GO INTO (`pages/editor/typeParts.ts`, ADR 0238), each filled
 * by a stand-in and walked in the real shell: the rows and the card of the Inspector, the lens
 * and its button, the pane beside the page, a view and its facts, a mark on the page, the menu
 * rows, and what a show opens on. A video project has none of it.
 */
import { act, createElement as h } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { DocumentRepository, DocumentSummary, Project, ProjectRepository, StudioDocument } from '@katib/core'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { useType, type TypeActs, type TypeParts } from '@/pages/editor/typeParts'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'
import { lazyViewReady } from '@/testLazyReady'
import { waitUntil } from '@/testWaits'
import { AppShell } from './AppShell'

const at = vi.hoisted(() => ({ acts: null as unknown as TypeActs, ran: [] as string[] }))
vi.mock('@/pages/editor/podcast/podcastParts', async () => {
  const { Decoration } = await import('prosemirror-view')
  const Icon = () => h('svg')
  const PARTS: TypeParts = {
    views: { 'type.episodes': { title: 'Episodes', View: () => h('p', { className: 't-view' }, useType()?.acts.view), Facts: () => h('p', { className: 't-facts' }, 'an episode') } },
    rows: [
      { at: 'section', Row: ({ section }) => h('p', { className: 't-section' }, section?.title) },
      { at: 'section-end', Row: () => h('p', { className: 't-section-end' }) },
      { at: 'card', Row: () => h('section', { className: 't-card' }) },
      { at: 'document', Row: ({ format }) => h('p', { className: 't-document' }, format.label) },
    ],
    lenses: { run: { label: 'Run of show', Icon, Lens: ({ onClose }) => h('button', { className: 't-lens', onClick: onClose }) } },
    pane: {
      rows: (acts) => [{ kind: 'action', id: 'type.pane.questions', label: 'Questions', run: () => acts.showPane('questions') }],
      has: () => true,
      Pane: ({ shown, onClose }) => h('button', { className: 't-pane', onClick: onClose }, shown),
    },
    page: ({ document }) => ({
      key: document.title,
      draw: (state) => [Decoration.widget(state.doc.content.size, () => Object.assign(window.document.createElement('b'), { className: 't-mark' }))],
    }),
    commands: (acts, studio) => ((at.acts = acts), [
      { id: 'type.document.questions', label: 'Questions beside the episode', menu: ['View'], after: 'view.materialsBeside', run: () => { at.ran.push(studio().activeDocument!.title); acts.showPane('questions') } },
    ]),
  }
  return { PARTS }
})

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

const documents = new Map<string, StudioDocument>()
const projects = new Map<string, Project>()
const documentStore: DocumentRepository = {
  list: () => Promise.resolve([...documents.values()].map((doc): DocumentSummary => ({ ...doc, wordCount: 0 }))),
  get: (id) => Promise.resolve(documents.get(id)),
  save: (doc) => Promise.resolve(void documents.set(doc.id, doc)),
  delete: (id) => Promise.resolve(void documents.delete(id)),
}
const projectStore: ProjectRepository = {
  list: () => Promise.resolve([...projects.values()]),
  save: (project) => Promise.resolve(void projects.set(project.id, project)),
  delete: (id) => Promise.resolve(void projects.delete(id)),
}

let root: Root
let host: HTMLElement
let studio: StudioValue

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  documents.clear()
  projects.clear()
  at.ran = []
  vi.stubGlobal('IntersectionObserver', class { observe() {} unobserve() {} disconnect() {} })
  vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} })
  Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', { configurable: true, value: () => {} })
  Object.defineProperty(document, 'fonts', { configurable: true, value: { ready: Promise.resolve() } })
})
afterEach(() => {
  act(() => root.unmount())
  host.remove()
  delete (HTMLElement.prototype as { scrollIntoView?: unknown }).scrollIntoView
  vi.unstubAllGlobals()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

async function open(typeId: string): Promise<void> {
  function Probe() {
    const value = useStudio()
    studio = value
    return null
  }
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
  act(() => root.render(
    <StudioProvider storage={createBrowserStorage({ documents: documentStore, projects: projectStore })}>
      <Probe />
      <AppShell />
    </StudioProvider>,
  ))
  await act(() => Promise.resolve())
  await act(() => studio.createProjectOfType(typeId))
  await act(() => Promise.resolve())
  await lazyViewReady(() => host)
}
const one = (selector: string) => host.querySelector<HTMLElement>(selector)
const shown = (selector: string) => waitUntil(() => one(selector) !== null, selector)
const click = (element: Element | null | undefined) => act(() => void element!.dispatchEvent(new MouseEvent('click', { bubbles: true })))
const statusButton = (label: string) => host.querySelector(`.ed-statusbar button[aria-label="${label}"]`)

describe("a type's own parts", () => {
  it('fill the Inspector, the page and the menus', async () => {
    await open('project.podcast')
    await shown('.t-mark')
    const { id, sections } = studio.activeDocument!
    act(() => at.acts.goToSection(id, sections[0]!.id))
    await shown('.t-section')
    expect(one('.t-section')?.textContent).toBe('Intro')
    expect(one('.t-document')?.textContent).toBe('Episode template')
    expect([one('.t-section-end'), one('.t-card'), one('.t-mark')].every(Boolean)).toBe(true)

    click([...host.querySelectorAll('.ed-menu-top')].find((menu) => menu.textContent?.trim() === 'View'))
    const rows = [...document.querySelectorAll('.ed-menu-item')]
    const own = rows.findIndex((row) => row.textContent?.includes('Questions beside the episode'))
    expect(rows[own - 1]?.textContent).toContain('Materials beside')
    click(rows[own])
    await shown('.t-pane')
    expect(at.ran).toEqual(['Episode template'])
    expect(one('.t-pane')?.textContent).toBe('questions')
    click(one('.t-pane'))
    expect(one('.t-pane')).toBeNull()
  })

  it('have a lens in the page\'s place, left by its own way out', async () => {
    await open('project.podcast')
    await waitUntil(() => statusButton('Run of show') !== null, 'the lens\'s button')
    click(statusButton('Run of show'))
    await shown('.t-lens')
    expect(statusButton('Run of show')?.getAttribute('aria-pressed')).toBe('true')
    expect(one('.t-mark')).toBeNull()
    click(statusButton('Outline'))
    expect(one('.t-lens')).toBeNull()
    click(statusButton('Run of show'))
    click(one('.t-lens'))
    expect(statusButton('Run of show')?.getAttribute('aria-pressed')).toBe('false')
  })

  it('have a view the show opens on, with its own facts, and a way out to the page', async () => {
    await open('project.podcast')
    await shown('.t-view')
    expect(one('[role="main"]')?.getAttribute('aria-label')).toBe('Episodes')
    expect(one('.t-facts')).not.toBeNull()
    expect(one('.t-document')).toBeNull()

    click([...host.querySelectorAll('[role="treeitem"]')].find((row) => row.querySelector('.pt-label')?.textContent === 'Ideas'))
    await shown('.t-document')
    expect(one('.t-view')).toBeNull()
  })

  it('hand off an episode, and say why the show’s own pages have no folder', async () => {
    const button = () => [...host.querySelectorAll('button')].find((each) => each.textContent === 'Hand off')!
    await open('project.podcast')
    expect(studio.activeDocument?.title).toBe('Episode template')
    expect(button().getAttribute('aria-disabled')).toBe('true')
    await act(() => studio.createDocument('format.podcast-solo', studio.activeProject!.id, 'Salt'))
    await waitUntil(() => button().getAttribute('aria-disabled') !== 'true', 'the episode’s Hand off')
    click(button())
    await shown('.pb-view')
    expect(one('.pb-head')?.textContent).toContain('· Salt')
    expect(one('.pb-scope')).toBeNull()
  })

  it('are not in a video project', async () => {
    await open('project.long-video')
    await act(() => new Promise((done) => setTimeout(done, 50)))
    expect(host.querySelector('[class^="t-"]')).toBeNull()
    expect(statusButton('Run of show')).toBeNull()
  })
})

describe('changing a document of the project', () => {
  it('is an edit where it is open, and is saved where it is not', async () => {
    await open('project.podcast')
    const other = [...documents.values()].find((doc) => doc.title === 'Ideas')!
    const change = (doc: StudioDocument) => ({ ...doc, status: 'revised' as const })
    let done = false
    await act(async () => void (done = await studio.changeDocument(other.id, change)))
    expect(done && documents.get(other.id)?.status).toBe('revised')
    expect(studio.activeDocument?.title).toBe('Episode template')
    await act(async () => void (await studio.changeDocument(studio.activeDocument!.id, change)))
    expect(studio.activeDocument?.status).toBe('revised')
    expect(studio.dirty).toBe(true)
    await act(async () => void (done = await studio.changeDocument('gone', change)))
    expect(done).toBe(false)
  })

  it('makes a document finished before it is opened', async () => {
    await open('project.podcast')
    await act(() => studio.createDocument('format.podcast-solo', studio.activeProject!.id, 'Salt', (made) => ({ ...made, sections: made.sections.slice(0, 1) })))
    expect(studio.activeDocument).toMatchObject({ title: 'Salt', sections: [{ role: 'intro' }] })
    expect(documents.get(studio.activeDocument!.id)?.sections).toHaveLength(1)
  })
})
