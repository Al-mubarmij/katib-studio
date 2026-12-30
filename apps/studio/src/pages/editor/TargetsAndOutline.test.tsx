import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  runtimeTargetOf,
  type DocumentRepository,
  type DocumentSummary,
  type Project,
  type ProjectRepository,
  type StudioDocument,
} from '@katib/core'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'
import { lazyViewReady } from '@/testLazyReady'
import { EditorPage } from './EditorPage'
import {
  RUNTIME_TARGET_LABEL,
  RUNTIME_TARGET_SHOW,
  runtimeTargetHome,
} from './RuntimeTargetPointer'

/**
 * The runtime TARGET, the section ROLE (and with it the sponsor read), and the outline
 * those two show up in (ADR 0026) — driven the way a writer drives them: mount the real
 * editor page, make a YouTube video project, and then only touch the DOM.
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

async function openScript() {
  function Probe() { latest = useStudio(); return null }
  host = window.document.createElement('div')
  window.document.body.append(host)
  root = createRoot(host)
  act(() => root?.render(
    <StudioProvider storage={createBrowserStorage({ documents: new MemoryDocuments(), projects: new MemoryProjects() })}>
      <Probe />
      <EditorPage />
    </StudioProvider>,
  ))
  await act(async () => { await studio().createProjectOfType('project.long-video') })
}

/** N words of prose, so a word count is exactly predictable. */
function words(count: number): string {
  return Array.from({ length: count }, (_, i) => `word${i}`).join(' ')
}

/** The row in the tree's outline whose label reads like this. */
function outlineRow(label: string): HTMLElement {
  return treeRow(label)
}

/**
 * Select a section the way the writer does — by putting focus inside it. The page
 * listens for `focusin` on anything carrying `data-section-id`, which is the same route
 * a caret in the canvas and a keyboard-focused section tool both take.
 */
function selectSection(sectionId: string): void {
  const carrier = window.document.createElement('button')
  carrier.setAttribute('data-section-id', sectionId)
  host?.append(carrier)
  act(() => {
    carrier.dispatchEvent(new FocusEvent('focusin', { bubbles: true }))
  })
}

/** The Inspector's Role control for the selected section. */
function roleSelect(): HTMLSelectElement {
  return q<HTMLSelectElement>('.ed-insp-select')
}

function chooseRole(role: string): void {
  const select = roleSelect()
  act(() => {
    select.value = role
    select.dispatchEvent(new Event('change', { bubbles: true }))
  })
}

describe('the runtime target (ADR 0026)', () => {
  it('is absent until the writer sets one — an empty goal is not a zero', async () => {
    await openScript()
    expect(studio().activeDocument?.target).toBeUndefined()
    expect(all('.ed-statusbar-target')).toHaveLength(0)
    await vi.waitFor(() => expect(q('.ed-insp .ed-insp-note:last-of-type').textContent).toContain('No runtime target yet'))
  })

  /**
   * F6, C-051. The row said "Target" on a page where nothing else said "runtime" —
   * and a writer hunting for how long the video should be searched two other surfaces
   * and gave up. The word is label-only: the field id below is the SAME id the two
   * pointers reveal, and nothing stored moved.
   */
  it('names itself "Runtime target", the word both pointers use', async () => {
    await openScript()
    const label = q<HTMLLabelElement>('label[for="ed-insp-target-minutes"]')
    expect(label.textContent?.trim()).toBe(RUNTIME_TARGET_LABEL)
    // The pointer's control must name this exact row, or a rename would leave two
    // surfaces sending writers to something that no longer exists.
    expect(RUNTIME_TARGET_SHOW.toLowerCase()).toContain(RUNTIME_TARGET_LABEL.toLowerCase())
    expect(runtimeTargetHome("script")).toContain('Properties > Inspector')
  })

  it('turns a runtime goal into a word budget, and states it in the status bar', async () => {
    await openScript()
    setValue(q<HTMLInputElement>('#ed-insp-target-minutes'), '8')
    expect(runtimeTargetOf(studio().activeDocument!)).toEqual({ minutes: 8 })
    // 8 minutes × 150 words a minute × 0.85 = 1,020.
    expect(q('.ed-statusbar-target').textContent).toContain('0 / 1,020 words')
    // The method used to be a hover-only `title` tooltip; it is now a basis card (ADR
    // 0079) — a real, clickable disclosure whose content is in the DOM regardless of
    // whether it has been opened, so no click is needed to read it here.
    expect(q('.ed-statusbar-target').textContent).toContain('not a limit')
  })

  it('updates as words change, and says how far OVER without refusing a keystroke', async () => {
    await openScript()
    setValue(q<HTMLInputElement>('#ed-insp-target-minutes'), '1')
    const section = studio().activeDocument!.sections[0]!
    act(() => studio().editSection(section.id, { body: words(200) }))
    // 1 × 150 × 0.85 = 128 (rounded); 200 words is 72 over, and nothing is blocked.
    expect(q('.ed-statusbar-target').textContent).toContain('200 / 128 words')
    expect(q('.ed-statusbar-target').textContent).toContain('72 over')
    expect(studio().activeDocument?.sections[0]?.body).toBe(words(200))
  })

  it('counts at the writer’s own pace when they set one, and follows the Format when they clear it', async () => {
    await openScript()
    setValue(q<HTMLInputElement>('#ed-insp-target-minutes'), '10')
    setValue(q<HTMLInputElement>('#ed-insp-target-wpm'), '200')
    expect(runtimeTargetOf(studio().activeDocument!)).toEqual({ minutes: 10, wpm: 200 })
    expect(q('.ed-statusbar-target').textContent).toContain('1,700 words')
    setValue(q<HTMLInputElement>('#ed-insp-target-wpm'), '')
    expect(runtimeTargetOf(studio().activeDocument!)).toEqual({ minutes: 10 })
    expect(q('.ed-statusbar-target').textContent).toContain('1,275 words')
  })

  it('clears the goal, and leaves no residue behind', async () => {
    await openScript()
    setValue(q<HTMLInputElement>('#ed-insp-target-minutes'), '8')
    setValue(q<HTMLInputElement>('#ed-insp-target-minutes'), '')
    expect(studio().activeDocument?.target).toBeUndefined()
    expect(all('.ed-statusbar-target')).toHaveLength(0)
  })
})

