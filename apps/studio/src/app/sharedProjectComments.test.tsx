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
 *  - An address that is nobody in the project is offered nothing and stays in the text as typed
 *    (`mentioning-someone-without-access.md`, Steps 3: the ask would come when the comment is
 *    posted, and no source gives its words).
 *  - An address naming a comment (a comment email's Reply) opens the project on that comment's
 *    document, its card lit and its Reply field ready.
 *  - Roles on the card (`comments-in-a-document.md`, Differences row 2; ADR 0236 §2a): a viewer
 *    sees Resolve, Edit, Delete and Reply greyed, each with its reason; a commenter changes only
 *    their own and replies to any; an editor changes any.
 *  - Who wrote it (the owner, 2026-09-25): a card and a reply each show the face, the name,
 *    then the time, as Google Docs shows them.
 *
 * Skips itself where this Node has no `node:sqlite`.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { WAIT_MS } from '@/testWaits'
import { duplicateDocument, type Project, type RangeComment, type StudioDocument } from '@katib/core'
import { withAnswer } from '@katib/core/answers'
import { buildProjectSeed } from '@katib/core/sharedProject'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { withSharedProjects } from '@/features/sharing/sharedProjectsDoor'
import type { ProjectPerson } from '@/features/sharing/sharingClient'
import { FakeProjectServer } from '@/features/sharing/testing/fakeProjectServer'
import { fakeSharingFetch, sharingServer, type FakeSharingServer } from '@/features/sharing/testing/fakeSharingServer'
import { createMemoryStorage, type StudioStorage } from '@/shared/persistence/studioStorage'
import { createDoor, manuscriptCodec } from '@/pages/share/sharedManuscript'
import { commentTime } from '@/pages/editor/comments/CommentCard'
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
  const deadline = Date.now() + WAIT_MS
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

/** The comment's card in the margin beside its words (ADR 0237 C-4). */
function card(studio: Studio, commentId: string): HTMLElement | null {
  return studio.host.querySelector<HTMLElement>(`.ed-comment-margin [data-comment-id="${commentId}"]`)
}

/** The card's Reply field, which opens once the card is picked (the record's row 20). */
function replyField(studio: Studio, commentId = 'c1'): HTMLTextAreaElement {
  const own = card(studio, commentId)
  let field = own?.querySelector<HTMLTextAreaElement>('.ed-comment-reply-form textarea') ?? null
  if (!field && own) {
    act(() => own.focus())
    field = own.querySelector<HTMLTextAreaElement>('.ed-comment-reply-form textarea')
  }
  if (!field) throw new Error(`no Reply field in ${studio.name}'s card`)
  return field
}

/** Opens a card's or a reply's More and reads its rows as a screen reader hears each. */
function moreRows(owner: HTMLElement): { label: string; disabled: boolean }[] {
  const more = owner.querySelector<HTMLButtonElement>(':scope > .ed-comment-head button[aria-label="More"]')
  if (!more) throw new Error('no More on this card')
  act(() => {
    more.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }))
    more.click()
  })
  const rows = [...document.querySelectorAll<HTMLElement>('[role="menu"] [role="menuitem"]')].map((row) => ({
    label: row.textContent?.trim() ?? '',
    disabled: row.getAttribute('aria-disabled') === 'true',
  }))
  act(() => {
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
  })
  return rows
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
    const [mine, hers] = [...card(cam, 'c1')!.querySelectorAll<HTMLElement>('.ed-comment-reply')]
    expect(moreRows(hers!)).toEqual([
      { label: 'Edit', disabled: true },
      { label: 'Delete', disabled: true },
    ])
    expect(moreRows(mine!)).toEqual([
      { label: 'Edit', disabled: false },
      { label: 'Delete', disabled: false },
    ])
    // Her comment's own controls stay Ana's too (S-6b), while the Reply field is his.
    const resolve = [...card(cam, 'c1')!.querySelectorAll<HTMLButtonElement>('button')].find((button) => button.textContent === 'Resolve')
    expect(resolve?.getAttribute('aria-disabled')).toBe('true')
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

  it('offers an address that is not in the project as itself, and shares nothing from the field', async () => {
    // `mentioning-someone-without-access.md`, row 2 and Steps 3 (S-15): the address is offered as
    // itself and goes in the text; the ask to share comes once the reply is posted, in Share
    // (`features/sharing/askToShare.ts`), so nothing is shared from the field.
    const server = await projectServer()
    const ana = await openOnComment(server, 'Ana', 'ana', 'owner')
    typeInto(replyField(ana), '@dana@example.com')
    await until(() => menuRows().length === 1, 'the address offered')
    expect(menuRows().map((row) => row.label)).toEqual(['dana@example.com'])
    press(replyField(ana), 'Enter')
    await until(() => replyField(ana).value === '@dana@example.com ', 'the address in the text')
    submit(replyField(ana))
    await until(() => serverReplies(server).length === 1, "Ana's reply on the server")
    expect(serverReplies(server)[0]).toMatchObject({ body: '@dana@example.com' })
    expect(serverReplies(server)[0]?.mentions ?? []).toEqual([])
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

/** One of the card's own buttons, by its words; null until the card shows it. */
function cardButton(own: HTMLElement, label: string): HTMLButtonElement | null {
  return [...own.querySelectorAll<HTMLButtonElement>('button')].find((button) => button.textContent === label) ?? null
}

/** The reason a greyed control gives when the keyboard lands on it, as its tooltip reads (ADR 0236 §2a). */
async function reasonOf(control: HTMLElement): Promise<string> {
  const bubble = () =>
    (control.getAttribute('aria-describedby') ?? '')
      .split(' ')
      .map((id) => document.getElementById(id))
      .find((el) => el?.getAttribute('role') === 'tooltip') ?? null
  act(() => control.focus())
  await until(() => bubble() !== null, 'the reason on focus')
  return bubble()?.textContent ?? ''
}

/** Opens a card's More, reads the reason one greyed row gives, and closes the menu. */
async function moreRowReason(owner: HTMLElement, label: string): Promise<string> {
  const more = owner.querySelector<HTMLButtonElement>(':scope > .ed-comment-head button[aria-label="More"]')
  if (!more) throw new Error('no More on this card')
  act(() => {
    more.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }))
    more.click()
  })
  const row = [...document.querySelectorAll<HTMLElement>('[role="menu"] [role="menuitem"]')].find((item) => item.textContent?.trim() === label)
  if (!row) throw new Error(`no ${label} row`)
  const why = await reasonOf(row)
  act(() => {
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
  })
  return why
}

