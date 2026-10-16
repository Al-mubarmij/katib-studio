import { describe, expect, it, vi } from 'vitest'
import { SHARED_PROJECT_PROTOCOL } from '@katib/core/sharedProject'
import worker, { type Env } from './index'
import type { SendEmailBinding } from './email'
import { d1OverSqlite, loadDatabaseSync, migratedSqlite } from './testSupport/sqliteD1'

/**
 * The bindings a test here does not exercise: `pagesRoutes.test.ts` and
 * `pagesCore.test.ts` cover L-1's routes with their own in-memory fakes, and
 * `projectRoutes.test.ts` covers S-3's `PROJECT`, `HISTORY` and MB-3's `MATERIAL_FILES`. These stand-ins exist only
 * to satisfy `Env`'s shape and throw if ever called; a test that reaches one hands in its own.
 */
function unusedBinding<T>(name: string): T {
  return new Proxy({}, { get: () => () => { throw new Error(`${name} was not expected to be called by this test`) } }) as T
}

function env(overrides: Partial<Env> = {}): Env {
  return {
    // The studio's own origin, the deployed list (ADR 0254), and a local studio's, as
    // `wrangler dev --var` adds it (package.json's `dev`).
    ALLOWED_ORIGINS: `https://app.katibstudio.com,${ORIGIN}`,
    DB: unusedBinding<D1Database>('DB'),
    PAGES: unusedBinding<R2Bucket>('PAGES'),
    ASSETS: unusedBinding<Fetcher>('ASSETS'),
    PROJECT: unusedBinding<Env['PROJECT']>('PROJECT'),
    HISTORY: unusedBinding<R2Bucket>('HISTORY'),
    MATERIAL_FILES: unusedBinding<R2Bucket>('MATERIAL_FILES'),
    HISTORY_COPY: unusedBinding<R2Bucket>('HISTORY_COPY'),
    MATERIAL_FILES_COPY: unusedBinding<R2Bucket>('MATERIAL_FILES_COPY'),
    ...overrides,
  }
}

const ORIGIN = 'http://localhost:5175'

describe('GET / and /health', () => {
  it('answers plain text with the server headers', async () => {
    for (const path of ['/', '/health']) {
      const response = await worker.fetch(new Request(`https://share.katibstudio.com${path}`), env())
      expect(response.status).toBe(200)
      expect(response.headers.get('Content-Type')).toBe('text/plain; charset=utf-8')
      expect(response.headers.get('X-Content-Type-Options')).toBe('nosniff')
      expect(response.headers.get('Referrer-Policy')).toBe('no-referrer')
      expect(response.headers.get('X-Robots-Tag')).toBe('noindex')
      expect(response.headers.get('Cache-Control')).toBe('no-store')
      expect(response.headers.get('Content-Security-Policy')).toBe("default-src 'none'")
      const body = await response.text()
      expect(body.trim().length).toBeGreaterThan(0)
    }
  })
})

/**
 * G-3 (ADR 0240 §2): `/health?key=` reaches `healthRoutes.ts` over the real bindings; a wrong
 * or empty key, or no `HEALTH_KEY`, is this Worker's 404, and touches no binding (each one
 * here throws if it is called).
 */
const Sqlite = await loadDatabaseSync()

describe('GET /health?key=, the deep check', () => {
  const KEY = 'health-key-for-tests-5d1c'

  it('answers the Worker\'s own 404 to a wrong or empty key, and to any key without HEALTH_KEY', async () => {
    const asks: [string, Partial<Env>][] = [['?key=wrong', { HEALTH_KEY: KEY }], ['?key=', { HEALTH_KEY: KEY }], [`?key=${KEY}`, {}]]
    for (const [query, overrides] of asks) {
      const response = await worker.fetch(new Request(`https://share.katibstudio.com/health${query}`), env(overrides))
      expect(response.status, query).toBe(404)
      expect(response.headers.get('Content-Type')).toBe('text/plain; charset=utf-8')
      expect(await response.text()).toContain('Not found')
    }
  })

  it.skipIf(!Sqlite)('checks D1, the service-check object and both buckets with the right key', async () => {
    const heads: string[] = []
    const bucket = (name: string) => ({ head: async (key: string) => void heads.push(`${name}:${key}`) }) as unknown as R2Bucket
    const objects: string[] = []
    const project = {
      idFromName: (name: string) => name,
      get: (id: unknown) => ({ fetch: async (request: Request) => (objects.push(`${String(id)} ${request.url}`), new Response('ok')) }),
    }
    const response = await worker.fetch(
      new Request(`https://share.katibstudio.com/health?key=${KEY}`),
      env({ HEALTH_KEY: KEY, DB: d1OverSqlite(migratedSqlite(Sqlite!)), PROJECT: project, HISTORY: bucket('history'), PAGES: bucket('pages') }),
    )
    expect(response.status).toBe(200)
    expect(await response.json()).toMatchObject({ ok: true, checks: { d1: 'ok', object: 'ok', history: 'ok', pages: 'ok' } })
    expect(objects).toEqual(['service-check https://project-room.internal/health'])
    expect(heads.sort()).toEqual(['history:service-check', 'pages:service-check'])
  })
})

