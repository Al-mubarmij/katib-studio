/**
 * The REAL-BROWSER acceptance harness (ADR 0126) — the studio's answer to its own
 * harness-blindness list (HANDOFF constraint 7). Everything in `e2e/` runs against a
 * real input pipeline: real Tab, real Enter (implicit form submission included), real
 * focus, real layout, real downloads, a real service worker.
 *
 * Three engines: Chromium, Firefox, and WebKit. The honesty caveat, from Playwright's
 * own docs: their WebKit build is Apple's ENGINE, not the Safari app — "Playwright
 * doesn't work with the branded version of Safari since it relies on patches". A
 * `safaridriver` pass against real Safari needs sudo enablement and stays out of scope,
 * stated rather than implied covered (ADR 0126).
 *
 * The desktop projects deliberately take each browser's OWN platform identity —
 * `devices['Desktop Chrome']` et al. pin a WINDOWS user-agent, and the studio maps its
 * Mod key from the platform, so a faked UA makes every ⌘-chord silently miss (found the
 * hard way in this suite's own dry run). The suite therefore assumes a macOS host and
 * uses `Meta` chords; this repository is local-only on a Mac (CLAUDE.md).
 *
 * This suite is NOT in the per-commit gate (ADR 0122/0123: fast jsdom-axe per commit,
 * the full real-browser pass per phase / pre-release): run it with
 * `pnpm run studio:e2e` from the repo root. The webServer builds the real bundle and
 * serves it with `vite preview` — never the dev server, whose service worker is
 * deliberately disabled (vite.config.ts).
 */
import { defineConfig, devices } from '@playwright/test'

/** A builder runs its unit's checks on a port of its own, so parallel worktrees never
 *  meet on one server (ADR 0246 §2). */
const PORT = process.env.E2E_PORT ?? '4300'

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  workers: 1,
  timeout: 60_000,
  use: {
    baseURL: process.env.E2E_BASE_URL ?? `http://localhost:${PORT}`,
    viewport: { width: 1280, height: 720 },
  },
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : {
        command: `pnpm exec vite build && pnpm exec vite preview --port ${PORT} --strictPort`,
        url: `http://localhost:${PORT}`,
        reuseExistingServer: false,
        timeout: 180_000,
      },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium' }, testIgnore: /mobile\.spec\.ts/ },
    { name: 'firefox', use: { browserName: 'firefox' }, testIgnore: /mobile\.spec\.ts/ },
    { name: 'webkit', use: { browserName: 'webkit' }, testIgnore: /mobile\.spec\.ts/ },
    // Pixel 7: coarse pointer + 393px — the mobile layout's own gates. Chromium-based;
    // mobile WebKit emulation adds no engine coverage the desktop webkit project lacks.
    { name: 'mobile-chromium', use: { ...devices['Pixel 7'] }, testMatch: /mobile\.spec\.ts/ },
  ],
})
