/**
 * The server, faked at `fetch`, for the studio's sharing tests (S-5): the account routes S-4's
 * tests already fake (`/api/switch`, the session, and since S-9 the choice of comment emails),
 * and the sharing routes of
 * `apps/share/src/sharingRoutes.ts`, answering from plain data a test sets and recording every
 * call it receives, so a test can say what the studio sent. Not a `.test` file: no assertions.
 */
import { vi } from 'vitest'
import type { AccessRequest, LinkAccess, PersonRole, ProjectPerson, SharedProjectListing, WaitingAddress } from '../sharingClient'

export interface FakePerson {
  id: string
  name: string
  email: string
}

export interface FakeProjectPeople {
  name: string
  role: PersonRole
  generalAccess: LinkAccess
  people: ProjectPerson[]
  pending: WaitingAddress[]
  /** Who an ownership transfer waits for (S-8). */
  transfer?: { userId: string } | null
}

export interface FakeSharingServer {
  signIn: 'open' | 'allow-list'
  person: FakePerson | null
  /** The code the sign-in step accepts. */
  validCode: string
  /** The id `POST /api/projects` answers with. */
  createdId: string
  projects: SharedProjectListing[]
  people: Record<string, FakeProjectPeople>
  requests: Record<string, AccessRequest[]>
  /** `GET /api/projects/:id`: the status it answers with (200 answers the person's role). */
  linkStatus: Record<string, 200 | 403 | 404>
  /** The projects whose link is open to anyone, at this role (S-13): the only `GET
   *  /api/projects/:id` someone signed out is answered, as the server answers it. */
  openLinks: Record<string, 'editor' | 'commenter' | 'viewer'>
  /** The person's choice of comment emails (S-9, `/api/account/notifications`). */
  notifications: 'all' | 'replies' | 'none'
  calls: { method: string; path: string; body: unknown }[]
}

export function sharingServer(overrides: Partial<FakeSharingServer> = {}): FakeSharingServer {
  return {
    signIn: 'open',
    person: null,
    validCode: '424242',
    createdId: 'srv-1',
    projects: [],
    people: {},
    requests: {},
    linkStatus: {},
    openLinks: {},
    notifications: 'replies',
    calls: [],
    ...overrides,
  }
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
}

export function fakeSharingFetch(server: FakeSharingServer) {
  return vi.fn((input: string, init: RequestInit = {}): Promise<Response> => {
    const url = new URL(input)
    const method = init.method ?? 'GET'
    const body: unknown = typeof init.body === 'string' ? JSON.parse(init.body) : undefined
    const path = url.pathname
    server.calls.push({ method, path, body })
    const record = (body ?? {}) as Record<string, unknown>

    if (path === '/api/switch') return Promise.resolve(json({ signIn: server.signIn, google: false }))
    if (path === '/api/auth/get-session') return Promise.resolve(json(server.person ? { user: server.person } : null))
    if (path === '/api/auth/email-otp/send-verification-otp') return Promise.resolve(json({ success: true }))
    if (path === '/api/auth/sign-in/email-otp') {
      if (record.otp !== server.validCode) return Promise.resolve(json({ code: 'INVALID_OTP' }, 400))
      server.person = { id: 'me', name: 'Mona', email: String(record.email) }
      return Promise.resolve(json({ user: server.person }))
    }
    if (path === '/api/account/notifications') {
      if (!server.person) return Promise.resolve(json({ error: 'signed-out' }, 401))
      if (method === 'PUT') server.notifications = record.comments as FakeSharingServer['notifications']
      return Promise.resolve(json({ comments: server.notifications, lang: 'en' }))
    }
    if (path === '/api/projects' && method === 'POST') return Promise.resolve(json({ id: server.createdId }, 201))
    if (path === '/api/projects' && method === 'GET') return Promise.resolve(json({ projects: server.projects }))

    const match = /^\/api\/projects\/([^/]+)(\/.*)?$/.exec(path)
    if (match) {
      const id = decodeURIComponent(match[1]!)
      const rest = match[2] ?? ''
      if (rest === '' && method === 'GET' && !server.person) {
        const role = server.openLinks[id]
        return Promise.resolve(role ? json({ id, name: 'Episode 12', role }) : json({ error: 'signed-out' }, 401))
      }
      if (rest === '' && method === 'GET') {
        const status = server.linkStatus[id] ?? 404
        if (status === 200) return Promise.resolve(json({ id, name: 'Episode 12', role: 'viewer' }))
        return Promise.resolve(json({ error: status === 403 ? 'no-access' : 'not-found' }, status))
      }
      if (rest === '/people' && method === 'GET') {
        const people = server.people[id]
        return Promise.resolve(people ? json({ id, ...people }) : json({ error: 'not-found' }, 404))
      }
      if (rest === '/requests' && method === 'GET') return Promise.resolve(json({ requests: server.requests[id] ?? [] }))
      return Promise.resolve(json({ ok: true }))
    }
    return Promise.resolve(json({}, 404))
  })
}
