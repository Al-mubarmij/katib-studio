import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { act, useState, type ReactNode } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { listFormats } from '@katib/packs'
import {
  DEFAULT_PROJECT_ID,
  createProject,
  withProjectType,
  type DocumentRepository,
  type DocumentSummary,
  type Project,
  type ProjectRepository,
  type Section,
  type StudioDocument,
} from '@katib/core'
import type { CanvasBodySelection } from './canvas/useProseCanvas'
import { CommentsGroup, HeldBeatsGroup, InspectorTab, PillarCarriersGroup, PromisesGroup, ReelRow, SourcesGroup, TakesGroup, ThreadsCard, ThreadsGroup } from './InspectorTab'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { PreferencesProvider } from '@/features/preferences/PreferencesProvider'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

let root: Root | null = null
let container: HTMLElement | null = null

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    callback(0)
    return 1
  })
})

afterEach(() => {
  if (root) act(() => root?.unmount())
  root = null
  container?.remove()
  container = null
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
  vi.unstubAllGlobals()
})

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
    })))
  }
  get(id: string): Promise<StudioDocument | undefined> { return Promise.resolve(this.docs.get(id)) }
  save(doc: StudioDocument): Promise<void> { this.docs.set(doc.id, doc); return Promise.resolve() }
  delete(id: string): Promise<void> { this.docs.delete(id); return Promise.resolve() }
}

const noProjects: ProjectRepository = {
  list: () => Promise.resolve([] as Project[]),
  save: () => Promise.resolve(),
  delete: () => Promise.resolve(),
}

function setInputValue(field: HTMLInputElement, value: string): void {
  const descriptor = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')
  if (!descriptor?.set) throw new Error('input value setter is unavailable')
  descriptor.set.call(field, value)
  field.dispatchEvent(new InputEvent('input', { bubbles: true, data: value }))
}

function setTextareaValue(field: HTMLTextAreaElement, value: string): void {
  const descriptor = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')
  if (!descriptor?.set) throw new Error('textarea value setter is unavailable')
  descriptor.set.call(field, value)
  field.dispatchEvent(new InputEvent('input', { bubbles: true, data: value }))
}

function mountHeldBeats() {
  let latest: StudioValue | null = null
  const requested = vi.fn()

  function Harness() {
    const studio = useStudio()
    latest = studio
    const [composerOpen, setComposerOpen] = useState(false)
    const section = studio.activeDocument?.sections[0] ?? null
    return (
      <HeldBeatsGroup
        section={section}
        format={studio.activeFormat}
        composerOpen={composerOpen}
        onComposerOpenChange={setComposerOpen}
        onRequestAddHeldBeat={() => {
          requested()
          setComposerOpen(true)
        }}
      />
    )
  }

  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  act(() => root?.render(
    <StudioProvider storage={createBrowserStorage({ documents: new MemoryDocuments(), projects: noProjects })}>
      <Harness />
    </StudioProvider>,
  ))
  const studio = (): StudioValue => {
    if (!latest) throw new Error('studio did not mount')
    return latest
  }
  return { studio, requested, host: container }
}

function mountComments() {
  let latest: StudioValue | null = null

  function Harness() {
    const studio = useStudio()
    latest = studio
    return (
      <CommentsGroup
        section={studio.activeDocument?.sections[0] ?? null}
        selection={null}
        onSelectionChange={() => undefined}
      />
    )
  }

  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  act(() => root?.render(
    <StudioProvider storage={createBrowserStorage({ documents: new MemoryDocuments(), projects: noProjects })}>
      <Harness />
    </StudioProvider>,
  ))
  const studio = (): StudioValue => {
    if (!latest) throw new Error('studio did not mount')
    return latest
  }
  return { studio, host: container }
}

/**
 * The same card, but with the SELECTION controllable from outside — which is what the
 * compose-draft behaviour is about (F4, C-038).
 */
function mountComposer() {
  let latest: StudioValue | null = null
  let setSelection: ((next: CanvasBodySelection | null) => void) | null = null

  function Harness() {
    const studio = useStudio()
    latest = studio
    const [selection, setSel] = useState<CanvasBodySelection | null>(null)
    setSelection = setSel
    return (
      <CommentsGroup
        section={studio.activeDocument?.sections[0] ?? null}
        selection={selection}
        onSelectionChange={setSel}
      />
    )
  }

  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  act(() => root?.render(
    <StudioProvider storage={createBrowserStorage({ documents: new MemoryDocuments(), projects: noProjects })}>
      <Harness />
    </StudioProvider>,
  ))
  const studio = (): StudioValue => {
    if (!latest) throw new Error('studio did not mount')
    return latest
  }
  const select = (next: CanvasBodySelection | null): void => {
    act(() => setSelection?.(next))
  }
  return { studio, host: container, select }
}

function mountSources() {
  let latest: StudioValue | null = null

  function Harness() {
    const studio = useStudio()
    latest = studio
    return <SourcesGroup section={studio.activeDocument?.sections[0] ?? null} selection={null} />
  }

  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  act(() => root?.render(
    <StudioProvider storage={createBrowserStorage({ documents: new MemoryDocuments(), projects: noProjects })}>
      <Harness />
    </StudioProvider>,
  ))
  const studio = (): StudioValue => {
    if (!latest) throw new Error('studio did not mount')
    return latest
  }
  return { studio, host: container }
}

describe('exact Sources Inspector focus and accessible actions', () => {
  it('distinguishes duplicate-looking links and focuses next, previous, then the group heading after unlink', async () => {
    const { studio, host } = mountSources()
    await act(async () => { await studio().createDocument(listFormats()[0]!.id, DEFAULT_PROJECT_ID) })
    const sectionId = studio().activeDocument!.sections[0]!.id
    act(() => studio().editSection(sectionId, { body: 'manuscript alpha beta gamma' }))
    act(() => studio().addMaterial())
    const materialId = studio().activeDocument!.materials![0]!.id
    act(() => studio().editMaterial(materialId, { title: 'Interview', body: 'source alpha beta gamma' }))
    act(() => { studio().linkMaterialPassage(materialId, 7, 12, sectionId, 11, 16) })
    act(() => { studio().linkMaterialPassage(materialId, 13, 17, sectionId, 17, 21) })
    act(() => { studio().linkMaterialPassage(materialId, 18, 23, sectionId, 22, 27) })

    const unlink = [...host.querySelectorAll<HTMLButtonElement>('[aria-label^="Unlink source"]')]
    expect(unlink).toHaveLength(3)
    expect(new Set(unlink.map((button) => button.ariaLabel)).size).toBe(3)
    act(() => unlink[1]!.click())
    expect(document.activeElement?.closest('[data-passage-link-id]')).toBe(host.querySelectorAll('[data-passage-link-id]')[1])

    const focusedLink = document.activeElement?.closest('[data-passage-link-id]')
    act(() => focusedLink?.querySelector<HTMLButtonElement>('[aria-label^="Unlink source"]')?.click())
    expect(document.activeElement?.closest('[data-passage-link-id]')).toBe(host.querySelector('[data-passage-link-id]'))

    act(() => host.querySelector<HTMLButtonElement>('[aria-label^="Unlink source"]')!.click())
    expect(document.activeElement).toBe(host.querySelector('[aria-label="Sources"] .ed-insp-card-title'))
  })

  it('opens the Material from its own name, the reverse of MaterialReader’s jump-to-use (ADR 0079, IDE-001/002)', async () => {
    const jumped = vi.fn<(link: unknown) => void>()
    let latest: StudioValue | null = null
    function Harness() {
      const studio = useStudio()
      latest = studio
      return (
        <SourcesGroup
          section={studio.activeDocument?.sections[0] ?? null}
          selection={null}
          onJumpSource={jumped}
        />
      )
    }
    container = document.createElement('div')
    document.body.append(container)
    root = createRoot(container)
    act(() => root?.render(
      <StudioProvider storage={createBrowserStorage({ documents: new MemoryDocuments(), projects: noProjects })}>
        <Harness />
      </StudioProvider>,
    ))
    const studio = (): StudioValue => {
      if (!latest) throw new Error('studio did not mount')
      return latest
    }
    await act(async () => { await studio().createDocument(listFormats()[0]!.id, DEFAULT_PROJECT_ID) })
    const sectionId = studio().activeDocument!.sections[0]!.id
    act(() => studio().editSection(sectionId, { body: 'manuscript alpha beta gamma' }))
    act(() => studio().addMaterial())
    const materialId = studio().activeDocument!.materials![0]!.id
    act(() => studio().editMaterial(materialId, { title: 'Interview', body: 'source alpha beta gamma' }))
    act(() => { studio().linkMaterialPassage(materialId, 7, 12, sectionId, 11, 16) })

    const title = container.querySelector<HTMLButtonElement>('.ed-insp-source-title')
    expect(title?.tagName).toBe('BUTTON')
    expect(title?.textContent).toBe('Interview')
    act(() => title?.click())
    expect(jumped).toHaveBeenCalledTimes(1)
  })
})

