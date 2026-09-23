import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { listFormats } from '@katib/packs'
import {
  DEFAULT_PROJECT_ID,
  projectIsNamed,
  type DocumentRepository,
  type DocumentSummary,
  type Project,
  type ProjectRepository,
  type StudioDocument,
} from '@katib/core'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'
import { EditorPage } from './EditorPage'

/**
 * THE FIRST-SAVE NAME, end to end (2026-08-17 walkthrough, Finding 4).
 *
 * `project.test.ts` already pins the pure helpers (`projectIsNamed` / `withProjectNamed`
 * / `renameProject`) and `ProjectBar.test.tsx` already pins the field's own contract
 * (opens selected, Enter/Escape both answer). What neither covers is the WIRING: that an
 * explicit save is what raises the ask, that it fires only once per unanswered project,
 * that answering it — by any route — is ONE write rather than the two racing writes the
 * fix replaced (the rename and the "they answered" flag were separate writes over one
 * project record, and the loser's field was silently lost), and that the answer survives
 * a reload. This mounts the real `StudioProvider` + `EditorPage` and drives `studio()`
 * and the DOM, the way `TargetsAndOutline.test.tsx` and `EditorComparison.integration.
 * test.tsx` do for their own features.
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

/** A real, durable-across-remount project store, with `save` spied so a test can pin
 * exactly how many writes one answer costs. */
class CountingProjects implements ProjectRepository {
  readonly items = new Map<string, Project>()
  readonly save = vi.fn((project: Project) => {
    this.items.set(project.id, project)
    return Promise.resolve()
  })
  list(): Promise<Project[]> {
    return Promise.resolve([...this.items.values()])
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
  vi.stubGlobal('IntersectionObserver', class {
    observe() {}
    unobserve() {}
    disconnect() {}
  })
})

afterEach(() => {
  act(() => root?.unmount())
  root = null
  host = null
  latest = null
  vi.unstubAllGlobals()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

function studio(): StudioValue {
  if (!latest) throw new Error('Studio did not mount')
  return latest
}

/** Mount fresh, against whichever repositories are passed — the SAME instances survive
 * a simulated reload, because nothing but the React tree is thrown away. */
function mount(documents: DocumentRepository, projects: ProjectRepository) {
  function Probe() {
    latest = useStudio()
    return null
  }
  host = window.document.createElement('div')
  window.document.body.append(host)
  root = createRoot(host)
  act(() =>
    root?.render(
      <StudioProvider storage={createBrowserStorage({ documents: documents, projects: projects })}>
        <Probe />
        <EditorPage />
      </StudioProvider>,
    ),
  )
}

function nameField(): HTMLInputElement | null {
  return host?.querySelector<HTMLInputElement>('.ed-project-name-input') ?? null
}

function nameLabel(): string | null {
  return host?.querySelector('.ed-project-name')?.textContent ?? null
}

/** Type into a controlled field the way a person does — through the prototype setter,
 * which is what React's own value tracker watches (setting `.value` directly is not). */
function type(input: HTMLInputElement, value: string): void {
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(input, value)
  input.dispatchEvent(new Event('input', { bubbles: true }))
}

function pressKey(input: HTMLInputElement, key: string): void {
  input.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }))
}

/**
 * Press a key that settles the ask, and let the resulting async write
 * (`projectsRepo.save` then a re-read) actually finish before the next assertion — the
 * handler fires `void nameProject(...)` rather than awaiting it itself, so a plain
 * synchronous `act` returns before the store or the re-render has caught up.
 */
async function answer(input: HTMLInputElement, key: string): Promise<void> {
  await act(async () => {
    pressKey(input, key)
    await new Promise((resolve) => setTimeout(resolve, 0))
  })
}

