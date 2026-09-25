/**
 * The monitor's logic (G-3; ADR 0240 §2), with the fetch, the clock, the stored state and the
 * email behind small interfaces, as `apps/share` keeps its cores, so plain `vitest` runs it.
 * `index.ts` is the Worker that builds these over the real bindings.
 *
 * Each run checks three targets at once, each within `CHECK_TIMEOUT_MS`:
 *
 *  - the server: `TARGET?key=<HEALTH_KEY>`, which answers `{ ok, checks, at }`
 *    (`apps/share/src/healthRoutes.ts`); good only as a 200 with `ok: true`;
 *  - the app and the site: a 200 whose page holds its known `<title>`, the pattern's "Checking
 *    the content of the response to detect errors, even when the status code is 200".
 *
 * A target is down after `FAILURES_FOR_DOWN` failed checks in a row and up after one good one.
 * One email goes when it goes down and one when it comes back, nothing in between: the SRE book's
 * "Every page should be actionable". An email that cannot be sent leaves the state as it was, so
 * the next run tries it again.
 */

/** A check's limit, the fetch included. */
export const CHECK_TIMEOUT_MS = 10_000

/** Failed checks in a row before a target is down. */
export const FAILURES_FOR_DOWN = 2

/** The one key the monitor keeps in `MONITOR_STATE`. */
export const STATE_KEY = 'state'

/** Where the alerts go: the only address the `ALERT` binding can send to (`wrangler.jsonc`). */
export const ALERT_TO = 'hello@katibstudio.com'

/** The server's own sender (`apps/share/wrangler.jsonc`, `EMAIL_FROM`). */
export const ALERT_FROM = { name: 'Katib Studio', email: 'no-reply@katibstudio.com' } as const

export type TargetId = 'server' | 'app' | 'site'

export interface Target {
  id: TargetId
  /** How the email names it: "Katib Studio's server is not answering". */
  name: string
  url: string
  kind: 'health' | 'page'
  /** A page's known title: its `<title>` holds exactly this. */
  title?: string
  /** Where its Workers Logs are, when it has them. */
  logs?: string
}

/** The app's title, `apps/studio/index.html`. */
export const APP_TITLE = 'Katib Studio'

/** The site's English home page's title, `apps/web/src/layouts/Base.astro` for the route `''`. */
export const SITE_TITLE = 'Katib Studio — a bilingual writing studio'

export function targets(serverUrl: string): Target[] {
  return [
    { id: 'server', name: 'server', url: serverUrl, kind: 'health', logs: 'Workers Logs: dashboard, Workers, katib-share, Logs' },
    { id: 'app', name: 'app', url: 'https://app.katibstudio.com/', kind: 'page', title: APP_TITLE },
    { id: 'site', name: 'website', url: 'https://katibstudio.com/', kind: 'page', title: SITE_TITLE, logs: 'Workers Logs: dashboard, Workers, katib-web, Logs' },
  ]
}

// ---------------------------------------------------------------------------
// The interfaces
// ---------------------------------------------------------------------------

export interface HttpAnswer {
  status: number
  body: string
}

export interface Http {
  /** Throws when there is no answer. */
  get(url: string, headers: Record<string, string>): Promise<HttpAnswer>
}

export interface StateStore {
  get(): Promise<string | null>
  put(value: string): Promise<void>
}

export interface Alert {
  subject: string
  text: string
}

export interface AlertSender {
  send(alert: Alert): Promise<void>
}

export interface MonitorDeps {
  targets: readonly Target[]
  /** `HEALTH_KEY`; without it the server's check fails and says so. */
  healthKey: string | undefined
  http: Http
  state: StateStore
  alerts: AlertSender
  nowMs(): number
  /** `CHECK_TIMEOUT_MS` unless a test gives another. */
  timeoutMs?: number
}

// ---------------------------------------------------------------------------
// One check
// ---------------------------------------------------------------------------

export type CheckResult = { ok: true } | { ok: false; failed: string[] }

