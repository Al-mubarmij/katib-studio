import { describe, expect, it, vi } from 'vitest'
import worker, { type Env, type SessionNamespace } from './index'
import type { SendEmailBinding } from './email'
import { d1OverSqlite, loadDatabaseSync, migratedSqlite } from './testSupport/sqliteD1'

/**
 * A fake `env.SESSION` binding: records every `idFromName`/`fetch` call, answers a
 * fixed 200 rather than the real 101 a WebSocket upgrade answers with — confirmed
 * directly this pass: the Fetch spec's own `Response` constructor refuses any
 * status outside 200–599, so `new Response(null, { status: 101 })` throws under
 * plain Node/vitest. Only the real Workers runtime accepts 101 there (with a
 * `webSocket` property, a Cloudflare-specific extension to the constructor) — that
 * is exactly the small, untested part `src/index.ts`'s header comment names.
 * This fake only has to prove the ROUTING reaches the session object, not
 * reproduce the upgrade response itself.
 */
function fakeSessionNamespace(): SessionNamespace & { calls: { idFromName: string[]; fetchedIds: unknown[] } } {
  const calls = { idFromName: [] as string[], fetchedIds: [] as unknown[] }
  return {
    calls,
    idFromName(name: string) {
      calls.idFromName.push(name)
      return { name }
    },
    get(id: unknown) {
      calls.fetchedIds.push(id)
      return {
        async fetch() {
          return new Response('handed off to the session object', { status: 200 })
        },
      }
    },
  }
}

/**
 * L-1's bindings are unused by this file's tests (all of them exercise `/`,
 * `/health` and `/live/*`, none of L-1's routes) — `pagesRoutes.test.ts` and
 * `pagesCore.test.ts` cover those with their own in-memory fakes instead. These
 * stand-ins (and S-3's `PROJECT` and `HISTORY`, whose routes `projectRoutes.test.ts`
 * covers) exist only to satisfy `Env`'s shape and throw if ever called.
 */
function unusedBinding<T>(name: string): T {
  return new Proxy({}, { get: () => () => { throw new Error(`${name} was not expected to be called by this test`) } }) as T
}

function env(overrides: Partial<Env> = {}): Env {
  return {
    SESSION: fakeSessionNamespace(),
    DB: unusedBinding<D1Database>('DB'),
    PAGES: unusedBinding<R2Bucket>('PAGES'),
    ASSETS: unusedBinding<Fetcher>('ASSETS'),
    PROJECT: unusedBinding<Env['PROJECT']>('PROJECT'),
    HISTORY: unusedBinding<R2Bucket>('HISTORY'),
    ...overrides,
  }
}

const VALID_SESSION_ID = 'A'.repeat(22) // 22 base64url characters — the right shape
const ORIGIN = 'http://localhost:5175'

describe('GET / and /health', () => {
  it('answers plain text with the relay headers', async () => {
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

describe('everything else', () => {
  it('answers 404 in plain text', async () => {
    const response = await worker.fetch(new Request('https://share.katibstudio.com/nothing-here'), env())
    expect(response.status).toBe(404)
    expect(await response.text()).toContain('Not found')
  })
})

describe('GET /live/<sessionId>', () => {
  it('refuses a request that is not a WebSocket upgrade', async () => {
    const response = await worker.fetch(
      new Request(`https://share.katibstudio.com/live/${VALID_SESSION_ID}`, { headers: { Origin: ORIGIN } }),
      env(),
    )
    expect(response.status).toBe(426)
  })

  it('refuses a session id of the wrong shape', async () => {
    // Not '': an EMPTY id leaves the path as "/live/", which the route pattern
    // itself does not match (it requires at least one character) — that is a
    // plain 404, covered by the "everything else" test above, not this check.
    for (const badId of ['too-short', 'A'.repeat(21), 'A'.repeat(23), `${'A'.repeat(21)}+`, `${'A'.repeat(21)}/`]) {
      const response = await worker.fetch(
        new Request(`https://share.katibstudio.com/live/${encodeURIComponent(badId)}`, {
          headers: { Upgrade: 'websocket', Origin: ORIGIN },
        }),
        env(),
      )
      expect(response.status).toBe(400)
    }
  })

  it('refuses a missing or unlisted Origin', async () => {
    const noOrigin = await worker.fetch(
      new Request(`https://share.katibstudio.com/live/${VALID_SESSION_ID}`, { headers: { Upgrade: 'websocket' } }),
      env(),
    )
    expect(noOrigin.status).toBe(403)

    const wrongOrigin = await worker.fetch(
      new Request(`https://share.katibstudio.com/live/${VALID_SESSION_ID}`, {
        headers: { Upgrade: 'websocket', Origin: 'https://not-allowed.example' },
      }),
      env(),
    )
    expect(wrongOrigin.status).toBe(403)
  })

  it('accepts an allowed default origin and hands off to the session object, once per session id', async () => {
    const sessionEnv = env()
    const request = new Request(`https://share.katibstudio.com/live/${VALID_SESSION_ID}`, {
      headers: { Upgrade: 'websocket', Origin: ORIGIN },
    })
    const response = await worker.fetch(request, sessionEnv)

    expect(response.status).toBe(200) // the fake stub's answer — see its own comment
    const namespace = sessionEnv.SESSION as ReturnType<typeof fakeSessionNamespace>
    expect(namespace.calls.idFromName).toEqual([VALID_SESSION_ID])
  })

  it('reads ALLOWED_ORIGINS from the env var instead of the default list, when set', async () => {
    const customEnv = env({ ALLOWED_ORIGINS: 'https://example.com, https://other.example' })
    const allowed = await worker.fetch(
      new Request(`https://share.katibstudio.com/live/${VALID_SESSION_ID}`, {
        headers: { Upgrade: 'websocket', Origin: 'https://other.example' },
      }),
      customEnv,
    )
    expect(allowed.status).toBe(200) // the fake stub's answer — see its own comment

    const defaultNowRefused = await worker.fetch(
      new Request(`https://share.katibstudio.com/live/${VALID_SESSION_ID}`, {
        headers: { Upgrade: 'websocket', Origin: ORIGIN },
      }),
      customEnv,
    )
    expect(defaultNowRefused.status).toBe(403)
  })
})

/**
 * L-1's own business logic (routing, CORS, caps, take-back, the purge) is fully
 * covered with fakes in `pagesCore.test.ts`/`pagesRoutes.test.ts`, and the real SQL
 * against a real engine in `pagesStore.sqlite.test.ts`. What is left, and what these
 * two checks prove, is the wiring THIS file alone owns: `buildPagesCore` really
 * constructs `D1PageStore`/`R2ObjectStore` over `env.DB`/`env.PAGES` and hands them
 * to `PagesCore`, and both `fetch` and `scheduled` really call through to it — the
 * same "obviously small, Cloudflare-glue-only" untested surface this file's header
 * already names for the `/live` upgrade.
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
      new Request('https://share.katibstudio.com/api/projects', { method: 'POST', headers: { Origin: ORIGIN }, body: '{}' }),
      env(),
    )
    expect(created.status).toBe(503)
    const live = await worker.fetch(new Request('https://share.katibstudio.com/api/projects/p1/live', { headers: { Origin: ORIGIN } }), env())
    expect(live.status).toBe(426)
  })
})
