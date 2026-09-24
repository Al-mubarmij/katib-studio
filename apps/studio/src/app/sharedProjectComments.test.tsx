/**
 * Comments in a shared project (S-9 brief, "The proof", the studio's side). Each studio is the
 * real shell on a real `StudioProvider`, over the shared projects' door, joined to the real
 * project server — `apps/share`'s `ProjectRoomCore` on `node:sqlite` — through a fake socket, as
 * S-6b's `sharedProjectPeople.test.tsx` joins them; the account and sharing routes are faked at
 * `fetch` (`features/sharing/testing/fakeSharingServer.ts`).
 *
 *  - Replies: a commenter replies to the owner's comment and the owner sees it; the owner's
 *    reply is the commenter's to read, not to remove.
 *  - The "@" menu offers the project's members by name, never the person typing; choosing one
 *    puts the name in the text and records the person on the reply, on the server.
 *  - An address that is nobody in the project is offered a share at Commenter, through the Share
 *    dialog's own route, to someone who may share; unavailable, with the reason, to a commenter.
 *  - An address naming a comment (a comment email's Reply) opens the project on that comment's
 *    document, its card lit and its Reply field ready.
 *
 * Skips itself where this Node has no `node:sqlite`.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Project, RangeComment, StudioDocument } from '@katib/core'
import { buildProjectSeed } from '@katib/core/sharedProject'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { withSharedProjects } from '@/features/sharing/sharedProjectsDoor'
import type { ProjectPerson } from '@/features/sharing/sharingClient'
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
const SHARED_ID = 'srv-1'
type Role = 'owner' | 'editor' | 'commenter' | 'viewer'

/** Ana's comment on "first", in the given document. */
function comment(id: string, documentId: string): RangeComment {
  return {
    id,
    anchor: { id: `${id}-anchor`, sectionId: `${documentId}-s1`, start: 4, end: 9, quote: 'first', prefix: 'The ', suffix: ' words.', state: 'attached' },
    body: 'Check this',
    state: 'open',
    createdAt: AT,
    updatedAt: AT,
    author: { id: 'ana', name: 'Ana' },
  }
}

function document_(id: string, comments: RangeComment[]): StudioDocument {
  return {
    id,
    title: `Document ${id}`,
    formatId: 'format.long-video',
    status: 'draft',
    sections: [{ id: `${id}-s1`, title: 'Opening', body: 'The first words.' }],
    comments,
    projectId: 'p1',
    createdAt: AT,
    updatedAt: AT,
  }
}

const PROJECT: Project = { id: 'p1', title: 'Episode 12', createdAt: AT, updatedAt: AT, documentIds: ['d1', 'd2'], sharedMaterials: [] }

const person = (userId: string, name: string, role: ProjectPerson['role']): ProjectPerson => ({ userId, name, email: `${userId}@example.com`, role })
const PEOPLE: ProjectPerson[] = [person('ana', 'Ana', 'owner'), person('ben', 'Ben', 'editor'), person('cam', 'Cam', 'commenter')]

interface Studio {
  readonly name: string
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
  window.history.pushState({}, '', '/?preview=shared')
  sharing = sharingServer({ person: { id: 'ana', name: 'Ana', email: 'ana@example.com' } })
  sharing.people[SHARED_ID] = { name: 'Episode 12', role: 'owner', generalAccess: 'off', people: [...PEOPLE], pending: [] }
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

async function until(done: () => boolean, what: string) {
  const deadline = Date.now() + 10_000
  while (!done() && Date.now() < deadline) await flush()
  if (!done()) throw new Error(`never happened: ${what}`)
}

/** The project on the server, as Ana shared it: her comment on each document. */
async function projectServer(): Promise<FakeProjectServer> {
  const seed = buildProjectSeed(
    { project: PROJECT, documents: [document_('d1', [comment('c1', 'd1')]), document_('d2', [comment('c2', 'd2')])], takes: {}, cuts: {}, savedLines: [] },
    (doc) => manuscriptCodec.toManuscript(doc).toJSON(),
  )
  const server = await FakeProjectServer.create(SHARED_ID, 'ana', seed)
  if (!server) throw new Error('node:sqlite went missing')
  return server
}

/** The shell for this person, over the shared projects' door; nothing opened yet. */
function mountStudio(server: FakeProjectServer, name: string, userId: string, role: Role): Studio {
  const door = withSharedProjects(createMemoryStorage(), (own, emit) =>
    Promise.resolve(createDoor(own, emit, { serverUrl: 'https://share.test', WebSocketImpl: server.socketsFor({ userId, name, role }), backoffMs: () => 10 })),
  )
  const host = document.createElement('div')
  document.body.append(host)
  const studio: Studio = { name, host, root: createRoot(host), door, latest: null }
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
  return studio
}

/** The shell for this person, in the shared project, on Ana's comment in the first document. */
async function openOnComment(server: FakeProjectServer, name: string, userId: string, role: Role): Promise<Studio> {
  const studio = mountStudio(server, name, userId, role)
  await flush()
  await act(async () => {
    const outcome = await studio.door.live.open(SHARED_ID, userId, name)
    if (!outcome.ok) throw new Error(`${name} could not open the project`)
  })
  await act(async () => {
    await studio.latest!.openComment('d1', 'c1')
  })
  await lazyViewReady(() => studio.host)
  await until(() => card(studio, 'c1') !== null, `${name}'s comment card`)
  return studio
}

function card(studio: Studio, commentId: string): HTMLElement | null {
  return studio.host.querySelector<HTMLElement>(`[data-comment-id="${commentId}"]`)
}

function replyField(studio: Studio, commentId = 'c1'): HTMLTextAreaElement {
  const field = card(studio, commentId)?.querySelector<HTMLTextAreaElement>('.ed-comment-reply-form textarea')
  if (!field) throw new Error(`no Reply field in ${studio.name}'s card`)
  return field
}

/** Types into a field as the writer does: the text, and the caret at its end. */
function typeInto(field: HTMLTextAreaElement, value: string) {
  act(() => {
    Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')!.set!.call(field, value)
    field.setSelectionRange(value.length, value.length)
    field.dispatchEvent(new InputEvent('input', { bubbles: true, data: value }))
  })
}

function press(field: HTMLTextAreaElement, key: string) {
  act(() => {
    field.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }))
  })
}

