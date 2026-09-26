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
import { fileURLToPath } from 'node:url'
import { defineConfig, devices, webkit } from '@playwright/test'

/** A builder runs its unit's checks on a port of its own, so parallel worktrees never
 *  meet on one server (ADR 0246 §2). */
const PORT = process.env.E2E_PORT ?? '4300'

/** The phone's checks (ADR 0247): `mobile.spec.ts` (a modal sheet holds the keyboard) and
 *  every `phone-*.spec.ts`, run only in the phone profiles. */
const PHONE_SPECS = /(mobile|phone-[a-z-]+)\.spec\.ts$/
/** The tablet's checks, `tablet-*.spec.ts`, run only in the tablet profiles. */
const TABLET_SPECS = /tablet-[a-z-]+\.spec\.ts$/
/** What the desk's three engines leave to the handheld profiles. */
const HANDHELD_SPECS = [PHONE_SPECS, TABLET_SPECS]

/**
 * WebKit on macOS starts with AppKit's window-open animation off. Playwright's WebKit gives each
 * page an off-screen window, and there that window's open animation (`_NSWindowTransformAnimation`)
 * never advances, so every page holds one system worker thread for good. At 64 held threads the
 * pool is spent: the next page's navigation waits on a reply that needs a thread (WebKit's
 * single-sign-on check, answered by macOS's `akd`) and `page.goto` times out before any request
 * is sent. It hit the 64th page of each WebKit worker, whatever that test was
 * (`keyboard.spec.ts:133`, `teleprompter.spec.ts:76`), and a plain page with no studio code hangs
 * the same way. The setting rides on the command line, so it lives only in the test browser's own
 * process; Playwright refuses an argument without a leading dash, such as the value `NO`, so a
 * two-line launcher, `e2e/webkit.sh`, adds it. Every WebKit profile launches through it: the
 * desk's, the phone's and the tablet's.
 */
const webkitLaunch =
  process.platform === 'darwin'
    ? {
        executablePath: fileURLToPath(new URL('./e2e/webkit.sh', import.meta.url)),
        env: { ...process.env, KATIB_E2E_WEBKIT: webkit.executablePath() },
      }
    : {}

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
        // The phone's parts page (`e2e/parts/`) builds into `dist/parts/` after the studio,
        // so the one preview serves both (ADR 0247 P0).
        command: `pnpm exec vite build && pnpm exec vite build --config e2e/parts/vite.config.ts && pnpm exec vite preview --port ${PORT} --strictPort`,
        url: `http://localhost:${PORT}`,
        reuseExistingServer: false,
        timeout: 180_000,
      },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium' }, testIgnore: HANDHELD_SPECS },
    { name: 'firefox', use: { browserName: 'firefox' }, testIgnore: HANDHELD_SPECS },
    { name: 'webkit', use: { browserName: 'webkit', launchOptions: webkitLaunch }, testIgnore: HANDHELD_SPECS },
    // Pixel 7: coarse pointer, touch, Android Chrome's user agent — the phone's own gates.
    { name: 'mobile-chromium', use: { ...devices['Pixel 7'] }, testMatch: PHONE_SPECS },
    // An iPhone in WebKit: the engine Safari on iOS runs, with touch and a coarse pointer
    // (checked 2026-09-26: `(pointer: coarse)` matches and `(hover: hover)` does not). ADR 0247
    // runs every phone check in both profiles; Playwright gives Firefox no mobile emulation.
    { name: 'mobile-webkit', use: { ...devices['iPhone 13'], launchOptions: webkitLaunch }, testMatch: PHONE_SPECS },
    // Tablets, touch and a coarse pointer, each check setting its own window width (744 and
    // 1024, ADR 0247): an iPad in WebKit and an Android tablet in Chromium.
    { name: 'tablet-webkit', use: { ...devices['iPad Mini'], launchOptions: webkitLaunch }, testMatch: TABLET_SPECS },
    { name: 'tablet-chromium', use: { ...devices['Galaxy Tab S4'] }, testMatch: TABLET_SPECS },
  ],
})
