import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  briefOf,
  projectBriefOf,
  readBackConfirmationOf,
  type DocumentRepository,
  type DocumentSummary,
  type Project,
  type ProjectRepository,
  type StudioDocument,
} from '@katib/core'
import { exportDocument } from '@katib/core/textExports'
import { LONG_VIDEO_BRIEF_PROFILE } from '@katib/packs'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'
import { lazyViewReady } from '@/testLazyReady'
import { EditorPage } from '../EditorPage'
import { RUNTIME_TARGET_SHOW, runtimeTargetHome } from '../RuntimeTargetPointer'

/**
 * The Brief node (ADR 0026, re-homed to the PROJECT by ADR 0037 §1), driven the way a
 * writer drives it: mount the real editor page, make a YouTube video project, click the
 * tree's Brief row, then only touch the DOM.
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
  // jsdom implements no `scrollIntoView` at all, and the runtime-target pointer reveals
  // a row that really is below the fold of a scrolling panel. The same stub the other
  // reveal tests use (`MaterialsUsage`, `paceRoute`).
  Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', {
    configurable: true,
    value: () => {},
  })
})

afterEach(() => {
  act(() => root?.unmount())
  root = null
  host?.remove()
  host = null
  latest = null
  vi.unstubAllGlobals()
  delete (HTMLElement.prototype as { scrollIntoView?: unknown }).scrollIntoView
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

function activeProject(): Project {
  const doc = studio().activeDocument
  if (!doc) throw new Error('no open document')
  const id = doc.projectId ?? 'default'
  const project = studio().projects.find((candidate) => candidate.id === id)
  if (!project) throw new Error('no active project')
  return project
}

async function mount(documents: DocumentRepository, projects: ProjectRepository) {
  function Probe() { latest = useStudio(); return null }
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
  // One turn for the provider's own async load (the library list, the projects, and
  // the brief's read-forward) before anything is asserted about the tree.
  await act(async () => {
    await Promise.resolve()
  })
}

async function openBrief() {
  await mount(new MemoryDocuments(), new MemoryProjects())
  await act(async () => { await studio().createProjectOfType('project.long-video') })
  act(() => treeRow('Brief').click())
  // The project views are fetched the first time one opens (ADR 0129); wait for it.
  await lazyViewReady(() => host, '.br-view')
}

describe('the Brief node (ADR 0026)', () => {
  it('opens from the project tree, named — with no generated "For the whole job" sentence (re-grounded 2026-08-21)', async () => {
    await openBrief()
    expect(q('.br-head__title').textContent).toBe('Brief')
    // No surveyed tool prints a generated context sentence (project bar and tree
    // already name where you are) — research/view-headers-and-standing-explainers.md.
    // The header keeps only the "How this works" link and the runtime-target pointer.
    expect(q('.br-head__meta').textContent).not.toContain('YouTube video')
    expect(q('.br-head__meta').textContent).not.toContain('the whole job')
    // HelpLink renders nothing outside a HelpLinkProvider (`shared/helpLink.tsx`),
    // which this page-level mount does not supply — its wiring is `AppShell`'s job and
    // is verified there. What matters here is the header prints no generated sentence.
    // The project's own title is still ambient — the project bar names it, unchanged
    // by this pass — so nothing the writer needs to know is actually lost.
    expect(host?.textContent).toContain('YouTube video')
    // The page's own name takes the ONE page-title role (type.css: "exactly one size
    // for it"); the strapline underneath is chrome, not the page's name.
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

  it('writes what the writer types onto the PROJECT, keyed by the pack’s field id', async () => {
    await openBrief()
    setValue(q<HTMLTextAreaElement>('#br-key-message'), 'Nuclear power is boring.')
    setValue(q<HTMLInputElement>('#br-call-to-action'), 'Read the report.')
    expect(studio().projectBrief.fields).toEqual({
      'key-message': 'Nuclear power is boring.',
      'call-to-action': 'Read the report.',
    })
    // On the project record itself, and NOT on the document (ADR 0037 §1).
    expect(projectBriefOf(activeProject())?.fields['key-message']).toBe('Nuclear power is boring.')
    expect(studio().activeDocument?.brief).toBeUndefined()
  })

  it('leaves no residue on a project nobody has briefed', async () => {
    await openBrief()
    expect(projectBriefOf(activeProject())).toBeNull()
    const field = q<HTMLTextAreaElement>('#br-angle')
    setValue(field, 'A way in')
    expect(projectBriefOf(activeProject())?.fields).toEqual({ angle: 'A way in' })
    // A brief filled in and cleared again is an EMPTY record rather than no record:
    // "cleared" and "never written" have to stay different answers, or a cleared brief
    // would silently come back from a document it was read forward from.
    setValue(field, '')
    expect(projectBriefOf(activeProject())?.fields).toEqual({})
  })

  it('is never a gate: ⌘Z in a field undoes the brief, and the script is untouched', async () => {
    await openBrief()
    setValue(q<HTMLTextAreaElement>('#br-key-message'), 'The one idea')
    const sectionsBefore = studio().activeDocument?.sections
    act(() => studio().undo())
    // The hazard ADR 0024 named, answered rather than re-argued: the project half rides
    // the same edit ledger, so ⌘Z in the brief undoes THE BRIEF.
    expect(studio().projectBrief.fields['key-message']).toBeUndefined()
    expect(studio().activeDocument?.sections).toEqual(sectionsBefore)
  })

  it('pins the one idea to the promise strip, live, beside the title and the hook', async () => {
    await openBrief()
    setValue(q<HTMLTextAreaElement>('#br-key-message'), 'Nuclear power is boring.')
    expect(q('.promise-strip__idea').textContent).toContain('Nuclear power is boring.')
    // It says where it comes from, in the field, rather than leaving it to be found.
    expect(q('#br-key-message-help').textContent).toContain('promise strip')
  })

  /* ---- the runtime target's pointer (F6, C-051; ADR 0050 §6b) ---------------- */

  /**
   * The Brief is where the run's writer looked FIRST for how long the video should be,
   * and it is deliberately not there: a brief belongs to the whole job, a runtime goal
   * to one script (ADR 0013, ADR 0037 §1). So the page says where it is.
   */
  it('says where the runtime target lives, in the header rather than as a field', async () => {
    await openBrief()
    const notes = all<HTMLElement>('.br-head__blurb').map((el) => el.textContent ?? '')
    expect(notes.some((text) => text.includes(runtimeTargetHome("script")))).toBe(true)
    // Chrome, not content: it is in the header, and the pack's field list is untouched
    // — ADR 0026's fields are pack DATA and this adds none.
    expect(all('.br-fields .ed-link')).toHaveLength(0)
    expect(all('.br-field')).toHaveLength(LONG_VIDEO_BRIEF_PROFILE.fields.length)
  })

  it('TAKES the writer to the row — it opens the dock and puts the keyboard in the field', async () => {
    await openBrief()
    // Put the studio in the exact state the defect describes: the fact's home not on
    // screen at all. That absence is the positive control — jsdom will happily focus an
    // element inside a hidden container, so "focus landed" alone would prove nothing.
    act(() => q<HTMLButtonElement>('[aria-label="Hide properties"]').click())
    expect(all('#ed-insp-target-minutes')).toHaveLength(0)

    const pointer = all<HTMLButtonElement>('.br-head__blurb .ed-link').find(
      (button) => button.textContent?.trim() === RUNTIME_TARGET_SHOW,
    )
    if (!pointer) throw new Error('no runtime-target pointer on the Brief')
    act(() => pointer.click())

    const field = q<HTMLInputElement>('#ed-insp-target-minutes')
    expect(window.document.activeElement).toBe(field)
    // On the Inspector tab, which is where that row lives — not merely "the dock is open".
    expect(
      q('[role="tablist"][aria-label="Properties"] [role="tab"][aria-selected="true"]').textContent,
    ).toBe('Inspector')
    // And the writer is still on the Brief: a pointer reveals a fact, it does not
    // navigate away (ADR 0050 §2's rule, applied here).
    expect(all('.br-view')).toHaveLength(1)
  })

  it('never travels into a content export — a brief is not the manuscript', async () => {
    await openBrief()
    setValue(q<HTMLTextAreaElement>('#br-key-message'), 'Nuclear power is boring.')
    const exported = exportDocument(studio().activeDocument!, 'export.markdown')
    expect(exported.content).not.toContain('Nuclear power is boring.')
  })

  /* ---- the migration (ADR 0037 §1) ------------------------------------------ */

  /**
   * A project exactly as the shipped build left it: typed, holding one Script, and the
   * brief on the DOCUMENT. This is what is on the writer's disk when N8 arrives, and
   * both tests below start from it rather than from anything this phase wrote.
   */
  async function openOlderProject() {
    const documents = new MemoryDocuments()
    const projects = new MemoryProjects()
    projects.items.set('p1', {
      id: 'p1',
      title: 'Why Chernobyl Exploded',
      createdAt: '2026-08-16T00:00:00.000Z',
      updatedAt: '2026-08-16T00:00:00.000Z',
      documentIds: ['d1'],
      sharedMaterials: [],
      metadata: { projectTypeId: 'project.long-video' },
    })
    documents.docs.set('d1', {
      id: 'd1',
      title: 'Script',
      formatId: 'format.long-video',
      status: 'draft',
      projectId: 'p1',
      sections: [{ id: 's1', title: 'Hook', body: 'Reactor four.' }],
      brief: { fields: { 'key-message': 'Written before the move' } },
      createdAt: '2026-08-16T00:00:00.000Z',
      updatedAt: '2026-08-16T00:00:00.000Z',
    })
    await mount(documents, projects)
    await act(async () => { await studio().openDocument('d1') })
    await act(async () => {})
    act(() => treeRow('Brief').click())
    // The project views are fetched the first time one opens (ADR 0129); wait for it.
    await lazyViewReady(() => host, '.br-view')
    return { documents, projects }
  }

  it('reads forward from a document written before the brief moved up', async () => {
    await openOlderProject()
    expect(q<HTMLTextAreaElement>('#br-key-message').value).toBe('Written before the move')
    // And nothing was written to do it: a project whose Brief is only LOOKED at is
    // never touched on disk, exactly as ADR 0023 promised for the project TYPE.
    expect(projectBriefOf(activeProject())).toBeNull()
  })

  it('the first keystroke LIFTS what was already there, so nothing is lost', async () => {
    await openOlderProject()
    setValue(q<HTMLInputElement>('#br-call-to-action'), 'Read the report.')
    expect(projectBriefOf(activeProject())?.fields).toEqual({
      'key-message': 'Written before the move',
      'call-to-action': 'Read the report.',
    })
    // The document's own key is left exactly where it was: inert, and one deletion
    // away from undoing the whole move.
    expect(briefOf(studio().activeDocument!).fields).toEqual({
      'key-message': 'Written before the move',
    })
  })
})

