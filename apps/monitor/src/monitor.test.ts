/**
 * The monitor (G-3, ADR 0240 §2): the two-in-a-row rule, one email per change of state, what
 * counts as a failure, and the email's words, over fakes for the fetch, the clock, the stored
 * state and the sender.
 */

import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  alertFor,
  APP_TITLE,
  CHECK_TIMEOUT_MS,
  duration,
  NO_ANSWER,
  NO_KEY,
  readState,
  runMonitor,
  SITE_TITLE,
  targets,
  utc,
  type Alert,
  type HttpAnswer,
  type MonitorDeps,
  type TargetId,
} from './monitor'

const SERVER = 'https://share.katibstudio.com/health'
const KEY = 'health-key-for-tests-5d1c'
const AT = Date.UTC(2026, 8, 25, 14, 5)
const FIVE_MINUTES = 5 * 60_000

const healthy = (): HttpAnswer => ({ status: 200, body: JSON.stringify({ ok: true, checks: { d1: 'ok', object: 'ok', history: 'ok', pages: 'ok' }, at: AT }) })
const page = (title: string): HttpAnswer => ({ status: 200, body: `<!doctype html><html><head><title>${title}</title></head><body></body></html>` })
const failing = (parts: Record<string, 'ok' | 'failed'>): HttpAnswer => ({
  status: 503,
  body: JSON.stringify({ ok: false, checks: { d1: 'ok', object: 'ok', history: 'ok', pages: 'ok', ...parts }, at: AT }),
})

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

class Harness {
  now = AT
  stored: string | null = null
  sent: Alert[] = []
  asked: { url: string; headers: Record<string, string> }[] = []
  sendFails = false
  healthKey: string | undefined = KEY
  answers: Record<TargetId, () => Promise<HttpAnswer>> = {
    server: async () => healthy(),
    app: async () => page(APP_TITLE),
    site: async () => page(SITE_TITLE),
  }

  constructor() {
    vi.spyOn(console, 'error').mockImplementation(() => {})
  }

  deps(): MonitorDeps {
    return {
      targets: targets(SERVER),
      healthKey: this.healthKey,
      http: {
        get: (url, headers) => {
          this.asked.push({ url, headers })
          const id: TargetId = url.startsWith(SERVER) ? 'server' : url.startsWith('https://app.') ? 'app' : 'site'
          return this.answers[id]()
        },
      },
      state: {
        get: async () => this.stored,
        put: async (value) => {
          this.stored = value
        },
      },
      alerts: {
        send: async (alert) => {
          if (this.sendFails) throw Object.assign(new Error('refused hello@katibstudio.com'), { code: 'E_DAILY_LIMIT_EXCEEDED' })
          this.sent.push(alert)
        },
      },
      nowMs: () => this.now,
    }
  }

  /** One run, five minutes after the last. */
  async run() {
    const state = await runMonitor(this.deps())
    this.now += FIVE_MINUTES
    return state
  }

  serverAnswers(answer: HttpAnswer | Error) {
    this.answers.server = async () => {
      if (answer instanceof Error) throw answer
      return answer
    }
  }
}

