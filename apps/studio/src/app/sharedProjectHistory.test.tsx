/**
 * Version history in a shared project (S-7 brief, "The proof"). Each studio is the real shell
 * (`AppShell`) on a real `StudioProvider`, over the shared projects' door with the canvas's own
 * codec, joined to the real project server — `apps/share`'s `ProjectRoomCore` on `node:sqlite`
 * — through a fake socket, as S-6b's `sharedProjectPeople.test.tsx` joins them; the history
 * routes are answered from the same object (`FakeProjectServer.history`), the account and
 * sharing routes faked at `fetch` as before.
 *
 *  - The panel lists the server's versions in one list by time, each with a dot in each
 *    editor's colour, their caret's, and their name; picking one shows its page, read-only, with
 *    each person's changes in that colour (S-14, the audit's findings 4 and 12).
 *  - One colour per person on every surface (S-17): a commenter's face, caret, suggestions, their
 *    cards' faces and their changes in the history are all in the colour the server gave them.
 *  - Restoring adds a version named "Restored from [time]" and deletes none; every page follows.
 *  - A viewer reads the history; restoring and naming stay, unavailable, with the reason.
 *  - Offline work kept as "Offline changes by [name], [time]" stands in the same list, and the offline
 *    notice's Compare opens the panel on it.
 *
 * Skips itself where this Node has no `node:sqlite`.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { WAIT_MS } from '@/testWaits'
import type * as ProseMirrorView from 'prosemirror-view'
import type { EditorView } from 'prosemirror-view'
import type { Project, StudioDocument } from '@katib/core'
import { buildProjectSeed, type ProjectRole } from '@katib/core/sharedProject'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { withSharedProjects } from '@/features/sharing/sharedProjectsDoor'
import { FakeProjectServer } from '@/features/sharing/testing/fakeProjectServer'
import { fakeSharingFetch, sharingServer } from '@/features/sharing/testing/fakeSharingServer'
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
const PEOPLE: Record<string, { name: string; role: ProjectRole }> = {
  ana: { name: 'Ana', role: 'owner' },
  ben: { name: 'Ben', role: 'editor' },
  cam: { name: 'Cam', role: 'commenter' },
  vic: { name: 'Vic', role: 'viewer' },
}

function document_(id: string, title: string): StudioDocument {
  return {
    id,
    title,
    formatId: 'format.long-video',
    status: 'draft',
    sections: [
      { id: `${id}-s1`, title: 'Opening', body: 'The first words.' },
      { id: `${id}-s2`, title: 'Middle', body: 'The middle words.' },
    ],
    projectId: 'p1',
    createdAt: AT,
    updatedAt: AT,
  }
}

const PROJECT: Project = { id: 'p1', title: 'Episode 12', createdAt: AT, updatedAt: AT, documentIds: ['d1'], sharedMaterials: [] }

interface Studio {
  readonly name: string
  readonly userId: string
  readonly host: HTMLElement
  readonly root: Root
  readonly door: StudioStorage
  latest: StudioValue | null
}

const mounted: Studio[] = []
/** Who is asking the history routes: the studio a test is acting in. */
let caller = 'ana'

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  views.length = 0
  caller = 'ana'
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

/** A fresh server holding the project, its first version written; the history routes answered
 *  from it for whoever `caller` is. */
async function projectServer(): Promise<FakeProjectServer> {
  const seed = buildProjectSeed(
    { project: PROJECT, documents: [document_('d1', 'Script')], takes: {}, cuts: {}, savedLines: [] },
    (doc) => manuscriptCodec.toManuscript(doc).toJSON(),
  )
  const server = await FakeProjectServer.create(SHARED_ID, 'ana', seed)
  if (!server) throw new Error('node:sqlite went missing')
  await server.core.onAlarm()
  const sharing = fakeSharingFetch(sharingServer({ person: { id: 'me', name: 'Mona', email: 'mona@example.com' } }))
  vi.stubGlobal('fetch', async (input: string, init: RequestInit = {}) => (await server.history(new Request(input, init), caller, PEOPLE)) ?? sharing(input, init))
  return server
}

