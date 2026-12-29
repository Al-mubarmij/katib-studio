/**
 * People, safety and roles in a shared project (S-6b brief, "The proof"). Each studio is the
 * real shell (`AppShell`, the menu bar's corner and all) on a real `StudioProvider`, over the
 * shared projects' door with the canvas's own codec, joined to the real project server —
 * `apps/share`'s `ProjectRoomCore` on `node:sqlite` — through a fake socket, as S-6a's
 * `sharedProjectLive.test.tsx` joins them; the account and sharing routes are faked at `fetch`
 * (`features/sharing/testing/fakeSharingServer.ts`).
 *
 *  - Who is here: each studio sees the other's face in the corner and the other's caret with its
 *    name on the page, and the project tree shows no faces (S-16); pressing a face follows that
 *    person to their document and place, and on to the next one, until Stop following.
 *  - Offline: a studio that edits a section offline which someone else deletes comes back,
 *    keeps "Offline changes by [name], [time]" in the document's history (the whole project's), says its
 *    offline changes were synced but there may be conflicts (S-12), and
 *    says so with Compare, which opens that version beside the page.
 *  - Undo after someone else's change to the same document takes back only your own.
 *  - A viewer cannot type and sees "View only"; a commenter's typing becomes a suggestion
 *    (S-17), they can comment, cannot change someone else's comment, and see the mode button
 *    in Suggesting; "Request edit access" sends the request with its note.
 *  - What S-6a left: import into a shared project, the change time sent at most every few
 *    seconds, and the refusals a person can cause said aloud.
 *
 * Typing goes through each page's own `EditorView`, as S-6a's test types; the views are found
 * by recording the ones the page builds. Skips itself where this Node has no `node:sqlite`.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { WAIT_MS } from '@/testWaits'
import type * as ProseMirrorView from 'prosemirror-view'
import type { EditorView } from 'prosemirror-view'
import { TextSelection } from 'prosemirror-state'
import type { Project, RangeComment, StudioDocument } from '@katib/core'
import { buildProjectSeed, collectionsView, projectDocumentIds, SEND_TYPING_EVERY, type RecordOp } from '@katib/core/sharedProject'
import { canReplace, changesAt, finderFor, placesIn, putAt, searchedPage } from '@katib/core/projectPlaces'
import { REMOTE_CARETS_META } from '@/features/sharing/carets'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { withSharedProjects } from '@/features/sharing/sharedProjectsDoor'
import { STAMP_EVERY_MS } from '@/features/sharing/sharedProjectsEngine'
import { FakeProjectServer } from '@/features/sharing/testing/fakeProjectServer'
import { fakeSharingFetch, sharingServer, type FakeSharingServer } from '@/features/sharing/testing/fakeSharingServer'
import { createMemoryStorage, type StudioStorage } from '@/shared/persistence/studioStorage'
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
type Role = 'owner' | 'editor' | 'commenter' | 'viewer'

function document_(id: string, title: string): StudioDocument {
  return {
    id,
    title,
    formatId: 'format.long-video',
    status: 'draft',
    sections: [
      { id: `${id}-s1`, title: 'Opening', body: 'The first words.' },
      { id: `${id}-s2`, title: 'Middle', body: 'The middle words.' },
      { id: `${id}-s3`, title: 'End', body: 'The last words.' },
    ],
    projectId: 'p1',
    createdAt: AT,
    updatedAt: AT,
  }
}

const PROJECT: Project = { id: 'p1', title: 'Episode 12', createdAt: AT, updatedAt: AT, documentIds: ['d1', 'd2'], sharedMaterials: [] }

interface Studio {
  readonly name: string
  readonly userId: string
  readonly host: HTMLElement
  readonly root: Root
  readonly door: StudioStorage
  latest: StudioValue | null
}

const mounted: Studio[] = []
let sharing: FakeSharingServer

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  views.length = 0
  window.history.pushState({}, '', '/?preview=shared')
  sharing = sharingServer({ person: { id: 'me', name: 'Mona', email: 'mona@example.com' } })
  vi.stubGlobal('fetch', fakeSharingFetch(sharing))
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

/**
 * The test's own clock, for a check about a window of time (ADR 0249): it runs on with the
 * wall clock, so the server's and the page's short waits still pass, and `vi.advanceTimersByTime`
 * moves it on by a whole window at once. A window measured this way holds however slowly the
 * machine types, which a real window of a few hundred milliseconds did not (COST-1).
 */
function ownClock() {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'], shouldAdvanceTime: true })
}

