/**
 * The live smoke run, read for its checks (S-10, ADR 0236 §3). CLAUDE.md's deploy line runs
 * `node apps/share/scripts/smoke.mjs wss://share.katibstudio.com https://app.katibstudio.com`
 * after every deploy of this Worker and needs it to exit 0. The file keeps that name and those
 * two arguments; since S-10 it smokes the project server instead of the co-writing relay.
 *
 * The script itself runs only against a live server (`wrangler dev` or the deploy), never in
 * `pnpm test`, so this reads it as text, the way `deployConfig.test.ts` reads `wrangler.jsonc`:
 * it proves each check is there and the relay's are gone, not that the server passes them.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { SHARED_PROJECT_PROTOCOL } from '@katib/core/sharedProject'

const script = readFileSync(join(import.meta.dirname, '..', 'scripts', 'smoke.mjs'), 'utf8')

describe('scripts/smoke.mjs', () => {
  it('keeps its two arguments, and reads a ws:// or wss:// base as the same server over http(s)', () => {
    expect(script).toContain('process.argv[2]')
    expect(script).toContain('process.argv[3]')
    expect(script).toContain(".replace(/^ws(s?):\\/\\//, 'http$1://')")
  })

  it('checks that the switch answers the studio origin with credentials and refuses an unlisted site', () => {
    expect(script).toContain('/api/switch')
    expect(script).toContain("headers.get('Access-Control-Allow-Origin') === origin")
    expect(script).toContain("headers.get('Access-Control-Allow-Credentials') === 'true'")
    expect(script).toContain('unlisted.status === 403')
  })

  it("checks that a project's socket is refused without a sign-in, saying the studio's protocol", () => {
    expect(script).toContain('/api/projects/${randomUUID()}/live?protocol=${PROTOCOL}')
    expect(script).toContain('projectSocket === 401')
    // A socket that says no protocol speaks 1, which the server no longer serves (ADR 0245 §5),
    // so the check says the studio's own and the script's number follows core's.
    expect(Number(/const PROTOCOL = (\d+)/.exec(script)?.[1])).toBe(SHARED_PROJECT_PROTOCOL)
  })

  it('checks that a studio too old for the server gets a socket closed with 4426 (G-1)', () => {
    expect(script).toContain('/live?protocol=0')
    expect(script).toContain('tooOld === 4426')
  })

  it("checks that the reader's link's routes still answer", () => {
    expect(script).toContain('`${baseUrl}/api/pages`')
    expect(script).toContain('preflight.status === 204')
    expect(script).toContain('`${baseUrl}/p/${randomUUID()}`')
    expect(script).toContain('neverIssued.status === 404')
  })

  it('exits 0 only when every check passes', () => {
    expect(script).toContain('process.exit(failed ? 1 : 0)')
  })

  it("no longer speaks the co-writing relay's messages", () => {
    for (const message of ["t: 'open'", "t: 'join'", "t: 'end'", 'hostSecret', 'MAX_PEOPLE']) {
      expect(script).not.toContain(message)
    }
  })
})