async function openStudio(server: FakeProjectServer, userId: string): Promise<Studio> {
  const { name, role } = PEOPLE[userId]!
  const door = withSharedProjects(createMemoryStorage(), (own, emit) =>
    Promise.resolve(createDoor(own, emit, { serverUrl: 'https://share.test', WebSocketImpl: server.socketsFor({ userId, name, role }), backoffMs: () => 10 })),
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
    await studio.latest!.openDocument('d1')
  })
  await lazyViewReady(() => host)
  await until(() => host.querySelector('.pc-editor') !== null && viewOf(studio) !== null, `${name}'s page`)
  return studio
}

/** The page's own view: the canvas, never a past version's page. */
function viewOf(studio: Studio): EditorView | null {
  return views.filter((view) => !view.isDestroyed && studio.host.contains(view.dom) && !view.dom.classList.contains('vh-page')).at(-1) ?? null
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

function serverText(server: FakeProjectServer): string {
  return server.core.currentDocument('d1')!.doc.textContent
}

/** Opens File ▸ Version history ▸ See version history and waits for its list: the list takes
 *  the dock's place (the version-history record's rows 2 and 3, Differences row 6). */
async function openHistory(studio: Studio) {
  caller = studio.userId
  const file = [...studio.host.querySelectorAll<HTMLButtonElement>('[role="menubar"] [role="menuitem"]')].find((candidate) => candidate.textContent === 'File')
  if (!file) throw new Error('no File menu')
  act(() => file.click())
  const submenu = [...document.querySelectorAll<HTMLElement>('[role="menu"] [role="menuitem"]')].find((candidate) => candidate.textContent?.trim().startsWith('Version history'))
  if (!submenu) throw new Error('no Version history row')
  act(() => submenu.click())
  const row = [...document.querySelectorAll<HTMLElement>('[role="menu"] [role="menuitem"]')].find((candidate) => candidate.textContent?.includes('See version history'))
  if (!row) throw new Error('no See version history row')
  act(() => row.click())
  await lazyViewReady(() => studio.host, '.vh-pick')
}

/** Opens a version's More and finds `label` in it. */
function moreRow(item: HTMLElement, label: string): HTMLElement {
  const kebab = item.querySelector<HTMLButtonElement>('button[aria-label="More"]')!
  act(() => {
    kebab.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }))
    kebab.click()
  })
  const row = [...document.querySelectorAll<HTMLElement>('[role="menu"] [role="menuitem"]')].find((candidate) => candidate.textContent?.trim() === label)
  if (!row) throw new Error(`no “${label}” in More`)
  return row
}

function rows(studio: Studio) {
  return [...studio.host.querySelectorAll<HTMLElement>('.ed-versions-item')].map((item) => ({
    item,
    pick: item.querySelector<HTMLButtonElement>('.vh-pick')!,
    editors: [...item.querySelectorAll('.vh-editors li')].map((person) => [person.textContent, person.querySelector('.vh-dot')!.getAttribute('data-color-index')]),
  }))
}

function button(studio: Studio, name: string): HTMLButtonElement {
  const found = [...studio.host.querySelectorAll<HTMLButtonElement>('button')].find((candidate) => candidate.textContent === name)
  if (!found) throw new Error(`no “${name}” button`)
  return found
}

const lens = (studio: Studio) => studio.host.querySelector('.vh-lens')

const hasSqlite = await import('node:sqlite').then(
  () => true,
  () => false,
)

