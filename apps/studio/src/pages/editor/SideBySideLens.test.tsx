import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  addDocumentToProject,
  createProject,
  withProjectType,
  type DocumentRepository,
  type DocumentSummary,
  type Project,
  type ProjectRepository,
  type StudioDocument,
} from '@katib/core'
import { expectAxeClean } from '@/testA11y'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'
import { SideBySideLens } from './SideBySideLens'

/**
 * SIDE BY SIDE (ADR 0232) — the job's alternatives read against each other.
 *
 * What these pin is the READING and the two acts on it, over a real `StudioProvider` and
 * the real Campaign project type, because the whole of the availability rule is the seam
 * (ADR 0222 §7): nothing in the component names a project type or a Format, so the only
 * honest proof is a real campaign holding real Messages.
 */

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

let root: Root | null = null
let container: HTMLElement | null = null

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
})

afterEach(() => {
  if (root) act(() => root?.unmount())
  root = null
  container?.remove()
  container = null
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
  vi.unstubAllGlobals()
})

class JobDocuments implements DocumentRepository {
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
        // The real adapter carries this so the library can group without loading bodies.
        ...(doc.projectId === undefined ? {} : { projectId: doc.projectId }),
      })),
    )
  }
  get(id: string): Promise<StudioDocument | undefined> { return Promise.resolve(this.docs.get(id)) }
  save(doc: StudioDocument): Promise<void> { this.docs.set(doc.id, doc); return Promise.resolve() }
  delete(id: string): Promise<void> { this.docs.delete(id); return Promise.resolve() }
}

class JobProjects implements ProjectRepository {
  readonly items = new Map<string, Project>()
  list(): Promise<Project[]> { return Promise.resolve([...this.items.values()]) }
  save(project: Project): Promise<void> { this.items.set(project.id, project); return Promise.resolve() }
  delete(id: string): Promise<void> { this.items.delete(id); return Promise.resolve() }
}

const NOW = '2026-09-11T00:00:00.000Z'

const message = (
  id: string,
  title: string,
  sections: StudioDocument['sections'],
  formatId = 'format.message',
): StudioDocument => ({
  id,
  title,
  formatId,
  projectId: 'p-campaign',
  status: 'draft',
  sections,
  createdAt: NOW,
  updatedAt: NOW,
})

/** Three alternatives from one brief: two full, one missing its Pillar. */
const THREE: StudioDocument[] = [
  message('m1', 'Straight', [
    { id: 'a1', role: 'proposition', title: 'Faster', body: 'Faster, for less.' },
    { id: 'a2', role: 'pillar', title: 'Speed', body: 'It is quick.\n\nReally quick.' },
  ]),
  message('m2', 'Playful', [
    { id: 'b1', role: 'proposition', title: 'Quicker than you', body: 'Blink and it is done.' },
    { id: 'b2', role: 'pillar', title: 'Wit', body: 'It winks.' },
  ]),
  message('m3', 'Plain', [
    { id: 'c1', role: 'proposition', title: 'It is faster', body: 'That is all.' },
  ]),
]

function mountLens(documents: StudioDocument[] = THREE, openId = 'm1') {
  const docs = new JobDocuments()
  const projects = new JobProjects()
  let project = withProjectType(
    createProject({ id: 'p-campaign', title: 'Campaign', now: NOW }),
    'project.campaign',
  )
  for (const doc of documents) {
    docs.docs.set(doc.id, doc)
    project = addDocumentToProject(project, doc.id)
  }
  projects.items.set(project.id, project)

  let latest: StudioValue | null = null
  function Harness() {
    latest = useStudio()
    return <SideBySideLens />
  }
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  act(() => root?.render(
    <StudioProvider storage={createBrowserStorage({ documents: docs, projects: projects })}>
      <Harness />
    </StudioProvider>,
  ))
  const studio = (): StudioValue => {
    if (!latest) throw new Error('studio did not mount')
    return latest
  }
  return { studio, docs, projects, host: container, openId }
}