describe.skipIf(!hasSqlite)('the card for each role (the record’s Differences row 2; ADR 0236 §2a)', () => {
  it('a viewer reads: Resolve, Edit, Delete and Reply stay, greyed, each with its reason; Link to comment is theirs', async () => {
    const server = await projectServer()
    const dee = await openOnComment(server, 'Dee', 'dee', 'viewer')
    const own = card(dee, 'c1')!
    const why = 'You can view this project but not comment on it.'
    const resolve = cardButton(own, 'Resolve')
    expect(resolve?.getAttribute('aria-disabled')).toBe('true')
    expect(await reasonOf(resolve!)).toBe(why)
    await until(() => cardButton(own, 'Reply') !== null, "the viewer's Reply, greyed")
    expect(own.querySelector('.ed-comment-reply-form')).toBeNull()
    const reply = cardButton(own, 'Reply')
    expect(reply?.getAttribute('aria-disabled')).toBe('true')
    expect(await reasonOf(reply!)).toBe(why)
    expect(moreRows(own)).toEqual([
      { label: 'Edit', disabled: true },
      { label: 'Ask somebody', disabled: true },
      { label: 'Delete', disabled: true },
      { label: 'Link to comment', disabled: false },
    ])
    expect(await moreRowReason(own, 'Edit')).toBe(why)
  }, 60_000)

  it("a commenter changes only their own: on the owner's comment Resolve, Edit and Delete say so, and Reply is theirs", async () => {
    const server = await projectServer()
    const cam = await openOnComment(server, 'Cam', 'cam', 'commenter')
    const own = card(cam, 'c1')!
    const why = 'You can change only your own comments.'
    const resolve = cardButton(own, 'Resolve')
    expect(resolve?.getAttribute('aria-disabled')).toBe('true')
    expect(await reasonOf(resolve!)).toBe(why)
    expect(moreRows(own)).toEqual([
      { label: 'Edit', disabled: true },
      { label: 'Ask somebody', disabled: true },
      { label: 'Delete', disabled: true },
      { label: 'Link to comment', disabled: false },
    ])
    expect(await moreRowReason(own, 'Delete')).toBe(why)
    expect(() => replyField(cam)).not.toThrow()
  }, 60_000)

  it("an editor changes any comment: Resolve, Edit and Delete live on the owner's, and Reply is theirs", async () => {
    const server = await projectServer()
    const ben = await openOnComment(server, 'Ben', 'ben', 'editor')
    const own = card(ben, 'c1')!
    expect(cardButton(own, 'Resolve')?.hasAttribute('aria-disabled')).toBe(false)
    expect(moreRows(own)).toEqual([
      { label: 'Edit', disabled: false },
      { label: 'Ask somebody', disabled: false },
      { label: 'Delete', disabled: false },
      { label: 'Link to comment', disabled: false },
    ])
    expect(() => replyField(ben)).not.toThrow()
  }, 60_000)
})

