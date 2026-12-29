/**
 * Sharing in the studio (S-5 brief's proof list): the Share button only when accounts are shown;
 * the Share dialog's four parts, and what a viewer sees of them; the first share, which builds
 * the project from a real project on this machine with several documents and records and sends
 * it through the one mover (ACCT-2), and the project becomes the shared one, saying nothing
 * about where it goes (S-12); Leave from the person's own row, confirmed by "Remove my access" (S-12);
 * "You need access" and its request with a note (S-12, `access-ended.md`), and the sign-in a
 * signed-out person is asked for when the address holds a link.
 *
 * A real `StudioProvider` over the memory door (`createMemoryStorage`) and a real
 * `AccountProvider`, with the one mover the app's shell mounts; only `fetch` is faked
 * (`features/sharing/testing/fakeSharingServer.ts`), S-4's own way
 * (`pages/account/AccountFlow.test.tsx`). The first share goes through the shared projects'
 * door to the real project server behind a fake socket (`fakeProjectServer.ts`).
 */
import { act, useRef } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { WAIT_MS } from '@/testWaits'
import type { Project, StudioDocument } from '@katib/core'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { createMemoryStorage, type StudioStorage } from '@/shared/persistence/studioStorage'
import { AccountProvider, useAccountContext } from '@/features/account/react/AccountContext'
import { ShareButton } from '@/features/sharing/react/ShareButton'
import { useProjectLink } from '@/features/sharing/react/useProjectLink'
import { useAccountMover } from '@/features/sharing/react/useAccountMover'
import { withSharedProjects } from '@/features/sharing/sharedProjectsDoor'
import { FakeProjectServer } from '@/features/sharing/testing/fakeProjectServer'
import { fakeSharingFetch, sharingServer, type FakeSharingServer } from '@/features/sharing/testing/fakeSharingServer'
import { createDoor } from './sharedManuscript'
import type { ProjectPerson } from '@/features/sharing/sharingClient'
import { ShareWindow } from './ShareWindow'
import { NoAccessWindow } from './NoAccessWindow'
import { COMPACT_QUERY } from '@/shared/useCompactShell'

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

const AT = '2026-09-23T10:00:00.000Z'
const ME = { id: 'me', name: 'Mona', email: 'mona@example.com' }

let container: HTMLDivElement
let root: Root | null = null
let latest: StudioValue | null = null
let latestAccount: ReturnType<typeof useAccountContext> | null = null

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  container = document.createElement('div')
  document.body.append(container)
})