/** Flushes until `done` holds; a wall-clock backstop, as the suite's other waits have. */
async function until(done: () => boolean, what: string) {
  const deadline = Date.now() + WAIT_MS
  while (!done() && Date.now() < deadline) await flush()
  if (!done()) throw new Error(`never happened: ${what}`)
}

/** A fresh server holding the project, as S-5 left it; `extra` adds records to the seed. */
async function projectServer(extra: Record<string, Record<string, Record<string, unknown>>> = {}): Promise<FakeProjectServer> {
  const seed = buildProjectSeed(
    { project: PROJECT, documents: [document_('d1', 'Script'), document_('d2', 'Notes')], takes: {}, cuts: {}, savedLines: [] },
    (doc) => manuscriptCodec.toManuscript(doc).toJSON(),
  )
  const server = await FakeProjectServer.create(SHARED_ID, 'ana', { ...seed, collections: { ...seed.collections, ...extra } })
  if (!server) throw new Error('node:sqlite went missing')
  return server
}

/** Typing sent the moment it is typed, as before COST-1: each check here is about its own
 *  subject, and a batch's window would only make it wait. The checks of the batches themselves
 *  pass the studio's own windows (`SEND_TYPING_EVERY`) or windows of their own. */
const AT_ONCE = { alone: 0, together: 0 }

/** The shell for this person, with the shared project open on `documentId`. `engine` sets the
 *  typing's batches (ADR 0249), `AT_ONCE` unless given. */
async function openStudio(
  server: FakeProjectServer,
  name: string,
  userId: string,
  role: Role,
  documentId = 'd1',
  engine: { sendEvery?: { alone: number; together: number } } = {},
): Promise<Studio> {
  const door = withSharedProjects(createMemoryStorage(), (own, emit) =>
    Promise.resolve(
      createDoor(own, emit, {
        serverUrl: 'https://share.test',
        WebSocketImpl: server.socketsFor({ userId, name, role }),
        backoffMs: () => 10,
        sendEvery: AT_ONCE,
        ...engine,
      }),
    ),
  )
  const host = document.createElement('div')
  document.body.append(host)
  const studio: Studio = { name, userId, host, root: createRoot(host), door, latest: null }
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
  await act(async () => {
    const outcome = await door.live.open(SHARED_ID, userId, name)
    if (!outcome.ok) throw new Error(`${name} could not open the project`)
  })
  await act(async () => {
    await studio.latest!.openDocument(documentId)
  })
  await lazyViewReady(() => host)
  await until(() => host.querySelector('.pc-editor') !== null && viewOf(studio) !== null, `${name}'s page`)
  return studio
}

function viewOf(studio: Studio): EditorView | null {
  return views.filter((view) => !view.isDestroyed && studio.host.contains(view.dom)).at(-1) ?? null
}

/** A position at the end of a section's words, on this studio's page. */
function endOf(studio: Studio, sectionId: string): number {
  const view = viewOf(studio)!
  let at = -1
  view.state.doc.forEach((node, offset) => {
    if (node.type.name === 'section' && node.attrs.id === sectionId) at = offset + node.nodeSize - 2
  })
  if (at < 0) throw new Error(`no section ${sectionId}`)
  return at
}

/** Types at the end of a section's words, on this studio's own page. */
function type(studio: Studio, sectionId: string, text: string) {
  const view = viewOf(studio)!
  const at = endOf(studio, sectionId)
  act(() => {
    view.dispatch(view.state.tr.insertText(text, at))
  })
}

/** Puts this studio's caret at a position on its page. */
function placeCaret(studio: Studio, at: number) {
  const view = viewOf(studio)!
  act(() => {
    view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, at)))
  })
}

function page(studio: Studio): string {
  return studio.host.querySelector('.pc-editor')?.textContent ?? ''
}

function face(studio: Studio, name: string): HTMLButtonElement | null {
  return studio.host.querySelector<HTMLButtonElement>(`.people-here button[aria-label="${name}"]`)
}

function notice(studio: Studio): string {
  return studio.latest!.notice?.text ?? ''
}

/** Every record change the server stored, as it stores them. */
function recordChanges(server: FakeProjectServer): RecordOp[][] {
  const changes: RecordOp[][] = []
  const store = server.store
  const append = store.appendChange.bind(store)
  store.appendChange = (change) => {
    if (change.kind === 'records') changes.push(change.body as RecordOp[])
    return append(change)
  }
  return changes
}

const hasSqlite = await import('node:sqlite').then(
  () => true,
  () => false,
)

