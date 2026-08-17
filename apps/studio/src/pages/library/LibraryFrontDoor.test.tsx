/**
 * THE LIBRARY'S FRONT DOOR (N2).
 *
 * The home screen's most prominent offer used to be three format tiles, and following
 * it produced the least intentional result a writer can get: one document, in the
 * default "Writing" project they never chose (QA 19). The model behind that is correct
 * and is untouched — an unfiled document has always resolved to a real project (GAP 23)
 * — so what this pins is WEIGHT and wiring: making a project is the primary act, every
 * format is still one click away, and both buttons still call exactly what they called
 * before.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { listFormats } from '@katib/packs'
import {
  type DocumentRepository,
  type DocumentSummary,
  type Project,
  type ProjectRepository,
  type StudioDocument,
} from '@katib/core'
import { LibraryPage } from './LibraryPage'
import { StudioProvider } from '@/features/session/StudioProvider'

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

class Documents implements DocumentRepository {
  readonly docs = new Map<string, StudioDocument>()
  save(document: StudioDocument): Promise<void> {
    this.docs.set(document.id, structuredClone(document))
    return Promise.resolve()
  }
  delete(id: string): Promise<void> {
    this.docs.delete(id)
    return Promise.resolve()
  }
  list(): Promise<DocumentSummary[]> {
    return Promise.resolve(
      [...this.docs.values()].map((document) => ({
        id: document.id,
        title: document.title,
        formatId: document.formatId,
        status: document.status,
        updatedAt: document.updatedAt,
        wordCount: 0,
      })),
    )
  }
  get(id: string): Promise<StudioDocument | undefined> {
    return Promise.resolve(this.docs.get(id))
  }
}

class Projects implements ProjectRepository {
  readonly saved: Project[] = []
  list(): Promise<Project[]> {
    return Promise.resolve([...this.saved])
  }
  save(project: Project): Promise<void> {
    this.saved.push(structuredClone(project))
    return Promise.resolve()
  }
  delete(): Promise<void> {
    return Promise.resolve()
  }
}

let root: Root | null = null
let host: HTMLElement | null = null

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
})

afterEach(() => {
  act(() => root?.unmount())
  root = null
  host?.remove()
  host = null
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
  vi.unstubAllGlobals()
})

async function openTheLibrary(projects = new Projects(), documents = new Documents()) {
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
  await act(() => {
    root?.render(
      <StudioProvider repository={documents} projectRepository={projects}>
        <LibraryPage />
      </StudioProvider>,
    )
    // The provider loads the library asynchronously, so the render is awaited through
    // `act` rather than asserted on the first paint.
    return Promise.resolve()
  })
  return { projects, documents }
}

function primary(): HTMLButtonElement {
  const found = document.querySelector<HTMLButtonElement>('.new-start__primary')
  if (!found) throw new Error('There is no primary action on the front door')
  return found
}

function quickTiles(): HTMLButtonElement[] {
  return [...document.querySelectorAll<HTMLButtonElement>('.new-quick__tile')]
}

function click(element: HTMLElement): Promise<void> {
  // The provider's create actions are async, so the click is awaited through `act` —
  // otherwise the assertion runs before the repository has been written to.
  return act(() => {
    element.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    return Promise.resolve()
  })
}

describe('the front door', () => {
  it('leads with New project, and says what a project is for', async () => {
    await openTheLibrary()
    expect(primary().textContent).toContain('New project')
    // The primary act is one control, not one of a row of equals.
    expect(document.querySelectorAll('.new-start__primary')).toHaveLength(1)
  })

  it('keeps every format one click away, on a secondary row that says where it goes', async () => {
    await openTheLibrary()
    const labels = quickTiles().map((tile) =>
      tile.querySelector('.new-quick__label')?.textContent?.trim(),
    )
    // ADR 0007: no format is the "source" format, and none was demoted below another.
    expect(labels).toEqual(listFormats().map((format) => format.label))
    // The name of the place an unfiled document goes is now said out loud, which is the
    // half of QA 19 that was a plain missing sentence.
    expect(document.querySelector('.new-quick__lead')?.textContent).toContain('Writing')
  })

  it('still makes a project, and still makes a single document', async () => {
    const { projects, documents } = await openTheLibrary()
    await click(primary())
    expect(projects.saved).toHaveLength(1)
    expect(documents.docs.size).toBe(0)

    await click(quickTiles()[0]!)
    expect(documents.docs.size).toBe(1)
    // One document on its own files itself into the DEFAULT project, exactly as before:
    // the front door changed, the default-project model did not. That project is real,
    // which is the whole reason there is no such thing as writing "outside" one.
    expect(projects.saved.map((project) => project.id)).toContain('default')
  })
})
