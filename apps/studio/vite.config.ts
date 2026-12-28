// `vitest/config` re-exports Vite's defineConfig with the `test` field typed —
// so plugins/server/resolve AND the Vitest config coexist without a cast.
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
import { fileURLToPath, URL } from 'node:url'
import { studioWebManifest } from './src/app/webManifest'

// Under Vitest only. Vitest 4 runs the jsdom tests in Vite's browser environment and
// marks as external only the modules Node lists in `builtinModules`, a list that leaves out
// the modules that exist only under `node:`. The shared-project tests load `node:sqlite`
// (through `apps/share`'s room), so it is named here once the config is resolved, after
// Vitest has written its list. The app's build never reaches this.
const nodeOnlyModules = {
  name: 'katib:test-node-only-modules',
  apply: () => Boolean(process.env.VITEST),
  configResolved(config: { environments: Record<string, { resolve: { external: string[] | true } }> }) {
    for (const environment of Object.values(config.environments)) {
      const { external } = environment.resolve
      if (Array.isArray(external) && !external.includes('node:sqlite')) external.push('node:sqlite')
    }
  },
}

// A part of the studio shows once its styles are on the page. Vite's own helper lets it show sooner in
// two cases: Safari says a file of styles has loaded and holds it back while another is on its way, and
// a second part that needs a file already asked for does not wait for it. On a slow line the page then
// stood bare for a moment, and a press on it missed the words (`e2e/firstWords.spec.ts`).
const stylesBeforeParts = {
  name: 'katib:styles-before-parts',
  transform(code: string, id: string) {
    if (id !== '\0vite/preload-helper.js') return null
    const changes = [
      ['if (dep in seen) return;', 'if (dep in seen) return seen[dep];'],
      ['return new Promise((res, rej) => {', 'return seen[dep] = new Promise((res, rej) => {'],
      ['link.addEventListener("load", res);', 'const shown = () => ([...document.styleSheets].some(({ ownerNode }) => ownerNode === link) ? res() : setTimeout(shown, 16)); link.addEventListener("load", shown);'],
    ] as const
    for (const [was] of changes) if (code.split(was).length !== 2) throw new Error("Vite's preload helper has changed; read `stylesBeforeParts` in vite.config.ts again")
    return { code: changes.reduce((now, [was, is]) => now.replace(was, is), code), map: null }
  },
}

export default defineConfig({
  plugins: [
    nodeOnlyModules,
    stylesBeforeParts,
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
        // manifest's own icons precache too (516 KB of fonts then, 643 KB since
        // Fraunces joined them on 2026-10-09; each file is well under Workbox's
        // 2 MB per-file default). Every font is the studio's own file, so nothing
        // is cached from another origin: the two Google Fonts runtime caches went
        // with the Google Fonts link.
        globPatterns: ['**/*.{js,css,html,png,woff2}'],
        // The answer for an address the studio does not have; the app never opens it.
        globIgnores: ['404.html'],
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
          // A Campaign's documents in Arabic, beside its records and fetched with them (C9-13).
          if (id.endsWith('/packages/packs/src/campaignInArabic.ts')) return 'campaignInArabic'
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
    setupFiles: ['./src/testBrowserGaps.ts', './src/testCleanup.ts', './src/testWaits.ts', './src/testTypeData.ts'],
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
