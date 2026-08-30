import { defineConfig } from 'astro/config'
import sitemap from '@astrojs/sitemap'
import { FontaineTransform } from 'fontaine'
import { fileURLToPath } from 'node:url'
import { ARABIC_LIVE, DEFAULT_LOCALE, LOCALES, SITE_ORIGIN } from './src/i18n/config'

/**
 * The public site (ADR 0151). Static output; no server, no data, no accounts.
 *
 * Routing is the language-equality standard made mechanical:
 *   prefixDefaultLocale: true      every content page lives under /en/ or /ar/ —
 *                                  no language ever sits at the bare root, which is
 *                                  what makes the Arabic release a zero-URL-change
 *                                  event rather than a migration.
 *   redirectToDefaultLocale: false Astro would otherwise generate a redirect at `/`.
 *                                  `/` is OUR page: the x-default language gate.
 *   defaultLocale                  names the x-default target only. It does not mean
 *                                  "the language at the root".
 */
export default defineConfig({
  site: SITE_ORIGIN,
  trailingSlash: 'always',
  output: 'static',
  build: {
    // One stylesheet request beats several tiny inlined copies repeated on every
    // page; the site's CSS is small and shared, so it caches once across the whole
    // visit rather than re-downloading inside each HTML document.
    inlineStylesheets: 'never',
    format: 'directory',
  },
  i18n: {
    locales: [...LOCALES],
    defaultLocale: DEFAULT_LOCALE,
    routing: { prefixDefaultLocale: true, redirectToDefaultLocale: false },
  },
  integrations: [
    sitemap({
      /**
       * The bare root is the language gate, not content. Listing it would invite a
       * crawler to treat it as a page competing with /en/ for the same content.
       * The 404 is excluded for the same reason.
       */
      filter: (page) => {
        const path = new URL(page).pathname
        return path !== '/' && !path.startsWith('/404')
      },
      /**
       * hreflang alternates in the sitemap are only correct once BOTH trees exist;
       * emitting them while /ar/ is unbuilt would point crawlers at 404s. This is
       * the same rule the parity gate enforces on the pages themselves, applied to
       * the sitemap — the two must not disagree.
       */
      ...(ARABIC_LIVE
        ? { i18n: { defaultLocale: DEFAULT_LOCALE, locales: { en: 'en', ar: 'ar' } } }
        : {}),
    }),
  ],
  vite: {
    build: {
      /*
       * Never inline a bundled component script into the HTML.
       *
       * Astro inlines a small hoisted <script> straight into the page by default.
       * That is fine for caching and fatal for a strict Content-Security-Policy: every
       * inlined script needs its own hash in the policy, and those hashes change
       * whenever the component's code changes, so the policy rots silently and the
       * page breaks in production while every local check still passes. Measured on
       * this build: the nav disclosure and the appearance toggle were both being
       * inlined, and the policy allowed neither.
       *
       * With the limit at 0 they are emitted as /_astro/*.js files, which `script-src
       * 'self'` already covers. The only inline script left is the first-paint theme
       * stamp, which is `is:inline` on purpose (a deferred module runs after paint),
       * and it is the single hash the policy carries. JSON-LD is never executed, so
       * CSP does not check it at all.
       */
      assetsInlineLimit: 0,
    },
    plugins: [
      /**
       * Metric-matched fallback faces. Without them a webfont swap shifts every line
       * of text on arrival, which is a CLS failure that no amount of preloading
       * fixes. fontaine reads the real metrics out of the woff2 files below and
       * emits `size-adjust`/`ascent-override` fallbacks, so the fallback occupies
       * the same space as the real face and the swap is invisible.
       *
       * It rewrites `font-family` DECLARATIONS, which is why the site's font stacks
       * are written literally in global.css rather than hidden in a custom property.
       */
      FontaineTransform.vite({
        fallbacks: ['Georgia', 'Times New Roman', '-apple-system', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial'],
        resolvePath: (id) => new URL(`.${id}`, new URL('public/', import.meta.url)),
      }),
    ],
  },
})

// Keeps `fileURLToPath` from being flagged as unused if the resolver above is ever
// rewritten to take a string path; harmless and explicit.
void fileURLToPath
