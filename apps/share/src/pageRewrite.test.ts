import { describe, expect, it } from 'vitest'
import { STRIPPED_SELECTORS } from './pageRewrite'

/**
 * `buildHandoffResponse` itself calls the real `HTMLRewriter`, a Workers-runtime
 * global with no equivalent under plain Node `vitest` — see `pageRewrite.ts`'s own
 * header for the full reasoning and what covers it instead (`pageBanner.test.ts`,
 * `pageSecurityHeaders.test.ts`, and the orchestrator's `smoke-pages.mjs` run
 * against a real `wrangler dev`/deploy). This file only pins the one fact that
 * lives outside `HTMLRewriter` itself: exactly which selectors are stripped.
 */
describe('STRIPPED_SELECTORS', () => {
  it('names every risky element the design requires stripped, and nothing else', () => {
    expect(STRIPPED_SELECTORS).toEqual(['meta[http-equiv]', 'script', 'base', 'iframe', 'object', 'embed', 'form', 'link'])
  })
})
