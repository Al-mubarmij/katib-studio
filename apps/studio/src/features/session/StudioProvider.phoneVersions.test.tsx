/**
 * A phone saves as it changes and keeps versions by the shared project's rule (ADR 0247
 * point 7; ADR 0236 §4): a save two seconds after a pause writes the document, a version is
 * kept once a change has stood `HISTORY_EVERY_MS`, and again on leaving the document or when
 * the page goes out of sight. The desk's Save keeps one every time (ADR 0011).
 *
 * The real provider in a real (headless) React tree, with the clock under the test's hand.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { listFormats } from '@katib/packs'
import {
  createProject,
  HISTORY_EVERY_MS,
  type DocumentRepository,
  type DocumentSummary,
  type Project,
  type ProjectRepository,
  type StudioDocument,
} from '@katib/core'
import { StudioProvider, useStudio, type StudioValue } from './StudioProvider'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'
import { COMPACT_QUERY } from '@/shared/useCompactShell'
import { readBackup, writeBackup } from '@/shared/persistence/crashBackup'

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

class MemoryDocuments implements DocumentRepository {
  readonly docs = new Map<string, StudioDocument>()
  writes = 0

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

  /** While set, a save is refused with this. */
  refuses: Error | null = null

  save(doc: StudioDocument): Promise<void> {
    if (this.refuses) return Promise.reject(this.refuses)
    this.writes += 1
    this.docs.set(doc.id, doc)
    return Promise.resolve()
  }

  delete(id: string): Promise<void> {
    this.docs.delete(id)
    return Promise.resolve()
  }
}

const projects = new Map<string, Project>()
const projectRepository: ProjectRepository = {
  list: () => Promise.resolve([...projects.values()]),
  save: (project) => {
    projects.set(project.id, project)
    return Promise.resolve()
  },
  delete: (id) => {
    projects.delete(id)
    return Promise.resolve()
  },
}

/** A project of the writer's own, where words wait for Save (the Notebook saves as it changes, ADR 0262). */
const OWN = createProject({ id: 'own', now: '2026-01-01T00:00:00.000Z' })

let root: Root | null = null
let container: HTMLElement | null = null
let latest: StudioValue | null = null
let repository = new MemoryDocuments()
const studio = (): StudioValue => {
  if (!latest) throw new Error('the studio never rendered')
  return latest
}

/** The window's width: a phone's (under 600) or the desk's. */
function windowIs(width: 'phone' | 'desk') {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: width === 'phone' && query === COMPACT_QUERY,
    media: query,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }))
}

async function mount() {
  function Probe() {
    latest = useStudio()
    return null
  }
  repository = new MemoryDocuments()
  projects.set(OWN.id, OWN)
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  act(() => {
    root?.render(
      <StudioProvider storage={createBrowserStorage({ documents: repository, projects: projectRepository })}>
        <Probe />
      </StudioProvider>,
    )
  })
  // A phone's saving is fetched when it is first drawn (`phoneSaving.tsx`).
  await act(async () => {
    await vi.dynamicImportSettled()
  })
}

/** Open a fresh document and hand back its id and its first section's. */
async function openADocument(): Promise<{ docId: string; sectionId: string }> {
  const format = listFormats()[0]
  if (!format) throw new Error('no formats')
  await act(async () => {
    await studio().createDocument(format.id, OWN.id)
  })
  const doc = studio().activeDocument
  const first = doc?.sections[0]
  if (!doc || !first) throw new Error('the new document has no sections')
  return { docId: doc.id, sectionId: first.id }
}

/** Let the clock run, with every timer and promise it wakes. */
async function wait(ms: number) {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms)
  })
}

/** Write, then rest long enough for a phone's save after a pause. */
async function writeAndRest(sectionId: string, body: string) {
  act(() => studio().editSection(sectionId, { body }))
  await wait(2_500)
}

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  projects.clear()
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] })
})

