/**
 * Opening a shared project (S-6a brief, "The proof"), through the real shell: from the
 * library's card for a project shared with the writer; a project this machine shared (S-5 kept
 * the server's id on it) becoming the shared project's one copy on this device (S-12, the
 * migration), keeping as a version any writing of the local copy the server does not have, and
 * adding a document the server never had; a search result from it, opening through the server;
 * and from a project's link, `?project=`, where someone with no access is shown "You need
 * access" instead (S-5's window). Signing out closes it and takes this device's copies of the
 * person's shared projects with it (S-12); while one holds work not yet on the server, Sign out
 * asks first, with Show changes listing those projects (S-12b).
 * File ▸ Show deleted documents opens the project's deleted documents, and Restore puts one back
 * for everyone (S-12). File ▸ Move to trash, the owner's, asks in its own window and the project
 * closes (S-12b). The real `AppShell`, `StudioProvider` and
 * `AccountProvider`; the account and sharing routes faked at `fetch`
 * (`features/sharing/testing/fakeSharingServer.ts`), the project itself on the real project
 * server behind a fake socket (`features/sharing/testing/fakeProjectServer.ts`).
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { WAIT_MS } from '@/testWaits'
import type { Project, StudioDocument } from '@katib/core'
import { buildProjectSeed, collectionsView, projectDocumentIds } from '@katib/core/sharedProject'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { withSharedProjects } from '@/features/sharing/sharedProjectsDoor'
import { FakeProjectServer } from '@/features/sharing/testing/fakeProjectServer'
import { fakeSharingFetch, sharingServer, type FakeSharingServer } from '@/features/sharing/testing/fakeSharingServer'
import { createMemoryStorage, type StudioStorage } from '@/shared/persistence/studioStorage'
import type { SharedProjectListing } from '@/features/sharing/sharingClient'
import { createDoor, manuscriptCodec } from '@/pages/share/sharedManuscript'
import { lazyViewReady } from '@/testLazyReady'
import { AppShell } from './AppShell'

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

const AT = '2026-09-24T10:00:00.000Z'
const ME = { id: 'me', name: 'Mona', email: 'mona@example.com' }

function document_(id: string, body: string): StudioDocument {
  return {
    id,
    title: `Document ${id}`,
    formatId: 'format.long-video',
    status: 'draft',
    sections: [{ id: `${id}-s1`, title: 'Opening', body }],
    projectId: 'p1',
    createdAt: AT,
    updatedAt: AT,
  }
}

const PROJECT: Project = { id: 'p1', title: 'Episode 12', createdAt: AT, updatedAt: AT, documentIds: ['d1', 'd2'], sharedMaterials: [] }

let root: Root | null = null
let host: HTMLElement | null = null
let latest: StudioValue | null = null
let door: StudioStorage | null = null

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
  door?.live.keepOnly(null)
  root = null
  door = null
  host?.remove()
  host = null
  latest = null
  window.history.pushState({}, '', '/')
  vi.unstubAllGlobals()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

async function flush() {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 5))
  })
}

async function until(done: () => boolean, what: string) {
  const deadline = Date.now() + WAIT_MS
  while (!done() && Date.now() < deadline) await flush()
  if (!done()) throw new Error(`never happened: ${what}`)
}

/** The project on the server, as the owner shared it: the first document says "Server words." */
async function projectServer(): Promise<FakeProjectServer> {
  const seed = buildProjectSeed(
    { project: PROJECT, documents: [document_('d1', 'Server words.'), document_('d2', 'More.')], takes: {}, cuts: {}, savedLines: [] },
    (doc) => manuscriptCodec.toManuscript(doc).toJSON(),
  )
  const server = await FakeProjectServer.create('srv-1', 'ana', seed)
  if (!server) throw new Error('node:sqlite went missing')
  return server
}

/** The shell, signed in as Mona, over the shared projects' door; `own` is this machine's. */
async function mountShell(
  sharing: FakeSharingServer,
  projects: FakeProjectServer,
  address: string,
  own = createMemoryStorage(),
  role: 'owner' | 'editor' = 'editor',
) {
  window.history.pushState({}, '', address)
  vi.stubGlobal('fetch', fakeSharingFetch(sharing))
  door = withSharedProjects(own, (writer, emit) =>
    Promise.resolve(
      createDoor(writer, emit, {
        serverUrl: 'https://share.test',
        WebSocketImpl: projects.socketsFor({ userId: ME.id, name: ME.name, role }),
        backoffMs: () => 10,
      }),
    ),
  )
  function Probe() {
    latest = useStudio()
    return null
  }
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
  act(() => {
    root!.render(
      <StudioProvider storage={door!}>
        <Probe />
        <AppShell />
      </StudioProvider>,
    )
  })
  await flush()
}