/**
 * G-4 (ADR 0240 §3): `/admin/projects/:id/restore` reaches `restoreRoutes.ts` over the project
 * binding; without `ADMIN_KEY`, or with a wrong key, it is this Worker's 404 and touches nothing.
 */
describe('POST /admin/projects/:id/restore, the owner\'s restore', () => {
  const KEY = 'admin-key-for-tests-0e2a'
  const restore = (key: string) =>
    new Request('https://share.katibstudio.com/admin/projects/project-1/restore', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ bookmark: 'b' }),
    })

  it('answers the Worker\'s own 404 without ADMIN_KEY or with a wrong key', async () => {
    for (const [key, overrides] of [[KEY, {}], ['wrong', { ADMIN_KEY: KEY }]] as const) {
      const response = await worker.fetch(restore(key), env(overrides))
      expect(response.status).toBe(404)
      expect(await response.text()).toContain('Not found')
    }
  })

  it('asks the project\'s object with the right key', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => {})
    const asked: string[] = []
    const project = {
      idFromName: (name: string) => name,
      get: (id: unknown) => ({
        fetch: async (request: Request) => {
          asked.push(`${String(id)} ${request.url}`)
          return request.url.endsWith('/restore-to') ? Response.json({ undo: 'u' }) : Response.json({ history: 0, files: 0, fromCopy: 0 })
        },
      }),
    }
    const response = await worker.fetch(restore(KEY), env({ ADMIN_KEY: KEY, PROJECT: project }))
    expect(response.status).toBe(200)
    expect(asked).toEqual([
      'project-1 https://project-room.internal/restore-to',
      'project-1 https://project-room.internal/restart',
      'project-1 https://project-room.internal/bring-back',
    ])
    vi.restoreAllMocks()
  })
})

describe('everything else', () => {
  it('answers 404 in plain text', async () => {
    const response = await worker.fetch(new Request('https://share.katibstudio.com/nothing-here'), env())
    expect(response.status).toBe(404)
    expect(await response.text()).toContain('Not found')
  })
})

/**
 * The co-writing link's relay was removed by S-10 (ADR 0236 §3): its address, `/live/<id>`,
 * is now an ordinary unknown path, upgrade or not.
 */
describe('GET /live/<sessionId>, the removed relay', () => {
  it('answers 404 in plain text, with or without a WebSocket upgrade', async () => {
    for (const headers of [{ Origin: ORIGIN }, { Upgrade: 'websocket', Origin: ORIGIN }] as Record<string, string>[]) {
      const response = await worker.fetch(new Request(`https://share.katibstudio.com/live/${'A'.repeat(22)}`, { headers }), env())
      expect(response.status).toBe(404)
      expect(await response.text()).toContain('Not found')
    }
  })
})

/**
 * L-1's own business logic (routing, CORS, caps, take-back, the purge) is fully
 * covered with fakes in `pagesCore.test.ts`/`pagesRoutes.test.ts`, and the real SQL
 * against a real engine in `pagesStore.sqlite.test.ts`. What is left, and what these
 * two checks prove, is the wiring THIS file alone owns: `buildPagesCore` really
 * constructs `D1PageStore`/`R2ObjectStore` over `env.DB`/`env.PAGES` and hands them
 * to `PagesCore`, and both `fetch` and `scheduled` really call through to it — the
 * "obviously small, Cloudflare-glue-only" surface `index.ts`'s header names.
 */
function fakeD1AlwaysEmpty(): D1Database {
  const statement = {
    bind: () => statement,
    first: async () => null,
    all: async () => ({ results: [], success: true as const, meta: {} }),
    run: async () => ({ results: [], success: true as const, meta: {} }),
  }
  return {
    prepare: () => statement,
    batch: async () => [],
    exec: async () => ({ count: 0, duration: 0 }),
  } as unknown as D1Database
}

function fakeR2Empty(): R2Bucket {
  return {
    get: async () => null,
    put: async () => ({}) as unknown,
    delete: async () => {},
  } as unknown as R2Bucket
}

