// `vitest/config` re-exports Vite's defineConfig with the `test` field typed —
// so plugins/server/resolve AND the Vitest config coexist without a cast.
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
import { fileURLToPath, URL } from 'node:url'
import { studioWebManifest } from './src/app/webManifest'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    // PWA installability (ADR 0113, spec §2): `generateSW` (the least code — one
    // static bundle, no bespoke routing, matches this app's own shape) precaches
    // the build output and serves it offline. `registerType: 'prompt'` — never
    // `'autoUpdate'` — because ADR 0003/ADR 0011 both hold that nothing may
    // silently replace what the writer is looking at; a waiting update instead
    // calls `onNeedRefresh` (wired in `shared/pwa/registerStudioSw.ts`, called
    // from `StudioProvider`), which posts ONE sticky notice through the studio's
    // own notice slot and waits for the writer's own click.
    //
    // `devOptions` is left at its default (disabled) ON PURPOSE: a service worker
    // registered during `pnpm --filter @katib/studio dev` would sit in front of
    // the owner's live dev tab at :5175, serving stale precached assets across
    // reloads — exactly the kind of silent-replacement ADR 0003 refuses, and with
    // zero benefit, since dev is never the offline/installed surface this unit is
    // for. The manifest content lives in its own module (`app/webManifest.ts`)
    // because `vite.config.ts` itself is not reachable from Vitest — that module,
    // not this file, is what `webManifest.test.ts` checks.
    VitePWA({
      registerType: 'prompt',
      includeAssets: ['apple-touch-icon.png'],
      manifest: studioWebManifest,
      workbox: {
        // generateSW's default precache glob is js/css/html ONLY — the live
        // offline-reload verification (ADR 0113 addendum, 2026-08-25) caught the
        // self-hosted fonts in public/fonts/ (Newsreader, Noto Naskh Arabic, Plex)
        // hitting the dead network and failing, so an offline writer lost the
        // reading faces — and the Arabic face is not cosmetic. Fonts and the
        // manifest's own icons precache too (516 KB of fonts total, well under
        // Workbox's 2 MB per-file default).
        globPatterns: ['**/*.{js,css,html,png,woff2}'],
        runtimeCaching: [
          {
            // The Google Fonts STYLESHEET (index.html:26-31) — text that can
            // change, so re-check the network but serve the cached copy first.
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'google-fonts-stylesheets' },
          },
          {
            // The actual font FILES — immutable once fetched, so cache-first is
            // safe. Restricted to status 200 ONLY (not the recipe's documented
            // default of 0-or-200) per a real, dated Workbox bug the corpus entry
            // cites (GoogleChrome/workbox#2461, #3303): caching an opaque
            // status-0 response here can wedge a stale or missing font until the
            // cache is cleared by hand.
            urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts-webfonts',
              cacheableResponse: { statuses: [200] },
              expiration: { maxEntries: 30, maxAgeSeconds: 60 * 60 * 24 * 365 },
            },
          },
        ],
      },
    }),
  ],
  resolve: {
    // The workspace packages and the app must share ONE React instance — two copies
    // break hooks silently. pnpm can otherwise resolve a second copy via peer deps.
    dedupe: ['react', 'react-dom'],
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    rollupOptions: {
      output: {
        // Every ProseMirror package in ONE named chunk, `prosemirror-[hash].js` (S-6a,
        // ADR 0129). Left to itself, Rollup names a shared vendor chunk after its first
        // module, a package's `dist/index.js`, and a chunk called `index-*` is counted by
        // the budget's entry row (`.size-limit.json`, `dist/assets/index-*.js`) as if every
        // writer loaded it at start. The shared projects' door, which uses the editor's
        // ProseMirror packages without its keymaps, is what first split them out that way.
        // `prosemirror-changeset` is the one left out (S-7): only Version history's read lens
        // uses it, so it rides in that lens's own on-demand chunk, not in the one every
        // writer loads.
        manualChunks(id) {
          if (/[\\/]node_modules[\\/]prosemirror-changeset[\\/]/.test(id)) return undefined
          if (/[\\/]node_modules[\\/]prosemirror-[a-z-]+[\\/]/.test(id)) return 'prosemirror'
          return undefined
        },
      },
    },
  },
  server: {
    // 5175 keeps clear of the Deewan web (5173/5174) and API (8787).
    port: 5175,
    strictPort: true,
  },
  test: {
    environment: 'jsdom',
    globals: true,
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
    // jsdom lacks the two measuring calls and the Web Animations API; this fills them
    // in so a real-browser behaviour cannot read as a test-only crash. See its header.
    setupFiles: ['./src/testBrowserGaps.ts', './src/testCleanup.ts', './src/testWaits.ts'],
    // One named test timeout, 20 s, replacing vitest's 5 s. The suite's integration tests
    // render the real app in jsdom (the shell, the editor, ProseMirror). Measured with the
    // machine busy (load 19 to 36 on 8 cores, other agents building at the same time), a
    // test of that kind takes 1.5 to 4.6 s once the lazy screens are loaded (see
    // `testLazyReady.ts`, which loads them in a hook), against under 1 s on an idle
    // machine. 5 s left no headroom: on 2026-10-09 a full run at that limit failed 86
    // tests in 12 files, most of them the tests after a timed-out one ("Studio did not
    // mount"). 20 s is 4x the slowest measured warm test and still fails a real hang
    // within the half-minute. A test that does genuinely heavy work says so in its own
    // file with `vi.setConfig({ testTimeout: 30_000 })`, and that stays.
    testTimeout: 20_000,
  },
})
