/**
 * A shared project offline (S-12, `working-offline-on-a-shared-item.md`): the device keeps a
 * copy of the project in step while it is open; a studio opened with no connection opens the
 * project from that copy and edits it; the footer says Offline, then Saved to this device once
 * the copy holds the work; a tab with work not yet on the server asks before it closes (the
 * browser's own warning); back online the work reaches the server and the notice says "Your
 * offline changes were synced", or, when someone else changed the project meanwhile, "Your
 * offline changes were synced, but there may be conflicts" with Review (Review opening Version
 * history on the kept version is proved in `sharedProjectHistory.test.tsx`). While online, a
 * change waiting for its batch reads Saved; "Syncing", with how many wait, is for a late one
 * (`sharedProjectPeople.test.tsx`).
 *
 * The harness is `sharedProjectLive.test.tsx`'s: the real editor page on a real
 * `StudioProvider`, over the shared projects' door, joined to `apps/share`'s `ProjectRoomCore`
 * on `node:sqlite` through a fake socket. A reload of the same device is a second studio over
 * the same writer's storage, which holds this device's copies. Skips itself where this Node has
 * no `node:sqlite`.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { WAIT_MS } from '@/testWaits'
import type * as ProseMirrorView from 'prosemirror-view'
import type { EditorView } from 'prosemirror-view'
import type { Project, StudioDocument } from '@katib/core'
import { buildProjectSeed, SEND_TYPING_EVERY } from '@katib/core/sharedProject'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { withSharedProjects } from '@/features/sharing/sharedProjectsDoor'
import { FakeProjectServer } from '@/features/sharing/testing/fakeProjectServer'
import { createMemoryStorage, type StudioStorage } from '@/shared/persistence/studioStorage'
import { EditorPage } from '@/pages/editor/EditorPage'
import { createDoor, manuscriptCodec } from '@/pages/share/sharedManuscript'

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

const AT = '2026-09-25T10:00:00.000Z'
const SHARED_ID = 'srv-1'

function document_(id: string, title: string): StudioDocument {
  return {
    id,
    title,
    formatId: 'format.long-video',
    status: 'draft',
    sections: [
      { id: `${id}-s1`, role: 'hook', title: 'Opening', body: 'The first words.' },
      { id: `${id}-s2`, title: 'Middle', body: 'The middle words.' },
      { id: `${id}-s3`, title: 'End', body: 'The last words.' },
    ],
    projectId: 'p1',
    createdAt: AT,
    updatedAt: AT,
  }
}

const PROJECT: Project = { id: 'p1', title: 'Episode 12', createdAt: AT, updatedAt: AT, documentIds: ['d1', 'd2'], sharedMaterials: [] }

function seed() {
  return buildProjectSeed(
    { project: PROJECT, documents: [document_('d1', 'Script'), document_('d2', 'Notes')], takes: {}, cuts: {}, savedLines: [] },
    (doc) => manuscriptCodec.toManuscript(doc).toJSON(),
  )
}

interface Studio {
  readonly userId: string
  readonly host: HTMLElement
  readonly root: Root
  readonly door: StudioStorage
  latest: StudioValue | null
}

const mounted: Studio[] = []

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  views.length = 0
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
  for (const studio of mounted.splice(0)) closeStudio(studio)
  vi.unstubAllGlobals()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

/** The tab closes: the page goes and the door lets its projects go. */
function closeStudio(studio: Studio) {
  const at = mounted.indexOf(studio)
  if (at >= 0) mounted.splice(at, 1)
  act(() => studio.root.unmount())
  studio.door.live.keepOnly(null)
  studio.host.remove()
}

async function flush() {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 5))
  })
}

async function until(done: () => boolean | Promise<boolean>, what: string) {
  const deadline = Date.now() + WAIT_MS
  while (!(await done()) && Date.now() < deadline) await flush()
  if (!(await done())) throw new Error(`never happened: ${what}`)
}

/** A studio signed in as this person over this device's own storage, with the shared project
 *  open on its first document. */