afterEach(() => {
  act(() => root?.unmount())
  root = null
  latest = null
  latestAccount = null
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

function document_(id: string, extra: Partial<StudioDocument> = {}): StudioDocument {
  return {
    id,
    title: `Document ${id}`,
    formatId: 'format.long-video',
    status: 'draft',
    sections: [
      { id: 's1', title: 'Hook', body: 'The opening line.', reel: true },
      { id: 's2', title: 'Body', body: 'The rest of it.' },
    ],
    projectId: 'p1',
    createdAt: AT,
    updatedAt: AT,
    ...extra,
  }
}

async function storageWith(sharedId?: string): Promise<StudioStorage> {
  const storage = createMemoryStorage()
  const project: Project = {
    id: 'p1',
    title: 'Episode 12',
    createdAt: AT,
    updatedAt: AT,
    documentIds: ['d1', 'd2'],
    sharedMaterials: [],
    ...(sharedId ? { sharedId } : {}),
  }
  await storage.projects.save(project)
  await storage.documents.save(
    document_('d1', {
      comments: [{ id: 'c1', anchor: { sectionId: 's2' } as never, body: 'Check this', state: 'open', createdAt: AT, updatedAt: AT }],
    }),
  )
  await storage.documents.save(document_('d2'))
  storage.takes.writeTakes('d1', {
    anchors: [{ id: 'a1', sectionId: 's1', text: 'The opening line.', currentId: 't1' }],
    takes: [{ id: 't1', anchorId: 'a1', text: 'Another opening.', preview: 'Another opening.', name: '', note: '', createdAt: AT, state: 'kept' }],
  })
  storage.cuts.appendCut({ id: 'cut1', docId: 'd2', section: { id: 's9', title: 'Gone', body: 'Cut text' }, title: 'Gone', preview: 'Cut text', cutAt: AT })
  storage.savedLines.writeSavedLines([
    { id: 'l1', text: 'A line', docId: 'd1', docTitle: 'Document d1', sectionId: 's1', sectionTitle: 'Hook', savedAt: AT },
    { id: 'l2', text: 'Not this one', docId: 'elsewhere', docTitle: 'Elsewhere', sectionId: null, sectionTitle: '', savedAt: AT },
  ])
  return storage
}

/** The project the window was opened for, once the library has been read. */
let sharing: Project | null = null

function ShareHarness({ onClose }: { onClose: () => void }) {
  latest = useStudio()
  // The one mover, as the app's shell mounts it (ACCT-2).
  useAccountMover(useAccountContext())
  // The project as the library's Share hands it over: as it was when Share was chosen, while the
  // move at sign-in (ACCT-3) may take it to the account under the window.
  const chosen = useRef<Project | null>(null)
  chosen.current ??= latest.projects.find((candidate) => candidate.id === 'p1') ?? null
  sharing = chosen.current
  return <ShareWindow open onClose={onClose} project={chosen.current} />
}

async function mountShare(server: FakeSharingServer, storage: StudioStorage, onClose: () => void = () => {}, fetch: typeof globalThis.fetch | ReturnType<typeof fakeSharingFetch> = fakeSharingFetch(server)) {
  vi.stubGlobal('fetch', fetch)
  sharing = null
  root = createRoot(container)
  act(() => {
    root!.render(
      <StudioProvider storage={storage}>
        <AccountProvider search="?preview=shared">
          <ShareHarness onClose={onClose} />
        </AccountProvider>
      </StudioProvider>,
    )
  })
  // Not `latest.projects`: under load the move to the account (ACCT-3) can take the project out of
  // that list before the first look at it.
  await until(() => document.querySelector('[role="dialog"]') !== null && sharing !== null, 'the Share dialog')
  await flush()
  await flush()
}

function button(text: string): HTMLButtonElement {
  const found = findButton(text)
  if (!found) throw new Error(`no button "${text}"`)
  return found
}

function findButton(text: string): HTMLButtonElement | undefined {
  return [...document.querySelectorAll('button')].find((candidate) => candidate.textContent?.trim() === text)
}

function labelled<T extends HTMLElement>(text: string): T {
  const label = [...document.querySelectorAll('label')].find((candidate) => candidate.textContent?.trim() === text)
  const control = label?.htmlFor ? document.getElementById(label.htmlFor) : null
  if (!control) throw new Error(`no control labelled "${text}"`)
  return control as T
}

function select(name: string): HTMLSelectElement {
  const found = document.querySelector<HTMLSelectElement>(`select[aria-label="${name}"]`)
  if (!found) throw new Error(`no menu "${name}"`)
  return found
}

/** S-4's own way (`AccountFlow.test.tsx`): the value set on the element, then the event. */
function typeInto(input: HTMLInputElement | HTMLTextAreaElement, value: string) {
  Object.defineProperty(input, 'value', { value, configurable: true, writable: true })
  act(() => {
    input.dispatchEvent(new Event('input', { bubbles: true }))
  })
}

async function choose(menu: HTMLSelectElement, value: string) {
  act(() => {
    menu.value = value
    menu.dispatchEvent(new Event('change', { bubbles: true }))
  })
  await flush()
  await flush()
}

async function click(element: HTMLElement) {
  act(() => {
    element.dispatchEvent(new MouseEvent('click', { bubbles: true }))
  })
  await flush()
  await flush()
}

describe('the Share button', () => {
  function Corner({ onShare }: { onShare: () => void }) {
    return <ShareButton onShare={onShare} />
  }

  async function mountButton(server: FakeSharingServer, onShare = () => {}) {
    vi.stubGlobal('fetch', fakeSharingFetch(server))
    root = createRoot(container)
    act(() => {
      root!.render(
        <AccountProvider>
          <Corner onShare={onShare} />
        </AccountProvider>,
      )
    })
    await flush()
    await flush()
  }

  it('is not there while accounts are not shown', async () => {
    const server = sharingServer({ signIn: 'allow-list' })
    await mountButton(server)
    await until(() => server.calls.some((call) => call.path === '/api/switch'), 'the switch asked')
    await flush()
    expect(container.textContent).toBe('')
  })

  it('reads "Share" signed in, and runs Share', async () => {
    const onShare = vi.fn()
    await mountButton(sharingServer({ signIn: 'open', person: ME }), onShare)
    await until(() => container.textContent === 'Share', 'the Share button')
    await click(button('Share'))
    expect(onShare).toHaveBeenCalledTimes(1)
  })

  it('reads "Sign in to share" signed out, where Share would be, and runs the same act (ADR 0237 C-2)', async () => {
    const onShare = vi.fn()
    await mountButton(sharingServer({ signIn: 'open', person: null }), onShare)
    await until(() => container.textContent === 'Sign in to share', 'the Sign in to share button')
    await click(button('Sign in to share'))
    expect(onShare).toHaveBeenCalledTimes(1)
  })
})

const hasSqlite = await import('node:sqlite').then(
  () => true,
  () => false,
)

describe.skipIf(!hasSqlite)('the first share', () => {
  it('builds the project from this machine, sends it through the one mover, and it becomes the shared project, saying nothing about where it goes', async () => {
    const server = sharingServer({ person: ME, people: {} })
    const own = await storageWith()
    // The server the project lands on is made from what the studio sends, as the Worker makes it.
    let projects: FakeProjectServer | null = null
    const answer = fakeSharingFetch(server)
    const withProjects = vi.fn(async (input: string, init: RequestInit = {}) => {
      const response = await answer(input, init)
      if (new URL(input).pathname === '/api/projects' && init.method === 'POST') {
        projects = await FakeProjectServer.create(server.createdId, ME.id, JSON.parse(init.body as string))
      }
      return response
    })
    class Sockets {
      static readonly CONNECTING = 0
      static readonly OPEN = 1
      static readonly CLOSING = 2
      static readonly CLOSED = 3
      constructor(url: string) {
        if (!projects) throw new Error('no project on the server yet')
        return new (projects.socketsFor({ userId: ME.id, name: ME.name, role: 'owner' }))(url)
      }
    }
    const door = withSharedProjects(own, (writer, emit) =>
      Promise.resolve(createDoor(writer, emit, { serverUrl: 'https://share.test', WebSocketImpl: Sockets as unknown as typeof WebSocket, backoffMs: () => 10 })),
    )
    await mountShare(server, door, () => {}, withProjects)
    await until(() => document.body.textContent?.includes('Mona (you)') === true, 'the people')
    // The project simply becomes shared (S-12): no note about a server or a copy.
    expect(document.body.textContent).not.toContain('Katib server')
    expect(document.body.textContent).not.toContain('keeps a copy')
    expect(document.body.textContent).toContain('Mona (you)')
    expect(document.body.textContent).toContain('Owner')
    expect(labelled<HTMLSelectElement>('General access').value).toBe('off')

    typeInto(labelled<HTMLInputElement>('Add people by email'), 'sam@example.com, rana@example.com')
    typeInto(labelled<HTMLTextAreaElement>('Add a note'), 'Have a look.')
    server.people['srv-1'] = {
      name: 'Episode 12',
      role: 'owner',
      generalAccess: 'off',
      people: [{ userId: 'me', name: 'Mona', email: ME.email, role: 'owner' }],
      pending: [],
    }
    await click(button('Send'))
    await until(() => server.calls.some((call) => call.path === '/api/projects/srv-1/people' && call.method === 'POST'), 'the people sent')

    const created = server.calls.find((call) => call.path === '/api/projects' && call.method === 'POST')!.body as {
      name: string
      documents: { documentId: string; doc: { type: string } }[]
      collections: Record<string, Record<string, Record<string, unknown>>>
    }
    expect(created.name).toBe('Episode 12')
    expect(created.documents.map((document) => document.documentId)).toEqual(['d1', 'd2'])
    expect(created.documents.every((document) => document.doc.type === 'doc')).toBe(true)
    expect(Object.keys(created.collections.comments!)).toEqual(['d1:c1'])
    expect(Object.keys(created.collections.takes!).sort()).toEqual(['d1:a1', 'd1:t1'])
    expect(Object.keys(created.collections.cuts!)).toEqual(['d2:cut1'])
    expect(Object.keys(created.collections.savedLines!)).toEqual(['d1:l1'])
    expect(created.collections.sections!['d1:s1']).toMatchObject({ reel: true, documentId: 'd1' })
    expect(created.collections.project!.p1).not.toHaveProperty('sharedId')

    const sent = server.calls.find((call) => call.path === '/api/projects/srv-1/people' && call.method === 'POST')!.body
    expect(sent).toEqual({ emails: ['sam@example.com', 'rana@example.com'], role: 'editor', notify: true, note: 'Have a look.', lang: 'en' })

    // One project, the account's: this browser's own copy is gone (the library lists the
    // account's projects from the server), and nothing was said.
    for (const deadline = Date.now() + WAIT_MS; Date.now() < deadline && (await own.projects.list()).length > 0; ) await flush()
    expect(await own.projects.list()).toEqual([])
    expect(await own.documents.list()).toEqual([])
    expect(latest!.notice?.text ?? '').toBe('')
    await flush()
    expect(document.body.textContent).not.toContain('Katib server')
    door.live.keepOnly(null)
  }, 30_000)
})

describe('the Share dialog of a shared project', () => {
  function sharedPeople(role: 'owner' | 'viewer') {
    return {
      name: 'Episode 12',
      role,
      generalAccess: 'commenter' as const,
      people: [
        { userId: 'owner-id', name: 'Owner Person', email: 'owner@example.com', role: 'owner' as const },
        { userId: 'ed-id', name: 'Ed', email: 'ed@example.com', role: 'editor' as const },
      ],
      pending: [{ id: 'w1', email: 'new@example.com', role: 'viewer' as const }],
    }
  }

  it('has its four parts: add people, the people with access, general access, and the link', async () => {
    const server = sharingServer({
      person: ME,
      people: { 'srv-1': sharedPeople('owner') },
      requests: { 'srv-1': [{ userId: 'u9', name: 'Rana', email: 'rana@example.com', note: 'I edit the next episode.' }] },
    })
    const writeText = vi.fn(() => Promise.resolve())
    vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } })
    await mountShare(server, await storageWith('srv-1'))
    await until(() => document.body.textContent?.includes('Ed') === true, 'the people')

    expect(document.querySelector('[role="dialog"]')!.getAttribute('aria-label')).toBe('Share “Episode 12”')
    expect(document.body.textContent).not.toContain('Sharing moves this project')

    // 1. Add people by email: the field, alone until someone is typed (the invite view is
    //    its own test, below).
    expect(labelled<HTMLInputElement>('Add people by email').value).toBe('')
    expect(findButton('Send')).toBeUndefined()

    // 2. People with access: the owner marked Owner; another person's role menu, with
    //    Transfer ownership for the owner (S-8) and Remove access; an address still waiting
    //    marked Invited.
    expect(document.querySelector('select[aria-label="Role for Owner Person"]')).toBeNull()
    const ed = select('Role for Ed')
    expect(ed.value).toBe('editor')
    expect([...ed.options].map((option) => option.textContent)).toEqual(['Editor', 'Commenter', 'Viewer', 'Some pages…', 'Until…', 'Transfer ownership', 'Remove access'])
    expect(document.body.textContent).toContain('new@example.com')
    expect(document.body.textContent).toContain('Invited')
    await choose(ed, 'viewer')
    expect(server.calls).toContainEqual({ method: 'PUT', path: '/api/projects/srv-1/people/ed-id', body: { role: 'viewer' } })
    await choose(select('Role for Ed'), 'remove')
    expect(server.calls).toContainEqual({ method: 'DELETE', path: '/api/projects/srv-1/people/ed-id', body: undefined })
    await choose(select('Role for new@example.com'), 'remove')
    expect(server.calls).toContainEqual({ method: 'DELETE', path: '/api/projects/srv-1/pending/w1', body: undefined })

    // Requests (S-16): a banner with Review, then each with its note, a role, Notify, Approve
    // and Deny; Notify unticked approves with no email.
    expect(document.body.textContent).toContain('Pending access requests')
    expect(document.body.textContent).not.toContain('Rana')
    await click(button('Review'))
    expect(document.body.textContent).toContain('Rana')
    expect(document.body.textContent).toContain('I edit the next episode.')
    expect(findButton('Deny')).toBeDefined()
    await choose(select('Role for Rana'), 'commenter')
    await click([...document.querySelectorAll('label')].find((label) => label.textContent?.trim() === 'Notify')!.querySelector('input')!)
    await click(button('Approve'))
    expect(server.calls).toContainEqual({ method: 'POST', path: '/api/projects/srv-1/requests/u9/approve', body: { role: 'commenter', notify: false, lang: 'en' } })

    // 3. General access: anyone with the link, at a role; and back to Restricted.
    expect(labelled<HTMLSelectElement>('General access').value).toBe('link')
    expect(select('Role for anyone with the link').value).toBe('commenter')
    await choose(labelled<HTMLSelectElement>('General access'), 'off')
    expect(server.calls).toContainEqual({ method: 'PUT', path: '/api/projects/srv-1/general-access', body: { access: 'off' } })

    // 4. Copy link.
    await click(button('Copy link'))
    expect(writeText).toHaveBeenCalledWith(`${window.location.origin}/?project=srv-1`)
  })

  it('shows a viewer the people and the link\'s access, and lets them change neither', async () => {
    const server = sharingServer({ person: ME, people: { 'srv-1': sharedPeople('viewer') } })
    await mountShare(server, await storageWith('srv-1'))
    await until(() => document.body.textContent?.includes('Ed') === true, 'the people')
    expect(document.body.textContent).not.toContain('Add people by email')
    expect(document.querySelectorAll('select[aria-label^="Role for "]:not([aria-label="Role for anyone with the link"])')).toHaveLength(0)
    expect(document.body.textContent).toContain('Editor')
    expect(labelled<HTMLSelectElement>('General access').disabled).toBe(true)
    expect(server.calls.some((call) => call.path.endsWith('/requests'))).toBe(false)
    // The first view's footer, as the owner's: Copy link, then Done.
    const footer = [...document.querySelectorAll('.share-footer button')].map((candidate) => candidate.textContent?.trim())
    expect(footer).toEqual(['Copy link', 'Done'])
  })
})