/** A head's parts as the eye meets them: the face, the name, the time. */
function headParts(head: Element | null): string[] {
  return [...(head?.querySelectorAll('.ed-comment-face, .ed-comment-name, .ed-comment-time') ?? [])].map(
    (part) => `${part.classList.contains('ed-comment-face') ? 'face' : part.classList.contains('ed-comment-name') ? 'name' : 'time'} ${part.textContent}`,
  )
}

describe.skipIf(!hasSqlite)('who wrote it (the owner, 2026-09-25: as Google Docs shows it)', () => {
  it("a card and a reply each show the face, the name, then the time, on the other person's screen", async () => {
    const server = await projectServer()
    const cam = await openOnComment(server, 'Cam', 'cam', 'commenter')
    typeInto(replyField(cam), 'Yes, will do.')
    submit(replyField(cam))
    await until(() => card(cam, 'c1')?.querySelector('.ed-comment-reply') !== null, "Cam's reply on his card")
    const own = card(cam, 'c1')!
    expect(headParts(own.querySelector(':scope > .ed-comment-head'))).toEqual(['face A', 'name Ana', `time ${commentTime(AT)}`])
    expect(headParts(own.querySelector('.ed-comment-reply .ed-comment-head'))).toEqual(['face C', 'name Cam', expect.stringMatching(/^time \S/)])

    const ana = await openOnComment(server, 'Ana', 'ana', 'owner')
    await until(() => card(ana, 'c1')?.querySelector('.ed-comment-reply') !== null, "Cam's reply on Ana's card")
    const hers = card(ana, 'c1')!
    expect(headParts(hers.querySelector(':scope > .ed-comment-head'))).toEqual(['face A', 'name Ana', `time ${commentTime(AT)}`])
    expect(headParts(hers.querySelector('.ed-comment-reply .ed-comment-head'))).toEqual(['face C', 'name Cam', expect.stringMatching(/^time \S/)])
  }, 60_000)
})

