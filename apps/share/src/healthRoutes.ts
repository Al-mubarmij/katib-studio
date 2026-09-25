/**
 * The deep health check (G-3; ADR 0240 §2): `GET /health?key=<HEALTH_KEY>`, which the monitor
 * (`apps/monitor`) calls every 5 minutes. A bare `/health` is unchanged in `index.ts`: 200,
 * one line of text, nothing checked.
 *
 * The key is Microsoft's Health Endpoint Monitoring remedy for a check anyone could run at will:
 * "Expose a method on an endpoint that accepts a parameter such as a key value … The code can
 * return a 404 (Not Found) error if it doesn't recognize the parameter value"
 * (learn.microsoft.com/en-us/azure/architecture/patterns/health-endpoint-monitoring, read
 * 2026-09-25). A wrong key, an empty one, or no `HEALTH_KEY` secret at all is answered by the
 * Worker's own 404 (`null` here), the same as any address it does not have.
 *
 * With the key, four checks run together, each given `HEALTH_CHECK_MS`:
 *
 *  - `d1`: a read (`SELECT 1 FROM "user" LIMIT 1`, one row at most) and a write (the one row of
 *    `service_check`, `migrations/0008_service_check.sql`): a D1 that answers reads and refuses
 *    writes is the failure to find;
 *  - `object`: a round trip to one `ProjectRoom`, the object named `service-check`, which
 *    answers `PROJECT_HEALTH_URL` after a query on its own storage (`index.ts`); the real class,
 *    so a broken class shows, and its tables stay empty;
 *  - `history` and `pages`: `head('service-check')` on each R2 bucket, which answers `null` for a
 *    key that is not there and throws only when the bucket cannot be reached.
 *
 * No email is sent: a send every 5 minutes would spend the quota and reach nobody. The answer
 * is `{ ok, checks: { d1, object, history, pages }, at }`, each check `"ok"` or `"failed"`, 200
 * when all passed and 503 when any failed, with no error text and no ids. A failed check's error
 * goes to Workers Logs as one line (`failureLog.ts`), by its name and code.
 *
 * The checks sit behind `HealthChecks`, so plain `vitest` runs this file; `bindingHealthChecks`
 * builds them over the bindings' own calls.
 */

import { jsonResponse } from './accountRoutes'
import { logFailure } from './failureLog'

/** Each check's limit. */
export const HEALTH_CHECK_MS = 3_000

/** The one `ProjectRoom` the check talks to, and the key it asks each bucket for. */
export const SERVICE_CHECK_NAME = 'service-check'

/** Where the check asks the object (only the binding reaches it). */
export const PROJECT_HEALTH_URL = 'https://project-room.internal/health'

export const HEALTH_PARTS = ['d1', 'object', 'history', 'pages'] as const
export type HealthPart = (typeof HEALTH_PARTS)[number]

/** Each part's check: resolves when the part answered, throws when it did not. */
export type HealthChecks = Record<HealthPart, () => Promise<void>>

export type HealthState = 'ok' | 'failed'

export interface HealthAnswer {
  ok: boolean
  checks: Record<HealthPart, HealthState>
  at: number
}

export interface HealthRouteDeps {
  /** `HEALTH_KEY`, a secret. Unset or empty: there is no deep check. */
  secret: string | undefined
  checks: HealthChecks
  nowMs(): number
  /** `HEALTH_CHECK_MS` unless a test gives another. */
  timeoutMs?: number
}

/** Whether the key given is the secret, compared in the same time whatever it holds. */
export function keyMatches(given: string | null, secret: string | undefined): boolean {
  if (!secret || given === null) return false
  const asked = new TextEncoder().encode(given)
  const expected = new TextEncoder().encode(secret)
  let differ = asked.length ^ expected.length
  for (let i = 0; i < expected.length; i += 1) differ |= (asked[i] ?? 0) ^ expected[i]!
  return differ === 0
}

function within(check: () => Promise<void>, ms: number): Promise<void> {
  let timer: ReturnType<typeof setTimeout> | undefined
  const late = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error('The check took too long.')), ms)
  })
  return Promise.race([Promise.resolve().then(check), late]).finally(() => clearTimeout(timer))
}

/** Every check at once, each within its limit; a failure is logged by its name and code only. */
export async function runHealthChecks(checks: HealthChecks, timeoutMs = HEALTH_CHECK_MS): Promise<Record<HealthPart, HealthState>> {
  const states = await Promise.all(
    HEALTH_PARTS.map(async (part): Promise<HealthState> => {
      try {
        await within(checks[part], timeoutMs)
        return 'ok'
      } catch (error) {
        logFailure(`health-${part}`, error)
        return 'failed'
      }
    }),
  )
  return Object.fromEntries(HEALTH_PARTS.map((part, index) => [part, states[index]!])) as Record<HealthPart, HealthState>
}

/** The checks' answer, or `null` (the Worker's own 404) for anything but a GET with the right key. */
export async function handleHealthRequest(request: Request, url: URL, deps: HealthRouteDeps): Promise<Response | null> {
  if (request.method !== 'GET' || url.pathname !== '/health') return null
  if (!keyMatches(url.searchParams.get('key'), deps.secret)) return null
  const checks = await runHealthChecks(deps.checks, deps.timeoutMs)
  const ok = HEALTH_PARTS.every((part) => checks[part] === 'ok')
  const answer: HealthAnswer = { ok, checks, at: deps.nowMs() }
  return jsonResponse(answer, ok ? 200 : 503)
}

// ---------------------------------------------------------------------------
// The checks over the bindings
// ---------------------------------------------------------------------------

/** The one call each bucket's check makes. */
export interface HeadBucket {
  head(key: string): Promise<unknown>
}

export interface HealthBindings {
  db: D1Database
  rooms: { idFromName(name: string): unknown; get(id: unknown): { fetch(request: Request): Promise<Response> } }
  history: HeadBucket
  pages: HeadBucket
}

export function bindingHealthChecks(bindings: HealthBindings, nowMs: () => number): HealthChecks {
  const { db, rooms, history, pages } = bindings
  return {
    async d1() {
      await db.prepare('SELECT 1 FROM "user" LIMIT 1').first()
      await db
        .prepare('INSERT INTO service_check (id, at) VALUES (1, ?) ON CONFLICT (id) DO UPDATE SET at = excluded.at')
        .bind(nowMs())
        .run()
    },
    async object() {
      const response = await rooms.get(rooms.idFromName(SERVICE_CHECK_NAME)).fetch(new Request(PROJECT_HEALTH_URL))
      if (!response.ok) throw Object.assign(new Error('The object did not answer.'), { code: `HTTP_${response.status}` })
    },
    async history() {
      await history.head(SERVICE_CHECK_NAME)
    },
    async pages() {
      await pages.head(SERVICE_CHECK_NAME)
    },
  }
}