describe("the Share dialog's two views, Google Docs' own (ADR 0236, row T1)", () => {
  const people = {
    name: 'Episode 12',
    role: 'owner' as const,
    generalAccess: 'off' as const,
    people: [
      { userId: 'me', name: 'Mona', email: ME.email, role: 'owner' as const },
      { userId: 'ed-id', name: 'Ed', email: 'ed@example.com', role: 'editor' as const },
    ],
    pending: [],
  }
  const field = () => labelled<HTMLInputElement>('Add people by email')
  const footer = () => [...document.querySelectorAll('.share-footer button')].map((candidate) => candidate.textContent?.trim())

  async function mountOwner(onClose: () => void = () => {}) {
    const server = sharingServer({ person: ME, people: { 'srv-1': people } })
    await mountShare(server, await storageWith('srv-1'), onClose)
    await until(() => document.body.textContent?.includes('Ed') === true, 'the people')
    return server
  }

  /** The writer's own way in: the caret in the field, then the typing. */
  function typeAddress(value: string) {
    act(() => field().focus())
    typeInto(field(), value)
  }

  it('opens on the first view: the field alone, the people and access, and a footer of Copy link and Done, with no Send', async () => {
    await mountOwner()
    expect(field().value).toBe('')
    expect([...document.querySelectorAll('label')].some((label) => label.textContent?.trim() === 'Role')).toBe(false)
    expect(document.querySelector('input[type="checkbox"]')).toBeNull()
    expect(findButton('Send')).toBeUndefined()
    expect(document.body.textContent).toContain('People with access')
    expect(document.body.textContent).toContain('General access')
    expect(footer()).toEqual(['Copy link', 'Done'])
    expect(button('Done').classList.contains('ed-control--primary')).toBe(true)
    expect(button('Copy link').classList.contains('ed-control--primary')).toBe(false)
  })

  it('opens the invite view on the first character typed, the caret staying in the field, and hides the rest', async () => {
    await mountOwner()
    const before = field()
    // Spaces alone are no one: still the first view.
    typeAddress('   ')
    expect(findButton('Send')).toBeUndefined()

    typeAddress('sam@example.com')
    expect(field()).toBe(before)
    expect(document.activeElement).toBe(before)
    const role = labelled<HTMLSelectElement>('Role')
    expect([...role.options].map((option) => option.textContent)).toEqual(['Editor', 'Commenter', 'Viewer'])
    const notify = document.querySelector<HTMLInputElement>('input[type="checkbox"]')!
    expect(notify.checked).toBe(true)
    expect(notify.closest('label')!.textContent).toContain('Notify people')
    expect(labelled('Add a note').tagName).toBe('TEXTAREA')
    expect(footer()).toEqual(['Cancel', 'Send'])
    expect(button('Send').classList.contains('ed-control--primary')).toBe(true)
    expect(button('Send').disabled).toBe(false)
    expect(button('Cancel').classList.contains('ed-control--primary')).toBe(false)
    // The requests, the people and general access wait, and so do Copy link and Done.
    expect(document.body.textContent).not.toContain('People with access')
    expect(document.body.textContent).not.toContain('General access')
    expect(findButton('Done')).toBeUndefined()
    expect(findButton('Copy link')).toBeUndefined()

    // Emptied again by hand: the first view.
    typeAddress('')
    expect(findButton('Send')).toBeUndefined()
    expect(footer()).toEqual(['Copy link', 'Done'])
  })

  it('hides the note while Notify people is unticked', async () => {
    await mountOwner()
    typeAddress('sam@example.com')
    const notify = document.querySelector<HTMLInputElement>('input[type="checkbox"]')!
    await click(notify)
    expect(notify.checked).toBe(false)
    expect([...document.querySelectorAll('label')].some((label) => label.textContent?.trim() === 'Add a note')).toBe(false)
    expect(document.querySelector('textarea')).toBeNull()
    await click(notify)
    expect(labelled('Add a note').tagName).toBe('TEXTAREA')
  })

  it('goes back to the first view on Cancel, the field empty and keeping the caret, having sent nothing', async () => {
    const server = await mountOwner()
    typeAddress('sam@example.com')
    typeInto(labelled<HTMLTextAreaElement>('Add a note'), 'Have a look.')
    await click(button('Cancel'))
    expect(field().value).toBe('')
    expect(document.activeElement).toBe(field())
    expect(footer()).toEqual(['Copy link', 'Done'])
    expect(document.body.textContent).toContain('People with access')
    expect(server.calls.some((call) => call.path === '/api/projects/srv-1/people' && call.method === 'POST')).toBe(false)
    // A fresh invitation starts clean: no note left over from the one given up.
    typeAddress('rana@example.com')
    expect(labelled<HTMLTextAreaElement>('Add a note').value).toBe('')
  })

  it('sends, then goes back to the first view, the field keeping the caret', async () => {
    const server = await mountOwner()
    typeAddress('sam@example.com')
    // Return in the field goes on to the role; only Send sends.
    act(() => {
      document.querySelector('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
    })
    expect(document.activeElement).toBe(labelled<HTMLSelectElement>('Role'))
    expect(field().value).toBe('sam@example.com')
    await click(button('Send'))
    await until(() => server.calls.some((call) => call.path === '/api/projects/srv-1/people' && call.method === 'POST'), 'the people sent')
    await until(() => findButton('Done') !== undefined, 'the first view')
    expect(field().value).toBe('')
    expect(document.activeElement).toBe(field())
    expect(findButton('Send')).toBeUndefined()
  })

  it('closes on Done', async () => {
    const onClose = vi.fn()
    await mountOwner(onClose)
    await click(button('Done'))
    expect(onClose).toHaveBeenCalledTimes(1)
  })
})

/**
 * SHARE ON A PHONE (ADR 0247 point 3; the phone design's Part 8, mock 80): the same dialog in the
 * phone's window sheet, its footers' acts in the bar: "Done" last; while an address is typed,
 * "Cancel" first and "Send" last.
 */
describe('the Share dialog on a phone (Part 8, mock 80)', () => {
  const people = {
    name: 'Episode 12',
    role: 'owner' as const,
    generalAccess: 'off' as const,
    people: [
      { userId: 'me', name: 'Mona', email: ME.email, role: 'owner' as const },
      { userId: 'ed-id', name: 'Ed', email: 'ed@example.com', role: 'editor' as const },
    ],
    pending: [],
  }
  const field = () => labelled<HTMLInputElement>('Add people by email')
  const bar = () => [...document.querySelectorAll('.phone-sheet__head button')].map((candidate) => candidate.textContent?.trim())
  const barButton = (text: string) =>
    [...document.querySelectorAll<HTMLButtonElement>('.phone-sheet__head button')].find((candidate) => candidate.textContent?.trim() === text)!

  beforeEach(() => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn((query: string) => ({
        matches: query === COMPACT_QUERY,
        media: query,
        addEventListener: () => {},
        removeEventListener: () => {},
      })),
    )
  })

  async function mountOwner(onClose: () => void = () => {}) {
    const server = sharingServer({ person: ME, people: { 'srv-1': people } })
    await mountShare(server, await storageWith('srv-1'), onClose)
    await until(() => document.querySelector('.phone-window--share') !== null && document.body.textContent?.includes('Ed') === true, 'the people')
    return server
  }

  it('is the window sheet, its title the project’s, with Done last in its bar', async () => {
    const onClose = vi.fn()
    await mountOwner(onClose)
    expect(document.querySelector('.phone-sheet__title')?.textContent).toMatch(/^Share “/)
    expect(bar()).toEqual(['Done'])
    await click(barButton('Done'))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('turns its bar to Cancel and Send while an address is typed; Send sends, and the bar is Done again', async () => {
    const server = await mountOwner()
    act(() => field().focus())
    typeInto(field(), 'sam@example.com')
    expect(bar()).toEqual(['Cancel', 'Send'])
    await click(barButton('Send'))
    await until(() => server.calls.some((call) => call.path === '/api/projects/srv-1/people' && call.method === 'POST'), 'the people sent')
    await until(() => bar().join() === 'Done', 'the first view')
    expect(field().value).toBe('')
  })

  it('Cancel in the bar gives the invitation up, sending nothing', async () => {
    const server = await mountOwner()
    act(() => field().focus())
    typeInto(field(), 'sam@example.com')
    await click(barButton('Cancel'))
    expect(field().value).toBe('')
    expect(bar()).toEqual(['Done'])
    expect(server.calls.some((call) => call.path === '/api/projects/srv-1/people' && call.method === 'POST')).toBe(false)
  })
})

describe('some pages, and until a day (C9-12)', () => {
  const OWNER = { userId: 'me', name: 'Monzir', email: ME.email, role: 'owner' as const }
  const SAMI = { userId: 'sami', name: 'Sami', email: 'sami@example.com', role: 'editor' as const }

  async function mountWith(people: ProjectPerson[], more: Partial<FakeSharingServer['people'][string]> = {}) {
    const server = sharingServer({ person: ME, people: { 'srv-1': { name: 'Episode 12', role: 'owner', generalAccess: 'off', people, pending: [], ...more } } })
    await mountShare(server, await storageWith('srv-1'))
    await until(() => document.body.textContent?.includes('People with access') === true, 'the people')
    return server
  }
  const box = (name: string) => [...document.querySelectorAll('.share-pages label')].find((label) => label.textContent?.startsWith(name))!.querySelector('input')!
  const sent = (server: FakeSharingServer, method: string) => server.calls.filter((call) => call.method === method && /\/(people|pending)/.test(call.path)).map(({ path, body }) => ({ path, body: body as Record<string, unknown> }))
  const giveDay = async (day: string) => {
    if (findButton('Until…')) await click(button('Until…'))
    typeInto(document.querySelector<HTMLInputElement>('input[type="date"]')!, day)
    await flush()
  }

  it('invites somebody to the pages ticked, until a day, and sends the role only beside its limits', async () => {
    const server = await mountWith([OWNER])
    typeInto(labelled<HTMLInputElement>('Add people by email'), 'sami@example.com')
    await choose(select('Pages'), 'some')
    // Nothing is ticked for her, and an invitation to nothing is not one.
    expect([...document.querySelectorAll<HTMLInputElement>('.share-pages input')].map((one) => one.checked)).toEqual([false, false])
    expect(button('Send').disabled).toBe(true)
    await click(box('Document d1'))
    await giveDay('2999-02-25')
    await click(button('Send'))
    const { body } = sent(server, 'POST')[0]!
    expect(body).toMatchObject({ emails: ['sami@example.com'], limited: { role: 'editor', pages: { pages: ['d1'], folders: [] }, untilDay: '2999-02-25', timeZone: expect.any(String) as string } })
    expect(body).not.toHaveProperty('role')
  })

  it('sends an invitation to the whole project as it always did', async () => {
    const server = await mountWith([OWNER])
    typeInto(labelled<HTMLInputElement>('Add people by email'), 'sami@example.com')
    await flush()
    await click(button('Send'))
    const { body } = sent(server, 'POST')[0]!
    expect(body).toMatchObject({ role: 'editor' })
    expect(body).not.toHaveProperty('limited')
  })

  it("changes a member's pages and last day from their role, and says both under their name", async () => {
    const server = await mountWith([OWNER, { ...SAMI, pages: { pages: ['d1'], folders: [] }, untilDay: '2999-02-25' }])
    const row = document.querySelector('li[data-email="sami@example.com"]')!
    expect(row.textContent).toContain('1 page · until ')
    expect([...select('Role for Sami').options].map((option) => option.value)).not.toContain('transfer')
    await choose(select('Role for Sami'), 'pages')
    expect(box('Document d1').checked).toBe(true)
    await click(box('Document d2'))
    await click(document.querySelector<HTMLElement>('[aria-label="No last day"]')!)
    await click(button('Save'))
    expect(sent(server, 'PUT')).toEqual([{ path: '/api/projects/srv-1/people/sami', body: { limits: { pages: { pages: ['d1', 'd2'], folders: [] }, untilDay: null, timeZone: expect.any(String) as string } } }])
    await until(() => findButton('Done') !== undefined, 'the first view')
  })

  it('gives a last day alone, on the whole project, and to an address still invited', async () => {
    const server = await mountWith([OWNER], { pending: [{ id: 'w1', email: 'new@example.com', role: 'viewer' }] })
    await choose(select('Role for new@example.com'), 'until')
    expect(select('Pages').value).toBe('all')
    await giveDay('2999-02-25')
    await click(button('Save'))
    expect(sent(server, 'PUT')).toEqual([{ path: '/api/projects/srv-1/pending/w1', body: { limits: { pages: null, untilDay: '2999-02-25', timeZone: expect.any(String) as string } } }])
  })

  it('changes nothing on Cancel', async () => {
    const server = await mountWith([OWNER, SAMI])
    await choose(select('Role for Sami'), 'pages')
    await click(box('Document d1'))
    await click(button('Cancel'))
    expect(sent(server, 'PUT')).toEqual([])
    expect(findButton('Done')).toBeDefined()
  })

  it('keeps somebody whose day has passed in the list, said to have ended', async () => {
    await mountWith([OWNER, { ...SAMI, pages: null, untilDay: '2026-02-25', ended: true }])
    expect(document.querySelector('li[data-email="sami@example.com"]')!.textContent).toContain('Ended ')
  })

  it('says that a link open to anyone shows every page, only where somebody has some of them', async () => {
    await mountWith([OWNER, { ...SAMI, pages: { pages: ['d1'], folders: [] } }], { generalAccess: 'viewer' })
    expect(document.body.textContent).toContain('Anyone who has the link sees every page.')
  })

  it('lets an editor with some pages, or a last day, change nobody', async () => {
    await mountWith([{ ...OWNER, userId: 'other', email: 'owner@example.com', name: 'Owner' }, { ...SAMI, userId: 'me', untilDay: '2999-02-25' }], { role: 'editor' })
    expect([...document.querySelectorAll('label')].some((label) => label.textContent === 'Add people by email')).toBe(false)
  })
})

describe('members in the Share dialog (S-8)', () => {
  function people(role: 'owner' | 'editor' | 'viewer', options: { me?: boolean; transfer?: string } = {}) {
    return {
      name: 'Episode 12',
      role,
      generalAccess: 'off' as const,
      people: [
        { userId: 'owner-id', name: 'Owner Person', email: 'owner@example.com', role: 'owner' as const },
        { userId: 'ed-id', name: 'Ed', email: 'ed@example.com', role: 'editor' as const },
        ...(options.me ? [{ userId: 'me', name: 'Mona', email: ME.email, role: role === 'owner' ? ('editor' as const) : role }] : []),
      ],
      pending: [],
      transfer: options.transfer ? { userId: options.transfer } : null,
    }
  }

  const buttons = () => [...document.querySelectorAll('[role="dialog"] button')].map((candidate) => candidate.textContent?.trim())

  it('gives the owner Transfer ownership, sent at once, one at a time, and marks the person it waits for Pending owner (S-16)', async () => {
    const server = sharingServer({
      person: ME,
      people: { 'srv-1': { ...people('owner'), people: [...people('owner').people, { userId: 'cy-id', name: 'Cy', email: 'cy@example.com', role: 'viewer' as const }] } },
    })
    await mountShare(server, await storageWith('srv-1'))
    await until(() => document.body.textContent?.includes('Ed') === true, 'the people')
    // The owner has no "Stop sharing": Google Docs has none either (S-10, ADR 0236).
    expect(buttons()).not.toContain('Stop sharing')
    expect(buttons()).not.toContain('Leave')

    // Sent as it is picked, as Docs' Transfer ownership is: no question first.
    const waiting = people('owner', { transfer: 'ed-id' })
    server.people['srv-1'] = { ...waiting, people: [...waiting.people, { userId: 'cy-id', name: 'Cy', email: 'cy@example.com', role: 'viewer' as const }] }
    await choose(select('Role for Ed'), 'transfer')
    expect(server.calls).toContainEqual({ method: 'POST', path: '/api/projects/srv-1/transfer', body: { userId: 'ed-id', lang: 'en' } })
    expect(document.body.textContent).not.toContain('Make Ed the owner?')
    await until(() => document.body.textContent?.includes('Pending owner') === true, 'Pending owner')
    expect([...select('Role for Ed').options].map((option) => option.textContent)).toEqual(['Editor', 'Commenter', 'Viewer', 'Some pages…', 'Until…', 'Cancel ownership transfer', 'Remove access'])
    // One transfer waits at a time: everyone else's is greyed while Ed is marked Pending owner.
    const cyTransfer = [...select('Role for Cy').options].find((option) => option.value === 'transfer')!
    expect(cyTransfer.disabled).toBe(true)
    await choose(select('Role for Ed'), 'cancel-transfer')
    expect(server.calls).toContainEqual({ method: 'DELETE', path: '/api/projects/srv-1/transfer', body: undefined })
  })

  it('gives an editor no Transfer ownership, and Leave among their own role\'s options, confirmed by "Remove my access"', async () => {
    const server = sharingServer({ person: ME, people: { 'srv-1': people('editor', { me: true }) } })
    await mountShare(server, await storageWith('srv-1'))
    await until(() => document.body.textContent?.includes('Ed') === true, 'the people')
    expect([...select('Role for Ed').options].map((option) => option.textContent)).toEqual(['Editor', 'Commenter', 'Viewer', 'Some pages…', 'Until…', 'Remove access'])
    // The person's own row: their role, and Leave among its options (Figma's share dialog).
    expect([...select('Role for Mona').options].map((option) => option.textContent)).toEqual(['Editor', 'Leave'])
    expect(buttons()).not.toContain('Leave')
    await choose(select('Role for Mona'), 'leave')
    // Only the confirming button; nothing said about this computer.
    expect(buttons()).toContain('Remove my access')
    expect(document.body.textContent).not.toContain('removed from this computer')
    expect(document.body.textContent).not.toContain('You lose access')
    act(() => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    })
    await flush()
    expect(buttons()).not.toContain('Remove my access')
    expect(server.calls.some((call) => call.path.endsWith('/leave'))).toBe(false)
    // The keyboard goes back to the person's own role, which the confirmation stood in for.
    expect(document.activeElement).toBe(select('Role for Mona'))
  })

  it('gives someone who came in by the link alone nothing to leave', async () => {
    const server = sharingServer({ person: ME, people: { 'srv-1': people('viewer') } })
    await mountShare(server, await storageWith('srv-1'))
    await until(() => document.body.textContent?.includes('Ed') === true, 'the people')
    expect(buttons()).not.toContain('Leave')
  })

  it('asks the person a transfer waits for "Accept ownership?", then Accept or Decline, and sends their answer', async () => {
    const server = sharingServer({ person: ME, people: { 'srv-1': people('editor', { me: true, transfer: 'me' }) } })
    await mountShare(server, await storageWith('srv-1'))
    await until(() => findButton('Accept ownership?') !== undefined, 'the choice')
    expect(findButton('Accept')).toBeUndefined()
    await click(button('Accept ownership?'))
    await click(button('Decline'))
    expect(server.calls).toContainEqual({ method: 'POST', path: '/api/projects/srv-1/transfer/decline', body: {} })
    // The dialog reads the list again after an answer: here, the transfer now waits for Ed,
    // and everyone else sees no choice, only the mark.
    server.people['srv-1'] = people('editor', { me: true, transfer: 'ed-id' })
    await click(button('Accept'))
    expect(server.calls).toContainEqual({ method: 'POST', path: '/api/projects/srv-1/transfer/accept', body: {} })
    await until(() => document.body.textContent?.includes('Pending owner') === true, 'Pending owner')
    expect(findButton('Accept ownership?')).toBeUndefined()
  })

})

