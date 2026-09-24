/**
 * Members of a shared project (S-8 brief, "The proof"). Each studio is the real shell
 * (`AppShell`) on a real `StudioProvider`, over the shared projects' door with the canvas's own
 * codec, joined to the real project server — `apps/share`'s `ProjectRoomCore` on `node:sqlite`
 * — through a fake socket, as S-6b's and S-7's tests join them; the sharing routes are faked at
 * `fetch`, and the three that change who is in the project act on the real object as the
 * Worker does: leaving tells it the new access, stopping sharing and deleting purge it.
 *
 *  - A person removed from a project they have open is told in one sentence, and it closes.
 *  - Leaving closes the open project and removes this machine's copy of it.
 *  - Stopping sharing leaves the owner with an ordinary project holding every document and
 *    record, including what someone else wrote a moment before; everyone else is told and
 *    closed out.
 *  - Deleting for everyone from the library puts the owner's copy in their Trash.
 *  - A transfer of ownership waiting for someone opens the Share dialog with the choice when
 *    they open the project, and their answer is sent.
 *  - The history comes back with the project: a document with more versions on the server than
 *    the versions store keeps brings every named one and the newest others up to the cap.
 *  - Stopping sharing waits for this studio's last changes: offline, it fails with its
 *    sentence, and nothing is deleted.
 *
 * Skips itself where this Node has no `node:sqlite`.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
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
import { MAX_VERSIONS_PER_DOC } from '@/shared/persistence/versionsStore'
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
  const deadline = Date.now() + 10_000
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

/**
 * The sharing routes, faked at `fetch` for the person signed in (`userId`), with the project's
 * people as the server lists them; leaving, stopping sharing and deleting act on the real
 * object as the Worker's routes do.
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
    projects: [{ id: SHARED_ID, name: 'Episode 12', role: PEOPLE[userId]!.role, ownerId: 'ana', ownerName: PEOPLE.ana!.name, updatedAt: Date.parse(AT) }],
    ...extra,
  })
  const answer = fakeSharingFetch(sharing)
  vi.stubGlobal('fetch', async (input: string, init: RequestInit = {}) => {
    const path = new URL(input).pathname
    const method = init.method ?? 'GET'
    if (path === `/api/projects/${SHARED_ID}/stop-sharing` || (path === `/api/projects/${SHARED_ID}` && method === 'DELETE')) await server.core.purge()
    if (path === `/api/projects/${SHARED_ID}/leave`) {
      server.core.updateAccess({ generalAccess: 'off', members: Object.fromEntries(Object.entries(PEOPLE).filter(([id]) => id !== userId).map(([id, person]) => [id, person.role])) })
    }
    // The version history routes, from the same object (S-7's own fake).
    return (await server.history(new Request(input, init), userId, PEOPLE)) ?? answer(input, init)
  })
  return sharing
}

async function mountStudio(server: FakeProjectServer, userId: string, own: StudioStorage = createMemoryStorage()): Promise<Studio> {
  const { name, role } = PEOPLE[userId]!
  const door = withSharedProjects(own, (base, emit) =>
    Promise.resolve(createDoor(base, emit, { serverUrl: 'https://share.test', WebSocketImpl: server.socketsFor({ userId, name, role }), backoffMs: () => 10 })),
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

describe.skipIf(!hasSqlite)('members of a shared project (S-8)', () => {
  it('a person removed while the project is open is told in one sentence, and it closes', async () => {
    const server = await projectServer()
    serve(server, 'ben')
    const ana = await mountStudio(server, 'ana')
    const ben = await mountStudio(server, 'ben')
    await openProject(ana)
    await openProject(ben)

    act(() => server.core.updateAccess({ generalAccess: 'off', members: { ana: 'owner' } }))
    await until(() => ben.latest!.view === 'library', 'Ben back in the library')
    expect(ben.latest!.notice?.text).toBe('You no longer have access to “Episode 12”.')
    expect(ben.latest!.projects.some((project) => project.sharedId === SHARED_ID)).toBe(false)
    // The owner is where they were.
    expect(ana.latest!.view).toBe('editor')
    expect(ana.latest!.notice).toBeNull()
  })

  it('leaving closes the open project and removes this machine\'s copy of it', async () => {
    const server = await projectServer()
    const sharing = serve(server, 'ben')
    // Ben's machine holds a copy linked to the project: he shared it first, then gave it away.
    const own = createMemoryStorage()
    await own.projects.save({ ...PROJECT, sharedId: SHARED_ID })
    await own.documents.save(DOCUMENT)
    own.takes.writeTakes('d1', TAKES)
    const ben = await mountStudio(server, 'ben', own)
    await openProject(ben)

    await openShare(ben)
    await until(() => buttonIn(dialog(), 'Leave') !== undefined, 'Leave')
    expect(buttonIn(dialog(), 'Stop sharing')).toBeUndefined()
    await click(buttonIn(dialog(), 'Leave'), 'Leave')
    expect(dialog().textContent).toContain('You lose access to this project, and it is removed from this computer.')
    await click(buttonIn(dialog(), 'Leave'), 'Leave, confirmed')

    await until(() => ben.latest!.notice?.text === 'You left “Episode 12”.', 'the notice')
    expect(ben.latest!.view).toBe('library')
    expect(sharing.calls).toContainEqual({ method: 'POST', path: `/api/projects/${SHARED_ID}/leave`, body: {} })
    expect(await own.projects.list()).toEqual([])
    expect(await own.documents.get('d1')).toBeUndefined()
    expect(own.takes.readTakes('d1')).toEqual({ anchors: [], takes: [] })
    expect(ben.latest!.projects.some((project) => project.id === 'p1')).toBe(false)
  })

  it('stopping sharing leaves the owner with an ordinary project holding every document and record, and closes everyone else out', async () => {
    const server = await projectServer()
    const sharing = serve(server, 'ana')
    const ana = await mountStudio(server, 'ana')
    const ben = await mountStudio(server, 'ben')
    await openProject(ana)
    await openProject(ben)
    // What someone else wrote a moment before is part of what the owner keeps.
    type(ben, 'd1-s1', ' Ben was here.')
    await until(() => server.core.currentDocument('d1')!.doc.textContent.includes('Ben was here.'), 'Ben\'s words on the server')
    await until(() => ana.latest!.activeDocument?.sections[0]?.body.includes('Ben was here.') === true, 'Ben\'s words at Ana\'s')

    await openShare(ana)
    await until(() => buttonIn(dialog(), 'Stop sharing') !== undefined, 'Stop sharing')
    expect(buttonIn(dialog(), 'Leave')).toBeUndefined()
    await click(buttonIn(dialog(), 'Stop sharing'), 'Stop sharing')
    expect(dialog().textContent).toContain('Its named versions and its most recent versions come to this computer, and older ones are deleted.')
    await click(buttonIn(dialog(), 'Stop sharing'), 'Stop sharing, confirmed')

    await until(() => ana.latest!.notice?.text === '“Episode 12” is no longer shared. It is on this computer only.', 'the notice')
    expect(sharing.calls).toContainEqual({ method: 'POST', path: `/api/projects/${SHARED_ID}/stop-sharing`, body: { lang: 'en' } })
    // The owner's own copy: an ordinary project, every document and record in it.
    const [kept] = await ana.own.projects.list()
    expect(kept).toMatchObject({ id: 'p1', title: 'Episode 12', documentIds: ['d1'] })
    expect(kept).not.toHaveProperty('sharedId')
    const script = (await ana.own.documents.get('d1'))!
    expect(script.sections[0]!.body).toContain('Ben was here.')
    expect(script.comments?.map((comment) => comment.body)).toEqual(['Check this'])
    // The takes as the project holds them now (the anchor follows the words Ben typed).
    const takes = ana.own.takes.readTakes('d1')
    expect(takes.anchors.map((anchor) => anchor.id)).toEqual(['a1'])
    expect(takes.takes).toEqual(TAKES.takes)
    expect(ana.own.cuts.listCuts('d1').map((cut) => cut.id)).toEqual(['cut1'])
    expect(ana.own.savedLines.readSavedLines().map((line) => line.id)).toEqual(['l1'])
    // The owner is back in the document, on their own copy, which waits for Save as any does.
    await until(() => ana.latest!.view === 'editor' && ana.latest!.activeDocument?.id === 'd1', 'Ana back in the document')
    expect(ana.latest!.liveSaveState).toBeNull()
    // The server holds nothing of it; everyone else is told and closed out.
    expect(server.store.documentIds()).toEqual([])
    await until(() => ben.latest!.view === 'library', 'Ben closed out')
    expect(ben.latest!.notice?.text).toBe('You no longer have access to “Episode 12”.')
  })

  it('deleting for everyone from the library puts the owner\'s copy in their Trash', async () => {
    const server = await projectServer()
    const listing: SharedProjectListing = { id: SHARED_ID, name: 'Episode 12', role: 'owner', ownerId: 'ana', ownerName: 'Ana', updatedAt: Date.parse(AT) }
    const sharing = serve(server, 'ana', { projects: [listing] })
    const ana = await mountStudio(server, 'ana')
    await openProject(ana)
    act(() => ana.latest!.closeDocument())
    await until(() => ana.host.querySelector('[aria-label="More actions for Episode 12"]') !== null, 'the card')

    await click(ana.host.querySelector<HTMLButtonElement>('[aria-label="More actions for Episode 12"]')!, 'the card\'s menu')
    const del = [...document.querySelectorAll<HTMLButtonElement>('[role="menu"] [role="menuitem"]')].find(
      (row) => row.querySelector('.ed-menu-label')?.textContent === 'Delete…',
    )
    expect(del?.hasAttribute('aria-disabled')).toBe(false)
    await click(del, 'Delete…')
    const card = ana.host.querySelector('[aria-label="Open Episode 12"]')!.closest('li')!
    expect(card.textContent).toContain('Delete Episode 12 for everyone? Its named versions and its most recent versions go to your Trash with it, and older ones are deleted.')
    await click(buttonIn(card, 'Delete'), 'Delete, confirmed')

    await until(() => ana.latest!.trashedProjects.some((record) => record.id === 'p1'), 'the project in Trash')
    expect(sharing.calls).toContainEqual({ method: 'DELETE', path: `/api/projects/${SHARED_ID}`, body: { lang: 'en' } })
    expect(server.store.documentIds()).toEqual([])
    expect(await ana.own.projects.list()).toEqual([])
    expect(ana.latest!.notice?.text).toBe('Moved "Episode 12" and its document to Trash')
  })

  it('opens the Share dialog with the choice when a transfer of ownership waits, and sends the answer', async () => {
    const server = await projectServer()
    const sharing = serve(server, 'ben')
    sharing.people[SHARED_ID]!.transfer = { userId: 'ben' }
    const ben = await mountStudio(server, 'ben')
    await openProject(ben)
    await until(() => document.querySelector('[role="dialog"][aria-label="Share “Episode 12”"]') !== null, 'the Share dialog, opened on its own')
    await until(() => dialog().textContent?.includes('Ana wants to make you the owner of this project.') === true, 'the choice')
    await click(buttonIn(dialog(), 'Accept'), 'Accept')
    await until(() => sharing.calls.some((call) => call.method === 'POST' && call.path === `/api/projects/${SHARED_ID}/transfer/accept`), 'the answer sent')
  })

  it('brings the history home: every named version, then the newest others up to the cap', async () => {
    const server = await projectServer()
    serve(server, 'ana')
    const ana = await mountStudio(server, 'ana')
    await openProject(ana)
    // More versions on the server than the versions store keeps: each change, a version.
    for (let index = 0; index < MAX_VERSIONS_PER_DOC + 5; index += 1) {
      type(ana, 'd1-s1', 'x')
      await until(() => server.core.currentDocument('d1')!.doc.textContent.split('x').length === index + 2, `change ${index + 1} on the server`)
      await act(async () => {
        await server.core.writeHistory()
      })
    }
    const all = server.core.listHistory('d1', null, 1000).versions
    expect(all.length).toBeGreaterThan(MAX_VERSIONS_PER_DOC)
    const oldest = all[all.length - 1]!
    const middle = all[20]!
    expect(server.core.nameVersion('d1', oldest.id, 'As shared')).toBe(true)
    expect(server.core.nameVersion('d1', middle.id, 'Restored from earlier')).toBe(true)

    await openShare(ana)
    await until(() => buttonIn(dialog(), 'Stop sharing') !== undefined, 'Stop sharing')
    await click(buttonIn(dialog(), 'Stop sharing'), 'Stop sharing')
    await click(buttonIn(dialog(), 'Stop sharing'), 'Stop sharing, confirmed')
    await until(() => ana.latest!.notice?.text === '“Episode 12” is no longer shared. It is on this computer only.', 'the notice')

    const kept = ana.own.versions.listVersions('d1')
    expect(kept).toHaveLength(MAX_VERSIONS_PER_DOC)
    // The named ones, each with its time and its name.
    const named = kept.filter((version) => version.label !== version.createdAt)
    expect(named.map((version) => [version.label, version.createdAt])).toEqual([
      ['Restored from earlier', new Date(middle.at).toISOString()],
      ['As shared', new Date(oldest.at).toISOString()],
    ])
    // The others: the newest, up to the cap, and the oldest left behind.
    const newest = all.filter((version) => version.id !== oldest.id && version.id !== middle.id).slice(0, MAX_VERSIONS_PER_DOC - 2)
    expect(kept.filter((version) => version.label === version.createdAt).map((version) => version.createdAt)).toEqual(newest.map((version) => new Date(version.at).toISOString()))
    // Each is the document as it was then.
    const latest = kept[0]!
    expect(latest.snapshot.sections[0]!.body.split('x').length).toBe(MAX_VERSIONS_PER_DOC + 6)
  }, 20_000)

  it('waits for this studio\'s last changes: offline, stopping sharing fails with its sentence and nothing is deleted', async () => {
    const server = await projectServer()
    const sharing = serve(server, 'ana')
    const ana = await mountStudio(server, 'ana')
    await openProject(ana)
    await openShare(ana)
    await until(() => buttonIn(dialog(), 'Stop sharing') !== undefined, 'Stop sharing')
    await act(async () => {
      await server.drop('ana')
    })
    type(ana, 'd1-s1', ' Not yet sent.')
    await until(() => ana.latest!.liveSaveState === 'offline', 'the footer offline')

    await click(buttonIn(dialog(), 'Stop sharing'), 'Stop sharing')
    await click(buttonIn(dialog(), 'Stop sharing'), 'Stop sharing, confirmed')
    await until(() => ana.latest!.notice?.text === '“Episode 12” could not be copied to this computer, so it is still shared.', 'the failure said')
    expect(sharing.calls.some((call) => call.path === `/api/projects/${SHARED_ID}/stop-sharing`)).toBe(false)
    expect(server.store.documentIds()).toEqual(['d1'])
    expect(await ana.own.projects.list()).toEqual([])
    // The page stayed where it was, still the shared one.
    expect(ana.latest!.view).toBe('editor')
    expect(ana.latest!.liveSaveState).toBe('offline')
    // The wait is the act's own five seconds (`SETTLE_MS`), so this test is given longer.
  }, 20_000)
})
