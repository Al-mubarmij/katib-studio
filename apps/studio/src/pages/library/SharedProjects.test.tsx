/**
 * The library's shared projects (S-5, rebuilt by S-12 from `a-shared-item-in-the-file-list.md`,
 * `leaving-a-shared-item.md` and `deleting-a-shared-item.md`): one card per shared project,
 * read from the person's list on the server, never from a copy on this device; the facts and the
 * menu of the person's role; Leave confirmed by "Remove my access"; the owner's Move to trash
 * confirmed by "Move project to trash"; "Shared with me", the most recent share first; this
 * device's copies kept in step with the list; and none of it while accounts are not shown. A real
 * `LibraryPage`, `StudioProvider` (memory door) and `AccountProvider`; only `fetch` is faked.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { WAIT_MS } from '@/testWaits'
import type { Project, StudioDocument } from '@katib/core'
import { StudioProvider } from '@/features/session/StudioProvider'
import { createMemoryStorage, type StudioStorage } from '@/shared/persistence/studioStorage'
import { AccountProvider } from '@/features/account/react/AccountContext'
import { fakeSharingFetch, sharingServer, type FakeSharingServer } from '@/features/sharing/testing/fakeSharingServer'
import type { SharedProjectListing } from '@/features/sharing/sharingClient'
import { collectionsView, projectContents, type ClientSnapshot, type ProjectContents } from '@katib/core/sharedProject'
import { tooltipTextOf } from '@/testTooltip'
import { LibraryPage } from './LibraryPage'
import { relativeTime } from './library-format'

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

const AT = '2026-09-23T10:00:00.000Z'

let container: HTMLDivElement
let root: Root | null = null

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  container = document.createElement('div')
  document.body.append(container)
})

afterEach(() => {
  act(() => root?.unmount())
  root = null
  container.remove()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
  vi.unstubAllGlobals()
})

async function flush() {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0))
  })
}

/**
 * Flushes until `done` holds. A wall-clock deadline, `lazyViewReady`'s own reasoning: the first
 * dynamic `import()` in a file pays a real module transform, longer under a loaded full run
 * than any fixed number of turns; ten seconds is a backstop, never a wait actually spent.
 */
async function until(done: () => boolean, what: string) {
  const deadline = Date.now() + WAIT_MS
  while (!done() && Date.now() < deadline) {
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 5))
    })
  }
  if (!done()) throw new Error(`never happened: ${what}`)
}

function project(id: string, title: string, sharedId?: string): Project {
  return { id, title, createdAt: AT, updatedAt: AT, documentIds: [`${id}-doc`], sharedMaterials: [], ...(sharedId ? { sharedId } : {}) }
}

function doc(projectId: string): StudioDocument {
  return { id: `${projectId}-doc`, title: 'Script', formatId: 'format.long-video', status: 'draft', sections: [], projectId, createdAt: AT, updatedAt: AT }
}

const DAY = 24 * 60 * 60 * 1000

function listing(overrides: Partial<SharedProjectListing> & Pick<SharedProjectListing, 'id' | 'name'>): SharedProjectListing {
  return { role: 'editor', ownerId: 'sam', ownerName: 'Sam', updatedAt: Date.parse(AT), sharedAt: Date.parse(AT), trashedAt: null, members: 2, type: null, ...overrides }
}

const MINE = listing({ id: 'srv-1', name: 'Episode 12', role: 'owner', ownerId: 'me', ownerName: 'Mona' })
const THEIRS = listing({ id: 'srv-2', name: 'Their show', sharedAt: Date.parse(AT) - 2 * DAY })
const VIEWED = listing({ id: 'srv-3', name: 'Launch', role: 'viewer', ownerId: 'lee', ownerName: 'Lee', sharedAt: Date.parse(AT) - DAY })
const LISTINGS = [MINE, THEIRS, VIEWED]

const ME = { id: 'me', name: 'Mona', email: 'mona@example.com' }

/** A device's copy of a project whose own record holds its type, with two documents, the
 *  later changed at `AT`. */