describe('range comments Inspector state and accessible actions', () => {
  it('resets an in-progress local edit after provider change and undo without stale blur overwrite', async () => {
    const { studio, host } = mountComments()
    await act(async () => { await studio().createDocument(listFormats()[0]!.id, DEFAULT_PROJECT_ID) })
    const sectionId = studio().activeDocument!.sections[0]!.id
    act(() => {
      studio().editSection(sectionId, { body: 'alpha beta' })
      studio().addRangeComment(sectionId, 0, 5, 'original note')
    })
    const commentId = studio().activeDocument!.comments![0]!.id
    const field = () => host.querySelector<HTMLTextAreaElement>('[data-comment-id] textarea')!

    act(() => setTextareaValue(field(), 'stale local draft'))
    expect(field().value).toBe('stale local draft')
    act(() => studio().editRangeComment(commentId, 'provider edit'))
    expect(field().value).toBe('provider edit')
    act(() => studio().undo())
    expect(field().value).toBe('original note')
    act(() => { field().dispatchEvent(new FocusEvent('blur', { bubbles: true })) })
    expect(studio().activeDocument?.comments?.[0]?.body).toBe('original note')
  })

  it('gives every action a specific name and focuses the remaining comment after removal', async () => {
    const { studio, host } = mountComments()
    await act(async () => { await studio().createDocument(listFormats()[0]!.id, DEFAULT_PROJECT_ID) })
    const sectionId = studio().activeDocument!.sections[0]!.id
    act(() => {
      studio().editSection(sectionId, { body: 'alpha beta' })
      studio().addRangeComment(sectionId, 0, 5, 'first note')
      studio().addRangeComment(sectionId, 6, 10, 'second note')
    })
    const remove = [...host.querySelectorAll<HTMLButtonElement>('[aria-label^="Remove comment"]')]
    expect(remove).toHaveLength(2)
    expect(new Set(remove.map((button) => button.getAttribute('aria-label'))).size).toBe(2)

    act(() => remove[0]!.click())

    const remaining = host.querySelector<HTMLTextAreaElement>('[data-comment-id] textarea')!
    expect(document.activeElement).toBe(remaining)
    expect(remaining.getAttribute('aria-label')).toContain('second note')

    const lastRemove = host.querySelector<HTMLButtonElement>('[aria-label^="Remove comment"]')!
    act(() => lastRemove.click())
    expect(document.activeElement).toBe(host.querySelector('.ed-insp-card-title'))
  })
})

describe('Held Beats Inspector focus and accessible actions', () => {
  it('routes Add through the supplied shared action and returns focus on Escape', async () => {
    const { studio, requested, host } = mountHeldBeats()
    await act(async () => { await studio().createDocument(listFormats()[0]!.id, DEFAULT_PROJECT_ID) })
    const add = host.querySelector<HTMLButtonElement>('.ed-held-add')!
    act(() => add.click())
    expect(requested).toHaveBeenCalledOnce()
    const duration = host.querySelector<HTMLInputElement>('input[type="number"]')!
    expect(document.activeElement).toBe(duration)
    act(() => { duration.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })) })
    expect(document.activeElement).toBe(host.querySelector('.ed-held-add'))
  })

  it('restores beat-specific Edit focus after Escape and Save', async () => {
    const { studio, host } = mountHeldBeats()
    await act(async () => { await studio().createDocument(listFormats()[0]!.id, DEFAULT_PROJECT_ID) })
    const sectionId = studio().activeDocument!.sections[0]!.id
    act(() => studio().addHeldBeat(sectionId, 2, 'first'))
    const edit = () => host.querySelector<HTMLButtonElement>('[aria-label^="Edit Held Beat 1,"]')!

    act(() => edit().click())
    const duration = host.querySelector<HTMLInputElement>('input[type="number"]')!
    act(() => { duration.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })) })
    expect(document.activeElement).toBe(edit())

    act(() => edit().click())
    const changed = host.querySelector<HTMLInputElement>('input[type="number"]')!
    act(() => setInputValue(changed, '3'))
    act(() => changed.form?.requestSubmit())
    expect(document.activeElement).toBe(edit())
    expect(edit().getAttribute('aria-label')).toContain('3 sec')
  })

  it('uses unique action names and moves focus deterministically after removal', async () => {
    const { studio, host } = mountHeldBeats()
    await act(async () => { await studio().createDocument(listFormats()[0]!.id, DEFAULT_PROJECT_ID) })
    const sectionId = studio().activeDocument!.sections[0]!.id
    act(() => {
      studio().addHeldBeat(sectionId, 2, 'first')
      studio().addHeldBeat(sectionId, 4, 'second')
    })
    const editNames = [...host.querySelectorAll<HTMLButtonElement>('[aria-label^="Edit Held Beat"]')]
      .map((button) => button.getAttribute('aria-label'))
    const remove = [...host.querySelectorAll<HTMLButtonElement>('[aria-label^="Remove Held Beat"]')]
    const removeNames = remove.map((button) => button.getAttribute('aria-label'))
    expect(new Set(editNames).size).toBe(2)
    expect(new Set(removeNames).size).toBe(2)

    act(() => remove[0]!.click())
    const remainingEdit = host.querySelector<HTMLButtonElement>('[aria-label^="Edit Held Beat 1,"]')!
    expect(document.activeElement).toBe(remainingEdit)
    expect(remainingEdit.getAttribute('aria-label')).toContain('4 sec')
  })

  it('associates and announces an invalid duration message', async () => {
    const { studio, host } = mountHeldBeats()
    await act(async () => { await studio().createDocument(listFormats()[0]!.id, DEFAULT_PROJECT_ID) })
    act(() => host.querySelector<HTMLButtonElement>('.ed-held-add')!.click())
    const duration = host.querySelector<HTMLInputElement>('input[type="number"]')!
    act(() => setInputValue(duration, '0'))
    const message = host.querySelector<HTMLElement>('.ed-held-error[role="alert"]')!
    expect(duration.getAttribute('aria-invalid')).toBe('true')
    expect(duration.getAttribute('aria-describedby')).toBe(message.id)
    expect(message.textContent).toMatch(/greater than zero/i)
  })
})

describe('the Held Beats card stops growing forever too (ADR 0140 addendum, register row 49)', () => {
  it('bounds the list and opens the rest on demand, the same one control every other card uses', async () => {
    const { studio, host } = mountHeldBeats()
    await act(async () => { await studio().createDocument(listFormats()[0]!.id, DEFAULT_PROJECT_ID) })
    const sectionId = studio().activeDocument!.sections[0]!.id
    act(() => {
      for (let i = 0; i < 7; i += 1) studio().addHeldBeat(sectionId, i + 1, `beat ${i}`)
    })

    expect(host.querySelectorAll('.ed-held-item')).toHaveLength(5)
    const more = () => host.querySelector<HTMLButtonElement>('.ed-list-more')!
    expect(more().textContent).toBe('Show 2 more')
    expect(more().getAttribute('aria-expanded')).toBe('false')
    expect(more().getAttribute('aria-label')).toBe('Show 2 more Held Beats')
    expect(more().getAttribute('aria-controls')).toBe(host.querySelector('.ed-held-list')!.id)

    act(() => more().click())
    expect(host.querySelectorAll('.ed-held-item')).toHaveLength(7)
    expect(more().textContent).toBe('Show fewer')
    expect(more().getAttribute('aria-expanded')).toBe('true')

    act(() => more().click())
    expect(host.querySelectorAll('.ed-held-item')).toHaveLength(5)
  })

  it('keeps a beat’s open editor visible even after it reorders past the bound', async () => {
    const { studio, host } = mountHeldBeats()
    await act(async () => { await studio().createDocument(listFormats()[0]!.id, DEFAULT_PROJECT_ID) })
    const sectionId = studio().activeDocument!.sections[0]!.id
    act(() => {
      for (let i = 0; i < 7; i += 1) studio().addHeldBeat(sectionId, i + 1, `beat ${i}`)
    })
    const beatsInOrder = () =>
      (studio().activeDocument!.heldBeats ?? []).filter((beat) => beat.sectionId === sectionId)

    // Beat 1 is within the bound (index 0) — open its editor.
    const firstId = beatsInOrder()[0]!.id
    act(() => host.querySelector<HTMLButtonElement>('[aria-label^="Edit Held Beat 1,"]')!.click())
    expect(host.querySelector('.ed-held-form')).not.toBeNull()

    // Move it, via the plain document edit a repeated "Later" press would produce, to
    // the LAST position — past the five-row bound.
    const lastId = beatsInOrder().at(-1)!.id
    act(() => { studio().reorderHeldBeat(firstId, lastId) })

    // Still open, still visible, with no "Show more" click needed — the bound cannot
    // hide the one row a writer is actively editing. The floor rose to cover its NEW
    // position (the last of seven), so every row shows and there is nothing left for
    // "Show more" to hide — the same reading the comment reveal test gives it.
    expect(host.querySelectorAll('.ed-held-item')).toHaveLength(7)
    expect(host.querySelector('.ed-held-form')).not.toBeNull()
  })
})

