#!/usr/bin/env node
/**
 * A live smoke check against a running relay (T1-1) — NOT part of `pnpm test`,
 * and not run by the unit that wrote it. Plain Node, the global `WebSocket` only,
 * no dependency. Run it against `wrangler dev` (or a real deploy) once that is up:
 *
 *   node apps/share/scripts/smoke.mjs [baseUrl] [origin]
 *
 * `baseUrl` defaults to ws://localhost:8787, `origin` to http://localhost:5175 —
 * both match this repo's `ALLOWED_ORIGINS` default in wrangler.jsonc.
 *
 * Exit code 0 if every check passes, 1 otherwise. Output is plain lines, one
 * check per line.
 */

import { randomBytes } from 'node:crypto'

const baseUrl = process.argv[2] ?? 'ws://localhost:8787'
const origin = process.argv[3] ?? 'http://localhost:5175'

// Mirrors LIVE_SESSION_LIMITS.maxPeople in @katib/core/liveSession — restated,
// not imported: this is a plain, dependency-free Node script (no ts-node/tsx), and
// core's module lives at a `.ts` source path that a bare `node` cannot load.
const MAX_PEOPLE = 5

let failed = false

function ok(label) {
  console.log(`ok - ${label}`)
}

function bad(label, detail) {
  failed = true
  console.log(`not ok - ${label}${detail ? `: ${detail}` : ''}`)
}

// The relay refuses any id that is not 16 bytes of base64url, and any host secret that is
// not 32, so the smoke run makes them the way the studio does.
function randomSessionId() {
  return randomBytes(16).toString('base64url')
}

function randomHostSecret() {
  return randomBytes(32).toString('base64url')
}

function connect(sessionId) {
  const socket = new WebSocket(`${baseUrl}/live/${sessionId}`, { headers: { Origin: origin } })
  socket.binaryType = 'arraybuffer'
  // Every message is queued from the first moment, so a message that lands before the run
  // asks for it is kept, never lost to a listener attached too late.
  socket.inbox = []
  socket.waiters = []
  socket.addEventListener('message', (event) => {
    const parsed = typeof event.data === 'string' ? JSON.parse(event.data) : new Uint8Array(event.data)
    const waiter = socket.waiters.shift()
    if (waiter) waiter(parsed)
    else socket.inbox.push(parsed)
  })
  return socket
}

function waitForOpen(socket) {
  return new Promise((resolve, reject) => {
    socket.addEventListener('open', () => resolve(), { once: true })
    socket.addEventListener('error', () => reject(new Error('socket errored before opening')), { once: true })
  })
}

/** The next message for this socket: text parsed as JSON, binary as `Uint8Array`. */
function nextMessage(socket, timeoutMs = 2000) {
  if (socket.inbox.length > 0) return Promise.resolve(socket.inbox.shift())
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('timed out waiting for a message')), timeoutMs)
    socket.waiters.push((parsed) => {
      clearTimeout(timer)
      resolve(parsed)
    })
  })
}

function waitForClose(socket, timeoutMs = 2000) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('timed out waiting for a close')), timeoutMs)
    socket.addEventListener('close', (event) => {
      clearTimeout(timer)
      resolve(event.code)
    }, { once: true })
  })
}

async function main() {
  const sessionId = randomSessionId()
  const hostSecret = randomHostSecret()

  const host = connect(sessionId)
  await waitForOpen(host)
  host.send(JSON.stringify({ t: 'open', hostSecret }))
  const hostReady = await nextMessage(host)
  if (hostReady.t === 'ready' && hostReady.host === true) ok('host opens the session and is told it is host')
  else bad('host opens the session', JSON.stringify(hostReady))

  const guestA = connect(sessionId)
  await waitForOpen(guestA)
  guestA.send(JSON.stringify({ t: 'join' }))
  const guestAReady = await nextMessage(guestA)
  const hostSawGuestA = await nextMessage(host)
  if (guestAReady.t === 'ready' && guestAReady.host === false) ok('first guest joins')
  else bad('first guest joins', JSON.stringify(guestAReady))
  if (hostSawGuestA.t === 'peer-joined' && hostSawGuestA.peer === guestAReady.you) ok('host is told the first guest joined')
  else bad('host is told the first guest joined', JSON.stringify(hostSawGuestA))

  const guestB = connect(sessionId)
  await waitForOpen(guestB)
  guestB.send(JSON.stringify({ t: 'join' }))
  const guestBReady = await nextMessage(guestB)
  await nextMessage(host) // peer-joined for guestB, already checked the shape above
  await nextMessage(guestA) // guestA also sees guestB join
  if (guestBReady.t === 'ready') ok('second guest joins')
  else bad('second guest joins', JSON.stringify(guestBReady))

  // A binary frame from guestA reaches the host and guestB, and never comes back
  // to guestA itself.
  const frame = new Uint8Array([1, 2, 3, 4])
  guestA.send(frame)
  const [atHost, atGuestB] = await Promise.all([nextMessage(host), nextMessage(guestB)])
  const bytesMatch = (received) => received instanceof Uint8Array && received.length === frame.length && frame.every((byte, i) => received[i] === byte)
  if (bytesMatch(atHost) && bytesMatch(atGuestB)) ok('a binary frame reaches the other two sockets unchanged')
  else bad('a binary frame reaches the other two sockets unchanged', `host=${JSON.stringify(atHost)} guestB=${JSON.stringify(atGuestB)}`)

  let echoedToSender = false
  guestA.addEventListener('message', () => {
    echoedToSender = true
  })
  await new Promise((resolve) => setTimeout(resolve, 200))
  if (!echoedToSender) ok('a binary frame never comes back to its own sender')
  else bad('a binary frame never comes back to its own sender')

  // Fill the session to the cap, then confirm one more is refused as full.
  const filledSockets = []
  for (let i = 0; filledSockets.length < MAX_PEOPLE - 3; i += 1) {
    const guest = connect(sessionId)
    await waitForOpen(guest)
    guest.send(JSON.stringify({ t: 'join' }))
    await nextMessage(guest) // ready
    filledSockets.push(guest)
  }
  const oneTooMany = connect(sessionId)
  await waitForOpen(oneTooMany)
  oneTooMany.send(JSON.stringify({ t: 'join' }))
  const refusal = await nextMessage(oneTooMany)
  if (refusal.t === 'refused' && refusal.reason === 'full') ok('a sixth socket is refused as full')
  else bad('a sixth socket is refused as full', JSON.stringify(refusal))

  // The host ends the session; everyone still connected is closed.
  const closes = Promise.all([guestA, guestB, ...filledSockets].map((socket) => waitForClose(socket)))
  host.send(JSON.stringify({ t: 'end' }))
  await closes
  ok('ending the session closes everyone still connected')

  for (const socket of [host, guestA, guestB, oneTooMany, ...filledSockets]) {
    if (socket.readyState === WebSocket.OPEN) socket.close()
  }
}

main()
  .catch((error) => {
    failed = true
    console.log(`not ok - the smoke run itself failed: ${error.message}`)
  })
  .finally(() => {
    process.exit(failed ? 1 : 0)
  })
