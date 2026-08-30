/**
 * The real keyboard walk — the claims axe cannot check.
 *
 * Deque's own coverage figures (cited throughout this repo's a11y decisions, most
 * recently ADR 0122) put Focus Order, Focus Visible and Non-text Contrast at 0%
 * automatable by axe. The completeness spec §2 is explicit that this needs a NAMED
 * manual/E2E check, not a hope that the axe scan in tests/a11y.spec.ts covers it —
 * it structurally cannot. Everything below runs through a real browser's real input
 * pipeline: real Tab, real Enter, real arrow keys, real computed layout.
 *
 * WHAT THIS FILE DOES NOT PROVE. A green run here is a real keyboard walk of THIS
 * suite's own reachable paths — it is not a full manual audit, and it is not a
 * screen-reader pass (the claim ledger, website-build-plan-2026-08-30.md Part 1,
 * still owes a real one). It also runs at one desktop viewport for the order/target
 * walks, plus one explicit narrow-viewport pass for the nav disclosure — not every
 * breakpoint in between.
 */
import { test, expect } from '@playwright/test'
import { existsSync, readdirSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join, relative, resolve } from 'node:path'
import { LOCALES } from '../src/i18n/config'
import { THEME_STORAGE_KEY } from '../src/lib/theme'

const HERE = dirname(fileURLToPath(import.meta.url))
const DIST = resolve(HERE, '..', 'dist')
const DESKTOP = { width: 1280, height: 720 } // matches playwright.config.ts's own default

/** Duplicated from tests/a11y.spec.ts on purpose — see that file's header for why a
 * shared helpers module is not an option for this task. */
function htmlFiles(dir: string, acc: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) htmlFiles(full, acc)
    else if (entry.endsWith('.html')) acc.push(relative(DIST, full))
  }
  return acc
}

function urlFor(file: string): string {
  const parts = file.split(/[/\\]/)
  if (parts[parts.length - 1] === 'index.html') {
    const dir = parts.slice(0, -1).join('/')
    return dir ? `/${dir}/` : '/'
  }
  return `/${parts.join('/')}`
}

/**
 * "Content pages" only — pages built inside a locale prefix (`/en/...`, `/ar/...`),
 * i.e. pages that use `layouts/Base.astro` and therefore genuinely carry the skip
 * link, `SiteNav`, and `SiteFooter` this file tests. The bare-root language gate
 * (`src/pages/index.astro`) deliberately does NOT use Base.astro — it has no nav, no
 * footer, no skip link (read 2026-08-30) — so it is out of scope for this file by
 * construction, not by oversight; tests/a11y.spec.ts still scans it.
 *
 * `LOCALES` is imported from the site's own config rather than re-declared, so this
 * list can never drift from the one place the site itself defines it
 * (src/i18n/config.ts's own stated law: "the ONE place a launch-state decision
 * lives"). Test files are not the zero-dependency gate scripts under scripts/, so
 * importing real source here (read-only) is the more honest choice, not a shortcut.
 */
function contentPages(): Array<{ url: string; locale: string }> {
  const files = existsSync(DIST) ? htmlFiles(DIST) : []
  const result: Array<{ url: string; locale: string }> = []
  for (const file of files) {
    const locale = file.split(/[/\\]/)[0]
    if (!(LOCALES as readonly string[]).includes(locale)) continue
    result.push({ url: urlFor(file), locale })
  }
  return result
}

test.describe('page discovery', () => {
  test('the build produced at least one content page to walk', () => {
    expect(contentPages().length, 'zero locale-prefixed pages found in dist/ — a keyboard walk over nothing must fail, not pass by omission').toBeGreaterThan(0)
  })
})