describe.skipIf(!hasSqlite)('who is here', () => {
  it('shows each person the other\'s face and caret, and a face follows its person (S-16)', async () => {
    const server = await projectServer()
    const ana = await openStudio(server, 'Ana', 'ana', 'owner')
    const ben = await openStudio(server, 'Ben', 'ben', 'editor')

    // The faces, at the top right of the editor, just before Share; the name on hover.
    await until(() => face(ana, 'Ben') !== null && face(ben, 'Ana') !== null, 'both faces')
    const corner = ana.host.querySelector('.ed-menubar__corner')!
    const order = [...corner.children].map((child) => child.className)
    expect(order.indexOf('people-here')).toBeLessThan(order.findIndex((name) => name.includes('share-button')))
    expect(face(ana, 'Ana')).toBeNull()

    // Ben's caret on Ana's page, where Ben put it, with his name.
    const where = endOf(ben, 'd1-s2')
    placeCaret(ben, where)
    const benId = ana.latest!.livePeople.find((person) => person.name === 'Ben')!.id
    await until(() => REMOTE_CARETS_META.getState(viewOf(ana)!.state)?.get(benId)?.head === where, "Ben's caret on Ana's page")
    await until(() => ana.host.querySelector(`.people-caret[data-peer="${benId}"]`)?.textContent === 'Ben', "Ben's name flag")

    // No faces in the project tree: no source puts them beside a list of pages (S-16).
    expect(ana.host.querySelector('.pt-people, .pt-face')).toBeNull()

    // Ben goes to the other document and puts his caret in it.
    await act(async () => {
      await ben.latest!.openDocument('d2')
    })
    await until(() => viewOf(ben) !== null && ben.latest!.activeDocument?.id === 'd2', "Ben's second page")
    const there = endOf(ben, 'd2-s3')
    placeCaret(ben, there)
    await until(() => ana.latest!.livePeople.find((person) => person.name === 'Ben')?.documentId === 'd2', 'Ben in the Notes')

    // A caret goes out at most every tenth of a second, so the face is pressed once this one has:
    // the page then lands at it. One that comes later is only kept in view.
    await until(() => server.carets.get('ben') === there, "Ben's caret on the server")
    await flush()

    // Ana presses Ben's face and follows him: she is in his document, her caret at his, the face
    // pressed, his name and Stop following in the bar, and the page bordered in his colour.
    act(() => face(ana, 'Ben')!.click())
    await until(() => ana.latest!.activeDocument?.id === 'd2' && viewOf(ana)?.state.selection.head === there, "Ana at Ben's place")
    expect(face(ana, 'Ben')!.getAttribute('aria-pressed')).toBe('true')
    expect(ana.host.querySelector('.people-following .role-pill')?.textContent).toBe('Ben')
    expect(document.documentElement.dataset.following).toBeDefined()

    // Ben goes back to the Script: Ana goes with him.
    await act(async () => {
      await ben.latest!.openDocument('d1')
    })
    await until(() => viewOf(ben) !== null && ben.latest!.activeDocument?.id === 'd1', "Ben's first page again")
    placeCaret(ben, endOf(ben, 'd1-s1'))
    await until(() => ana.latest!.activeDocument?.id === 'd1', 'Ana followed Ben to the Script')

    // Stop following ends it, and Ana stays where she is.
    const stop = [...ana.host.querySelectorAll<HTMLButtonElement>('button')].find((button) => button.textContent === 'Stop following')!
    act(() => stop.click())
    expect(face(ana, 'Ben')!.getAttribute('aria-pressed')).toBe('false')
    expect(document.documentElement.dataset.following).toBeUndefined()
    await act(async () => {
      await ben.latest!.openDocument('d2')
    })
    await until(() => viewOf(ben) !== null && ben.latest!.activeDocument?.id === 'd2', "Ben's second page again")
    placeCaret(ben, endOf(ben, 'd2-s3'))
    await until(() => ana.latest!.livePeople.find((person) => person.name === 'Ben')?.documentId === 'd2', 'Ben in the Notes again')
    await flush()
    expect(ana.latest!.activeDocument?.id).toBe('d1')
  }, 60_000)
})