describe('L-1 wiring: /api/pages and /p/* reach PagesCore over the real D1/R2 adapters', () => {
  it('routes an unknown reader token through to a 404, via buildPagesCore', async () => {
    const wiredEnv = env({ DB: fakeD1AlwaysEmpty(), PAGES: fakeR2Empty() })
    const response = await worker.fetch(new Request('https://share.katibstudio.com/p/never-issued'), wiredEnv)
    expect(response.status).toBe(404)
  })

  it('answers a CORS preflight for /api/pages without touching D1 or R2 at all', async () => {
    const wiredEnv = env({ DB: fakeD1AlwaysEmpty(), PAGES: fakeR2Empty() })
    const response = await worker.fetch(
      new Request('https://share.katibstudio.com/api/pages', { method: 'OPTIONS', headers: { Origin: 'https://app.katibstudio.com' } }),
      wiredEnv,
    )
    expect(response.status).toBe(204)
  })

  it('runs the scheduled purge without throwing, via buildPagesCore', async () => {
    const wiredEnv = env({ DB: fakeD1AlwaysEmpty(), PAGES: fakeR2Empty() })
    const controller = { scheduledTime: Date.now(), cron: '0 3 * * *', noRetry: () => {} } as ScheduledController
    await expect(worker.scheduled(controller, wiredEnv)).resolves.toBeUndefined()
  })
})

/**
 * Accounts (S-2): the wiring this file owns — `/api/switch` and `/api/auth/*` reach
 * `accountRoutes.ts`, Better Auth is built over `env.DB` only when `BETTER_AUTH_SECRET` is
 * set, Google only when both of its variables are, the code email goes out through the
 * `EMAIL` binding inside `ctx.waitUntil`, and with no binding it is logged, never sent.
 * The behaviour behind those routes is `accounts.test.ts`'s.
 */