describe.skipIf(!hasSqlite)("a shared document's version history", () => {
  it('lists the server\'s versions with each editor\'s colour, and shows one with each person\'s changes in theirs', async () => {
    const server = await projectServer()
    const ana = await openStudio(server, 'ana')
    const ben = await openStudio(server, 'ben')
    type(ana, 'd1-s1', ' Ana wrote this.')
    type(ben, 'd1-s2', ' Ben wrote this.')
    await until(() => serverText(server).includes('Ana wrote this.') && serverText(server).includes('Ben wrote this.'), 'both on the server')
    await act(async () => {
      await server.core.writeHistory()
    })

    await openHistory(ana)
    await until(() => rows(ana).length === 2, 'the two versions')
    const [latest, shared] = rows(ana)
    // One list by time, no groups; each person keeps one colour (the audit's finding 12).
    expect(ana.host.querySelector('.vh-group')).toBeNull()
    expect(latest!.editors.map(([name]) => name)).toEqual(['Ana', 'Ben'])
    const anaColour = latest!.editors[0]![1]!
    const benColour = latest!.editors[1]![1]!
    expect(anaColour).not.toBe(benColour)
    expect(shared!.editors).toEqual([['Ana', anaColour]])
    // The same colour as each one's face and caret where the other one is.
    await until(() => ben.host.querySelector('.people-face') !== null, "Ana's face on Ben's page")
    expect(ben.host.querySelector('.people-face')!.getAttribute('data-color-index')).toBe(anaColour)

    act(() => latest!.pick.click())
    await until(() => lens(ana)?.querySelector('.vh-page') != null, 'the page as it was')
    await until(() => lens(ana)!.querySelectorAll('.vh-added').length > 0, 'the changes drawn')
    const inColour = (index: string) =>
      [...lens(ana)!.querySelectorAll<HTMLElement>(`.vh-added[data-color-index="${index}"]`)].map((element) => element.textContent).join('')
    expect(inColour(anaColour)).toContain('Ana wrote this.')
    expect(inColour(benColour)).toContain('Ben wrote this.')
    expect(lens(ana)!.querySelector('.vh-page')!.getAttribute('contenteditable')).toBe('false')
    expect(lens(ana)!.textContent).not.toContain('no longer kept')
  }, 60_000)

  it('gives each person one colour on every surface: face, caret, suggestions, cards and history', async () => {
    const server = await projectServer()
    const ana = await openStudio(server, 'ana')
    const ben = await openStudio(server, 'ben')
    const cam = await openStudio(server, 'cam')
    type(ben, 'd1-s2', ' Ben wrote this.')
    // Cam is a commenter: what he types is a suggestion, once the page takes typing.
    await until(() => viewOf(cam)!.editable, "Cam's page takes typing")
    type(cam, 'd1-s1', ' Cam suggests this.')
    await until(() => serverText(server).includes('Ben wrote this.') && serverText(server).includes('Cam suggests this.'), 'both on the server')

    // On Ana's page: Cam's face, his caret, his suggestion and its card's face, in one colour.
    const colours = (studio: Studio, selector: string) => [...new Set([...studio.host.querySelectorAll(selector)].map((element) => element.getAttribute('data-color-index')))]
    const faceOf = (studio: Studio, name: string) => studio.host.querySelector(`.people-here button[aria-label="${name}"]`)
    await until(() => faceOf(ana, 'Cam') !== null && faceOf(ana, 'Ben') !== null, "Cam's and Ben's faces")
    const camColour = faceOf(ana, 'Cam')!.getAttribute('data-color-index')!
    expect(camColour).toMatch(/^[0-4]$/)
    expect(faceOf(ana, 'Ben')!.getAttribute('data-color-index')).not.toBe(camColour)
    await until(() => [...ana.host.querySelectorAll('.people-caret')].some((caret) => caret.textContent === 'Cam'), "Cam's caret")
    const camCaret = [...ana.host.querySelectorAll('.people-caret')].find((caret) => caret.textContent === 'Cam')!
    expect(camCaret.getAttribute('data-color-index')).toBe(camColour)
    await until(() => ana.host.querySelector('.pc-sg') !== null, "Cam's suggestion on Ana's page")
    expect(colours(ana, '.pc-sg')).toEqual([camColour])
    await until(() => ana.host.querySelector('.ed-suggestion .ed-comment-face') !== null, "the suggestion's card")
    expect(colours(ana, '.ed-suggestion .ed-comment-face')).toEqual([camColour])
    // And on Cam's own page, his suggestion is in the same colour.
    await until(() => cam.host.querySelector('.pc-sg') !== null, "Cam's suggestion on his page")
    expect(colours(cam, '.pc-sg')).toEqual([camColour])

    // In the history, Cam's dot is the same colour.
    await act(async () => {
      await server.core.writeHistory()
    })
    await openHistory(ana)
    await until(() => rows(ana).length > 0 && rows(ana)[0]!.editors.some(([name]) => name === 'Cam'), "Cam in the history")
    expect(rows(ana)[0]!.editors.find(([name]) => name === 'Cam')![1]).toBe(camColour)
  }, 60_000)

  it('restoring adds a version named "Restored from [time]", deletes none, and every page follows', async () => {
    const server = await projectServer()
    const ana = await openStudio(server, 'ana')
    const ben = await openStudio(server, 'ben')
    type(ben, 'd1-s1', ' Ben wrote this.')
    await until(() => serverText(server).includes('Ben wrote this.'), 'on the server')
    await act(async () => {
      await server.core.writeHistory()
    })

    await openHistory(ana)
    await until(() => rows(ana).length === 2, 'the two versions')
    const before = server.core.listHistory('d1', null, 50, null)!.versions.map((version) => version.id)
    act(() => rows(ana)[1]!.pick.click())
    await until(() => lens(ana)?.querySelector('.vh-restore') != null, 'the picked version')
    act(() => button(ana, 'Restore this version').click())
    expect(ana.host.textContent).toContain('Restore this version? The page as it is now stays in the history.')
    act(() => button(ana, 'Restore').click())

    await until(() => !serverText(server).includes('Ben wrote this.'), 'restored on the server')
    await until(() => !(viewOf(ben)?.state.doc.textContent ?? '').includes('Ben wrote this.'), "restored on Ben's page")
    await until(() => !(viewOf(ana)?.state.doc.textContent ?? '').includes('Ben wrote this.'), "restored on Ana's page")
    const after = server.core.listHistory('d1', null, 50, null)!
    expect(after.versions.slice(1).map((version) => version.id)).toEqual(before)
    expect(after.versions[0]!.name).toMatch(/^Restored from /)
    expect(after.versions[0]!.editors).toEqual(['ana'])
    // Back on the page: the history closes, and opened again its newest version is the restore.
    await until(() => lens(ana) === null, 'the history closed')
    await openHistory(ana)
    await until(() => /^Restored from /.test(ana.host.querySelector('.ed-versions-item .vh-pick-name')?.textContent ?? ''), 'the restored version, named, on top')
  }, 60_000)

  it('lets a viewer read the history, and keeps restoring and naming from them, with the reason', async () => {
    const server = await projectServer()
    const vic = await openStudio(server, 'vic')
    await openHistory(vic)
    act(() => rows(vic)[0]!.pick.click())
    await until(() => lens(vic)?.querySelector('.vh-page') != null, 'the page as it was')
    const restore = button(vic, 'Restore this version')
    expect(restore.getAttribute('aria-disabled')).toBe('true')
    expect(moreRow(rows(vic)[0]!.item, 'Name this version').getAttribute('aria-disabled')).toBe('true')
    act(() => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    })
    act(() => restore.focus())
    await until(() => document.querySelector('[role="tooltip"]')?.textContent === 'You can view this project but not change it.', 'the reason')
    act(() => restore.click())
    expect(vic.host.textContent).not.toContain('Restore this version? ')
  }, 60_000)

  it('shows offline work kept as a version in the same list, and Review opens the panel on it', async () => {
    const server = await projectServer()
    const ana = await openStudio(server, 'ana')
    const ben = await openStudio(server, 'ben')
    await act(async () => {
      await server.drop('ana')
    })
    await until(() => ana.latest!.liveSaveState === 'offline', 'Ana offline')
    type(ana, 'd1-s2', ' Written on the train.')
    act(() => ben.latest!.removeSection('d1-s2'))
    // Ben is alone now, and his batch waits its window (ADR 0249 point 2); sent now, as when he
    // leaves the project.
    await act(async () => {
      await ben.door.live.sendNow()
    })
    await until(() => !serverText(server).includes('The middle words.'), 'the section gone on the server')
    server.restore('ana')
    await until(() => ana.latest!.notice?.text === 'Your offline changes were synced, but there may be conflicts', 'the notice')

    const compare = [...ana.host.querySelectorAll<HTMLButtonElement>('.toast__action')].find((candidate) => candidate.textContent === 'Review')!
    caller = 'ana'
    act(() => compare.click())
    await lazyViewReady(() => ana.host, '.vh-pick[aria-pressed="true"]')
    const picked = ana.host.querySelector('.vh-pick[aria-pressed="true"]')!
    expect(picked.textContent).toMatch(/^Offline changes by \u2068Ana\u2069, /)
    await until(() => lens(ana)?.querySelector('.vh-page') != null, 'the kept version')
    expect(lens(ana)!.textContent).toContain('Compared with the page as it is now.')
    expect([...lens(ana)!.querySelectorAll('.vh-added')].map((element) => element.textContent).join('')).toContain('Written on the train.')
  }, 60_000)

  it("tells both people when a return took out somebody's sentence, and Review shows the two pages beside each other (C9-1)", async () => {
    const server = await projectServer()
    const ana = await openStudio(server, 'ana')
    const ben = await openStudio(server, 'ben')
    await act(async () => {
      await server.drop('ana')
    })
    await until(() => ana.latest!.liveSaveState === 'offline', 'Ana offline')
    const rewrite = (studio: Studio, words: string) => {
      const view = viewOf(studio)!
      let from = -1
      view.state.doc.descendants((node, pos) => {
        if (node.isText && node.text === 'The middle words.') from = pos
      })
      act(() => view.dispatch(view.state.tr.insertText(words, from, from + 'The middle words.'.length)))
    }
    rewrite(ana, 'What Ana wrote.')
    rewrite(ben, 'What Ben wrote.')
    await act(async () => {
      await ben.door.live.sendNow()
    })
    await until(() => serverText(server).includes('What Ben wrote.'), "Ben's sentence on the server")
    server.restore('ana')
    await until(() => serverText(server).includes('What Ana wrote.') && !serverText(server).includes('What Ben wrote.'), "Ana's page on the server")
    await until(() => ana.latest!.notice?.text === 'Your offline changes were synced, but there may be conflicts', 'told to Ana')
    await until(() => ben.latest!.notice?.text === "\u2068Ana\u2069's offline changes were synced, but there may be conflicts", 'told to Ben')

    for (const studio of [ana, ben]) {
      const review = [...studio.host.querySelectorAll<HTMLButtonElement>('.toast__action')].find((candidate) => candidate.textContent === 'Review')!
      caller = studio === ana ? 'ana' : 'ben'
      act(() => review.click())
      await lazyViewReady(() => studio.host, '.vh-side .vh-page')
      await until(() => lens(studio)!.querySelectorAll('.vh-side .vh-page').length === 2, 'the two pages')
      const sides = [...lens(studio)!.querySelectorAll('.vh-side')]
      expect(sides[0]!.querySelector('h2')!.textContent).toBe("Before \u2068Ana\u2069's offline changes")
      expect(sides[1]!.querySelector('h2')!.textContent).toMatch(/^Offline changes by \u2068Ana\u2069, /)
      const added = (side: Element) => [...side.querySelectorAll('.vh-added')].map((element) => element.textContent).join('')
      expect(added(sides[0]!)).toContain('Ben')
      expect(added(sides[1]!)).toContain('Ana')
      expect(lens(studio)!.querySelector('.vh-removed')).toBeNull()
      await until(() => studio.host.querySelectorAll('.vh-pick[aria-pressed="true"]').length === 2, 'both picked in the list')
    }
  }, 60_000)
})