describe.skipIf(!hasSqlite)('offline work that does not merge', () => {
  it('is kept as "Offline changes by [name], [time]" in the project\'s history, said, and Review compares it with the page', async () => {
    const server = await projectServer()
    const ana = await openStudio(server, 'Ana', 'ana', 'owner')
    const ben = await openStudio(server, 'Ben', 'ben', 'editor')

    await act(async () => {
      await server.drop('ana')
    })
    await until(() => ana.latest!.liveSaveState === 'offline', 'Ana offline')
    type(ana, 'd1-s2', ' Written on the train.')
    act(() => ben.latest!.removeSection('d1-s2'))
    await until(() => server.core.currentDocument('d1')!.doc.textContent.includes('The middle words.') === false, 'the section gone on the server')

    server.restore('ana')
    await until(() => notice(ana) === 'Your offline changes were synced, but there may be conflicts', 'the notice')
    const kept = ana.latest!.versions('d1').find((version) => version.label.startsWith('Offline changes by \u2068Ana\u2069, '))!
    expect(kept).toBeDefined()
    expect(kept.snapshot.sections.find((section) => section.id === 'd1-s2')?.body).toBe('The middle words. Written on the train.')
    // The page is the merged one; the section is gone for both.
    await until(() => !page(ana).includes('The middle words.'), "the section gone from Ana's page")
    // The version is the project's: Ben's studio has it too, from the server.
    await until(() => ben.latest!.versions('d1').some((version) => version.id === kept.id), "the version in Ben's history")
    expect(Object.keys(server.store.liveRecords().versions ?? {})).toHaveLength(1)

    // Review opens that version beside the page as it is now.
    const compare = [...ana.host.querySelectorAll<HTMLButtonElement>('.toast__action')].find((button) => button.textContent === 'Review')!
    expect(compare).toBeDefined()
    act(() => compare.click())
    await until(() => ana.host.querySelector('.ed-version-compare') !== null, 'the comparison')
    expect(ana.host.querySelector('.ed-version-compare')!.textContent).toContain('Written on the train.')
  }, 60_000)
})

describe.skipIf(!hasSqlite)('keystrokes lost to a concurrent move', () => {
  it('follow the offline rule: kept as a version, and said', async () => {
    const server = await projectServer()
    const ana = await openStudio(server, 'Ana', 'ana', 'owner')
    const ben = await openStudio(server, 'Ben', 'ben', 'editor')
    await act(async () => {
      await server.drop('ana')
    })
    await until(() => ana.latest!.liveSaveState === 'offline', 'Ana offline')
    type(ana, 'd1-s2', ' Mid-move.')
    act(() => ben.latest!.reorderSections('d1-s2', 'd1-s3'))
    await until(() => manuscriptCodec.read(server.core.currentDocument('d1')!.doc).sections.map((section) => section.id).join() === 'd1-s1,d1-s3,d1-s2', 'the move on the server')
    server.restore('ana')
    await until(() => notice(ana) === 'Your offline changes were synced, but there may be conflicts', 'the notice')
    const kept = ana.latest!.versions('d1').find((version) => version.label.startsWith('Offline changes by \u2068Ana\u2069, '))!
    expect(kept.snapshot.sections.find((section) => section.id === 'd1-s2')?.body).toBe('The middle words. Mid-move.')
    await until(() => ana.latest!.activeDocument!.sections.map((section) => section.id).join() === 'd1-s1,d1-s3,d1-s2', 'the moved order at Ana')
  }, 60_000)
})

describe.skipIf(!hasSqlite)('undo, in a shared document', () => {
  it('takes back a section you moved, keeps what the other person did since, and redo moves it again', async () => {
    const server = await projectServer()
    const ana = await openStudio(server, 'Ana', 'ana', 'owner')
    const ben = await openStudio(server, 'Ben', 'ben', 'editor')
    const order = (studio: typeof ana) => studio.latest!.activeDocument!.sections.map((section) => section.id).join()
    const both = (wanted: string, what: string) => until(() => order(ana) === wanted && order(ben) === wanted, what)

    act(() => ana.latest!.reorderSections('d1-s3', 'd1-s1'))
    await both('d1-s3,d1-s1,d1-s2', 'the move at both')
    act(() => ben.latest!.editSection('d1-s2', { title: 'Close' }))
    await until(() => ana.latest!.activeDocument!.sections[2]!.title === 'Close', "Ben's title at Ana")

    act(() => ana.latest!.undo())
    await both('d1-s1,d1-s2,d1-s3', 'the section back, everywhere')
    expect(ana.latest!.activeDocument!.sections[1]!.title).toBe('Close')
    act(() => ana.latest!.redo())
    await both('d1-s3,d1-s1,d1-s2', 'the section moved again')
    expect(ben.latest!.activeDocument!.sections[2]!.title).toBe('Close')
  }, 60_000)

  it('takes back only your own change, and redo puts only it back', async () => {
    const server = await projectServer()
    const ana = await openStudio(server, 'Ana', 'ana', 'owner')
    const ben = await openStudio(server, 'Ben', 'ben', 'editor')

    // Ana renames a section and marks the document; then Ben renames another and comments.
    act(() => ana.latest!.editSection('d1-s1', { title: 'Cold open' }))
    act(() => ana.latest!.setStatus('revised'))
    await until(() => ben.latest!.activeDocument!.sections[0]!.title === 'Cold open' && ben.latest!.activeDocument!.status === 'revised', 'Ana\'s changes at Ben')
    act(() => ben.latest!.editSection('d1-s3', { title: 'Close' }))
    act(() => ben.latest!.addRangeComment('d1-s2', 4, 10, 'Tighten'))
    await until(
      () => ana.latest!.activeDocument!.sections[2]!.title === 'Close' && (ana.latest!.activeDocument!.comments?.length ?? 0) === 1,
      'Ben\'s changes at Ana',
    )

    // Ana's undo takes back her last change (the status) and nothing of Ben's.
    act(() => ana.latest!.undo())
    await until(() => ben.latest!.activeDocument!.status === 'draft', 'the status back, everywhere')
    act(() => ana.latest!.undo())
    await until(() => ben.latest!.activeDocument!.sections[0]!.title === 'Opening', 'the title back, everywhere')
    for (const studio of [ana, ben]) {
      const doc = studio.latest!.activeDocument!
      expect(doc.sections.map((section) => section.title)).toEqual(['Opening', 'Middle', 'Close'])
      expect(doc.comments?.map((comment) => comment.body)).toEqual(['Tighten'])
    }

    // Redo puts back only her change, and Ben's stay.
    act(() => ana.latest!.redo())
    await until(() => ben.latest!.activeDocument!.sections[0]!.title === 'Cold open', 'the title again, everywhere')
    expect(ana.latest!.activeDocument!.sections.map((section) => section.title)).toEqual(['Cold open', 'Middle', 'Close'])
    expect(ana.latest!.activeDocument!.comments?.map((comment) => comment.body)).toEqual(['Tighten'])
    const onServer = manuscriptCodec.read(server.core.currentDocument('d1')!.doc)
    expect(onServer.sections.map((section) => section.title)).toEqual(['Cold open', 'Middle', 'Close'])
  }, 60_000)
})

