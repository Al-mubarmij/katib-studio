/**
 * Send a page (ADR 0235 L-2), from `sending-a-page-for-comments.md`: the form (For, Expiration
 * at 14 days of 7, 14, 30 and 90, Create link), the link it makes with Copy link, the Sent list
 * with each link's expiry, views and comments, read from the server when the window opens, a
 * link the server no longer has leaving the list, an expired link without Copy link, Delete
 * confirmed in place, a failed call said under the control it was made with, and the owner key sent only in
 * the `Authorization` header. And L-3: the comments readers left come onto the open document
 * when the window opens, counted in a notice, never twice, and Delete brings any still waiting
 * first. A real `StudioProvider` over the memory door; the server is a fake `fetch` speaking
 * L-1's routes (`apps/share/src/pagesRoutes.ts`).
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { StudioDocument } from '@katib/core'
import { captureCommentAnchor, type PageComment } from '@katib/core/handoffPage'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { createMemoryStorage, type StudioStorage } from '@/shared/persistence/studioStorage'
import { WAIT_MS } from '@/testWaits'
import { expectAxeClean } from '@/testA11y'
import { readSentPages, writeSentPages, type SentPage } from './sentPages'
import { SendPageWindow } from './SendPageWindow'

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

const SERVER = 'https://share.katibstudio.com'
const NOW = Date.parse('2026-10-16T09:00:00.000Z')
const PAGE = { html: '<!doctype html><html><body><section class="handoff-section" data-section-id="s1"></section></body></html>', lang: 'en', dir: 'ltr' as const }

interface Call {
  method: string
  url: string
  headers: Record<string, string>
  body: string | null
}

/** L-1's routes, held in memory: each page with its key and its counts. */
function pagesServer() {
  const pages = new Map<string, { ownerKey: string; createdAt: string; expiresAt: string; openCount: number; commentCount: number }>()
  const comments = new Map<string, PageComment[]>()
  const calls: Call[] = []
  let next = 1
  let failing = false
  const answer = (status: number, body?: unknown) =>
    new Response(body === undefined ? null : JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
  const fetch = vi.fn((input: RequestInfo | URL, init?: RequestInit) => Promise.resolve(respond(input, init)))
  const respond = (input: RequestInfo | URL, init?: RequestInit): Response => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
    const method = init?.method ?? 'GET'
    const headers = Object.fromEntries(new Headers(init?.headers).entries())
    const body = typeof init?.body === 'string' ? init.body : null
    calls.push({ method, url, headers, body })
    if (failing) return answer(500)
    const path = url.slice(SERVER.length)
    if (method === 'POST' && path === '/api/pages') {
      const request = JSON.parse(body ?? '{}') as { expiresInDays: number }
      const id = `page${next}`
      const ownerKey = `key${next}`
      next += 1
      const createdAt = new Date(NOW).toISOString()
      const expiresAt = new Date(NOW + request.expiresInDays * 86_400_000).toISOString()
      pages.set(id, { ownerKey, createdAt, expiresAt, openCount: 0, commentCount: 0 })
      return answer(201, { id, url: `${SERVER}/p/token${id}`, ownerKey, createdAt, expiresAt })
    }
    const match = /^\/api\/pages\/([^/]+)(\/comments)?$/.exec(path)
    const page = match ? pages.get(match[1]!) : undefined
    if (!match || !page) return answer(404)
    if (headers.authorization !== `Bearer ${page.ownerKey}`) return answer(404)
    if (match[2]) return answer(200, { comments: comments.get(match[1]!) ?? [] })
    if (method === 'DELETE') {
      pages.delete(match[1]!)
      comments.delete(match[1]!)
      return answer(200, {})
    }
    return answer(200, {
      id: match[1],
      createdAt: page.createdAt,
      expiresAt: page.expiresAt,
      takenBackAt: null,
      openCount: page.openCount,
      lastOpenedAt: null,
      commentCount: page.commentCount,
    })
  }
  return {
    pages,
    comments,
    calls,
    fetch,
    fail: () => {
      failing = true
    },
  }
}

let container: HTMLDivElement
let root: Root | null = null

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  container = document.createElement('div')
  document.body.append(container)
})

afterEach(() => {
  if (root) act(() => root!.unmount())
  root = null
  container.remove()
  vi.unstubAllGlobals()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

async function until(done: () => boolean, what: string) {
  const deadline = Date.now() + WAIT_MS
  while (!done() && Date.now() < deadline) {
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 5))
    })
  }
  if (!done()) throw new Error(`never happened: ${what}`)
}

let studio: StudioValue | null = null
function Probe() {
  studio = useStudio()
  return null
}

