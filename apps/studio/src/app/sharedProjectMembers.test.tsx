/**
 * Members of a shared project (S-8 brief, "The proof", rebuilt by S-12). Each studio is the real
 * shell (`AppShell`) on a real `StudioProvider`, over the shared projects' door with the canvas's
 * own codec, joined to the real project server — `apps/share`'s `ProjectRoomCore` on
 * `node:sqlite` — through a fake socket, as S-6b's and S-7's tests join them; the sharing routes
 * are faked at `fetch`, and the ones that change who is in the project act on the real object as
 * the Worker does: leaving tells it the new access, Delete forever purges it.
 *
 *  - A person removed from a project they have open only loses access (`access-ended.md`): the
 *    project closes, "You need access" shows, and this device's copy of it goes.
 *  - Leaving, from the person's own row in the Share dialog, confirmed by "Remove my access",
 *    closes the open project and this device's copy of it goes; nothing is said.
 *  - The owner's Move to trash, from the library, leaves the project open to everyone else; the
 *    owner's Trash lists it, Restore brings it back, and Delete forever ends it for everyone,
 *    whose open project closes on "You need access".
 *  - A transfer of ownership waiting for someone opens the Share dialog with the choice when
 *    they open the project, and their answer is sent.
 *
 * Skips itself where this Node has no `node:sqlite`.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { WAIT_MS } from '@/testWaits'
import type * as ProseMirrorView from 'prosemirror-view'
import type { EditorView } from 'prosemirror-view'
import type { DocTakes, Project, SavedLine, StudioDocument } from '@katib/core'
import { buildProjectSeed, type ProjectRole } from '@katib/core/sharedProject'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { withSharedProjects } from '@/features/sharing/sharedProjectsDoor'
import { FakeProjectServer } from '@/features/sharing/testing/fakeProjectServer'
import { fakeSharingFetch, sharingServer, type FakeSharingServer } from '@/features/sharing/testing/fakeSharingServer'
import type { SharedProjectListing } from '@/features/sharing/sharingClient'
import { createMemoryStorage, type StudioStorage } from '@/shared/persistence/studioStorage'
import type { Cut } from '@/shared/persistence/cutsStore'
import { createDoor, manuscriptCodec } from '@/pages/share/sharedManuscript'
import { lazyViewReady } from '@/testLazyReady'
import { AppShell } from './AppShell'

const views = vi.hoisted(() => [] as EditorView[])
vi.mock('prosemirror-view', async (importOriginal) => {
  const actual = await importOriginal<typeof ProseMirrorView>()
  class RecordedView extends actual.EditorView {
    constructor(...args: ConstructorParameters<typeof actual.EditorView>) {
      super(...args)
      views.push(this)
    }
  }
  return { ...actual, EditorView: RecordedView }
})

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

const AT = '2026-09-24T10:00:00.000Z'
const SHARED_ID = 'srv-1'
const PEOPLE: Record<string, { name: string; role: ProjectRole }> = {
  ana: { name: 'Ana', role: 'owner' },
  ben: { name: 'Ben', role: 'editor' },
  vic: { name: 'Vic', role: 'viewer' },
}

const DOCUMENT: StudioDocument = {
  id: 'd1',
  title: 'Script',
  formatId: 'format.long-video',
  status: 'draft',
  sections: [
    { id: 'd1-s1', title: 'Opening', body: 'The first words.' },
    { id: 'd1-s2', title: 'Middle', body: 'The middle words.' },
  ],
  comments: [{ id: 'c1', anchor: { sectionId: 'd1-s2' } as never, body: 'Check this', state: 'open', createdAt: AT, updatedAt: AT }],
  projectId: 'p1',
  createdAt: AT,
  updatedAt: AT,
}
const PROJECT: Project = { id: 'p1', title: 'Episode 12', createdAt: AT, updatedAt: AT, documentIds: ['d1'], sharedMaterials: [] }
const TAKES: DocTakes = {
  anchors: [{ id: 'a1', sectionId: 'd1-s1', text: 'The first words.', currentId: 't1' }],
  takes: [{ id: 't1', anchorId: 'a1', text: 'Other first words.', preview: 'Other first words.', name: '', note: '', createdAt: AT, state: 'kept' }],
}
const CUT: Cut = { id: 'cut1', docId: 'd1', section: { id: 'd1-s9', title: 'Gone', body: 'Cut text' }, title: 'Gone', preview: 'Cut text', cutAt: AT }
const LINE: SavedLine = { id: 'l1', text: 'A line', docId: 'd1', docTitle: 'Script', sectionId: 'd1-s1', sectionTitle: 'Opening', savedAt: AT }

interface Studio {
  readonly name: string
  readonly userId: string
  readonly host: HTMLElement
  readonly root: Root
  /** The writer's own door, under the shared projects' one. */
  readonly own: StudioStorage
  readonly door: StudioStorage
  latest: StudioValue | null
}