describe.skipIf(!hasSqlite)('a viewer and a commenter', () => {
  it('a viewer cannot type, sees "View only", and asks to edit', async () => {
    const server = await projectServer()
    const vic = await openStudio(server, 'Vic', 'vic', 'viewer')
    expect(vic.latest!.liveRole).toBe('viewer')
    // Opening sends nothing, so nothing is refused: no word until the viewer tries something.
    await flush()
    expect(notice(vic)).toBe('')
    await until(() => vic.host.querySelector('.role-pill')?.textContent === 'View only', 'the pill')
    expect(viewOf(vic)!.editable).toBe(false)
    // Add section stays, greyed, with its reason (ADR 0236 §1.8).
    expect(vic.host.querySelector('.ed-add-section')?.getAttribute('aria-disabled')).toBe('true')

    // The page takes no typing. A change that reaches it anyway (a toolbar, a menu) is kept off it
    // and says why, and so does one a control asks for (ADR 0236 §1.8).
    type(vic, 'd1-s1', ' Not mine to write.')
    expect(page(vic)).not.toContain('Not mine to write.')
    await until(() => notice(vic) === 'You can view this project but not change it.', 'why')
    act(() => vic.latest!.setStatus('revised'))
    await until(() => vic.latest!.activeDocument!.status === 'draft', 'the status kept as it is')
    await flush()
    expect(server.core.currentDocument('d1')!.version).toBe(0)
    expect(server.store.liveRecords().document!.d1!.status).toBe('draft')

    // "Request edit access" opens the note and Send request, and sends S-5's request with it.
    const ask = [...vic.host.querySelectorAll<HTMLButtonElement>('button')].find((button) => button.textContent === 'Request edit access')!
    act(() => ask.click())
    await until(() => document.querySelector('[role="dialog"][aria-label="Request edit access"] textarea') !== null, 'the request window')
    const send = [...document.querySelectorAll<HTMLButtonElement>('[role="dialog"] button')].find((button) => button.textContent === 'Send request')!
    act(() => send.click())
    await until(() => sharing.calls.some((call) => call.method === 'POST' && call.path === `/api/projects/${SHARED_ID}/requests`), 'the request')
    await until(() => notice(vic) === 'Your request to edit was sent.', 'said')
    expect(document.querySelector('[role="dialog"][aria-label="Request edit access"]')).toBeNull()
  }, 60_000)

  it('a commenter suggests, comments as themselves, changes only their own comments, and sees Suggesting', async () => {
    const anaComment: RangeComment = {
      id: 'c-ana',
      anchor: { id: 'a-ana', sectionId: 'd1-s1', start: 4, end: 9, quote: 'first', prefix: 'The ', suffix: ' words.', state: 'attached' },
      body: 'Ana wrote this',
      state: 'open',
      createdAt: AT,
      updatedAt: AT,
      author: { id: 'ana', name: 'Ana' },
    }
    const server = await projectServer({ comments: { 'd1:c-ana': { ...anaComment, documentId: 'd1', order: 'a0' } } })
    const cam = await openStudio(server, 'Cam', 'cam', 'commenter')
    expect(cam.latest!.liveRole).toBe('commenter')
    await flush()
    expect(notice(cam)).toBe('')
    // The mode button says Suggesting, and Request edit access stands beside it (S-17).
    await until(() => cam.host.querySelector('.mode-button')?.textContent?.includes('Suggesting') === true, 'the mode button')
    expect([...cam.host.querySelectorAll('button')].some((button) => button.textContent === 'Request edit access')).toBe(true)
    // What Cam types is a suggestion in his name, on the page and on the server.
    await until(() => viewOf(cam)!.editable, 'the page takes typing')
    type(cam, 'd1-s1', ' Maybe.')
    await until(() => page(cam).includes('Maybe.'), 'the words on the page')
    expect(cam.host.querySelector('.pc-ins')?.textContent).toBe(' Maybe.')
    await until(() => server.core.currentDocument('d1')!.version === 1, 'the suggestion on the server')
    const held = JSON.stringify(server.core.currentDocument('d1')!.doc)
    expect(held).toContain('"insertion"')
    expect(held).toContain('cam')
    expect(notice(cam)).toBe('')

    // Cam comments; the comment carries Cam as its author, on the server too.
    act(() => cam.latest!.addRangeComment('d1-s2', 4, 10, 'Cam says'))
    await until(() => Object.values(server.store.liveRecords().comments ?? {}).some((comment) => comment.body === 'Cam says'), 'the comment on the server')
    const camComment = Object.values(server.store.liveRecords().comments!).find((comment) => comment.body === 'Cam says')!
    expect(camComment.author).toEqual({ id: 'cam', name: 'Cam' })

    // Cam's own may change; Ana's may not, and the server keeps it as it was if tried.
    const comments = () => cam.latest!.activeDocument!.comments ?? []
    await until(() => comments().length === 2, 'both comments at Cam')
    expect(cam.latest!.mayChangeComment(comments().find((comment) => comment.id === 'c-ana')!)).toBe(false)
    expect(cam.latest!.mayChangeComment(comments().find((comment) => comment.body === 'Cam says')!)).toBe(true)
    act(() => cam.latest!.resolveRangeComment('c-ana'))
    await until(() => comments().find((comment) => comment.id === 'c-ana')?.state === 'open', 'Ana\'s comment as it was')
    // The comment's controls are greyed for Cam (`mayChangeComment`); one that tried all the same
    // says why (ADR 0236 §1.8).
    await until(() => notice(cam) === 'You can change only your own comments.', 'why')
    expect(server.store.liveRecords().comments!['d1:c-ana']!.state).toBe('open')
    act(() => cam.latest!.resolveRangeComment(comments().find((comment) => comment.body === 'Cam says')!.id))
    await until(() => Object.values(server.store.liveRecords().comments!).find((comment) => comment.body === 'Cam says')!.state === 'resolved', 'Cam resolved his own')
    expect(server.core.currentDocument('d1')!.version).toBe(1)
  }, 60_000)
})