describe('the two-in-a-row rule', () => {
  it('one failure sends nothing; two in a row send one email; a third sends nothing', async () => {
    const harness = new Harness()
    await harness.run()
    harness.serverAnswers(failing({ d1: 'failed' }))
    await harness.run()
    expect(harness.sent).toEqual([])
    await harness.run()
    expect(harness.sent.map((alert) => alert.subject)).toEqual(['Katib Studio\'s server is not answering'])
    await harness.run()
    await harness.run()
    expect(harness.sent).toHaveLength(1)
  })

  it('one good check after a down sends the recovery email, once', async () => {
    const harness = new Harness()
    harness.serverAnswers(failing({ history: 'failed' }))
    await harness.run()
    await harness.run()
    harness.serverAnswers(healthy())
    await harness.run()
    await harness.run()
    expect(harness.sent.map((alert) => alert.subject)).toEqual([
      'Katib Studio\'s server is not answering',
      'Katib Studio\'s server is answering again',
    ])
  })

  it('a failure between two good checks sends nothing, and the count starts again', async () => {
    const harness = new Harness()
    harness.serverAnswers(failing({ d1: 'failed' }))
    await harness.run()
    harness.serverAnswers(healthy())
    await harness.run()
    harness.serverAnswers(failing({ d1: 'failed' }))
    await harness.run()
    expect(harness.sent).toEqual([])
    expect(readState(harness.stored).server).toMatchObject({ down: false, failures: 1 })
  })

  it('keeps each target apart, with an email for each that goes down', async () => {
    const harness = new Harness()
    harness.answers.app = async () => ({ status: 502, body: 'Bad gateway' })
    harness.answers.site = async () => page('Something else')
    await harness.run()
    await harness.run()
    expect(harness.sent.map((alert) => alert.subject)).toEqual([
      'Katib Studio\'s app is not answering',
      'Katib Studio\'s website is not answering',
    ])
    expect(readState(harness.stored).server).toEqual({ down: false, failures: 0, since: null, failed: [] })
  })
})

describe('what counts as a failure', () => {
  it('a 200 with ok: false', async () => {
    const harness = new Harness()
    harness.serverAnswers({ status: 200, body: JSON.stringify({ ok: false, checks: { d1: 'ok', object: 'failed', history: 'ok', pages: 'ok' } }) })
    await harness.run()
    await harness.run()
    expect(harness.sent[0]!.text).toContain('What failed: a project\n')
  })

  it('a check that has no answer within 10 seconds', async () => {
    vi.useFakeTimers()
    const harness = new Harness()
    harness.answers.server = () => new Promise<HttpAnswer>(() => {})
    for (let run = 0; run < 2; run += 1) {
      const running = harness.run()
      await vi.advanceTimersByTimeAsync(CHECK_TIMEOUT_MS)
      await running
    }
    expect(harness.sent).toHaveLength(1)
    expect(harness.sent[0]!.text).toContain(`What failed: ${NO_ANSWER}\n`)
  })

  it('no answer at all, an error page, and a server without its key', async () => {
    const harness = new Harness()
    harness.serverAnswers(new TypeError('fetch failed'))
    await harness.run()
    expect(readState(harness.stored).server.failed).toEqual([NO_ANSWER])
    harness.serverAnswers({ status: 500, body: '<html>Worker threw exception</html>' })
    await harness.run()
    expect(readState(harness.stored).server.failed).toEqual(['HTTP 500'])
    harness.healthKey = undefined
    await harness.run()
    expect(readState(harness.stored).server.failed).toEqual([NO_KEY])
  })

  it('a page that answers 200 without its title', async () => {
    const harness = new Harness()
    harness.answers.app = async () => ({ status: 200, body: '<html><title>Just a moment...</title></html>' })
    await harness.run()
    expect(readState(harness.stored).app.failed).toEqual([`a page without the title "${APP_TITLE}"`])
  })
})

describe('the requests', () => {
  it('carry the key to the server only, and ask each page in English', async () => {
    const harness = new Harness()
    await harness.run()
    expect(harness.asked.map((ask) => ask.url).sort()).toEqual(['https://app.katibstudio.com/', 'https://katibstudio.com/', `${SERVER}?key=${KEY}`])
    for (const ask of harness.asked) expect(ask.headers['Accept-Language']).toBe('en')
  })
})