function submit(field: HTMLTextAreaElement) {
  act(() => {
    field.closest('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
  })
}

/** The "@" list's rows, as a screen reader hears each: its name, and why when greyed. */
function menuRows(): { label: string; disabled: boolean; why: string }[] {
  return [...document.querySelectorAll<HTMLElement>('#at-menu-listbox [role="option"]')].map((row) => ({
    label: row.querySelector('.at-menu__label')?.textContent ?? '',
    disabled: row.getAttribute('aria-disabled') === 'true',
    why: row.querySelector('.at-menu__why')?.textContent ?? '',
  }))
}

/** Ana's comment as the server holds it: its replies, one property each (S-9). */
function serverReplies(server: FakeProjectServer): Record<string, unknown>[] {
  const record = server.store.liveRecords().comments?.['d1:c1'] ?? {}
  return Object.entries(record)
    .filter(([key, value]) => key.startsWith('reply:') && value !== null)
    .map(([, value]) => value as Record<string, unknown>)
}

const hasSqlite = await import('node:sqlite').then(
  () => true,
  () => false,
)

describe.skipIf(!hasSqlite)('replies in a shared project (S-9)', () => {
  it('a commenter replies to the owner\'s comment; each sees the other\'s reply, and changes only their own', async () => {
    const server = await projectServer()
    const ana = await openOnComment(server, 'Ana', 'ana', 'owner')
    const cam = await openOnComment(server, 'Cam', 'cam', 'commenter')

    typeInto(replyField(cam), 'Yes, will do.')
    submit(replyField(cam))
    await until(() => serverReplies(server).length === 1, "Cam's reply on the server")
    expect(serverReplies(server)[0]).toMatchObject({ body: 'Yes, will do.', author: { id: 'cam', name: 'Cam' } })
    await until(() => ana.latest!.activeDocument?.comments?.[0]?.replies?.length === 1, "Cam's reply in Ana's studio")
    await until(() => card(ana, 'c1')!.querySelector('.ed-comment-reply')?.textContent?.includes('Cam') === true, "Cam's name on Ana's card")

    typeInto(replyField(ana), 'Thanks.')
    submit(replyField(ana))
    await until(() => cam.latest!.activeDocument?.comments?.[0]?.replies?.length === 2, "Ana's reply in Cam's studio")
    await until(() => card(cam, 'c1')!.querySelectorAll('.ed-comment-reply').length === 2, "both replies on Cam's card")
    const removeHers = card(cam, 'c1')!.querySelector<HTMLButtonElement>('[aria-label^="Remove reply 2"]')!
    const removeMine = card(cam, 'c1')!.querySelector<HTMLButtonElement>('[aria-label^="Remove reply 1"]')!
    expect(removeHers.getAttribute('aria-disabled')).toBe('true')
    expect(removeMine.getAttribute('aria-disabled')).toBeNull()
    // Her comment's own controls stay Ana's too (S-6b), while the Reply field is his.
    expect(card(cam, 'c1')!.querySelector('[aria-label^="Resolve comment"]')!.getAttribute('aria-disabled')).toBe('true')
    expect(() => replyField(cam)).not.toThrow()
  }, 60_000)
})

describe.skipIf(!hasSqlite)('"@" in a comment of a shared project (S-9)', () => {
  it('offers the project\'s members, never the person typing, and records the one chosen', async () => {
    const server = await projectServer()
    const ben = await openOnComment(server, 'Ben', 'ben', 'editor')
    const askedForPeople = () => sharing.calls.filter((call) => call.method === 'GET' && call.path === `/api/projects/${SHARED_ID}/people`).length
    const before = askedForPeople()

    typeInto(replyField(ben), '@')
    await until(() => menuRows().length > 0, 'the list of people')
    expect(menuRows().map((row) => row.label)).toEqual(['Ana', 'Cam'])
    expect(document.querySelector('#at-menu-listbox')!.getAttribute('aria-label')).toBe('People')
    expect(replyField(ben).getAttribute('aria-controls')).toBe('at-menu-listbox')

    typeInto(replyField(ben), '@Ca')
    await until(() => menuRows().length === 1, 'the list narrowed')
    expect(menuRows()[0]!.label).toBe('Cam')
    press(replyField(ben), 'Enter')
    await until(() => replyField(ben).value === '@Cam ', 'the name in the text')
    expect(menuRows()).toEqual([])

    typeInto(replyField(ben), '@Cam can you check this?')
    expect(menuRows()).toEqual([])
    submit(replyField(ben))
    await until(() => serverReplies(server).length === 1, "Ben's reply on the server")
    expect(serverReplies(server)[0]).toMatchObject({ body: '@Cam can you check this?', author: { id: 'ben', name: 'Ben' }, mentions: [{ id: 'cam', name: 'Cam' }] })
    // The people are asked for once, at the first "@", from the Share dialog's own route.
    expect(askedForPeople()).toBe(before + 1)
  }, 60_000)

  it('offers to share with an address that is nobody in the project, at Commenter, and mentions them', async () => {
    const server = await projectServer()
    const ana = await openOnComment(server, 'Ana', 'ana', 'owner')

    typeInto(replyField(ana), '@dana@example.com')
    await until(() => menuRows().length === 1, 'the offer to share')
    expect(menuRows()[0]).toEqual({ label: 'Share with dana@example.com', disabled: false, why: '' })
    // Once shared, Dana has an account and is in the project.
    sharing.people[SHARED_ID]!.people.push(person('dana', 'Dana', 'commenter'))
    press(replyField(ana), 'Enter')
    await until(() => replyField(ana).value === '@Dana ', "Dana's name in the text")
    const added = sharing.calls.find((call) => call.method === 'POST' && call.path === `/api/projects/${SHARED_ID}/people`)
    expect(added?.body).toEqual({ emails: ['dana@example.com'], role: 'commenter', notify: true, note: '', lang: 'en' })
    expect(ana.latest!.notice?.text).toBe('Shared with Dana. They can comment.')
    submit(replyField(ana))
    await until(() => serverReplies(server).length === 1, "Ana's reply on the server")
    expect(serverReplies(server)[0]).toMatchObject({ mentions: [{ id: 'dana', name: 'Dana' }] })
  }, 60_000)

  it('keeps the offer to share unavailable, with its reason, for a commenter', async () => {
    const server = await projectServer()
    sharing.person = { id: 'cam', name: 'Cam', email: 'cam@example.com' }
    const cam = await openOnComment(server, 'Cam', 'cam', 'commenter')
    typeInto(replyField(cam), '@dana@example.com')
    await until(() => menuRows().length === 1, 'the offer to share')
    expect(menuRows()[0]).toEqual({ label: 'Share with dana@example.com', disabled: true, why: 'Only an editor or the owner can share this project.' })
    press(replyField(cam), 'Enter')
    await flush()
    expect(sharing.calls.some((call) => call.method === 'POST' && call.path.endsWith('/people'))).toBe(false)
  }, 60_000)
})

describe.skipIf(!hasSqlite)('an address naming a comment (S-9)', () => {
  it('opens the project on that comment\'s document, its card lit and its Reply field ready', async () => {
    const server = await projectServer()
    sharing.linkStatus[SHARED_ID] = 200
    window.history.pushState({}, '', `/?preview=shared&project=${SHARED_ID}&comment=c2&reply=1`)
    const ana = mountStudio(server, 'Ana', 'ana', 'owner')
    await until(() => ana.latest?.activeDocument?.id === 'd2', 'the document holding the comment')
    await lazyViewReady(() => ana.host)
    await until(() => card(ana, 'c2') !== null, 'the comment\'s card')
    await until(() => document.activeElement === replyField(ana, 'c2'), 'the caret in its Reply field')
    expect(ana.latest!.pendingComment).toBeNull()
  }, 60_000)
})
