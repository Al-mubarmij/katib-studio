/**
 * The built app served as its host serves it (ADR 0254): `dist/` as static files, every
 * response carrying the rules of `public/_headers` the way Cloudflare Workers Static Assets
 * applies them (developers.cloudflare.com/workers/static-assets/headers/, read 2026-10-09: a
 * request matching several rules takes every rule's headers, a name set twice joins its values
 * with a comma, `! Name` detaches one), and the single-page fallback of the root wrangler.jsonc
 * (an address with no file serves index.html). `vite preview` reads none of this, so a check of
 * what the policy allows and refuses in a real engine needs this server. Plain Node, no
 * dependency; not a `.spec` file.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, statSync } from 'node:fs'
import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http'
import { createServer as createTlsServer } from 'node:https'
import { tmpdir } from 'node:os'
import { extname, join, normalize } from 'node:path'

interface HeaderRule {
  pattern: string
  detach: string[]
  headers: [name: string, value: string][]
}

export function parseHeadersFile(text: string): HeaderRule[] {
  const rules: HeaderRule[] = []
  let current: HeaderRule | null = null
  for (const line of text.split('\n')) {
    if (line.startsWith('#') || line.trim() === '') continue
    if (!line.startsWith(' ')) {
      current = { pattern: line.trim(), detach: [], headers: [] }
      rules.push(current)
      continue
    }
    const entry = line.trim()
    if (entry.startsWith('! ')) {
      current?.detach.push(entry.slice(2).trim().toLowerCase())
      continue
    }
    const colon = entry.indexOf(':')
    current?.headers.push([entry.slice(0, colon).trim().toLowerCase(), entry.slice(colon + 1).trim()])
  }
  return rules
}

function matches(pattern: string, pathname: string): boolean {
  if (pattern.endsWith('*')) return pathname.startsWith(pattern.slice(0, -1))
  return pattern === pathname
}

/** The headers `pathname` gets, every matching rule applied in order. */
export function headersFor(rules: HeaderRule[], pathname: string): Record<string, string> {
  const headers: Record<string, string> = {}
  for (const rule of rules) {
    if (!matches(rule.pattern, pathname)) continue
    for (const name of rule.detach) delete headers[name]
    for (const [name, value] of rule.headers) headers[name] = name in headers ? `${headers[name]}, ${value}` : value
  }
  return headers
}

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.map': 'application/json',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
}

/**
 * A certificate for `localhost` minted for this run alone, with the system's own `openssl`,
 * so the app can be served over HTTPS as its host serves it. WebKit, unlike Chromium and
 * Firefox, upgrades `http://localhost` under `upgrade-insecure-requests` (seen 2026-10-09:
 * every asset asked for over TLS, "A TLS error caused the secure connection to fail"), so
 * its check runs over HTTPS with the browser told to accept this certificate.
 */
function localhostCertificate(): { key: Buffer; cert: Buffer } {
  const dir = mkdtempSync(join(tmpdir(), 'katib-e2e-tls-'))
  execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '1', '-subj', '/CN=localhost', '-addext', 'subjectAltName=DNS:localhost,IP:127.0.0.1', '-keyout', join(dir, 'key.pem'), '-out', join(dir, 'cert.pem')], { stdio: 'ignore' })
  return { key: readFileSync(join(dir, 'key.pem')), cert: readFileSync(join(dir, 'cert.pem')) }
}

/** `dist` on `port`, until `close()`; over HTTPS with a certificate for the run when `tls`. */
export function serveDistWithHeaders(dist: string, port: number, options: { tls?: boolean } = {}): Promise<Server> {
  const rules = parseHeadersFile(readFileSync(join(dist, '_headers'), 'utf8'))
  const handle = (request: IncomingMessage, response: ServerResponse) => {
    const pathname = decodeURIComponent(new URL(request.url ?? '/', 'http://localhost').pathname)
    let file = normalize(join(dist, pathname))
    if (!file.startsWith(dist)) {
      response.writeHead(403).end()
      return
    }
    if (!existsSync(file) || statSync(file).isDirectory()) file = join(dist, 'index.html')
    const body = readFileSync(file)
    const headers = headersFor(rules, pathname)
    if (!('content-type' in headers)) headers['content-type'] = TYPES[extname(file)] ?? 'application/octet-stream'
    response.writeHead(200, headers)
    response.end(body)
  }
  const server: Server = options.tls ? createTlsServer(localhostCertificate(), handle) : createServer(handle)
  return new Promise((resolve, reject) => {
    server.once('error', reject)
    server.listen(port, '127.0.0.1', () => resolve(server))
  })
}