async function openStudio(server: FakeProjectServer, name: string, userId: string, role: 'owner' | 'editor', own: StudioStorage = createMemoryStorage()): Promise<Studio> {
  const door = withSharedProjects(own, (inner, emit) =>
    Promise.resolve(
      createDoor(inner, emit, { serverUrl: 'https://share.test', WebSocketImpl: server.socketsFor({ userId, name, role }), backoffMs: () => 10 }),
    ),
  )
  const host = document.createElement('div')
  document.body.append(host)
  const studio: Studio = { userId, host, root: createRoot(host), door, latest: null }
  mounted.push(studio)
  function Probe() {
    studio.latest = useStudio()
    return null
  }
  act(() => {
    studio.root.render(
      <StudioProvider storage={door}>
        <Probe />
        <EditorPage />
      </StudioProvider>,
    )
  })
  await flush()
  let documentId: string | null = null
  await act(async () => {
    const outcome = await door.live.open(SHARED_ID, userId, name)
    if (!outcome.ok) throw new Error(`${name} could not open the project`)
    documentId = outcome.documentId
  })
  expect(documentId).toBe('d1')
  await act(async () => {
    await studio.latest!.openDocument(documentId!)
  })
  await until(() => host.querySelector('.pc-editor') !== null && viewOf(studio) !== null, `${name}'s page`)
  return studio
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
  if (at < 0) throw new Error(`no section ${sectionId}`)
  act(() => {
    view.dispatch(view.state.tr.insertText(text, at))
  })
}

const page = (studio: Studio) => studio.host.querySelector('.pc-editor')?.textContent ?? ''
const footer = (studio: Studio) => studio.host.querySelector('.ed-statusbar-saved')?.textContent ?? ''
/** The footer's save status and what follows it, as the writer reads it. */
function statusWords(studio: Studio): (string | null)[] {
  const items = [...studio.host.querySelectorAll('.ed-statusbar-item')]
  const at = items.findIndex((item) => item.classList.contains('ed-statusbar-saved'))
  return at < 0 ? [] : items.slice(at).map((item) => item.textContent)
}
const notice = (studio: Studio) => studio.latest!.notice?.text ?? ''
const serverText = (server: FakeProjectServer) => server.core.currentDocument('d1')!.doc.textContent

/** The browser asks before the tab closes: the page prevented the default `beforeunload`. */
function asksBeforeClosing(): boolean {
  const event = new Event('beforeunload', { cancelable: true })
  window.dispatchEvent(event)
  return event.defaultPrevented
}

async function projectServer(): Promise<FakeProjectServer> {
  const server = await FakeProjectServer.create(SHARED_ID, 'ana', seed())
  if (!server) throw new Error('node:sqlite went missing')
  return server
}

const hasSqlite = await import('node:sqlite').then(
  () => true,
  () => false,
)

