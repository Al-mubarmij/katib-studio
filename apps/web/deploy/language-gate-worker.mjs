/**
 * The language-gate Worker — answers `/` only.
 *
 * `apps/web/wrangler.jsonc` scopes `assets.run_worker_first` to `["/"]` (an exact
 * path, not a wildcard), so this script never runs for any other request: every
 * other path is served as a static asset directly, at zero Worker cost. That
 * scoping choice is this repo's own inference from Cloudflare's documented
 * mechanism, not a quoted Cloudflare recommendation — the grounding file this
 * plan was built from says so plainly
 * (KATIB-STUDIO-360/11-GROUNDING.md topic 5: "root-scoped run_worker_first — our
 * inference"), carried forward here rather than presented as more certain than it
 * is.
 *
 * What it does, per docs/studio/reference/website-build-plan-2026-08-30.md
 * Part 6 step 5 and KATIB-STUDIO-360/03-WEB-AND-DEPLOYMENT.md §2 ("/ is the
 * language gate... read the katib-lang preference cookie if present, else
 * Accept-Language; 302 to /ar/ or /en/... During the English-only period it 302s
 * everyone to /en/... If negotiation finds neither language, serve a tiny static
 * chooser page"):
 *
 *   1. If only ONE locale is live (the current, English-only state), redirect
 *      unconditionally to it — "everyone", literally, per the plan's own wording.
 *      There is nothing to negotiate when there is only one option.
 *   2. Once a SECOND locale is live, negotiate: the `katib-lang` cookie (set by
 *      the language switcher elsewhere on the site, never by this Worker) wins if
 *      present and live; otherwise the `Accept-Language` header is parsed for the
 *      first live locale, in the visitor's own preference order.
 *   3. If neither resolves anything, this Worker does NOT invent a redirect — it
 *      falls through to the static chooser page (`apps/web/src/pages/index.astro`,
 *      the `data-language-gate` page) via the `ASSETS` binding, which is exactly
 *      what "falling through to the static gate page" means for this route.
 *
 * WHICH LOCALES ARE "LIVE" IS IMPORTED, NEVER HARDCODED: `LIVE_LOCALES`,
 * `DEFAULT_LOCALE`, and `localePath` come straight from `../src/i18n/config.ts` —
 * the SAME module the Astro build, the parity gate, and the language switcher all
 * read. Flipping `ARABIC_LIVE` there is the entire Arabic-release change for this
 * file: zero Worker edit, exactly as the build plan requires ("Make that derive
 * from the flag, not from a hardcoded list, so the Arabic release does not need a
 * Worker edit").
 *
 * UNVERIFIED THIS PASS: that `wrangler deploy` bundles a `.ts` import
 * (`../src/i18n/config.ts`) from this `.mjs` entry point with zero extra config.
 * Wrangler bundles Worker scripts with esbuild, which has native, long-established
 * TypeScript support — this is standard, widely-used Cloudflare Workers behaviour,
 * not an exotic ask — but running `wrangler dev`/`wrangler deploy` to CONFIRM it in
 * this specific repo (its tsconfig, its module resolution) is out of scope for this
 * pass (deploys are explicitly not run here). Verify on the first real deploy; if
 * it does not bundle cleanly, the fallback is a small regex-based re-derivation of
 * `LIVE_LOCALES`/`DEFAULT_LOCALE` from the same source text, mirroring
 * `scripts/parity-gate.mjs`'s own proven pattern for `ARABIC_LIVE` — not a
 * hardcoded list either way. See this report's STOPPED ON section.
 *
 * Every response this Worker returns gets the shared header set applied via
 * `applySecurityHeaders` — see headers.mjs's own header comment for exactly why
 * that is load-bearing here and not automatic.
 */
import { applySecurityHeaders } from './headers.mjs'
import { DEFAULT_LOCALE, LIVE_LOCALES, localePath } from '../src/i18n/config.ts'

/**
 * Reads the `katib-lang` cookie, returning it only if it names a currently LIVE
 * locale — a stale cookie from before a locale went live (or from after one was
 * ever removed) must not send a reader to a route that does not exist. This
 * Worker only ever READS the cookie; it is written by the language switcher
 * component elsewhere on the site when a reader picks a language explicitly.
 */