const mounted: Studio[] = []

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  views.length = 0
  window.history.pushState({}, '', '/?preview=shared')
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
  for (const studio of mounted.splice(0)) {
    act(() => studio.root.unmount())
    studio.door.live.keepOnly(null)
    studio.host.remove()
  }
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

async function projectServer(): Promise<FakeProjectServer> {
  const seed = buildProjectSeed(
    { project: PROJECT, documents: [DOCUMENT], takes: { d1: TAKES }, cuts: { d1: [CUT] }, savedLines: [LINE] },
    (doc) => manuscriptCodec.toManuscript(doc).toJSON(),
  )
  const server = await FakeProjectServer.create(SHARED_ID, 'ana', seed)
  if (!server) throw new Error('node:sqlite went missing')
  await server.core.onAlarm() // the project as it was shared: the first version
  return server
}

function listingFor(userId: string, trashedAt: number | null = null): SharedProjectListing {
  return { id: SHARED_ID, name: 'Episode 12', role: PEOPLE[userId]!.role, ownerId: 'ana', ownerName: PEOPLE.ana!.name, updatedAt: Date.parse(AT), sharedAt: Date.parse(AT), trashedAt, members: 2, type: null }
}

/**
 * `userId` is no longer in the project, removed or gone of their own accord, as the Worker does
 * it: the database first, so their list no longer names the project and a connection of theirs is
 * refused, then the object is told, which closes theirs out. A list that still named it would have
 * this device keep the project again (ACCT-6), which the real list never asks for.
 */
function endAccess(server: FakeProjectServer, sharing: FakeSharingServer, userId: string): void {
  sharing.projects = sharing.projects.filter((listing) => listing.id !== SHARED_ID)
  server.updateAccess({ requestsWaiting: 0, generalAccess: 'off', members: Object.fromEntries(Object.entries(PEOPLE).filter(([id]) => id !== userId).map(([id, person]) => [id, person.role])) })
}

/**
 * The sharing routes, faked at `fetch` for the person signed in (`userId`), with the project's
 * people as the server lists them; leaving and deleting act on the real object as the Worker's
 * routes do.
 */
function serve(server: FakeProjectServer, userId: string, extra: Partial<FakeSharingServer> = {}): FakeSharingServer {
  const sharing = sharingServer({
    person: { id: userId, name: PEOPLE[userId]!.name, email: `${userId}@example.com` },
    people: {
      [SHARED_ID]: {
        name: 'Episode 12',
        role: PEOPLE[userId]!.role,
        generalAccess: 'off',
        people: Object.entries(PEOPLE).map(([id, person]) => ({ userId: id, name: person.name, email: `${id}@example.com`, role: person.role })),
        pending: [],
      },
    },
    // The account's own list of shared projects (`GET /api/projects`), as it would really
    // read while this person is still in it — a removed person's linked copy (the remains
    // brief) reads this to tell an actually-stale link apart from one that is merely open.
    projects: [listingFor(userId)],
    ...extra,
  })
  const answer = fakeSharingFetch(sharing)
  vi.stubGlobal('fetch', async (input: string, init: RequestInit = {}) => {
    const path = new URL(input).pathname
    const method = init.method ?? 'GET'
    if (path === `/api/projects/${SHARED_ID}` && method === 'DELETE') await server.core.purge()
    if (path === `/api/projects/${SHARED_ID}/leave`) endAccess(server, sharing, userId)
    // The version history routes, from the same object (S-7's own fake).
    return (await server.history(new Request(input, init), userId, PEOPLE)) ?? answer(input, init)
  })
  return sharing
}