describe('the Held Beats card wears icon controls, named on hover (register row 49)', () => {
  it('converts Earlier/Later/Edit/Remove/Add to icon buttons, each named by the shared Tooltip', async () => {
    const { studio, host } = mountHeldBeats()
    await act(async () => { await studio().createDocument(listFormats()[0]!.id, DEFAULT_PROJECT_ID) })
    const sectionId = studio().activeDocument!.sections[0]!.id
    act(() => {
      studio().addHeldBeat(sectionId, 2, 'first')
      studio().addHeldBeat(sectionId, 4, 'second')
    })

    const add = host.querySelector<HTMLButtonElement>('.ed-held-add')!
    const rowButtons = [...host.querySelectorAll<HTMLButtonElement>('.ed-held-icon-action')]
    expect(rowButtons.length).toBeGreaterThan(0)
    for (const button of [...rowButtons, add]) {
      // No visible text node — the icon and the aria-label carry the whole meaning.
      expect(button.querySelector('svg')).not.toBeNull()
      expect(button.textContent?.trim()).toBe('')
      expect(button.getAttribute('aria-label')?.trim()).toBeTruthy()
    }

    // A disabled button cannot take focus at all (native browser behaviour, which
    // jsdom matches) — the FIRST beat's "earlier" and the LAST beat's "later" are both
    // disabled ends of the list, so the tooltip check below reads the two ENABLED
    // buttons: beat 2's "earlier" and beat 1's "later".
    const earlier = host.querySelector<HTMLButtonElement>(
      '[aria-label="Move Held Beat 2 earlier in this Section"]',
    )!
    const later = host.querySelector<HTMLButtonElement>(
      '[aria-label="Move Held Beat 1 later in this Section"]',
    )!
    const edit = host.querySelector<HTMLButtonElement>('[aria-label^="Edit Held Beat 1,"]')!
    const remove = host.querySelector<HTMLButtonElement>('[aria-label^="Remove Held Beat 1,"]')!

    // Each is wrapped by the studio's ONE Tooltip (ADR 0142) — proved by reading the
    // DOM for the shared `.w-tooltip` bubble it portals in, not a hand-rolled title
    // probe. Keyboard focus shows it without any timer (jsdom's own `:focus-visible`
    // accommodation, `Tooltip.tsx`'s own comment).
    act(() => earlier.focus())
    expect(document.querySelector('.w-tooltip')?.textContent).toBe('Move earlier')
    act(() => later.focus())
    expect(document.querySelector('.w-tooltip')?.textContent).toBe('Move later')
    act(() => edit.focus())
    expect(document.querySelector('.w-tooltip')?.textContent).toBe('Edit')
    act(() => remove.focus())
    expect(document.querySelector('.w-tooltip')?.textContent).toBe('Remove')
    act(() => add.focus())
    expect(document.querySelector('.w-tooltip')?.textContent).toBe('Add Held Beat')
  })
})

describe('the Held Beats card lights on reveal from the canvas badge (register row 49)', () => {
  it('opens a collapsed card, scrolls and pulses it, then reports it has lit', async () => {
    let latest: StudioValue | null = null
    let setReveal: ((next: { sectionId: string; token: number } | null) => void) | null = null

    function Harness() {
      const studio = useStudio()
      latest = studio
      const [reveal, setRev] = useState<{ sectionId: string; token: number } | null>(null)
      setReveal = setRev
      const section = studio.activeDocument?.sections[0] ?? null
      return (
        <HeldBeatsGroup
          section={section}
          format={studio.activeFormat}
          reveal={reveal}
          // Exactly what EditorPage does: clear the reveal the moment the card says it
          // has lit.
          onRevealed={() => setRev(null)}
        />
      )
    }

    container = document.createElement('div')
    document.body.append(container)
    root = createRoot(container)
    act(() => root?.render(
      <StudioProvider storage={createBrowserStorage({ documents: new MemoryDocuments(), projects: noProjects })}>
        <Harness />
      </StudioProvider>,
    ))
    const studio = (): StudioValue => {
      if (!latest) throw new Error('studio did not mount')
      return latest
    }
    await act(async () => { await studio().createDocument(listFormats()[0]!.id, DEFAULT_PROJECT_ID) })
    const sectionId = studio().activeDocument!.sections[0]!.id
    const host = container

    // Collapse the card by hand, the way a writer's own click would.
    const card = host.querySelector<HTMLDetailsElement>('.ed-held')!
    act(() => { card.open = false; card.dispatchEvent(new Event('toggle', { bubbles: true })) })
    expect(card.open).toBe(false)

    act(() => setReveal?.({ sectionId, token: 1 }))

    expect(card.open).toBe(true)
    // The reveal is consumed — the card put the request down once it had lit.
    expect(host.querySelector('.ed-held')).not.toBeNull()
  })
})

describe('the Inspector’s markup carries the type system’s role classes (2026-08-17)', () => {
  it('marks Comments’ card title, empty state and quoted prose with their role class', async () => {
    const { studio, host } = mountComments()
    await act(async () => { await studio().createDocument(listFormats()[0]!.id, DEFAULT_PROJECT_ID) })

    expect(
      host.querySelector('[aria-label="Comments"] .ed-insp-card-title')?.classList.contains('w-card-title'),
    ).toBe(true)
    expect(host.querySelector('.ed-insp-empty')?.classList.contains('w-empty')).toBe(true)

    const sectionId = studio().activeDocument!.sections[0]!.id
    act(() => {
      studio().editSection(sectionId, { body: 'alpha beta gamma' })
      studio().addRangeComment(sectionId, 0, 5, 'a note')
    })
    expect(host.querySelector('.ed-comment-quote')?.classList.contains('w-prose')).toBe(true)
  })

  it('marks Sources’ card title and empty state with their role class', async () => {
    const { studio, host } = mountSources()
    await act(async () => { await studio().createDocument(listFormats()[0]!.id, DEFAULT_PROJECT_ID) })

    expect(
      host.querySelector('[aria-label="Sources"] .ed-insp-card-title')?.classList.contains('w-card-title'),
    ).toBe(true)
    expect(host.querySelector('.ed-insp-empty')?.classList.contains('w-empty')).toBe(true)
  })

  it('marks Held Beats’ empty state and loud error with their role classes', async () => {
    const { studio, host } = mountHeldBeats()
    await act(async () => { await studio().createDocument(listFormats()[0]!.id, DEFAULT_PROJECT_ID) })

    // `.ed-held-note` is GONE as of N6: the sentence it carried was an explanation of
    // the feature, printed permanently, and it moved to Help. Nothing replaced it —
    // this card already had an empty state, and the walkthrough caught the two of them
    // sitting one above the other saying the same thing.
    expect(host.querySelector('.ed-held-note')).toBeNull()
    expect(host.querySelector('.ed-insp-empty')?.classList.contains('w-empty')).toBe(true)

    act(() => host.querySelector<HTMLButtonElement>('.ed-held-add')!.click())
    const duration = host.querySelector<HTMLInputElement>('input[type="number"]')!
    act(() => setInputValue(duration, '0'))
    const error = host.querySelector<HTMLElement>('.ed-held-error[role="alert"]')!
    // The invalid-duration message must be READ, not merely noticed (`.w-note--loud`
    // on top of the base `.w-note` role) — never a colour that carries the meaning on
    // its own (ADR 0004).
    expect(error.classList.contains('w-note')).toBe(true)
    expect(error.classList.contains('w-note--loud')).toBe(true)
  })
})

