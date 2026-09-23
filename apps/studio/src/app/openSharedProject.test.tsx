/**
 * Opening a shared project (S-6a brief, "The proof"), through the real shell: from the
 * library's card for a project shared with the writer; from the card of a project this
 * machine shared (S-5 kept the server's id on it), which opens through the server and never
 * from its local copy; and from a project's link, `?project=`, where someone with no access
 * is shown "You need access" instead (S-5's window). The real `AppShell`, `StudioProvider` and
 * `AccountProvider`; the account and sharing routes faked at `fetch`
 * (`features/sharing/testing/fakeSharingServer.ts`), the project itself on the real project
 * server behind a fake socket (`features/sharing/testing/fakeProjectServer.ts`).
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Project, StudioDocument } from '@katib/core'
import { buildProjectSeed } from '@katib/core/sharedProject'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { withSharedProjects } from '@/features/sharing/sharedProjectsDoor'
import { FakeProjectServer } from '@/features/sharing/testing/fakeProjectServer'
import { fakeSharingFetch, sharingServer, type FakeSharingServer } from '@/features/sharing/testing/fakeSharingServer'
import { createMemoryStorage, type StudioStorage } from '@/shared/persistence/studioStorage'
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
  const deadline = Date.now() + 10_000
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
async function mountShell(sharing: FakeSharingServer, projects: FakeProjectServer, address: string, own = createMemoryStorage()) {
  window.history.pushState({}, '', address)
  vi.stubGlobal('fetch', fakeSharingFetch(sharing))
  door = withSharedProjects(own, (writer, emit) =>
    Promise.resolve(
      createDoor(writer, emit, {
        serverUrl: 'https://share.test',
        WebSocketImpl: projects.socketsFor({ userId: ME.id, name: ME.name, role: 'editor' }),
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

function openButton(name: string): HTMLButtonElement | null {
  return host?.querySelector<HTMLButtonElement>(`button[aria-label="Open ${name}"]`) ?? null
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
    const sharing = sharingServer({
      person: ME,
      projects: [{ id: 'srv-1', name: 'Episode 12', role: 'editor', ownerId: 'ana', ownerName: 'Ana', updatedAt: Date.parse(AT) }],
    })
    await mountShell(sharing, projects, '/?preview=shared')
    await until(() => openButton('Episode 12') !== null, 'the shared card')
    act(() => openButton('Episode 12')!.click())
    await landedOnServerCopy()
  }, 30_000)

  it('opens a project this machine shared through the server, never from its local copy', async () => {
    const projects = await projectServer()
    const own = createMemoryStorage()
    await own.projects.save({ ...PROJECT, sharedId: 'srv-1' })
    await own.documents.save(document_('d1', 'The local copy, out of date.'))
    await own.documents.save(document_('d2', 'More.'))
    const sharing = sharingServer({
      person: ME,
      projects: [{ id: 'srv-1', name: 'Episode 12', role: 'owner', ownerId: 'me', ownerName: 'Mona', updatedAt: Date.parse(AT) }],
    })
    await mountShell(sharing, projects, '/?preview=shared', own)
    await until(() => openButton('Episode 12') !== null && latest?.projects.some((project) => project.sharedId === 'srv-1') === true, 'the card')
    act(() => openButton('Episode 12')!.click())
    await landedOnServerCopy()
    // The local copy is left as it was; nothing of the server's was written over it.
    expect((await own.documents.get('d1'))!.sections[0]!.body).toBe('The local copy, out of date.')
  }, 30_000)

  it('opens a search result from a project this machine shared through the server, at that document (S-6b)', async () => {
    const projects = await projectServer()
    const own = createMemoryStorage()
    await own.projects.save({ ...PROJECT, sharedId: 'srv-1' })
    await own.documents.save(document_('d1', 'The local copy, out of date.'))
    await own.documents.save(document_('d2', 'More.'))
    const sharing = sharingServer({
      person: ME,
      projects: [{ id: 'srv-1', name: 'Episode 12', role: 'owner', ownerId: 'me', ownerName: 'Mona', updatedAt: Date.parse(AT) }],
    })
    await mountShell(sharing, projects, '/?preview=shared', own)
    const field = () => host?.querySelector<HTMLInputElement>('input[aria-label="Search all your writing"]') ?? null
    await until(() => field() !== null && latest?.projects.some((project) => project.sharedId === 'srv-1') === true, 'the search field')
    act(() => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(field(), 'local copy')
      field()!.dispatchEvent(new Event('input', { bubbles: true }))
    })
    await until(() => host?.querySelector('.search-result__btn') !== null, 'the result')
    act(() => host!.querySelector<HTMLButtonElement>('.search-result__btn')!.click())
    await landedOnServerCopy()
    expect((await own.documents.get('d1'))!.sections[0]!.body).toBe('The local copy, out of date.')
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
