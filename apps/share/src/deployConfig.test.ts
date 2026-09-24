/**
 * The deploy configuration never carries the sign-in allow-list (ADR 0236 §5).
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
})