/** Let the lens's on-demand read of the job's other documents settle. */
const settle = async () => {
  await act(async () => {
    await Promise.resolve()
    await Promise.resolve()
    await Promise.resolve()
  })
}

async function open(documents: StudioDocument[] = THREE, openId = 'm1') {
  const mounted = mountLens(documents, openId)
  await act(async () => { await mounted.studio().openDocument(openId) })
  await settle()
  return mounted
}

const heads = (host: HTMLElement) =>
  [...host.querySelectorAll('.ed-sbs-head__title')].map((el) => el.textContent)

const banners = (host: HTMLElement) =>
  [...host.querySelectorAll('.ed-sbs-role')].map((el) => el.textContent)

const radios = (host: HTMLElement) =>
  [...host.querySelectorAll<HTMLInputElement>('.ed-sbs-head__radio')]

/** A cell's own section titles — `row` and `column` are zero-based in grid order. */
function cellTitles(host: HTMLElement, row: number, column: number): string[] {
  const columns = host.querySelectorAll('.ed-sbs-head').length
  const cells = [...host.querySelectorAll('.ed-sbs-cell')]
  const cell = cells[row * columns + column]
  return [...(cell?.querySelectorAll('.ed-sbs-section__title') ?? [])].map(
    (el) => el.textContent ?? '',
  )
}

function setInputValue(field: HTMLInputElement, value: string): void {
  const descriptor = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')
  if (!descriptor?.set) throw new Error('input value setter is unavailable')
  descriptor.set.call(field, value)
  field.dispatchEvent(new InputEvent('input', { bubbles: true, data: value }))
}

describe('the alternatives, read against each other', () => {
  it('draws one column per alternative, the live one first, and aligns them by role', async () => {
    const { host } = await open()
    // `m1` is the live one by fallback (no choice made yet, first of the Format in the
    // project's own order), so it leads; the rest follow in that same order.
    expect(heads(host)).toEqual(['Straight', 'Playful', 'Plain'])
    // The banners are the Message Format's own template slots, read through the Format.
    expect(banners(host)).toEqual(['Proposition', 'Pillar', 'Proof', 'Boilerplate'])
    // Row 0 is Proposition: each column shows ITS proposition, never another's.
    expect(cellTitles(host, 0, 0)).toEqual(['Faster'])
    expect(cellTitles(host, 0, 1)).toEqual(['Quicker than you'])
    expect(cellTitles(host, 0, 2)).toEqual(['It is faster'])
    // Row 1 is Pillar: the third alternative has none, and gets an empty cell — no
    // coined sentence standing in for writing that is not there.
    expect(cellTitles(host, 1, 0)).toEqual(['Speed'])
    expect(cellTitles(host, 1, 2)).toEqual([])
  })

  it('splits a body into the canvas’s own paragraphs, and edits nothing', async () => {
    const { host } = await open()
    const paragraphs = [...host.querySelectorAll('.ed-sbs-para')].map((el) => el.textContent)
    expect(paragraphs).toContain('It is quick.')
    expect(paragraphs).toContain('Really quick.')
    // Read-only, top to bottom: the only fields in the lens are the reason lines.
    expect(host.querySelector('textarea')).toBeNull()
    expect(host.querySelector('[contenteditable]')).toBeNull()
    expect([...host.querySelectorAll('input')].every((el) => el.type === 'radio' || el.type === 'text')).toBe(true)
  })

  it('banners a writer’s own section only when one exists', async () => {
    const { host } = await open()
    expect(banners(host)).not.toContain('Other sections')

    const own = [
      ...THREE.slice(0, 2),
      message('m3', 'Plain', [
        { id: 'c1', role: 'proposition', title: 'It is faster', body: 'That is all.' },
        { id: 'c2', title: 'A note to the client', body: 'Read this first.' },
      ]),
    ]
    act(() => root?.unmount())
    container?.remove()
    const second = await open(own)
    expect(banners(second.host)).toContain('Other sections')
    const row = banners(second.host).indexOf('Other sections')
    expect(cellTitles(second.host, row, 2)).toEqual(['A note to the client'])
  })
})