function copyOf(typeId: string): ClientSnapshot {
  return {
    clientId: 'me:1',
    lastRef: 0,
    lastSeq: 0,
    role: 'editor',
    records: {
      collections: {
        project: { p9: { title: 'Their show', metadata: { projectTypeId: typeId } } },
        projectDocuments: { e1: { documentId: 'd1', order: 'a' }, e2: { documentId: 'd2', order: 'b' } },
        document: { d1: { updatedAt: '2026-09-20T10:00:00.000Z' }, d2: { updatedAt: AT } },
      },
    },
    outbox: [],
    documents: [],
  }
}

/** A copy as the engine writes it: the snapshot, with what it holds read from it (ACCT-3). */
function keptCopy(typeId: string): { snapshot: ClientSnapshot; contents: ProjectContents } {
  const snapshot = copyOf(typeId)
  return { snapshot, contents: projectContents(collectionsView(snapshot.records.collections)) }
}

/** The library over a memory door holding "Episode 12" still linked to the server (S-5's frozen
 *  copy of a project this device shared) and "Notes", the writer's own. */
async function mountLibrary(server: FakeSharingServer, search: string, storage: StudioStorage = createMemoryStorage()) {
  await storage.projects.save(project('p1', 'Episode 12', 'srv-1'))
  await storage.projects.save(project('p2', 'Notes'))
  await storage.documents.save(doc('p1'))
  await storage.documents.save(doc('p2'))
  vi.stubGlobal('fetch', fakeSharingFetch(server))
  root = createRoot(container)
  act(() => {
    root!.render(
      <StudioProvider storage={storage}>
        <AccountProvider search={search}>
          <LibraryPage />
        </AccountProvider>
      </StudioProvider>,
    )
  })
  await until(() => container.querySelector('button[aria-label="Open Notes"]') !== null, 'the library')
  await until(() => server.calls.some((call) => call.path === '/api/switch'), 'the switch asked')
  for (let turn = 0; turn < 4; turn += 1) await flush()
  return storage
}

/** A card, by the project's name: a shared card's heading button carries the name alone. */
function sharedCard(title: string): HTMLElement | null {
  return [...container.querySelectorAll<HTMLButtonElement>('.project-open')].find((button) => button.textContent === title)?.closest('li') ?? null
}

function card(title: string): HTMLElement {
  const found = sharedCard(title)
  if (!found) throw new Error(`no card "${title}"`)
  return found
}

const cardNames = () => [...container.querySelectorAll<HTMLButtonElement>('.project-open')].map((button) => button.textContent)

function rowsOf(title: string): HTMLButtonElement[] {
  act(() => card(title).querySelector<HTMLButtonElement>(`[aria-label="More actions for ${title}"]`)!.click())
  return [...document.querySelectorAll<HTMLButtonElement>('[role="menu"] [role="menuitem"]')]
}
const labelOf = (row: HTMLElement) => row.querySelector('.ed-menu-label')?.textContent
const rowNamed = (rows: HTMLButtonElement[], label: string) => rows.find((row) => labelOf(row) === label)!
function closeMenu() {
  act(() => {
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
  })
}
const buttonIn = (element: HTMLElement, text: string) => [...element.querySelectorAll('button')].find((button) => button.textContent === text)

