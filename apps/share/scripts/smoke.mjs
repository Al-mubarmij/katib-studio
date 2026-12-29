#!/usr/bin/env node
/**
 * A live smoke check against a running project server (`apps/share`) — NOT part of
 * `pnpm test`, and not run by the unit that wrote it. Plain Node, its own `fetch` and
 * `node:http(s)` only, no dependency. Run it against `wrangler dev` (or a real deploy):
 *
 *   node apps/share/scripts/smoke.mjs [baseUrl] [origin]
 *
 * `baseUrl` defaults to ws://localhost:8787, `origin` to http://localhost:5175 — the server
 * `pnpm --filter @katib/share dev` runs, which allows that origin by its own `--var`
 * (wrangler.jsonc's deployed list is the studio's origin only, ADR 0254). A `ws://` or `wss://` base is read
 * as the same server over `http://` or `https://`, so the deploy line CLAUDE.md names,
 * `smoke.mjs wss://share.katibstudio.com https://app.katibstudio.com`, runs unchanged.
 *
 * Until S-10 (ADR 0236 §3) this smoked the co-writing link's relay, which S-10 removed. It
 * now checks the project server the studio talks to:
 *  - the switch (`GET /api/switch`) answers the studio's origin with credentials, and
 *    refuses a site that is not on the list;
 *  - a socket to a shared project is refused to someone who is not signed in, and the
 *    relay's old address answers as any unknown one does;
 *  - a studio too old for the server (`?protocol=0`) gets a socket closed at once with 4426
 *    (G-1, ADR 0240 §1), before any sign-in is read;
 *  - the reader's link's routes still answer.
 * Nothing here signs in, creates a project or leaves anything on the server.
 *
 * Exit code 0 only if every check passes, 1 otherwise. Output is plain lines, one check
 * per line.
 */

import { randomUUID } from 'node:crypto'
import http from 'node:http'
import https from 'node:https'

