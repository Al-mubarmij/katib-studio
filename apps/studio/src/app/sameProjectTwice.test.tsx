/**
 * THE SAME PROJECT OPEN TWICE (T0, ADR 0256). A Save in this tab over a document another tab
 * saved after this page last read or wrote it stops and asks; each answer keeps the copy it
 * does not show as a version. And the second tab is told the project is open in another one.
 *
 * Two tabs are two doors over one set of stores, as `anotherTab.test.tsx` builds them; the
 * other tab writes through its own door. The real browser's two tabs are
 * `e2e/sameProjectTwice.spec.ts`.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { listFormats } from '@katib/packs'
import { DEFAULT_PROJECT_ID, type DocumentRepository, type DocumentSummary, type Project, type ProjectRepository, type StudioDocument } from '@katib/core'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { holdOpen, openLockName } from '@/features/session/sameProjectTwice'
import { createBrowserStorage, type StudioStorage } from '@/shared/persistence/studioStorage'

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

class MemoryDocuments implements DocumentRepository {
  readonly docs = new Map<string, StudioDocument>()
  writes = 0
  list(): Promise<DocumentSummary[]> {
    return Promise.resolve(
      [...this.docs.values()].map((doc) => ({ id: doc.id, title: doc.title, formatId: doc.formatId, status: doc.status, updatedAt: doc.updatedAt, wordCount: 0, projectId: doc.projectId })),
    )
  }
  get(id: string): Promise<StudioDocument | undefined> {
    return Promise.resolve(this.docs.get(id))
  }
  /** Held until it is let go, as a slow device's write is. */
  slow: Promise<void> | null = null
  async save(doc: StudioDocument): Promise<void> {
    this.writes += 1
    await this.slow
    this.docs.set(doc.id, doc)
  }
  delete(id: string): Promise<void> {
    this.docs.delete(id)
    return Promise.resolve()
  }
}

function memoryProjects(): ProjectRepository {
  const byId = new Map<string, Project>()
  return {
    list: () => Promise.resolve([...byId.values()]),
    save: (project) => {
      byId.set(project.id, project)
      return Promise.resolve()
    },
    delete: (id) => {
      byId.delete(id)
      return Promise.resolve()
    },
  }
}

let root: Root | null = null
let container: HTMLElement | null = null
let latest: StudioValue | null = null
const studio = (): StudioValue => {
  if (!latest) throw new Error('the studio never rendered')
  return latest
}

async function flush() {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 10))
  })
}

async function until(done: () => boolean, what: string) {
  const deadline = Date.now() + 10_000
  while (!done() && Date.now() < deadline) await flush()
  if (!done()) throw new Error(`never happened: ${what}`)
}

const OTHER_TAB_SAVED = '2099-01-01T00:00:00.000Z'

/** This tab with a saved document open and words on it waiting for Save, and the other tab's
 *  door, which has saved the same document since with words of its own. */
async function changedInTheOtherTab(): Promise<{ there: StudioStorage; documents: MemoryDocuments; id: string }> {
  const { there, documents, id } = await oneTab()
  act(() => studio().editSection(studio().activeDocument!.sections[0]!.id, { body: 'Written here.' }))
  const saved = (await documents.get(id))!
  await there.documents.save({ ...saved, updatedAt: OTHER_TAB_SAVED, sections: saved.sections.map((section, at) => (at === 0 ? { ...section, body: 'Written there.' } : section)) })
  await flush()
  return { there, documents, id }
}

/** This tab with a saved document open, and the other tab's door. */
async function oneTab() {
  const documents = new MemoryDocuments()
  const projects = memoryProjects()
  const here = createBrowserStorage({ documents, projects })
  const there = createBrowserStorage({ documents, projects })
  function Probe() {
    latest = useStudio()
    return null
  }
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  act(() => {
    root?.render(
      <StudioProvider storage={here}>
        <Probe />
      </StudioProvider>,
    )
  })
  await flush()
  await act(async () => {
    await studio().createDocument(listFormats()[0]!.id, DEFAULT_PROJECT_ID)
  })
  const id = studio().activeDocument!.id
  await act(async () => {
    await studio().save()
  })
  return { there, documents, id }
}

const question = () => [...document.querySelectorAll('[role="dialog"]')].find((dialog) => dialog.textContent?.includes('Document changed'))
function press(label: string) {
  const button = [...(question()?.querySelectorAll('button') ?? [])].find((candidate) => candidate.textContent === label)
  if (!button) throw new Error(`no ${label} in the question`)
  act(() => button.click())
}
const bodyOf = (doc: StudioDocument | undefined) => doc?.sections[0]?.body

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
})