describe.skipIf(!hasSqlite)('a yes and whose it is (ADR 0259 point 3)', () => {
  const now = (studio: Studio) => studio.latest!.activeDocument!.comments ?? []
  const yeses = (studio: Studio) => now(studio).filter(({ verdict }) => verdict)
  const stored = (server: FakeProjectServer) => Object.values(server.store.liveRecords().comments ?? {}).filter(({ verdict }) => verdict)
  const approveAs = (studio: Studio, author: { id: string; name: string }) =>
    act(() => studio.latest!.applyDocumentOperation((doc) => withAnswer(doc, { said: 'approved', on: { page: true } }, { commentId: crypto.randomUUID(), anchorId: crypto.randomUUID(), now: AT, author })))

  it("a yes an editor writes in the client's name is refused, and does not stay on the editor's own screen", async () => {
    const server = await projectServer()
    const ben = await openOnComment(server, 'Ben', 'ben', 'editor')
    approveAs(ben, { id: 'cam', name: 'Cam' })
    await until(() => yeses(ben).length === 0, 'the yes gone again')
    expect(stored(server)).toEqual([])
    expect(now(ben).map(({ id }) => id)).toEqual(['c1'])

    approveAs(ben, { id: 'ben', name: 'Ben' })
    await until(() => stored(server).length === 1, 'his own kept')
    expect(yeses(ben)).toHaveLength(1)
  })

  it("the client's own yes, deleted by an editor, comes back by Undo; and stays on a copy of its page", async () => {
    const server = await projectServer()
    const ben = await openOnComment(server, 'Ben', 'ben', 'editor')
    const cam = await openOnComment(server, 'Cam', 'cam', 'commenter')
    approveAs(cam, { id: 'cam', name: 'Cam' })
    await until(() => yeses(ben).length === 1, "Cam's yes at Ben's")
    act(() => ben.latest!.removeRangeComment(yeses(ben)[0]!.id))
    await until(() => stored(server).length === 0, 'taken out')
    act(() => ben.latest!.undo())
    await until(() => stored(server).length === 1 && yeses(cam).length === 1, 'back again')
    expect(yeses(cam)[0]!.author).toEqual({ id: 'cam', name: 'Cam' })

    const copy = duplicateDocument(ben.latest!.activeDocument!, { id: 'd1-copy', now: AT, sectionId: () => crypto.randomUUID() })
    await act(async () => {
      await ben.door.documents.save(copy)
    })
    await until(() => stored(server).length === 2, "the copy's yes")
    expect((await ben.door.documents.get('d1-copy'))!.comments!.filter(({ verdict }) => verdict)).toHaveLength(1)
  })

  it("a page from another project comes without the yeses others gave there; what they asked for is a comment, and the answers by link are whole", async () => {
    const server = await projectServer()
    const ben = await openOnComment(server, 'Ben', 'ben', 'editor')
    const stamp = (id: string) => ({ commentId: id, anchorId: `${id}-a`, now: AT })
    const plain = { ...document_('d9', []), comments: [{ ...comment('c9', 'd9') }] }
    const others = withAnswer(plain, { said: 'approved', on: { page: true } }, { ...stamp('hers'), author: { id: 'lina', name: 'Lina' } })
    const asked = withAnswer(others, { said: 'change', on: { page: true }, note: 'Say Thursday' }, { ...stamp('asked'), author: { id: 'lina', name: 'Lina' } })
    const page = withAnswer(asked, { said: 'approved', on: { page: true } }, { ...stamp('linked'), author: { id: 'page-p1-reader-Tareq', name: 'Tareq' }, fromSentPage: { id: 'p1', forWhom: '' } })
    await act(async () => {
      await ben.door.documents.save(page)
    })
    const arrived = () => Object.values(server.store.liveRecords().comments ?? {}).filter(({ documentId }) => documentId === 'd9')
    await until(() => arrived().length > 0, 'the page')
    const read = (all: readonly Partial<RangeComment>[]) => all.map(({ id, body, verdict }) => `${id} ${body} ${verdict?.said}`).sort()
    const wanted = ['asked Say Thursday undefined', 'c9 Check this undefined', 'linked Approved approved']
    expect(read(arrived())).toEqual(wanted)
    expect(read((await ben.door.documents.get('d9'))!.comments!)).toEqual(wanted)
  })
})