const baseArg = process.argv[2] ?? 'ws://localhost:8787'
const origin = process.argv[3] ?? 'http://localhost:5175'
const baseUrl = baseArg.replace(/^ws(s?):\/\//, 'http$1://').replace(/\/+$/, '')

/** A site that is never on the server's list of origins. */
const UNLISTED_ORIGIN = 'https://unlisted.example'

/** The protocol the studio speaks, `SHARED_PROJECT_PROTOCOL` in `@katib/core/sharedProject`
 *  (G-1). Plain Node cannot import it; `smokeScript.test.ts` keeps the two equal. */
const PROTOCOL = 13

let failed = false

function ok(label) {
  console.log(`ok - ${label}`)
}

function bad(label, detail) {
  failed = true
  console.log(`not ok - ${label}${detail ? `: ${detail}` : ''}`)
}

function check(label, condition, detail) {
  if (condition) ok(label)
  else bad(label, detail)
}

/**
 * The status the server answers a WebSocket upgrade with, read from the raw HTTP exchange:
 * `101` if it upgraded, otherwise the refusal's own status. `fetch` cannot send an
 * `Upgrade` header, and a WebSocket client hides the status of a refused handshake.
 */
function upgradeStatus(url, headers) {
  const target = new URL(url)
  const client = target.protocol === 'https:' ? https : http
  return new Promise((resolve, reject) => {
    const request = client.request(target, {
      method: 'GET',
      headers: {
        Connection: 'Upgrade',
        Upgrade: 'websocket',
        'Sec-WebSocket-Version': '13',
        'Sec-WebSocket-Key': Buffer.from(randomUUID().slice(0, 16)).toString('base64'),
        ...headers,
      },
      timeout: 10_000,
    })
    request.on('upgrade', (response, socket) => {
      socket.destroy()
      resolve(response.statusCode ?? 101)
    })
    request.on('response', (response) => {
      response.resume()
      resolve(response.statusCode ?? 0)
    })
    request.on('timeout', () => request.destroy(new Error('timed out waiting for an answer')))
    request.on('error', reject)
    request.end()
  })
}

/**
 * The close code a socket gets straight after its upgrade, read from the raw exchange: the first
 * frame the server sends, a close frame (opcode 8) whose first two bytes are the code (RFC 6455
 * §5.5.1). `null` when the server did not upgrade, or sent anything else first.
 */
function closeCodeAfterUpgrade(url, headers) {
  const target = new URL(url)
  const client = target.protocol === 'https:' ? https : http
  return new Promise((resolve, reject) => {
    const request = client.request(target, {
      method: 'GET',
      headers: {
        Connection: 'Upgrade',
        Upgrade: 'websocket',
        'Sec-WebSocket-Version': '13',
        'Sec-WebSocket-Key': Buffer.from(randomUUID().slice(0, 16)).toString('base64'),
        ...headers,
      },
      timeout: 10_000,
    })
    request.on('upgrade', (_response, socket, head) => {
      let bytes = head
      const read = () => {
        if (bytes.length < 2) return false
        const opcode = bytes[0] & 0x0f
        socket.destroy()
        resolve(opcode === 8 && bytes.length >= 4 ? bytes.readUInt16BE(2) : null)
        return true
      }
      if (read()) return
      socket.on('data', (chunk) => {
        bytes = Buffer.concat([bytes, chunk])
        read()
      })
      socket.setTimeout(10_000, () => {
        socket.destroy()
        resolve(null)
      })
    })
    request.on('response', (response) => {
      response.resume()
      resolve(null)
    })
    request.on('timeout', () => request.destroy(new Error('timed out waiting for an answer')))
    request.on('error', reject)
    request.end()
  })
}

async function main() {
  // 0. The server answers at all.
  const health = await fetch(`${baseUrl}/health`)
  check('the server answers /health', health.status === 200, `status ${health.status}`)
  // ADR 0254: every answer of this server says HTTPS only and takes no guess at a type.
  check(
    'the server answers with Strict-Transport-Security and nosniff',
    /max-age=\d+/.test(health.headers.get('Strict-Transport-Security') ?? '') && health.headers.get('X-Content-Type-Options') === 'nosniff',
    `Strict-Transport-Security: ${health.headers.get('Strict-Transport-Security')}; X-Content-Type-Options: ${health.headers.get('X-Content-Type-Options')}`,
  )

  // 1. The switch answers the studio's origin with credentials, as the studio calls it
  //    (`credentials: "include"`, S-4), and says whether sign-in is open and Google offered.
  const switchResponse = await fetch(`${baseUrl}/api/switch`, { headers: { Origin: origin } })
  const switchBody = await switchResponse.json().catch(() => null)
  check('the switch answers 200', switchResponse.status === 200, `status ${switchResponse.status}`)
  check(
    'the switch says whether sign-in is open and whether Google is offered',
    (switchBody?.signIn === 'open' || switchBody?.signIn === 'allow-list') && typeof switchBody?.google === 'boolean',
    JSON.stringify(switchBody),
  )
  check(
    "the switch names the studio's origin, never a wildcard",
    switchResponse.headers.get('Access-Control-Allow-Origin') === origin,
    `Access-Control-Allow-Origin: ${switchResponse.headers.get('Access-Control-Allow-Origin')}`,
  )
  check(
    'the switch allows credentials',
    switchResponse.headers.get('Access-Control-Allow-Credentials') === 'true',
    `Access-Control-Allow-Credentials: ${switchResponse.headers.get('Access-Control-Allow-Credentials')}`,
  )
  const unlisted = await fetch(`${baseUrl}/api/switch`, { headers: { Origin: UNLISTED_ORIGIN } })
  check('the switch refuses a site that is not on the list', unlisted.status === 403, `status ${unlisted.status}`)

  // 2. A socket to a shared project is refused to someone who is not signed in: no cookie,
  //    no socket (S-3). 401 is "sign in"; 503 would mean sign-in is not configured at all.
  //    It says the studio's protocol, so the protocol's own answer does not come first; a
  //    server not yet on it would close the socket instead (4503).
  const projectSocket = await upgradeStatus(`${baseUrl}/api/projects/${randomUUID()}/live?protocol=${PROTOCOL}`, { Origin: origin })
  check('a socket to a project is refused without a sign-in (401)', projectSocket === 401, `status ${projectSocket}`)
  const unlistedSocket = await upgradeStatus(`${baseUrl}/api/projects/${randomUUID()}/live`, { Origin: UNLISTED_ORIGIN })
  check('a socket to a project is refused to a site not on the list (403)', unlistedSocket === 403, `status ${unlistedSocket}`)
  // G-1: a studio older than the server serves is let in only to hear why, as a close code.
  const tooOld = await closeCodeAfterUpgrade(`${baseUrl}/api/projects/${randomUUID()}/live?protocol=0`, { Origin: origin })
  check('a socket from a studio too old for the server closes at once with 4426', tooOld === 4426, `close code ${tooOld}`)
  const oldRelay = await upgradeStatus(`${baseUrl}/live/${'A'.repeat(22)}`, { Origin: origin })
  check("the co-writing relay's old address answers as any unknown address (404)", oldRelay === 404, `status ${oldRelay}`)

  // 3. The reader's link's routes still answer (L-1): its preflight, and a page that was
  //    never issued. `smoke-pages.mjs` walks the whole link.
  const preflight = await fetch(`${baseUrl}/api/pages`, { method: 'OPTIONS', headers: { Origin: origin } })
  check("the reader's link answers its preflight (204)", preflight.status === 204, `status ${preflight.status}`)
  const neverIssued = await fetch(`${baseUrl}/p/${randomUUID()}`)
  check("the reader's link answers a page never issued (404)", neverIssued.status === 404, `status ${neverIssued.status}`)
}

main()
  .catch((error) => {
    failed = true
    console.log(`not ok - the smoke run itself failed: ${error.stack ?? error.message}`)
  })
  .finally(() => {
    process.exit(failed ? 1 : 0)
  })