afterEach(() => {
  if (root) act(() => root?.unmount())
  root = null
  container?.remove()
  container = null
  latest = null
  vi.useRealTimers()
  vi.unstubAllGlobals()
  localStorage.clear()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

it.each(['desk', 'phone'] as const)('%s: what is typed as a save begins is not taken for saved', async (width) => {
  windowIs(width)
  await mount()
  const { docId, sectionId } = await openADocument()
  act(() => studio().editSection(sectionId, { body: 'Eleven' }))
  await act(async () => {
    const saved = studio().save()
    vi.setSystemTime(Date.now() + 5)
    studio().editSection(sectionId, { body: 'Eleven keys' })
    vi.setSystemTime(Date.now() + 5)
    await saved
  })
  expect(repository.docs.get(docId)?.sections[0]?.body).toBe('Eleven')
  expect(studio().dirty).toBe(true)
  // And its backup is newer than what was stored, so it is offered or taken in after a reload.
  window.dispatchEvent(new Event('beforeunload', { cancelable: true }))
  expect(readBackup(docId)!.doc.sections[0]?.body).toBe('Eleven keys')
  expect(readBackup(docId)!.backedUpAt > repository.docs.get(docId)!.updatedAt).toBe(true)
})

describe('a note is stored with its first letter (ADR 0262)', () => {
  it.each(['desk', 'phone'] as const)('%s: nothing typed is nothing stored, and the first letter waits for no pause', async (width) => {
    windowIs(width)
    await mount()
    await act(async () => {
      await studio().startNote()
    })
    const note = studio().activeDocument!
    await wait(5_000)
    expect(repository.docs.size).toBe(0)

    act(() => studio().editSection(note.sections[0]!.id, { body: 'K' }))
    await wait(0)
    expect(repository.docs.get(note.id)?.sections[0]?.body).toBe('K')
    expect(studio().dirty).toBe(false)
    expect(studio().documents.map(({ id }) => id)).toEqual([note.id])

    // What follows waits for its pause, as it did.
    act(() => studio().editSection(note.sections[0]!.id, { body: 'Keys' }))
    await wait(0)
    expect(repository.docs.get(note.id)?.sections[0]?.body).toBe('K')
    await wait(2_500)
    expect(repository.docs.get(note.id)?.sections[0]?.body).toBe('Keys')
  })
})

describe("a phone's versions keep the shared project's rule (ADR 0247 point 7)", () => {
  it('many saves inside ten minutes keep one version, once the first change has stood that long', async () => {
    windowIs('phone')
    await mount()
    const { docId, sectionId } = await openADocument()
    const before = studio().versions(docId).length

    // A save after each pause, a minute apart, for nine minutes: every one is written...
    for (let minute = 1; minute <= 9; minute += 1) {
      await writeAndRest(sectionId, `Minute ${minute}.`)
      await wait(60_000 - 2_500)
    }
    expect(studio().dirty).toBe(false)
    expect(repository.writes).toBeGreaterThanOrEqual(9)
    expect(repository.docs.get(docId)?.sections[0]?.body).toBe('Minute 9.')
    // ...and none of them is a version yet.
    expect(studio().versions(docId)).toHaveLength(before)

    // Ten minutes after the first saved change, one version holds the latest save.
    await wait(HISTORY_EVERY_MS)
    const versions = studio().versions(docId)
    expect(versions).toHaveLength(before + 1)
    expect(versions[0]?.snapshot.sections[0]?.body).toBe('Minute 9.')
  })

  it('leaving the document keeps one version for what changed since the last', async () => {
    windowIs('phone')
    await mount()
    const { docId, sectionId } = await openADocument()
    const before = studio().versions(docId).length
    await writeAndRest(sectionId, 'Saved after a pause.')
    // The last words, not yet saved when the writer leaves.
    act(() => studio().editSection(sectionId, { body: 'Saved after a pause, and on the way out.' }))
    expect(studio().versions(docId)).toHaveLength(before)

    act(() => studio().closeDocument())
    await wait(0)

    const versions = studio().versions(docId)
    expect(versions).toHaveLength(before + 1)
    expect(versions[0]?.snapshot.sections[0]?.body).toBe('Saved after a pause, and on the way out.')
    expect(repository.docs.get(docId)?.sections[0]?.body).toBe('Saved after a pause, and on the way out.')
    // Nothing waits after it: the ten minutes pass without another.
    await wait(HISTORY_EVERY_MS)
    expect(studio().versions(docId)).toHaveLength(before + 1)
  })

  it('a document made from the page saves the last words of the one it leaves (ADR 0261)', async () => {
    windowIs('phone')
    await mount()
    const { docId, sectionId } = await openADocument()
    act(() => studio().editSection(sectionId, { body: 'Written, and left at once.' }))
    await act(() => studio().createDocument(listFormats()[0]!.id, OWN.id))
    await wait(0)
    expect(studio().activeDocument?.id).not.toBe(docId)
    expect(repository.docs.get(docId)?.sections[0]?.body).toBe('Written, and left at once.')
  })

  it('the page going out of sight keeps one version, and a second time only if something changed', async () => {
    windowIs('phone')
    await mount()
    const { docId, sectionId } = await openADocument()
    const before = studio().versions(docId).length
    await writeAndRest(sectionId, 'Written, then the phone locks.')

    const hidden = vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden')
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'))
    })
    await wait(0)
    expect(studio().versions(docId)).toHaveLength(before + 1)

    act(() => {
      document.dispatchEvent(new Event('visibilitychange'))
    })
    await wait(0)
    expect(studio().versions(docId)).toHaveLength(before + 1)
    hidden.mockRestore()
  })

  it("the desk's Save keeps a version every time, and nothing saves on its own", async () => {
    windowIs('desk')
    await mount()
    const { docId, sectionId } = await openADocument()
    const before = studio().versions(docId).length

    act(() => studio().editSection(sectionId, { body: 'Pressed once.' }))
    await wait(HISTORY_EVERY_MS)
    // Ten minutes on, the desk has written nothing by itself.
    expect(studio().dirty).toBe(true)
    expect(studio().versions(docId)).toHaveLength(before)

    await act(async () => {
      await studio().save()
    })
    act(() => studio().editSection(sectionId, { body: 'Pressed twice.' }))
    await act(async () => {
      await studio().save()
    })
    const versions = studio().versions(docId)
    expect(versions).toHaveLength(before + 2)
    expect(versions[0]?.snapshot.sections[0]?.body).toBe('Pressed twice.')
    expect(versions[0]?.parentId).toBe(versions[1]?.id)
  })
})