function cookieLocale(request) {
  const header = request.headers.get('Cookie')
  if (!header) return null
  const match = header.match(/(?:^|;\s*)katib-lang=([^;]+)/)
  const value = match?.[1]?.trim()
  return value && LIVE_LOCALES.includes(value) ? value : null
}

/**
 * Accept-Language negotiation, RFC 9110 §12.5.4 shape: a comma-separated list of
 * language ranges, each optionally carrying its own `;q=` weight (default 1),
 * read in the visitor's own preference order (highest weight first). The first
 * range whose primary subtag names a LIVE locale wins; a bare `*` range ("any
 * language is acceptable") resolves to DEFAULT_LOCALE if that locale is itself
 * live, matching RFC 9110's own reading of `*`, never to a locale nobody asked
 * for.
 */
function negotiateAcceptLanguage(request) {
  const header = request.headers.get('Accept-Language')
  if (!header) return null

  const ranges = header
    .split(',')
    .map((part) => {
      const [rawTag, ...params] = part.trim().split(';')
      const qParam = params.map((p) => p.trim()).find((p) => p.startsWith('q='))
      const quality = qParam ? Number.parseFloat(qParam.slice(2)) : 1
      return { tag: rawTag.trim().toLowerCase(), quality: Number.isFinite(quality) ? quality : 1 }
    })
    .sort((a, b) => b.quality - a.quality)

  for (const { tag } of ranges) {
    if (tag === '*') return LIVE_LOCALES.includes(DEFAULT_LOCALE) ? DEFAULT_LOCALE : null
    const primary = tag.split('-')[0]
    if (LIVE_LOCALES.includes(primary)) return primary
  }
  return null
}

/**
 * Which locale (if any) this request resolves to. Single-locale phase: always
 * that one locale, unconditionally — "everyone" gets sent to /en/, per the plan.
 * Multi-locale phase: cookie first, then Accept-Language negotiation, else null
 * (meaning: fall through to the static chooser).
 */
function resolveLocale(request) {
  if (LIVE_LOCALES.length === 1) return LIVE_LOCALES[0]
  return cookieLocale(request) ?? negotiateAcceptLanguage(request)
}

/**
 * A manually-constructed redirect Response rather than `Response.redirect()`:
 * MDN's own reference for `Response.redirect()` (fetched 2026-08-30) does not
 * document whether the Response it returns carries an immutable headers guard,
 * and getting that wrong would break `applySecurityHeaders`'s later
 * `headers.set()` calls. `new Response(null, { headers: new Headers({...}) })` is
 * unambiguously mutable — ordinary, well-established Fetch API behaviour — so
 * this sidesteps the question rather than needing to resolve it.
 *
 * `Cache-Control: private, no-cache` and `Vary` are set here, not in the shared
 * SECURITY_HEADERS set, because they are specific to THIS negotiated, per-visitor
 * response — a caching layer must not store one visitor's redirect and serve it
 * to the next visitor with a different cookie or Accept-Language. Cloudflare's
 * own Workers docs (developers.cloudflare.com/workers/cache/, cross-referenced
 * via search 2026-08-30) warn that omitting Cache-Control on a Worker-returned
 * response is NOT the same as opting out of caching — it must be stated
 * explicitly. `Vary` is MDN's own documented mechanism for exactly this
 * (developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Vary, fetched 2026-08-30:
 * "ensures that responses are separately cached based on the headers listed").
 */
function redirectTo(origin, path) {
  const headers = new Headers({
    Location: new URL(path, origin).href,
    'Cache-Control': 'private, no-cache',
    Vary: 'Cookie, Accept-Language',
  })
  return new Response(null, { status: 302, headers })
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    const locale = resolveLocale(request)

    const response = locale
      ? redirectTo(url.origin, localePath(locale, ''))
      : await env.ASSETS.fetch(request) // falls through to the static chooser page

    return applySecurityHeaders(response)
  },
}
