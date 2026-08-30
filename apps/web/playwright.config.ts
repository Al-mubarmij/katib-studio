/**
 * The site's browser-based verification lane (completeness spec §12 Testing/CI).
 *
 * Modelled on the studio's own real-browser harness, apps/studio/playwright.config.ts
 * (ADR 0126) — same shape, same honesty conventions, adapted for a static site with no
 * app state to protect between tests.
 *
 * SERVES THE BUILD, NOT THE DEV SERVER. `astro dev` runs unminified, unbundled,
 * with dev-only overlays and none of the real caching/asset-hashing behaviour the
 * production Cloudflare Workers-assets deployment has. `astro preview` serves the
 * actual `dist/` output — what ships is what gets tested. The webServer command
 * below runs `astro build` immediately before `astro preview` so the suite always
 * scans the CURRENT source, never a stale `dist/` left over from an earlier run.
 *
 * Port 4323 is deliberate and distinct from every other server this monorepo can have
 * running at once: Astro's own dev/preview default is 4321 (`astro preview --help`,
 * read 2026-08-30 — a developer may have `pnpm --filter @katib/web dev` open in
 * another terminal), and the studio's own e2e preview uses 4300
 * (apps/studio/playwright.config.ts). A distinct port means this suite never silently
 * attaches to the wrong server.
 *
 * `astro preview` (read from node_modules/astro/dist/cli/preview/index.js,
 * 2026-08-30) supports only --port/--host/--open/--allowed-hosts — no --strictPort
 * the way `vite preview` has (which is what the studio's own webServer command uses).
 * If port 4323 is already bound, Astro's underlying Vite preview server will pick the
 * next free port instead of failing, and Playwright's own `url` health-check — pinned
 * to 4323 — will then time out rather than silently testing the wrong instance. An
 * honest failure, not a silent one.
 *
 * THREE ENGINES — Chromium, Firefox, WebKit — the same set the studio's suite uses,
 * for the same reason: axe-core's computed-style checks (contrast, focus outlines) are
 * real per-engine renders, and ADR 0126 found a genuine WebKit-only keyboard
 * difference in the app (its native Tab policy visits text fields and tabindexed
 * elements, and a plain <button> needs Option+Tab, not Tab, without "Full Keyboard
 * Access" on). This site's own keyboard.spec.ts accounts for that finding directly
 * where it is relevant (the nav-disclosure <button>).
 *
 * THE HONESTY CAVEAT, stated here because the claim ledger requires it everywhere a
 * browser-engine claim is made (website-build-plan-2026-08-30.md Part 1: "Say
 * 'WebKit engine,' never 'Safari' — never tested in the real Safari app"): Playwright's
 * own documentation is explicit that its WebKit build is Apple's ENGINE, not the
 * Safari application — "Playwright doesn't work with the branded version of Safari
 * since it relies on patches" (quoted in ADR 0126). A `safaridriver` pass against the
 * real Safari app would need sudo enablement on a real Mac and is out of scope here,
 * stated rather than implied covered. Every record this suite's own output feeds
 * (an accessibility statement, a launch report) must say "WebKit engine," never
 * "Safari."
 *
 * NOT IN THE PER-COMMIT GATE. `apps/web/package.json`'s own `gate` script (grays,
 * fonts:check, lint, precedents, typecheck, build, parity, links, budget) does not
 * call `test:a11y` or `cwv` — verified by reading that script, not assumed. This
 * matches the repo's own established split for browser suites (ADR 0122: fast
 * jsdom-axe stays per-commit; a real-browser Playwright pass runs per-phase /
 * pre-release behind its own command, `pnpm run studio:e2e` for the app). This site
 * has no jsdom/component-test layer at all — `test:a11y` and `cwv` are its ONLY
 * accessibility and performance verification, and CLAUDE.md is explicit that this
 * lane is a per-phase / pre-release step, not a per-commit one, precisely because it
 * starts a browser. Run it by hand: `pnpm --filter @katib/web run test:a11y`.
 *
 * Zero new dependencies: `@playwright/test` and `@axe-core/playwright` are already
 * devDependencies of this package (package.json).
 */
import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  timeout: 60_000,
  use: {
    // Matches the studio's own e2e viewport (apps/studio/playwright.config.ts) —
    // one consistent desktop size across this repo's browser suites. The narrow-
    // viewport nav-disclosure behaviour is tested explicitly, in-test, by resizing
    // (tests/keyboard.spec.ts), not by a second Playwright project here.
    baseURL: process.env.WEB_E2E_BASE_URL ?? 'http://localhost:4323',
    viewport: { width: 1280, height: 720 },
  },
  webServer: process.env.WEB_E2E_BASE_URL
    ? undefined
    : {
        command: 'pnpm run build && pnpm exec astro preview --port 4323',
        url: 'http://localhost:4323',
        reuseExistingServer: false,
        timeout: 180_000,
      },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium' } },
    { name: 'firefox', use: { browserName: 'firefox' } },
    { name: 'webkit', use: { browserName: 'webkit' } },
  ],
})