/**
 * THE CLOSED-CHOICE FIELD (ADR 0192) — driven the way a writer drives it, in a Campaign
 * project, because that is the only kind of project that asks it.
 *
 * The set itself and its agreement with the craft side are guarded in
 * `app/readerAwareness.test.ts`. What is only true once something RENDERS is here: that
 * the field is a real radio group, that "not decided yet" is reachable again after a
 * choice, and that nothing is stored until the writer chooses.
 */
describe('a closed choice on the brief (ADR 0192)', () => {
  async function openCampaignBrief() {
    await mount(new MemoryDocuments(), new MemoryProjects())
    await act(async () => { await studio().createProjectOfType('project.campaign') })
    act(() => treeRow('Brief').click())
    // The project views are fetched the first time one opens (ADR 0129); wait for it.
    await lazyViewReady(() => host, '.br-view')
  }

  function rungs(field: string): HTMLInputElement[] {
    return all<HTMLInputElement>(`input[type="radio"][name="br-${field}"]`)
  }

  it('offers the five rungs and the empty answer, as one real radio group', async () => {
    await openCampaignBrief()
    const inputs = rungs('reader-awareness')
    // Five stages plus "not decided yet" — and they are native radios, which is what
    // gives the group arrow keys for free (ADR 0044's finding 2).
    expect(inputs).toHaveLength(6)
    expect(inputs.every((input) => input.type === 'radio')).toBe(true)
    expect(new Set(inputs.map((input) => input.name)).size).toBe(1)
    expect(host?.textContent).toContain('Not decided yet')
    expect(host?.textContent).toContain('They feel it, but do not know anything exists that would fix it.')
    // The group is named by the field's own title rather than a second label. Reached
    // through THIS field's own inputs: the brief has carried more than one closed choice
    // since ADR 0192, and three since ADR 0226, so "the first list on the page" would be
    // asking a different field's question.
    expect(inputs[0]?.closest('.br-choices')?.getAttribute('aria-labelledby')).toBe(
      'br-reader-awareness-label',
    )
  })

  it('stores nothing until a rung is chosen, then stores the id and not the words', async () => {
    await openCampaignBrief()
    expect(rungs('reader-awareness')[0]?.checked).toBe(true)
    expect(projectBriefOf(activeProject())).toBeNull()

    act(() => rungs('reader-awareness')[2]?.click())
    expect(projectBriefOf(activeProject())?.fields).toEqual({ 'reader-awareness': 'problem-aware' })
  })

  it('lets the writer take it back — the empty answer is a real answer', async () => {
    await openCampaignBrief()
    act(() => rungs('market-sophistication')[3]?.click())
    expect(projectBriefOf(activeProject())?.fields['market-sophistication']).toBe('new-mechanism')
    act(() => rungs('market-sophistication')[0]?.click())
    // Cleared, and residue-free: the key is gone rather than holding an empty string.
    expect(projectBriefOf(activeProject())?.fields['market-sophistication']).toBeUndefined()
  })

  it('selects nothing at all for a rung stored by a later build', async () => {
    await openCampaignBrief()
    act(() => {
      studio().editProjectBrief((brief) => ({
        fields: { ...brief.fields, 'reader-awareness': 'a-rung-from-a-later-build' },
      }))
    })
    const inputs = rungs('reader-awareness')
    expect(inputs[0]?.checked).toBe(true)
    expect(inputs.filter((input) => input.checked)).toHaveLength(1)
  })
})