describe.skipIf(!hasSqlite)('what S-6a left', () => {
  it('imports older writing into a shared project as a new document of it, through the server', async () => {
    const server = await projectServer()
    const ana = await openStudio(server, 'Ana', 'ana', 'owner')
    let results: Awaited<ReturnType<StudioValue['importBackCatalogue']>> = []
    await act(async () => {
      results = await ana.latest!.importBackCatalogue([new File(['An old piece.\n\nIts second part.'], 'old.txt', { type: 'text/plain' })], {
        formatId: 'format.long-video',
        projectId: 'p1',
      })
    })
    expect(results).toMatchObject([{ filename: 'old.txt', imported: true }])
    const onServer = () => projectDocumentIds(collectionsView(server.store.liveRecords()))
    await until(() => onServer().length === 3, 'the new document in the project on the server')
    const id = onServer()[2]!
    expect(manuscriptCodec.read(server.core.currentDocument(id)!.doc).sections.map((section) => section.body).join(' ')).toContain('An old piece.')
    await until(() => ana.latest!.documents.some((summary) => summary.id === id), "in Ana's library")
  }, 60_000)

  it('sends the change time at most once a window while typing, and always the last one', async () => {
    const server = await projectServer()
    // The change time's window is the studio's own minute, on the test's clock.
    const ana = await openStudio(server, 'Ana', 'ana', 'owner')
    const changes = recordChanges(server)
    const stamps = () => changes.filter((ops) => ops.some((op) => op.collection === 'document' && op.op === 'set' && 'updatedAt' in op.properties)).length
    ownClock()
    try {
      for (const char of 'abcdef') type(ana, 'd1-s1', char)
      await until(() => ana.latest!.liveSaveState === 'saved', 'the typing saved')
      expect(stamps()).toBe(1)
      type(ana, 'd1-s1', 'g')
      await until(() => page(ana).includes('abcdefg') && ana.latest!.liveSaveState === 'saved', 'the next word saved')
      expect(stamps()).toBe(1)
      vi.advanceTimersByTime(STAMP_EVERY_MS)
      await until(() => stamps() === 2, 'the last one, once the window is up')
      expect(server.store.liveRecords().document!.d1!.updatedAt).toBe(ana.latest!.activeDocument!.updatedAt)
      vi.advanceTimersByTime(STAMP_EVERY_MS)
      await flush()
      expect(stamps()).toBe(2)
    } finally {
      vi.useRealTimers()
    }
  }, 60_000)

  it('says a refused move and keeps the page; a document stays in its shared project', async () => {
    const server = await projectServer()
    const ana = await openStudio(server, 'Ana', 'ana', 'owner')
    const ben = await openStudio(server, 'Ben', 'ben', 'editor')
    await act(async () => {
      await server.drop('ana')
    })
    await until(() => ana.latest!.liveSaveState === 'offline', 'Ana offline')
    act(() => ana.latest!.reorderSections('d1-s3', 'd1-s1'))
    act(() => ben.latest!.removeSection('d1-s3'))
    await until(() => !server.core.currentDocument('d1')!.doc.textContent.includes('The last words.'), 'the section gone')
    server.restore('ana')
    await until(() => notice(ana) === "That section is gone, so it wasn't moved.", 'said')
    await until(() => ana.latest!.activeDocument!.sections.map((section) => section.id).join() === 'd1-s1,d1-s2', 'the page as the project has it')

    // Out of the shared project, into another: the door keeps it where it is. No control
    // offers the move, so the refusal adds no message (ADR 0237 C-4).
    await act(async () => {
      await ana.door.documents.save({ ...ana.latest!.activeDocument!, projectId: 'elsewhere' })
    })
    expect(notice(ana)).toBe("That section is gone, so it wasn't moved.")
    await flush()
    expect(projectDocumentIds(collectionsView(server.store.liveRecords()))).toEqual(['d1', 'd2'])
    expect(server.store.liveRecords().document!.d1!.projectId).toBe('p1')
  }, 60_000)
})