async function mountStudio(server: FakeProjectServer, userId: string, own: StudioStorage = createMemoryStorage()): Promise<Studio> {
  const { name, role } = PEOPLE[userId]!
  const door = withSharedProjects(own, (base, emit) =>
    Promise.resolve(
      createDoor(base, emit, {
        serverUrl: 'https://share.test',
        WebSocketImpl: server.socketsFor({ userId, name, role }),
        backoffMs: () => 10,
        // Typing goes at once here, as in `sharedProjectPeople.test.tsx`. Left to the
        // studio's own cadence (`SEND_TYPING_EVERY`), a writer alone in the project waits
        // up to 10 seconds, which is also this file's wait (`until`), so "Ben's words on
        // the server" passed or failed on which side of the line the timer landed.
        sendEvery: { alone: 0, together: 0 },
      }),
    ),
  )
  const host = document.createElement('div')
  document.body.append(host)
  const studio: Studio = { name, userId, host, root: createRoot(host), own, door, latest: null }
  mounted.push(studio)
  function Probe() {
    studio.latest = useStudio()
    return null
  }
  act(() => {
    studio.root.render(
      <StudioProvider storage={door}>
        <Probe />
        <AppShell />
      </StudioProvider>,
    )
  })
  await flush()
  return studio
}

async function openProject(studio: Studio) {
  await act(async () => {
    const outcome = await studio.door.live.open(SHARED_ID, studio.userId, studio.name)
    if (!outcome.ok) throw new Error(`${studio.name} could not open the project`)
  })
  await act(async () => {
    await studio.latest!.openDocument('d1')
  })
  await lazyViewReady(() => studio.host)
  await until(() => studio.host.querySelector('.pc-editor') !== null && viewOf(studio) !== null, `${studio.name}'s page`)
}

function viewOf(studio: Studio): EditorView | null {
  return views.filter((view) => !view.isDestroyed && studio.host.contains(view.dom)).at(-1) ?? null
}

function type(studio: Studio, sectionId: string, text: string) {
  const view = viewOf(studio)!
  let at = -1
  view.state.doc.forEach((node, offset) => {
    if (node.type.name === 'section' && node.attrs.id === sectionId) at = offset + node.nodeSize - 2
  })
  act(() => {
    view.dispatch(view.state.tr.insertText(text, at))
  })
}

function buttonIn(root: ParentNode, text: string): HTMLButtonElement | undefined {
  return [...root.querySelectorAll<HTMLButtonElement>('button')].find((candidate) => candidate.textContent?.trim() === text)
}

async function click(element: HTMLElement | undefined, what: string) {
  if (!element) throw new Error(`no ${what}`)
  act(() => {
    element.dispatchEvent(new MouseEvent('click', { bubbles: true }))
  })
  await flush()
}

/** The Share dialog, opened from the Share button at the top right of the editor. */
async function openShare(studio: Studio) {
  await until(() => buttonIn(studio.host, 'Share') !== undefined, `${studio.name}'s Share button`)
  await click(buttonIn(studio.host, 'Share'), 'Share button')
  await until(() => document.querySelector('[role="dialog"][aria-label="Share “Episode 12”"]') !== null, 'the Share dialog')
}

function dialog(): HTMLElement {
  return document.querySelector<HTMLElement>('[role="dialog"][aria-label="Share “Episode 12”"]')!
}

const hasSqlite = await import('node:sqlite').then(
  () => true,
  () => false,
)