describe("the library's shared projects (S-12)", () => {
  it('shows one card per shared project, from the server, with the facts of the record', async () => {
    const server = sharingServer({ person: ME, projects: LISTINGS })
    // This device has had "Their show" open, so its copy knows the project's type.
    const storage = createMemoryStorage()
    await storage.sharedCopies.update('me', 'srv-2', { personName: 'Mona', ...keptCopy('project.long-video') }, true)
    await mountLibrary(server, '?preview=shared', storage)
    await until(() => sharedCard('Their show') !== null, 'the shared projects')

    // "Episode 12" once, from the server: the local copy S-5 left linked is not a card.
    expect(cardNames().filter((name) => name === 'Episode 12')).toHaveLength(1)
    expect(container.querySelector('button[aria-label="Open Episode 12"]')).toBeNull()
    // The owner's own item, which the list names no type for and this device holds no copy of
    // yet: nothing is guessed, and nothing is marked.
    expect(card('Episode 12').querySelector('.project-meta')!.textContent).toBe('')
    // Someone else's: every card's facts (ACCT-3), its owner among them, the count and the time
    // read from this device's copy: when its newest document changed.
    const facts = [...card('Their show').querySelectorAll('.project-meta > *')].map((element) => element.textContent)
    expect(facts.slice(0, 3)).toEqual(['YouTube video', 'Sam', '2 documents'])
    expect(facts[3]).toBe(relativeTime(AT))
    expect(facts).toHaveLength(4)
    for (const name of ['Episode 12', 'Their show']) {
      expect(card(name).textContent).not.toContain('Owned by')
      expect(card(name).querySelector('.project-shared')).toBeNull()
    }
  })

  it("shows the type the server's list names, on a device where the project was never open (S-12b)", async () => {
    const typed = [{ ...MINE, type: 'project.long-video' }, { ...THEIRS, type: 'project.long-video' }, VIEWED]
    const server = sharingServer({ person: ME, projects: typed })
    await mountLibrary(server, '?preview=shared')
    await until(() => sharedCard('Their show') !== null, 'the shared projects')
    expect(card('Episode 12').querySelector('.project-meta')!.textContent).toBe('YouTube video')
    const facts = [...card('Their show').querySelectorAll('.project-meta > *')].map((element) => element.textContent)
    // Never open here: no copy yet, so no count and no time, only what the list says.
    expect(facts).toEqual(['YouTube video', 'Sam'])
    // A project the list names no type for, never open here, shows none.
    expect(card('Launch').querySelector('.tag')).toBeNull()
  })

  it('reads each card live from its copy: a copy written after the list was read, changed, or gone (ACCT-3)', async () => {
    const server = sharingServer({ person: ME, projects: LISTINGS })
    const storage = await mountLibrary(server, '?preview=shared')
    await until(() => sharedCard('Their show') !== null, 'the shared projects')
    const facts = () => [...card('Their show').querySelectorAll('.project-meta > *')].map((element) => element.textContent)
    expect(facts()).toEqual(['Sam'])
    const listReads = () => server.calls.filter((call) => call.method === 'GET' && call.path === '/api/projects').length
    const readBefore = listReads()

    // Its copy arrives (the move at sign-in, or ACCT-6 keeping it here): nothing says so but the
    // store, and the card reads it.
    await act(async () => {
      await storage.sharedCopies.update('me', 'srv-2', { personName: 'Mona', ...keptCopy('project.long-video') }, true)
    })
    await until(() => facts().length === 4, 'the facts from the copy')
    expect(facts()).toEqual(['YouTube video', 'Sam', '2 documents', relativeTime(AT)])
    // Someone writes in it: the copy's facts change, and so does the card.
    const LATER = '2026-09-27T10:00:00.000Z'
    await act(async () => {
      await storage.sharedCopies.update('me', 'srv-2', { contents: { documentCount: 3, lastWorkedAt: LATER } }, false)
    })
    await until(() => facts()[2] === '3 documents', 'the new count')
    expect(facts()).toEqual(['YouTube video', 'Sam', '3 documents', relativeTime(LATER)])
    // The copy goes: the card says only what the list says.
    await act(async () => {
      await storage.sharedCopies.remove('me', 'srv-2')
    })
    await until(() => facts().length === 1, 'the copy gone')
    expect(facts()).toEqual(['Sam'])
    // All of it read from the copies alone: the list was not asked for again.
    expect(listReads()).toBe(readBefore)
  })

  it('keeps only what someone else owns under "Shared with me", the most recent share first', async () => {
    const server = sharingServer({ person: ME, projects: LISTINGS })
    await mountLibrary(server, '?preview=shared')
    await until(() => sharedCard('Their show') !== null, 'the shared projects')
    const filter = [...container.querySelectorAll('button')].find((b) => b.textContent === 'Shared with me')!
    expect(filter.getAttribute('aria-pressed')).toBe('false')
    act(() => {
      filter.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    await flush()
    expect(filter.getAttribute('aria-pressed')).toBe('true')
    expect(cardNames()).toEqual(['Launch', 'Their show'])
    // Here the time on each card is when it was shared, the list's order (Drive).
    expect(card('Their show').querySelector('.project-updated')!.textContent).toBe(relativeTime(new Date(THEIRS.sharedAt).toISOString()))
  })

  it("gives each card the menu of the person's role, in the record's order", async () => {
    const server = sharingServer({ person: ME, projects: LISTINGS })
    await mountLibrary(server, '?preview=shared')
    await until(() => sharedCard('Launch') !== null, 'the shared projects')

    expect(rowsOf('Episode 12').map(labelOf)).toEqual(['Open', 'Copy link', 'Share', 'Duplicate', 'Rename', 'Move to trash'])
    closeMenu()
    const editor = rowsOf('Their show')
    expect(editor.map(labelOf)).toEqual(['Open', 'Copy link', 'Share', 'Duplicate', 'Rename', 'Leave'])
    expect(rowNamed(editor, 'Rename').hasAttribute('aria-disabled')).toBe(false)
    closeMenu()
    // A viewer's Rename stays in the menu, unavailable, with the reason (ADR 0236 §1 point 8).
    const viewer = rowsOf('Launch')
    expect(rowNamed(viewer, 'Rename').getAttribute('aria-disabled')).toBe('true')
    expect(tooltipTextOf(rowNamed(viewer, 'Rename'))).toBe('You can view this project but not change it.')
    closeMenu()
    // The writer's own project keeps its own card.
    act(() => container.querySelector<HTMLButtonElement>('[aria-label="More actions for Notes"]')!.click())
    expect([...document.querySelectorAll<HTMLButtonElement>('[role="menu"] [role="menuitem"]')].map(labelOf)).toEqual(['Rename…', 'Duplicate', 'Download a copy (.ktb)…', 'Move to trash'])
    closeMenu()
  })

  it('opens the menu at a right click on the card, as a file list does', async () => {
    const server = sharingServer({ person: ME, projects: LISTINGS })
    await mountLibrary(server, '?preview=shared')
    await until(() => sharedCard('Their show') !== null, 'the shared projects')
    act(() => {
      card('Their show').dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 40, clientY: 60 }))
    })
    expect([...document.querySelectorAll('[role="menu"] [role="menuitem"]')].map((row) => row.querySelector('.ed-menu-label')?.textContent)).toContain('Leave')
    closeMenu()
  })

  it('leaves a project from its card, confirmed by "Remove my access", and the card goes without a word', async () => {
    const server = sharingServer({ person: ME, projects: LISTINGS })
    await mountLibrary(server, '?preview=shared')
    await until(() => sharedCard('Their show') !== null, 'the shared projects')
    const leave = rowNamed(rowsOf('Their show'), 'Leave')
    act(() => leave.click())
    const confirm = buttonIn(card('Their show'), 'Remove my access')!
    expect(card('Their show').querySelector('.project-actions')!.textContent).toBe('Remove my access')
    server.projects = LISTINGS.filter((one) => one.id !== 'srv-2')
    act(() => confirm.click())
    await until(() => server.calls.some((call) => call.method === 'POST' && call.path === '/api/projects/srv-2/leave'), 'the leave sent')
    await until(() => sharedCard('Their show') === null, 'the card gone')
    expect(container.querySelector('.toast')).toBeNull()
  })

  it('keeps the project as it was when the confirmation is dismissed', async () => {
    const server = sharingServer({ person: ME, projects: LISTINGS })
    await mountLibrary(server, '?preview=shared')
    await until(() => sharedCard('Their show') !== null, 'the shared projects')
    const leave = rowNamed(rowsOf('Their show'), 'Leave')
    act(() => leave.click())
    act(() => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    })
    expect(buttonIn(card('Their show'), 'Remove my access')).toBeUndefined()
    expect(server.calls.some((call) => call.path.endsWith('/leave'))).toBe(false)
  })

  it("moves the owner's project to the Trash, confirmed by \"Move project to trash\", and it leaves the list", async () => {
    const server = sharingServer({ person: ME, projects: LISTINGS })
    await mountLibrary(server, '?preview=shared')
    await until(() => sharedCard('Episode 12') !== null, 'the shared projects')
    const trash = rowNamed(rowsOf('Episode 12'), 'Move to trash')
    act(() => trash.click())
    server.projects = [{ ...MINE, trashedAt: Date.parse(AT) }, THEIRS, VIEWED]
    act(() => buttonIn(card('Episode 12'), 'Move project to trash')!.click())
    await until(() => server.calls.some((call) => call.method === 'POST' && call.path === '/api/projects/srv-1/trash'), 'the move sent')
    await until(() => sharedCard('Episode 12') === null, 'the card gone')
    // Everyone else's cards are as they were.
    expect(sharedCard('Their show')).not.toBeNull()

    // In the Trash, with how long it stays there, in Drive's words (S-12b).
    act(() => container.querySelector<HTMLButtonElement>('.trash-card')!.click())
    await until(() => container.querySelector('.library__title')?.textContent === 'Trash', 'the Trash')
    expect([...container.querySelectorAll('.doc-row .doc-title')].map((title) => title.textContent)).toEqual(['Episode 12'])
    expect(container.querySelector('.trash-retention')?.textContent).toBe('Projects on your account remain in Trash for 30 days, then they’re deleted forever.')
  })

  it('duplicates a shared project into a project of the writer’s own, named “[name] (Copy)”, as an own one is (the journey’s row 5)', async () => {
    const server = sharingServer({ person: ME, projects: LISTINGS })
    const memory = createMemoryStorage()
    // The shared project as the server holds it, open here: the project and its one document.
    const held = { project: project('p1', 'Episode 12', 'srv-1'), documents: [doc('p1')], takes: {}, cuts: {}, savedLines: [], versions: {} }
    const storage: StudioStorage = {
      ...memory,
      live: {
        ...memory.live,
        content: (sharedId) => (sharedId === 'srv-1' ? held : null),
        open: () => Promise.resolve({ ok: true, projectId: 'p1', documentId: 'p1-doc' }),
        release: () => {},
      },
    }
    await mountLibrary(server, '?preview=shared', storage)
    await until(() => sharedCard('Episode 12') !== null, 'the shared projects')
    const duplicate = rowNamed(rowsOf('Episode 12'), 'Duplicate')
    act(() => duplicate.click())
    await until(() => container.querySelector('button[aria-label="Open Episode 12 (Copy)"]') !== null, 'the copy')

    const copy = (await storage.projects.list()).find((candidate) => candidate.title === 'Episode 12 (Copy)')!
    // A project of the writer's own: no link to the server, its own ids, the document with it.
    expect(copy.sharedId).toBeUndefined()
    expect(copy.id).not.toBe('p1')
    expect((await storage.documents.list()).filter((summary) => summary.projectId === copy.id)).toHaveLength(1)
    // The shared project keeps its name.
    expect(sharedCard('Episode 12')).not.toBeNull()
  })

  it("says at the foot of the library, back online, that a project's offline changes have not synced, until Later (S-12b)", async () => {
    const server = sharingServer({ person: ME, projects: LISTINGS })
    const storage = createMemoryStorage()
    // "Their show" holds a change made here that the server does not have yet; "Launch" is settled.
    await storage.sharedCopies.update('me', 'srv-2', { personName: 'Mona', snapshot: { ...copyOf('project.long-video'), outbox: [{ ref: 1, frame: {} }] } as never }, true)
    await storage.sharedCopies.update('me', 'srv-3', { personName: 'Mona', ...keptCopy('project.long-video') }, true)
    await mountLibrary(server, '?preview=shared', storage)
    const banner = () => container.querySelector<HTMLElement>('.offline-banner')
    await until(() => banner() !== null, 'the banner')
    expect(banner()!.querySelector('.toast__text')?.textContent).toBe("Changes you made to Their show while offline haven't synced yet.")
    expect([...banner()!.querySelectorAll('button')].map((button) => button.textContent)).toEqual(['Open to sync', 'Later'])
    act(() => buttonIn(banner()!, 'Later')!.click())
    expect(banner()).toBeNull()
  })

  it("keeps this device's copies in step with the list: a copy of a project no longer in it goes", async () => {
    const server = sharingServer({ person: ME, projects: LISTINGS })
    const storage = createMemoryStorage()
    await storage.sharedCopies.update('me', 'srv-2', { personName: 'Mona' }, true)
    await storage.sharedCopies.update('me', 'srv-gone', { personName: 'Mona' }, true)
    // Another account's copy on the same browser is never touched.
    await storage.sharedCopies.update('someone-else', 'srv-gone', { personName: 'Ali' }, true)
    await mountLibrary(server, '?preview=shared', storage)
    await until(() => sharedCard('Their show') !== null, 'the shared projects')
    let mine = await storage.sharedCopies.list('me')
    for (let turn = 0; turn < 100 && mine.length !== 1; turn += 1) {
      await flush()
      mine = await storage.sharedCopies.list('me')
    }
    expect(mine).toHaveLength(1)
    const [kept] = await storage.sharedCopies.list('me')
    expect(kept).toMatchObject({ sharedId: 'srv-2', listing: { id: 'srv-2', name: 'Their show', role: 'editor' } })
    expect(await storage.sharedCopies.list('someone-else')).toHaveLength(1)
  })

  it('leaves a linked copy the list does not hold as it is, unshown', async () => {
    const server = sharingServer({ person: ME, projects: [THEIRS] })
    const storage = await mountLibrary(server, '?preview=shared')
    await until(() => sharedCard('Their show') !== null, 'the shared projects')
    expect(sharedCard('Episode 12')).toBeNull()
    expect(container.querySelector('button[aria-label="Open Episode 12"]')).toBeNull()
    expect(container.textContent).not.toContain('is no longer shared')
    expect((await storage.projects.list()).find((one) => one.id === 'p1')).toMatchObject({ sharedId: 'srv-1' })
    expect(await storage.documents.get('p1-doc')).toBeDefined()
  })

  it("shows this device's copies as the cards with no connection, for the person last signed in here", async () => {
    const storage = createMemoryStorage()
    await storage.sharedCopies.rememberPerson(ME)
    // Opened here before: its copy holds the project, so it opens and edits with no connection.
    await storage.sharedCopies.update('me', 'srv-2', { personName: 'Mona', listing: THEIRS, ...keptCopy('project.long-video') }, true)
    // Named by the list but never opened here: nothing of it is on this device to open.
    await storage.sharedCopies.update('me', 'srv-3', { personName: 'Mona', listing: VIEWED }, true)
    await storage.projects.save(project('p2', 'Notes'))
    await storage.documents.save(doc('p2'))
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.reject(new TypeError('Failed to fetch'))),
    )
    root = createRoot(container)
    act(() => {
      root!.render(
        <StudioProvider storage={storage}>
          <AccountProvider>
            <LibraryPage />
          </AccountProvider>
        </StudioProvider>,
      )
    })
    await until(() => sharedCard('Their show') !== null, "the copy's card")
    expect(sharedCard('Launch')).toBeNull()
    const facts = [...card('Their show').querySelectorAll('.project-meta > *')].map((element) => element.textContent)
    expect(facts).toEqual(['YouTube video', 'Sam', '2 documents', relativeTime(AT)])
    expect(rowsOf('Their show').map(labelOf)).toEqual(['Open', 'Copy link', 'Share', 'Duplicate', 'Rename', 'Leave'])
    closeMenu()
    expect(container.querySelector('button[aria-label="Open Notes"]')).not.toBeNull()
  })

  it('mounts the account corner at the library\'s own header size (T1)', async () => {
    const server = sharingServer({ person: ME, projects: LISTINGS })
    await mountLibrary(server, '?preview=shared')
    await until(() => container.querySelector('.acct-avatar') !== null, 'the account corner')
    expect(container.querySelector('.acct-avatar')?.classList.contains('acct-avatar--library')).toBe(true)
  })

  it('shows none of it while accounts are not shown', async () => {
    const server = sharingServer({ signIn: 'allow-list', person: ME, projects: LISTINGS })
    await mountLibrary(server, '')
    expect(sharedCard('Their show')).toBeNull()
    expect([...container.querySelectorAll('button')].some((b) => b.textContent === 'Shared with me')).toBe(false)
    expect(server.calls.some((call) => call.path === '/api/projects')).toBe(false)
  })
})