/** The server's parts, as the email names them. */
const PART_NAMES: Record<string, string> = {
  d1: 'D1',
  object: 'a project',
  history: 'history storage',
  pages: 'pages storage',
}

export const NO_ANSWER = 'no answer at all'
export const NO_KEY = 'the monitor has no HEALTH_KEY'

function within<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined
  const late = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error('The check took too long.')), ms)
  })
  return Promise.race([promise, late]).finally(() => clearTimeout(timer))
}

/** What the server's answer says: good only as a 200 with `ok: true`. */
export function readHealth(answer: HttpAnswer): CheckResult {
  let body: unknown = null
  try {
    body = JSON.parse(answer.body)
  } catch {
    body = null
  }
  const reading = typeof body === 'object' && body !== null ? (body as { ok?: unknown; checks?: unknown }) : null
  if (answer.status === 200 && reading?.ok === true) return { ok: true }
  const checks = typeof reading?.checks === 'object' && reading.checks !== null ? (reading.checks as Record<string, unknown>) : {}
  const failed = Object.keys(PART_NAMES).filter((part) => checks[part] === 'failed').map((part) => PART_NAMES[part]!)
  return { ok: false, failed: failed.length > 0 ? failed : [`HTTP ${answer.status}`] }
}

/** What a page's answer says: good only as a 200 holding its title. */
export function readPage(answer: HttpAnswer, title: string): CheckResult {
  if (answer.status !== 200) return { ok: false, failed: [`HTTP ${answer.status}`] }
  return answer.body.includes(`<title>${title}</title>`) ? { ok: true } : { ok: false, failed: [`a page without the title "${title}"`] }
}

async function check(target: Target, deps: MonitorDeps): Promise<CheckResult> {
  if (target.kind === 'health' && !deps.healthKey) return { ok: false, failed: [NO_KEY] }
  let answer: HttpAnswer
  try {
    let url = target.url
    if (target.kind === 'health') {
      const withKey = new URL(target.url)
      withKey.searchParams.set('key', deps.healthKey!)
      url = withKey.toString()
    }
    answer = await within(deps.http.get(url, { 'Accept-Language': 'en', 'User-Agent': 'katib-monitor' }), deps.timeoutMs ?? CHECK_TIMEOUT_MS)
  } catch {
    return { ok: false, failed: [NO_ANSWER] }
  }
  return target.kind === 'health' ? readHealth(answer) : readPage(answer, target.title ?? '')
}

// ---------------------------------------------------------------------------
// The state, and when to send
// ---------------------------------------------------------------------------

export interface TargetState {
  down: boolean
  /** Failed checks in a row. */
  failures: number
  /** When the first of those failed; `null` while it is answering. */
  since: number | null
  /** What the latest failure named. */
  failed: string[]
}

export type MonitorState = Record<TargetId, TargetState>

const ANSWERING: TargetState = { down: false, failures: 0, since: null, failed: [] }

function readTargetState(value: unknown): TargetState {
  if (typeof value !== 'object' || value === null) return ANSWERING
  const { down, failures, since, failed } = value as Record<string, unknown>
  if (typeof down !== 'boolean' || typeof failures !== 'number' || !(since === null || typeof since === 'number')) return ANSWERING
  return { down, failures, since, failed: Array.isArray(failed) ? failed.filter((item): item is string => typeof item === 'string') : [] }
}

/** The stored state, each target answering when nothing (or nothing readable) is kept. */
export function readState(stored: string | null): MonitorState {
  let parsed: Record<string, unknown> = {}
  try {
    const value: unknown = stored === null ? {} : JSON.parse(stored)
    if (typeof value === 'object' && value !== null) parsed = value as Record<string, unknown>
  } catch {
    parsed = {}
  }
  return { server: readTargetState(parsed.server), app: readTargetState(parsed.app), site: readTargetState(parsed.site) }
}

export type Change = 'down' | 'up'

