/**
 * katib-monitor (G-3, ADR 0240 §2): every 5 minutes it checks the server, the app and the site,
 * and emails hello@katibstudio.com once when one goes down and once when it comes back.
 *
 * What it cannot see: it runs on Cloudflare, so an outage of Cloudflare itself takes it down with
 * the server, and the backstop is Cloudflare's own Incident Alerts, which the owner turns on in
 * the dashboard. It sends through the same Email Service as the server, so when the studio's own
 * sending is what failed (an unverified sender, `E_DAILY_LIMIT_EXCEEDED`) the alert fails with it,
 * and what is left is this Worker's line in Workers Logs and its Cron Events list.
 *
 * This file is the thin adapter, `apps/share/src/index.ts`'s way: the real `fetch`, KV and
 * `send_email` binding onto `runMonitor` (`monitor.ts`), which knows nothing about Cloudflare.
 * The binding's call is the server's (`apps/share/src/email.ts`, checked against Cloudflare's
 * page on 2026-09-23): `send({ from, to, subject, text, html })`, throwing an `Error` with a
 * `.code` when it fails.
 */

import { ALERT_FROM, ALERT_TO, CHECK_TIMEOUT_MS, runMonitor, STATE_KEY, targets, type Alert, type MonitorDeps } from './monitor'

/** The one call this Worker makes on the `send_email` binding. */
export interface AlertBinding {
  send(message: { from: { name: string; email: string }; to: string; subject: string; text: string; html: string }): Promise<unknown>
}

/** The two calls it makes on its KV namespace. */
export interface StateNamespace {
  get(key: string): Promise<string | null>
  put(key: string, value: string): Promise<void>
}

export interface Env {
  /** The server's deep check, `https://share.katibstudio.com/health` (`wrangler.jsonc`). */
  TARGET: string
  /** A secret, the same value as the server's. */
  HEALTH_KEY?: string
  MONITOR_STATE: StateNamespace
  ALERT: AlertBinding
}

function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

/** The alert as plain text, and the same lines as HTML, the two parts the server's emails carry. */
function alertMessage(alert: Alert) {
  const html = alert.text.trimEnd().split('\n').map((line) => `<p>${escapeHtml(line)}</p>`).join('\n')
  return { from: { ...ALERT_FROM }, to: ALERT_TO, subject: alert.subject, text: alert.text, html }
}

export function monitorDeps(env: Env): MonitorDeps {
  return {
    targets: targets(env.TARGET),
    healthKey: env.HEALTH_KEY,
    http: {
      async get(url, headers) {
        const response = await fetch(url, { headers, redirect: 'follow', signal: AbortSignal.timeout(CHECK_TIMEOUT_MS) })
        return { status: response.status, body: await response.text() }
      },
    },
    state: {
      get: () => env.MONITOR_STATE.get(STATE_KEY),
      put: (value) => env.MONITOR_STATE.put(STATE_KEY, value),
    },
    alerts: {
      async send(alert) {
        await env.ALERT.send(alertMessage(alert))
      },
    },
    nowMs: () => Date.now(),
  }
}

export default {
  async scheduled(_controller: ScheduledController, env: Env): Promise<void> {
    await runMonitor(monitorDeps(env))
  },
}