describe('the email', () => {
  it('says when, how long and which parts failed, where the logs are, and never the key', async () => {
    const harness = new Harness()
    harness.serverAnswers(failing({ d1: 'failed', history: 'failed', pages: 'failed' }))
    await harness.run()
    await harness.run()
    expect(harness.sent[0]).toEqual({
      subject: 'Katib Studio\'s server is not answering',
      text: [
        'Failing since: 2026-09-25 14:05 UTC (5 minutes)',
        'What failed: D1, history storage and pages storage',
        `Address checked: ${SERVER}`,
        'Workers Logs: dashboard, Workers, katib-share, Logs',
        '',
      ].join('\n'),
    })
    harness.serverAnswers(healthy())
    harness.now += 4 * FIVE_MINUTES
    await harness.run()
    expect(harness.sent[1]).toEqual({
      subject: 'Katib Studio\'s server is answering again',
      text: [
        'Down from: 2026-09-25 14:05 UTC to 2026-09-25 14:35 UTC (30 minutes)',
        'What had failed: D1, history storage and pages storage',
        `Address checked: ${SERVER}`,
        'Workers Logs: dashboard, Workers, katib-share, Logs',
        '',
      ].join('\n'),
    })
    expect(JSON.stringify(harness.sent)).not.toContain(KEY)
  })

  it('leaves the query out of the address it names', () => {
    const [server] = targets(`${SERVER}?key=${KEY}`)
    const state = { down: true, failures: 2, since: AT, failed: ['D1'] }
    expect(alertFor(server!, 'down', state, state, AT + FIVE_MINUTES).text).not.toContain(KEY)
  })

  it('names the app without a logs line, and the site with its own', async () => {
    const harness = new Harness()
    harness.answers.app = async () => ({ status: 503, body: '' })
    harness.answers.site = async () => ({ status: 503, body: '' })
    await harness.run()
    await harness.run()
    expect(harness.sent[0]!.text).not.toContain('Workers Logs')
    expect(harness.sent[1]!.text).toContain('Workers Logs: dashboard, Workers, katib-web, Logs')
  })

  it('reads times in UTC and lengths in minutes and hours', () => {
    expect(utc(AT)).toBe('2026-09-25 14:05 UTC')
    expect(duration(60_000)).toBe('1 minute')
    expect(duration(FIVE_MINUTES)).toBe('5 minutes')
    expect(duration(60 * 60_000)).toBe('1 hour')
    expect(duration(130 * 60_000)).toBe('2 hours 10 minutes')
  })
})

describe('an email that cannot be sent', () => {
  it('is tried again next run, down and up alike, and logged without the address', async () => {
    const harness = new Harness()
    harness.serverAnswers(failing({ d1: 'failed' }))
    harness.sendFails = true
    await harness.run()
    await harness.run()
    expect(readState(harness.stored).server).toMatchObject({ down: false, failures: 2 })
    harness.sendFails = false
    await harness.run()
    expect(harness.sent.map((alert) => alert.subject)).toEqual(['Katib Studio\'s server is not answering'])

    harness.serverAnswers(healthy())
    harness.sendFails = true
    await harness.run()
    expect(readState(harness.stored).server.down).toBe(true)
    harness.sendFails = false
    await harness.run()
    expect(harness.sent.map((alert) => alert.subject)).toEqual([
      'Katib Studio\'s server is not answering',
      'Katib Studio\'s server is answering again',
    ])
    const logged = JSON.stringify(vi.mocked(console.error).mock.calls)
    expect(logged).toContain('E_DAILY_LIMIT_EXCEEDED')
    expect(logged).not.toContain('@')
    expect(logged).not.toContain(KEY)
  })
})

describe('the stored state', () => {
  it('starts every target answering when nothing, or nothing readable, is kept', () => {
    const answering = { down: false, failures: 0, since: null, failed: [] }
    expect(readState(null)).toEqual({ server: answering, app: answering, site: answering })
    expect(readState('not json')).toEqual({ server: answering, app: answering, site: answering })
    expect(readState(JSON.stringify({ server: { down: 'yes' } })).server).toEqual(answering)
  })

  it('is one key, written every run', async () => {
    const harness = new Harness()
    await harness.run()
    expect(JSON.parse(harness.stored!)).toEqual(readState(harness.stored))
  })
})