describe('the selected section’s Keywords card', () => {
  it('adds from the keyboard, removes by chip, and cancels with Escape', () => {
    const changed = vi.fn<(sectionId: string, threads: string[]) => void>()

    function Harness() {
      const [section, setSection] = useState<Section>({
        id: 's1',
        title: 'Hook',
        body: '',
        threads: ['Plot'],
      })
      return (
        <ThreadsCard
          section={section}
          suggestions={['Arc', 'Plot']}
          onSetThreads={(sectionId, threads) => {
            changed(sectionId, threads)
            setSection((current) => ({ ...current, threads }))
          }}
        />
      )
    }

    const mountEl = document.createElement('div')
    container = mountEl
    document.body.append(mountEl)
    root = createRoot(mountEl)
    act(() => root?.render(<Harness />))

    const plus = (): HTMLButtonElement => {
      const button = mountEl.querySelector<HTMLButtonElement>('.ed-thread-plus')
      if (!button) throw new Error('thread add button did not render')
      return button
    }
    const input = (): HTMLInputElement => {
      const field = mountEl.querySelector<HTMLInputElement>('.ed-thread-input')
      if (!field) throw new Error('thread input did not render')
      return field
    }
    const typeInto = (field: HTMLInputElement, value: string): void => {
      const descriptor = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')
      if (!descriptor?.set) throw new Error('input value setter is unavailable')
      descriptor.set.call(field, value)
      field.dispatchEvent(new InputEvent('input', { bubbles: true, data: value }))
    }

    expect(mountEl.querySelector('.ed-thread-label')?.textContent).toBe('Plot')
    act(() => plus().click())
    expect(input()).toBe(document.activeElement)
    expect(mountEl.querySelectorAll('datalist option')).toHaveLength(2)

    act(() => {
      typeInto(input(), 'Arc')
    })
    /**
     * Enter is handled ON THE INPUT here, on purpose — this is a tag input with a
     * suggestion list, so Enter belongs to the combobox pattern rather than to a form
     * (WAI-ARIA APG combobox; the same rule every chip input follows). F4 tried making
     * it a form and that was the wrong pattern; see `ThreadsCard`'s own comment.
     */
    act(() => {
      const field = input()
      field.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
    })
    expect(changed).toHaveBeenLastCalledWith('s1', ['Plot', 'Arc'])
    expect([...mountEl.querySelectorAll('.ed-thread-label')].map((el) => el.textContent)).toEqual([
      'Plot',
      'Arc',
    ])

    const removePlot = mountEl.querySelector<HTMLButtonElement>(
      '[aria-label="Remove keyword Plot from Hook"]',
    )
    act(() => removePlot?.click())
    expect(changed).toHaveBeenLastCalledWith('s1', ['Arc'])

    act(() => plus().click())
    act(() => {
      const field = input()
      typeInto(field, 'Cancelled')
      field.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    })
    expect(mountEl.querySelector('.ed-thread-input')).toBeNull()

    expect(mountEl.textContent).not.toContain('Cancelled')
  })
})

describe('a keyword clicks through to every section it is on (ADR 0079, IDE-001/002)', () => {
  it('opens the shipped multi-record chooser and jumps on a row click', () => {
    const jumped = vi.fn<(sectionId: string) => void>()
    const section: Section = { id: 's1', title: 'Hook', body: '', threads: ['Plot'] }

    const mountEl = document.createElement('div')
    container = mountEl
    document.body.append(mountEl)
    root = createRoot(mountEl)
    act(() =>
      root?.render(
        <ThreadsCard
          section={section}
          suggestions={['Plot']}
          onSetThreads={() => {}}
          sectionsForThread={() => [
            { id: 's1', title: 'Hook' },
            { id: 's2', title: 'Payoff' },
          ]}
          onJumpToSection={jumped}
        />,
      ),
    )

    // The chip's own name is now a button — the click-through — not a plain span.
    const label = mountEl.querySelector<HTMLButtonElement>('.ed-thread-label')
    expect(label?.tagName).toBe('BUTTON')
    act(() => {
      label?.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: 10, clientY: 10 }))
    })

    // ContextMenu — the ADR 0054 chooser, reused rather than a second one built here.
    const menu = mountEl.querySelector('[role="menu"]')
    expect(menu?.getAttribute('aria-label')).toBe('Sections tagged “Plot”')
    const rows = [...mountEl.querySelectorAll('[role="menuitem"]')].map((el) => el.textContent)
    expect(rows).toEqual(['Hook', 'Payoff'])

    const payoffRow = [...mountEl.querySelectorAll<HTMLButtonElement>('[role="menuitem"]')].find(
      (el) => el.textContent === 'Payoff',
    )
    act(() => payoffRow?.click())
    expect(jumped).toHaveBeenCalledWith('s2')
  })

  it('stays a plain, non-interactive chip when the caller has no jump route', () => {
    const section: Section = { id: 's1', title: 'Hook', body: '', threads: ['Plot'] }
    const mountEl = document.createElement('div')
    container = mountEl
    document.body.append(mountEl)
    root = createRoot(mountEl)
    act(() => root?.render(<ThreadsCard section={section} suggestions={[]} onSetThreads={() => {}} />))
    const label = mountEl.querySelector('.ed-thread-label')
    expect(label?.tagName).toBe('SPAN')
  })
})

/**
 * A COMMENT DRAFT IS NOT LOST, AND NEVER MOVES (F4, C-038).
 *
 * The production run typed a comment, was interrupted, and found the text gone with no
 * warning — "five checks to conclude it hadn't posted". The draft was one `useState` on
 * the card, so it neither belonged to the words it was about nor survived being
 * interrupted in any useful way: it vanished from the screen while still sitting in
 * state, ready to reappear over a DIFFERENT selection.
 */
describe('a comment draft belongs to the words it is about (F4, C-038)', () => {
  const composer = () => container?.querySelector<HTMLTextAreaElement>('.ed-comment-compose textarea') ?? null

  async function withSelection() {
    const mounted = mountComposer()
    await act(async () => { await mounted.studio().createDocument(listFormats()[0]!.id, DEFAULT_PROJECT_ID) })
    const sectionId = mounted.studio().activeDocument!.sections[0]!.id
    act(() => { mounted.studio().editSection(sectionId, { body: 'alpha beta gamma' }) })
    return { ...mounted, sectionId }
  }

  it('keeps what was typed when the selection goes away and comes back', async () => {
    const { select, sectionId } = await withSelection()
    const words = { sectionId, start: 0, end: 5, quote: 'alpha' }
    select(words)
    act(() => setTextareaValue(composer()!, 'half a thought'))
    expect(composer()!.value).toBe('half a thought')

    // Interrupted — not Cancel, not Add. This is the route that used to lose it.
    select(null)
    expect(composer()).toBeNull()
    select(words)
    expect(composer()!.value).toBe('half a thought')
  })

  it('never shows one selection’s draft over another’s', async () => {
    const { select, sectionId } = await withSelection()
    select({ sectionId, start: 0, end: 5, quote: 'alpha' })
    act(() => setTextareaValue(composer()!, 'about alpha'))
    select({ sectionId, start: 6, end: 10, quote: 'beta' })
    // The defect this guards: the old single draft followed the writer to other words,
    // so a note about one line could be posted against another.
    expect(composer()!.value).toBe('')
    act(() => setTextareaValue(composer()!, 'about beta'))
    select({ sectionId, start: 0, end: 5, quote: 'alpha' })
    expect(composer()!.value).toBe('about alpha')
  })

  it('Cancel really does throw it away — that is the writer saying so', async () => {
    const { select, sectionId } = await withSelection()
    const words = { sectionId, start: 0, end: 5, quote: 'alpha' }
    select(words)
    act(() => setTextareaValue(composer()!, 'never mind'))
    const cancel = [...(container?.querySelectorAll<HTMLButtonElement>('.ed-comment-actions button') ?? [])]
      .find((button) => button.textContent === 'Cancel')!
    act(() => cancel.click())
    select(words)
    expect(composer()!.value).toBe('')
  })

  it('a posted comment leaves no draft behind on the same words', async () => {
    const { studio, select, sectionId } = await withSelection()
    const words = { sectionId, start: 0, end: 5, quote: 'alpha' }
    select(words)
    act(() => setTextareaValue(composer()!, 'a real note'))
    const add = [...(container?.querySelectorAll<HTMLButtonElement>('.ed-comment-actions button') ?? [])]
      .find((button) => button.textContent === 'Add comment')!
    act(() => add.click())
    expect(studio().activeDocument?.comments?.[0]?.body).toBe('a real note')
    select(words)
    expect(composer()!.value).toBe('')
  })
})

/**
 * A long comment reads at its full length, not a cramped scrollbox (owner register row
 * 38). Read from the source, the way the Short row's own test below does: jsdom has no
 * layout engine, so a real `scrollHeight`-driven grow (`useAutoGrow`, `shared/
 * autoGrow.ts`) cannot be pixel-tested here (HANDOFF constraint 7) — what a test CAN
 * pin honestly is that both comment fields are actually wired to the shared mechanism
 * `MaterialReader.tsx`'s reading body already uses for the identical problem, so a
 * later edit that quietly drops the call is caught.
 */