function mount(storage: StudioStorage, server: ReturnType<typeof pagesServer>, open = true) {
  vi.stubGlobal('fetch', server.fetch)
  root ??= createRoot(container)
  act(() => {
    root!.render(
      <StudioProvider storage={storage}>
        <Probe />
        <SendPageWindow open={open} onClose={() => {}} documentId="d1" page={() => PAGE} now={() => NOW} />
      </StudioProvider>,
    )
  })
}

const BODY = 'It was not the reactor that failed first.'

/** The document the page was made from, open, as it is when Hand off shows its window. */
async function openDocument(storage: StudioStorage, server: ReturnType<typeof pagesServer>) {
  const doc: StudioDocument = {
    id: 'd1',
    title: 'Chernobyl',
    formatId: 'long-video',
    status: 'draft',
    sections: [{ id: 's1', title: 'Hook', body: BODY }],
    createdAt: '2026-10-01T09:00:00.000Z',
    updatedAt: '2026-10-01T09:00:00.000Z',
  }
  await storage.documents.save(doc)
  mount(storage, server, false)
  await act(async () => {
    await studio!.openDocument('d1')
  })
  await until(() => studio?.activeDocument?.id === 'd1', 'the document to open')
}

/** A comment a reader left on `quote`, as the page's script captures it. */
function leftOn(id: string, quote: string, authorName: string): PageComment {
  const start = BODY.indexOf(quote)
  return {
    id,
    sectionId: 's1',
    ...captureCommentAnchor(BODY, start, start + quote.length)!,
    body: `About ${quote}.`,
    authorName,
    authorDir: 'ltr',
    createdAt: '2026-10-17T10:00:00.000Z',
  }
}

const dialog = () => document.querySelector<HTMLElement>('[role="dialog"]')
const buttons = (scope: ParentNode = document) => [...scope.querySelectorAll<HTMLButtonElement>('button')]
const button = (text: string, scope: ParentNode = document) => {
  const found = buttons(scope).find((candidate) => candidate.textContent?.trim() === text)
  if (!found) throw new Error(`no button "${text}"`)
  return found
}
function labelled<T extends HTMLElement>(text: string): T {
  const label = [...document.querySelectorAll('label')].find((candidate) => candidate.textContent?.trim() === text)
  const control = label?.htmlFor ? document.getElementById(label.htmlFor) : null
  if (!control) throw new Error(`no control labelled "${text}"`)
  return control as T
}
const rows = () => [...(dialog()?.querySelectorAll<HTMLLIElement>('.share-list > li') ?? [])]
const factsOf = (row: Element) => row.querySelector('.w-meta')?.textContent

function type(field: HTMLInputElement, value: string) {
  Object.defineProperty(field, 'value', { value, configurable: true, writable: true })
  act(() => {
    field.dispatchEvent(new Event('input', { bubbles: true }))
  })
}

function sent(id: string, extra: Partial<SentPage> = {}): SentPage {
  return {
    id,
    url: `${SERVER}/p/token${id}`,
    ownerKey: `key-${id}`,
    forWhom: `Editor ${id}`,
    createdAt: '2026-10-01T09:00:00.000Z',
    expiresAt: '2026-10-30T09:00:00.000Z',
    broughtCommentIds: [],
    ...extra,
  }
}