describe('the first-save name, wired end to end', () => {
  it('does not ask on creation, but does on the first explicit save of a still type-named project', async () => {
    const documents = new MemoryDocuments()
    const projects = new CountingProjects()
    mount(documents, projects)
    await act(async () => {
      await studio().createProjectOfType('project.long-video')
    })
    // Landing straight in writing (ADR 0023) — creating the project must not itself ask.
    expect(nameField()).toBeNull()
    expect(nameLabel()).toBe('YouTube video')

    await act(async () => {
      await studio().save()
    })

    const field = nameField()
    expect(field).not.toBeNull()
    expect(field?.value).toBe('YouTube video')
    // Selected, so the first keystroke replaces the type's name rather than appending.
    expect(field?.selectionStart).toBe(0)
    expect(field?.selectionEnd).toBe('YouTube video'.length)
  })

  it('never asks for a plain document’s project — its title never matches a type’s label', async () => {
    // A document made through plain File ▸ New (not a typed "New project ▸ …") files
    // into the DEFAULT project, titled "Writing" (`DEFAULT_PROJECT_TITLE`) — nothing
    // like the plain type's own label ("Blank project"). The ask must stay keyed off
    // "still called what its TYPE called it," not off "has no type", or every plain
    // project would be asked to be named on its very first save.
    const documents = new MemoryDocuments()
    const projects = new CountingProjects()
    mount(documents, projects)
    const format = listFormats()[0]!
    await act(async () => {
      await studio().createDocument(format.id, DEFAULT_PROJECT_ID)
    })
    expect(nameLabel()).toBe('Writing')

    await act(async () => {
      await studio().save()
    })
    expect(nameField()).toBeNull()
  })

  it('answers with one write that carries both the rename and the "answered" flag together', async () => {
    const documents = new MemoryDocuments()
    const projects = new CountingProjects()
    mount(documents, projects)
    await act(async () => {
      await studio().createProjectOfType('project.long-video')
    })
    await act(async () => {
      await studio().save()
    })
    const projectId = studio().activeProject!.id
    const writesBeforeAnswer = projects.save.mock.calls.length

    const field = nameField()!
    act(() => type(field, 'Rome’s roads'))
    await answer(field, 'Enter')

    // ONE write settles both facts — the fix for the race where the rename and the
    // "they answered" flag were two writes and the loser's field was silently lost.
    expect(projects.save.mock.calls.length - writesBeforeAnswer).toBe(1)
    const stored = projects.items.get(projectId)!
    expect(stored.title).toBe('Rome’s roads')
    expect(projectIsNamed(stored)).toBe(true)
    expect(nameField()).toBeNull()
    expect(nameLabel()).toBe('Rome’s roads')
  })

  it('does not ask again once answered, even when the writer kept the type’s own name on Escape', async () => {
    const documents = new MemoryDocuments()
    const projects = new CountingProjects()
    mount(documents, projects)
    await act(async () => {
      await studio().createProjectOfType('project.long-video')
    })
    await act(async () => {
      await studio().save()
    })

    // Escape is an answer too: the writer looked at "YouTube video" and kept it. The title
    // stays identical to the type's label — the ONLY thing that can now stop a naive
    // re-ask is the recorded flag, which is exactly what this pins.
    const field = nameField()!
    act(() => type(field, 'ignored, then abandoned'))
    await answer(field, 'Escape')
    expect(nameField()).toBeNull()
    expect(nameLabel()).toBe('YouTube video')
    expect(projectIsNamed(projects.items.get(studio().activeProject!.id)!)).toBe(true)

    const writesBeforeSecondSave = projects.save.mock.calls.length
    await act(async () => {
      await studio().save()
    })
    expect(nameField()).toBeNull()
    // A record already carrying the answer is never written again just for saving text.
    expect(projects.save.mock.calls.length).toBe(writesBeforeSecondSave)
  })

  it('never asks a project the writer had already named for itself', async () => {
    const documents = new MemoryDocuments()
    const projects = new CountingProjects()
    mount(documents, projects)
    await act(async () => {
      await studio().createProjectOfType('project.long-video')
    })

    // Rename it BEFORE ever saving, the same double-click path the Library's own rows
    // use — this is a decision, not the asked-for answer, and it must count all the same.
    const label = host!.querySelector<HTMLElement>('.ed-project-name')!
    act(() => {
      label.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }))
    })
    const field = nameField()!
    act(() => type(field, 'Rome’s roads'))
    await answer(field, 'Enter')
    expect(nameLabel()).toBe('Rome’s roads')

    await act(async () => {
      await studio().save()
    })
    expect(nameField()).toBeNull()
  })

  it('keeps the answer durable across a reload — a fresh provider reading the same store never re-asks', async () => {
    const documents = new MemoryDocuments()
    const projects = new CountingProjects()
    mount(documents, projects)
    await act(async () => {
      await studio().createProjectOfType('project.long-video')
    })
    const docId = studio().activeDocument!.id
    await act(async () => {
      await studio().save()
    })
    const field = nameField()!
    act(() => type(field, 'Rome’s roads'))
    await answer(field, 'Enter')
    expect(nameLabel()).toBe('Rome’s roads')

    // Simulate a reload: throw away the React tree, mount a fresh one against the SAME
    // (durable) repositories, and open the same document again.
    act(() => root?.unmount())
    mount(documents, projects)
    await act(async () => {
      await studio().refreshLibrary()
      await studio().openDocument(docId)
    })
    expect(nameLabel()).toBe('Rome’s roads')
    expect(nameField()).toBeNull()

    await act(async () => {
      await studio().save()
    })
    expect(nameField()).toBeNull()
  })
})