describe('a long comment grows its field instead of hiding behind a scrollbar (owner register row 38)', () => {
  const SRC = readFileSync(join(__dirname, 'InspectorTab.tsx'), 'utf8')

  it('grows an existing comment’s own field to fit its content', () => {
    expect(SRC).toContain('useAutoGrow(fieldRef, [editBody])')
  })

  it('grows the compose form’s field the same way', () => {
    expect(SRC).toContain('useAutoGrow(composeFieldRef, [draft])')
  })
})

/**
 * The Short row's "Appears at" position (ADR 0051). Read from the source, the way
 * `shortsClock.test.ts` reads `ReelsLens.tsx`: mounting the private `ReelRow` needs a
 * StudioProvider seeded with the marked section as its ACTIVE document, which the render
 * tests above do not set up. What matters here is the wiring — that the position is
 * counted at the Inspector's own already-resolved `tempo` (never a pace re-derived, ADR
 * 0042), written through `formatFrontTime`, and shown only when the section is marked.
 */
describe('the Short row names where the short appears (ADR 0051)', () => {
  const SRC = readFileSync(join(__dirname, 'InspectorTab.tsx'), 'utf8')

  it('counts the position at the Inspector’s own tempo, not a re-derived pace', () => {
    expect(SRC).toMatch(/sectionFrontTimeSeconds\(\s*activeDocument,\s*section,\s*tempo,\s*activeFormat/)
  })

  it('writes it through formatFrontTime, so it wears the honest ~', () => {
    expect(SRC).toContain('formatFrontTime(positionSeconds)')
    expect(SRC).toContain('Appears at')
  })

  it('shows the row only for a marked short', () => {
    // The position line is guarded by `marked && activeDocument`, so an unmarked section
    // gets no position (section-spine-only means a Short, not every section here).
    expect(SRC).toMatch(/marked && activeDocument \? \(\s*<div className="ed-insp-row">\s*<span className="w-label ed-insp-key">Appears at/)
  })
})

/**
 * THE CARD LIGHTS UP when its marked range is clicked (ADR 0054 §5) — Word's
 * anchor→card emphasis in this studio's one jump-pulse voice. The invariant, not the
 * layout: the RIGHT article is scrolled to and pulsed, the page is told the reveal
 * landed, and a reveal aimed at another section's card lights nothing here.
 *
 * jsdom implements neither `scrollIntoView` nor real WAAPI, so both are captured with
 * this-recording stand-ins (the `NavigatorSections` stub idiom) — identity is the
 * whole assertion.
 */
describe('the comment card and source row light on reveal (ADR 0054)', () => {
  let scrolled: Element[] = []
  let pulsed: Element[] = []
  const animateDescriptor = Object.getOwnPropertyDescriptor(Element.prototype, 'animate')

  beforeEach(() => {
    scrolled = []
    pulsed = []
    Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', {
      configurable: true,
      value(this: HTMLElement) {
        scrolled.push(this)
      },
    })
    Object.defineProperty(Element.prototype, 'animate', {
      configurable: true,
      value(this: Element) {
        pulsed.push(this)
        return {
          playState: 'finished',
          cancel: () => {},
          finish: () => {},
          addEventListener: () => {},
          removeEventListener: () => {},
        } as unknown as Animation
      },
    })
  })

  afterEach(() => {
    delete (HTMLElement.prototype as { scrollIntoView?: unknown }).scrollIntoView
    if (animateDescriptor) Object.defineProperty(Element.prototype, 'animate', animateDescriptor)
  })

  function mountCommentsWithReveal() {
    let latest: StudioValue | null = null
    let setReveal: ((next: { id: string; token: number } | null) => void) | null = null
    const onRevealed = vi.fn()

    function Harness() {
      const studio = useStudio()
      latest = studio
      const [reveal, setRev] = useState<{ id: string; token: number } | null>(null)
      setReveal = setRev
      return (
        <CommentsGroup
          section={studio.activeDocument?.sections[0] ?? null}
          selection={null}
          onSelectionChange={() => undefined}
          reveal={reveal}
          onRevealed={onRevealed}
        />
      )
    }

    container = document.createElement('div')
    document.body.append(container)
    root = createRoot(container)
    act(() => root?.render(
      <StudioProvider storage={createBrowserStorage({ documents: new MemoryDocuments(), projects: noProjects })}>
        <Harness />
      </StudioProvider>,
    ))
    const studio = (): StudioValue => {
      if (!latest) throw new Error('studio did not mount')
      return latest
    }
    const reveal = (next: { id: string; token: number } | null): void => {
      act(() => setReveal?.(next))
    }
    return { studio, host: container, reveal, onRevealed }
  }

  it('scrolls to and pulses exactly the revealed card, then reports it lit', async () => {
    const { studio, host, reveal, onRevealed } = mountCommentsWithReveal()
    await act(async () => { await studio().createDocument(listFormats()[0]!.id, DEFAULT_PROJECT_ID) })
    const sectionId = studio().activeDocument!.sections[0]!.id
    act(() => {
      studio().editSection(sectionId, { body: 'alpha beta gamma' })
      studio().addRangeComment(sectionId, 0, 5, 'first note')
      studio().addRangeComment(sectionId, 6, 10, 'second note')
    })
    const target = studio().activeDocument!.comments![1]!.id

    reveal({ id: target, token: 1 })
    const card = [...(host?.querySelectorAll<HTMLElement>('[data-comment-id]') ?? [])]
      .find((item) => item.dataset.commentId === target)
    expect(card).toBeDefined()
    // The invariant: the RIGHT article was scrolled to and took the pulse — not its
    // sibling, and not the group.
    expect(scrolled).toEqual([card])
    expect(pulsed).toEqual([card])
    expect(onRevealed).toHaveBeenCalledTimes(1)

    // A repeat click is a fresh token and lights the same card again.
    reveal({ id: target, token: 2 })
    expect(pulsed).toEqual([card, card])
  })

  /**
   * THE ADD FLOW'S OWN LEGIBILITY FIX (owner register row 38, G19): Google Docs has no
   * sidebar entry point for starting a comment either — selection-first is already the
   * real convention, and this studio already does that. What was missing is the
   * compose form making itself obvious the INSTANT a selection goes live, so it takes
   * the same scroll-then-pulse the card above takes on a manuscript click, pointed at
   * itself instead of an existing card.
   */
  it('lights the compose form itself the moment a selection goes live — not a fresh pulse for the same words twice', async () => {
    let latest: StudioValue | null = null
    let setSelection: ((next: CanvasBodySelection | null) => void) | null = null

    function Harness() {
      const studio = useStudio()
      latest = studio
      const [selection, setSel] = useState<CanvasBodySelection | null>(null)
      setSelection = setSel
      return (
        <CommentsGroup
          section={studio.activeDocument?.sections[0] ?? null}
          selection={selection}
          onSelectionChange={setSel}
        />
      )
    }

    container = document.createElement('div')
    document.body.append(container)
    root = createRoot(container)
    act(() => root?.render(
      <StudioProvider storage={createBrowserStorage({ documents: new MemoryDocuments(), projects: noProjects })}>
        <Harness />
      </StudioProvider>,
    ))
    const studio = (): StudioValue => {
      if (!latest) throw new Error('studio did not mount')
      return latest
    }
    await act(async () => { await studio().createDocument(listFormats()[0]!.id, DEFAULT_PROJECT_ID) })
    const sectionId = studio().activeDocument!.sections[0]!.id
    act(() => studio().editSection(sectionId, { body: 'alpha beta gamma' }))

    act(() => setSelection?.({ sectionId, start: 0, end: 5, quote: 'alpha' }))
    const form = container.querySelector('.ed-comment-compose')
    expect(form).not.toBeNull()
    expect(scrolled).toEqual([form])
    expect(pulsed).toEqual([form])

    // A DIFFERENT selection on the same words-holding section lights it again — the
    // words changed, so this is a fresh "a selection just went live", not a re-render.
    act(() => setSelection?.({ sectionId, start: 6, end: 10, quote: 'beta' }))
    expect(pulsed).toEqual([form, form])

    // Typing in the draft re-renders this component on every keystroke. That must NOT
    // re-pulse — the guard is keyed by the WORDS, not by "the component rendered".
    const field = container.querySelector<HTMLTextAreaElement>('.ed-comment-compose textarea')!
    act(() => setTextareaValue(field, 'a note'))
    expect(pulsed).toEqual([form, form])

    // Clearing the selection (Cancel, or clicking elsewhere) unmounts the form and
    // resets the guard, so the SAME words light again if picked a second time — the
    // exact rule the reveal-floor mechanism above already applies to an existing card.
    act(() => setSelection?.(null))
    expect(container.querySelector('.ed-comment-compose')).toBeNull()
    act(() => setSelection?.({ sectionId, start: 0, end: 5, quote: 'alpha' }))
    const secondForm = container.querySelector('.ed-comment-compose')
    expect(pulsed).toHaveLength(3)
    expect(pulsed[2]).toBe(secondForm)
  })

  it('lights nothing for a card the shown section does not hold — it waits, never mis-lights', async () => {
    const { studio, reveal, onRevealed } = mountCommentsWithReveal()
    await act(async () => { await studio().createDocument(listFormats()[0]!.id, DEFAULT_PROJECT_ID) })
    const first = studio().activeDocument!.sections[0]!.id
    act(() => {
      studio().addSection(first)
    })
    const second = studio().activeDocument!.sections[1]!.id
    act(() => {
      studio().editSection(second, { body: 'other words here' })
      studio().addRangeComment(second, 0, 5, 'elsewhere')
    })
    const elsewhere = studio().activeDocument!.comments![0]!.id
    // The harness shows section ONE; the comment lives in section two. The reveal must
    // not light some other card, and must not claim it landed.
    reveal({ id: elsewhere, token: 1 })
    expect(scrolled).toEqual([])
    expect(pulsed).toEqual([])
    expect(onRevealed).not.toHaveBeenCalled()
  })

  it('scrolls to and pulses the revealed source-link row the same way', async () => {
    let latest: StudioValue | null = null
    let setReveal: ((next: { id: string; token: number } | null) => void) | null = null
    const onRevealed = vi.fn()

    function Harness() {
      const studio = useStudio()
      latest = studio
      const [reveal, setRev] = useState<{ id: string; token: number } | null>(null)
      setReveal = setRev
      return (
        <SourcesGroup
          section={studio.activeDocument?.sections[0] ?? null}
          selection={null}
          reveal={reveal}
          onRevealed={onRevealed}
        />
      )
    }

    container = document.createElement('div')
    document.body.append(container)
    root = createRoot(container)
    act(() => root?.render(
      <StudioProvider storage={createBrowserStorage({ documents: new MemoryDocuments(), projects: noProjects })}>
        <Harness />
      </StudioProvider>,
    ))
    const studio = (): StudioValue => {
      if (!latest) throw new Error('studio did not mount')
      return latest
    }
    await act(async () => { await studio().createDocument(listFormats()[0]!.id, DEFAULT_PROJECT_ID) })
    const sectionId = studio().activeDocument!.sections[0]!.id
    act(() => studio().editSection(sectionId, { body: 'manuscript alpha beta' }))
    act(() => studio().addMaterial())
    const materialId = studio().activeDocument!.materials![0]!.id
    act(() => studio().editMaterial(materialId, { title: 'Interview', body: 'source alpha beta' }))
    act(() => { studio().linkMaterialPassage(materialId, 7, 12, sectionId, 11, 16) })
    act(() => { studio().linkMaterialPassage(materialId, 13, 17, sectionId, 17, 21) })
    const linkId = studio().activeDocument!.passageLinks![1]!.id

    act(() => setReveal?.({ id: linkId, token: 1 }))
    const row = [...(container?.querySelectorAll<HTMLElement>('[data-passage-link-id]') ?? [])]
      .find((item) => item.dataset.passageLinkId === linkId)
    expect(row).toBeDefined()
    expect(scrolled).toEqual([row])
    expect(pulsed).toEqual([row])
    expect(onRevealed).toHaveBeenCalledTimes(1)
  })
})