describe.skipIf(!hasSqlite)('what it costs (COST-1; ADR 0249 points 2 and 3)', () => {
  it('sends typing alone as one batch a window, reads Saved throughout, and sends no caret', async () => {
    const server = await projectServer()
    // The studio's own windows, on the test's clock.
    const ana = await openStudio(server, 'Ana', 'ana', 'owner', 'd1', { sendEvery: SEND_TYPING_EVERY })
    const onServer = () => server.core.currentDocument('d1')!.doc.textContent.includes('The first words.abcde')
    const sent = () => server.received.filter((frame) => frame.userId === 'ana').map((frame) => frame.kind)
    const said = new Set<string | null>()
    const before = sent().length
    ownClock()
    try {
      for (const char of 'abcde') {
        type(ana, 'd1-s1', char)
        said.add(ana.latest!.liveSaveState)
      }
      placeCaret(ana, endOf(ana, 'd1-s1'))
      await flush()
      // The batch waits for its turn, which is expected: the footer reads Saved, and the
      // words wait to go.
      said.add(ana.latest!.liveSaveState)
      expect(ana.door.live.hasUnsent()).toBe(true)
      vi.advanceTimersByTime(SEND_TYPING_EVERY.alone - 1_000)
      await flush()
      said.add(ana.latest!.liveSaveState)
      expect(onServer()).toBe(false)
      vi.advanceTimersByTime(1_000)
      await until(() => {
        said.add(ana.latest!.liveSaveState)
        return onServer() && !ana.door.live.hasUnsent()
      }, 'the batch on the server')
    } finally {
      vi.useRealTimers()
    }
    expect([...said]).toEqual(['saved'])
    // Five keystrokes, one frame; alone, the caret is for nobody, so it never goes.
    expect(sent().slice(before).filter((kind) => kind === 'steps')).toHaveLength(1)
    expect(sent()).not.toContain('presence')
  }, 60_000)

  it('reads Syncing, with how many wait, once a batch is late: not on the server a window after it was due', async () => {
    const server = await projectServer()
    const ana = await openStudio(server, 'Ana', 'ana', 'owner', 'd1', { sendEvery: SEND_TYPING_EVERY })
    const onServer = () => server.core.currentDocument('d1')!.doc.textContent.includes('The first words.abc')
    ownClock()
    try {
      // The first keystroke's change time goes at once and arrives; the typing waits.
      type(ana, 'd1-s1', 'a')
      await until(() => ana.door.live.saveDetail('d1')?.waiting === 1, 'the change time on the server')
      // Then the connection stays open, and what Ana's studio sends stops on its way.
      server.holdFrames('ana')
      for (const char of 'bc') type(ana, 'd1-s1', char)
      // Due one window after the first keystroke, the batch goes; within a window after
      // that, it is not late.
      vi.advanceTimersByTime(SEND_TYPING_EVERY.alone)
      await flush()
      expect(server.received.filter((frame) => frame.userId === 'ana' && frame.kind === 'steps')).toHaveLength(1)
      vi.advanceTimersByTime(SEND_TYPING_EVERY.alone - 1_000)
      await flush()
      expect(ana.latest!.liveSaveState).toBe('saved')
      // A window after it was due, it is late.
      vi.advanceTimersByTime(1_000)
      await until(() => ana.latest!.liveSaveState === 'saving', 'Syncing')
      expect(ana.latest!.liveSaveDetail?.waiting).toBe(3)
      expect(onServer()).toBe(false)
      // It arrives, and the footer reads Saved again.
      server.releaseFrames('ana')
      await until(() => onServer() && ana.latest!.liveSaveState === 'saved', 'Saved')
    } finally {
      vi.useRealTimers()
    }
  }, 60_000)

  it('sends what waits the moment someone arrives, then a batch a shorter window, with the caret', async () => {
    const server = await projectServer()
    // Alone, a window longer than the test: only Ben's arrival can send Ana's words.
    const batches = { alone: 60_000, together: 200 }
    const ana = await openStudio(server, 'Ana', 'ana', 'owner', 'd1', { sendEvery: batches })
    for (const char of 'xyz') type(ana, 'd1-s1', char)
    placeCaret(ana, endOf(ana, 'd1-s1'))
    await flush()
    expect(server.core.currentDocument('d1')!.doc.textContent).not.toContain('xyz')
    const ben = await openStudio(server, 'Ben', 'ben', 'editor', 'd1', { sendEvery: batches })
    await until(() => page(ben).includes('The first words.xyz'), "Ana's words on Ben's page")
    const anaId = ben.latest!.livePeople.find((person) => person.name === 'Ana')!.id
    await until(() => REMOTE_CARETS_META.getState(viewOf(ben)!.state)?.get(anaId) !== undefined, "Ana's caret on Ben's page")
    // Together, the next batch goes within the short window.
    type(ana, 'd1-s2', '!')
    await until(() => page(ben).includes('The middle words.!'), "Ana's next batch on Ben's page")
  }, 60_000)

  it('sends what waits when it is needed on the server, so signing out has nothing to ask', async () => {
    const server = await projectServer()
    const ana = await openStudio(server, 'Ana', 'ana', 'owner', 'd1', { sendEvery: { alone: 60_000, together: 60_000 } })
    for (const char of 'end') type(ana, 'd1-s3', char)
    await flush()
    expect(ana.door.live.hasUnsent()).toBe(true)
    await act(async () => {
      await ana.door.live.sendNow()
    })
    expect(ana.door.live.hasUnsent()).toBe(false)
    expect(server.core.currentDocument('d1')!.doc.textContent).toContain('The last words.end')
  }, 60_000)

  it('sends an act over several pages at once, its Undo and a rename, though nobody else is in the project (C9-8)', async () => {
    const server = await projectServer()
    const ana = await openStudio(server, 'Ana', 'ana', 'owner', 'd1', { sendEvery: { alone: 60_000, together: 60_000 } })
    const finder = finderFor('last')!
    const texts = (id: string) => changesAt(placesIn(searchedPage(ana.door.live.read(id)!), finder, null).filter(canReplace), (place) => putAt(place, finder, 'closing', {}))
    const says = (words: string) => ['d1', 'd2'].every((id) => server.core.currentDocument(id)!.doc.textContent.includes(words))
    expect(says('The last words.')).toBe(true)
    await act(async () => {
      await ana.latest!.actOnPages(['d1', 'd2'].map((id) => ({ id, texts: texts(id) })))
    })
    await until(() => says('The closing words.'), 'the act on the server')
    act(() => ana.latest!.undo())
    await until(() => says('The last words.'), 'its Undo on the server')
    await act(async () => {
      await ana.latest!.renameTermEverywhere('words', 'lines')
    })
    await until(() => says('The last lines.'), 'the rename on the server')
  }, 60_000)
})
