/**
 * The Worker's own wiring (G-3, ADR 0240 §2): `scheduled` reaches `runMonitor` over the real
 * `fetch` (stubbed here), KV and the `send_email` binding; the deploy config binds the alert to
 * one address and gives the Worker no way in but its Cron Trigger; and the pages' known titles
 * are still the ones the app and the site serve, so a change of title fails here and never
 * sends a false alert.
 */

import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import worker, { monitorDeps, type AlertBinding, type Env, type StateNamespace } from './index'
import { ALERT_FROM, ALERT_TO, APP_TITLE, SITE_TITLE, STATE_KEY } from './monitor'

const ROOT = join(import.meta.dirname, '..', '..', '..')
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8')
const KEY = 'health-key-for-tests-5d1c'
const TARGET = 'https://share.katibstudio.com/health'

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

function fakeEnv(overrides: Partial<Env> = {}) {
  const kept = new Map<string, string>()
  const sent: Parameters<AlertBinding['send']>[0][] = []
  const kv: StateNamespace = {
    get: async (key) => kept.get(key) ?? null,
    put: async (key, value) => void kept.set(key, value),
  }
  const alert: AlertBinding = { send: async (message) => void sent.push(message) }
  const env: Env = { TARGET, HEALTH_KEY: KEY, MONITOR_STATE: kv, ALERT: alert, ...overrides }
  return { env, kept, sent }
}

function stubFetch(answer: (url: string) => Response) {
  const asked: { url: string; init: RequestInit | undefined }[] = []
  vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
    asked.push({ url, init })
    return answer(url)
  })
  return asked
}

const controller = { scheduledTime: 0, cron: '*/5 * * * *', noRetry: () => {} } as ScheduledController

describe('scheduled', () => {
  it('fetches the server with its key and each page, following redirects with a time limit, and keeps one key', async () => {
    const asked = stubFetch((url) =>
      url.startsWith(TARGET)
        ? new Response(JSON.stringify({ ok: true, checks: {}, at: 0 }), { status: 200 })
        : new Response(`<title>${url.startsWith('https://app.') ? APP_TITLE : SITE_TITLE}</title>`, { status: 200 }),
    )
    const { env, kept, sent } = fakeEnv()
    await worker.scheduled(controller, env)
    expect(asked.map((ask) => ask.url).sort()).toEqual(['https://app.katibstudio.com/', 'https://katibstudio.com/', `${TARGET}?key=${KEY}`])
    for (const ask of asked) {
      expect(ask.init?.redirect).toBe('follow')
      expect(ask.init?.signal).toBeInstanceOf(AbortSignal)
    }
    expect([...kept.keys()]).toEqual([STATE_KEY])
    expect(sent).toEqual([])
  })

  it('sends the alert from the server\'s sender to hello@ alone, as text and as the same lines in HTML', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    stubFetch(() => new Response('Not found.', { status: 404 }))
    const { env, sent } = fakeEnv()
    await worker.scheduled(controller, env)
    await worker.scheduled(controller, env)
    expect(sent.map((message) => message.subject)).toEqual([
      'Katib Studio\'s server is not answering',
      'Katib Studio\'s app is not answering',
      'Katib Studio\'s website is not answering',
    ])
    for (const message of sent) {
      expect(message.from).toEqual(ALERT_FROM)
      expect(message.to).toBe('hello@katibstudio.com')
      expect(message.text).not.toContain(KEY)
      expect(message.html).not.toContain(KEY)
    }
    expect(sent[0]!.text).toContain('What failed: HTTP 404\n')
    expect(sent[0]!.html).toContain('<p>What failed: HTTP 404</p>')
    expect(sent[1]!.text).toContain('Address checked: https://app.katibstudio.com/')
  })

  it('escapes the HTML part', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    stubFetch((url) => (url.startsWith(TARGET) ? new Response(JSON.stringify({ ok: true }), { status: 200 }) : new Response('<title>x</title>', { status: 200 })))
    const { env, sent } = fakeEnv()
    await worker.scheduled(controller, env)
    await worker.scheduled(controller, env)
    expect(sent[0]!.html).toContain('the title &quot;Katib Studio&quot;')
    expect(sent[0]!.html).not.toContain('"Katib Studio"')
  })

  it('reads the key from HEALTH_KEY and the server\'s address from TARGET', () => {
    const { env } = fakeEnv({ TARGET: 'https://share.katibstudio.com/nothing-here' })
    const deps = monitorDeps(env)
    expect(deps.healthKey).toBe(KEY)
    expect(deps.targets[0]!.url).toBe('https://share.katibstudio.com/nothing-here')
  })
})

describe('wrangler.jsonc', () => {
  const config = read('apps/monitor/wrangler.jsonc')
  const uncommented = config
    .split('\n')
    .filter((line) => !line.trimStart().startsWith('//'))
    .join('\n')

  it('runs every 5 minutes, with Workers Logs on', () => {
    expect(uncommented).toMatch(/"crons":\s*\["\*\/5 \* \* \* \*"\]/)
    expect(uncommented).toMatch(/"observability":\s*\{\s*"enabled":\s*true\s*\}/)
  })

  it('binds the alert to the one address the monitor sends to', () => {
    expect(uncommented).toContain(`{ "name": "ALERT", "destination_address": "${ALERT_TO}" }`)
    expect(ALERT_TO).toBe('hello@katibstudio.com')
  })

  it('has no way in from outside: no routes and no workers.dev address', () => {
    expect(uncommented).not.toContain('"routes"')
    expect(uncommented).toMatch(/"workers_dev":\s*false/)
  })

  it('keeps its state in MONITOR_STATE, and the server\'s address in TARGET, with no key written here', () => {
    expect(uncommented).toMatch(/"binding":\s*"MONITOR_STATE"/)
    expect(uncommented).toContain(`"TARGET": "${TARGET}"`)
    expect(uncommented).not.toContain('HEALTH_KEY')
  })
})

describe('the pages\' known titles', () => {
  it('are the app\'s title in apps/studio/index.html', () => {
    expect(read('apps/studio/index.html')).toContain(`<title>${APP_TITLE}</title>`)
  })

  it('are the site\'s English home page title, as apps/web builds it', () => {
    expect(read('apps/web/src/layouts/Base.astro')).toContain("route === '' ? `${t.siteName} — a bilingual writing studio`")
    expect(read('apps/web/src/i18n/ui.ts')).toContain("siteName: 'Katib Studio',")
    expect(SITE_TITLE).toBe('Katib Studio — a bilingual writing studio')
  })
})