describe('a phone saves, fails and recovers by its own rules (ACCT-5, the phone design\'s Part 9)', () => {
  it('writing that never rests two seconds is still saved ten seconds after its first change', async () => {
    windowIs('phone')
    await mount()
    const { docId, sectionId } = await openADocument()
    const writes = repository.writes
    // A word a second for nine seconds: the pause never comes, and nothing is written.
    for (let second = 1; second <= 9; second += 1) {
      act(() => studio().editSection(sectionId, { body: `Word ${second}.` }))
      await wait(1_000)
    }
    expect(repository.writes).toBe(writes)
    // The tenth second is the ceiling.
    act(() => studio().editSection(sectionId, { body: 'Word 10.' }))
    await wait(1_000)
    expect(repository.writes).toBe(writes + 1)
    expect(repository.docs.get(docId)?.sections[0]?.body).toBe('Word 10.')
  })

  it('a save that fails is said once, in an alert, and never as a banner', async () => {
    windowIs('phone')
    await mount()
    const { sectionId } = await openADocument()
    repository.refuses = new Error('the store refused')
    act(() => studio().editSection(sectionId, { body: 'Not written.' }))
    await wait(2_500)

    const alert = document.querySelector('[role="alertdialog"]')
    expect(alert?.textContent).toContain('This change did not save')
    expect(alert?.textContent).toContain('Your changes could not be saved.')
    expect([...(alert?.querySelectorAll('button') ?? [])].map((button) => button.textContent)).toEqual(['Try again'])
    expect(studio().banner).toBeNull()
    expect(studio().dirty).toBe(true)

    // Try again fails too: the alert is down and stays down, and the work is still unsaved.
    await act(async () => {
      alert?.querySelector('button')?.click()
      await vi.advanceTimersByTimeAsync(0)
    })
    await wait(2_500)
    expect(document.querySelector('[role="alertdialog"]')).toBeNull()
    expect(studio().dirty).toBe(true)

    // Once a save works, a later failure is said again.
    repository.refuses = null
    act(() => studio().editSection(sectionId, { body: 'Written at last.' }))
    await wait(2_500)
    expect(studio().dirty).toBe(false)
    repository.refuses = new Error('the store refused')
    act(() => studio().editSection(sectionId, { body: 'Not written either.' }))
    await wait(2_500)
    expect(document.querySelector('[role="alertdialog"]')?.textContent).toContain('This change did not save')
  })

  it('a full store says so and offers a copy', async () => {
    windowIs('phone')
    await mount()
    const { sectionId } = await openADocument()
    repository.refuses = new DOMException('full', 'QuotaExceededError')
    act(() => studio().editSection(sectionId, { body: 'Not written.' }))
    await wait(2_500)
    const alert = document.querySelector('[role="alertdialog"]')
    expect(alert?.textContent).toContain('This browser’s storage for Katib Studio is full. Your work is still on screen.')
    expect([...(alert?.querySelectorAll('button') ?? [])].map((button) => button.textContent)).toEqual(['Download a copy', 'Try again'])
  })

  it('a backup newer than the document is taken in as it opens, with no strip, and what it replaced is a version', async () => {
    windowIs('phone')
    await mount()
    const { docId, sectionId } = await openADocument()
    await writeAndRest(sectionId, 'Saved.')
    act(() => studio().closeDocument())
    await wait(0)
    const saved = repository.docs.get(docId)
    if (!saved) throw new Error('the document was never saved')
    const before = studio().versions(docId).length

    // What the last save missed, as the crash backup holds it.
    const first = saved.sections[0]
    if (!first) throw new Error('the document has no section')
    const later = new Date(Date.parse(saved.updatedAt) + 5_000).toISOString()
    writeBackup({ ...saved, sections: [{ ...first, body: 'Saved, and the last words.' }, ...saved.sections.slice(1)] }, later)

    await act(async () => {
      await studio().openDocument(docId)
    })
    await wait(0)
    expect(studio().crashRestore.available).toBe(false)
    expect(studio().activeDocument?.sections[0]?.body).toBe('Saved, and the last words.')
    // The phone's own save then writes it.
    await wait(2_500)
    expect(repository.docs.get(docId)?.sections[0]?.body).toBe('Saved, and the last words.')
    // The state it replaced is in the history.
    const versions = studio().versions(docId)
    expect(versions.length).toBeGreaterThanOrEqual(before)
    expect(versions.some((version) => version.snapshot.sections[0]?.body === 'Saved.')).toBe(true)
  })

  it('the desk still offers the backup back in its strip', async () => {
    windowIs('desk')
    await mount()
    const { docId, sectionId } = await openADocument()
    act(() => studio().editSection(sectionId, { body: 'Saved.' }))
    await act(async () => {
      await studio().save()
    })
    act(() => studio().closeDocument())
    const saved = repository.docs.get(docId)
    if (!saved) throw new Error('the document was never saved')
    writeBackup({ ...saved, title: 'Typed since' }, new Date(Date.parse(saved.updatedAt) + 5_000).toISOString())
    await act(async () => {
      await studio().openDocument(docId)
    })
    expect(studio().crashRestore.available).toBe(true)
    expect(studio().activeDocument?.title).toBe(saved.title)
  })
})