for (const { url } of contentPages()) {
  test(`${url} — skip link is first, visible on focus, and lands focus in <main> without the sticky header hiding it (WCAG 2.4.1, 2.4.11)`, async ({ page }) => {
    await page.setViewportSize(DESKTOP)
    await page.goto(url)

    // Nothing may precede the skip link in the tab order — that is the entire reason
    // it exists (WCAG 2.4.1 Bypass Blocks).
    await page.keyboard.press('Tab')
    const skip = page.locator('.skip-link')
    await expect(skip).toBeFocused()

    // Off-screen by default (global.css: `.skip-link { transform: translateY(-200%) }`,
    // `.skip-link:focus { transform: translateY(0) }`) — focus must bring it fully
    // into the viewport, or a keyboard user tabs onto a control they cannot see.
    const skipBox = await skip.boundingBox()
    expect(skipBox, 'the focused skip link must render a real box').not.toBeNull()
    expect(skipBox!.y, 'the skip link is still translated off-screen while focused').toBeGreaterThanOrEqual(0)

    const headerBox = await page.locator('.site-header').boundingBox()
    expect(headerBox, 'the sticky header must be present to test 2.4.11 against it').not.toBeNull()

    // A real Enter, not a synthetic click — the skip link is an <a href="#main">, so
    // Enter follows it exactly the way a keyboard-only reader would.
    await page.keyboard.press('Enter')

    const focusedAfterJump = await page.evaluate(() => {
      const el = document.activeElement
      const main = document.getElementById('main')
      if (!el || !main) return null
      const r = el.getBoundingClientRect()
      return { inMain: el === main || main.contains(el), bottom: r.bottom, tag: el.tagName }
    })
    expect(focusedAfterJump, 'no element held focus after activating the skip link').not.toBeNull()
    expect(
      focusedAfterJump!.inMain,
      'activating the skip link must move focus into <main> — if this fails, <main> (or the element the jump lands on) is not actually reachable by keyboard focus',
    ).toBe(true)

    // WCAG 2.4.11 Focus Not Obscured (Minimum): the now-focused element must not be
    // ENTIRELY hidden behind the sticky header (chrome.css: `.site-header { position:
    // sticky; inset-block-start: 0; z-index: 10 }`). Jumping to `#main` scrolls
    // main's own top edge to y≈0 — exactly where the header is pinned — with no
    // `scroll-margin-top` on `#main` to compensate (checked: none exists in
    // src/styles/*.css as of 2026-08-30). This is the concrete, real risk the
    // completeness spec named, not a hypothetical.
    expect(
      focusedAfterJump!.bottom,
      `the focused element after the skip-link jump is entirely covered by the ${headerBox!.height}px sticky header (WCAG 2.4.11)`,
    ).toBeGreaterThan(headerBox!.height)
  })

  test(`${url} — focus order follows the visual order through header, main and footer, with a real ring at every stop (desktop viewport)`, async ({ page }) => {
    await page.setViewportSize(DESKTOP)
    await page.goto(url)

    /*
     * The site's own CSS reorders header children with flexbox `order` — but ONLY
     * below 600px (chrome.css: `.nav-disclosure { order: 3 }`, `.site-nav { order: 4 }`
     * inside `@media (width < 600px)`). At the desktop viewport this test runs at,
     * source order and visual order are the same thing, so a plain top-to-bottom Y
     * walk is a valid test of "visual order" here. The narrow-viewport case, where
     * `order` genuinely could desync DOM tab order from visual order, is exercised
     * separately below by the nav-disclosure test, which checks the ARIA contract
     * directly rather than re-deriving a Y-position claim under CSS `order`.
     */
    const CAP = 100
    const stops: Array<{ label: string; y: number; focusVisible: boolean; outlineStyle: string; outlineWidth: number }> = []
    for (let i = 0; i < CAP; i++) {
      await page.keyboard.press('Tab')
      const info = await page.evaluate(() => {
        const el = document.activeElement
        // Tabbing past the last focusable element lands on <body> in this harness
        // (the same signal apps/studio/e2e/keyboard.spec.ts uses to detect the end
        // of a walk) — that is "done", not a defect.
        if (!el || el === document.body) return null
        const r = el.getBoundingClientRect()
        const s = getComputedStyle(el)
        return {
          label: (el.getAttribute('aria-label') ?? el.textContent?.trim() ?? el.tagName).slice(0, 40),
          y: Math.round(r.top + window.scrollY),
          focusVisible: el.matches(':focus-visible'),
          outlineStyle: s.outlineStyle,
          outlineWidth: parseFloat(s.outlineWidth),
        }
      })
      if (!info) break
      stops.push(info)
    }

    expect(stops.length, `${url}: the keyboard walk reached no focusable elements at all — nav/CTA/footer should all be reachable`).toBeGreaterThan(3)

    let previousY = -Infinity
    for (const stop of stops) {
      // A 4px tolerance absorbs same-row baseline differences (nav links, footer
      // columns) without hiding a real regression, which moves by tens of pixels at
      // minimum (a whole section, not sub-pixel jitter).
      expect
        .soft(stop.y, `"${stop.label}" sits above the previous focus stop by more than 4px — focus order does not follow visual order`)
        .toBeGreaterThanOrEqual(previousY - 4)
      previousY = Math.max(previousY, stop.y)

      // global.css: `:focus-visible { outline: var(--site-focus-width) solid
      // var(--site-focus-ring) }` — 2px (tokens.css). Every keyboard stop must show it.
      expect.soft(stop.focusVisible, `"${stop.label}" did not match :focus-visible while focused via a real Tab`).toBe(true)
      if (stop.focusVisible) {
        expect.soft(stop.outlineStyle, `"${stop.label}" has focus-visible but no visible outline`).not.toBe('none')
        expect.soft(stop.outlineWidth, `"${stop.label}" outline (${stop.outlineWidth}px) is thinner than --site-focus-width (2px)`).toBeGreaterThanOrEqual(2)
      }
    }
  })

  test(`${url} — interactive targets meet the WCAG 2.5.8 24px floor`, async ({ page }) => {
    await page.setViewportSize(DESKTOP)
    await page.goto(url)

    /*
     * Exactly the selectors chrome.css itself sets --site-target-min (24px, the
     * WCAG floor) or --site-target-aim (44px) against, read 2026-08-30 — not an
     * invented list. `.lang-list a` is included for when the language switcher stops
     * being dormant (ARABIC_LIVE flips true, src/i18n/config.ts): it renders nothing
     * today, so its `count()` is legitimately 0 and this loop simply skips it until
     * then, rather than needing a rewrite when it does render.
     */
    const selectors = ['.site-nav-link', '.cta', '.footer-column a', '.theme-option', '.lang-list a']
    for (const selector of selectors) {
      const locator = page.locator(selector)
      const count = await locator.count()
      for (let i = 0; i < count; i++) {
        const el = locator.nth(i)
        const box = await el.boundingBox()
        if (!box) continue // not rendered at this viewport (e.g. dormant language switcher)
        const label = (await el.textContent())?.trim().slice(0, 30) || selector
        expect.soft(box.height, `"${label}" (${selector}) is ${box.height}px tall — below the WCAG 2.5.8 24px floor`).toBeGreaterThanOrEqual(24)
        expect.soft(box.width, `"${label}" (${selector}) is ${box.width}px wide — below the WCAG 2.5.8 24px floor`).toBeGreaterThanOrEqual(24)
      }
    }
  })
}