describe.skipIf(!hasSqlite)('a shared project offline (S-12)', () => {
  it("opens from this device's copy with no connection, edits there, and sends it all once back", async () => {
    const server = await projectServer()
    const own = createMemoryStorage()
    const first = await openStudio(server, 'Ana', 'ana', 'owner', own)
    // The typing's batch goes when its window is up, on the test's clock (ADR 0249 point 2).
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'], shouldAdvanceTime: true })
    try {
      type(first, 'd1-s1', ' Typed before.')
      vi.advanceTimersByTime(SEND_TYPING_EVERY.alone)
      await until(() => serverText(server).includes('Typed before.') && footer(first) === 'Saved', 'saved')
    } finally {
      vi.useRealTimers()
    }
    // The device's copy follows the project while it is open.
    await until(async () => JSON.stringify((await own.sharedCopies.get('ana', SHARED_ID))?.snapshot ?? null).includes('Typed before.'), "the device's copy")
    closeStudio(first)

    // The next visit has no connection: the project opens from the copy.
    await act(async () => {
      await server.drop('ana')
    })
    const ana = await openStudio(server, 'Ana', 'ana', 'owner', own)
    expect(page(ana)).toContain('The first words. Typed before.')
    expect(footer(ana)).toBe('Offline')
    expect(asksBeforeClosing()).toBe(false)

    type(ana, 'd1-s2', ' Written offline.')
    expect(statusWords(ana).slice(0, 1)).toEqual(['Offline'])
    await until(() => statusWords(ana).includes('Saved to this device'), 'Saved to this device')
    expect(asksBeforeClosing()).toBe(true)
    expect(serverText(server)).not.toContain('Written offline.')

    // Back online: the work reaches the server, said once; nothing is left to ask about.
    server.restore('ana')
    await until(() => serverText(server).includes('Written offline.'), 'the offline work on the server')
    await until(() => footer(ana) === 'Saved', 'saved again')
    await until(() => notice(ana) === 'Your offline changes were synced', 'the notice')
    expect(asksBeforeClosing()).toBe(false)
    expect(serverText(server)).toContain('Typed before.')
  }, 60_000)

  it('says there may be conflicts when someone else changed the project meanwhile, with Review', async () => {
    const server = await projectServer()
    const ana = await openStudio(server, 'Ana', 'ana', 'owner')
    const ben = await openStudio(server, 'Ben', 'ben', 'editor')
    await act(async () => {
      await server.drop('ana')
    })
    await until(() => footer(ana) === 'Offline', 'Offline at Ana')
    type(ana, 'd1-s2', ' Written offline.')
    type(ben, 'd1-s3', ' Ben meanwhile.')
    // Ben is alone now, and his batch waits its window (ADR 0249 point 2); sent now, as when he
    // leaves the project.
    await act(async () => {
      await ben.door.live.sendNow()
    })
    await until(() => serverText(server).includes('Ben meanwhile.'), "Ben's words on the server")
    server.restore('ana')
    await until(() => serverText(server).includes('Written offline.') && page(ana).includes('Ben meanwhile.'), 'both on the server and on the page')
    await until(() => notice(ana) === 'Your offline changes were synced, but there may be conflicts', 'the notice')
    const review = [...ana.host.querySelectorAll<HTMLButtonElement>('.toast__action')].find((button) => button.textContent === 'Review')
    expect(review).toBeDefined()
    expect(ana.latest!.versions('d1').some((version) => version.label.startsWith('Offline changes by \u2068Ana\u2069, '))).toBe(true)
    // Ben made no offline work: nothing is said to him.
    expect(notice(ben)).toBe('')
  }, 60_000)

  it('reads Saved while a change waits for its batch online, and asks before closing until it arrives', async () => {
    const server = await projectServer()
    const ana = await openStudio(server, 'Ana', 'ana', 'owner')
    await until(() => footer(ana) === 'Saved', 'saved')
    expect(asksBeforeClosing()).toBe(false)
    // The batch's window on the test's clock (ADR 0249 point 2), moved on by hand.
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'], shouldAdvanceTime: true })
    try {
      type(ana, 'd1-s1', ' More.')
      expect(footer(ana)).toBe('Saved')
      expect(statusWords(ana)).not.toContain('Syncing')
      expect(asksBeforeClosing()).toBe(true)
      vi.advanceTimersByTime(SEND_TYPING_EVERY.alone)
      await until(() => serverText(server).includes('More.') && !asksBeforeClosing(), 'the batch on the server')
    } finally {
      vi.useRealTimers()
    }
    expect(footer(ana)).toBe('Saved')
    // Online work says nothing when it arrives: the notice is for work made offline.
    expect(notice(ana)).toBe('')
  }, 60_000)

  it("sends what waits and writes this device's copy as the page goes out of sight, waiting for neither timer (ACCT-5)", async () => {
    const server = await projectServer()
    const own = createMemoryStorage()
    const ana = await openStudio(server, 'Ana', 'ana', 'owner', own)
    await until(() => footer(ana) === 'Saved', 'saved')
    const copied = vi.spyOn(own.sharedCopies, 'update')
    const hidden = vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden')
    try {
      type(ana, 'd1-s1', ' Last words.')
      expect(serverText(server)).not.toContain('Last words.')
      expect(copied).not.toHaveBeenCalled()
      const at = Date.now()
      // The phone is locked a moment after the last keystroke: the copy's second and the
      // batch's ten have not passed.
      document.dispatchEvent(new Event('visibilitychange'))
      // The copy is written in the same turn, holding the words.
      expect(copied).toHaveBeenCalledTimes(1)
      expect(JSON.stringify(copied.mock.calls[0]?.[2])).toContain('Last words.')
      // And the batch went with it, not at its turn.
      await until(() => serverText(server).includes('Last words.'), 'the words on the server')
      expect(Date.now() - at).toBeLessThan(SEND_TYPING_EVERY.alone / 2)
    } finally {
      hidden.mockRestore()
      copied.mockRestore()
    }
  }, 60_000)

  it('does nothing of the kind when the page comes back into sight', async () => {
    const server = await projectServer()
    const own = createMemoryStorage()
    const ana = await openStudio(server, 'Ana', 'ana', 'owner', own)
    await until(() => footer(ana) === 'Saved', 'saved')
    const copied = vi.spyOn(own.sharedCopies, 'update')
    try {
      type(ana, 'd1-s1', ' Still here.')
      document.dispatchEvent(new Event('visibilitychange'))
      expect(copied).not.toHaveBeenCalled()
    } finally {
      copied.mockRestore()
    }
  }, 60_000)
})