describe('a section’s role, and the sponsor read (ADR 0026)', () => {
  it('offers the Format’s own roles, and a new script starts with no sponsor read', async () => {
    await openScript()
    const section = studio().activeDocument!.sections[0]!
    selectSection(section.id)
    expect([...roleSelect().options].map((option) => option.textContent)).toEqual([
      'No role', 'Hook', 'Context', 'Payoff beat', 'Section', 'Sponsor read', 'CTA',
    ])
    expect(studio().activeDocument?.sections.some((s) => s.role === 'sponsor')).toBe(false)
  })

  it('marks a section the writer wrote as the sponsor read, in one undoable step', async () => {
    await openScript()
    const section = studio().activeDocument!.sections[1]!
    selectSection(section.id)
    chooseRole('sponsor')
    expect(studio().activeDocument?.sections[1]?.role).toBe('sponsor')
    act(() => studio().undo())
    expect(studio().activeDocument?.sections[1]?.role).toBe('context')
  })

  it('shows the role in the outline, and only when the title does not already say it', async () => {
    await openScript()
    const section = studio().activeDocument!.sections[1]!
    act(() => studio().editSection(section.id, { title: 'Three Mile Island' }))
    selectSection(section.id)
    chooseRole('sponsor')
    const note = outlineRow('Three Mile Island').querySelector('.pt-note')
    expect(note?.textContent).toBe('Sponsor read')
    // The qualifier carries the studio's "fact about a row" role (`w-meta`) — this is
    // the exact row shape Finding 1 (2026-08-16 walkthrough) starved to 0px: a role
    // note plus this section's own title. Pinning the role class here is what would
    // catch a future component change that drops it and silently falls back to
    // whatever ink/size the row inherits.
    expect(note?.classList.contains('w-meta')).toBe(true)
    // A section still called "Hook" says "Hook" once, not twice.
    expect(outlineRow('Hook').querySelector('.pt-note')).toBeNull()
  })

  it('says in Packaging whether the script marks a sponsor read — a fact, not a warning', async () => {
    await openScript()
    act(() => treeRow('Packaging').click())
    // Packaging is fetched on demand now (ADR 0188) — wait for it to really mount.
    await lazyViewReady(() => host, '.pk-view')
    expect(host?.textContent).toContain('This script marks no sponsor read')
    act(() => treeRow('Script').click())
    const section = studio().activeDocument!.sections[1]!
    selectSection(section.id)
    chooseRole('sponsor')
    act(() => treeRow('Packaging').click())
    await lazyViewReady(() => host, '.pk-view')
    expect(host?.textContent).toContain('This script marks a sponsor read')
    expect(host?.textContent).toContain('in those spoken words as well as here')
  })
})

describe('the outline is the sections (ADR 0026)', () => {
  it('reorders the script itself, from the outline’s own Move pair', async () => {
    await openScript()
    const before = studio().activeDocument!.sections.map((section) => section.title)
    act(() => {
      const row = outlineRow('Context')
      const move = row.querySelector<HTMLButtonElement>('.pt-move-btn')
      move?.click()
    })
    const after = studio().activeDocument!.sections.map((section) => section.title)
    expect(after).not.toEqual(before)
    expect(after.slice(0, 2)).toEqual(['Context', 'Hook'])
  })

  it('adds a beat by adding a section — there is no second outline to keep in step', async () => {
    await openScript()
    const before = studio().activeDocument!.sections.length
    // Braces, not a bare arrow: `addSection` hands back the new section's id now (N1),
    // and returning it from an `act` callback would read as a thenable.
    act(() => {
      studio().addSection()
    })
    expect(studio().activeDocument!.sections).toHaveLength(before + 1)
    expect(all('[role="treeitem"] .pt-label').map((el) => el.textContent))
      .toContain('Untitled section')
  })
})