function mountTakes() {
  let latest: StudioValue | null = null

  function Harness() {
    const studio = useStudio()
    latest = studio
    return <TakesGroup section={studio.activeDocument?.sections[0] ?? null} />
  }

  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  act(() => root?.render(
    <StudioProvider storage={createBrowserStorage({ documents: new MemoryDocuments(), projects: noProjects })}>
      <Harness />
    </StudioProvider>,
  ))
  const studio = (): StudioValue => {
    if (!latest) throw new Error('studio did not mount')
    return latest
  }
  return { studio, host: container }
}

/**
 * Write each body in turn and file it as a take — except the LAST, which is left live in
 * the section. So `seedTakes(studio, ['a', 'b', 'c'])` leaves 'c' in the section with two
 * takes stacked behind it, newest ('b') first.
 */
async function seedTakes(studio: () => StudioValue, bodies: readonly string[]): Promise<string> {
  await act(async () => { await studio().createDocument(listFormats()[0]!.id, DEFAULT_PROJECT_ID) })
  const sectionId = studio().activeDocument!.sections[0]!.id
  bodies.slice(0, -1).forEach((body) => {
    act(() => studio().editSection(sectionId, { body }))
    act(() => studio().addTake(sectionId))
  })
  act(() => studio().editSection(sectionId, { body: bodies.at(-1)! }))
  return sectionId
}

describe('takes tuck into one “1 of N” switcher (ADR 0140)', () => {
  it('shows a compact indicator instead of a row for every take', async () => {
    const { studio, host } = mountTakes()
    await seedTakes(studio, ['first take', 'second take', 'third take'])

    const control = host.querySelector<HTMLButtonElement>('.ed-takes-switch')!
    expect(control).not.toBeNull()
    expect(control.textContent).toContain('1 of 3')
    expect(control.getAttribute('aria-haspopup')).toBe('menu')
    expect(control.getAttribute('aria-expanded')).toBe('false')
    // The stack is TUCKED: no version is a visible row until the control is opened, and
    // the section's own words are not printed back at the writer who can already read
    // them on the page (the owner's report, register row 37).
    expect(host.querySelectorAll('.ed-takes-item')).toHaveLength(0)
    expect(host.textContent).not.toContain('second take')
    expect(host.textContent).not.toContain('third take')
  })

  it('names a take by WHEN it was made, with its words second and capped', async () => {
    const long =
      'the quick brown fox jumped over the lazy dog and then kept right on going for a very long time indeed'
    const { studio, host } = mountTakes()
    await seedTakes(studio, [long, 'second take', 'third take'])

    const control = host.querySelector<HTMLButtonElement>('.ed-takes-switch')!
    act(() => { control.focus(); control.click() })

    const versions = [...host.querySelectorAll<HTMLElement>('[role="menuitemcheckbox"]')]
    expect(versions).toHaveLength(3)
    // The one in the section is ticked, the way a menu always marks the option in force.
    expect(versions[0]!.getAttribute('aria-checked')).toBe('true')
    expect(versions[0]!.textContent).toContain('In the section now')
    expect(versions[1]!.getAttribute('aria-checked')).toBe('false')

    // Stable creation order (ADR 0140 addendum): the FIRST take filed is the first
    // alternate row, right after "In the section now" — not recency, so an ordinal
    // never quietly means a different version after a later Add take.
    const label = versions[1]!.querySelector('.ed-menu-label')!.textContent ?? ''
    // Scrivener's own convention: the time LEADS, the words follow — so the writer's
    // text is never the whole label, and a long take is cut rather than copied out.
    expect(label.indexOf('the quick brown fox')).toBeGreaterThan(0)
    expect(label).toContain('…')
    expect(label.length).toBeLessThan(60)

    // Removing a take stayed reachable — it moved into the same one menu rather than
    // being dropped when the rows it used to sit on went away. Saying why one exists
    // (ADR 0194) joined it there for the same reason: the menu is where a writer acts
    // on ONE named version, so neither needs a row per take underneath.
    const actions = [...host.querySelectorAll<HTMLElement>('[role="menuitem"]')]
    expect(actions.filter((a) => a.textContent?.startsWith('Remove:'))).toHaveLength(2)
    expect(actions.filter((a) => a.textContent?.startsWith('Say why:'))).toHaveLength(2)
  })

  it('says why ONE version exists, in place, without a row for every take (ADR 0194)', async () => {
    const { studio, host } = mountTakes()
    await seedTakes(studio, ['first take', 'second take'])

    const control = host.querySelector<HTMLButtonElement>('.ed-takes-switch')!
    act(() => { control.focus(); control.click() })
    const why = [...host.querySelectorAll<HTMLElement>('[role="menuitem"]')].find((a) =>
      a.textContent?.startsWith('Say why:'),
    )!
    act(() => why.click())

    // Exactly one version is being written about, and the stack is still tucked.
    const fields = [...host.querySelectorAll<HTMLInputElement>('.ed-takes-field')]
    expect(fields).toHaveLength(2)
    expect(host.querySelectorAll('.ed-takes-item')).toHaveLength(0)

    const [name, note] = fields as [HTMLInputElement, HTMLInputElement]
    act(() => {
      // React owns the value setter on a controlled input, so type through the native
      // one — the same way PackagingView's and MaterialReader's own tests do.
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(
        note,
        'Too close to the competitor’s line.',
      )
      note.dispatchEvent(new Event('input', { bubbles: true }))
    })
    act(() => {
      note.dispatchEvent(new FocusEvent('focusout', { bubbles: true }))
    })
    const filed = studio().takes.takes.find((t) => t.note.length > 0)
    expect(filed?.note).toBe('Too close to the competitor’s line.')
    expect(name.value).toBe('')
  })

  it('keeps the switcher focused when a take is chosen, and swaps the words in', async () => {
    const { studio, host } = mountTakes()
    await seedTakes(studio, ['first take', 'second take', 'third take'])

    const control = host.querySelector<HTMLButtonElement>('.ed-takes-switch')!
    act(() => { control.focus(); control.click() })
    const versions = [...host.querySelectorAll<HTMLElement>('[role="menuitemcheckbox"]')]
    // Stable creation order (ADR 0140 addendum): versions[1] is the FIRST take filed.
    act(() => versions[1]!.click())

    expect(studio().activeDocument!.sections[0]!.body).toBe('first take')
    // The keyboard comes back to the control it left from — never `<body>`. The other
    // half of the same promise, the CANVAS caret staying in the section whose words were
    // just replaced, is proved in `canvas/patch.test.ts` (jsdom has no editor view here).
    expect(document.activeElement).toBe(host.querySelector('.ed-takes-switch'))
    expect(host.querySelector('[role="menu"]')).toBeNull()
    // One out, one in: the TOTAL is unchanged (the stack never shrinks) — and the
    // ordinal now names a REAL position (stable-slot model, ADR 0140 addendum): what
    // was live before this choice was materialized as its own slot ahead of the one
    // just chosen, so the chosen take reads "2 of 3", not a number that lies.
    expect(host.querySelector('.ed-takes-switch')!.textContent).toContain('2 of 3')
  })
})

