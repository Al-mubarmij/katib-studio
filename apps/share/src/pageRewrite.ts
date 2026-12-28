/**
 * The reader's link (L-1) — turns the writer's stored HTML into the response a
 * reader's browser gets: every risky element stripped, every `<a href>` marked
 * `noreferrer noopener`, the banner and the comments layer added, under a strict
 * per-response CSP.
 *
 * NOT UNIT TESTED under plain `vitest`: `HTMLRewriter` is a Workers-runtime global
 * (confirmed first-hand in the reader's-link grounding, §D) with no equivalent in
 * Node, and this repo's Worker packages run tests under plain `vitest` on Node,
 * not `@cloudflare/vitest-pool-workers` (that pool needs Vitest 4; this repo is
 * pinned to Vitest 3 — CLAUDE.md/ADR 0235 note this directly). Every piece that CAN
 * be a pure function already is one, and IS tested: the banner markup
 * (`pageBanner.test.ts`), the CSP header (`pageSecurityHeaders.test.ts`), and the
 * list of stripped selectors below (`pageRewrite.test.ts` checks the exported
 * constant, not the rewrite itself). What is left untested here is exactly the
 * DOM surgery `HTMLRewriter` performs — the orchestrator's `smoke-pages.mjs` run
 * against a real `wrangler dev`/deploy is what proves stripped tags are gone, the
 * banner is present, and the CSP header's nonce matches the injected script tag.
 */

import { buildHandoffBannerHtml, commentsLayerScriptTag } from './pageBanner'
import { handoffPageHeaders, newCspNonce } from './pageSecurityHeaders'
import type { RewritePageInput } from './pagesRoutes'

/**
 * Every element removed outright before a stored page reaches a reader. `link` is
 * included because the writer's page carries no external stylesheet (it is a
 * self-contained page, `deliverableExports.ts` — reader-link-grounding-2026-09-17
 * §A1) and a `<link>` is otherwise a way to phone home or load something unvetted.
 */
export const STRIPPED_SELECTORS = ['meta[http-equiv]', 'script', 'base', 'iframe', 'object', 'embed', 'form', 'link'] as const

class RemoveElement {
  element(el: Element): void {
    el.remove()
  }
}

class MarkExternalLink {
  element(el: Element): void {
    el.setAttribute('rel', 'noreferrer noopener')
  }
}

/** Builds the reader-facing `Response` for a stored page: stripped, bannered, CSP'd. */
export function buildHandoffResponse(input: RewritePageInput): Response {
  const nonce = newCspNonce()
  const banner = buildHandoffBannerHtml({
    forWhom: input.forWhom,
    expiresAtIso: input.expiresAtIso,
    privacyUrl: input.privacyUrl,
    lang: input.lang,
  })
  const commentsScript = commentsLayerScriptTag(nonce)

  let rewriter = new HTMLRewriter()
  for (const selector of STRIPPED_SELECTORS) rewriter = rewriter.on(selector, new RemoveElement())
  rewriter = rewriter.on('a[href]', new MarkExternalLink())
  rewriter = rewriter.on('body', {
    element(el: Element): void {
      el.setAttribute('data-written', input.writtenAtIso)
      el.prepend(banner, { html: true })
      el.append(commentsScript, { html: true })
    },
  })

  const source = new Response(input.html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } })
  const rewritten = rewriter.transform(source)
  return new Response(rewritten.body, { status: 200, headers: handoffPageHeaders(nonce) })
}