/** A shared project's card opens from its name (S-12: the heading button carries the name). */
function openButton(name: string): HTMLButtonElement | null {
  return [...(host?.querySelectorAll<HTMLButtonElement>('.project-open') ?? [])].find((button) => button.textContent === name) ?? null
}

function listing(role: 'owner' | 'editor', ownerId: string, ownerName: string): SharedProjectListing {
  return { id: 'srv-1', name: 'Episode 12', role, ownerId, ownerName, updatedAt: Date.parse(AT), sharedAt: Date.parse(AT), trashedAt: null, members: 2, type: null }
}

async function landedOnServerCopy() {
  await until(() => latest?.view === 'editor' && latest.activeDocument?.id === 'd1', 'the shared project open')
  expect(latest!.activeDocument!.sections[0]!.body).toBe('Server words.')
  expect(latest!.liveSaveState).not.toBeNull()
  await lazyViewReady(() => host)
  await until(() => (host?.querySelector('.pc-editor')?.textContent ?? '').includes('Server words.'), 'the page')
}

const hasSqlite = await import('node:sqlite').then(
  () => true,
  () => false,
)

describe.skipIf(!hasSqlite)('opening a shared project', () => {
  it('opens from the library\'s card for a project shared with the writer', async () => {
    const projects = await projectServer()
    const sharing = sharingServer({ person: ME, projects: [listing('editor', 'ana', 'Ana')] })
    await mountShell(sharing, projects, '/?preview=shared')
    await until(() => openButton('Episode 12') !== null, 'the shared card')
    act(() => openButton('Episode 12')!.click())
    await landedOnServerCopy()
  }, 30_000)

  it('makes a project this machine shared the shared project\'s one copy here, keeping the writing the server lacks', async () => {
    const projects = await projectServer()
    const own = createMemoryStorage()
    // S-5's frozen copy: d1 was written here after it was shared, d2 is as the server has it,
    // and d3 was never on the server at all.
    await own.projects.save({ ...PROJECT, documentIds: ['d1', 'd2', 'd3'], sharedId: 'srv-1' })
    await own.documents.save(document_('d1', 'The local copy, out of date.'))
    await own.documents.save(document_('d2', 'More.'))
    await own.documents.save(document_('d3', 'Written here only.'))
    const sharing = sharingServer({ person: ME, projects: [listing('owner', 'me', 'Mona')] })
    await mountShell(sharing, projects, '/?preview=shared', own)

    await until(() => openButton('Episode 12') !== null, 'the card')
    const adopted = async () => (await own.projects.list()).every((project) => project.id !== 'p1')
    for (const deadline = Date.now() + WAIT_MS; Date.now() < deadline && !(await adopted()); ) await flush()
    expect(await adopted()).toBe(true)
    // One project: no local copy left, one card.
    expect(await own.documents.get('d1')).toBeUndefined()
    expect(await own.documents.get('d2')).toBeUndefined()
    expect(await own.documents.get('d3')).toBeUndefined()
    expect([...host!.querySelectorAll('.project-open')].filter((button) => button.textContent === 'Episode 12')).toHaveLength(1)
    // No writing lost: d1's own words are a version of d1 on this device; d2's matched the server's.
    expect(own.versions.listVersions('d1').map((version) => version.snapshot.sections[0]!.body)).toEqual(['The local copy, out of date.'])
    expect(own.versions.listVersions('d2')).toEqual([])
    // d3 joined the shared project on the server.
    expect(projects.store.documentIds()).toContain('d3')
    expect(projects.core.currentDocument('d3')!.doc.textContent).toContain('Written here only.')
    // This device's copy of the shared project is the one it keeps now.
    await until(() => true, 'nothing')
    const copies = await own.sharedCopies.list(ME.id)
    expect(copies.map((copy) => copy.sharedId)).toEqual(['srv-1'])
    expect(copies[0]!.snapshot).not.toBeNull()

    act(() => openButton('Episode 12')!.click())
    await landedOnServerCopy()
  }, 30_000)

  it('opens a search result from a shared project through the server, at that document (S-6b)', async () => {
    const projects = await projectServer()
    const own = createMemoryStorage()
    await own.projects.save({ ...PROJECT, sharedId: 'srv-1' })
    await own.documents.save(document_('d1', 'Server words.'))
    await own.documents.save(document_('d2', 'More.'))
    const sharing = sharingServer({ person: ME, projects: [listing('owner', 'me', 'Mona')] })
    await mountShell(sharing, projects, '/?preview=shared', own)
    // Once the linked copy is this device's copy of the shared project, its writing is searched there.
    for (const deadline = Date.now() + WAIT_MS; Date.now() < deadline && (await own.sharedCopies.list(ME.id)).every((copy) => copy.snapshot === null); ) await flush()
    const field = () => host?.querySelector<HTMLInputElement>('input[aria-label="Search all your writing"]') ?? null
    await until(() => field() !== null, 'the search field')
    act(() => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(field(), 'Server words')
      field()!.dispatchEvent(new Event('input', { bubbles: true }))
    })
    await until(() => host?.querySelector('.search-result__btn') !== null, 'the result')
    act(() => host!.querySelector<HTMLButtonElement>('.search-result__btn')!.click())
    await landedOnServerCopy()
  }, 30_000)

  it('asks before signing out while a copy holds work not yet sent: Show changes lists it, Cancel keeps it, Discard & Sign out lets it go (S-12b)', async () => {
    const projects = await projectServer()
    const other: SharedProjectListing = { ...listing('editor', 'ana', 'Ana'), id: 'srv-2', name: 'Notes' }
    const sharing = sharingServer({ person: ME, projects: [listing('editor', 'ana', 'Ana'), other] })
    const own = createMemoryStorage()
    // A copy of another project holding a change the server never had.
    await own.sharedCopies.update(
      ME.id,
      'srv-2',
      {
        personName: ME.name,
        listing: other,
        snapshot: { clientId: 'me:old', lastRef: 1, lastSeq: 0, role: 'editor', records: { collections: {} }, outbox: [{ ref: 1, frame: {} }], documents: [] } as never,
      },
      true,
    )
    await mountShell(sharing, projects, '/?preview=shared', own)
    await until(() => openButton('Episode 12') !== null, 'the shared card')
    act(() => openButton('Episode 12')!.click())
    await landedOnServerCopy()
    let copy = await own.sharedCopies.get(ME.id, 'srv-1')
    for (let turn = 0; turn < 400 && copy?.snapshot == null; turn += 1) {
      await flush()
      copy = await own.sharedCopies.get(ME.id, 'srv-1')
    }
    expect(copy?.snapshot).not.toBeNull()

    const signOut = () => {
      act(() => host!.querySelector<HTMLButtonElement>('.acct-avatar')!.click())
      const row = [...document.querySelectorAll<HTMLElement>('[role="menuitem"]')].find((item) => item.textContent?.trim() === 'Sign out')!
      act(() => row.click())
    }
    const question = () =>
      [...document.querySelectorAll<HTMLElement>('[role="dialog"][aria-label="Sync your offline changes"]')].find((dialog) => dialog.textContent?.includes('Signing out')) ?? null
    const list = () =>
      [...document.querySelectorAll<HTMLElement>('[role="dialog"][aria-label="Sync your offline changes"]')].find((dialog) => dialog.textContent?.includes('There are unsynced changes')) ?? null
    const buttonIn = (within: HTMLElement, words: string) => [...within.querySelectorAll<HTMLButtonElement>('button')].find((button) => button.textContent?.trim() === words)!

    // S-12b: a copy holds work not yet on the server, so Sign out asks first (Figma's "Sync your
    // offline changes"), still signed in with the project open.
    signOut()
    await until(() => question() !== null, 'the question')
    expect([...question()!.querySelectorAll('.acct-actions button')].map((button) => button.textContent)).toEqual(['Discard & Sign out', 'Cancel', 'Show changes'])
    expect(latest!.view).toBe('editor')
    // Show changes: the list of the projects holding such work, by name.
    act(() => buttonIn(question()!, 'Show changes').click())
    await until(() => list()?.querySelector('li') != null, 'the list')
    expect(question()).toBeNull()
    expect([...list()!.querySelectorAll('li .share-grow')].map((name) => name.textContent)).toEqual(['Notes'])
    act(() => buttonIn(list()!, 'Later').click())
    await until(() => list() === null, 'the list closed')

    // Cancel keeps everything as it was.
    signOut()
    await until(() => question() !== null, 'the question again')
    act(() => buttonIn(question()!, 'Cancel').click())
    await until(() => question() === null, 'the question closed')
    expect(latest!.view).toBe('editor')
    expect((await own.sharedCopies.list(ME.id)).map((kept) => kept.sharedId).sort()).toEqual(['srv-1', 'srv-2'])

    // Discard & Sign out: the project closes, and this device's copies go with the work in them.
    signOut()
    await until(() => question() !== null, 'the question a third time')
    act(() => buttonIn(question()!, 'Discard & Sign out').click())
    await until(() => latest!.view === 'library' && latest!.liveSaveState === null, 'the project closed')
    await until(() => host!.querySelector('.acct-avatar') === null, 'signed out')
    let left = await own.sharedCopies.list(ME.id)
    for (let turn = 0; turn < 100 && left.length !== 0; turn += 1) {
      await flush()
      left = await own.sharedCopies.list(ME.id)
    }
    expect(left).toEqual([])
  }, 30_000)

  it("signs out at once with nothing waiting to be sent: the project closes, and everything this device kept of it goes (S-12; ACCT-4)", async () => {
    const projects = await projectServer()
    const sharing = sharingServer({ person: ME, projects: [listing('editor', 'ana', 'Ana')] })
    const own = createMemoryStorage()
    // What a project left in the writer's own stores when it moved to the server (its takes),
    // beside a document of the writer's own, whose takes are theirs.
    const takes = {
      anchors: [{ id: 'a1', sectionId: 'd1-s1', text: 'Opening' }],
      takes: [{ id: 't1', anchorId: 'a1', text: 'Another way.', preview: 'Another way.', name: '', note: '', createdAt: AT, state: 'kept' }],
    } as never
    own.takes.writeTakes('d1', takes)
    await own.documents.save({ ...document_('mine', 'My own words.'), projectId: undefined })
    own.takes.writeTakes('mine', takes)
    await mountShell(sharing, projects, '/?preview=shared', own)
    await until(() => openButton('Episode 12') !== null, 'the shared card')
    act(() => openButton('Episode 12')!.click())
    await landedOnServerCopy()
    let copy = await own.sharedCopies.get(ME.id, 'srv-1')
    for (let turn = 0; turn < 400 && copy?.snapshot == null; turn += 1) {
      await flush()
      copy = await own.sharedCopies.get(ME.id, 'srv-1')
    }
    // The document the person was last on in it is kept for them while they are signed in.
    expect(own.viewState.get('katib.sharedProjects.lastDocument') ?? '').toContain('srv-1')
    act(() => host!.querySelector<HTMLButtonElement>('.acct-avatar')!.click())
    act(() => [...document.querySelectorAll<HTMLElement>('[role="menuitem"]')].find((item) => item.textContent?.trim() === 'Sign out')!.click())
    await until(() => latest!.view === 'library' && latest!.liveSaveState === null, 'the project closed')
    expect(document.querySelector('[role="dialog"][aria-label="Sync your offline changes"]')).toBeNull()
    let left = await own.sharedCopies.list(ME.id)
    for (let turn = 0; turn < 100 && (left.length !== 0 || own.takes.readTakes('d1').takes.length !== 0); turn += 1) {
      await flush()
      left = await own.sharedCopies.list(ME.id)
    }
    expect(left).toEqual([])
    // ACCT-4: nothing of the project stays in this browser for the next person (ADR 0248 point 8).
    expect(own.viewState.get('katib.sharedProjects.lastDocument') ?? '').not.toContain('srv-1')
    expect(own.takes.readTakes('d1').takes).toEqual([])
    // The writer's own document keeps its own.
    expect(own.takes.readTakes('mine').takes).toHaveLength(1)
    expect(await own.sharedCopies.lastPerson()).toBeNull()
  }, 30_000)

  it('opens the project\'s deleted documents from File ▸ Show deleted documents, and restores one for everyone', async () => {
    const projects = await projectServer()
    const sharing = sharingServer({ person: ME, projects: [listing('editor', 'ana', 'Ana')] })
    await mountShell(sharing, projects, '/?preview=shared')
    await until(() => openButton('Episode 12') !== null, 'the shared card')
    act(() => openButton('Episode 12')!.click())
    await landedOnServerCopy()
    const onServer = () => projectDocumentIds(collectionsView(projects.store.liveRecords()))
    await act(async () => {
      await latest!.deleteDocument('d2')
    })
    await until(() => onServer().join() === 'd1', 'd2 out of the project')

    const fileMenu = [...host!.querySelectorAll<HTMLButtonElement>('button')].find((button) => button.textContent?.trim() === 'File')!
    act(() => fileMenu.click())
    const row = [...document.querySelectorAll<HTMLElement>('[role="menuitem"]')].find((item) => item.textContent?.trim().startsWith('Show deleted documents'))!
    act(() => row.click())
    await until(() => document.querySelector('[role="dialog"][aria-label="Trash"] li') !== null, 'the window')
    const trash = document.querySelector<HTMLElement>('[role="dialog"][aria-label="Trash"]')!
    expect([...trash.querySelectorAll('li')].map((item) => item.querySelector('.doc-title')?.textContent)).toEqual(['Document d2'])
    // A shared project keeps its deleted documents: Restore, and no Delete forever (S-12b).
    expect([...trash.querySelectorAll('li .doc-actions button')].map((button) => button.textContent)).toEqual(['Restore'])
    await act(async () => {
      trash.querySelector<HTMLButtonElement>('li .doc-actions button')!.click()
      await Promise.resolve()
    })
    await until(() => onServer().join() === 'd1,d2', 'd2 back in the project')
    await until(() => trash.querySelector('li') === null, 'the list emptied')
  }, 30_000)

  it("moves the owner's open project to the Trash from File ▸ Move to trash, asked first, and it closes (S-12b)", async () => {
    const projects = await projectServer()
    const sharing = sharingServer({ person: ME, projects: [listing('owner', 'me', 'Mona')] })
    await mountShell(sharing, projects, '/?preview=shared', createMemoryStorage(), 'owner')
    await until(() => openButton('Episode 12') !== null, 'the shared card')
    act(() => openButton('Episode 12')!.click())
    await landedOnServerCopy()
    await until(() => latest!.liveRole === 'owner', 'the owner\'s role')

    const openFileMenu = () => act(() => [...host!.querySelectorAll<HTMLButtonElement>('button')].find((button) => button.textContent?.trim() === 'File')!.click())
    const trashRow = () => [...document.querySelectorAll<HTMLElement>('[role="menuitem"]')].find((item) => item.textContent?.trim() === 'Move to trash')
    const confirmWindow = () => document.querySelector<HTMLElement>('[role="dialog"][aria-label="Move to trash"]')
    const trashed = () => sharing.calls.some((call) => call.method === 'POST' && call.path === '/api/projects/srv-1/trash')

    // Closing the window keeps the project as it was.
    openFileMenu()
    act(() => trashRow()!.click())
    await until(() => confirmWindow()?.querySelector('button.acct-wide') != null, 'the window')
    expect([...confirmWindow()!.querySelectorAll('button.acct-wide')].map((button) => button.textContent)).toEqual(['Move project to trash'])
    act(() => confirmWindow()!.querySelector<HTMLButtonElement>('.sw-close')!.click())
    await until(() => confirmWindow() === null, 'the window closed')
    expect(trashed()).toBe(false)
    expect(latest!.view).toBe('editor')

    // Confirmed: to the Trash, and the project closes here.
    openFileMenu()
    act(() => trashRow()!.click())
    await until(() => confirmWindow()?.querySelector('button.acct-wide') != null, 'the window again')
    act(() => confirmWindow()!.querySelector<HTMLButtonElement>('button.acct-wide')!.click())
    await until(trashed, 'the move sent')
    await until(() => latest!.view === 'library', 'the project closed')
  }, 30_000)

  it('opens from a project\'s link for someone with access', async () => {
    const projects = await projectServer()
    const sharing = sharingServer({ person: ME, linkStatus: { 'srv-1': 200 } })
    await mountShell(sharing, projects, '/?preview=shared&project=srv-1')
    await landedOnServerCopy()
  }, 30_000)

  it('shows "You need access" for someone without it, and opens nothing', async () => {
    const projects = await projectServer()
    const sharing = sharingServer({ person: ME, linkStatus: { 'srv-1': 403 } })
    await mountShell(sharing, projects, '/?preview=shared&project=srv-1')
    await until(() => [...document.querySelectorAll('[role="dialog"]')].some((el) => el.getAttribute('aria-label')?.startsWith('You need access') === true), 'You need access')
    expect(latest!.view).toBe('library')
  }, 30_000)
})