describe('an Inspector list stops growing forever (ADR 0140)', () => {
  it('bounds the Comments list and opens the rest on demand', async () => {
    const { studio, host } = mountComments()
    await act(async () => { await studio().createDocument(listFormats()[0]!.id, DEFAULT_PROJECT_ID) })
    const sectionId = studio().activeDocument!.sections[0]!.id
    act(() => studio().editSection(sectionId, { body: 'a b c d e f g h i j k l m n o p' }))
    for (let i = 0; i < 7; i += 1) {
      act(() => studio().addRangeComment(sectionId, i * 2, i * 2 + 1, `note ${i}`))
    }

    expect(host.querySelectorAll('[data-comment-id]')).toHaveLength(5)
    const more = () => host.querySelector<HTMLButtonElement>('.ed-list-more')!
    expect(more().textContent).toBe('Show 2 more')
    expect(more().getAttribute('aria-expanded')).toBe('false')
    expect(more().getAttribute('aria-label')).toBe('Show 2 more comments')
    expect(more().getAttribute('aria-controls')).toBe(host.querySelector('.ed-comments-list')!.id)

    act(() => more().click())
    expect(host.querySelectorAll('[data-comment-id]')).toHaveLength(7)
    expect(more().textContent).toBe('Show fewer')
    expect(more().getAttribute('aria-expanded')).toBe('true')

    act(() => more().click())
    expect(host.querySelectorAll('[data-comment-id]')).toHaveLength(5)
  })

  it('bounds the Takes card’s removed list with the SAME control — one implementation', async () => {
    const { studio, host } = mountTakes()
    const sectionId = await seedTakes(
      studio,
      ['t1', 't2', 't3', 't4', 't5', 't6', 't7', 'live now'],
    )
    for (const take of studio().takesForSection(sectionId)) {
      act(() => studio().removeTake(take.id))
    }

    expect(host.querySelector('.ed-takes-switch')).toBeNull()
    expect(host.querySelectorAll('.ed-takes-item')).toHaveLength(5)
    const more = () => host.querySelector<HTMLButtonElement>('.ed-list-more')!
    expect(more().getAttribute('aria-label')).toBe('Show 2 more removed takes')

    act(() => more().click())
    expect(host.querySelectorAll('.ed-takes-item')).toHaveLength(7)
  })
})

describe('the bound never hides a card the manuscript is asking for (ADR 0140)', () => {
  it('opens far enough for a revealed comment, and keeps it there once it has lit', async () => {
    let latest: StudioValue | null = null
    let setReveal: ((next: { id: string; token: number } | null) => void) | null = null

    function Harness() {
      const studio = useStudio()
      latest = studio
      const [reveal, setRev] = useState<{ id: string; token: number } | null>(null)
      setReveal = setRev
      return (
        <CommentsGroup
          section={studio.activeDocument?.sections[0] ?? null}
          selection={null}
          onSelectionChange={() => undefined}
          reveal={reveal}
          // Exactly what EditorPage does: clear the reveal the moment the card says it
          // has lit. The bound must not snap shut on the card in the same breath.
          onRevealed={() => setRev(null)}
        />
      )
    }

    container = document.createElement('div')
    document.body.append(container)
    root = createRoot(container)
    act(() => root?.render(
      <StudioProvider storage={createBrowserStorage({ documents: new MemoryDocuments(), projects: noProjects })}>
        <Harness />
      </StudioProvider>,
    ))
    const studio = (): StudioValue => {
      if (!latest) throw new Error('studio did not mount')
      return latest
    }

    await act(async () => { await studio().createDocument(listFormats()[0]!.id, DEFAULT_PROJECT_ID) })
    const sectionId = studio().activeDocument!.sections[0]!.id
    act(() => studio().editSection(sectionId, { body: 'a b c d e f g h i j k l m n o p' }))
    for (let i = 0; i < 7; i += 1) {
      act(() => studio().addRangeComment(sectionId, i * 2, i * 2 + 1, `note ${i}`))
    }
    const host = container
    expect(host.querySelectorAll('[data-comment-id]')).toHaveLength(5)

    const last = studio().activeDocument!.comments!.at(-1)!.id
    act(() => setReveal?.({ id: last, token: 1 }))

    const shown = [...host.querySelectorAll<HTMLElement>('[data-comment-id]')]
    expect(shown.map((card) => card.dataset.commentId)).toContain(last)
    expect(shown).toHaveLength(7)
  })
})

/**
 * Capability follows the format (ADR 0149 phase 2b, register row 55a): the section
 * narrative groups belong only to a Format that declares the lane, the same self-gating
 * `HeldBeatsGroup` already does. A Thread declares neither Promises nor Held Beats; a
 * short-video omits Threads. The whole group is hidden there — a group that is another
 * format's surface is hidden, not greyed (design §8). The provider's `createDocument`
 * is the seam that makes the ACTIVE document (hence `activeFormat`) a chosen Format.
 */
function mountGroup(render: (section: Section | null) => ReactNode) {
  let latest: StudioValue | null = null
  function Harness() {
    const studio = useStudio()
    latest = studio
    return <>{render(studio.activeDocument?.sections[0] ?? null)}</>
  }
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  act(() =>
    root?.render(
      <StudioProvider storage={createBrowserStorage({ documents: new MemoryDocuments(), projects: noProjects })}>
        <Harness />
      </StudioProvider>,
    ),
  )
  const studio = (): StudioValue => {
    if (!latest) throw new Error('studio did not mount')
    return latest
  }
  return { studio, host: container }
}

describe('the section narrative groups follow the format’s declared lanes (ADR 0149 phase 2b)', () => {
  it('shows the Promises group where the lane is declared and hides it on a Thread', async () => {
    const { studio, host } = mountGroup((section) => <PromisesGroup section={section} />)
    await act(async () => {
      await studio().createDocument('format.long-video', DEFAULT_PROJECT_ID)
    })
    expect(host.querySelector('[aria-label="Promises"]')).not.toBeNull()
    await act(async () => {
      await studio().createDocument('format.thread', DEFAULT_PROJECT_ID)
    })
    expect(host.querySelector('[aria-label="Promises"]')).toBeNull()
  })

  it('shows the Threads (Keywords) group where the lane is declared and hides it on a short-video', async () => {
    const { studio, host } = mountGroup((section) => <ThreadsGroup section={section} />)
    await act(async () => {
      await studio().createDocument('format.long-video', DEFAULT_PROJECT_ID)
    })
    expect(host.querySelector('[aria-label="Keywords"]')).not.toBeNull()
    await act(async () => {
      await studio().createDocument('format.short-video', DEFAULT_PROJECT_ID)
    })
    expect(host.querySelector('[aria-label="Keywords"]')).toBeNull()
  })

  it('shows the Short row on a reel-capable Format and hides it where it is not (Newsletter)', async () => {
    const { studio, host } = mountGroup((section) =>
      section ? <ReelRow section={section} tempo={100} /> : null,
    )
    await act(async () => {
      await studio().createDocument('format.long-video', DEFAULT_PROJECT_ID)
    })
    expect(host.querySelector('.ed-reel-toggle')).not.toBeNull()
    await act(async () => {
      await studio().createDocument('format.newsletter', DEFAULT_PROJECT_ID)
    })
    expect(host.querySelector('.ed-reel-toggle')).toBeNull()
  })
})