describe.skipIf(!hasSqlite)('members of a shared project (S-8, S-12)', () => {
  /** Waits for this device's copies of the person's shared projects to be as `done` says. */
  async function copiesUntil(studio: Studio, done: (count: number) => boolean) {
    let copies = await studio.own.sharedCopies.list(studio.userId)
    for (const deadline = Date.now() + WAIT_MS; Date.now() < deadline && !done(copies.length); ) {
      await flush()
      copies = await studio.own.sharedCopies.list(studio.userId)
    }
    return copies
  }

  it('a take a viewer picks goes back whole: the words and the list of takes are what the project has', async () => {
    const server = await projectServer()
    serve(server, 'vic')
    const vic = await mountStudio(server, 'vic')
    await openProject(vic)
    expect(vic.latest!.takes.takes.map((take) => take.text)).toEqual(['Other first words.'])
    act(() => vic.latest!.chooseTake('d1-s1', 't1'))
    await flush()
    expect(vic.latest!.activeDocument!.sections[0]!.body).toBe('The first words.')
    expect(vic.latest!.takes).toEqual(vic.door.takes.readTakes('d1'))
    expect(vic.latest!.takes.anchors[0]!.text).toBe('The first words.')
  })

  it('a person removed while the project is open only loses access: it closes, "You need access" shows, and the copy goes', async () => {
    const server = await projectServer()
    const sharing = serve(server, 'ben')
    const ana = await mountStudio(server, 'ana')
    const ben = await mountStudio(server, 'ben')
    await openProject(ana)
    await openProject(ben)
    // Ben's device keeps its copy of the project while it is open.
    expect((await copiesUntil(ben, (count) => count > 0)).map((copy) => copy.sharedId)).toEqual([SHARED_ID])

    const listReads = () => sharing.calls.filter((call) => call.method === 'GET' && call.path === '/api/projects').length
    const readBefore = listReads()
    act(() => endAccess(server, sharing, 'ben'))
    await until(() => ben.latest!.view === 'library', 'Ben back in the library')
    await until(() => document.querySelector('[role="dialog"][aria-label="You need access"]') !== null, 'You need access')
    expect(ben.latest!.notice).toBeNull()
    expect(ben.latest!.projects.some((project) => project.sharedId === SHARED_ID)).toBe(false)
    expect(await copiesUntil(ben, (count) => count === 0)).toEqual([])
    // And it stays gone: the library reads his list again, and nothing brings the project back
    // to this device in the time a keep of it takes.
    await until(() => listReads() > readBefore, 'his list read again')
    for (let turn = 0; turn < 300; turn += 1) await flush()
    expect(await ben.own.sharedCopies.list(ben.userId)).toEqual([])
    // Nothing of the project is handed to Ben as his own.
    expect(await ben.own.projects.list()).toEqual([])
    // The owner is where they were.
    expect(ana.latest!.view).toBe('editor')
    expect(ana.latest!.notice).toBeNull()
  }, 30_000)

  it('leaving, from the person\'s own row, confirmed by "Remove my access", closes the project and its copy goes', async () => {
    const server = await projectServer()
    const sharing = serve(server, 'ben')
    const ben = await mountStudio(server, 'ben')
    await openProject(ben)
    await copiesUntil(ben, (count) => count > 0)

    await openShare(ben)
    const own = () => dialog().querySelector<HTMLSelectElement>('select[aria-label="Role for Ben"]')
    await until(() => own() !== null, "Ben's own role")
    expect([...own()!.options].map((option) => option.textContent)).toEqual(['Editor', 'Leave'])
    act(() => {
      own()!.value = 'leave'
      own()!.dispatchEvent(new Event('change', { bubbles: true }))
    })
    expect(dialog().textContent).not.toContain('removed from this computer')
    await click(buttonIn(dialog(), 'Remove my access'), 'Remove my access')

    await until(() => sharing.calls.some((call) => call.method === 'POST' && call.path === `/api/projects/${SHARED_ID}/leave`), 'the leave sent')
    await until(() => ben.latest!.view === 'library', 'Ben back in the library')
    expect(await copiesUntil(ben, (count) => count === 0)).toEqual([])
    expect(ben.latest!.notice).toBeNull()
    expect(ben.latest!.projects.some((project) => project.sharedId === SHARED_ID)).toBe(false)
  }, 30_000)

  it('the owner\'s Move to trash, from the library, leaves the project open to everyone else', async () => {
    const server = await projectServer()
    const sharing = serve(server, 'ana', { projects: [listingFor('ana')] })
    const ana = await mountStudio(server, 'ana')
    const ben = await mountStudio(server, 'ben')
    await openProject(ben)
    const cardOf = () => [...ana.host.querySelectorAll('.project-open')].find((button) => button.textContent === 'Episode 12')?.closest('li') ?? null
    await until(() => cardOf() !== null, 'the card')

    await click(cardOf()!.querySelector<HTMLButtonElement>('[aria-label="More actions for Episode 12"]')!, "the card's menu")
    const trash = [...document.querySelectorAll<HTMLButtonElement>('[role="menu"] [role="menuitem"]')].find((row) => row.querySelector('.ed-menu-label')?.textContent === 'Move to trash')
    await click(trash, 'Move to trash')
    sharing.projects = [listingFor('ana', Date.parse(AT))]
    await click(buttonIn(cardOf()!, 'Move project to trash'), 'Move project to trash')

    await until(() => sharing.calls.some((call) => call.method === 'POST' && call.path === `/api/projects/${SHARED_ID}/trash`), 'the move sent')
    await until(() => cardOf() === null, 'the card gone')
    // Ben is still in it, and still writing to it.
    type(ben, 'd1-s1', ' Still here.')
    await until(() => server.core.currentDocument('d1')!.doc.textContent.includes('Still here.'), "Ben's words on the server")
    expect(ben.latest!.view).toBe('editor')
    expect(server.store.documentIds()).toEqual(['d1'])
  }, 30_000)

  it('the owner\'s Trash lists the shared project; Delete forever, confirmed, ends it for everyone', async () => {
    const server = await projectServer()
    const sharing = serve(server, 'ana', { projects: [listingFor('ana', Date.parse(AT))] })
    const ana = await mountStudio(server, 'ana')
    const ben = await mountStudio(server, 'ben')
    await openProject(ben)
    // Ana's library: the project is not among her cards; the Trash counts it.
    const trashCard = () => ana.host.querySelector<HTMLButtonElement>('.trash-card')
    await until(() => trashCard()?.getAttribute('aria-label') === 'Trash, 1 item', 'the Trash counting it')
    await click(trashCard()!, 'the Trash')
    const row = () => [...ana.host.querySelectorAll<HTMLElement>('.doc-row')].find((candidate) => candidate.querySelector('.doc-title')?.textContent === 'Episode 12') ?? null
    await until(() => row() !== null, 'its row')
    await click(buttonIn(row()!, 'Delete forever'), 'Delete forever')
    expect(row()!.querySelector('.doc-confirm-heading')?.textContent).toBe('Permanently delete project')
    sharing.projects = []
    await click(buttonIn(row()!, 'Permanently delete'), 'Permanently delete')

    await until(() => sharing.calls.some((call) => call.method === 'DELETE' && call.path === `/api/projects/${SHARED_ID}`), 'the delete sent')
    await until(() => row() === null, 'its row gone')
    expect(server.store.documentIds()).toEqual([])
    // Ben, who had it open, only loses access.
    await until(() => ben.latest!.view === 'library', 'Ben back in the library')
    await until(() => document.querySelector('[role="dialog"][aria-label="You need access"]') !== null, 'You need access')
    expect(await ana.own.sharedCopies.list('ana')).toEqual([])
  }, 30_000)

  it('Restore, from the owner\'s Trash, puts the shared project back in her library, shared as it was', async () => {
    const server = await projectServer()
    const sharing = serve(server, 'ana', { projects: [listingFor('ana', Date.parse(AT))] })
    const ana = await mountStudio(server, 'ana')
    const trashCard = () => ana.host.querySelector<HTMLButtonElement>('.trash-card')
    await until(() => trashCard()?.getAttribute('aria-label') === 'Trash, 1 item', 'the Trash counting it')
    await click(trashCard()!, 'the Trash')
    const row = () => [...ana.host.querySelectorAll<HTMLElement>('.doc-row')].find((candidate) => candidate.querySelector('.doc-title')?.textContent === 'Episode 12') ?? null
    await until(() => row() !== null, 'its row')
    sharing.projects = [listingFor('ana')]
    await click(buttonIn(row()!, 'Restore'), 'Restore')
    await until(() => sharing.calls.some((call) => call.method === 'POST' && call.path === `/api/projects/${SHARED_ID}/restore`), 'the restore sent')
    await until(() => row() === null, 'its row gone')
    await click(ana.host.querySelector<HTMLButtonElement>('.library__back')!, 'back to the library')
    await until(() => [...ana.host.querySelectorAll('.project-open')].some((button) => button.textContent === 'Episode 12'), 'the card back')
    // Nothing on the server moved: every document is where it was.
    expect(server.store.documentIds()).toEqual(['d1'])
  }, 30_000)

  it('opens the Share dialog with the choice when a transfer of ownership waits, and sends the answer', async () => {
    const server = await projectServer()
    const sharing = serve(server, 'ben')
    sharing.people[SHARED_ID]!.transfer = { userId: 'ben' }
    const ben = await mountStudio(server, 'ben')
    await openProject(ben)
    await until(() => document.querySelector('[role="dialog"][aria-label="Share “Episode 12”"]') !== null, 'the Share dialog, opened on its own')
    await until(() => dialog().textContent?.includes('Accept ownership?') === true, 'the choice')
    await click(buttonIn(dialog(), 'Accept ownership?'), 'Accept ownership?')
    await click(buttonIn(dialog(), 'Accept'), 'Accept')
    await until(() => sharing.calls.some((call) => call.method === 'POST' && call.path === `/api/projects/${SHARED_ID}/transfer/accept`), 'the answer sent')
  })
})