describe('the choice, and the one line of why', () => {
  it('checks the live one, and pressing another runs the act on the project ledger', async () => {
    const { host, studio } = await open()
    expect(radios(host).map((el) => el.checked)).toEqual([true, false, false])
    // One native group, so the browser's own arrow keys move between the alternatives.
    expect(new Set(radios(host).map((el) => el.name)).size).toBe(1)
    expect(host.querySelector('[role="radiogroup"]')?.getAttribute('aria-label')).toBe(
      'In the hand-off',
    )

    act(() => radios(host)[1]?.click())
    await settle()
    expect(studio().liveDocument.id).toBe('m2')
    // The chosen one leads, and it is the one ticked.
    expect(heads(host)).toEqual(['Playful', 'Straight', 'Plain'])
    expect(radios(host).map((el) => el.checked)).toEqual([true, false, false])

    // On the project's own ledger: ⌘Z takes the choice back.
    act(() => studio().undo())
    await settle()
    expect(studio().liveDocument.id).toBe('m1')
  })

  it('writes the line on the project, coalesced per document', async () => {
    const { host, studio } = await open()
    const fields = () => [...host.querySelectorAll<HTMLInputElement>('.ed-sbs-why__field')]
    expect(fields()).toHaveLength(3)
    expect(fields()[0]?.getAttribute('aria-label')).toBe('Why this one, Straight')

    act(() => setInputValue(fields()[0]!, 'Plain'))
    act(() => setInputValue(fields()[0]!, 'Plain.'))
    await settle()
    expect(studio().liveDocument.reasons).toEqual({ m1: 'Plain.' })

    // A run of keystrokes about ONE document is one undo step, not one per letter.
    act(() => studio().undo())
    await settle()
    expect(studio().liveDocument.reasons).toEqual({})

    // And the next document's line is its own step, never folded into the one before.
    act(() => setInputValue(fields()[0]!, 'Plain.'))
    act(() => setInputValue(fields()[1]!, 'Playful.'))
    await settle()
    expect(studio().liveDocument.reasons).toEqual({ m1: 'Plain.', m2: 'Playful.' })
    act(() => studio().undo())
    await settle()
    expect(studio().liveDocument.reasons).toEqual({ m1: 'Plain.' })
  })

  it('names the ones set aside under the grid, and drops them out of the reading', async () => {
    const { host, studio } = await open()
    act(() => studio().setDocumentAside('m3', true))
    await settle()
    expect(heads(host)).toEqual(['Straight', 'Playful'])
    expect(host.querySelector('.ed-sbs-aside')?.textContent).toBe('Set aside: \u2068Plain\u2069.')
    // No control here: Bring back is the File menu's row and the tree's right-click.
    expect(host.querySelector('.ed-sbs-aside button')).toBeNull()
    // One column left with the others only set aside: the "only one here" line stays
    // away, or two sentences would disagree about how many there are (the 2026-09-12
    // walk read exactly that).
    act(() => studio().setDocumentAside('m2', true))
    await settle()
    expect(heads(host)).toEqual(['Straight'])
    expect(host.querySelector('.ed-sbs-aside')?.textContent).toMatch(/^Set aside: .+\.$/)
    expect(host.querySelector('.ed-sbs-empty')).toBeNull()
  })
})

describe('one alternative is a real state', () => {
  it('still opens, with one column and the way to write the second', async () => {
    const { host } = await open([THREE[0]!])
    expect(heads(host)).toEqual(['Straight'])
    expect(host.querySelector('.ed-sbs-empty')?.textContent).toContain('File > Add document')
    expect(host.querySelector('.ed-sbs-aside')).toBeNull()
  })
})

describe('accessibility', () => {
  it('is clean at strict, headings and the radio group included', async () => {
    const { host } = await open()
    await expectAxeClean(host)
  })
})