describe('a project\'s link without access', () => {
  function LinkHarness() {
    const account = useAccountContext()
    latestAccount = account
    const link = useProjectLink(account, '?project=p9')
    return (
      <>
        {account.signInOpen && <p>signing in</p>}
        <NoAccessWindow open={link.noAccessProjectId !== null} onClose={link.closeNoAccess} projectId={link.noAccessProjectId} />
      </>
    )
  }

  async function mountLink(server: FakeSharingServer) {
    vi.stubGlobal('fetch', fakeSharingFetch(server))
    root = createRoot(container)
    act(() => {
      root!.render(
        <AccountProvider search="?preview=shared&project=p9">
          <LinkHarness />
        </AccountProvider>,
      )
    })
    await until(() => server.calls.some((call) => call.path === '/api/auth/get-session'), 'the session asked')
    for (let turn = 0; turn < 4; turn += 1) await flush()
  }

  it('says "You need access" to someone signed in with no role, and sends their request with a note', async () => {
    const server = sharingServer({ person: ME, linkStatus: { p9: 403 } })
    await mountLink(server)
    await until(() => document.querySelector('[role="dialog"]') !== null, 'You need access')
    expect(document.querySelector('[role="dialog"]')!.getAttribute('aria-label')).toBe('You need access')
    // The record's elements and nothing else: no signed-in address, no second way out.
    expect(document.body.textContent).not.toContain('signed in as')
    expect(findButton('Switch account')).toBeUndefined()
    expect(button('Request access').classList.contains('ed-control--primary')).toBe(true)
    expect(findButton('Send request')).toBeUndefined()

    // Request access opens the request: a note to the owner, named by the button that opened it.
    await click(button('Request access'))
    const note = document.querySelector<HTMLTextAreaElement>('[role="dialog"] textarea')!
    expect(document.activeElement).toBe(note)
    expect(note.getAttribute('aria-labelledby')).toBe(button('Request access').id)
    expect(server.calls.some((call) => call.path === '/api/projects/p9/requests')).toBe(false)
    typeInto(note, 'I edit the next episode.')
    await click(button('Send request'))
    await until(() => document.querySelector('[role="dialog"]') === null, 'the window closed')
    expect(server.calls).toContainEqual({ method: 'POST', path: '/api/projects/p9/requests', body: { lang: 'en', note: 'I edit the next episode.' } })
  })

  it('sends a request with no note when none is written', async () => {
    const server = sharingServer({ person: ME, linkStatus: { p9: 403 } })
    await mountLink(server)
    await until(() => document.querySelector('[role="dialog"]') !== null, 'You need access')
    await click(button('Request access'))
    await click(button('Send request'))
    await until(() => document.querySelector('[role="dialog"]') === null, 'the window closed')
    expect(server.calls).toContainEqual({ method: 'POST', path: '/api/projects/p9/requests', body: { lang: 'en' } })
  })

  it("says a failure is the service's, with GOV.UK's two lines, and keeps the request to send again", async () => {
    const server = sharingServer({ person: ME, linkStatus: { p9: 403 } })
    const answer = fakeSharingFetch(server)
    await mountLink(server)
    await until(() => document.querySelector('[role="dialog"]') !== null, 'You need access')
    vi.stubGlobal('fetch', (input: string, init?: RequestInit) =>
      new URL(input).pathname === '/api/projects/p9/requests' ? Promise.resolve(new Response('{}', { status: 500 })) : answer(input, init),
    )
    await click(button('Request access'))
    await click(button('Send request'))
    await until(() => document.querySelector('[role="alert"]') !== null, 'the failure said')
    expect(document.querySelector('[role="alert"]')!.textContent).toBe('Sorry, there is a problem with the serviceTry again later.')
    expect(document.querySelector('[role="dialog"]')).not.toBeNull()
    expect(document.activeElement).toBe(button('Send request'))
  })

  it('says nothing to someone who has access', async () => {
    const server = sharingServer({ person: ME, linkStatus: { p9: 200 } })
    await mountLink(server)
    await until(() => server.calls.some((call) => call.path === '/api/projects/p9'), 'the link asked')
    for (let turn = 0; turn < 4; turn += 1) await flush()
    expect(document.querySelector('[role="dialog"]')).toBeNull()
  })

  it('asks someone signed out to sign in first', async () => {
    await mountLink(sharingServer({ person: null }))
    await until(() => document.body.textContent?.includes('signing in') === true, 'the sign-in asked for')
  })

  it('checks the held link again for a new person once they sign in', async () => {
    const server = sharingServer({ person: ME, linkStatus: { p9: 403 } })
    await mountLink(server)
    await until(() => document.querySelector('[role="dialog"]') !== null, 'You need access')
    const asked = () => server.calls.filter((call) => call.path === '/api/projects/p9' && call.method === 'GET').length
    expect(asked()).toBe(1)

    // Mona signs out; someone else signs in on this browser, still with no access on the link.
    await act(async () => {
      await latestAccount!.signOut()
    })
    await until(() => latestAccount?.status.kind === 'signed-out', 'signed out')
    server.person = { id: 'sam', name: 'Sam', email: 'sam@example.com' }
    act(() => {
      latestAccount?.refresh()
    })
    await until(() => asked() === 2, 'the link checked again for the new person')
    await until(() => document.querySelector('[role="dialog"]') !== null, 'You need access, for the new person')
  })
})