/** The state after one check, and the change it makes, if any. */
export function nextState(previous: TargetState, result: CheckResult, now: number): { state: TargetState; change: Change | null } {
  if (result.ok) return { state: ANSWERING, change: previous.down ? 'up' : null }
  const failures = previous.failures + 1
  const since = previous.failures === 0 || previous.since === null ? now : previous.since
  const down = previous.down || failures >= FAILURES_FOR_DOWN
  return { state: { down, failures, since, failed: result.failed }, change: down && !previous.down ? 'down' : null }
}

// ---------------------------------------------------------------------------
// The email
// ---------------------------------------------------------------------------

/** `2026-09-25 14:05 UTC`. */
export function utc(ms: number): string {
  const iso = new Date(ms).toISOString()
  return `${iso.slice(0, 10)} ${iso.slice(11, 16)} UTC`
}

/** `5 minutes`, `1 hour 10 minutes`. */
export function duration(ms: number): string {
  const minutes = Math.max(0, Math.round(ms / 60_000))
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  const minutesText = `${rest} ${rest === 1 ? 'minute' : 'minutes'}`
  if (hours === 0) return minutesText
  const hoursText = `${hours} ${hours === 1 ? 'hour' : 'hours'}`
  return rest === 0 ? hoursText : `${hoursText} ${minutesText}`
}

/** `D1`, `D1 and a project`, `D1, a project and history storage`. */
function listed(items: readonly string[]): string {
  if (items.length <= 1) return items[0] ?? NO_ANSWER
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`
}

/** The address without its query, so a key can never reach an email. */
function shownAddress(url: string): string {
  return url.split(/[?#]/)[0]!
}

export function alertFor(target: Target, change: Change, previous: TargetState, state: TargetState, now: number): Alert {
  const lines =
    change === 'down'
      ? [`Failing since: ${utc(state.since ?? now)} (${duration(now - (state.since ?? now))})`, `What failed: ${listed(state.failed)}`]
      : [`Down from: ${utc(previous.since ?? now)} to ${utc(now)} (${duration(now - (previous.since ?? now))})`, `What had failed: ${listed(previous.failed)}`]
  lines.push(`Address checked: ${shownAddress(target.url)}`)
  if (target.logs) lines.push(target.logs)
  return {
    subject: change === 'down' ? `Katib Studio's ${target.name} is not answering` : `Katib Studio's ${target.name} is answering again`,
    text: `${lines.join('\n')}\n`,
  }
}

// ---------------------------------------------------------------------------
// One run
// ---------------------------------------------------------------------------

function errorParts(error: unknown): { name: string; code: string | null } {
  const plain = (value: unknown) => (typeof value === 'string' && /^[A-Za-z0-9_.:-]{1,64}$/.test(value) ? value : 'other')
  const code = typeof error === 'object' && error !== null && 'code' in error ? plain((error as { code: unknown }).code) : null
  return { name: error instanceof Error ? plain(error.name) : typeof error, code }
}

/** Checks every target, sends an email for each change, and keeps the new state. */
export async function runMonitor(deps: MonitorDeps): Promise<MonitorState> {
  const before = readState(await deps.state.get())
  const results = await Promise.all(deps.targets.map((target) => check(target, deps)))
  const now = deps.nowMs()
  const after: MonitorState = { ...before }
  for (const [index, target] of deps.targets.entries()) {
    const previous = before[target.id]
    const result = results[index]!
    if (!result.ok) console.error({ check: target.id, failed: result.failed })
    const { state, change } = nextState(previous, result, now)
    after[target.id] = state
    if (change === null) continue
    try {
      await deps.alerts.send(alertFor(target, change, previous, state, now))
    } catch (error) {
      console.error({ alert: 'not-sent', check: target.id, change, ...errorParts(error) })
      // Tried again next run: still up with its failures counted, or still down as it was.
      after[target.id] = change === 'down' ? { ...state, down: false } : previous
    }
  }
  await deps.state.put(JSON.stringify(after))
  return after
}