/**
 * THE ONE AIM, AND THE BRIEF READ BACK (ADR 0226) — both driven the way a writer drives
 * them, and both checked on the campaign AND on the video, because the whole claim is
 * that they belong to the campaign profile and not to the studio (ADR 0222 §7).
 *
 * The set of three and its rule are the IPA's, guarded as data in
 * `app/readerAwareness.test.ts`. What is only true once something RENDERS is here.
 */
describe('the brief cut to one aim, and read back (ADR 0226)', () => {
  const READ_BACK = 'You want more people booking the clinic, not more people knowing it.'

  async function openCampaignBrief() {
    await mount(new MemoryDocuments(), new MemoryProjects())
    await act(async () => { await studio().createProjectOfType('project.campaign') })
    act(() => treeRow('Brief').click())
    // The project views are fetched the first time one opens (ADR 0129); wait for it.
    await lazyViewReady(() => host, '.br-view')
  }

  const aims = () => all<HTMLInputElement>('input[type="radio"][name="br-objective"]')
  const mark = () => all<HTMLElement>('.br-readback__mark')
  const confirmButton = () => all<HTMLButtonElement>('.br-readback__confirm')

  it('asks the objective as three aims and an empty row, not as a box to fill', async () => {
    await openCampaignBrief()
    const inputs = aims()
    expect(inputs).toHaveLength(4)
    expect(inputs.every((input) => input.type === 'radio')).toBe(true)
    // The guide's own three, in the guide's own order — the studio composed none of them.
    const labels = [...(host?.querySelectorAll<HTMLElement>('.br-choice__name') ?? [])].map(
      (el) => el.textContent,
    )
    expect(labels).toContain('Acquire new customers')
    expect(labels).toContain('Upsell existing ones')
    expect(labels).toContain('Increase purchase frequency')
    // A closed choice is never a text box, so there is no objective input left to type in.
    expect(all('#br-objective')).toHaveLength(0)
  })

  it('pins the chosen aim beside the one idea, live, and stores the id', async () => {
    await openCampaignBrief()
    expect(all('.promise-strip__aim')).toHaveLength(0)
    act(() => aims()[1]?.click())
    expect(projectBriefOf(activeProject())?.fields['objective']).toBe('acquire')
    expect(q('.promise-strip__aim').textContent).toContain('Acquire new customers')
    // Taking it back takes the pin down: the empty row is a real answer here too.
    act(() => aims()[0]?.click())
    expect(all('.promise-strip__aim')).toHaveLength(0)
  })

  it('offers the confirm control only once the read-back has words in it', async () => {
    await openCampaignBrief()
    expect(confirmButton()).toHaveLength(0)
    expect(mark()).toHaveLength(0)
    setValue(q<HTMLTextAreaElement>('#br-read-back'), READ_BACK)
    expect(confirmButton()).toHaveLength(1)
    expect(confirmButton()[0]?.textContent).toBe('Mark confirmed')
  })

  it('writes a dated fact in WORDS, on the project beside the brief', async () => {
    await openCampaignBrief()
    setValue(q<HTMLTextAreaElement>('#br-read-back'), READ_BACK)
    act(() => confirmButton()[0]?.click())

    // The word carries the state, not a colour and not an icon (WCAG 1.4.1).
    expect(mark()).toHaveLength(1)
    expect(mark()[0]?.textContent).toMatch(/^Confirmed on \S/)
    expect(confirmButton()).toHaveLength(0)
    // The fact itself is the PROJECT'S, dated today, carrying the words it was given for
    // — not a brief field, which could not hold a date at all.
    const now = new Date()
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
    expect(readBackConfirmationOf(activeProject())).toEqual({ on: today, text: READ_BACK })
    expect(projectBriefOf(activeProject())?.fields['read-back']).toBe(READ_BACK)
  })

  it('takes the mark down when the words move, and ⌘Z puts both back', async () => {
    await openCampaignBrief()
    const field = q<HTMLTextAreaElement>('#br-read-back')
    setValue(field, READ_BACK)
    act(() => confirmButton()[0]?.click())
    expect(mark()).toHaveLength(1)

    setValue(field, `${READ_BACK} And fast.`)
    // Nothing was cleared: the mark simply stops standing, because it was given for
    // particular words. What the writer sees is the button again.
    expect(mark()).toHaveLength(0)
    expect(confirmButton()).toHaveLength(1)

    act(() => studio().undo())
    expect(q<HTMLTextAreaElement>('#br-read-back').value).toBe(READ_BACK)
    expect(mark()).toHaveLength(1)
  })

  it('shows a video brief neither of them — both are the campaign profile’s', async () => {
    await openBrief()
    expect(aims()).toHaveLength(0)
    expect(all('#br-read-back')).toHaveLength(0)
    expect(confirmButton()).toHaveLength(0)
    expect(all('.promise-strip__aim')).toHaveLength(0)
    // The video's own four lines are exactly what they were.
    expect(all('.br-field')).toHaveLength(LONG_VIDEO_BRIEF_PROFILE.fields.length)
  })
})