describe('Send a page', () => {
  it('asks who it is for and when it expires, 14 days unless changed, and makes the link', async () => {
    const storage = createMemoryStorage()
    const server = pagesServer()
    const seen: Element[] = []
    HTMLElement.prototype.scrollIntoView = function (this: HTMLElement) {
      seen.push(this)
    }
    mount(storage, server)
    await until(() => dialog() !== null, 'the window')
    expect(dialog()!.getAttribute('aria-label')).toBe('Send a page')
    const days = labelled<HTMLSelectElement>('Expiration')
    expect([...days.options].map((option) => option.textContent)).toEqual(['7 days', '14 days', '30 days', '90 days'])
    expect(days.value).toBe('14')
    expect(labelled<HTMLInputElement>('For').required).toBe(true)

    type(labelled<HTMLInputElement>('For'), '  Sam, my editor ')
    act(() => {
      days.value = '30'
      days.dispatchEvent(new Event('change', { bubbles: true }))
    })
    await act(() => {
      button('Create link').click()
      return Promise.resolve()
    })
    await until(() => document.querySelector('.share-section .acct-value') !== null, 'the link')

    const post = server.calls.find((call) => call.method === 'POST')!
    expect(post.url).toBe(`${SERVER}/api/pages`)
    expect(JSON.parse(post.body!)).toEqual({ ...PAGE, forWhom: 'Sam, my editor', expiresInDays: 30 })
    expect(document.querySelector('.share-section .acct-value')!.textContent).toBe(`${SERVER}/p/tokenpage1`)
    // Under a form longer than the window it would be out of sight.
    expect(seen).toEqual([document.querySelector('.acct-value')!.closest('.share-section')])
    delete (HTMLElement.prototype as { scrollIntoView?: unknown }).scrollIntoView
    expect(labelled<HTMLInputElement>('For').value).toBe('')
    expect(rows()).toHaveLength(1)
    expect(rows()[0]!.textContent).toContain('Sam, my editor')
    expect(factsOf(rows()[0]!)).toMatch(/^Expires .+ · 0 views · 0 comments$/)
    const kept = readSentPages(storage.viewState, 'd1')
    expect(kept.map(({ id, ownerKey, forWhom }) => ({ id, ownerKey, forWhom }))).toEqual([{ id: 'page1', ownerKey: 'key1', forWhom: 'Sam, my editor' }])
    await expectAxeClean(dialog()!)
  })

  it('makes nothing while For is empty', async () => {
    const server = pagesServer()
    mount(createMemoryStorage(), server)
    await until(() => dialog() !== null, 'the window')
    await act(() => {
      button('Create link').click()
      return Promise.resolve()
    })
    expect(server.calls).toHaveLength(0)
  })

  it('reads each link from the server on open: the counts move, and a link the server no longer has leaves the list', async () => {
    const storage = createMemoryStorage()
    const server = pagesServer()
    server.pages.set('live', { ownerKey: 'key-live', createdAt: '2026-10-01T09:00:00.000Z', expiresAt: '2026-10-30T09:00:00.000Z', openCount: 1, commentCount: 3 })
    writeSentPages(storage.viewState, 'd1', [sent('live'), sent('gone')])
    mount(storage, server)
    await until(() => rows().length === 1, 'the gone link to leave')
    expect(rows()[0]!.textContent).toContain('Editor live')
    expect(factsOf(rows()[0]!)).toMatch(/· 1 view · 3 comments$/)
    expect(readSentPages(storage.viewState, 'd1').map((page) => page.id)).toEqual(['live'])
  })

  it('keeps what it last read when the server does not answer', async () => {
    const storage = createMemoryStorage()
    const server = pagesServer()
    server.fail()
    writeSentPages(storage.viewState, 'd1', [sent('a', { state: { openCount: 2, commentCount: 1, checkedAt: '2026-10-10T09:00:00.000Z' } })])
    mount(storage, server)
    await until(() => server.calls.length === 1, 'the read')
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 10))
    })
    expect(rows()).toHaveLength(1)
    expect(factsOf(rows()[0]!)).toMatch(/· 2 views · 1 comment$/)
  })

  it('an expired link reads Expired and keeps Delete but not Copy link', async () => {
    const storage = createMemoryStorage()
    const server = pagesServer()
    server.pages.set('old', { ownerKey: 'key-old', createdAt: '2026-09-01T09:00:00.000Z', expiresAt: '2026-09-08T09:00:00.000Z', openCount: 0, commentCount: 0 })
    writeSentPages(storage.viewState, 'd1', [sent('old', { expiresAt: '2026-09-08T09:00:00.000Z' })])
    mount(storage, server)
    await until(() => rows().length === 1, 'the row')
    expect(factsOf(rows()[0]!)).toBe('Expired · 0 views · 0 comments')
    expect(buttons(rows()[0]).map((candidate) => candidate.textContent)).toEqual(['Delete'])
  })

  it('Delete asks again in place; Delete link deletes it on the server and the row goes', async () => {
    const storage = createMemoryStorage()
    const server = pagesServer()
    server.pages.set('a', { ownerKey: 'key-a', createdAt: '2026-10-01T09:00:00.000Z', expiresAt: '2026-10-30T09:00:00.000Z', openCount: 0, commentCount: 0 })
    writeSentPages(storage.viewState, 'd1', [sent('a')])
    mount(storage, server)
    await until(() => rows().length === 1, 'the row')
    act(() => button('Delete', rows()[0]).click())
    expect(buttons(rows()[0]).map((candidate) => candidate.textContent)).toEqual(['Delete link', 'Cancel'])
    act(() => button('Cancel', rows()[0]).click())
    expect(buttons(rows()[0]).map((candidate) => candidate.textContent)).toEqual(['Copy link', 'Delete'])
    act(() => button('Delete', rows()[0]).click())
    await act(() => {
      button('Delete link', rows()[0]).click()
      return Promise.resolve()
    })
    await until(() => rows().length === 0, 'the row to go')
    expect(server.pages.has('a')).toBe(false)
    expect(JSON.parse(storage.viewState.get('katib.sentPages.v1') ?? '{}')).toEqual({})
  })

  it('says so under the form, in the window, when the link could not be made', async () => {
    const server = pagesServer()
    mount(createMemoryStorage(), server)
    await until(() => dialog() !== null, 'the window')
    server.fail()
    type(labelled<HTMLInputElement>('For'), 'Sam')
    await act(() => {
      button('Create link').click()
      return Promise.resolve()
    })
    await until(() => dialog()?.querySelector('form [role="alert"]')?.textContent === 'The link could not be created. Try again.', 'the line under the form')
    expect(rows()).toHaveLength(0)
  })

  it('brings the comments readers left onto the open document, says how many, and never twice', async () => {
    const storage = createMemoryStorage()
    const server = pagesServer()
    server.pages.set('a', { ownerKey: 'key-a', createdAt: '2026-10-01T09:00:00.000Z', expiresAt: '2026-10-30T09:00:00.000Z', openCount: 1, commentCount: 2 })
    server.comments.set('a', [leftOn('c1', 'the reactor', 'Sam'), leftOn('c2', 'failed first', 'مها')])
    writeSentPages(storage.viewState, 'd1', [sent('a')])
    await openDocument(storage, server)
    mount(storage, server, true)
    await until(() => (studio!.activeDocument!.comments ?? []).length === 2, 'the comments to come back')
    const [first, second] = studio!.activeDocument!.comments!
    expect(first).toMatchObject({ body: 'About the reactor.', author: { name: 'Sam' }, fromSentPage: { id: 'a', forWhom: 'Editor a' } })
    expect(first!.anchor).toMatchObject({ sectionId: 's1', quote: 'the reactor', state: 'attached' })
    expect(second).toMatchObject({ author: { name: 'مها' } })
    await until(() => document.body.textContent?.includes('2 new comments.') === true, 'the notice')
    await until(() => readSentPages(storage.viewState, 'd1')[0]?.broughtCommentIds.length === 2, 'the row to keep them')

    // Opened again with nothing new: nothing is fetched and nothing comes twice.
    const asked = server.calls.length
    mount(storage, server, false)
    mount(storage, server, true)
    await until(() => server.calls.length === asked + 1, 'the read')
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 20))
    })
    expect(server.calls.slice(asked).map((call) => call.url)).toEqual([`${SERVER}/api/pages/a`])
    expect(studio!.activeDocument!.comments).toHaveLength(2)
  })

  it('Delete brings the comments still waiting before the page goes', async () => {
    const storage = createMemoryStorage()
    const server = pagesServer()
    server.pages.set('a', { ownerKey: 'key-a', createdAt: '2026-10-01T09:00:00.000Z', expiresAt: '2026-10-30T09:00:00.000Z', openCount: 1, commentCount: 0 })
    writeSentPages(storage.viewState, 'd1', [sent('a')])
    await openDocument(storage, server)
    mount(storage, server, true)
    await until(() => rows().length === 1 && server.calls.length === 1, 'the row')
    // A comment left after the window read the page.
    server.comments.set('a', [leftOn('c1', 'the reactor', 'Sam')])
    act(() => button('Delete', rows()[0]).click())
    await act(() => {
      button('Delete link', rows()[0]).click()
      return Promise.resolve()
    })
    await until(() => rows().length === 0, 'the row to go')
    expect(server.pages.has('a')).toBe(false)
    expect(studio!.activeDocument!.comments).toHaveLength(1)
  })

  it('sends the owner key in the Authorization header and nowhere else', async () => {
    const storage = createMemoryStorage()
    const server = pagesServer()
    server.pages.set('a', { ownerKey: 'key-a', createdAt: '2026-10-01T09:00:00.000Z', expiresAt: '2026-10-30T09:00:00.000Z', openCount: 0, commentCount: 0 })
    writeSentPages(storage.viewState, 'd1', [sent('a')])
    mount(storage, server)
    await until(() => server.calls.length === 1, 'the read')
    act(() => button('Delete', rows()[0]).click())
    await act(() => {
      button('Delete link', rows()[0]).click()
      return Promise.resolve()
    })
    await until(() => server.calls.some((call) => call.method === 'DELETE'), 'the delete')
    for (const call of server.calls) {
      expect(call.headers.authorization).toBe('Bearer key-a')
      expect(call.url).not.toContain('key-a')
      expect(call.body ?? '').not.toContain('key-a')
    }
  })
})