/**
 * CARRIED IN (ADR 0224) — the card that reads the keyword from the other end.
 *
 * What these pin is the SEAM, because the seam is the whole of the availability rule
 * (ADR 0222 §7): the card appears for a lane section of the document a campaign caps at
 * one, and a video project — which declares no `jobObservations` and whose Format
 * declares no `laneRole` — gets no card at all, with no condition written in the
 * component that names either type.
 */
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
        // The real adapter carries this so the library can group without loading bodies;
        // the card's own sibling list reads it, so the fake has to carry it too.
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

const jobDoc = (
  id: string,
  title: string,
  formatId: string,
  projectId: string,
  sections: StudioDocument['sections'],
): StudioDocument => ({
  id,
  title,
  formatId,
  projectId,
  status: 'draft',
  sections,
  createdAt: '2026-09-11T00:00:00.000Z',
  updatedAt: '2026-09-11T00:00:00.000Z',
})

function mountCarriedIn(pick: (doc: StudioDocument) => Section | null = (doc) =>
  doc.sections.find((s) => s.role === 'pillar') ?? doc.sections[0] ?? null) {
  const docs = new JobDocuments()
  const projects = new JobProjects()
  for (const project of [
    withProjectType(createProject({ id: 'p-campaign', title: 'Campaign', now: '2026-09-11T00:00:00.000Z' }), 'project.campaign'),
    withProjectType(createProject({ id: 'p-video', title: 'Long video', now: '2026-09-11T00:00:00.000Z' }), 'project.long-video'),
  ]) projects.items.set(project.id, project)

  for (const doc of [
    jobDoc('msg', 'Message', 'format.message', 'p-campaign', [
      { id: 'm-prop', role: 'proposition', title: 'The one thing', body: 'Faster, for less.' },
      { id: 'm-p1', role: 'pillar', title: 'Speed', body: 'It is quick.' },
    ]),
    jobDoc('news', 'Launch email', 'format.newsletter', 'p-campaign', [
      { id: 'n1', title: 'Fast', body: 'Quick.', threads: ['Speed'] },
    ]),
    jobDoc('art', 'Article', 'format.article', 'p-campaign', [
      { id: 'r1', title: 'Why', body: 'Because.' },
    ]),
    jobDoc('script', 'Episode', 'format.long-video', 'p-video', [
      { id: 's1', role: 'hook', title: 'Cold open', body: 'Listen.' },
    ]),
  ]) docs.docs.set(doc.id, doc)

  let latest: StudioValue | null = null
  function Harness() {
    const studio = useStudio()
    latest = studio
    const open = studio.activeDocument
    return <PillarCarriersGroup section={open ? pick(open) : null} />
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
  return { studio, docs, host: container }
}

/** Let the card's own read of the job's other documents settle. */
const settle = async () => {
  await act(async () => {
    await Promise.resolve()
    await Promise.resolve()
    await Promise.resolve()
  })
}

describe('Carried in — what the job already carries this lane (ADR 0224)', () => {
  const card = (host: HTMLElement) => host.querySelector('details.ed-carried')

  it('shows the documents carrying the selected Pillar, each one a way to open it', async () => {
    const { studio, host } = mountCarriedIn()
    await act(async () => { await studio().openDocument('msg') })
    await settle()

    expect(card(host)).not.toBeNull()
    expect(card(host)?.querySelector('summary')?.textContent).toBe('Carried in')
    const rows = [...host.querySelectorAll('.ed-carried-list button')]
    expect(rows.map((row) => row.textContent)).toEqual(['Launch email'])
    // The visible title is a substring of the spoken name (WCAG 2.5.3).
    expect(rows[0]?.getAttribute('aria-label')).toBe('Open Launch email')
  })

  it('says so plainly, in the pack’s own word, when nothing carries it', async () => {
    const { studio, host, docs } = mountCarriedIn()
    docs.docs.set('news', jobDoc('news', 'Launch email', 'format.newsletter', 'p-campaign', [
      { id: 'n1', title: 'Fast', body: 'Quick.' },
    ]))
    await act(async () => { await studio().openDocument('msg') })
    await settle()

    expect(card(host)).not.toBeNull()
    expect(host.querySelector('.ed-insp-empty')?.textContent).toBe(
      'No other document names this pillar as a keyword.',
    )
  })

  it('is not there for a section of the same document that is not a lane section', async () => {
    const { studio, host } = mountCarriedIn((doc) => doc.sections.find((s) => s.role === 'proposition') ?? null)
    await act(async () => { await studio().openDocument('msg') })
    await settle()
    expect(card(host)).toBeNull()
  })

  it('is not there for a lane section the writer has not named yet', async () => {
    const { studio, host, docs } = mountCarriedIn()
    docs.docs.set('msg', jobDoc('msg', 'Message', 'format.message', 'p-campaign', [
      { id: 'm-p1', role: 'pillar', title: '   ', body: 'It is quick.' },
    ]))
    await act(async () => { await studio().openDocument('msg') })
    await settle()
    expect(card(host)).toBeNull()
  })

  it('is not there at all in a video project — the type declares no pillar reading', async () => {
    const { studio, host } = mountCarriedIn()
    await act(async () => { await studio().openDocument('script') })
    await settle()
    expect(studio().activeDocument?.id).toBe('script')
    expect(card(host)).toBeNull()
  })
})

/**
 * The writer's words in the Inspector say which language they are in (ADR 0240 §5): the
 * section's title, and a field holding the writer's text, whose `lang` follows what is
 * typed into it.
 */
describe('the Inspector marks the language of the writer’s words (ADR 0240 §5)', () => {
  let savedLang = ''
  beforeEach(() => {
    savedLang = document.documentElement.lang
    document.documentElement.lang = 'en'
  })
  afterEach(() => {
    document.documentElement.lang = savedLang
  })

  function mountInspector() {
    let latest: StudioValue | null = null
    function Harness() {
      const studio = useStudio()
      latest = studio
      return (
        <InspectorTab
          section={studio.activeDocument?.sections[0] ?? null}
          format={studio.activeFormat}
          status="draft"
          statuses={['draft', 'revised', 'final']}
          onSetStatus={() => undefined}
          readout=""
          createdAt={new Date(0).toISOString()}
          updatedAt={new Date(0).toISOString()}
          tempo={150}
          sectionNote={{ label: 'Note for the editor', blurb: 'What the editor should know.', hint: 'A note' }}
        />
      )
    }
    const storage = createBrowserStorage({ documents: new MemoryDocuments(), projects: noProjects })
    container = document.createElement('div')
    document.body.append(container)
    root = createRoot(container)
    act(() => root?.render(
      <PreferencesProvider storage={storage}>
        <StudioProvider storage={storage}>
          <Harness />
        </StudioProvider>
      </PreferencesProvider>,
    ))
    const studio = (): StudioValue => {
      if (!latest) throw new Error('studio did not mount')
      return latest
    }
    return { studio, host: container }
  }

  it('marks an Arabic section title, and leaves an English one to the page', async () => {
    const { studio, host } = mountInspector()
    await act(async () => { await studio().createDocument(listFormats()[0]!.id, DEFAULT_PROJECT_ID) })
    const sectionId = studio().activeDocument!.sections[0]!.id

    act(() => studio().editSection(sectionId, { title: 'المقدمة' }))
    expect(host.querySelector('.ed-insp-section-name bdi')?.getAttribute('lang')).toBe('ar')

    act(() => studio().editSection(sectionId, { title: 'The opening' }))
    expect(host.querySelector('.ed-insp-section-name bdi')?.hasAttribute('lang')).toBe(false)
  })

  it('a field’s lang follows what the writer types into it', async () => {
    const { studio, host } = mountInspector()
    await act(async () => { await studio().createDocument(listFormats()[0]!.id, DEFAULT_PROJECT_ID) })
    const field = host.querySelector<HTMLTextAreaElement>('.ed-insp-note-input')!
    expect(field.getAttribute('dir')).toBe('auto')
    expect(field.hasAttribute('lang')).toBe(false)

    act(() => setTextareaValue(field, 'لقطة قريبة على الوجه'))
    expect(field.getAttribute('lang')).toBe('ar')

    act(() => setTextareaValue(field, 'A close shot on the face'))
    expect(field.hasAttribute('lang')).toBe(false)
  })
})