test('the nav disclosure is a real WAI-ARIA disclosure at a narrow viewport (SiteNav.astro)', async ({ page }) => {
  const target = contentPages()[0]
  expect(target, 'need at least one built content page to test the nav disclosure against').toBeDefined()

  /*
   * 375×812 is not an invented breakpoint: it is the exact width SiteNav.astro's own
   * header comment measures the real bilingual label widths against ("Available at a
   * 375px phone, minus the 16px gutters = 343px", measured 2026-08-30) to justify why
   * the disclosure exists below 600px at all.
   */
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto(target.url)

  const button = page.locator('[data-nav-disclosure]')
  const panel = page.locator('[data-nav-panel]')

  await expect(button).toBeVisible()
  await expect(button).toHaveAttribute('aria-expanded', 'false')

  const controlsId = await button.getAttribute('aria-controls')
  expect(controlsId, 'aria-controls must name a real id').toBeTruthy()
  expect(await panel.getAttribute('id'), 'aria-controls must point at the actual panel, not a stale or guessed id').toBe(controlsId)

  // Closed: the panel carries the `hidden` attribute (SiteNav.astro's own stated
  // reasoning: a CSS-only opacity/height hide would NOT remove it from the tab
  // order; `hidden` does). Verify the real consequence, not just the attribute:
  await expect(panel).toBeHidden()

  const targetBox = await button.boundingBox()
  expect.soft(targetBox!.height, 'the disclosure button itself is below the WCAG 2.5.8 24px floor').toBeGreaterThanOrEqual(24)
  expect.soft(targetBox!.width, 'the disclosure button itself is below the WCAG 2.5.8 24px floor').toBeGreaterThanOrEqual(24)

  /*
   * Reached with a real, direct focus rather than a Tab walk from the top: ADR 0126
   * found that WebKit's native Tab policy does not visit a plain <button> without
   * "Full Keyboard Access" turned on (Option+Tab does, but that reaches buttons and
   * text fields, never links — so a bare Tab walk is not a reliable cross-engine way
   * to DISCOVER this specific button). `.focus()` is still real DOM focus; what this
   * test verifies from here — real Enter, real aria-expanded, real tab-order removal
   * — is unaffected by that platform convention.
   */
  await button.focus()
  await expect(button).toBeFocused()

  // Closed panel out of the tab order: Tab from the button must reach the CTA next,
  // never a link inside the hidden panel.
  await page.keyboard.press('Tab')
  await expect(page.locator('.cta')).toBeFocused()

  // Open it with a real Enter (native <button> activation — Enter, not just Space,
  // fires a click on a <button> in every engine).
  await button.focus()
  await page.keyboard.press('Enter')
  await expect(button).toHaveAttribute('aria-expanded', 'true')
  await expect(panel).toBeVisible()

  // Open panel back in the tab order: Tab from the button must now reach the
  // panel's own first link, not skip over it to the CTA.
  await button.focus()
  await page.keyboard.press('Tab')
  await expect(panel.locator('.site-nav-link').first()).toBeFocused()
})

