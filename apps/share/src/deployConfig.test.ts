/**
 * The deploy configuration never carries the sign-in allow-list (ADR 0236 §5), and keeps
 * Workers Logs on (ADR 0240 §2).
 *
 * `SIGN_IN_ALLOW` is a secret, set with `npx wrangler secret put SIGN_IN_ALLOW`. As a var in
 * `wrangler.jsonc` it was reset to empty by every deploy that forgot `--var`, which locked
 * the owner out without a word (2026-09-24). A var of the same name would also shadow the
 * secret, so the name must not come back here.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const config = readFileSync(join(import.meta.dirname, '..', 'wrangler.jsonc'), 'utf8')

describe('wrangler.jsonc', () => {
  it('names SIGN_IN_ALLOW only in comments, never as a var', () => {
    const uncommented = config
      .split('\n')
      .filter((line) => !line.trimStart().startsWith('//'))
      .join('\n')
    expect(uncommented).not.toContain('SIGN_IN_ALLOW')
  })

  // Sign-in is open to everyone on the owner's ruling of 2026-09-24 (ADR 0236 §5); closing
  // it again is a ruling too, so it changes here and in the ADR together.
  it('keeps sign-in open to everyone', () => {
    expect(config).toContain('"SIGN_IN": "open"')
  })

  // ADR 0254: the origins the server answers with credentials are the studio's own, never a
  // developer's localhost. With `http://localhost:5175` on the live list, any program listening
  // on that port on a writer's machine could read their account. Development's origins ride on
  // `wrangler dev`'s own `--var` in package.json's `dev` script, never here.
  it("names only the studio's origin, never localhost", () => {
    const line = /"ALLOWED_ORIGINS":\s*"([^"]*)"/.exec(config)?.[1]
    expect(line).toBe('https://app.katibstudio.com')
    const uncommented = config
      .split('\n')
      .filter((line) => !line.trimStart().startsWith('//'))
      .join('\n')
    expect(uncommented).not.toContain('localhost')
  })

  // G-4 (ADR 0240 §3): R2 keeps no earlier version of an object, so each bucket that holds the
  // only copy of a writer's work on the server has a copy bucket beside it (`src/backupCopy.ts`).
  // A deploy that binds a bucket not yet made fails, so until the owner makes them (A30) the two
  // bindings wait in a comment, word for word. Either both are bound, or both wait there; never
  // one alone, and never gone from the file.
  it('binds both copy buckets, or keeps both bindings in a comment until the buckets exist', () => {
    const lines = config.split('\n').map((line) => line.trim())
    const states = [
      ['HISTORY_COPY', 'katib-project-history-copy'],
      ['MATERIAL_FILES_COPY', 'katib-material-files-copy'],
    ].map(([binding, bucket]) => {
      const entry = `{ "binding": "${binding}", "bucket_name": "${bucket}" }`
      const bound = lines.some((line) => !line.startsWith('//') && line.startsWith(entry))
      const waiting = lines.some((line) => line.startsWith('//') && line.includes(entry))
      expect(bound || waiting, binding).toBe(true)
      return bound
    })
    expect(states[0]).toBe(states[1])
  })

  // G-3 (ADR 0240 §2): the server's failures are kept in Workers Logs, and no request's query
  // (the monitor's `/health?key=`, Google's `?code=`) is kept with them; ADR 0249 point 7: not a
  // line for each request that went well.
  it('turns Workers Logs on for failures, not for each request, with the query left out', () => {
    const observability = /"observability":\s*(\{[^\n]*\}),?\n/.exec(config)?.[1]
    expect(observability).toBeDefined()
    expect(JSON.parse(observability!)).toEqual({ enabled: true, head_sampling_rate: 1, redact_query_string: true, logs: { invocation_logs: false } })
  })
})