afterEach(() => {
  if (root) act(() => root?.unmount())
  root = null
  container?.remove()
  container = null
  latest = null
  localStorage.clear()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

describe('a Save over work another tab saved stops and asks (T0)', () => {
  it('Cancel writes nothing and leaves the page waiting for Save', async () => {
    const { documents, id } = await changedInTheOtherTab()
    const writes = documents.writes
    await act(async () => {
      await studio().save()
    })
    await until(() => question() !== undefined, 'the question')
    expect(question()?.textContent).toContain('This document has been changed in another tab since you opened or saved it.')
    expect(documents.writes).toBe(writes)
    expect(bodyOf(await documents.get(id))).toBe('Written there.')
    press('Cancel')
    await until(() => question() === undefined, 'the question gone')
    expect(studio().dirty).toBe(true)
    expect(bodyOf(studio().activeDocument ?? undefined)).toBe('Written here.')
  }, 30_000)

  it('Save anyway writes this page over it, and the other tab’s words stay in the versions', async () => {
    const { documents, id } = await changedInTheOtherTab()
    await act(async () => {
      await studio().save()
    })
    await until(() => question() !== undefined, 'the question')
    press('Save anyway')
    await until(() => bodyOf(documents.docs.get(id)) === 'Written here.', 'this page saved')
    await until(() => !studio().dirty, 'nothing waiting for Save')
    expect(studio().versions(id).some((version) => version.createdAt === OTHER_TAB_SAVED && bodyOf(version.snapshot) === 'Written there.')).toBe(true)
    // The next Save is this tab's own again: it writes without asking.
    act(() => studio().editSection(studio().activeDocument!.sections[0]!.id, { body: 'Written here, again.' }))
    await act(async () => {
      await studio().save()
    })
    await flush()
    expect(question()).toBeUndefined()
    expect(bodyOf(documents.docs.get(id))).toBe('Written here, again.')
  }, 30_000)

  it('Revert shows the other tab’s words, and this page’s stay in the versions', async () => {
    const { documents, id } = await changedInTheOtherTab()
    const writes = documents.writes
    await act(async () => {
      await studio().save()
    })
    await until(() => question() !== undefined, 'the question')
    press('Revert')
    await until(() => bodyOf(studio().activeDocument ?? undefined) === 'Written there.', 'the other tab’s words on the page')
    expect(studio().dirty).toBe(false)
    expect(documents.writes).toBe(writes)
    expect(studio().versions(id).some((version) => bodyOf(version.snapshot) === 'Written here.')).toBe(true)
    // The page is the other tab's now: its next Save writes without asking.
    act(() => studio().editSection(studio().activeDocument!.sections[0]!.id, { body: 'Written there, then here.' }))
    await act(async () => {
      await studio().save()
    })
    await flush()
    expect(question()).toBeUndefined()
    expect(bodyOf(documents.docs.get(id))).toBe('Written there, then here.')
  }, 30_000)
})

describe('a save that finishes after the next document opened', () => {
  it('is not read as another tab’s when that one is saved', async () => {
    const { documents, id } = await oneTab()
    await act(async () => {
      await studio().createDocument(listFormats()[0]!.id, DEFAULT_PROJECT_ID)
    })
    const next = studio().activeDocument!.id
    await act(async () => {
      await studio().save()
      await studio().openDocument(id)
    })
    act(() => studio().editSection(studio().activeDocument!.sections[0]!.id, { body: 'The first.' }))
    let letGo = () => {}
    documents.slow = new Promise((resolve) => (letGo = resolve))
    let saving = Promise.resolve()
    await act(async () => {
      saving = studio().save()
      await studio().openDocument(next)
    })
    expect(studio().activeDocument?.id).toBe(next)
    documents.slow = null
    await act(async () => {
      letGo()
      await saving
    })
    expect(bodyOf(documents.docs.get(id))).toBe('The first.')
    act(() => studio().editSection(studio().activeDocument!.sections[0]!.id, { body: 'The next.' }))
    await act(async () => {
      await studio().save()
    })
    await flush()
    expect(question()).toBeUndefined()
    expect(bodyOf(documents.docs.get(next))).toBe('The next.')
  }, 30_000)
})

describe('the second tab knows (T0)', () => {
  /** A browser's locks for one origin, with the tab each request came from. */
  function locksOf(tab: string, held: { name: string; mode: 'shared'; clientId: string }[]) {
    return {
      request: (name: string, _options: unknown, granted: () => Promise<void>) => {
        held.push({ name, mode: 'shared', clientId: tab })
        return granted().finally(() => held.splice(held.findIndex((lock) => lock.clientId === tab && lock.name === name), 1))
      },
      query: () => Promise.resolve({ held: [...held], pending: [] }),
    }
  }

  it('is told when another tab holds the project open, and not when only this one does', async () => {
    const held: { name: string; mode: 'shared'; clientId: string }[] = []
    const first = vi.fn()
    vi.stubGlobal('navigator', { ...navigator, locks: locksOf('tab-1', held) })
    const releaseFirst = holdOpen('p1', first)
    await flush()
    expect(first).not.toHaveBeenCalled()
    expect(held.map((lock) => lock.name)).toEqual([openLockName('p1')])

    const second = vi.fn()
    vi.stubGlobal('navigator', { ...navigator, locks: locksOf('tab-2', held) })
    const releaseSecond = holdOpen('p1', second)
    await flush()
    expect(second).toHaveBeenCalledTimes(1)
    expect(second.mock.calls[0]?.[0]).toMatchObject({ kind: 'info', text: 'This project is open in another tab.' })

    // The first tab leaves: a third tab opening the project now is not told.
    releaseFirst()
    releaseSecond()
    await flush()
    expect(held).toEqual([])
    const third = vi.fn()
    vi.stubGlobal('navigator', { ...navigator, locks: locksOf('tab-3', held) })
    holdOpen('p1', third)()
    await flush()
    expect(third).not.toHaveBeenCalled()
    vi.unstubAllGlobals()
  })
})