describe('S-2 wiring: /api/switch and /api/auth/* reach the account routes', () => {
  const STUDIO = 'https://app.katibstudio.com'
  /** A test value only; the real one is a Worker secret set at deploy. */
  const TEST_SECRET = 'test-only-secret-7f3a9c1e5b8d2f4a6c0e9b7d5f3a1c8e'

  async function accountsEnv(overrides: Partial<Env> = {}): Promise<Env> {
    const DatabaseSync = await loadDatabaseSync()
    if (!DatabaseSync) throw new Error('node:sqlite unavailable')
    return env({ DB: d1OverSqlite(migratedSqlite(DatabaseSync)), BETTER_AUTH_SECRET: TEST_SECRET, ...overrides })
  }

  function fakeContext(): ExecutionContext & { pending: Promise<unknown>[] } {
    const pending: Promise<unknown>[] = []
    return { pending, waitUntil: (promise: Promise<unknown>) => void pending.push(promise), passThroughOnException: () => {} } as unknown as ExecutionContext & { pending: Promise<unknown>[] }
  }

  function sendCodeRequest(email: string): Request {
    return new Request('https://share.katibstudio.com/api/auth/email-otp/send-verification-otp', {
      method: 'POST',
      headers: { Origin: STUDIO, 'Content-Type': 'application/json', 'CF-Connecting-IP': '203.0.113.5' },
      body: JSON.stringify({ email, type: 'sign-in' }),
    })
  }

  it('answers /api/switch from SIGN_IN, allow-list by default, with no database or secret needed', async () => {
    const closed = await worker.fetch(new Request('https://share.katibstudio.com/api/switch', { headers: { Origin: STUDIO } }), env())
    expect(await closed.json()).toEqual({ signIn: 'allow-list', google: false })
    expect(closed.headers.get('Access-Control-Allow-Credentials')).toBe('true')
    const open = await worker.fetch(new Request('https://share.katibstudio.com/api/switch'), env({ SIGN_IN: 'open' }))
    expect(await open.json()).toEqual({ signIn: 'open', google: false })
  })

  it('says google: true on /api/switch once both of its variables are set, with no database or secret needed either', async () => {
    const withGoogle = await worker.fetch(
      new Request('https://share.katibstudio.com/api/switch'),
      env({ GOOGLE_CLIENT_ID: 'id', GOOGLE_CLIENT_SECRET: 'secret' }),
    )
    expect(await withGoogle.json()).toEqual({ signIn: 'allow-list', google: true })
  })

  it('answers 503 on /api/auth/* without BETTER_AUTH_SECRET, never running on a default secret', async () => {
    const response = await worker.fetch(new Request('https://share.katibstudio.com/api/auth/get-session'), env())
    expect(response.status).toBe(503)
  })

  it('routes the studio\'s spend of an invitation\'s Open to the account routes (PH-0)', async () => {
    const spend = () =>
      new Request('https://share.katibstudio.com/api/invitation/open', {
        method: 'POST',
        headers: { Origin: STUDIO, 'Content-Type': 'application/json', 'CF-Connecting-IP': '203.0.113.7' },
        body: JSON.stringify({ token: 'a'.repeat(32) }),
      })
    expect((await worker.fetch(spend(), env())).status).toBe(503)
    const refused = await worker.fetch(spend(), await accountsEnv())
    expect(refused.status).toBe(400)
    expect(await refused.json()).toEqual({ error: 'invalid-token' })
    expect(refused.headers.get('Access-Control-Allow-Credentials')).toBe('true')
  })

  it('runs Better Auth over env.DB once the secret is set', async () => {
    const response = await worker.fetch(new Request('https://share.katibstudio.com/api/auth/get-session'), await accountsEnv())
    expect(response.status).toBe(200)
    expect(await response.json()).toBeNull()
  })

  it('offers Google only when both GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET are set', async () => {
    const socialRequest = () =>
      new Request('https://share.katibstudio.com/api/auth/sign-in/social', {
        method: 'POST',
        headers: { Origin: STUDIO, 'Content-Type': 'application/json', 'CF-Connecting-IP': '203.0.113.6' },
        body: JSON.stringify({ provider: 'google', callbackURL: `${STUDIO}/` }),
      })
    expect((await worker.fetch(socialRequest(), await accountsEnv())).status).toBe(404)
    expect((await worker.fetch(socialRequest(), await accountsEnv({ GOOGLE_CLIENT_ID: 'id-only' }))).status).toBe(404)
    expect((await worker.fetch(socialRequest(), await accountsEnv({ GOOGLE_CLIENT_SECRET: 'secret-only' }))).status).toBe(404)
    const both = await worker.fetch(socialRequest(), await accountsEnv({ GOOGLE_CLIENT_ID: 'test-id', GOOGLE_CLIENT_SECRET: 'test-secret' }))
    expect(both.status).toBe(200)
  })

  it('sends the code through the EMAIL binding, after the answer, from EMAIL_FROM', async () => {
    const sent: Array<{ from: unknown; to: string; subject: string }> = []
    const binding: SendEmailBinding = { send: async (message) => void sent.push(message) }
    const ctx = fakeContext()
    const response = await worker.fetch(
      sendCodeRequest('writer@example.com'),
      await accountsEnv({ SIGN_IN_ALLOW: 'writer@example.com', EMAIL: binding, EMAIL_FROM: 'sign-in@katibstudio.com' }),
      ctx,
    )
    expect(response.status).toBe(200)
    expect(ctx.pending.length).toBeGreaterThan(0)
    await Promise.all(ctx.pending)
    expect(sent).toHaveLength(1)
    expect(sent[0]!.to).toBe('writer@example.com')
    expect(sent[0]!.from).toEqual({ name: 'Katib Studio', email: 'sign-in@katibstudio.com' })
  })

  it('logs the code instead of sending it when no EMAIL binding is configured (local development)', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {})
    try {
      const response = await worker.fetch(sendCodeRequest('writer@example.com'), await accountsEnv({ SIGN_IN_ALLOW: 'writer@example.com' }))
      expect(response.status).toBe(200)
      expect(log).toHaveBeenCalledWith(expect.stringContaining('[email not sent: no EMAIL binding] to writer@example.com'))
    } finally {
      log.mockRestore()
    }
  })
})

/**
 * S-3's wiring only: `/api/projects` reaches `projectRoutes.ts` (whose behaviour, with a real
 * sign-in, is `projectRoutes.test.ts`'s), and without `BETTER_AUTH_SECRET` it answers 503
 * before it touches the database or a project's object.
 */
describe('S-3 wiring: /api/projects reaches the project routes', () => {
  it('answers 503 without BETTER_AUTH_SECRET, and 426 to a live request that is not a WebSocket', async () => {
    const created = await worker.fetch(
      // The studio's protocol, as it says it (G-1): a studio that says none is refused before this.
      new Request(`https://share.katibstudio.com/api/projects?protocol=${SHARED_PROJECT_PROTOCOL}`, { method: 'POST', headers: { Origin: ORIGIN }, body: '{}' }),
      env(),
    )
    expect(created.status).toBe(503)
    const live = await worker.fetch(new Request('https://share.katibstudio.com/api/projects/p1/live', { headers: { Origin: ORIGIN } }), env())
    expect(live.status).toBe(426)
  })
})