test('the appearance control (Light / Dark / System) is reachable and operable by keyboard (ThemeToggle.astro)', async ({ page }) => {
  const target = contentPages()[0]
  expect(target, 'need at least one built content page to test the appearance control against').toBeDefined()

  await page.setViewportSize(DESKTOP)
  await page.goto(target.url)

  const group = page.locator('[data-theme-toggle]')
  await expect(group).toBeVisible()

  const light = group.locator('input[value="light"]')
  const dark = group.locator('input[value="dark"]')
  const system = group.locator('input[value="system"]')

  // System is the default: nothing is stamped on <html> on a fresh load with no
  // stored preference (THEME_INIT_SCRIPT, src/lib/theme.ts), and ThemeToggle.astro's
  // own script leaves the control on System unless localStorage says otherwise.
  await expect(system).toBeChecked()

  await light.focus()
  await expect(light).toBeFocused()

  /*
   * Real radio-group keyboard semantics, native to <input type="radio"> sharing one
   * `name` — nothing this site wrote itself. ArrowRight both moves focus AND checks
   * the newly-focused option, in every engine; the site's own DOM order is
   * light -> dark -> system (ThemeToggle.astro's `options` array), so ArrowRight
   * from "light" lands on "dark".
   */
  await page.keyboard.press('ArrowRight')
  await expect(dark).toBeFocused()
  await expect(dark).toBeChecked()

  // The real, observable effect of the keyboard-only interaction — not just the
  // input's own checked state, but the actual thing a reader sees (the change
  // listener in ThemeToggle.astro's own <script> stamping the root element).
  await expect.poll(() => page.evaluate(() => document.documentElement.dataset.theme)).toBe('dark')

  const stored = await page.evaluate(
    (key) => {
      try {
        return localStorage.getItem(key)
      } catch {
        return null
      }
    },
    THEME_STORAGE_KEY,
  )
  expect(stored, 'a keyboard-driven choice must persist the same way a mouse click would').toBe('dark')

  // Leave the control the way it started, for any other test sharing this page.
  await system.focus()
  await page.keyboard.press('Space')
  await expect(system).toBeChecked()
})
