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
import { createBrowserStorage } from '@/shared/persistence/studioStorage'
import { lazyViewReady } from '@/testLazyReady'
import { EditorPage } from './EditorPage'

/**
 * THE SEQUENCE (ADR 0205), driven the way a writer drives it: mount the real editor
 * page, make a campaign, add two emails to it, and then only touch the DOM.
 *
 * What is proved here and nowhere else is the SEAM — that the view is reading the
 * project's own document order, that the pack's `stepFormatIds` is what decides which
 * documents are steps, and that a gap typed into a document that is not the open one
 * comes back. The derivation itself is proved in core (`sequence.test.ts`).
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
        // The real adapters carry this for the same reason (ADR 0205): the Sequence
        // view draws a whole job without loading every body.
        ...(doc.sequenceStep === undefined ? {} : { sequenceStep: doc.sequenceStep }),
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

function treeRow(label: string): HTMLElement {
  const row = [...(host?.querySelectorAll<HTMLElement>('[role="treeitem"]') ?? [])].find(
    (el) => el.querySelector('.pt-label')?.textContent === label,
  )
  if (!row) throw new Error(`tree row "${label}" not found`)
  return row
}

function steps(): HTMLElement[] {
  return [...(host?.querySelectorAll<HTMLElement>('.sq-step') ?? [])]
}

function gapField(step: HTMLElement): HTMLInputElement | null {
  return step.querySelector<HTMLInputElement>('.sq-field__days')
}

/** The derived day, or null where no gap above it has been set. */
function dayLabel(step: HTMLElement): string | null {
  return step.querySelector('.sq-step__day')?.textContent ?? null
}

async function settle(): Promise<void> {
  await act(async () => {
    await Promise.resolve()
  })
}

/** Type into a controlled field the way a person does — through the prototype setter,
 * which is what React's own value tracker watches (setting `.value` directly is not).
 * The same idiom `ProjectNaming.integration.test.tsx` already uses. */
function type(input: HTMLInputElement, value: string): void {
  act(() => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(input, value)
    input.dispatchEvent(new Event('input', { bubbles: true }))
  })
}

async function openCampaign(emails: number): Promise<void> {
  function Probe() {
    latest = useStudio()
    return null
  }
  host = window.document.createElement('div')
  window.document.body.append(host)
  root = createRoot(host)
  act(() => {
    root?.render(
      <StudioProvider storage={createBrowserStorage({ documents: new MemoryDocuments(), projects: new MemoryProjects() })}>
        <Probe />
        <EditorPage />
      </StudioProvider>,
    )
  })
  await settle()
  await act(async () => {
    await studio().createProjectOfType('project.campaign')
  })
  await settle()
  const projectId = studio().activeProject?.id
  if (!projectId) throw new Error('the campaign did not open')
  for (let i = 0; i < emails; i += 1) {
    await act(async () => {
      await studio().createDocument('format.newsletter', projectId)
    })
    await settle()
  }
  act(() => treeRow('Sequence').click())
  await settle()
  // The project views are fetched the first time one opens (ADR 0129); wait for it to mount.
  await lazyViewReady(() => host, '.sq-view')
}

describe('a campaign carries the order its emails are read in', () => {
  it('counts only the documents the pack calls steps — the Message is not one', async () => {
    await openCampaign(2)
    expect(steps()).toHaveLength(2)
    // The campaign's own Message is in the job and is not in this list: the profile
    // names `format.newsletter` and nothing else (`sequenceProfiles.ts`).
    expect(steps().map((step) => step.querySelector('.sq-step__title')?.textContent)).toEqual([
      'Untitled Newsletter',
      'Newsletter 2',
    ])
  })

  it('asks the first one for no gap, because nothing comes before it', async () => {
    await openCampaign(2)
    const [first, second] = steps()
    expect(gapField(first!)).toBeNull()
    // And "Day 0" beside it is what says so, rather than a sentence explaining it.
    expect(dayLabel(first!)).toBe('Day 0')
    expect(gapField(second!)).not.toBeNull()
  })

  it('counts the day from the gaps the writer sets, and says nothing before they do', async () => {
    await openCampaign(2)
    // Day 0 is known from the start — it is the first step, not a guess.
    expect(dayLabel(steps()[0]!)).toBe('Day 0')
    expect(dayLabel(steps()[1]!)).toBeNull()

    type(gapField(steps()[1]!)!, '3')
    await settle()
    expect(dayLabel(steps()[1]!)).toBe('Day 3')
  })

  it('keeps a reason typed on an email that is not the one open', async () => {
    await openCampaign(2)
    const reason = steps()[1]!.querySelector<HTMLInputElement>('.sq-field__reason')!
    type(reason, 'The proof')
    await settle()
    expect(
      steps()[1]!.querySelector<HTMLInputElement>('.sq-field__reason')!.value,
    ).toBe('The proof')
  })

  it('keeps every letter typed before the one ahead of it is saved', async () => {
    await openCampaign(2)
    const reason = () => steps()[1]!.querySelector<HTMLInputElement>('.sq-field__reason')!
    // Each letter goes after what the field shows, as a key press does.
    for (const letter of 'The proof') type(reason(), reason().value + letter)
    expect(reason().value).toBe('The proof')
    await settle()
    expect(reason().value).toBe('The proof')
  })

  it('isolates the writer\'s own words, so Arabic reads right-to-left in English chrome', async () => {
    await openCampaign(2)
    // The studio's own shipped isolate (`Bidi` -> `<bdi class="isolate-auto">`), not a
    // second mechanism: the chrome around a step stays English (FR-U216) and the
    // document's own title keeps its own direction.
    const title = steps()[0]!.querySelector('.sq-step__title')!
    expect(title.tagName).toBe('BDI')
    expect(title.className).toContain('isolate-auto')
    // And the reason the writer types is direction-agnostic at the field itself.
    expect(
      steps()[0]!.querySelector<HTMLInputElement>('.sq-field__reason')!.getAttribute('dir'),
    ).toBe('auto')
  })

  it('says so plainly when the campaign has no emails in it yet', async () => {
    await openCampaign(0)
    expect(host?.querySelector('.sq-empty')?.textContent).toBe(
      'No emails yet — File > Add document starts one.',
    )
  })
})
